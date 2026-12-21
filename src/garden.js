// The garden and the mansions share a continuous stone plinth.
const leaves=[0x537f58,0x638d60,0x81994e,0x597d4c,0x718e54,0x8f9e52],flowers=[0xf28e83,0xfba39a,0xffbab1,0xf7b4ab,0xf8d0b3,0xed8377];
function lump(x,y,z,rx,ry,rz,c,n=6,mat=5,rough=.17){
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
 shadow(x,z,s*1.6,s*1.4,.29);lump(x,h*.26,z,s,.8*h,s*.83,col,6,0,.31)
}
function crag(x,z,r,h){
 for(let i=0;i<13;i++){
  const t=rand()*tau,d=rand()*.94,u=x+r*d*cos(t),v=z+r*d*.64*sin(t);
  rock(u,v,r*random(.22,.52),h*(1-d*.59)*random(.74,1.2));
  if(i%3===0)lump(u,h*.61*(1-d*.6),v,r*.29,h*.32,r*.28,pick(leaves))
 }
}
function tree(x,z,h=random(6,10),type='leaf'){
 const pine=type==='pine',bloom=type==='pink'||type==='white',old=type==='old';
 const color=type==='pink'?pick(flowers):type==='white'?0xffebd0:pine||old?pick([0x366352,0x355d4a,0x3e765a,0x4d735c]):pick(leaves);
 shadow(x,z,h*.69,h*.56,.43);
 const mid=[x+random(-.05,.05)*h,h*.51,z+random(-.07,.07)*h];
 rod([x,-.12,z],mid,h*.047,0x6b452b,h*.026,5);
 const r=h*(bloom?.28:pine?.22:.27);
 for(let i=0;i<(pine?3:bloom?6:4);i++){
  const t=i*2.42+x+z,s=i===0?0:r*random(.5,1.06),y=i===0?h*.88:h*random(.54,.79);
  const a=[mid[0]+cos(t)*s,y,mid[2]+sin(t)*s];
  rod([mid[0],mid[1]*.72,mid[2]],a,.025*h,0x69513b,.008*h,4);
  const f=r*random(.72,1.17);
  lump(...a,f,f*(old?.52:pine?1.24:bloom?.81:1),f*.95,tint(color,random(.82,1.14)),bloom?6:5)
 }
 if(bloom){
  for(let i=0;i<13;i++){
   let t=tau*rand(),s=r*random(.67,1.55);
   lump(x+cos(t)*s,.09,z+sin(t)*s,random(.06,.26),.06,.14,color,3)
  }
 }
}
function bamboo(x,z,r){
 shadow(x,z,r*1.23,r*1.31,.42);
 for(let i=0;i<22;i++){
  const t=i*2.4,q=r*sqrt(rand()),u=q*cos(t)+x,v=q*sin(t)+z,h=random(5.8,10.7);
  let k=random(-.14,.14),b=random(-.14,.14);
  rod([u,0,v],[u+k*h,h,v+b*h],.1,0x66732e,.043,4);
  for(let j=0;j<4;j++){
   let y=h*(.62+j*.126),X=u+k*y,Z=v+b*y;
   const col=pick([0x4e8237,0x649242,0x93ab3a,0x57833d,0x96ae4a]);
   for(let m=0;m<5;m++){
    let a=rand()*tau,dx=cos(a),dz=sin(a);
    poly([X,y,Z],[X+dx*.72+dz*.37,y+.37,Z+dz*.72-dx*.37],[X+dx*1.64,y-.17,Z+dz*1.64],[X+dx*.72-dz*.37,y+.37,Z+dz*.72+dx*.37],col,5)
   }
  }
 }
}
function shrub(x,z,r=1.66){
 shadow(x,z,1.4*r,r,.3);lump(x,.48*r,z,r,.65*r,r*.9,pick(leaves),5)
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
 s.lineWidth=.035;s.strokeStyle='#82634e55';
 for(let i=0;i<d;i+=1.21)for(let j=-rand()*2.2;j<w;j+=2.52){
  s.fillStyle=rand()<.48?'#fcf6d413':'#673f220b';s.fillRect(j,i,2.52,1.21);s.strokeRect(j,i,2.52,1.21)
 }
 s.restore()
}
function trail(path,w=3.3){
 const s=ground,p=new Path2D(path);
 line(s,p,'#817555',w+.76);line(s,p,'#f3dfb5',w+.53);line(s,p,'#cbbd9e',w);
 s.setLineDash([.18,1.5]);line(s,p,'#e0cfaa',w-.22);s.setLineDash([])
}
function pond(d){
 const s=ground,p=new Path2D(d);
 line(s,p,'#90a56a',4.8);line(s,p,'#dfd7b4',2.35);line(s,p,'#857f68',.92);
 const g=s.createLinearGradient(12,-62,28,-11);
 g.addColorStop(0,'#398d8a');g.addColorStop(.56,'#67b7af');g.addColorStop(1,'#408c88');s.fillStyle=g;s.fill(p);
 s.save();s.clip(p);
 line(s,p,'#75d1ba',3.4);line(s,p,'#477970',1.38);
 for(let i=0;i<2800;i++){
  const x=random(-143,80),z=random(-102,40);
  s.fillStyle=pick(['#fffad03b','#fffee47c','#20575a30']);s.fillRect(x,z,random(.22,2.3),random(.04,.17))
 }
 s.restore()
}
function lotus(x,z){
 for(let i=0;i<30;i++){
  let u=x+random(-4,4),v=z+random(-2.3,2.3),r=random(.25,.72);
  let s=ground;s.fillStyle=pick(['#539254','#6d9f4a','#408254','#a4b555']);s.beginPath();s.ellipse(u,v,r,r*.78,0,0,tau);s.fill();
  if(i%5===0)lump(u,.36,v,.41,.43,.41,pick(flowers),5)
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
 const s=ground;
 s.fillStyle='#afbd7e';s.fillRect(-150,-105,300,210);
 for(let i=0;i<1250;i++){
  let x=rand()*300-150,z=rand()*210-105;
  const r=random(2.5,15),g=s.createRadialGradient(x,z,0,x,z,r);
  g.addColorStop(0,pick(['#62945491','#edce7885','#467f507c','#c6bd834a']));g.addColorStop(1,'#bac17700');
  s.fillStyle=g;s.fillRect(x-r,z-r,2*r,2*r)
 }
 for(let i=0;i<47000;i++){
  s.fillStyle=pick(['#f4eaa66d','#254f4022','#84a46187']);s.fillRect(rand()*300-150,rand()*210-105,random(.18,.8),random(.05,.4))
 }
 paving(0,94,300,10,'#dec59b');
 paving(-72,49,134,77);
 paving(73,59,133,55);
 paving(118,11,44,45);
 paving(0,56,10,75,'#c8b092');
 paving(-77,50,40,74,'#d9bfa1');paving(73,59,39,56,'#d9bfa1');
 for(let x of [-77,73]){
  paving(x,x<0?57:63,8.3,x<0?79:66,'#ecdcc5');
  for(let a of both)paving(x+a*4.32,x<0?57:63,.4,x<0?79:66,'#a99276')
 }
 paving(-108,69,5.2,55,'#ede0c1');
 paving(-43,-64,48,39,'#e5d2af');paving(-43,-60,11,39,'#f3e8cf');
 trail('M-43 12 L-43 6 Q-63 2 -57 -8 L-43 -12 L-43 -45',4.2);
 trail('M-54 -10 C-68 -14 -59 3 -80 3 C-100 4 -84 -13 -100 -15 L-113 -18 Q-131 -25 -122 -37 L-117 -47 L-112 -70 Q-79 -65 -73 -83 Q-54 -86 -25 -83 L-10 -80');
 trail('M-120 -42 Q-100 -43 -94 -31 C-86 -19 -81 -31 -69 -29 L-33 -30 Q-5 -28 5 -41 Q11 -54 24 -52 Q39 -55 35 -71');
 trail('M-120 -46 L-100 -53 L-91 -67 L-79 -67 L-68 -65');
 trail('M-51 -10 Q-32 -1 -8 -5 C4 -10 2 15 22 15 L39 15 Q47 3 42 -20 Q42 -33 18 -21 L5 -21 Q-6 -12 -12 -6');
 trail('M-25 -80 C-2 -83 -11 -65 -10 -48 L-9 -33 Q-4 -24 6 -24 L30 -24');
 trail('M17 81 L22 46 Q24 23 50 21 Q64 19 78 11 L82 -26 Q88 -42 79 -63 L72 -88');
 trail('M76 -31 L112 -25 Q121 -22 120 9 L117 37');
 trail('M79 -56 Q88 -72 105 -73 Q124 -72 128 -52 L124 -28');
 pond('M35 -103 L44 -103 Q37 -87 18 -80 C15 -70 18 -56 11 -50 Q6 -42 7 -37 C-1 -29 -24 -32 -35 -34 C-52 -31 -67 -38 -74 -33 C-83 -29 -91 -38 -96 -48 C-103 -55 -92 -65 -84 -70 Q-66 -83 -65 -68 C-78 -58 -67 -47 -60 -44 C-42 -42 -26 -41 -10 -43 C-3 -47 -13 -62 2 -69 Q6 -83 35 -103Z');
 pond('M-123 -90 C-142 -65 -138 -51 -127 -43 C-115 -36 -104 -34 -101 -29 C-97 -21 -84 -23 -79 -23 C-65 -25 -40 -31 -27 -26 Q-17 -22 0 -20 C21 -17 25 -14 49 -16 L55 -11 C36 -4 18 -4 -2 -12 Q-20 -15 -31 -13 C-51 -11 -60 -20 -71 -16 Q-94 -19 -98 -8 Q-100 5 -122 3 Q-134 2 -137 -13 Q-137 -28 -126 -34 Q-149 -58 -128 -89Z');
 pond('M54 -103 L63 -103 C44 -66 66 -55 61 -35 Q51 -23 62 -11 C65 6 42 20 29 24 Q14 30 13 41 Q6 36 10 27 C15 16 34 24 47 7 C53 -3 42 -15 51 -34 C57 -54 39 -71 54 -103Z');
 for(const p of [[-25,-20],[-58,-39],[-86,-58],[-122,-10],[2,-54],[58,-8],[-32,-36],[13,-12]])lotus(...p);
 const a=148,b=103,q=6;
 const outline=pad=>[[-a+q,-b-pad],[a-q,-b-pad],[a+pad,-b+q],[a+pad,b-q],[a-q,b+pad],[-a+q,b+pad],[-a-pad,b-q],[-a-pad,-b+q]];
 const pts=outline(0);
 for(let i=0;i<8;i++){
  const A=pts[i],B=pts[(i+1)%8];poly([0,0,0],[A[0],0,A[1]],[B[0],0,B[1]],null,0xffffff,1);
  let t=0,p=0;
  for(let [y,d,c] of [[-.67,.3,0xbba67f],[-1.1,.35,0xf2d199],[-3.55,.05,0x978673],[-3.89,.33,0xead09b],[-4.3,.34,0x766349]]){
   const f=(j,h,k)=>{let [x,z]=outline(k)[j%8];return [x,h,z]};
   poly(f(i,t,p),f(i+1,t,p),f(i+1,y,d),f(i,y,d),c);t=y;p=d
  }
 }
 bridge(-43,-20,22,5.4,0,2.62);bridge(-43,-38,11,6.8,0,1.48);
 bridge(-92,-19.5,11,3.3,.44,1.75);bridge(17,-12,14,3.6,.15,2.1);bridge(54,-29,18,4,PI/2,1.8);
 bridge(-73,-63,15,3.4,PI/2,2.1);bridge(-8,-39,14,3.1,.36,1.77);
 building(-43,-20,5.84,5.84,{y:2.85,base:.41,open:true,rich:true,height:4.3,roofH:3.8,tile:teal,name:'沁芳亭',noStairs:true});
 for(let [x,z] of [[-24,-25],[-35,-13],[-64,-44],[-12,-33],[-127,-6],[-111,-10],[13,-9],[42,-10],[56,-53],[47,9],[-91,-44]]){
  for(let i=0;i<7;i++)rock(x+random(-3,3),z+random(-1.1,1.1),random(.63,1.7))
 }
}
