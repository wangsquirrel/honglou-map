// Terrain and planting on the same survey grid as the buildings.
const leaves=[0x6d7955,0x6c7651,0x94924d,0x606d4a,0x848953,0x958451],flowers=[0xf28e83,0xfba39a,0xffbab1,0xf7b4ab,0xf8d0b3,0xed8377];
function lump(x,y,z,rx,ry,rz,c,n=6,mat=0,rough=.17){
 let top=[x+random(-.23,.23)*rx,y+ry,z+random(-.21,.21)*rz],bottom=[x,y-ry,z],prev,next,first;
 const a0=rand()*tau;
 for(let i=0;i<=n;i++){
  let a=a0+i*tau/n,f=random(1-rough,1+rough);
  next=i===n?first:[[x+rx*cos(a)*f,y-ry*random(.1,.43),z+rz*sin(a)*f],[x+rx*cos(a+.33)*f*.85,y+ry*random(.26,.68),z+rz*sin(a+.33)*f*.85]];
  if(!i)first=next;
  else {
   poly(top,prev[1],next[1],null,tint(c,random(1.01,1.1)),mat);
   poly(prev[1],prev[0],next[0],next[1],c,mat);
   poly(bottom,next[0],prev[0],null,tint(c,.83),mat)
  }
  prev=next
 }
}
function rock(x,z,s,h=s,col=pick([0x89918a,0x8a8875,0x787e78,0xa7a696,0x959384])){
 shadow(x,z,s*1.6,s*1.4,.29);lump(x,h*.26,z,s,.8*h,s*.83,col,8,5,.31)
}
function crag(x,z,r,h){
 for(let i=0;i<13;i++){
  const t=rand()*tau,d=rand()*.94,u=x+r*d*cos(t),v=z+r*d*.64*sin(t);
  rock(u,v,r*random(.22,.52),h*(1-d*.59)*random(.74,1.2));
  if(i%3===0){
   for(let j=0;j<4;j++)spray([u,h*.78*(1-d*.59),v],r*.29,81,j*2.4,.57+j*.27,.77)
  }
 }
}
// Tapered, articulated branches with painted sprays in several planes. The
// branch forks, crown silhouette and parallax change as the camera turns.
function spray(p,r,material,azimuth,tilt,ratio=1){
 const u=[cos(azimuth)*r,0,sin(azimuth)*r],v=[-sin(azimuth)*cos(tilt),sin(tilt),cos(azimuth)*cos(tilt)].map(n=>n*r*ratio);
 const at=(i,j)=>add(add(p,u,i),v,j);
 poly(at(-1,-1),at(1,-1),at(1,1),at(-1,1),0xffffff,material)
}
function tree(x,z,h=random(6,10),type='leaf'){
 if(type==='court')return courtPine(x,z);
 const pine=type==='pine'||type==='old',bloom=type==='pink'||type==='white';
 const paint=type==='old'?84:pine?80:type==='pink'?82:type==='white'?83:rand()<.24?85:81;
 shadow(x,z,h*.54,h*.48,.23);
 const a0=random(0,tau),lean=h*random(.055,.155),wood=pick([0x624731,0x654936,0x453729]);
 const trunk=[x,-.09,z],base=[x+lean*cos(a0),h*.25,z+lean*sin(a0)];
 const bend=add(base,[cos(a0+1.9)*lean,h*.18,sin(a0+1.9)*lean]);
 const tip=add(bend,[cos(a0)*lean*.81,h*.25,sin(a0)*lean*.81]);
 rod(trunk,base,h*.041,wood,h*.026,6);rod(base,bend,h*.026,wood,h*.019,5);rod(bend,tip,h*.02,wood,h*.011,5);
 for(let j=0;j<3;j++){
  let a=a0+j*2.09;
  rod([x+cos(a)*h*.11,0,z+sin(a)*h*.11],mixPoint(trunk,base,.55),.06,wood,.18,4)
 }
 const n=bloom?11:8;
 for(let i=0;i<n;i++){
  const t=i/(n-1),a=a0+i*2.4,from=i<3?mixPoint(base,bend,.5+i*.23):mixPoint(bend,tip,t);
  const r=h*(1-.7*t)*random(.25,pine?.48:.42),d=h*(pine?.07:.16);
  const joint=add(from,[cos(a)*r*.61,d*random(.1,.64),sin(a)*r*.61]);
  const end=add(joint,[cos(a+.47)*r*.54,d*random(.55,1.1)+t*t*h*.12,sin(a+.47)*r*.54]);
  rod(from,joint,h*(1.3-t*.6)*.011,wood,h*.008,4);
  rod(joint,end,h*.009,wood,h*.003,4);
  for(let k of both){
   const f=a+k*.94,l=h*random(.07,.156);
   const branch=add(mixPoint(joint,end,k===1?.32:.76),[cos(f)*l,d*random(.4,1.15),sin(f)*l]);
   rod(mixPoint(joint,end,k===1?.32:.76),branch,h*.0057,wood,.009,3);
   const width=h*random(.105,.17)*(pine?1.26:bloom?1.02:1.16);
   spray(branch,width,paint,f,random(.25,1.28),pine?.65:1);
   spray(end,width*.9,paint,f+1.4,random(.04,1.5),pine?.56:.97)
  }
 }
}
function mixPoint(a,b,t){return a.map((v,i)=>mix(v,b[i],t))}
// Twisted pine beside the east balustrade. Branches follow a sequence of
// tapered bends. Three narrow streaks follow the bark around each joint.
function courtPine(x,z){
 local(x,z,0,()=>{
  shadow(0,0,6.8,4.2,.32);
  const old=seed;seed=825;
  function limb(points){
   for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],w=a[3],v=b[3],p=a.slice(0,3),q=b.slice(0,3);
    rod(p,q,w,0x745337,v,8);
    if(w<.13)continue;
    for(let j=0;j<5;j++){
     const bend=t=>[cos(t)*.89,0,sin(t)*.89],angle=j*1.25+i*.29;
     rod(add(p,bend(angle),w),add(q,bend(angle+.29),v),.16*w,j%2?0xbe8954:0x4a3122,.12*v,4)
    }
   }
  }
  limb([[0,0,0,.54],[-.16,.85,.01,.42],[.53,2.35,.15,.36],[.46,3.15,.13,.33],[-.75,4.62,-.15,.28],[-.64,5.14,-.13,.28],[-1.57,6.5,-.15,.21],[-1.22,7.11,-.21,.16],[-.19,7.67,-.22,.14],[.08,8.5,-.25,.12],[-.54,9.1,-.37,.08],[-.04,9.7,-.46,.03]]);
  for(let i=0;i<8;i++){
   const a=i*2.4;
   limb([[-.095,.8,0,.27],[cos(a)*.6,.14,sin(a)*.6,.17],[cos(a+.3)*1.25,.02,sin(a+.3)*1.25,.01]])
  }
  const boughs=[
   [[-.72,4.6,0,.21],[.76,5.12,-.14,.17],[1.51,4.86,.16,.136],[2.31,5.61,.46,.11],[3.63,5.48,.61,.08],[4.72,5.9,.9,.03]],
   [[-1.24,6.1,0,.16],[-2.24,5.66,.2,.12],[-3.34,5.84,.35,.095],[-4.33,5.1,.51,.07],[-5.24,5.15,.87,.021]],
   [[-1.19,7.15,-.26,.145],[-1.91,7.45,-.64,.11],[-2.29,7.12,-1,.09],[-3.88,7.86,-1.24,.06],[-4.61,7.68,-1.67,.035]],
   [[-.21,7.71,-.22,.14],[.45,7.26,-.46,.11],[1.88,7.42,-.73,.08],[2.43,7.91,-.6,.04]],
   [[-1.5,6.55,-.19,.13],[-1.26,6.87,1.5,.085],[-2.04,6.76,2.68,.05]],
   [[.3,5.05,0,.13],[1.38,5.46,-1.49,.118],[1.62,5.21,-2.47,.079],[2.86,5.98,-3.37,.04]],
   [[.03,8.52,-.25,.12],[-.81,9.14,-.38,.08],[-1.28,9.45,-.03,.05],[-1.87,9.56,.04,.02]]
  ];
  for(const line of boughs){
   limb(line);
   for(let j=line.length-2;j<line.length;j++){
    const p=line[j].slice(0,3);
    for(let i=0;i<7;i++){
     const a=2.4*i+rand(),r=random(.42,1.58),h=random(.2,1.08);
     const q=add(p,[r*cos(a),h,r*sin(a)]),mid=add(mixPoint(p,q,.57),[0,-.21,0]);
     rod(p,mid,.043,walnut,.03,4);rod(mid,q,.03,walnut,.016,4);
     spray(q,random(.81,1.43),i%2?84:80,random(-.75,.75),random(.18,1.42),.55);
     spray(q,.88,84,a,.57,.76)
    }
   }
  }
  for(let i=0;i<53;i++){
   const a=i*2.4,r=random(.41,2.47);
   spray([cos(a)*r,random(.13,.37),sin(a)*r*.66],random(.39,.87),81,a,random(.15,1.4),.89)
  }
  seed=old
 })
}
function bamboo(x,z,r){
 shadow(x,z,r*1.23,r*1.31,.33);
 for(let i=0;i<22;i++){
  const t=i*2.4,q=r*sqrt(rand()),u=q*cos(t)+x,v=q*sin(t)+z,h=random(5.8,10.7);
  const k=random(-.14,.14),b=random(-.14,.14),at=y=>[u+k*y,y,v+b*y];
  rod(at(0),at(h),.083,0x797344,.028,5);
  for(let j=1;j<=8;j++){
   const y=h*j/8;
   rod(at(y-.035),at(y+.02),.111-j*.007,0x48492d,.109-j*.007,4);
   if(j<5)continue;
   for(let m=0;m<2;m++){
    const a=t+2.4*j+PI*m,dx=cos(a),dz=sin(a),l=random(.49,.94);
    const p=add(at(y),[dx*l,random(.18,.58),dz*l]);
    rod(at(y),p,.034,0x505a35,.014,3);
    spray(p,random(.84,1.39),86+(j+i+m)%3,a,random(.43,1.34),.89)
   }
  }
 }
}
function shrub(x,z,r=1.66){
 shadow(x,z,1.4*r,r,.3);
 for(let i=0;i<5;i++)spray([x,.48*r,z],r,81,2.4*i,.38+.25*i,.76)
}
function grove(x,z,w,d,n,types=['leaf','old','pink','leaf','pine'],lo=6,hi=11){
 for(let i=0;i<n;i++){
  const u=x+random(-.5,.5)*w,v=z+random(-.5,.5)*d;
  tree(u,v,random(lo,hi),pick(types));if(i%2===0)shrub(u+random(-3,3),v+random(-2.5,2.5),random(.95,2.1))
 }
}
function line(s,d,col,w){
 s.lineCap='round';s.lineJoin='round';s.strokeStyle=col;s.lineWidth=w;s.stroke(d)
}
function paving(x,z,w,d,c='#d6c7ac'){
 const s=ground;s.save();s.translate(x-w/2,z-d/2);s.fillStyle=c;s.fillRect(0,0,w,d);
 s.beginPath();s.rect(0,0,w,d);s.clip();
 s.lineWidth=.054;s.strokeStyle='#664e3960';
 for(let i=0;i<d;i+=1.43)for(let j=-1.26*(Math.round(i/1.43)%2);j<w;j+=2.52){
  s.fillStyle=pick(['#fff6dd12','#58382611','#4b4b4523','#eed7ae39','#4e372828']);
  s.fillRect(j,i,2.52,1.43);s.strokeRect(j,i,2.52,1.43);
  s.fillStyle='#fbe1b553';s.fillRect(j+.055,i+.065,2.43,.065)
 }
 s.restore()
}
function trail(path,w=3.3){
 const s=ground,p=typeof path==='string'?new Path2D(path):path;
 line(s,p,'#817555',w+.76);line(s,p,'#f3dfb5',w+.53);line(s,p,'#cbbd9e',w);
 s.setLineDash([.18,1.5]);line(s,p,'#e0cfaa',w-.22);s.setLineDash([])
}
function pond(d){
 const s=ground,p=typeof d==='string'?new Path2D(d):d;
 line(s,p,'#9c955d',4.8);line(s,p,'#dfd7b4',2.35);line(s,p,'#857f68',.92);
 const g=s.createLinearGradient(-40,-halfDepth,34,40);
 g.addColorStop(0,'#536f63');g.addColorStop(.56,'#899f84');g.addColorStop(1,'#758e7b');s.fillStyle=g;s.fill(p);
 s.save();s.clip(p);
 line(s,p,'#9ba181',2.8);line(s,p,'#645c3e',.86);
 s.setLineDash([1.4,.32,.54,.18]);line(s,p,'#e4c78b',.55);s.setLineDash([]);
 for(let i=0;i<5200;i++){
  const x=random(-108,71),z=random(-halfDepth,halfDepth*.89);
  s.strokeStyle=pick(['#f7e0ab91','#42564071','#3c48322c']);s.lineWidth=.072;
  s.beginPath();s.moveTo(x,z);s.quadraticCurveTo(x+1,z+.32,x+random(1.12,3.8),z);s.stroke()
 }
 s.restore()
}
function lotus(x,z){
 for(let i=0;i<30;i++){
  const u=x+random(-4,4),v=z+random(-2.3,2.3),r=random(.25,.72);
  const s=ground,a=random(0,tau);
  s.fillStyle=pick(['#767d52','#798353','#5f7450','#a69955']);
  s.beginPath();s.moveTo(u,v);s.arc(u,v,r,a,a+tau-.38);s.closePath();s.fill();
  s.strokeStyle='#4944268c';s.lineWidth=.048;s.stroke();
  if(i%5)continue;
  rod([u,0,v],[u,.56,v],.028,0x617546,.015,4);
  for(let n=0;n<14;n++){
   const k=a+n*2.4,dx=cos(k),dz=sin(k),reach=.41-n*.019;
   const petal=(t,b)=>[u+dx*t*reach-dz*b,.54+t*(.16+.023*n)-abs(b)*.48,v+dz*t*reach+dx*b];
   const tip=petal(1,0),base=petal(0,0),c=pick(flowers);
   for(const b of both)poly(base,petal(.61,b*.126),tip,petal(.51,0),c)
  }
 }
}
function bridge(x,z,len,w=4.6,ang=0,high=2.74){
 local(x,z,ang,()=>{
  const steps=Math.ceil(len/1.76),height=t=>.24+sin(t*PI)*high;
  for(let j=0;j<steps;j++){
   let k=j/steps,t=(j+1)/steps,u=len*(k-.5),v=len*(t-.5),p=height(k),q=height(t);
   const b=w/2;
   poly([-b,p,u],[b,p,u],[b,q,v],[-b,q,v],j%2?pearl:0xf5edd8);
   for(let i of both){
    let a=(.5+sin(PI*3*k)**2),d=(.5+sin(PI*3*t)**2);
    let A=[i*b,p,u],B=[i*b,q,v];
    poly(A,B,[i*b,(q-.52)*(d-.56),v],[i*b,(p-.52)*(a-.56),u],stone,6);
    for(let h of [.19,1.02])rod(add(A,[0,h,0]),add(B,[0,h,0]),.132,pearl,.132,5);
    box(i*b,p+.67,u,.36,1.36,.36,pearl);box(i*b,p+1.38,u,.49,.22,.49,ivory)
   }
  }
 })
}
function landscape(){
 const s=ground,a=136,b=halfDepth+12,q=3.6;
 s.fillStyle='#c0b378';s.fillRect(-140,-240,280,480);
 for(let i=0;i<1800;i++){
  let x=random(-a,a),z=random(-b,b);
  const r=random(2.5,15),g=s.createRadialGradient(x,z,0,x,z,r);
  g.addColorStop(0,pick(['#78874db1','#eed49494','#60694697','#c5ac7d8f']));g.addColorStop(1,'#bac17700');
  s.fillStyle=g;s.fillRect(x-r,z-r,2*r,2*r)
 }
 for(let i=0;i<52000;i++){
  s.fillStyle=pick(['#f4eaa66d','#254f4022','#84a46187']);s.fillRect(random(-a,a),random(-b,b),random(.18,.8),random(.05,.4))
 }
 lot(50,1480,1138,1528,'#ddc79f');lot(50,rear-46,1138,rear,'#d1bd9e');
 for(const y of [1484,1522,rear-41,rear-6])lot(51,y,1137,y+1.2,'#b9a180');
 const outline=pad=>[[-a+q,-b-pad],[a-q,-b-pad],[a+pad,-b+q],[a+pad,b-q],[a-q,b+pad],[-a+q,b+pad],[-a-pad,b-q],[-a-pad,-b+q]];
 const pts=outline(0);
 for(let i=0;i<8;i++){
  const A=pts[i],B=pts[(i+1)%8];poly([0,0,0],[A[0],0,A[1]],[B[0],0,B[1]],null,0xffffff,1);
 }
}
// Tiny figures give the arcades and steps a human scale.
function visitor(x,z,a,coat,skirt){
 local(X(x),Z(z),a,()=>{
  shadow(0,0,.7,.45,.41);
  const hair=0x362a23,face=0xe7bb89;
  rod([0,.035,0],[0,1.12,0],.346,skirt,.177,12);
  rod([0,.88,0],[0,1.5,0],.25,coat,.208,12);
  rod([0,1.08,0],[0,1.14,0],.237,0x714031,.229,12);
  rod([0,1.45,0],[0,1.66,.015],.102,face,.087,8);
  rod([0,1.58,.02],[0,1.79,.02],.117,face,.148,10);
  rod([0,1.764,0],[0,1.91,-.025],.174,hair,.118,10);
  rod([0,1.62,-.097],[0,1.82,-.082],.088,hair,.13,8);
  rod([0,1.9,-.063],[0,2,-.084],.103,hair,.071,8);
  rod([-.17,1.88,-.02],[.168,1.91,.01],.014,gold,.018,4);
  for(let k of both){
   rod([k*.164,1.44,0],[k*.243,1.15,.082],.086,coat,.104,7);
   rod([k*.239,1.15,.08],[k*.053,1.21,.25],.126,coat,.143,7);
   rod([k*.154,1.5,.124],[0,1.26,.21],.021,ivory,.025,4);
   for(let i=1;i<4;i++)rod([k*.055*i,1.03,.138],[k*.083*i,.07,.311-i*.048],.013,tint(skirt,.73),.013,3)
  }
 })
}
function attendants(){
 visitor(357,810,.8,0xb46850,0xcc9a7d);visitor(362,812,-1.93,0x748076,0x928a73);
 visitor(415,663,-.32,0x5b7271,0x686b5a);
 visitor(830,791,.58,0x93714c,0x6c4938);
 visitor(846,784,-1,0x6d776d,0x7e8671);
 visitor(166,706,.43,0xb47164,0xaca680);
 if(!state.early){
  visitor(GX(558),GZ(814),-.22,0xab6b58,0xdeb991);
  visitor(GX(598),GZ(733),.4,0x74928b,0x8e8678)
 }
}
