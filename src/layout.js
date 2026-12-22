// The north-up survey grid uses the same scale on both axes. Coordinates are
// diagram units, not metres. The street edge is the datum in both reconstructions.
const survey={
 west:89, westLane:579, eastLane:609, east:1100, street:1480,
 axes:[335,855], back:[44,-302], scale:.25
};
const X=x=>(x-594.5)*survey.scale;
let middle=762, rear=44, halfDepth=179.5;
const Z=z=>(z-middle)*survey.scale;
// On the separate garden plan, (210,291)..(940,1021) is the square enclosure.
// It registers to (181,-190)..(751,380) in the common grid.
const GX=x=>181+(x-210)*570/730,GZ=y=>-190+(y-291)*570/730;
const anchors={
 rong:[335,1462],west:[231,1480],flower:[175,869],matriarch:[175,579],
 feng:[336,424],hall:[335,970],rongxi:[335,743],wang:[464,580],she:[493,985],
 pear:[543,91,543,-255],
 ning:[855,1462],shrine:[704,888],ninghall:[855,1108],main:[855,728],
 you:[1015,721],keqing:[1024,974],office:[1034,823],tian:[857,242],
 deng:[857,426],xi:[735,83,737,-260]
};
const gardenAnchors={
 gate:[575,1020],rock:[568,958],qin:[575,855],xiao:[399,951],yi:[830,1034],
 bao:[405,354],dao:[309,554],qiu:[423,805],zi:[263,824],liao:[382,523],
 ou:[383,682],di:[285,943],cui:[840,818],jia:[575,448],tu:[575,348],
 ao:[778,526],tower:[575,656],palace:[575,532]
};
function positionSites(before){
 rear=survey.back[before?0:1];
 middle=(survey.street+rear)/2;
 halfDepth=Z(survey.street);
 for(const p of places){
  const a=anchors[p.id],g=gardenAnchors[p.id];
  const [x,z]=g?[GX(g[0]),GZ(g[1])]:(!before&&a.length>2?a.slice(2):a);
  p.x=X(x);p.z=Z(z);
  p.present=!before||p.zone!==2;
 }
}
// The model and its selectable marker use one anchor, including relocated buildings.
function landmark(id,w,d,options={}){
 const p=byId[id];
 building(p.x,p.z,w,d,{name:p.name,...options})
}
function lineX(a,b,z,c=ivory,h=2.75){fence(X(a),Z(z),X(b),Z(z),c,h)}
function lineZ(x,a,b,c=ivory,h=2.75){fence(X(x),Z(a),X(x),Z(b),c,h)}
function lot(l,t,r,b,c){paving(X((l+r)*.5),Z((t+b)*.5),(r-l)*.25,(b-t)*.25,c)}
function walk(x1,y1,x2,y2,c=gray){gallery(X(x1),Z(y1),X(x2),Z(y2),c)}
function plant(x,z,h=7,k='leaf'){tree(X(x),Z(z),h,k)}
function outbuilding(x,z,w,d=16,a=0,c=gray){wing(X(x),Z(z),w*.25,d*.25,a,c)}
function lodge(x,z,w,d,opt={}){building(X(x),Z(z),w*.25,d*.25,opt)}
function courtyard(l,t,r,b,g=(l+r)/2,opening=19){
 lineX(l,r,t);lineZ(l,t,b);lineZ(r,t,b);
 lineX(l,g-opening/2,b);lineX(g+opening/2,r,b)
}
function pathInGrid(str,x0=0,z0=0,s=1){
 const p=new Path2D();
 p.addPath(new Path2D(str),new DOMMatrix([s*.25,0,0,s*.25,X(x0),Z(z0)]));
 return p
}
function gardenPath(str){return pathInGrid(str,GX(0),GZ(0),570/730)}
