const state={id:null,zone:-1,top:false,night:false,show:true,panel:'',route:null,step:0,lens:0,playing:false,fromList:false};
let scene=$('scene'),flat=false,software=false,render,W,H,cam,view,raf,move,timer,returnCam;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone=()=>W<=700&&H>570,compact=()=>W<=780||H<=570;
const groups=[
 {name:'荣国府',x:-77,z:85,h:10,cx:-73,cz:50,sx:151,sz:120},
 {name:'宁国府',x:73,z:85,h:10,cx:73,cz:22,sx:158,sz:180},
 {name:'大观园',x:-43,z:-53,h:18,cx:-45,cz:-38,sx:211,sz:148}
];
const names=['xiao','yi','rongxi','main','bao','tian','matriarch','qin','dao','shrine','cui','qiu','feng','ou','wang','gate','jia','keqing','zi','tu','she','tower','ning','rong'];
const ordered=[...new Set([...names,...places.map(p=>p.id)])].map(id=>byId[id]);
function makeMarkers(){
 function make(p,index){
  const el=document.createElement('button');p.el=el;
  el.className='pin'+(index<0?'':' major');el.hidden=true;
  if(index<0){el.dataset.place=p.id;el.textContent=p.name}
  else{el.dataset.zone=index;el.innerHTML=icon(index===2?'pavilion':'mansion')+p.name;el.title='查看'+p.name+'全区'}
  $('pins').append(el)
 }
 groups.forEach(make);places.forEach(p=>make(p,-1))
}
function pinLayout(v){
 const seen=new Set(),rects=[],m=compact(),all=state.zone===-1,solo=state.id,clutter=state.panel||solo,shift=m?14:16;
 const leftLimit=clutter&&!phone()?(H<571?303:390):8;
 const btm=phone()&&clutter?$(solo?'detail':'panel').getBoundingClientRect().top-6:H-(m?67:90);
 function place(p,major=false,important=false){
  const el=p.el,[x,y,depth]=project(v,[p.x,flat?0:p.h,p.z]);
  if(depth>v.dist*.8)return;
  const height=major?(m?30:35):(m?27:30),width=major?(m?86:102):p.name.length*(m?13:14)+(m?17:23);
  const l=Math.round(x-width/2),t=Math.round(y-height-shift),b=t+height;
  const head=t<((l<230||l+width>W-(W>980?431:190))?(m?69:89):16);
  if(l<leftLimit||l+width>W-7||head||b>btm)return;
  if(state.zone>=0&&t<(W>1160?78:111)&&abs(x-W/2)<130)return;
  if(!phone()&&l+width>W-85&&b>H-351)return;
  if(phone()&&!clutter&&l+width>W-61&&b>H-268)return;
  if(rects.some(([a,b,c,d])=>l<c+(m?5:10)&&l+width>a-(m?5:10)&&t<d+(m?12:19)&&t+height>b-(m?12:19)))return;
  rects.push([l,t,l+width,b]);seen.add(el);
  el.hidden=false;el.style.width=width+'px';el.style.transform='translate3d('+l+'px,'+t+'px,0)';el.classList.toggle('active',important)
 }
 if(state.show){
  if(solo){if(!state.lens)place(byId[solo],false,true)}
  else{
   let far=cam.span*W/H>(phone()?207:247)&&cam.span>158;
   if(all&&far)groups.forEach(g=>place(g,true));
   for(let j=0;j<ordered.length;j++){
    let p=ordered[j];
    if(!all&&p.zone!==state.zone)continue;
    if(all&&far){
     if(j>=(phone()?9:W<950?9:state.top?19:13))continue;
     if(p.id==='tower'||p.id==='ning'||p.id==='rong')continue
    }
    place(p)
   }
  }
 }
 for(let p of [...places,...groups])if(!seen.has(p.el))p.el.hidden=true;
 $('needle').setAttribute('transform','rotate('+(Math.atan2(sin(cam.a),cos(cam.a)*sin(cam.e))*180/PI)+' 24 24)');
 $('plus').disabled=cam.span<=minSpan()+.01;$('minus').disabled=cam.span>=maxSpan()-.01
}
const minSpan=()=>max(13,12*H/W),maxSpan=()=>max(358,497*H/W);
function panorama(){
 let top=state.top||flat,q=H/W;
 let a=top?0:phone()?.302:.217,e=top?PI/2:phone()?1.01:.784;
 let span=top?max(267,330*q):max(226,(phone()?233+max(0,353-W)*.45:347)*q);
 return {x:phone()&&!top?-17:0,z:top?0:9,y:3.5,a,e,span,dx:0,dy:top?2:-4+(phone()?clamp(H*.5-W*.32-277,-H*.11,0):0)}
}
function district(j){
 const p=groups[j],up=flat||state.top;
 return {x:p.cx,z:p.cz+3,y:3.6,a:up?0:j===1?-.13:.1,e:up?PI/2:j===2?.86:.93,span:max(p.sz*(up?1.16:1.04),p.sx*H/W*1.08),dx:0,dy:2}
}
function focusPose(p){
 const box=$('detail'),dx=phone()?0:(box.offsetWidth+18)*.5,dy=phone()?-box.offsetHeight*.5-17:0;
 const lens=state.lens,up=flat||lens===2,near=lens===1;
 const span=max(p.size*H/max(200,W-2*dx-(phone()?0:35)),p.size*(phone()?1.33:1)*H/(H+2*dy*.76))*(near?.555:up?1.06:.9);
 return {x:p.x,y:up?0:p.h*(near?.495:.4),z:p.z+(near?.9:1.56),a:up?0:near?({xiao:.09,di:-.22,yi:-.043,ao:-.47,ou:-.17,cui:.16,zi:-.25,xi:-.16,qiu:.11}[p.id]??-.093):.36,e:up?PI/2:near?.298:.602,span:clamp(span,minSpan(),maxSpan()),dx,dy}
}
function baseCam(){return state.zone<0?panorama():district(state.zone)}
function updateButtons(){
 document.body.classList.toggle('busy',!!(state.id||state.panel));
 press($('top'),!state.id&&state.top);press($('world'),!state.id&&!state.top);
 press($('directory'),state.panel==='catalog');press($('journeys'),!!state.route||state.panel==='routes');
 $('scope').hidden=state.zone<0||!!state.id||!!state.panel;
 if(state.zone>=0)$('up').querySelector('span').textContent=zones[state.zone]+' · 返回全图';
 $('panel').hidden=!state.panel;$('catalog').hidden=state.panel!=='catalog';$('routes').hidden=state.panel!=='routes';
 $('detail').hidden=!state.id
}
function request(){if(!raf)raf=requestAnimationFrame(draw)}
function draw(now){
 raf=0;
 if(move){
  const M=move,t=clamp((now-M.start)/M.ms,0,1),k=t*t*(3-2*t);
  for(const key of Object.keys(M.to))cam[key]=mix(M.from[key],M.to[key],k);
  cam.span+=M.lift*sin(k*PI);
  if(t===1)move=null;else request()
 }
 view=cameraBasis(cam,W,H);
 $('mist').classList.toggle('shown',!!state.id||!!state.panel||state.zone>=0||cam.span<202);
 render(view,state.night?1:0);pinLayout(view)
}
function flyTo(p,ms=685){
 if(reduced||!cam||ms<=0){move=null;cam={...p}}
 else{
  let from={...cam},to={...p},diff=to.a-from.a;
  from.a=to.a-Math.atan2(sin(diff),cos(diff));
  const lift=max(0,(hypot(p.x-cam.x,p.z-cam.z)-min(cam.span,p.span)*.62)*.37);
  move={from,to,ms:ms+lift*3,start:performance.now(),lift}
 }
 request()
}
function resize(){
 W=innerWidth;H=innerHeight;
 const k=min(1.85,devicePixelRatio,sqrt(3100000/(W*H)));
 scene.width=Math.round(W*k);scene.height=Math.round(H*k);drawWash(W,H,state.night);
 if(state.id||state.panel)returnCam=baseCam();
 flyTo(state.id?focusPose(byId[state.id]):baseCam(),0)
}
function stopAuto(){clearTimeout(timer);timer=0;state.playing=false;updatePlay()}
function clearSelection(){
 stopAuto();state.route=null;state.id=null;state.panel='';state.fromList=false;state.lens=0;
 if(location.hash.startsWith('#place='))try{history.replaceState(null,'',location.pathname+location.search)}catch{}
}
function home(top=false){
 clearSelection();state.zone=-1;state.top=flat||top;returnCam=null;updateButtons();flyTo(panorama())
}
function openZone(j){
 clearSelection();state.zone=j;returnCam=null;state.show=true;labelsButton();updateButtons();flyTo(district(j))
}
function closeView(){
 if(!state.id&&!state.panel){home();return}
 const p=returnCam||baseCam();clearSelection();returnCam=null;updateButtons();flyTo(p)
}
function drawer(which,search=false,q='',back=false){
 if(state.panel===which&&!search){closeView();return}
 if(!state.panel&&!state.id)returnCam={...(move?move.to:cam)};
 clearSelection();state.panel=which;updateButtons();
 if(which==='catalog'){
  if(!back){category=search?-1:state.zone;$('filter').value=q}
  showList(!back);if(search&&!q)$('filter').focus()
 }
 const pose={...(returnCam||baseCam())};
 if(!phone()){pose.dx=($('panel').offsetWidth+15)*.5;pose.span*=min(1.5,W/max(200,W-pose.dx*2))}
 flyTo(pose,380)
}
function go(id,route=null,i=0,auto=false){
 const fromList=state.panel==='catalog'||state.fromList;
 if(!state.panel&&!state.id)returnCam={...(move?move.to:cam)};
 stopAuto();
 Object.assign(state,{id,route,step:i,lens:0,panel:'',playing:auto,fromList});
 updateButtons();drawDetail();flyTo(focusPose(byId[id]),800);
 try{history.replaceState(null,'','#place='+id)}catch{}
 if(auto)queue()
}
function step(dir,auto=false){
 if(!state.id)return;
 const t=state.route;
 if(t){
  if(auto&&state.step===t.path.length-1){stopAuto();toast('已游完「'+t.name+'」');return}
  const i=(state.step+dir+t.path.length)%t.path.length;go(t.path[i],t,i,auto)
 }else{
  const ids=places.filter(p=>p.zone===byId[state.id].zone).map(p=>p.id);
  go(ids[(ids.indexOf(state.id)+dir+ids.length)%ids.length])
 }
}
function queue(){clearTimeout(timer);timer=setTimeout(()=>step(1,true),9000)}
function play(){
 if(!state.route)return;
 if(state.playing)stopAuto();
 else if(state.step===state.route.path.length-1)go(state.route.path[0],state.route,0,true);
 else{state.playing=true;updatePlay();queue()}
}
function labelsButton(){
 setTitle($('labels'),state.show?'隐藏地名':'显示地名');
 $('labels').innerHTML=icon(state.show?'flag':'off');press($('labels'),!state.show)
}
function toggleNight(){
 state.night=!state.night;
 $('day').innerHTML=icon(state.night?'moon':'sun');setTitle($('day'),state.night?'切换日景':'切换夜景');
 press($('day'),state.night);document.body.classList.toggle('night',state.night);drawWash(W,H,state.night);request()
}
function manual(){stopAuto();move=null}
function pan(x,y){
 let v=cameraBasis(cam,W,H),s=x/v.scale,t=y/v.scale/max(.34,sin(cam.e));
 cam.x=clamp(cam.x-s*cos(cam.a)-t*sin(cam.a),-145,145);
 cam.z=clamp(cam.z+s*sin(cam.a)-t*cos(cam.a),-98,98)
}
function zoom(k,x,y){
 manual();
 const old=cam.span;cam.span=clamp(cam.span*k,minSpan(),maxSpan());
 if(x!=null)pan((x-W*.5-cam.dx)*(1-old/cam.span),(y-H*.5-cam.dy)*(1-old/cam.span));
 request()
}
function pickAt(x,y){
 if(state.panel){closeView();return}
 let best=1,id;
 for(let p of places){
  if(state.id===p.id||state.zone>=0&&!state.id&&p.zone!==state.zone)continue;
  const [u,v,d,k]=project(view,[p.x,flat?0:p.h*.58,p.z]);
  if(k<0||d>view.dist*.85)continue;
  const score=hypot((u-x)/max(12,p.size*.23*k),(v-y)/max(10,p.size*.17*k));
  if(score<best){best=score;id=p.id}
 }
 if(id)go(id);else if(state.id)closeView()
}
const touches=new Map();
function bindEvents(){
 $('home').onclick=$('reset').onclick=$('world').onclick=$('up').onclick=()=>home();
 $('top').onclick=()=>home(true);
 $('north').onclick=()=>{manual();flyTo({...cam,a:0},410)};
 $('search').onclick=()=>drawer('catalog',true);
 $('day').onclick=toggleNight;
 $('labels').onclick=()=>{state.show=!state.show;labelsButton();request()};
 $('info').onclick=$('sources').onclick=()=>{stopAuto();$('about').showModal()};
 $('closeAbout').onclick=()=>$('about').close();
 $('about').onclick=e=>{if(e.target===$('about')){
  let r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()
 }};
 $('directory').onclick=()=>drawer('catalog');$('journeys').onclick=()=>drawer('routes');
 $('plus').onclick=()=>zoom(.79);$('minus').onclick=()=>zoom(1/.79);
 $('filter').oninput=()=>showList();
 $('filter').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&found.length)openResult(found[0].id)};
 $('showZone').onclick=()=>openZone(category);
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  let d=b.dataset;
  if(d.place)openResult(d.place);
  else if(d.zone!=null)openZone(+d.zone);
  else if(d.filter!=null){category=+d.filter;showList()}
  else if(d.save)favorite(d.save);
  else if(d.person)drawer('catalog',true,d.person);
  else if(d.route!=null){let r=tours[+d.route];go(r.path[0],r,0,true)}
  else if(d.lens!=null){
   stopAuto();state.lens=+d.lens;for(let el of document.querySelectorAll('[data-lens]'))press(el,+el.dataset.lens===state.lens);
   flyTo(focusPose(byId[state.id]),500)
  }
  else if(d.step!=null)go(state.route.path[+d.step],state.route,+d.step);
  else if(b.classList.contains('closer'))closeView();
  else if(b.id==='back'){
   if(state.fromList)drawer('catalog',false,'',true);
   else if(state.route)drawer('routes');
   else openZone(byId[state.id].zone)
  }
  else if(b.id==='prev')step(-1);
  else if(b.id==='next')step(1);
  else if(b.id==='play')play()
 });
 scene.oncontextmenu=e=>e.preventDefault();
 scene.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*(e.deltaMode?18:1)*.00134,-.42,.42)),e.clientX,e.clientY)};
 scene.onpointerdown=e=>{
  if(e.button!==0&&e.button!==2&&e.button!==1)return;
  scene.setPointerCapture(e.pointerId);
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,pan:e.button!==0||e.shiftKey,dragged:e.button!==0});
  if(touches.size>1)touches.forEach(p=>p.dragged=true)
 };
 scene.onpointermove=e=>{
  const p=touches.get(e.pointerId);if(!p)return;
  const x=e.clientX,y=e.clientY,dx=x-p.x,dy=y-p.y;
  if(hypot(x-p.sx,y-p.sy)<4&&!p.dragged)return;
  manual();p.dragged=true;
  if(touches.size>1){
   const q=[...touches.values()].find(t=>t!==p);
   let old=hypot(p.x-q.x,p.y-q.y),dist=hypot(x-q.x,y-q.y);
   if(old>3&&dist>3)zoom(old/dist,(q.x+x)*.5,(q.y+y)*.5);
   pan(dx/2,dy/2)
  }else if(p.pan||flat||cam.e>=PI/2-.001)pan(dx,dy);
  else {cam.a-=dx*.006;cam.e=clamp(cam.e+dy*.0048,.205,1.515)}
  p.x=x;p.y=y;request()
 };
 scene.onpointerup=e=>{const p=touches.get(e.pointerId);touches.delete(e.pointerId);if(software)request();if(p&&!p.dragged)pickAt(e.clientX,e.clientY)};
 scene.onlostpointercapture=scene.onpointercancel=e=>{if(touches.delete(e.pointerId)&&software)request()};
 window.addEventListener('resize',resize);
 window.addEventListener('hashchange',()=>{let id=location.hash.slice(7);if(location.hash.startsWith('#place=')&&Object.hasOwn(byId,id))go(id)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAuto()});
 window.addEventListener('keydown',e=>{
  if($('about').open||e.isComposing)return;
  if(e.key==='Escape'){e.preventDefault();closeView();return}
  if(e.target.tagName==='INPUT')return;
  if(e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')){e.preventDefault();drawer('catalog',true);return}
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==='Home')home();
  if(['=','+','-'].includes(e.key))zoom(e.key==='-'?1.26:.79);
  if(e.key===' '&&state.route&&e.target.tagName!=='BUTTON'){e.preventDefault();play()}
  if(e.key.startsWith('Arrow')){
   e.preventDefault();
   if(state.id&&['ArrowRight','ArrowLeft'].includes(e.key))step(e.key==='ArrowLeft'?-1:1);
   else{manual();pan(({ArrowLeft:42,ArrowRight:-42})[e.key]||0,({ArrowUp:42,ArrowDown:-42})[e.key]||0);request()}
  }
 })
}
function boot(){
 buildWorld();
 try{
  const gl=scene.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'});
  if(!gl)throw Error('WebGL2 unavailable');
  render=createRenderer(scene,gl);
  scene.addEventListener('webglcontextlost',e=>{e.preventDefault();stopAuto();toast('正在恢复三维视图…')});
  scene.addEventListener('webglcontextrestored',()=>location.reload(),{once:true})
 }catch(e){
  const replacement=scene.cloneNode(false);scene.replaceWith(replacement);scene=replacement;
  try{render=softwareRenderer(scene);software=true}
  catch(err){
   console.warn(err.message);flat=state.top=true;render=planRenderer(scene);
   $('world').hidden=true;$('north').hidden=true;$('tips').textContent='拖动平移　滚轮缩放';toast('已切换为俯视图')
  }
 }
 data=bits=null;ground.canvas.width=signs.canvas.width=1;
 makeMarkers();listRoutes();bindEvents();updateButtons();resize();
 const id=location.hash.slice(7);if(location.hash.startsWith('#place=')&&Object.hasOwn(byId,id))go(id);
 requestAnimationFrame(()=>{$('loading').hidden=true})
}
try{boot()}catch(err){$('loading').textContent='地图暂时无法加载，请刷新页面或使用新版浏览器。';console.error(err)}
