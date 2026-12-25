"""Build the self-contained HTML for the GitHub Pages project site."""

import base64
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / 'src'
OUTPUT = ROOT / 'docs'
SCRIPTS = ('render', 'silk', 'software', 'architecture', 'layout', 'garden', 'estate', 'atlas', 'ui', 'navigation', 'app')


def read(name):
    return (SOURCE / name).read_text(encoding='utf-8')

def embedded(file):
    return base64.b64encode((SOURCE / 'world' / file).read_bytes()).decode()


def world():
    shared = """
const $=id=>document.getElementById(id);
const houses=new Map((()=>{ %s
return places.map(p=>[p.name,{...p,cat:'三维贾府',alias:zones[p.zone],who:p.people.join('、'),info:p.text}])})());
const catalog=new Map([...%s,...houses.values()].map(p=>[p.name,p]));
const journeys=%s;
""" % (read('atlas.js'),read('world/places.json'),read('world/tours.json'))
    js = shared + '\n'.join(read('world/' + script + '.js') for script in
                            ('atlas', 'painting', 'scenes', 'camera', 'reader'))
    style = read('world/atlas.css').replace('FONT_DATA', embedded('brush.woff'))
    return (read('world/page.html').replace('/*SCRIPT*/', js)
            .replace('/*STYLE*/', style).replace('RELIEF_DATA', embedded('relief.webp')))


def build():
    notes = [p for p in json.loads(read('world/places.json')) if p['cat']=='府园补遗']
    code = ('const crossings='+read('world/tours.json')+';\n'
            'const supplements='+json.dumps(notes, ensure_ascii=False)+';\n'
            + '\n'.join(read(name + '.js') for name in SCRIPTS))
    page = read('page.html').replace('<!--LETTERING-->', read('lettering.svg'))
    html = page.replace('/*STYLE*/', read('style.css')).replace('/*CODE*/', code)
    OUTPUT.mkdir(exist_ok=True)
    (OUTPUT / 'jia.html').write_bytes(html.encode('utf-8'))
    (OUTPUT / 'index.html').write_bytes(world().encode('utf-8'))
    (OUTPUT / 'MaShanZheng-OFL.txt').write_text(read('MaShanZheng-OFL.txt'), encoding='utf-8')
    (OUTPUT / '.nojekyll').touch()


if __name__ == '__main__':
    build()
