const params=new URLSearchParams(location.search);
const state={id:null,zone:-1,early:params.get('era')==='before',top:params.get('view')==='plan',night:false,show:true,panel:'',route:null,step:0,lens:0,playing:false,fromList:false};
let scene=$('scene'),flat=false,software=false,gl,render,W,H,cam,view,raf,move,timer,returnCam;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone=()=>W<=700&&H>570,compact=()=>W<=780||H<=570;
const groups=[{name:'荣国府'},{name:'宁国府'},{name:'大观园'}];
function updateGroups(){
 for(const [j,x] of survey.axes.entries()){
  const north=state.early?44:j===0?380:44;
  Object.assign(groups[j],{x:X(x),z:Z(1462),h:8.8,cx:X(x),cz:Z((north+1480)/2),sx:132,sz:(1480-north)*survey.scale+10})
 }
 Object.assign(groups[2],{x:X(GX(575)),z:Z(GZ(564)),h:13,cx:X(466),cz:Z(162),sx:153,sz:186})
}
const names=['xiao','yi','rongxi','main','bao','tian','matriarch','hall','ninghall','qin','dao','shrine','cui','qiu','feng','ou','wang','gate','jia','keqing','zi','tu','she','tower','ning','rong'];
const beforeNames=['rongxi','main','tian','matriarch','hall','ninghall','feng','shrine','pear','you','she','wang','flower','deng','xi','keqing','office'];
function inOrder(list){return [...new Set([...list,...places.map(p=>p.id)])].map(id=>byId[id])}
const lateList=inOrder(names),earlyList=inOrder(beforeNames);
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
// Use the margins at full extent so labels don't cover the courtyards.
// Leader endpoints stay on the same projected roof points when the aspect ratio changes.
function marginLabels(v,seen){
 if(W<660||state.panel||state.id||move||state.zone!==-1||abs(cam.x)+abs(cam.z)>.01)return false;
 const base=panorama();
 if(abs(base.a-cam.a)+abs(base.e-cam.e)+abs(base.span-cam.span)>.001)return false;
 let edge=0;
 for(const x of both)for(const z of both){
  const [u]=project(v,[136*x,0,(halfDepth+12)*z]);
  edge=max(edge,abs(u-W/2))
 }
 const space=W/2-edge;
 if(space<(compact()?151:214))return false;
 const early=state.early,plan=state.top,short=H<570;
 const lists=short?
  [early?['feng','matriarch','rongxi',0]:[2,'xiao','rongxi',0],['tian','main','ninghall',1]]:
  early?[
   ['pear','feng','matriarch','rongxi','flower','hall','she',0],
   ['xi','tian','deng','main','you','shrine','keqing','ninghall',1]
  ]:[
   ['bao',2,'xiao','feng','matriarch','rongxi','hall',0],
   ['xi','ao','tian','yi','main','shrine','keqing','ninghall',1]
  ];
 if(!short&&plan&&H>=810){
  if(!early){lists[0].push('dao','qiu','flower');lists[1].push('cui','deng','you')}
  else{lists[0].push('wang');lists[1].push('office')}
 }
 const top=short?73:113,end=H-(short?86:123);
 const gap=min(short?42:57,(end-top)/(max(...lists.map(l=>l.length))-1));
 for(const i of [0,1]){
  const k=i===0?-1:1;
  const items=lists[i].map(id=>{
   const major=typeof id==='number',p=major?groups[id]:byId[id];
   const [x,y]=project(v,[p.x,flat?0:p.h*.81,p.z]);
   return {el:p.el,major,x,y}
  }).sort((a,b)=>a.y-b.y||k*(b.x-a.x));
  let lower=top;
  for(const [index,{el,major,x,y}] of items.entries()){
   const width=major?(compact()?86:102):compact()?79:94,height=major?(compact()?30:35):compact()?27:30;
   const mid=clamp(y,lower,end-gap*(items.length-index-1));
   lower=mid+gap;
   const offset=plan?0:(H/2-mid)*.36;
   const start=Math.round(W/2+k*(edge+clamp((space-164)*.45,16,95))+offset-k*edge*(plan?0:.24));
   const l=i===0?start-width:start,t=Math.round(mid-height/2);
   const a=Math.atan2(y-mid,x-start);
   const style=el.style;
   style.setProperty('--line',hypot(x-start,y-mid)+'px');
   style.setProperty('--angle',a+'rad');
   style.setProperty('--origin',i===0?'100%':'0%');
   style.setProperty('--dot-x',x-l-1+'px');style.setProperty('--dot-y',y-t-1+'px');
   style.width=width+'px';style.transform='translate3d('+l+'px,'+t+'px,0)';
   el.hidden=false;el.classList.remove('active');el.classList.add('side');seen.add(el)
  }
 }
 return true
}
function streetLabels(v,overview){
 const el=$('streets');el.hidden=!state.show||!state.top||!overview;
 if(el.hidden)return;
 const items=[['后　街',594,rear-24],['宁 荣 街',594,1502],['私巷',594,1263],['仪　门',335,1215],['仪　门',855,1278]];
 if(state.early)items.push(['东大院',335,319],['会芳园',647,297]);
 else items.push(['会芳园',869,49]);
 el.replaceChildren(...items.map(([text,x,y])=>{
  const name=document.createElement('span'),[u,t]=project(v,[X(x),0,Z(y)]);
  name.textContent=text;
  name.style.left=u+'px';name.style.top=t+'px';
  if(x===594&&y===1263||text==='会芳园')name.className='vertical';
  return name
 }))
}
function pinLayout(v){
 const seen=new Set(),rects=[],m=compact(),all=state.zone===-1,solo=state.id,clutter=state.panel||solo,shift=m?14:16;
 const leftLimit=clutter&&!phone()?(H<571?303:390):8;
 const btm=phone()&&clutter?$(solo?'detail':'panel').getBoundingClientRect().top-6:H-(m?67:90);
 function place(p,major=false,important=false){
  const el=p.el,[x,y,depth]=project(v,[p.x,flat?0:p.h,p.z]);
  if(depth>v.dist*.8)return;
  const height=major?(m?30:35):(m?27:30),width=major?(m?86:102):p.name.length*(m?13:14)+(m?17:23);
  let l=Math.round(x-width/2);
  const t=Math.round(y-height-shift),b=t+height;
  el.classList.remove('side');
  if(major){
   const a=project(v,[groups[0].x,groups[0].h,groups[0].z])[0],c=project(v,[groups[1].x,groups[1].h,groups[1].z])[0];
   if(phone()&&b>H-268)l=min(l,W-62-width);
   if(c>a&&p===groups[0])l=min(l,Math.round((a+c)*.5-width-6));
   if(c>a&&p===groups[1])l=max(l,Math.round((a+c)*.5+6));
   if(x<l+4||x>l+width-4)return;
   el.style.setProperty('--stem',Math.round(x-l-1)+'px')
  }
  const head=t<((l<230||l+width>W-(W>980?431:190))?(m?69:89):16);
  if(l<leftLimit||l+width>W-7||head||b>btm)return;
  if(!clutter&&!(major&&H<570)&&t<(state.zone>=0?(W>1160?78:111):phone()?109:79)&&abs(x-W/2)<133)return;
  if(!phone()&&l+width>W-85&&b>H-351)return;
  if(phone()&&!clutter&&l+width>W-61&&b>H-268)return;
  if(rects.some(([a,b,c,d])=>l<c+(m?5:10)&&l+width>a-(m?5:10)&&t<d+(m?12:19)&&t+height>b-(m?12:19)))return;
  rects.push([l,t,l+width,b]);seen.add(el);
  el.hidden=false;el.style.width=width+'px';el.style.transform='translate3d('+l+'px,'+t+'px,0)';el.classList.toggle('active',important)
 }
 const overview=state.show&&marginLabels(v,seen);
 streetLabels(v,overview);
 if(state.show&&!overview){
  if(solo){if(!state.lens)place(byId[solo],false,true)}
  else{
   let far=cam.span*W/H>(phone()?207:247)&&cam.span>158;
   if(all&&far)groups.forEach((g,i)=>{if(!state.early||i!==2)place(g,true)});
   const ordered=state.early?earlyList:lateList;
   for(let j=0;j<ordered.length;j++){
    let p=ordered[j];
    if(!p.present||!all&&p.zone!==state.zone)continue;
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
const minSpan=()=>max(13,12*H/W),maxSpan=()=>max(830,550*H/W);
// Fit the projected board to the viewport. Use one scale factor for both axes,
// including on narrow phones, and keep space for period and camera controls.
function fit(cx,cz,w,d,a,e){
 const top=H<=570?61:phone()?116:W<620?116:84,bottom=compact()?77:96,side=compact()?9:26;
 const p={x:cx,z:cz,y:3.5,a,e,span:d,dx:0,dy:0};
 for(let n=0;n<4;n++){
  const v=cameraBasis(p,W,H);
  let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
  for(const x of both)for(const z of both)for(const y of [-3,8]){
   const [u,f]=project(v,[cx+x*w*.5,y,cz+z*d*.5]);
   l=min(l,u);r=max(r,u);t=min(t,f);b=max(b,f)
  }
  if(n===3){
   p.dx=(W-l-r)*.5;p.dy=(H+top-bottom-t-b)*.5
  }else p.span=clamp(p.span*max((r-l)/max(130,W-side*2),(b-t)/max(H*.54,H-top-bottom)),minSpan(),maxSpan())
 }
 return p
}
function panorama(){
 const top=state.top||flat,portrait=W/H<.84;
 return fit(0,0,272,halfDepth*2+24,top?0:portrait?.055:.32,top?PI/2:portrait?1.12:.85)
}
function district(j){
 const p=groups[j],up=flat||state.top;
 return fit(p.cx,p.cz,p.sx,p.sz,up?0:j===1?-.13:.1,up?PI/2:j===2?.86:.93)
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
 $('eras').hidden=state.zone>=0||!!state.id||!!state.panel;
 press($('before'),state.early);press($('after'),!state.early);
 $('tips').textContent=state.top&&state.zone<0?'总面宽 ∶ 进深　1 ∶ '+(2*halfDepth/(X(survey.east)-X(survey.west))).toFixed(2):state.top?'拖动平移　滚轮缩放':'拖动旋转　右键平移　滚轮缩放';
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
function syncUrl(){
 const u=new URL(location.href);
 if(state.early)u.searchParams.set('era','before');else u.searchParams.delete('era');
 if(state.top)u.searchParams.set('view','plan');else u.searchParams.delete('view');
 if(u.href!==location.href)try{history.replaceState(null,'',u)}catch{}
}
function switchEra(early,auto=false){
 if(early===state.early)return;
 clearSelection();state.early=early;state.zone=-1;returnCam=null;
 mountWorld();updateButtons();syncUrl();flyTo(panorama(),0);
 if(auto)toast('已切换至建园后')
}
function home(top=false){
 clearSelection();state.zone=-1;state.top=flat||top;returnCam=null;updateButtons();syncUrl();flyTo(panorama())
}
function openZone(j){
 if(j===2)switchEra(false,true);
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
 if(!byId[id].present)switchEra(false,true);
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
 cam.z=clamp(cam.z+s*sin(cam.a)-t*cos(cam.a),-halfDepth-6,halfDepth+6)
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
  if(!p.present||state.id===p.id||state.zone>=0&&!state.id&&p.zone!==state.zone)continue;
  const [u,v,d,k]=project(view,[p.x,flat?0:p.h*.58,p.z]);
  if(k<0||d>view.dist*.85)continue;
  const score=hypot((u-x)/max(12,p.size*.23*k),(v-y)/max(10,p.size*.17*k));
  if(score<best){best=score;id=p.id}
 }
 if(id)go(id);else if(state.id)closeView()
}
const touches=new Map();
function bindEvents(){
 $('home').onclick=$('reset').onclick=$('world').onclick=()=>home();
 $('up').onclick=()=>home(state.top);
 $('before').onclick=()=>switchEra(true);$('after').onclick=()=>switchEra(false);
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
function mountWorld(){
 render?.dispose?.();render=null;
 buildWorld();updateGroups();
 if(gl){
  try{render=createRenderer(scene,gl)}
  catch(err){
   console.warn(err.message);
   const replacement=scene.cloneNode(false);scene.replaceWith(replacement);scene=replacement;gl=null
  }
 }
 if(!gl){
  if(!flat)try{render=softwareRenderer(scene);software=true}
  catch(err){
   console.warn(err.message);flat=state.top=true;software=false;
   $('world').hidden=true;$('north').hidden=true;$('tips').textContent='拖动平移　滚轮缩放';toast('已切换为俯视图')
  }
  if(flat)render=planRenderer(scene)
 }
 data=bits=null;ground.canvas.width=signs.canvas.width=1
}
function boot(){
 const id=location.hash.startsWith('#place=')?location.hash.slice(7):'';
 if(byId[id]?.zone===2)state.early=false;
 building=frameObject(building);wing=frameObject(wing);gallery=frameObject(gallery,3.2);tree=frameObject(tree,3);
 gl=scene.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'});
 mountWorld();syncUrl();
 scene.addEventListener('webglcontextlost',e=>{e.preventDefault();stopAuto();toast('正在恢复三维视图…')});
 scene.addEventListener('webglcontextrestored',()=>location.reload(),{once:true});
 makeMarkers();listRoutes();bindEvents();updateButtons();resize();
 if(Object.hasOwn(byId,id))go(id);
 requestAnimationFrame(()=>{$('loading').hidden=true})
}
try{boot()}catch(err){$('loading').textContent='地图暂时无法加载，请刷新页面或使用新版浏览器。';console.error(err)}
