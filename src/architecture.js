const brick=0xaa4938,red=0xb13524,walnut=0x653322,beam=0x843324,jade=0x29635e,ivory=0xf5e6c7,pearl=0xe9e3cf,stone=0xd4c6ad,flax=0xf3c873,gold=0xeab05d;
const gray=0x4a595f,teal=0x387575,blue=0x3a5057,ochre=0xc77339,olive=0x62684a;
const both=[-1,1];
function crown(w,d,y,h,tile,fine=false,pointed=false){
 const a=w*.5,b=d*.5,lead=pointed?0:max(0,a-b*.68),lift=min(h*.48,b*.35),trim=fine?gold:tint(tile,1.34);
 function pt(i,j,t){
  return [i*mix(lead,a,t),y+h*(1-t)**1.6+lift*abs(i)**4*abs(j)**3*t*t,j*b*t]
 }
 const sides=fine?8:4,steps=fine?5:3;
 for(const s of both){
  for(let k=0;k<steps;k++){
   const l=k/steps,r=(k+1)/steps;
   for(let i=0;i<sides;i++){
    const l0=i/sides,r0=(i+1)/sides,u=l0*2-1,v=r0*2-1;
    poly(pt(u,s,l),pt(v,s,l),pt(v,s,r),pt(u,s,r),tile,2,uv(l0,l),uv(r0,l),uv(r0,r),uv(l0,r));
    poly(pt(s,u,l),pt(s,v,l),pt(s,v,r),pt(s,u,r),tile,2,uv(l0,l),uv(r0,l),uv(r0,r),uv(l0,r))
   }
   for(const t of both){
    const p=pt(s,t,l),q=pt(s,t,r);
    rod(add(p,[0,.10,0]),add(q,[0,.10,0]),fine?.17:.115,trim, fine?.17:.115,4)
   }
  }
  for(let i=0;i<sides;i++){
   const u=i*2/sides-1,v=(i+1)*2/sides-1;
   for(const [p,q] of [[pt(u,s,1),pt(v,s,1)],[pt(s,u,1),pt(s,v,1)]]){
    const p1=add(p,[0,-.23,0]),q1=add(q,[0,-.23,0]);
    poly(p,q,q1,p1,trim);poly(p1,q1,add(q1,[0,-.14,0]),add(p1,[0,-.14,0]),walnut);
    const heel=t=>[t[0]*.77,y-.21,t[2]*.77];
    poly(p1,q1,heel(q1),heel(p1),walnut);poly(heel(q1),heel(p1),[0,y-.34,0],null,walnut)
   }
  }
  if(fine){
   for(let t of both){
    let e=pt(s,t,1);
    rod(e,add(e,[s*.42,.43,t*.39]),.22,trim,.135);
    rod(add(e,[s*.42,.43,t*.39]),add(e,[s*.59,1.02,t*.54]),.14,trim,.022);
    box(e[0]*.945,e[1]-.68,e[2]*.945,.14,.8,.14,gold)
   }
  }
 }
 if(lead>.12){
  box(0,y+h+.08,0,lead*2+.65,fine?.46:.31,.45,trim);
  box(0,y+h+.35,0,lead*2+.8,.13,.56,fine?flax:tile);
  for(let t of both){
   rod([t*(lead+.06),y+h+.21,0],[t*(lead+.48),y+h+.77,0],.35,trim,.19,5);
   if(fine)rod([t*(lead+.48),y+h+.70,0],[t*(lead+.24),y+h+1.36,0],.24,flax,.04)
  }
 }else{
  rod([0,y+h,0],[0,y+h+1.75,0],.51,gold,.025,8);
  rod([0,y+h+.39,0],[0,y+h+.74,0],.60,flax,.31,8)
 }
}
function rail(a,b,col=pearl,height=1.18){
 const d=hypot(...sub(a,b)),n=Math.ceil(d/2.55);
 for(let i=0;i<=n;i++){
  const p=add(a,sub(b,a),i/n);
  box(p[0],p[1]+height*.5,p[2],.25,height,.25,col);
  box(p[0],p[1]+height,p[2],.36,.18,.36,col)
 }
 for(const h of [.28,.82])rod(add(a,[0,height*h,0]),add(b,[0,height*h,0]),.105,col,.105,4)
}
function stairs(x,z,w,h,len,n){
 for(let i=0;i<n;i++)box(x,h*(1-i/n)*.5,z+(i+.5)*len/n,w,h*(1-i/n),len/n,pearl);
 for(const t of both)rod([x+t*w/2,h+.1,z],[x+t*w/2,.1,z+len],.26,stone,.26,4)
}
function lamp(x,y,z){
 box(x,y+.74,z,.06,.65,.06,walnut);
 rod([x,y-.48,z],[x,y-.25,z],.23,red,.48,8,4);rod([x,y-.25,z],[x,y+.25,z],.48,red,.48,8,4);
 rod([x,y+.25,z],[x,y+.48,z],.48,red,.23,8,4);
 box(x,y-.54,z,.45,.14,.45,flax);box(x,y+.5,z,.44,.16,.44,flax);box(x,y-.95,z,.11,.7,.11,gold)
}
function sign(name,z,y,w=4.8){
 if(!name)return;
 const id=plaque(name),r=w/2,h=w/8;
 box(0,y,z-.08,w+.21,2*h+.21,.14,gold);
 poly([-r,y-h,z],[r,y-h,z],[r,y+h,z],[-r,y+h,z],0xffffff,id)
}
function story(w,d,y,h,opt,level){
 const {gate,open,name,rich,wall=0xf3deba}=opt;
 let a=w/2,b=d/2,k=rich?.22:.16,cols=w>=21?7:w>=14?5:3;
 if(!open){
  const ww=w-1.45,dd=d-1.6;
  if(gate){
   const len=ww*.21;
   for(const t of both){
    box(t*(ww-len)*.5,y+h*.5,0,len,h,dd,brick,6);
    box(t*ww*.268,y+h*.43,0,.52,h*.86,dd*.91,beam)
   }
   box(0,y+h*.89,0,ww,h*.22,dd,red);
   for(let i of [-1,0,1]){
    const mid=i*ww*.19;
    box(mid,y+h*.38,0,ww*.174,h*.76,.29,red);
    for(const side of both){
     box(mid+side*ww*.042,y+h*.38,.17,ww*.077,h*.69,.09,brick);
     box(mid+side*.25,y+h*.36,.24,.2,.35,.12,gold)
    }
   }
  }else{
   box(0,y+h*.5,0,ww,h,dd,wall);
   const width=ww/cols;
   for(const dir of both){
    for(let i=0;i<cols;i++){
     let x=width*(i-cols/2+.5),z=dir*(dd/2+.045);
     box(x,y+h*.43,z,width*.93,h*.79,.1,beam);
     const n=rich?3:2;
     for(let j=0;j<n;j++){
      let l=x+width*.85*((j+.5)/n-.5),dx=width*.39/n,t=y+h*.73,bm=y+h*(i===(cols-1)/2?.16:.29),pz=z+.065*dir;
      poly([l-dx,bm,pz],[l+dx,bm,pz],[l+dx,t,pz],[l-dx,t,pz],0xc99356,3)
     }
     box(x,y+h*.15,z+.061*dir,width*.76,h*.13,.026,red)
    }
   }
   for(const s of both)box(s*(ww/2+.035),y+h*.47,0,.08,h*.48,dd*.55,beam);
  }
 }
 for(const s of both){
  box(0,y+h-.33,s*b,w+.48,.5,.38,jade);
  box(0,y+h-.61,s*b,w+.4,.12,.39,flax);
  box(0,y+h-.13,s*b,w+.77,.15,.5,beam);
  box(s*a,y+h-.33,0,.39,.52,d,jade);
  let posts=open?1:cols;
  for(let i=0;i<=posts;i++){
   const x=(i/posts-.5)*w;
   rod([x,y,s*b],[x,y+h-.18,s*b],k*1.23,red,k,rich?8:5);
   box(x,y+.17,s*b,k*3,.34,k*3,stone);
   box(x,y+h-.72,s*b,k*2.4,.27,k*2.4,gold);
   box(x,y+h-.15,s*b,k*4.35,.42,k*3.6,red);
   if(rich){
    box(x,y+h+.035,s*b,1.34,.25,1.12,jade);
    box(x,y+h+.115,s*b,1.65,.11,1.25,flax)
   }
  }
  if(rich||open||gate)lamp(s*(open?a*.81:gate?a*.71:a*.86),y+h-1.2,b+.66);
  if(level&&!open)rail([-a,y+.03,s*b],[a,y+.03,s*b],red,.99)
 }
 if(name&&!level)sign(name,b+.48,y+h-.68,clamp(w*.41,3.0,6.6));
}
function building(x,z,w,d,opt={}){
 local(x,z,opt.a||0,()=>{
  const {rich=false,gate=false,open=false,layers=1,tile=gray}=opt;
  const base=opt.base??(rich?1.45:.72),h=opt.height??(rich?5.8:4.15),pad=rich?1.17:.62;
  shadow(0,0,w*.87,d*1.27,.45);
  box(0,base*.47,0,w+2*pad,base*.94,d+2*pad,stone,6);
  box(0,base-.135,0,w+2*pad+.46,.27,d+2*pad+.41,pearl);
  const front=d/2+pad+.16,walk=min(w*.53,8.4);
  if(!opt.noStairs)stairs(0,front,walk,base,base*1.64,rich?6:3);
  if(rich&&!gate&&!open)for(const t of both){
   rail([t*(walk*.5+.6),base,front],[t*(w/2+pad),base,front]);
   rail([t*(w/2+pad),base,front],[t*(w/2+pad),base,-front])
  }
  let y=base;
  for(let i=0;i<layers;i++){
   const wi=w-i*2.1,di=d-i*1.12,hi=h-i*.45;
   story(wi,di,y,hi,opt,i);
   y+=hi+.38;
   const f=rich?3.65:2.65;
   if(i===layers-1)crown(wi+f,di+f,y,opt.roofH??(min(wi*.28,di*.49,6.4)),tile,rich||!!opt.name,open&&abs(w-d)<1.5);
   else{
    crown(wi+f,di+f,y,di*.32,tile,true,open);
    y+=1.85;box(0,y-.4,0,wi-.04,.85,di-.12,beam);box(0,y-.12,0,wi+.38,.21,di+.19,flax)
   }
  }
 },opt.y||0)
}
function wing(x,z,w,d=5,a=0,tile=gray){
 local(x,z,a,()=>{
  shadow(0,0,w*.78,d*1.1,.33);
  box(0,.3,0,w+.8,.6,d+.8,pearl);box(0,2.26,0,w,3.5,d,ivory);
  for(const s of both){
   box(0,3.7,s*d/2,w+.5,.46,.36,beam);
   let num=Math.ceil(w/3.3);
   for(let i=0;i<num;i++){
    const X=(i+.5-num/2)*w/num,zp=s*(d/2+.09),r=w/num*.38;
    box(X,2.3,zp,2*r+.44,2.53,.16,beam);
    let zz=zp+.091*s;
    poly([X-r,1.63,zz],[X+r,1.63,zz],[X+r,3.27,zz],[X-r,3.27,zz],0xc2915d,3);
    box(X-r-.24,2.14,s*(d/2+.42),.3,3.55,.3,red)
   }
  }
  crown(w+1.65,d+2.11,4.12,2.23,tile)
 })
}
function wall(x,z,len,dir=0,col=ivory,h=3.15){
 local(x,z,dir,()=>{
  box(0,h*.5,0,len,h,.72,col,6);box(0,.27,0,len,.54,.82,0x93897b);
  box(0,h-.12,0,len+.2,.22,.98,pearl);
  for(let s of both)poly([-len/2,h+.6,0],[len/2,h+.6,0],[len/2,h,.72*s],[-len/2,h,.72*s],blue,7);
  box(0,h+.62,0,len+.28,.2,.28,gray)
 })
}
function fence(x1,z1,x2,z2,col=ivory,h=3.15){
 wall((x1+x2)/2,(z1+z2)/2,hypot(x2-x1,z2-z1),Math.atan2(z2-z1,x2-x1),col,h)
}
function moon(x,z,r=1.84){
 const n=28;
 for(let j=0;j<n;j++){
  const point=(i,b)=>[x+r*cos(i*tau/n),r+.05+r*sin(i*tau/n),z+b];
  const border=i=>{let t=i*tau/n;return [x+r*cos(t)*(1.19/max(abs(cos(t)),abs(sin(t)))),r+.05+r*sin(t)*(1.003/max(abs(cos(t)),abs(sin(t)))),z]};
  let a=point(j,0),b=point(j+1,0);
  poly(a,b,border(j+1),border(j),ivory);rod(a,b,.166,gray,.166,5)
 }
 box(x,r*2+.12,z,4.8,.29,1.1,gray)
}
function gallery(x1,z1,x2,z2,color=teal){
 const l=hypot(x2-x1,z2-z1);
 local((x1+x2)/2,(z1+z2)/2,Math.atan2(z2-z1,x2-x1),()=>{
  box(0,.35,0,l,.71,2.88,pearl);
  for(const s of both){
   const n=Math.ceil(l/3.7);
   for(let i=0;i<=n;i++)box((i/n-.5)*l,2.15,s*1.17,.31,3.5,.31,red);
   box(0,1.25,s*1.19,l,.15,.16,brick);
   box(0,3.72,s*1.19,l,.42,.35,jade);
   poly([-l/2,5.2,0],[l/2,5.2,0],[l/2,4,2.15*s],[-l/2,4,2.15*s],color,7);
   box(0,3.96,s*2.09,l,.2,.21,flax)
  }
  box(0,5.23,0,l+.24,.2,.3,gray)
 })
}
