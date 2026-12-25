// Map coordinates use +x east, +z south and +y up. Geometry is static, only the camera moves.
const {cos,sin,hypot,abs,PI,floor,min,max,sqrt}=Math, tau=2*PI;
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),mix=(a,b,t)=>a+(b-a)*t;
let seed=1923;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const random=(a,b)=>mix(a,b,rand()),pick=a=>a[floor(rand()*a.length)];
const rgb=c=>[c>>16,(c>>8)&255,c&255], hex=c=>'#'+c.toString(16).padStart(6,'0');
const tint=(c,t)=>rgb(c).reduce((a,b)=>a*256+clamp(Math.round(b*t),0,255),0);
const norm=([x,y,z])=>{const n=hypot(x,y,z)||1;return [x/n,y/n,z/n]};
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
const add=(p,q,k=1)=>[p[0]+q[0]*k,p[1]+q[1]*k,p[2]+q[2]*k];
function surface(w,h=w){let a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d')}
const texWidth=2240,texHeight=3840,texScale=8,shadowSpan=560;
const ground=surface(1),signs=surface(1);
function resetMesh(){
 seed=1923;frame=identity;count=nSign=0;occluders.length=0;
 ground.canvas.width=texWidth;ground.canvas.height=texHeight;
 ground.setTransform(texScale,0,0,texScale,texWidth/2,texHeight/2);
 signs.canvas.width=signs.canvas.height=1024;
 data=new Float32Array(STRIDE*900000);bits=new Uint32Array(data.buffer)
}
let nSign=0;
function plaque(name){
 const id=nSign++,u=id%4*256,v=floor(id/4)*64,s=signs;
 s.fillStyle=name==='荣禧堂'?'#263334':'#39271c';s.fillRect(u,v,256,64);
 s.lineWidth=2;s.strokeStyle='#ce9955';s.strokeRect(u+4,v+4,248,56);
 s.font='bold 43px "Songti SC","Noto Serif CJK SC",SimSun,serif';s.fillStyle='#ffd68b';
 s.textBaseline='middle';s.textAlign='center';
 [...name].reverse().forEach((t,i)=>s.fillText(t,u+128+(i-(name.length-1)*.5)*(name.length===5?45:52),v+30));
 return 10+id;
}
const sun=norm([-.57,1,.48]),lightR=norm(cross([0,1,0],sun)),lightU=cross(sun,lightR);
const identity=[0,0,1,0,0];
let frame=identity;
function local(x,z,a,fn,y=0){
 const old=frame,[ox,oz,c,s,h]=old;
 frame=[ox+c*x-s*z,oz+s*x+c*z,c*cos(a)-s*sin(a),s*cos(a)+c*sin(a),y+h];
 fn();frame=old
}
function world(x,y,z){const [ox,oz,c,s,h]=frame;return [ox+c*x-s*z,y+h,oz+s*x+c*z]}
const STRIDE=6;
// Index whole objects so a close view can omit foreground roofs without slicing their geometry.
const occluders=[];
function frameObject(builder,offset=0){
 return function(x,z,...args){
  const start=count,at=world(x,0,z);
  builder(x,z,...args);
  occluders.push({start,end:count,at,offset})
 }
}
let count=0,data,bits;
function write(p,cc,nn,uv){
 const [a,b,c,s,h]=frame;
 let j=count++*STRIDE;
 data[j]=a+p[0]*c-p[2]*s;data[j+1]=p[1]+h;data[j+2]=b+p[0]*s+p[2]*c;
 bits[j+3]=cc;bits[j+4]=nn;bits[j+5]=uv
}
const uv=(a,b)=>(Math.round(a*65535)&65535)|(Math.round(b*65535)<<16);
function poly(a,b,c,d,col,kind=0,t0=0,t1=65535,t2=4294967295,t3=4294901760){
 if((count+6)*STRIDE>data.length){
  const more=new Float32Array(Math.ceil(data.length*1.6));more.set(data);data=more;bits=new Uint32Array(data.buffer)
 }
 let [x,y,z]=norm(cross(sub(b,a),sub(c,a)));
 if(!x&&!y&&!z&&d)[x,y,z]=norm(cross(sub(c,a),sub(d,a)));
 const [, ,co,si]=frame,nx=x*co-z*si,nz=x*si+z*co;
 const nn=(Math.round(nx*127)&255)|((Math.round(y*127)&255)<<8)|((Math.round(nz*127)&255)<<16);
 const cc=(col>>16)|((col>>8&255)<<8)|((col&255)<<16)|(kind<<24);
 write(a,cc,nn,t0);write(b,cc,nn,t1);write(c,cc,nn,t2);
 if(d){write(a,cc,nn,t0);write(c,cc,nn,t2);write(d,cc,nn,t3)}
}
function box(x,y,z,w,h,d,c,m=0,base=false){
 const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z+d/2,k=z-d/2;
 const A=[l,b,f],B=[r,b,f],C=[r,b,k],D=[l,b,k],E=[l,t,f],F=[r,t,f],G=[r,t,k],H=[l,t,k];
 poly(A,B,F,E,c,m);poly(B,C,G,F,c,m);poly(C,D,H,G,c,m);poly(D,A,E,H,c,m);
 poly(E,F,G,H,c,m);if(base)poly(D,C,B,A,c,m)
}
function rod(a,b,r,col,r2=r,n=6,m=0){
 const d=norm(sub(b,a)),u=norm(cross(d,abs(d[1])<.94?[0,1,0]:[1,0,0])),v=cross(d,u);
 let p=add(a,u,r),q=add(b,u,r2);
 for(let i=1;i<=n;i++){
  let t=i*tau/n,k=add(u.map(e=>e*cos(t)),v,sin(t)),p1=add(a,k,r),q1=add(b,k,r2);
  poly(p,p1,q1,q,col,m);p=p1;q=q1
 }
}
function shadow(x,z,w,d,strength=.3){
 const [X,,Z]=world(x,0,z),s=ground;
 s.save();s.translate(X,Z);s.rotate(Math.atan2(frame[3],frame[2]));s.scale(w,d);
 const g=s.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(39,44,24,'+strength+')');g.addColorStop(1,'rgba(39,44,24,0)');
 s.fillStyle=g;s.fillRect(-1,-1,2,2);s.restore()
}
function cameraBasis({a,e,x,z,y,span,dx,dy},w,h){
 const r=[cos(a),0,-sin(a)],u=[-sin(a)*sin(e),cos(e),-cos(a)*sin(e)],n=[sin(a)*cos(e),sin(e),cos(a)*cos(e)];
 const scale=h/span,dist=span*(3.3+2.8*clamp((span-75)/210,0,1))/max(.0000001,1-clamp((e-1.16)/(.5*PI-1.16),0,1));
 return {r,u,n,target:[x,y,z],scale,dist,dx,dy,w,h}
}
function project(v,p){
 const q=sub(p,v.target),depth=dot(v.n,q),k=v.scale/(1-depth/v.dist);
 return [v.w*.5+v.dx+k*dot(v.r,q),v.h*.5+v.dy-k*dot(v.u,q),depth,k]
}
const vertexSource=`#version 300 es
precision highp float;
layout(location=0) in vec3 xyz;
layout(location=1) in vec4 paint;
layout(location=2) in vec3 normal;
layout(location=3) in vec2 st;
uniform vec3 r,u,n,center,sun,R,U;
uniform vec4 screen;
uniform float distanceToEye;
uniform bool baking;
out vec3 P,N,C,S;
out vec2 uv;
flat out int M;
void main(){
 M=int(paint.w*255.+.5); uv=st;
 vec3 shadows=vec3(dot(xyz,R)/${shadowSpan/2}.,dot(xyz,U)/${shadowSpan/2}.,-dot(xyz,sun)/210.);
 if(baking){gl_Position=vec4(shadows,1.);return;}
 vec3 q=xyz-center;
 float z=dot(n,q),w=1.-z/distanceToEye;
 gl_Position=vec4(vec2(dot(r,q),dot(u,q))*screen.xy+screen.zw*w,-z/620.,w);
 S=shadows*.5+.5; P=xyz; N=normal; C=paint.rgb;
}`;
const fragmentSource=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 P,N,C,S;
in vec2 uv;
flat in int M;
uniform sampler2DShadow shadows;
uniform sampler2D earth,signs,pigment;
uniform float night,texel;
uniform vec3 sun,n;
uniform bool baking;
out vec4 result;
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float lines(float v,float width){
 float d=max(.001,fwidth(v));return (1.-smoothstep(width-d*.5,width+d*.5,abs(fract(v)-.5)))*(1.-smoothstep(.38,1.,d));
}
vec4 brush(int slot,vec2 p){
 vec2 tile=vec2(float(slot%4),float(slot/4));
 return textureGrad(pigment,(tile+.01+.98*fract(p))*.25,dFdx(p)*.245,dFdy(p)*.245);
}
void main(){
 vec4 leaves=vec4(0.);
 if(M>=80){
  leaves=brush(M-76,uv);
  if(leaves.a<.21)discard;
 }
 if(baking){result=vec4(1.);return;}
 vec3 a=normalize(N);
 if(dot(a,n)<0.)a=-a;
 float lambert=max(dot(a,sun),0.);
 float slope=min(1.7,sqrt(max(0.,1.-lambert*lambert))/max(lambert,.001));
 vec3 t=S;t.z-=.00008+texel*(.1+2.18*slope);
 vec2 b=texel*vec2(.76,.35);
 float shade=.25*(texture(shadows,t+vec3(b,0.))+texture(shadows,t-vec3(b,0.))+texture(shadows,t+vec3(-b.y,b.x,0.))+texture(shadows,t+vec3(b.y,-b.x,0.)));
 float light=lambert*shade;
 vec3 color=C,glow=vec3(0.);
 float grain=hash(gl_FragCoord.xy)-.5;
 if(M==1){
  color=texture(earth,P.xz/vec2(${texWidth/texScale}.,${texHeight/texScale}.)+.5).rgb;
  glow=vec3(.018,.034,.046);
 }else if(M==2){
  color*=brush(0,uv*16.).rgb;
 }else if(M==3){
  color=brush(1,uv).rgb;
  glow=vec3(1.,.64,.27)*max(0.,color.r-.31)*1.24;
 }else if(M==4){
  glow=vec3(1.,.35,.09);
 }else if(M==5){
  color*=brush(13,uv).rgb*(1.05+grain*.12);
 }else if(M==6){
  float t=P.y*2.25;
  color*=1.-.14*max(lines(t,.045),lines((P.x+P.z)*.91+floor(t)*.5,.028));
 }else if(M==7){
  color*=1.-.24*lines((P.x+P.z)*2.,.08);
 }else if(M==8||M==9){
  color=brush(M-6,uv*vec2(M==8?7.:1.,1.)).rgb;
 }else if(M>=80){
  // The transparent leaf cells are filtered with premultiplied alpha.
  color=leaves.rgb/leaves.a;
 }else if(M>=10){
  vec2 tile=vec2(float((M-10)%4),float((M-10)/4));
  color=texture(signs,(tile+vec2(uv.x,1.-uv.y))/vec2(4.,16.)).rgb;
  glow=color*.8;
 }
 vec3 day=mix(color*(.858+a.y*.035+.172*light),vec3(.94,.78,.54),.085);
 vec3 evening=color*(vec3(.27,.34,.46)+vec3(.27,.245,.23)*light)+glow;
 result=vec4(mix(day,evening,night)+grain*.044,M>=80?.6:1.);
}`;
// A narrow line belongs to the object in front. A second difference of
// projected depth follows steps, ridges and silhouettes, ignoring flat slopes.
const inkVertex=`#version 300 es
void main(){
 gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);
}`;
const inkFragment=`#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D paper,relief;
uniform float strength;
out vec4 result;
void main(){
 ivec2 p=ivec2(gl_FragCoord.xy),end=textureSize(relief,0)-1;
 vec4 c=texelFetch(paper,p,0);
 if(c.a==0.){result=c;return;}
 float d=texelFetch(relief,p,0).r;
 ivec2 x=ivec2(1,0),y=ivec2(0,1);
 float a=texelFetch(relief,max(p-x,ivec2(0)),0).r+texelFetch(relief,min(p+x,end),0).r;
 float b=texelFetch(relief,max(p-y,ivec2(0)),0).r+texelFetch(relief,min(p+y,end),0).r;
 float edge=smoothstep(.04,.36,(max(a,b)*.5-d)*1240.);
 result=vec4(mix(c.rgb,min(c.rgb,vec3(.205,.128,.091)),edge*strength*(c.a<.8?.13:1.)),1.);
}`;
function shaderProgram(gl,vert,frag){
 const program=gl.createProgram();
 for(const [source,type] of [[vert,gl.VERTEX_SHADER],[frag,gl.FRAGMENT_SHADER]]){
  const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(program,sh);gl.deleteShader(sh)
 }
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 return program
}
function createRenderer(canvas,gl){
 const program=shaderProgram(gl,vertexSource,fragmentSource),textures=[];
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 const U={};for(const key of 'r u n center sun R U screen distanceToEye baking shadows earth signs pigment night texel'.split(' '))U[key]=gl.getUniformLocation(program,key);
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,count*STRIDE),gl.STATIC_DRAW);
 for(const [i,size,type,offset] of [[0,3,gl.FLOAT,0],[1,4,gl.UNSIGNED_BYTE,12],[2,3,gl.BYTE,16],[3,2,gl.UNSIGNED_SHORT,20]]){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,type,i!==0,24,offset)
 }
 function tex(i,name){
  const t=gl.createTexture();textures.push(t);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);
  for(let p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
  for(let p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);
  gl.uniform1i(U[name],i);return t
 }
 for(const [i,id,src] of [[1,'earth',ground],[2,'signs',signs],[3,'pigment',pigments]]){
  tex(i,id);
  if(i===3){
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,5);
   gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
  }
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src.canvas);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 }
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
 const size=min(gl.getParameter(gl.MAX_TEXTURE_SIZE),window.innerWidth<700?2048:3072);
 gl.uniform3fv(U.sun,sun);gl.uniform3fv(U.R,lightR);gl.uniform3fv(U.U,lightU);gl.uniform1f(U.texel,1/size);
 const depth=tex(0,'shadows');gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,size,size);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
 const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Depth texture unavailable');
 gl.bindTexture(gl.TEXTURE_2D,null);gl.uniform1i(U.baking,1);gl.viewport(0,0,size,size);
 gl.clear(gl.DEPTH_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,count);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 gl.bindTexture(gl.TEXTURE_2D,depth);gl.uniform1i(U.baking,0);
 const ink=shaderProgram(gl,inkVertex,inkFragment),pass=gl.createFramebuffer();
 gl.useProgram(ink);
 const strength=gl.getUniformLocation(ink,'strength');
 const targets=[[4,'paper',gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.COLOR_ATTACHMENT0],
  [5,'relief',gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,gl.DEPTH_ATTACHMENT]];
 const attachments=[];
 for(const [i,name] of targets){
  U[name]=gl.getUniformLocation(ink,name);
  attachments[i]=tex(i,name);
  for(let p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST)
 }
 let w=0,h=0;
 const paint=(v,night)=>{
  gl.bindFramebuffer(gl.FRAMEBUFFER,pass);
  if(w!==canvas.width||h!==canvas.height){
   w=canvas.width;h=canvas.height;
   for(const [i,,internal,format,type,attachment] of targets){
    gl.activeTexture(gl.TEXTURE0+i);
    gl.texImage2D(gl.TEXTURE_2D,0,internal,w,h,0,format,type,null);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,attachment,gl.TEXTURE_2D,attachments[i],0)
   }
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Ink pass unavailable')
  }
  gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
  gl.viewport(0,0,canvas.width,canvas.height);
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  for(let i of ['r','u','n'])gl.uniform3fv(U[i],v[i]);
  gl.uniform3fv(U.center,v.target);gl.uniform1f(U.distanceToEye,v.dist);
  gl.uniform4f(U.screen,2*v.scale/v.w,2*v.scale/v.h,2*v.dx/v.w,-2*v.dy/v.h);
  gl.uniform1f(U.night,night);
  visibleBatches(v,(start,end)=>gl.drawArrays(gl.TRIANGLES,start,end-start));
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);gl.useProgram(ink);
  gl.uniform1f(strength,.19+.56*clamp((v.scale-1)/9,0,1));
  gl.drawArrays(gl.TRIANGLES,0,3)
 };
 paint.dispose=()=>{
  gl.deleteFramebuffer(pass);gl.deleteProgram(ink);gl.deleteFramebuffer(fb);textures.forEach(t=>gl.deleteTexture(t));
  gl.deleteBuffer(buffer);gl.deleteProgram(program)
 };
 return paint
}
// The triangles are ordered by courtyard. Keep bounds for small contiguous
// runs so a detail view only needs nearby runs, without reordering any faces.
const blocks=[];
function indexBlocks(){
 blocks.length=0;
 for(let start=0;start<count;start+=1536){
  const end=min(count,start+1536);
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
  for(let j=start*STRIDE;j<end*STRIDE;j+=STRIDE){
   x0=min(x0,data[j]);y0=min(y0,data[j+1]);z0=min(z0,data[j+2]);
   x1=max(x1,data[j]);y1=max(y1,data[j+1]);z1=max(z1,data[j+2])
  }
  blocks.push({start,end,x0,y0,z0,x1,y1,z1})
 }
}
function visibleBatches(v,drawBatch){
 const hidden=[];
 if(v.scale*140>v.h){
  // Test the extreme corner of each box against the four screen edges
  // in homogeneous coordinates. Include both camera offset and perspective.
  const plane=(axis,k,t)=>{
   const q=add(axis.map(x=>x*k),v.n,-t/v.dist);
   return [...q,t-dot(q,v.target)+2]
  };
  const planes=[plane(v.r,v.scale,v.w*.5+v.dx),plane(v.r,-v.scale,v.w*.5-v.dx),
   plane(v.u,-v.scale,v.h*.5+v.dy),plane(v.u,v.scale,v.h*.5-v.dy)];
  for(const b of blocks){
   for(const [x,y,z,d] of planes){
    if(x*(x>=0?b.x1:b.x0)+y*(y>=0?b.y1:b.y0)+z*(z>=0?b.z1:b.z0)+d<0){
     hidden.push(b);break
    }
   }
  }
 }
 if(state.id&&state.lens===1&&!move&&cam.e<.55){
  const focus=byId[state.id];
  for(const o of occluders){
   const dx=o.at[0]-focus.x,dz=o.at[2]-focus.z;
   if(dx*v.n[0]+dz*v.n[2]>=8+o.offset&&abs(dx*v.r[0]+dz*v.r[2])<=focus.size*.8)hidden.push(o)
  }
  hidden.sort((a,b)=>a.start-b.start)
 }
 let start=0;
 for(const item of hidden){
  if(item.start>start)drawBatch(start,item.start);
  start=max(start,item.end)
 }
 if(count>start)drawBatch(start,count)
}
// A cached top view uses the same faces & map projection even if graphics acceleration is unavailable.
function planRenderer(canvas){
 const m=surface(texWidth,texHeight),g=canvas.getContext('2d'),tri=[];
 m.setTransform(texScale,0,0,texScale,texWidth/2,texHeight/2);m.drawImage(ground.canvas,-140,-240,280,480);
 for(let j=0;j<count*6;j+=18){
  if(data[j+1]+data[j+7]+data[j+13]>.1&&abs((bits[j+4]<<16)>>24)>5)tri.push(j)
 }
 tri.sort((i,j)=>data[i+1]+data[i+7]+data[i+13]-data[j+1]-data[j+7]-data[j+13]);
 m.lineWidth=.06;
 for(let j of tri){
  const c=bits[j+3],n=bits[j+4],lit=.74+.34*abs(((n<<24>>24)*sun[0]+(n<<16>>24)*sun[1]+(n<<8>>24)*sun[2])/127);
  const mat=c>>>24;
  if(mat>=80)continue;
  m.fillStyle=m.strokeStyle=hex(tint(((c&255)<<16)+(c&65280)+((c>>16)&255),lit*(mat===2?.58:1)));
  m.beginPath();m.moveTo(data[j],data[j+2]);m.lineTo(data[j+6],data[j+8]);m.lineTo(data[j+12],data[j+14]);m.closePath();m.fill();m.stroke()
 }
 return (v,night)=>{
  const p=canvas.width/v.w;g.resetTransform();g.clearRect(0,0,canvas.width,canvas.height);
  g.translate(p*(v.w/2+v.dx),p*(v.h/2+v.dy));g.scale(v.scale*p,v.scale*p);
  g.translate(-v.target[0],-v.target[2]);g.drawImage(m.canvas,-140,-240,280,480);
  canvas.style.filter=night?'brightness(55%) saturate(70%) hue-rotate(15deg)':''
 }
}
