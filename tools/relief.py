"""Optional generation of the atlas relief from numeric elevation and coastline data.

Use a directory for the reusable tile cache: python3 tools/relief.py PATH.
Runtime and ordinary site builds use the checked-in result. No external tile requests.
"""
import json
import math
from pathlib import Path
import sys
from urllib.request import urlretrieve

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, distance_transform_edt
from shapely.geometry import shape, box

CACHE = Path(sys.argv[1])
CACHE.mkdir(parents=True, exist_ok=True)
DEST = Path(__file__).resolve().parents[1] / "src" / "world"
X, Y, W, H = 99, 45, 3584, 2816  # Web Mercator, zoom 7, 14 by 11 tiles


def data(name, url):
    file = CACHE / name
    if not file.exists():
        print(name, flush=True)
        urlretrieve(url, file)
    return file


def point(lon, lat):
    u = (lon + 180) / 360 * 128
    v = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) * 64
    return round((u-X)*256), round((v-Y)*256)


def features(name):
    path = data(name+'.json', 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_'+name+'.geojson')
    region = box(97, 21, 139, 49)
    for feature in json.loads(path.read_text())['features']:
        if not feature.get('geometry'):
            continue
        geom = shape(feature['geometry'])
        if geom.intersects(region):
            clipped = geom.intersection(region)
            for part in getattr(clipped, 'geoms', [clipped]):
                if not part.is_empty:
                    yield part, feature['properties']


def heightfield():
    dem = np.zeros((H,W), dtype=np.float32)
    for x in range(X, X+W//256):
        for y in range(Y, Y+H//256):
            path = data(f'tile_{x}_{y}.png', f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/7/{x}/{y}.png')
            rgb = np.asarray(Image.open(path), dtype=np.float32)
            j,i = (y-Y)*256, (x-X)*256
            dem[j:j+256,i:i+256] = rgb[:,:,0]*256+rgb[:,:,1]+rgb[:,:,2]/256-32768
    return dem.clip(0)


def generate():
    dem = heightfield()
    mask = Image.new('L', (W,H))
    pen = ImageDraw.Draw(mask)
    for poly,_ in features('land'):
        if poly.area > .00018:
            pen.polygon([point(*p) for p in poly.exterior.coords],fill=1)
    for poly,prop in features('lakes'):
        if poly.area > .0006 and 'Shuiku' not in (prop['name'] or ''):
            pen.polygon([point(*p) for p in poly.exterior.coords],fill=0)
    coast = np.asarray(mask)
    distance = distance_transform_edt(1-coast).astype(np.float32)
    # Three scales of relief separate mountain ranges from the small ridges on their slopes.
    value = np.zeros_like(dem)
    for sigma,weight in [(.48,1), (2.1,.66), (7,.56)]:
        gy,gx = np.gradient(gaussian_filter(dem,sigma))
        value += weight*np.tanh((gx + gy*1.32)/138)
    highs = gaussian_filter(dem,5.8)
    detail = np.abs(dem-highs)
    ridges = gaussian_filter(detail,2.8)
    water = np.clip(distance/115,0,1)**.46
    wash = np.clip(.65*highs/1450+.27*np.minimum(ridges/52,1),0,1)
    ridge = np.clip((dem-highs)/110,-1,1)
    rng = np.random.default_rng(3168)
    texture = gaussian_filter(rng.normal(size=dem.shape).astype('f'),8)*63
    colors = []
    for a,b,f,g in [(234,170,196,136),(218,159,209,176),(176,112,176,167)]:
        base=a+(b-a)*wash
        mountains = np.clip(.56*dem/780 + .69*ridges/75,0,.95)
        target={234:84,218:125,176:112}[a]
        channel=base + mountains*(target-base)
        channel+=value*32 + ridge*17 + texture*1.8
        channel+=(np.tanh((dem-highs)/34)*9 + 2)*np.clip(ridges/18,0,1)
        sea=f+(g-f)*water+texture*1.65
        # Fine engraved waterlines follow the coastline and islands.
        sea += (np.cos(distance*.94)*10-4)*np.exp(-distance/33)
        sea -= np.where(distance<2,54,0)
        colors.append(np.where(coast,channel,sea).clip(0,255).astype('uint8'))
    result=Image.fromarray(np.stack(colors,axis=-1))
    pen=ImageDraw.Draw(result,'RGBA')
    streams=[]
    for geom,p in features('rivers_lake_centerlines'):
        if geom.geom_type!='LineString' or (p.get('scalerank') or 10)>9:
            continue
        width = 8 if p['name'] in ('Huang','Jinsha','Chang Jiang','Yangtze') else (4 if p['scalerank']<=7 else 2)
        streams.append((width,[point(*p) for p in geom.coords],p['name']))
    streams.append((8,[point(*p) for p in [(119.606,32.163),(119.83,32.25),(120.03,31.98),(120.32,31.94),(120.54,32.03),(120.93,31.86),(121.28,31.68),(121.85,31.48),(122,31.43)]],'Yangtze'))
    for w,pts,name in sorted(streams,key=lambda v:v[0]):
        for width,color in [(w+3,(244,223,169,170)),(w,(67,112,109,224)),(w-3, (165,192,166,255))]:
            if width>0:
                pen.line(pts,fill=color,width=width,joint='curve')
    result.save(DEST/'relief.webp',quality=88,method=5)


if __name__=='__main__':
    generate()
