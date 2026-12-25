const icons={
 search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
 path:'<circle cx="5" cy="5" r="2.6"/><circle cx="19" cy="19" r="2.6"/><path d="M8 5h8a3.5 3.5 0 1 1 0 7H8a3.5 3.5 0 1 0 0 7h8"/>',
 labels:'<path d="M3 21V4m0 1c6-5 11 5 18-1l-2 5 2 5c-7 6-12-4-18 1"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.6"/>',
 reset:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/><circle cx="12" cy="12" r="3"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',left:'<path d="M14 5l-7 7 7 7"/>',x:'<path d="M5 5l14 14M19 5 5 19"/>'
};
const icon=key=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[key]+'</svg>';
let selected='',trip=-1,stop=0;
const dlg=$('dialog');
function chapter(n){
 const d='零一二三四五六七八九',t=n%100;
 return '第'+(n>=100?'一百'+(t&&t<10?'零':''):'')+(t>=10?(t>=20||n>100?d[Math.floor(t/10)]:'')+'十':'')+(t%10?d[t%10]:'')+'回'
}
function dock(){
 $('dock').replaceChildren();
 for(const [id,[full,short]] of Object.entries(maps)){
  const b=document.createElement('button');b.dataset.id=id;b.setAttribute('aria-label',full);
  if(map===id)b.setAttribute('aria-current','page');
  b.innerHTML=width>800?(id==='all'?'天下总图':id==='jia'?'荣宁二府<small>3D</small>':short):short;
  b.onclick=()=>{if(map===id&&!selected)fit();else visit(id)};
  $('dock').append(b)
 }
}
function visit(id,name='',t=-1,step=0){
 if(id==='jia'){
  const p=houses.get(name),part=journeys[t]?.steps[step],place=part?.id||p?.id||additions[name];
  const q=new URLSearchParams();
  if((t>=0&&[0,1,3,5].includes(t))||['会芳园','西角门','秦氏卧房'].includes(name))q.set('era','before');
  if(t>=0){q.set('trip',t);q.set('stop',step)}
  else if(additions[name])q.set('note',name);
  location.href='jia.html'+(q.size?'?'+q:'')+(place?'#place='+place:'');return
 }
 const q=new URLSearchParams({map:id});
 if(t>=0){q.set('tour',t);q.set('step',step)}
 else if(name)q.set('site',name);
 if(location.hash==='#'+q.toString())loadScene();else location.hash=q.toString()
}
function select(n){visit(sheetFor(n),n)}
function deselect(){visit(map)}
function walk(t,idx=0){
 const step=journeys[t]?.steps[idx];
 if(!step)return;
 visit(step.id?'jia':step.map,step.name,t,idx)
}
function loadScene(){
 const q=new URLSearchParams(location.hash.slice(1));
 if(q.has('place')){location.replace('jia.html'+location.search+location.hash);return}
 const next=Object.hasOwn(maps,q.get('map'))?q.get('map'):'all';
 if(next==='jia'){visit('jia');return}
 const fresh=next!==map;map=next;
 trip=q.has('tour')&&Number.isInteger(+q.get('tour'))?+q.get('tour'):-1;stop=Number(q.get('step'));
 const item=journeys[trip]?.steps[stop];
 if(!item)trip=-1;
 if(item?.id){walk(trip,stop);return}
 selected=item?.name||(catalog.has(q.get('site'))?q.get('site'):'');
 dlg.close();document.body.classList.toggle('reading',!!selected);
 document.title='红楼世界 · '+(selected||maps[map][0]);
 $('title').firstElementChild.textContent=atlas()?'红楼世界':maps[map][0];
 $('title').lastElementChild.textContent=atlas()?'漫遊':'分圖';
 $('back').hidden=atlas();$('extra').hidden=!atlas();$('scale').hidden=!atlas();
 $('subtitle').textContent=atlas()?'京城借北京定位 · 长安为书中称谓':map==='dream'?'神话与梦境 · 三境分绘':map==='county'?'长安县方位未详 · 据事绘图':'依书中情节示意 · 宅址未定';
 $('basis').textContent=atlas()?'山川与地名 · 图说':'本图说明';
 if(fresh){
  labels=true;$('names').setAttribute('aria-pressed','true');$('names').setAttribute('aria-label','隐藏地名');
  base=atlas()?$('base'):paintSheet(map);
  makePins();dock();fit()
 }
 $('detail').hidden=!selected;
 if(selected){describe();focus()}
 request()
}
function describe(){
 const panel=$('detail'),p=catalog.get(selected),r=journeys[trip],step=r?.steps[stop],ch=step?.ch||p.ch;
 const general=atlas()&&!city(p.name);
 const kind=general?'卷外记闻':!pins.some(b=>b.key===selected)?'相关记载':maps[map][0];
 panel.innerHTML='<div class="row"><span class="eyebrow">'+(r?r.title+'　'+(stop+1)+' / '+r.steps.length:kind)+'</span><button aria-label="关闭讲解">'+icon('x')+'</button></div>'+
 '<h2>'+p.name+'</h2><div class="byline">'+p.alias+'　·　'+p.who+'</div><p>'+(step?.info||p.info)+'</p>'+
 '<a target="_blank" rel="noopener" href="https://zh.wikisource.org/wiki/紅樓夢/第'+String(ch).padStart(3,'0')+'回">《红楼梦》'+chapter(ch)+' ↗</a><div class="buttons"></div>';
 panel.querySelector('button').onclick=deselect;
 const row=panel.querySelector('.buttons');
 const action=(title,fn,main=false)=>{const b=document.createElement('button');b.textContent=title;b.onclick=fn;if(main)b.className='accent';row.append(b);return b};
 if(r){
  action('上一站',()=>walk(trip,stop-1)).disabled=stop===0;
  if(stop+1===r.steps.length)action('结束游览',deselect,true);
  else action(r.steps[stop+1].name==='太虚幻境牌坊'?'入梦 ›':selected==='迷津'||(trip===2&&stop===1)?'梦醒 ›':'下一站 ›',()=>walk(trip,stop+1),true)
 }else{
  action('地名录',()=>directory());
  const jump={
   '都中':['进三维贾府',()=>visit('jia')],'宁荣街':['进三维贾府',()=>visit('jia')],'太虚幻境牌坊':['随宝玉入内',()=>walk(1,3)],
   '迷津':['梦醒回宁府',()=>walk(1,8)],'青埂峰':['入人间',()=>visit('su')],'三生石畔':['寻黛玉',()=>select('潇湘馆')],
   '金陵荣国府老宅':['去街东',()=>select('金陵宁国府老宅')],'金陵宁国府老宅':['去街西',()=>select('金陵荣国府老宅')],
   '长安县':['访善才庵',()=>select('善才庵')],'水月庵':['来旺送信',()=>select('长安县')],
   '紫檀堡':['寻找琪官',()=>select('忠顺亲王府')],'黛山':['听宝玉说故事',()=>select('林子洞')],
   '甄宅书房':['随士隐入梦',()=>walk(2,1)],'大明宫':['看元春省亲',()=>select('顾恩思义殿')],
   '西海沿子':['真真国',()=>select('真真国')],'姑苏':['访葫芦庙',()=>select('葫芦庙')],
   '黛玉登岸处':['跟黛玉进府',()=>walk(0,1)],'林如海寓所':['黛玉进京',()=>walk(0)]
  }[selected];
  const t=journeys.findIndex(v=>v.steps.some(i=>i.name===selected));
  if(selected==='太虚幻境牌坊')action('士隐梦醒',()=>walk(2,2));
  if(jump)action(...jump,true);
  else if(t!==-1)action(journeys[t].title,()=>walk(t),true);
  else action('循人而游',guide,true)
 }
 panel.scrollTop=0
}
function modal(title,search=false){
 $('heading').textContent=title;$('search').hidden=!search;$('list').replaceChildren();
 if(!dlg.open)dlg.showModal();
 $('list').scrollTop=0
}
function row(title,note,sub,fn){
 const b=document.createElement('button');
 b.innerHTML='<b>'+title+'</b><small>'+note+' ›</small>'+(sub?'<span>'+sub+'</span>':'');
 b.onclick=()=>{dlg.close();fn()};$('list').append(b)
}
function directory(){
 modal('地名录',true);$('query').value='';$('category').value='*';results();$('query').focus()
}
function results(){
 const s=$('query').value.trim().toLowerCase(),category=$('category').value;
 $('list').replaceChildren();let count=0;
 for(const p of catalog.values()){
  if(category!=='*'&&category!==p.cat)continue;
  if(s&&![p.name,p.alias,p.keys,p.who,p.ch+'',chapter(p.ch),'第'+p.ch+'回',p.name==='宁荣街'?'荣宁街 荣宁二府 宁荣二府':''].some(t=>t&&t.toLowerCase().includes(s)))continue;
  count++;
  const dest=sheetFor(p.name);
  row(p.name,(dest==='all'&&!city(p.name)?'卷外':maps[dest][1])+' · '+chapter(p.ch),p.who,()=>select(p.name))
 }
 $('count').textContent=count+' 条';$('list').scrollTop=0;
 if(!count)$('list').textContent='未找到相符的记载。试试人物名或回次。'
}
function guide(){
 modal('循人而游');
 journeys.forEach((r,i)=>row(r.title,r.steps.length+' 站',r.steps[0].name+'　至　'+r.steps.at(-1).name+'　·　第'+r.refs+'回',()=>walk(i)))
}
function info(){
 modal(atlas()?'山川与地名':maps[map][0]);
 const initial=atlas()?'总图按经纬度绘出山川与城市。都中借今北京一带落点，第六回刘姥姥说的「长安城」取此解。书中都城原型尚存争议。':maps[map][2];
 $('list').innerHTML='<p>'+initial+'</p><h3>两层地图</h3><p>点图上的城名，或用底部题签直达七幅分图。拖动平移，滚轮或双指缩放，双击靠近。按斜线键查地名，按 Esc 返回。点击罗盘复位。</p>'+
 '<h3>哪些有据，哪些留白</h3><p>总图采用现代地形与水系，运河只示大致走向。比例尺随图心纬度变化。图中的城楼是缩略图，朱点才是落位。各城分图综合地形特征与小说方位，宅址、道路和远近均为示意。未定位的地方可查地名录。</p>'+
 '<p>第十五回长安县与都中分列，未指定为今天的西安。后四十回单独编目，涉及故事结局。府园补遗以附近三维景点引读。</p>'+
 '<h3>图源与版本</h3><p><a href="https://zh.wikisource.org/wiki/紅樓夢">维基文库《红楼梦》</a> · <a href="https://ny.zdline.cn/h5/article/detail.do?artId=75616">黄云皓贾府平面图解读</a></p>'+
 '<p>高程来自 <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Mapzen Terrain Tiles</a>，含美国地质调查局（USGS）提供的 GMTED2010、SRTM 及美国国家海洋和大气管理局（NOAA）的 ETOPO1 数据。海岸、河湖采用 <a href="https://www.naturalearthdata.com/">Natural Earth</a> 1∶1000 万公开数据。题字取自 Ma Shan Zheng，采用 <a href="MaShanZheng-OFL.txt">SIL OFL 1.1</a>。</p>';
 for(const a of $('list').querySelectorAll('a')){a.target='_blank';a.rel='noopener'}
}
function decoration(){
 const t=document.createElement('canvas');t.width=t.height=176;
 const c=t.getContext('2d'),pix=c.createImageData(176,176);
 for(let j=0;j<pix.data.length;j+=4){
  const u=j/4,v=Math.floor(u/176);
  pix.data[j]=90;pix.data[j+1]=63;pix.data[j+2]=39;
  pix.data[j+3]=Math.random()*24+4*(v%2)+6*(u%3===0)
 }
 c.putImageData(pix,0,0);document.body.style.setProperty('--weave','url('+t.toDataURL()+')');
 const q=$('extra').querySelector('canvas').getContext('2d');
 const {crag,landmark,sprig,vapor}=brush(q,4);
 sprig(215,159,1.72,1.72,()=>{
  crag(-47,0,75,69,'#51776d',.92,true);crag(56,0,56,43,'#627760',.73,true);
  vapor(12,-8,112,23);landmark('sky',14,-3,0);vapor(25,0,100,12)
 })
}
async function start(){
 for(const el of document.querySelectorAll('i[data-icon]'))el.outerHTML=icon(el.dataset.icon);
 $('index').onclick=directory;$('about').onclick=$('basis').onclick=info;
 $('guide').onclick=guide;$('close').onclick=()=>dlg.close();
 $('extra').onclick=()=>visit('dream');$('title').onclick=$('back').onclick=()=>visit('all');
 $('query').oninput=$('category').onchange=results;
 $('category').add(new Option('全部分卷','*'));
 for(const cat of new Set([...catalog.values()].map(p=>p.cat)))$('category').add(new Option(cat,cat));
 dlg.setAttribute('aria-labelledby','heading');
 dlg.onclick=e=>{const b=dlg.getBoundingClientRect();if(e.target===dlg&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))dlg.close()};
 decoration();controls();measure(false);
 await $('base').decode();
 window.addEventListener('hashchange',loadScene);loadScene();
 document.fonts.ready.then(request);
 requestAnimationFrame(()=>$('splash').hidden=true)
}
start().catch(e=>{console.error(e);$('splash').textContent='地图加载遇到问题，请重新打开页面。'})
