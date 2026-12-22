// Orthographic shadow pass + perspective depth and ID pass, using the same triangles as WebGL.
// No downloads or remote rendering for browsers with hardware acceleration disabled.
function softwareRenderer(canvas){
 const f=data,bits32=bits,g=canvas.getContext('2d'),sheet=surface(1);
 const earth=ground.getImageData(0,0,texWidth,texHeight).data,labels=signs.getImageData(0,0,1024,1024).data;
 const sunSize=2048,ss=sunSize/shadowSpan,shadows=new Float32Array(sunSize*sunSize);
 const ceil=Math.ceil;
 function raster(v,w,h,depth,ids,lightPass){
  const {target:[tx,ty,tz],r:[rx,ry,rz],u:[ux,uy,uz],n:[nx,ny,nz]}=v;
  const k=w/v.w,s=v.scale*k,ox=w*.5+k*v.dx-.5,oy=h*.5+k*v.dy-.5,inv=1/v.dist;
  depth.fill(-1e20);
  function triangle(j,x0,y0,z0,x1,y1,z1,x2,y2,z2){
   if((x0<0&&x1<0&&x2<0)||(x0>=w&&x1>=w&&x2>=w))return;
   let q;
   if(y0>y1){q=x0;x0=x1;x1=q;q=y0;y0=y1;y1=q;q=z0;z0=z1;z1=q}
   if(y1>y2){q=x1;x1=x2;x2=q;q=y1;y1=y2;y2=q;q=z1;z1=z2;z2=q}
   if(y0>y1){q=x0;x0=x1;x1=q;q=y0;y0=y1;y1=q;q=z0;z0=z1;z1=q}
   const begin=max(0,ceil(y0)),end=min(h,ceil(y2));
   if(begin>=end)return;
   const m=(x2-x0)/(y2-y0),dz=(z2-z0)/(y2-y0);
   const den=x1-x0-m*(y1-y0);
   if(abs(den)<1e-7)return;
   const slope=(z1-z0-dz*(y1-y0))/den;
   const top=y1===y0?0:(x1-x0)/(y1-y0),btm=y1===y2?0:(x2-x1)/(y2-y1);
   for(let y=begin;y<end;y++){
    const a=x0+m*(y-y0),b=y<y1?x0+top*(y-y0):x1+btm*(y-y1);
    const l=max(0,ceil(min(a,b))),r=min(w,ceil(max(a,b)));
    let z=z0+(y-y0)*dz+slope*(l-a);
    for(let i=y*w+l,last=y*w+r;i<last;i++,z+=slope){
     if(z>=depth[i]){depth[i]=z;if(!lightPass)ids[i]=j}
    }
   }
  }
  // Clip the base, perimeter walls and other large triangles to the near plane.
  function clip(j,points){
   const zlim=v.dist*.86,poly=[];
   let a=points[2];
   for(let b of points){
    if((a[2]<zlim)!==(b[2]<zlim)){
     const t=(zlim-a[2])/(b[2]-a[2]);
     poly.push([mix(a[0],b[0],t),mix(a[1],b[1],t),zlim])
    }
    if(b[2]<zlim)poly.push(b);a=b
   }
   for(const q of poly){
    const f=1/(1-q[2]*inv);
    q[0]=ox+s*f*q[0];q[1]=oy-s*f*q[1];q[2]*=f
   }
   for(let i=2;i<poly.length;i++)triangle(j,...poly[0],...poly[i-1],...poly[i])
  }
  function batch(start,end){
   for(let j=start*6;j<end*6;j+=18){
    const x0=f[j]-tx,y0=f[j+1]-ty,z0=f[j+2]-tz;
    const x1=f[j+6]-tx,y1=f[j+7]-ty,z1=f[j+8]-tz;
    const x2=f[j+12]-tx,y2=f[j+13]-ty,z2=f[j+14]-tz;
    const d0=x0*nx+y0*ny+z0*nz,d1=x1*nx+y1*ny+z1*nz,d2=x2*nx+y2*ny+z2*nz;
    const limit=v.dist*.86;
    if(min(d0,d1,d2)>=limit)continue;
    const a0=x0*rx+y0*ry+z0*rz,a1=x1*rx+y1*ry+z1*rz,a2=x2*rx+y2*ry+z2*rz;
    const b0=x0*ux+y0*uy+z0*uz,b1=x1*ux+y1*uy+z1*uz,b2=x2*ux+y2*uy+z2*uz;
    if(max(d0,d1,d2)>limit){
     clip(j,[[a0,b0,d0],[a1,b1,d1],[a2,b2,d2]]);continue
    }
    const k0=1/(1-d0*inv),k1=1/(1-d1*inv),k2=1/(1-d2*inv);
    const h0=oy-s*k0*b0,h1=oy-s*k1*b1,h2=oy-s*k2*b2;
    if(max(h0,h1,h2)<0||min(h0,h1,h2)>=h)continue;
    triangle(j,ox+s*k0*a0,h0,d0*k0,ox+s*k1*a1,h1,d1*k1,ox+s*k2*a2,h2,d2*k2)
   }
  }
  if(lightPass)batch(0,count);else visibleBatches(v,batch)
 }
 raster({r:lightR,u:lightU,n:sun,target:[0,0,0],w:sunSize,scale:ss,dist:Infinity,dx:0,dy:0},sunSize,sunSize,shadows,null,true);
 // Compute affine world-space texture gradients once for plaques, windows and tiled roofs.
 const gradients=new Float32Array(count/3*8);
 for(let j=0;j<count*6;j+=18){
  const M=bits32[j+3]>>>24;
  if(M!==2&&M!==3&&M<10)continue;
  const a=[f[j+6]-f[j],f[j+7]-f[j+1],f[j+8]-f[j+2]],b=[f[j+12]-f[j],f[j+13]-f[j+1],f[j+14]-f[j+2]];
  const n=cross(a,b),da=cross(b,n),db=cross(n,a),scale=1/(dot(n,n)||1)/65535;
  for(let i=0;i<2;i++){
   const p=(bits32[j+5]>>>(i*16))&65535,d=((bits32[j+11]>>>(i*16))&65535)-p,e=((bits32[j+17]>>>(i*16))&65535)-p;
   let idx=j/18*8+4*i;
   for(let c=0;c<3;c++)gradients[idx+c]=(da[c]*d+db[c]*e)*scale;
   gradients[idx+3]=p/65535
  }
 }
 const [sx,sy,sz]=sun,[ax,ay,az]=lightR,[bx,by,bz]=lightU;
 function paint(v,w,h,night,depth,ids,rgba,fast){
  const {target:[tx,ty,tz],r:[rx,ry,rz],u:[ux,uy,uz],n:[nx,ny,nz]}=v;
  const k=w/v.w,s=v.scale*k,ox=w*.5+k*v.dx-.5,oy=h*.5+k*v.dy-.5,inv=1/v.dist;
  const glow=night?1:0;
  let j=-1,M=0,R=0,G=0,B=0,lambert=0,bias=0,ambient=0,noise=0,gidx=0;
  for(let row=0,index=0;row<h;row++){
   const a=(oy-row)/s;
   for(let x=0;x<w;x++,index++){
    const d=depth[index],pos=index*4;
    if(d < -1e15){rgba[pos+3]=0;continue}
    const b=(x-ox)/s,invP=1/(1+d*inv);
    const X=tx+(rx*b+ux*a+nx*d)*invP,Y=ty+(ry*b+uy*a+ny*d)*invP,Z=tz+(rz*b+uz*a+nz*d)*invP;
    if(ids[index]!==j){
     j=ids[index];const c=bits32[j+3],nn=bits32[j+4];
     M=c>>>24;R=c&255;G=c>>8&255;B=c>>16&255;
     const A=(nn<<24)>>24,T=(nn<<16)>>24,C=(nn<<8)>>24;
     const flip=(A*nx+T*ny+C*nz<0?-1:1)/127;
     lambert=max(0,(A*sx+T*sy+C*sz)*flip);ambient=.035*T*flip;
     bias=.05+1.52/ss*min(1.7,sqrt(max(0,1-lambert*lambert))/max(lambert,.001));
     gidx=j/18*8
    }
    let light=0;
    if(lambert>0){
     const px=(sunSize*.5+(X*ax+Y*ay+Z*az)*ss)|0,py=(sunSize*.5-(X*bx+Y*by+Z*bz)*ss)|0;
     const t=px+py*sunSize,z=sx*X+sy*Y+sz*Z+bias;
     if(fast)light=z>=shadows[t]?lambert:0;
     else light=.25*lambert*((z>=shadows[t-1])+(z>=shadows[t+1])+(z>=shadows[t-sunSize])+(z>=shadows[t+sunSize]))
    }
    let r=R,g=G,bv=B,lr=0,lg=0,lb=0,scale=1;
    noise=((Math.imul(index,1693745439)>>>24)/255)-.5;
    if(M===1){
     const t=4*(((Z*texScale+texHeight/2)|0)*texWidth+((X*texScale+texWidth/2)|0));
     r=earth[t];g=earth[t+1];bv=earth[t+2];lr=5;lg=9;lb=12
    }else if(M===2||M===3||M>=10){
     const xx=X-f[j],yy=Y-f[j+1],zz=Z-f[j+2],t=gidx;
     const u=xx*gradients[t]+yy*gradients[t+1]+zz*gradients[t+2]+gradients[t+3];
     const v=xx*gradients[t+4]+yy*gradients[t+5]+zz*gradients[t+6]+gradients[t+7];
     if(M===2){
      const f=u*19-floor(u*19);
      scale=.98+.095*sin(Y*1.65)+.06*noise;
      if(!fast&&s>2)scale*=1+(abs(f-.5)<.14?.24:abs(f-.26)<.055?-.17:0)-(abs(v*10-floor(v*10)-.5)<.028?.13:0)
     }else if(M===3){
      const bar=abs(v-.5)>.39||abs(u*5-floor(u*5)-.5)<.078||abs(v*6-floor(v*6)-.5)<.076;
      if(bar){r=99;g=38;bv=21}
      lr=bar?43:217;lg=.62*lr;lb=.19*lr
     }else{
      const a=(M-10)%4*256+min(255,max(0,u*256|0)),b=floor((M-10)/4)*64+min(63,max(0,(1-v)*64|0));
      const ix=4*(a+b*1024);
      r=labels[ix];g=labels[ix+1];bv=labels[ix+2];lr=r*.8;lg=g*.8;lb=bv*.8
     }
    }else if(M===4){lr=306;lg=73;lb=12}
    else if(M===5){light=.1+.76*light;scale+=.14*noise}
    else if(M===6&&s>4){
     const t=Y*2.25,p=(X+Z)*.91+floor(t)*.5;
     if(abs(t-floor(t)-.5)<.045||abs(p-floor(p)-.5)<.028)scale=.85
    }else if(M===7&&s>4){const t=X*1.24+Z*1.73;if(abs(t-floor(t)-.5)<.065)scale=.85}
    const grain=noise*4.8;
    rgba[pos]=r*scale*(night?.22+.44*light:.63+ambient+.55*light)+lr*glow+grain;
    rgba[pos+1]=g*scale*(night?.31+.37*light:.69+ambient+.475*light)+lg*glow+grain;
    rgba[pos+2]=bv*scale*(night?.45+.37*light:.76+ambient+.34*light)+lb*glow+grain;
    rgba[pos+3]=255
   }
  }
 }
 const buffers=[{},{}];
 return (v,night)=>{
  const fast=!!move||touches.size>0;
  const ratio=fast?min(.72,sqrt(270000/v.w/v.h)):min(2,sqrt(2350000/v.w/v.h));
  const w=max(1,Math.round(v.w*ratio)),h=max(1,Math.round(v.h*ratio)),b=buffers[+fast];
  if(b.w!==w||b.h!==h){
   b.w=w;b.h=h;b.depth=new Float32Array(w*h);b.ids=new Uint32Array(w*h);b.image=new ImageData(w,h)
  }
  raster(v,w,h,b.depth,b.ids,false);
  paint(v,w,h,night,b.depth,b.ids,b.image.data,fast);
  if(sheet.canvas.width!==w||sheet.canvas.height!==h){sheet.canvas.width=w;sheet.canvas.height=h}
  sheet.putImageData(b.image,0,0);
  g.clearRect(0,0,canvas.width,canvas.height);
  g.imageSmoothingQuality=fast?'low':'high';g.drawImage(sheet.canvas,0,0,canvas.width,canvas.height)
 }
}
