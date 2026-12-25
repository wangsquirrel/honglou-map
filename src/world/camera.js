// Both levels share a camera. Positions are in native map units, zoom is in CSS pixels per unit.
const canvas=$('terrain'),ctx=canvas.getContext('2d'),field=$('field');
let width,height,dpr,zoom=1,initial=1,cx=0,cy=0,base=null,map='',pins=[],labels=true,redraw=0;
const limit=(v,a,b)=>Math.max(a,Math.min(b,v));
const atlas=()=>map==='all';
// Portrait local drawings arrange the courtyards further apart vertically.
// Projected terrain and the original estate always retain equal scales.
const vertical=()=>atlas()?1:limit(height/width*.91,1,2.25);
const screen=(x,y)=>[(x-cx)*zoom+width/2,(y-cy)*zoom*vertical()+height/2];
const unproject=(x,y)=>[cx+(x-width/2)/zoom,cy+(y-height/2)/(zoom*vertical())];
function minZoom(){
 return Math.max(initial*.74,width/(atlas()?3584:localW+margin*2),height/vertical()/(atlas()?2816:localH+margin*2))
}
const city=(n)=>cities.find(a=>a[0]===n);
let drawings=[];
function hit(x,y){
 return drawings.find(b=>Math.hypot((x-b.x)/b.w,(y-b.y)/b.h)<1)
}
function request(){if(!redraw)redraw=requestAnimationFrame(draw)}
function fit(){
 const small=width<=650,short=height<570;
 if(atlas()){
  [cx,cy]=project(small?118.22:117.12,35.65);
  initial=Math.min((height-(short?138:small?190:217))/1090,width/885);
 }else{
  cx=800;cy=536;
  initial=Math.min((height-95)/vertical()/962,width/(small?1370:1512))
 }
 initial=Math.max(.2,initial);
 initial=Math.max(initial,minZoom());zoom=initial;
 request()
}
function measure(reset){
 width=field.clientWidth;height=field.clientHeight;dpr=Math.min(2,window.devicePixelRatio||1);
 canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
 if(reset)fit();
 request()
}
function zoomTo(f,x=width/2,y=height/2){
 const [a,b]=unproject(x,y);
 zoom=limit(zoom*f,minZoom(),Math.max(2.5,initial*4.5));
 cx=a-(x-width/2)/zoom;cy=b-(y-height/2)/(zoom*vertical());request()
}
function pinButton(key,x,y,title,level,go='',dx=0,dy=20){
 const b=document.createElement('button'),small=level>=2;
 b.className='pin'+(level===0?' major':small?' small':'');
 const t=document.createElement(small?'span':'strong');t.textContent=title;b.append(t);
 b.dataset.poi=key;b.setAttribute('aria-label',title);
 b.onclick=e=>{if(!slid||!e.detail){if(go)visit(go);else select(key)}};
 $('pins').append(b);
 pins.push({key,x,y,b,go,level,dx,dy})
}
function makePins(){
 pins=[];$('pins').replaceChildren();
 if(atlas()){
  for(const [n,a,b,text,to,dx,dy] of cities)pinButton(n,...project(a,b),text,to?0:2,to,dx,dy);
  const xy=project(116.397,39.916);
  pinButton('贾府',...xy,'荣宁二府',1,'jia',width<600?107:134,-6)
 }else{
  for(const [n,x,y,,level,title] of sheets[map]){
   const to=n==='宁荣街'?'jia':'';
   pinButton(n,x,y,title||n,to?0:level<2?1:2,to)
  }
 }
}
function focus(){
 const p=pins.find(q=>q.key===selected)||pins.find(q=>q.key===pointers[selected]);
 const phone=width<=650&&height>570;
 if(!p)return;
 zoom=Math.max(initial*(atlas()?1.6:1.32),.74);
 cx=p.x+(phone?0:Math.min(width*.25,206))/zoom;cy=p.y+(phone?Math.min(height*.16,122):-10)/(zoom*vertical());
 request()
}
// Paint geographic notes after reserving space for interactive names and UI.
let deferred=[];
function caption(x,y,w,h,paint){
 if(x>w/2+3&&x<width-w/2-3&&y>h/2+3&&y<height-h/2-3)
  deferred.push({r:{left:x-w/2,right:x+w/2,top:y-h/2,bottom:y+h/2},paint})
}
function letters(text,x,y,spread,upright,angle,color,size){
 const a=(angle||0)+(upright?Math.PI/2:0);
 caption(x,y,Math.abs(Math.cos(a))*spread+size,Math.abs(Math.sin(a))*spread+size,()=>{
 ctx.save();ctx.translate(x,y);ctx.rotate(angle||0);
 ctx.font=size+'px Jiehua, serif';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.shadowColor='#ffebc4';ctx.shadowBlur=6;ctx.fillStyle=color;
 ctx.lineWidth=2.8;ctx.strokeStyle='#f8edd080';
 const chars=Array.from(text);
 for(const [i,ch] of chars.entries()){
  const a=spread*(i-(chars.length-1)*.5)/(chars.length-1);
  ctx.strokeText(ch,upright?0:a,upright?a:0);ctx.fillText(ch,upright?0:a,upright?a:0)
 }
 ctx.restore()})
}
const stamps=new Map();
function stamp(id,x,y,s,draw){
 if(!stamps.has(id)){
  const tile=document.createElement('canvas');tile.width=840;tile.height=328;
  const c=tile.getContext('2d');c.translate(420,238);c.scale(2,2);draw(brush(c,11));stamps.set(id,tile)
 }
 ctx.drawImage(stamps.get(id),x-210*s,y-119*s,420*s,164*s)
}
function overview(){
 const {boat,oval}=brush(ctx,11);
 for(const [lon,lat,amount] of [[112.8,38.67,1],[116.12,41.28,.91],[112.64,36.48,.79],[109.08,33.87,1.1],[115.03,31.29,.82],[118.83,36.31,.77],[114.63,40.31,.92],[120.59,40.91,.8],[109.4,37.68,.8],[121.36,29.51,.67]]){
  const [x,y]=screen(...project(lon,lat)),z=amount*limit(zoom,.46,1);
  if(x<-190||y<-60||x>width+190||y>height+150)continue;
  stamp('mountains',x,y,z,({crag,vapor,grove})=>{
   crag(10,-7,123,64,'#425e4d',.66,true);crag(-70,-3,90,39,'#516e5a',.81,true);
   grove(30,1,55,15,8);vapor(10,0,197,18,.66);vapor(-104,22,105,7,.7)
  })
 }
 // A generalised historical canal corridor. It is never presented as a character's exact itinerary.
 const canal=[[116.45,39.90],[116.68,39.90],[116.76,39.78],[117.06,39.36],[117.19,39.12],[117.02,38.93],[116.91,38.68],[116.87,38.31],[116.61,38.06],[116.35,37.45],[115.71,36.84],[115.99,36.46],[116.31,35.96],[116.55,35.41],[116.78,34.98],[117.25,34.51],[117.19,34.28],[117.57,34.21],[118.30,33.97],[118.77,33.72],[119.14,33.52],[119.32,33.25],[119.44,32.79],[119.42,32.40],[119.44,32.20],[119.6,32.00],[119.96,31.78],[120.29,31.58],[120.62,31.30],[120.67,30.88],[120.27,30.5],[120.17,30.26]];
 const pts=canal.map(ll=>screen(...project(...ll)));
 ctx.beginPath();ctx.moveTo(...pts[0]);
 for(let i=1;i<pts.length;i++){
  const [x,y]=pts[i],a=pts[i-1],p=pts[i-2]||a,b=pts[i+1]||pts[i];
  ctx.bezierCurveTo(a[0]+(x-p[0])/6,a[1]+(y-p[1])/6,x-(b[0]-a[0])/6,y-(b[1]-a[1])/6,x,y)
 }
 ctx.strokeStyle='#f3dcacc2';ctx.lineWidth=3;ctx.stroke();ctx.strokeStyle='#427772';ctx.lineWidth=1.22;ctx.stroke();
 if(labels){
  const context=[['天津',117.19,39.12],['济宁',116.55,35.41],['徐州',117.19,34.28],['淮安',119.14,33.52],['开封',114.35,34.8],['济南',117,36.66],['太原',112.55,37.86],['武昌',114.31,30.55],['杭州',120.17,30.26],['西安',108.94,34.27],['通州',116.68,39.9],['京口',119.44,32.2]];
  for(const [n,a,b] of context){
   if((n==='通州'||n==='京口')&&zoom<1.7||n==='淮安'&&zoom<.8||n==='杭州'&&zoom<1.42)continue;
   const [u,v]=screen(...project(a,b));
   caption(u+16,v,45,18,()=>{
   oval(u,v,3.4,3.4,'#f6e7c4');oval(u,v,2.2,2.2,'#5b5143');
   ctx.save();ctx.font='600 '+(width<650?12:14)+'px "Noto Serif CJK SC",serif';ctx.textBaseline='middle';
   ctx.lineWidth=3.5;ctx.strokeStyle='#f7eccaad';ctx.fillStyle='#5d4c37';
   ctx.strokeText(n,u+7,v);ctx.fillText(n,u+7,v);ctx.restore()})
  }
 }
 for(const [x,y,z] of [[122.71,35.72,1],[123.18,35.53,.68],[121.03,38.42,.64],[123.35,30.61,.85],[124.36,33.01,.55]]){
  const [u,v]=screen(...project(x,y));
  if(u<-50||u>width+50||v<-60||v>height+60)continue;
  const s=limit(zoom*1.37,.59,1.38)*z;boat(u,v,s,z>=.64)
 }
 if(labels){
  for(const [n,x,y,g,vertical,angle] of earthNotes){
   if(zoom<.85&&['太湖','鄱阳湖','泰山'].includes(n))continue;
   const [u,v]=screen(...project(x,y)),water=/河|湖|海|江|水/.test(n);
   const size=limit(zoom*(n.endsWith('海')?39:33),width<650?14:17,26);
   letters(n,u,v,Math.max((n.length-1)*(size+1),g*limit(zoom,.4,1.12)),vertical,angle,
    water?'#2a5857df':'#574022cb',size)
  }
  if(zoom>.4)letters('大运河',...screen(...project(115.62,37.46)),57,true,.23,'#2d5d58',16)
 }
 // Miniatures sit beside their geographic mark, not in place of it.
 for(const [n,k,z] of [['都中','capital',1],['大同府','fort',.68],['金陵','wall',.65],['扬州','garden',.68],['姑苏','suzhou',.68]]){
  const [,lon,lat]=city(n),[x,y]=screen(...project(lon,lat)),s=limit(zoom,.42,1.04)*z;
  if(n==='大同府'&&width<600&&zoom<.65)continue;
  if(x<-144||y<-70||x>width+144||y>height+150)continue;
  const gap=n==='金陵'?-47*s:n==='姑苏'?35*s:n==='扬州'?38*s:0;
  stamp(k,x+gap,y-3,s,({landmark})=>landmark(k,0,0,10));
  drawings.push({x:x+gap,y:y-21*s,w:Math.max(18,s*(n==='都中'?106:64)),h:Math.max(13,s*(n==='都中'?43:33)),name:n})
 }
 const lat=Math.atan(Math.sinh((1-(cy/256+45)/64)*Math.PI));
 const km=40075*Math.cos(lat)/32768/zoom;
 const amount=[10,20,40,50,100,200,300,500].filter(n=>n/km<(width<650?64:100)).at(-1)||10;
 $('scale').style.width=amount/km+'px';$('scale').textContent=amount+' 公里'
}
function placeLabels(){
 const bounds=field.getBoundingClientRect();
 const reserved=['title','back','tools','extra','dock','detail','legend','subtitle'].map($id=> $($id)).concat(document.querySelector('.head')).map(el=>el.getBoundingClientRect()).filter(r=>r.width>0);
 const overlap=(a,b)=>a.left<b.right+3&&a.right>b.left-3&&a.bottom>b.top+2&&a.top<b.bottom+2;
 let candidates=[];
 for(const p of pins){
  const active=p.key===selected||(p.key===pointers[selected]&&!pins.some(x=>x.key===selected));
  p.b.classList.toggle('on',active);
  p.b.setAttribute('aria-pressed',String(active));
  const [x,y]=screen(p.x,p.y);
  const a=atlas()?p.level:(sheets[map].find(s=>s[0]===p.key)?.[4]||0);
  const priority=active?-4:p.key==='贾府'?.2:a;
  p.b.hidden=!(labels||active)||x<0||y<0||x>bounds.width||y>bounds.height||
   (!active&&!atlas()&&a>1&&zoom<initial*(a===2?1.22:1.85))||
   (atlas()&&!active&&['浙江湖州府','毗陵驿'].includes(p.key)&&zoom<1.5);
  if(!p.b.hidden)candidates.push({p,x,y,priority,active})
 }
 candidates.sort((a,b)=>a.priority-b.priority);
 const order=candidates.map(m=>({...m,w:m.p.b.offsetWidth,h:m.p.b.offsetHeight}));
 for(const {p,x,y,w,h,active} of order){
  const sign=x>width*.68?-1:1;
  const options=[[p.dx,p.dy],[0,23],[0,-35],[sign*(w/2+15),1],[-sign*(w/2+15),1],
   [w*.52,35],[-w*.52,35],[0,54],[0,-62],[w*.56,-46],[-w*.56,-46],
   [w+25,-35],[-w-25,-35],[w+33,-63],[-w-33,-63]];
  let target;
  for(const [dx,dy] of options){
   const rx=limit(x+dx,w/2+4,width-w/2-4),ry=limit(y+dy,h/2+4,height-h/2-4);
   const r={left:rx-w/2,top:ry-h/2,right:rx+w/2,bottom:ry+h/2};
   if(reserved.some(o=>overlap(o,r)))continue;
   target=[rx,ry];reserved.push(r);break
  }
  if(!target){p.b.hidden=true;continue}
  const [rx,ry]=target;
  p.b.style.left=rx+'px';p.b.style.top=ry+'px';
  if(Math.hypot(x-rx,y-ry)>25||atlas()){
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(rx,ry);ctx.lineWidth=2.6;ctx.strokeStyle='#f4e3bbcf';ctx.stroke();
   ctx.strokeStyle='#694c2c';ctx.lineWidth=.95;ctx.stroke()
  }
  ctx.fillStyle=active||p.level===0?'#a73322':'#805332';ctx.beginPath();ctx.arc(x,y,active?5:3.55,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#ffebbe';ctx.lineWidth=1.5;ctx.stroke()
 }
 for(const note of deferred){
  if(reserved.some(o=>overlap(o,note.r)))continue;
  note.paint();reserved.push(note.r)
 }
 deferred=[]
}
function draw(){
 redraw=0;drawings=[];if(!base||!width)return;
 const pad=atlas()?0:margin,ratio=atlas()?1:1.5;
 const w=atlas()?3584:localW+2*pad,h=atlas()?2816:localH+2*pad;
 const xSpan=width/(2*zoom),ySpan=height/(2*zoom*vertical());
 cx=xSpan>=w/2?w/2-pad:limit(cx,xSpan-pad,w-pad-xSpan);
 cy=ySpan>=h/2?h/2-pad:limit(cy,ySpan-pad,h-pad-ySpan);
 ctx.setTransform(dpr,0,0,dpr,0,0);
 ctx.fillStyle='#ebd8ae';ctx.fillRect(0,0,width,height);
 ctx.imageSmoothingQuality='high';
 const x=(cx+pad-xSpan)*ratio,y=(cy+pad-ySpan)*ratio;
 ctx.drawImage(base,x,y,2*xSpan*ratio,2*ySpan*ratio,0,0,width,height);
 if(atlas()){ctx.fillStyle='#efd59d2f';ctx.fillRect(0,0,width,height)}
 if(atlas())overview();
 else if(labels)for(const [name,a,b] of notes[map]){
  const [x,y]=screen(a,b);
  if(name==='大荒山'&&zoom>initial*1.2)continue;
  letters(name,x,y,Math.max(19*(name.length-1),74*zoom),true,0,/湖|河|江|海/.test(name)?'#315f59':'#68472c',limit(28*zoom,15,26))
 }
 placeLabels();
 $('in').disabled=zoom>=Math.max(2.5,initial*4.5)-.001;
 $('out').disabled=zoom<=minZoom()+.001
}
let slid=false,lastTap=null;
function controls(){
 const touches=new Map();
 const state=()=>{
  const [[x,y],[u,v]=[x,y]]=[...touches.values()];
  return [(x+u)/2,(y+v)/2,Math.hypot(u-x,v-y)]
 };
 let prev;
 field.addEventListener('pointerdown',e=>{
  if(e.button!==0||!base)return;
  if(!touches.size)slid=false;
  touches.set(e.pointerId,[e.clientX,e.clientY]);prev=state();
  e.target.setPointerCapture(e.pointerId);
  if(touches.size>1)slid=true
 });
 field.addEventListener('pointermove',e=>{
  if(!touches.has(e.pointerId)){
   canvas.style.cursor=hit(e.clientX,e.clientY)?'pointer':'';
   return
  }
  touches.set(e.pointerId,[e.clientX,e.clientY]);
  const [x,y,dist]=state();
  const dx=x-prev[0],dy=y-prev[1];
  if(!slid&&Math.hypot(dx,dy)<4)return;
  slid=true;field.classList.add('grip');
  cx-=dx/zoom;cy-=dy/(zoom*vertical());
  if(prev[2]>4&&dist>4)zoomTo(dist/prev[2],x,y);
  prev=[x,y,dist];request()
 });
 function release(e){
  if(!touches.delete(e.pointerId))return;
  if(touches.size){prev=state();return}
  field.classList.remove('grip');
  if(slid){lastTap=null;return}
  if(e.type==='pointerup'&&e.target===canvas){
   const now=performance.now(),x=e.clientX,y=e.clientY;
   const mark=hit(x,y);
   if(mark){
    lastTap=null;
    const destination=city(mark.name)[4];
    if(destination)visit(destination);else select(mark.name)
   }else if(lastTap&&now-lastTap[0]<340&&Math.hypot(lastTap[1]-x,lastTap[2]-y)<34){
    zoomTo(1.7,x,y);lastTap=null
   }else lastTap=[now,x,y]
  }
 }
 for(const k of ['pointerup','pointercancel','lostpointercapture'])field.addEventListener(k,release);
 field.addEventListener('wheel',e=>{e.preventDefault();zoomTo(Math.exp(-limit(e.deltaY*(e.deltaMode?20:1),-240,240)*.0024),e.clientX,e.clientY)},{passive:false});
 $('north').onclick=$('reset').onclick=()=>fit();$('in').onclick=()=>zoomTo(1.4);$('out').onclick=()=>zoomTo(1/1.4);
 $('names').onclick=()=>{labels=!labels;$('names').setAttribute('aria-pressed',labels);$('names').setAttribute('aria-label',labels?'隐藏地名':'显示地名');request()};
 window.addEventListener('keydown',e=>{
  if($('dialog').open||e.isComposing)return;
  if(e.key==='Escape'){if(selected)deselect();else if(!atlas())visit('all');return}
  if(e.key==='/'){e.preventDefault();directory();return}
  if(e.key==='+'||e.key==='=')zoomTo(1.35);
  if(e.key==='-')zoomTo(.75);
  if(!e.key.startsWith('Arrow'))return;
  e.preventDefault();
  if(trip>=0&&['ArrowLeft','ArrowRight'].includes(e.key)){walk(trip,stop+(e.key==='ArrowLeft'?-1:1));return}
  cx+=({ArrowRight:60,ArrowLeft:-60}[e.key]||0)/zoom;
  cy+=({ArrowDown:60,ArrowUp:-60}[e.key]||0)/(zoom*vertical());
  request()
 });
 window.addEventListener('resize',()=>{
  const prev=vertical();
  measure(true);dock();
  if(!atlas()&&map&&Math.abs(prev-vertical())>.12)base=paintSheet(map);
  if(selected)focus()
 })
}
