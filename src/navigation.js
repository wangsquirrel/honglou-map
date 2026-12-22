// All pan, zoom and fly gestures share the inverse of the renderer's projection.
// Cast the pointer ray onto the ground, including the offsets for drawers and cards.
function groundAt(p,x,y){
 const v=cameraBasis(p,W,H);
 const right=(x-W/2-p.dx)/v.scale,down=(y-H/2-p.dy)/v.scale;
 const depth=(down*v.u[1]-p.y)/max(.04,v.n[1]+down*v.u[1]/v.dist);
 const k=1-depth/v.dist;
 return {
  x:p.x+k*(right*v.r[0]-down*v.u[0])+depth*v.n[0],
  z:p.z+k*(right*v.r[2]-down*v.u[2])+depth*v.n[2]
 }
}
function alignGround(p,anchor,x,y){
 const point=groundAt(p,x,y);
 p.x=clamp(p.x+anchor.x-point.x,-135,135);
 p.z=clamp(p.z+anchor.z-point.z,-halfDepth-6,halfDepth+6);
 return p
}
function planLocked(){return flat||(state.id?state.lens===2:state.top)}
function manual(){
 if(state.playing)stopAuto();
 move=null;
 if(planLocked()){cam.a=0;cam.e=PI/2}
}
function pan(dx,dy){
 const x=W/2+cam.dx,y=H/2+cam.dy;
 alignGround(cam,groundAt(cam,x,y),x+dx,y+dy)
}
// Apply only the change in pitch along the zoom curve. A user-selected orbit
// angle survives the next wheel tick. Plans and detail lenses keep their pitch.
function zoomPose(start,span){
 const p={...start,span:clamp(span,minSpan(),maxSpan())};
 if(!planLocked()&&!state.id){
  const overview=baseCam(),range=Math.log(overview.span/minSpan());
  const pitch=s=>{
   const t=clamp(Math.log(s/minSpan())/range,0,1);
   return mix(.255,overview.e,t*t*(3-2*t))
  };
  p.e=clamp(start.e+pitch(p.span)-pitch(start.span),.205,1.515)
 }
 return p
}
function anchoredZoom(p,span,x,y){
 return alignGround(zoomPose(p,span),groundAt(p,x,y),x,y)
}
function zoom(k,x=W/2+cam.dx,y=H/2+cam.dy){
 const previous=move?.wheel?move:null;
 manual();
 const span=clamp((previous?.to.span??cam.span)*k,minSpan(),maxSpan());
 const to=anchoredZoom(cam,span,x,y);
 if(reduced||abs(span-cam.span)<.001)cam=to;
 else move={wheel:true,to,x,y,last:previous?.last??performance.now()};
 request()
}
function advanceZoom(now){
 // Accumulate trackpad ticks without restarting an ease-in on every event.
 const {to,x,y,last}=move;
 const delta=Math.log(to.span/cam.span),rest=Math.exp(-max(0,now-last)/53);
 if(abs(delta)*rest<.0005){cam=to;move=null;return}
 cam=anchoredZoom(cam,to.span*Math.exp(-delta*rest),x,y);
 move.last=now;request()
}
function approach(x,y){
 const at=groundAt(cam,x,y);
 if(abs(at.x)>136||abs(at.z)>halfDepth+12)return;
 manual();
 const p=zoomPose(cam,cam.span*.48);
 flyTo(alignGround(p,at,W/2+p.dx,H/2+p.dy),540)
}

const touches=new Map();
let pair,lastTap;
function fingers(){
 const [p,q]=touches.values(),dx=q.x-p.x,dy=q.y-p.y;
 return {x:(p.x+q.x)/2,y:(p.y+q.y)/2,dx,dy,d:max(10,hypot(dx,dy)),angle:Math.atan2(dy,dx)}
}
function startPair(){
 manual();lastTap=null;
 const first=fingers();
 pair={first,pose:{...cam},anchor:groundAt(cam,first.x,first.y),mode:''};
 for(const p of touches.values())p.dragged=true
}
function updatePair(){
 // Compare both fingers with the same starting pose, avoiding sequential
 // pointer events adding small rotations and zooms to a parallel swipe.
 const {first,pose,anchor}=pair,now=fingers();
 const dx=now.x-first.x,dy=now.y-first.y;
 const change=hypot(now.dx-first.dx,now.dy-first.dy);
 if(!pair.mode){
  if(max(abs(dx),abs(dy),change)<5)return;
  if(!planLocked()&&abs(dy)>max(abs(dx),change*.75))pair.mode='tilt';
  else if(change>9||abs(dx)>8)pair.mode='transform';
  else return
 }
 if(pair.mode==='tilt'){
  cam={...pose,e:clamp(pose.e+dy*.005,.205,1.515)}
 }else{
  const p=zoomPose(pose,pose.span*first.d/now.d);
  if(!planLocked())p.a+=now.angle-first.angle;
  cam=alignGround(p,anchor,now.x,now.y)
 }
}
function tap(p,e){
 const x=e.clientX,y=e.clientY,prev=lastTap;
 lastTap=null;
 if(p.pin){p.pin.click();return}
 if(pickAt(x,y))return;
 if(prev&&prev.type===e.pointerType&&e.timeStamp-prev.t<375&&hypot(x-prev.x,y-prev.y)<23)approach(x,y);
 else lastTap={x,y,t:e.timeStamp,type:e.pointerType}
}
function bindNavigation(){
 // Keep a wheel burst aimed at the same site when its label moves or disappears.
 let hover;
 const stage=$('stage');
 stage.oncontextmenu=e=>e.preventDefault();
 stage.addEventListener('wheel',e=>{
  e.preventDefault();
  if(touches.size||!e.deltaY)return;
  lastTap=null;
  const pixels=e.deltaY*(e.deltaMode===2?H:e.deltaMode?18:1);
  const k=Math.exp(clamp(pixels*(e.ctrlKey?.006:.00164),-.44,.44));
  const x=e.clientX,y=e.clientY;
  if(!hover||e.timeStamp-hover.time>400||hypot(x-hover.x,y-hover.y)>10){
   const pin=e.target.closest('.pin')?.dataset;
   const site=pin&&(pin.place?byId[pin.place]:groups[pin.zone]);
   hover=site?{x,y,site}:null
  }
  if(hover){
   hover.time=e.timeStamp;
   const [u,v]=project(cameraBasis(cam,W,H),[hover.site.x,0,hover.site.z]);
   zoom(k,u,v)
  }else{
   const at=groundAt(cam,x,y);
   if(abs(at.x)>136||abs(at.z)>halfDepth+12)zoom(k);
   else zoom(k,x,y)
  }
 },{passive:false});
 stage.onpointerdown=e=>{
  if(![0,1,2].includes(e.button)||touches.size>=2)return;
  // Capture on the stable container even if a label under the finger disappears.
  hover=null;stage.setPointerCapture(e.pointerId);
  const x=e.clientX,y=e.clientY,orbit=e.button!==0||e.shiftKey;
  touches.set(e.pointerId,{x,y,sx:x,sy:y,pin:e.target.closest('.pin'),orbit,dragged:false});
  if(touches.size===2)startPair()
 };
 stage.onpointermove=e=>{
  const p=touches.get(e.pointerId);if(!p)return;
  const x=e.clientX,y=e.clientY,dx=x-p.x,dy=y-p.y;
  if(!p.dragged&&hypot(x-p.sx,y-p.sy)<(e.pointerType==='touch'?7:4))return;
  manual();p.dragged=true;lastTap=null;
  if(touches.size===2)pair.pending=true;
  else if(p.orbit&&!planLocked()){
   cam.a-=dx*.006;cam.e=clamp(cam.e+dy*.0048,.205,1.515)
  }else alignGround(cam,groundAt(cam,p.x,p.y),x,y);
  p.x=x;p.y=y;request()
 };
 function finish(e){
  const p=touches.get(e.pointerId);if(!p)return;
  if(pair?.pending)updatePair();
  pair=null;touches.delete(e.pointerId);
  if(e.type==='pointerup'&&!p.dragged&&!p.orbit)tap(p,e);
  if(p.dragged)request()
 }
 stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=finish;
 window.addEventListener('blur',()=>{touches.clear();pair=lastTap=null;if(software)request()})
}
