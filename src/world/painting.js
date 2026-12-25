// Small ink-and-colour studies used by all the maps. No map coordinates live here.
function brush(c,V){
 c.lineCap="round"; c.lineJoin="round";
 const pi=Math.PI,tau=pi*2,cos=Math.cos,sin=Math.sin,fl=Math.floor;
 let seed=78765+V*37722;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const rn=(a,b)=>a+(b-a)*random(),one=a=>a[fl(random()*a.length)];
 const bank='#7b7151',ink='#483a2b',light='#f5e6bf',cedar='#445646',timber='#8f4731';
 const Q=1,U=1;
 const rgba=(col,a)=>col+Math.round(Math.min(1,Math.max(0,a))*255).toString(16).padStart(2,'0');
 function gradient(y1,y2,...colors){
  const g=c.createLinearGradient(0,y1,0,y2);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
 }
 function stroke(col,w=1){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function fill(col){c.fillStyle=col;c.fill()}
 function box(x,y,w,h,f,edge,t=.75){
  c.fillStyle=f;c.fillRect(x,y,w,h);
  if(edge){c.lineWidth=t;c.strokeStyle=edge;c.strokeRect(x,y,w,h)}
 }
 function path(pts){
  c.beginPath();c.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
 }
 function form(pts,f,b,w){path(pts);c.closePath();if(f)fill(f);if(b)stroke(b,w)}
 function line(col,w,...pts){path(pts);stroke(col,w)}
 function oval(x,y,dx,dy,col,angle=0){c.beginPath();c.ellipse(x,y,dx,dy,angle,0,tau);fill(col)}
 function wash(x,y,w,h,f){
  c.save();c.translate(x,y);c.scale(w,h);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,f);g.addColorStop(1,f.slice(0,7)+'00');oval(0,0,1,1,g);c.restore()
 }
 function sprig(x,y,sx,sy,fn){
  c.save();c.translate(x,y);c.scale(sx,sy);fn();c.restore()
 }
 function crag(x,y,w,h,clr,strength=.7,bold=false){
  const m=fl(rn(12,24)),shift=rn(-.35,.35),bend=rn(-.055,.055);
  const theta=rn(-5,4),tex=rn(5,10),asym=rn(-.26,.26);
  const profile=t=>{
   const u=Math.abs(t-shift)/(t>shift?1-shift:1+shift);
   const v=Math.max(0,1-Math.pow(u,bold?1.4:.98));
   return Math.max(0,Math.min(1,Math.pow(v,bold?1.75:1.42)*(.96+.07*sin(t*tex+theta))+.07*sin(t*18+theta)+.037*sin(t*51+theta)))
  };
  const boundary=[],pts=[],max=2*m;
  for(let i=0;i<=max;i++){
   const t=(i/m)-1,v=profile(t),u=x+(t+v*asym)*w;
   const vy=y-(v+rn(-.023,.023))*h;
   pts.push(u,vy);boundary.push([u,vy]);
  }
  c.save();c.globalAlpha*=strength;
  form([x-w,y,...pts,x+w,y],gradient(y-h,y,clr,rgba(clr,.62),rgba(clr,0)));
  path(pts);stroke(rgba('#3c5248',.68),bold?1:.5);
  c.save();c.clip();
  for(let i=1;i<max;i++){
   const [a,b]=boundary[i],ht=y-b;
   if(ht<5)continue;
   const shear=(Math.sin(i*.12)*.08+bend)*h;
   const high=i>max*(1+shift)*.5;
   form([a,b,a+shear*.6+rn(-4,4),b+ht*.52,a+shear+rn(-w*.4,w*.45),y,boundary[i-1][0],b-ht*.1],high?'#425d5225':'#e6d49648');
   const k=bold?6:2;
   for(let j=0;j<k;j++){
    const l=rn(.25,.88);let px=a+rn(-2,2),py=b;
    c.beginPath();c.moveTo(px,py);
    for(let z=0;z<6;z++){
     py+=ht*l/6;px+=rn(-1.9,1.9)+shear/10+(a-x)/26;c.lineTo(px,py)
    }
    stroke(one(['#33483f44','#40534143','#f3dfae44','#1f37322e']),rn(.25,1.05));
   }
  }
  c.restore();
  for(let i=0;i<(bold?100:22);i++){
   const [a,b]=one(boundary);if(b>y-6)continue;
   const size=rn(.3,bold?2.1:1.2);
   oval(a+rn(-3,3),b+rn(-1,2),size,size*.66,one(['#374a3dbd','#5d6138b0','#37483587']),rn(-1,1));
  }
  c.restore()
 }
 function vapor(x,y,w,h,a=.8){
  c.save();c.globalAlpha*=a;
  wash(x,y,w*1.2,h*1.5,'#f8edcf');
  wash(x-.2*w,y-2,w,h*.58,'#f7ebcb');
  c.beginPath();c.moveTo(x-w,y+2);
  c.bezierCurveTo(x-.5*w,y+.04*h,x-.12*w,y-1.4*h,x+.26*w,y-.18*h);
  c.bezierCurveTo(x+.45*w,y+h*.6,x+.66*w,y+h*.3,x+w,y+.1*h);
  stroke('#fff4dba1',1.2);
  for(let i=0;i<4;i++){
   const xp=x+w*rn(-.7,.65),yp=y+h*rn(-.5,.45);
   line('#fff5d990',rn(.4,1.3),xp,yp,xp+rn(.13,.38)*w,yp+rn(-1,1));
  }
  c.restore()
 }
 function pine(x,y,h,dark=0){
  const dx=h*rn(-.26,.26),a=rn(-.2,.2)*h,p=one(['#3c5041','#394c42','#526246','#66623c','#4a5741']);
  c.beginPath();c.moveTo(x,y);c.lineTo(x+a,y-h*.29);c.lineTo(x+dx*.68,y-h*.65);c.lineTo(x+dx,y-h);
  stroke('#4d3c27',Math.max(.6,h*.045));
  const limbs=h>19?7:4;
  for(let j=0;j<limbs;j++){
   const t=(j+1)/limbs,ay=y-h*(.31+t*.69),ax=x+dx*t;
   const bx=ax+(j%2===0?-1:1)*h*rn(.22,.48)*(1.22-t),by=ay-rn(.01,.09)*h;
   line('#4e3e26',Math.max(.5,h*.025),ax,ay+1.5,bx,by);
   const d=h*rn(.14,.25)*(1.2-.4*t);
   oval(bx,by-.4,d*1.13,d*.52,dark?'#2d4438':p);
   for(let k=0;k<(h>18?34:9);k++){
    const u=rn(-1.2,1.2),v=rn(-.55,.3),z=rn(.4,1.2)*Math.max(.65,h/34);
    oval(bx+u*d,by+v*d,z*1.5,z*.9,one([p,'#324335ba','#314739c2','#65704a','#887f42aa','#ccaf6262']),rn(-.7,.7))
   }
  }
 }
 function grove(x,y,w,h,count){
  wash(x,y,w*1.45,h*.32,'#66663470');
  for(let j=0;j<5;j++){
   const g=x+rn(-.86,.4)*w;
   line('#7f6e4266',rn(.42,1),g,y+rn(-.03,.04)*h,g+rn(.3,.82)*w,y+rn(-.03,.04)*h)
  }
  for(let i=0;i<count;i++){
   const dx=rn(-1,1);
   pine(x+dx*w,y+rn(-.07,.02)*h,h*rn(.42,1.08)*(1-.38*Math.abs(dx)))
  }
 }
 function will(x,y,h){
  const dx=rn(-.1,.23)*h;line(ink,h*.046,x,y,x+dx,y-.35*h,x+dx*.5,y-h*.79);
  for(let j=0;j<22;j++){
   const a=x+dx*.5+rn(-.43,.43)*h,b=y-rn(.68,.98)*h;
   line('#614c2d',.7,x+dx*.5,y-h*.71,a,b);
   const d=rn(.23,.69)*h;
   for(let k=0;k<3;k++){
    c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+rn(-7,7),b-7,a+rn(-6,3),b+d*rn(.75,1));
    stroke(one(['#8384489c','#667542ad','#414f33a6','#9091539e']),rn(.4,1.05));
   }
  }
 }
 function boat(x,y,z,flag=1){
  sprig(x,y,z,z,()=>{
   for(let i=0;i<13;i++){
    const a=rn(-23,14),b=rn(1,6);
    line('#405e536f',.52,a,b,a+rn(2,14),b)
   }
   form([-23,-6,-13,-3,10,-3,24,-6,17,0,-15,0],timber,ink,1.35);
   line('#edd093',1,-16,-2,14,-2);
   box(-6,-8,17,5,'#c4a668',ink);
   form([-8,-8,-4,-11,9,-11,13,-8],'#71613e',ink);
   for(let i=0;i<3;i++)box(-3+i*5,-7,3,3,'#54442d');
   if(flag){
    line('#503929',1,-8,-4,-8,-35);
    form([-8,-32,-13,-29,-16,-23,-17,-14,-8,-12,2,-14,-2,-27],'#e7d7ab',bank);
    for(let i=0;i<5;i++)line('#937449',.7,-11-i*1.35,-28+i*3.4,-2+i*.75,-27+i*3.35);
    form([-8,-35,-15,-36,-8,-32],timber)
   }
   oval(15,-9,1.15,1.4,ink);line(ink,1.8,15,-7,16,-5);line(ink,.9,13,-8,25,3)
  })
 }
 function bridge(x,y,w){
  sprig(x,y,w/70,Math.max(.55,w/83),()=>{
   c.beginPath();c.moveTo(-38,1);c.quadraticCurveTo(0,-32,38,1);c.lineTo(11,1);c.bezierCurveTo(9,-14,-9,-14,-11,1);c.closePath();fill('#cbb78c');stroke('#61513a',1);
   for(let i=-6;i<=6;i++){
    const t=i/6,yy=-15.5*(1-t*t)+.8;
    box(t*37-1,yy-4,2,5,'#a89c7a',ink,.6)
   }
   c.beginPath();c.moveTo(-37,-2);c.quadraticCurveTo(0,-34,37,-2);stroke(ink,1)
  })
 }
 function roof(x,y,w,h,royal=false,top=false){
  const r=w/2,b=top?.045:.29;
  const ridge=royal?'#c49445':'#5c6558',base=royal?'#9c642f':'#344942';
  const edge=t=>y-h*(.33*Math.pow(Math.abs(t),4));
  c.beginPath();c.moveTo(x-r,y-h*.42);c.quadraticCurveTo(x-w*b,y+h*.08,x,y+.8);
  c.quadraticCurveTo(x+w*b,y+h*.08,x+r,y-h*.42);c.lineTo(x+r*.9,y+.6);c.quadraticCurveTo(x,y+h*.34,x-r*.9,y+.6);c.closePath();fill('#4a3424');stroke('#392d20',.9);
  c.beginPath();c.moveTo(x-r,y-h*.36);c.quadraticCurveTo(x-w*b*1.23,y-h*.53,x-w*b,y-h);c.lineTo(x+w*b,y-h);
  c.quadraticCurveTo(x+w*b*1.23,y-h*.53,x+r,y-h*.36);
  c.bezierCurveTo(x+r*.72,y+h*.08,x-r*.72,y+h*.08,x-r,y-h*.36);
  fill(gradient(y-h,y,ridge,royal?'#d6aa56':'#757e6e',base));stroke('#3b3327',1.1);
  const tiles=fl(w/3.8);
  for(let i=-tiles;i<=tiles;i++){
   const t=i/tiles,v=t*w*b,ey=edge(t);
   c.beginPath();c.moveTo(x+v,y-h+.3);c.quadraticCurveTo(x+v*1.15,y-h*.52,x+t*r*.98,ey);
   stroke(i%2?'#302d22a0':'#f8dc9b9e',rn(.36,.7));
  }
  const glint=royal?'#f1cb75':'#b1b498';
  line('#362d23',1.55,x-w*b-2,y-h-1,x-w*b,y-h,x+w*b,y-h,x+w*b+2,y-h-1);
  line(glint,.9,x-w*b,y-h-.45,x+w*b,y-h-.45);
  for(const t of [-1,1]){
   c.beginPath();c.moveTo(x+t*w*b,y-h-.5);c.quadraticCurveTo(x+t*w*b*1.23,y-h*.54,x+t*r,y-h*.36);c.lineTo(x+t*(r+.8),y-h*.56);
   stroke('#382f20',1.3);stroke(glint,.58);
  }
  if(top){line(ink,1.5,x,y-h,x,y-h-5.6);oval(x,y-h-3,1.35,1.6,'#bd8731')}
 }
 function hall(x,y,w,h,royal=false,top=false,small=false){
  const a=w*.39,body=royal?'#9b4d33':one(['#eedeb9','#dcc69c','#efdfbb','#c9b48c']);
  box(x-a-2,y-3,a*2+4,3.3,'#b39d72',ink,.68);
  form([x-a,y-3,x-a,y-h,x+a,y-h,x+a,y-3],body,ink,.63);
  box(x-a,y-h,a*2,h*.23,'#524131');
  const bays=w>55?7:w>31?5:3;
  for(let i=0;i<bays;i++){
   const f=x-a+i*(a*2/bays),width=2*a/bays;
   box(f,y-h,1.6,h-2,timber,ink,.4);
   if(h>7){
    const center=i===fl(bays/2);
    box(f+2,y-h*.74,Math.max(1,width-3.1),Math.max(1,h*(center?.74:.52)-2),center?'#3b3025':one(['#5b4935','#86754e','#584835']));
    if(!center&&width>5){
     line('#e8cb8e',.52,f+width*.6,y-h*.73,f+width*.6,y-h*.29);
     line('#e8cb8e',.52,f+2,y-h*.55,f+width-1,y-h*.55)
    }
   }
  }
  box(x+a-1,y-h,1.5,h-2,timber,ink,.37);
  line('#60462b',1,x-a,y-h+1.3,x+a,y-h+1.3);
  if(!small){
   box(x-4.4,y-h+1,8.8,3,'#394c3f','#dfb26a',.4);
   box(x-w*.08,y-1,w*.16,2.2,'#d2c095',bank,.5);
  }
  roof(x,y-h,w,Math.max(3,w*(top?.28:small?.16:.18)),royal,top)
 }
 function gate(x,y,w,royal=false){
  const h=w*.23;
  form([x-w*.52,y,x-w*.45,y-h,x+w*.45,y-h,x+w*.52,y],royal?'#99513a':'#ab9877',ink,.8);
  for(let i=0;i<4;i++)line('#392f2355',.5,x-w*.45,y-i*h/4,x+w*.45,y-i*h/4);
  for(let i=-1;i<=1;i++){
   const X=x+i*w*.26,y1=y-h*.41,a=w*(i===0?.076:.052);
   c.beginPath();c.moveTo(X-a,y);c.lineTo(X-a,y1);c.arc(X,y1,a,pi,tau);c.lineTo(X+a,y);c.closePath();fill('#3c3226');stroke('#eee2bd',.6)
  }
  box(x-w*.46,y-h-1.6,w*.92,2.5,'#cab48a',ink,.7);
  hall(x,y-h,w*.92,w*.16,royal);
  if(w>40)hall(x,y-h-w*.19,w*.69,w*.115,royal)
 }
 function pagoda(x,y,z=1,royal=false){
  sprig(x,y,z,z,()=>{
   for(let k=0;k<6;k++){
    const u=-k*10+k*k*.17,w=28-k*2.35;
    box(-w*.26,u-9,w*.52,10,royal?'#aa6138':'#ddc393',ink,.74);
    for(let j=-1;j<2;j++)box(j*w*.15-1,u-6.4,2,4,'#443629');
    roof(0,u-8,w,k===5?7:4.5,royal,k===5);
   }
   line(ink,1,0,-56,0,-71);
   for(let i=1;i<5;i++)oval(0,-58-2.2*i,3-i*.46,.72,'#987237')
  })
 }
 function arch(){
  for(let i=0;i<4;i++){
   const x=[-34,-15,15,34][i],b=(i===1||i===2)?52:40;
   box(x-1.9,-b,3.8,b,'#b55e38',ink,.8);box(x-3,-5,6,5,light,ink,.75)
  }
  for(let i=-1;i<=1;i++){
   const x=i*25,b=i?-36:-47,w=i?20:33;
   box(x-w/2,b,w,10,'#a56639',ink);
   box(x-w*.3,b+2,w*.6,5.5,cedar,'#f6d081',.6);
   for(let j=0;j<4;j++)box(x-6+j*3.3,b+3,1.3,2.7,'#edd189');
   roof(x,b,w+9,8,true);
   line(ink,1.4,x-w/2,b+14,x+w/2,b+14)
  }
 }
 function town(w=170,h=42,royal=false,wall=true,style=0){
  const count=fl(w/6);
  for(let i=0;i<count;i++){
   const r=rn(-.49,.49),px=w*r,t=i/count;
   const py=-h*(1-t)*.84-5+Math.abs(r)*h*.2;
   if(random()<.28)pine(px,py,rn(9,25));
   else hall(px,py,rn(13,27),rn(5,10),royal&&random()<.16,false,true)
  }
  if(style===1)pagoda(-w*.23,-11,.88);
  if(style===2)bridge(-w*.18,2,52);
  if(royal){
   for(let i of [-1,1]){hall(i*w*.26,-h*.42,w*.19,12,true);hall(i*w*.31,-h*.24,w*.22,10,true)}
   hall(0,-h*.71,w*.23,14,true);
   hall(0,-h*.43,w*.36,16,true);
   if(w>160)hall(0,-h*.23,w*.27,12,true)
  }else{hall(w*.12,-h*.24,w*.27,10,false)}
  if(!wall)return;
  const r=w*.51;
  form([-r,0,-r+6,-14,r-6,-14,r,0],'#a39873',ink,.86);
  for(let i=0;i<5;i++){
   const y=-i*2.3-1.5;
   line('#544e394f',.57,-r+3,y,r-3,y);
   for(let x=-r+4+(i%2)*3;x<r-3;x+=6)line('#52442d42',.65,x,y,x,y-2)
  }
  for(let x=-r+5;x<r-6;x+=5)box(x,-16,3.2,3.4,'#b9a983',ink,.57);
  line('#514634',1,-r+4,-12,r-4,-12);
  for(const t of [-1,1])hall(t*w*.444,-12,w*.145,7,royal,false,true);
  gate(0,1,royal?49:32,royal)
 }
 function landmark(type,x,y,i){
  const K=type==='capital'?1.05:type==='royal'?.76:1;
  const sy=U*K,sx=Math.min(Q,U)*K;
  const width=type==='capital'?122:['wall','suzhou','street','garden','sky','fort','royal'].includes(type)?82:58;
  if(type==='plain')return;
  const bed=V===4;
  if(bed)vapor(x,y+4,width*sx*1.4,17,.96);
  wash(x,y,width*sx*1.43,sy*15,bed?'#c7b38484':'#9d945a8f');
  sprig(x,y,sx,sy,()=>{
   if(!['boat','ferry','bridge','reed'].includes(type)){
    for(let j=0;j<14;j++){
     const u=rn(-width,width);
     line(one(['#ad9a6d99','#7e703fa6','#86724c88']),rn(.4,1.3),u,rn(-2,3),u+rn(2,11),rn(1,3));
    }
    if(!['peak','rock'].includes(type)){
     for(const j of [-1,1])grove(j*width*.73,-4,width*.4,rn(20,41),6)
    }
   }
   switch(type){
    case 'peak':
     crag(7,2,90,81,'#527469',.96,true);crag(-35,1,51,60,'#455e55',.84,true);
     crag(21,2,60,49,'#9f8c5a',.73,true);grove(-15,0,36,24,8);
     form([10,-1,9,-7,18,-19,28,-17,31,-11,37,-3,30,0],'#d0b283',ink,1.1);
     line('#695139',.7,17,-14,15,-7,29,-4);pine(43,-3,23);break;
    case 'sky':
     crag(-10,2,82,44,'#678a7d',.62);
     pagoda(-38,-7,.69,true);hall(3,-22,45,14,true,true);hall(27,-7,48,14,true);hall(-5,0,52,15,true);
     hall(56,1,24,9,true,true);pine(-65,1,18);break;
    case 'rock':
     oval(0,-6,64,10,'#7e9e8b');oval(7,-7,44,5,'#c9cb9d');
     crag(-14,1,53,43,'#53736a',.96,true);
     pine(22,0,39);pine(36,1,24);
     form([-9,-2,-13,-13,-9,-26,-3,-29,8,-23,11,-15,8,-8,13,-3],'#b4a382',ink,.85);
     for(let j=0;j<9;j++)oval(-18+rn(-5,4),-8+rn(-4,3),2,4,j%2?'#a6462e':'#5b743b',rn(-1,1));
     break;
    case 'capital':town(190,54,true);break;
    case 'wall':town(123,39,false,true,1);break;
    case 'suzhou':town(119,34,false,false,2);pagoda(32,-6,.89);will(-52,1,31);break;
    case 'fort':town(107,28,false,true);break;
    case 'royal':town(146,48,true,false);break;
    case 'street':hall(-33,-9,48,14);hall(32,-10,43,13);gate(-31,0,31);gate(32,0,31);break;
    case 'garden':will(-50,-1,36);hall(26,-9,42,12);bridge(-18,0,48);hall(-18,-11,31,13,false,true);hall(30,-1,58,13);will(52,-2,27);break;
    case 'pagoda':pagoda(-11,-3,.85);hall(18,0,39,11);hall(-28,1,35,11);break;
    case 'house':hall(2,-8,56,16,V===4);hall(-28,1,29,10);hall(27,1,33,10);break;
    case 'gate':gate(0,0,55);break;
    case 'village':hall(-21,-7,30,10);hall(9,-4,34,10);hall(27,1,25,8);will(-31,2,24);break;
    case 'arch':arch();break;
    case 'bridge':bridge(0,-1,86);will(-41,0,27);break;
    case 'reed':
     oval(0,-3,41,8,'#7d9a7e');
     for(let i=0;i<64;i++){
      const a=rn(-39,39),h=rn(4,21),t=rn(-5,3);line('#6a7135',.9,a,0,a+t,-h);oval(a+t,-h-1,.95,2.4,'#92723e',t*.04)
     }
     break;
    case 'tent':
     for(let i=-1;i<=1;i++){box(i*30-11,-12,22,13,'#f2e5c6',ink);form([i*30-15,-12,i*30-3,-21,i*30+6,-21,i*30+15,-12],'#f2dfb8',ink);box(i*30-6,-11,12,11,'#695841')}
     break;
    case 'boat':boat(4,-2,1.05);will(-44,3,38);break;
    case 'ferry':boat(12,-1,1.14,0);crag(-36,4,53,53,'#466864',.88,true);pine(-49,0,30);break;
   }
   if(bed&&type!=='ferry')vapor(16,4,width*1.5,7,.84)
  })
 }
 return {rn,one,stroke,form,box,line,oval,wash,sprig,crag,vapor,pine,grove,will,boat,bridge,roof,hall,gate,pagoda,arch,town,landmark};
}
