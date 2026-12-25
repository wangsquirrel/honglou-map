const $=s=>document.getElementById(s);
const icons={
 search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
 sun:'<circle cx="12" cy="12" r="4.6"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.3 4.3l2.1 2.1m11.2 11.2 2.1 2.1m0-15.4-2.1 2.1M6.4 17.6l-2.1 2.1"/>',
 moon:'<path d="M20.6 14A9 9 0 0 1 10 3.4a9 9 0 1 0 10.6 10.6Z"/><path d="M17 3v6m-3-3h6"/>',
 flag:'<path d="M5 22V4c5-4 9 3 15 0v10c-7 3-9-4-15 0"/>',
 off:'<path d="M5 22V9m1-5c5-3 9 3 14 0v10h-2M5 14c3-2 6-1 9 0M2 2l20 20"/>',
 info:'<circle cx="12" cy="12" r="9.2"/><path d="M12 16.6V11m0-3.7v.3" stroke-width="2.2"/>',
 plus:'<path d="M5 12h14m-7-7v14"/>',minus:'<path d="M5 12h14"/>',
 reset:'<circle cx="12" cy="12" r="7.45"/><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3"/>',
 book:'<path d="M12 6c-3-2-6-2-10-2v14c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2v14"/>',
 layers:'<path d="m2 7 10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5"/>',
 x:'<path d="M6 6l12 12M6 18 18 6"/>',left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
 play:'<path d="M6 4v16l14-8-14-8Z" fill="currentColor"/>',pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
 heart:'<path d="M20.3 5.3c-2.2-2.2-5.8-2.2-8 0L12 6l-.4-.7a5.64 5.64 0 0 0-8 0c-2.2 2.3-2.1 5.8.1 8L12 21l8.3-7.7a5.75 5.75 0 0 0 0-8Z"/>',
 out:'<path d="M12 5H4v15h15v-8M10 14 20 4m-6 0h6v6"/>',
 mansion:'<path d="M2 20h20M4 17h16M5 17v-6m14 0v6m-10 0v-6m6 0v6M2 8q5 0 7-4h6q2 4 7 4l-2 2H4L2 8ZM8 4h8"/>',
 pavilion:'<path d="M12 2v2m-9 7c4-1 7-4 9-7 2 3 5 6 9 7l-2 2H5l-2-2Zm4 2v6m10-6v6M4 19h16M2 22h20"/>'
};
const icon=id=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[id]+'</svg>';
const pad=n=>String(n).padStart(2,'0');
const setTitle=(el,t)=>{el.title=t;el.setAttribute('aria-label',t)};
const press=(el,b)=>el.setAttribute('aria-pressed',String(b));
for(let i of document.querySelectorAll('[data-i]'))i.outerHTML=icon(i.dataset.i);
let toastTimer;
function toast(msg){
 clearTimeout(toastTimer);$('toast').textContent=msg;$('toast').hidden=false;
 toastTimer=setTimeout(()=>$('toast').hidden=true,2200)
}
function drawWash(w,h,dark){
 const el=$('wash'),ctx=el.getContext('2d'),ratio=min(devicePixelRatio,1.65);
 el.width=w*ratio;el.height=h*ratio;ctx.scale(ratio,ratio);
 const sky=ctx.createLinearGradient(0,0,0,h);
 const shades=dark?['#132438','#203d4d','#1e3d46','#152b37']:['#dfc398','#f0d8ad','#ebd0a2','#e2c395'];
 shades.forEach((color,i)=>sky.addColorStop(i/3,color));
 ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
 const old=seed;seed=87;
 for(let m=0;m<4;m++){
  let y0=h*(.113+m*.055),wave=h*(.055+m*.009);
  const band=ctx.createLinearGradient(0,y0-wave,0,y0+wave*1.93);
  const color=dark?'102735':'86724a';
  band.addColorStop(0,'#'+color+'44');band.addColorStop(.47,'#'+color+'24');band.addColorStop(1,'#'+color+'00');
  ctx.fillStyle=band;ctx.beginPath();ctx.moveTo(0,h);let n=0;
  for(let i=0;i<=w+4;i+=2){
   n=n*.88+random(-1.9,1.9);let k=i/h;
   const y=y0+wave*(sin(k*11+1.2*m)*.42+sin(k*29+3*m)*.25+cos(k*59+m*3)*.12+cos(k*4.5+m)*.32+sin(k*103+.72*m)*.05)+n;
   ctx.lineTo(i,y)
  }
  ctx.strokeStyle=dark?'#d4bc891c':'#73543652';ctx.lineWidth=.8;ctx.stroke();
  ctx.lineTo(w,h);ctx.fill()
 }
 ctx.strokeStyle=dark?'#f5d5a578':'#583b2bbd';
 if(w>820)for(let [x,y,a] of [[.537,.078,5.5],[.553,.073,4.23],[.564,.09,3.8],[.525,.099,3]]){
  ctx.save();ctx.translate(x*w,y*h);ctx.rotate(-.25);ctx.beginPath();ctx.moveTo(-a,-a*.31);ctx.quadraticCurveTo(-a*.46,-a*.46,0,1);ctx.quadraticCurveTo(a*.31,-a*.52,a,-a*.38);ctx.lineWidth=1.12;ctx.stroke();ctx.restore()
 }
 for(let j=0;j<14;j++){
  const y=h*(.77+rand()*.22),left=rand()<.5,x=left?-18:w+18;
  ctx.lineWidth=.8;ctx.strokeStyle=dark?'#cda87714':'#69483229';
  ctx.beginPath();ctx.moveTo(x,y);
  for(let i=0;i<18;i++)ctx.lineTo(x+(left?1:-1)*i*random(9,9.2),y+sin(i*.34+j)*3);ctx.stroke()
 }
 for(let i=0;i<w*h/18;i++){
  ctx.fillStyle=rand()>.5?'#9274410f':'#fffdea11';ctx.fillRect(rand()*w,rand()*h,random(.5,1.9),1)
 }
 seed=old
}
let saved=[];
try{saved=JSON.parse(localStorage.getItem('honglou.favorites.1')||'[]').filter(id=>byId[id])}catch{}
function heart(p){
 const yes=saved.includes(p.id),label=(yes?'取消收藏':'收藏')+p.name;
 return '<button class="round save '+(yes?'saved':'')+'" title="'+label+'" aria-label="'+label+'" aria-pressed="'+yes+'" data-save="'+p.id+'">'+icon('heart')+'</button>'
}
function favorite(id){
 const yes=saved.includes(id);saved=yes?saved.filter(v=>v!==id):[...saved,id];
 try{localStorage.setItem('honglou.favorites.1',JSON.stringify(saved));toast((yes?'已取消收藏':'已收藏')+' · '+byId[id].name)}catch{toast('收藏仅在本次打开时保留')}
 if(state.panel==='catalog')showList(false);
 if(state.id)document.querySelector('#detail .save').outerHTML=heart(byId[id])
}
let category=-1,found=[];
const matchText=v=>v.toLowerCase().replace(/[　\s·《》。]/g,'');
const routeChapter=(j,i)=>[3,17,i<3?40:41,i?76:75][j];
function chapterNumber(q){
 if(!/^第?[0-9一二三四五六七八九十]+回?$/.test(q))return 0;
 const num=q.replace(/第|回/g,'');
 if(/^\d+$/.test(num))return Number(num);
 for(let i=1;i<=80;i++)if(num===cn(i))return i;
 return 0
}
function routeFor(id,n){
 return tours.find((t,j)=>{
  const i=t.path.indexOf(id);
  return i>=0&&routeChapter(j,i)===n
 })
}
function openResult(id){
 if(state.panel==='catalog'){
  const n=chapterNumber(matchText($('filter').value)),r=n&&routeFor(id,n);
  if(r)return go(id,r,r.path.indexOf(id))
 }
 go(id)
}
function showList(reset=true){
 const q=matchText($('filter').value),pref=category===3?saved.map(id=>byId[id]):places;
 const wanted=chapterNumber(q);
 const homes={xiao:'林黛玉 紫鹃 雪雁',yi:'贾宝玉 晴雯 袭人',bao:'薛宝钗 莺儿',dao:'李纨 贾兰',zi:'贾迎春 司棋',liao:'贾惜春 入画',qiu:'贾探春',feng:'王熙凤 贾琏 平儿',matriarch:'贾母',you:'尤氏',keqing:'秦可卿',cui:'妙玉',she:'贾赦 邢夫人',wang:'王夫人',rongxi:'贾政'};
 const score=p=>{
  if(!q)return 1;
  if(p.name.includes(q))return p.name===q?12:11;
  if(homes[p.id]?.includes(q))return 11;
  if(p.people.some(v=>v.includes(q)))return 10;
  if(wanted){
   const t=routeFor(p.id,wanted);
   return t?20-t.path.indexOf(p.id):p.ch===wanted?9:0
  }
  if(matchText(zones[p.zone]+p.keys).includes(q))return 7;
  if(tours.some(t=>t.path.includes(p.id)&&t.name.includes(q)))return 4;
  return matchText(p.text).includes(q)?2:0
 };
 found=pref.filter(p=>(category===-1||category===3||p.zone===category)&&score(p)).sort((a,b)=>score(b)-score(a));
 $('total').textContent=found.length+' 处';
 $('filters').innerHTML=['全部',...zones,'收藏'].map((a,i)=>'<button data-filter="'+(i-1)+'" aria-pressed="'+(i-1===category)+'">'+a+'</button>').join('');
 const el=$('list');el.innerHTML=found.map((p,j)=>'<div class="entry"><button data-place="'+p.id+'"><em>'+pad(j+1)+'</em><span><b>'+p.name+'</b><small>'+zones[p.zone]+' · '+p.people.slice(0,2).join('、')+'</small></span></button>'+heart(p)+'</div>').join('')||'<p class="desc">'+(category===3&&!q?'点地点旁的爱心，把喜欢的地方收在这里。':'没有找到对应地点，可试试「黛玉」或「第十七回」。')+'</p>';
 if(reset)el.scrollTop=0;
 const z=$('showZone');z.hidden=category<0||category>2||!!q;
 if(!z.hidden)z.innerHTML=icon('layers')+'查看'+zones[category]+'全区'
}
function listRoutes(){
 $('routeList').innerHTML=tours.map((t,i)=>'<button class="pathrow" data-route="'+i+'"><span class="num">'+'壹贰叁肆'[i]+'</span><span><em>'+t.when+' · '+t.path.length+' 站</em><b>'+t.name+'</b><small>'+t.desc+'</small></span>'+icon('right')+'</button>').join('')
}
function drawDetail(){
 const p=byId[state.id],route=state.route,i=state.step;
 const list=route?route.path:places.filter(o=>o.zone===p.zone).map(o=>o.id);
 const pos=route?i:list.indexOf(p.id),name=route?route.name:zones[p.zone]+'名录';
 const link=route?routeChapter(tours.indexOf(route),i):p.ch;
 const guide=route?route.guide[i]:p.text;
 $('detail').innerHTML='<div class="line"><button class="where" id="back">'+icon('left')+(state.fromList?'地点名录':route?'故事导览':zones[p.zone]+'全区')+'</button>'+heart(p)+'<button class="round closer" aria-label="关闭讲解">'+icon('x')+'</button></div>'+
 '<h2>'+p.name+'</h2><div class="people">'+p.people.map(name=>'<button data-person="'+name+'">'+name+'</button>').join('')+'</div>'+
 '<p class="story">'+guide+'</p><a class="source" href="'+book(link)+'" target="_blank" rel="noopener noreferrer">《红楼梦》'+chapter(link)+icon('out')+'</a>'+
 (flat?'':'<div class="cameras">'+['全貌','近看','俯视'].map((t,j)=>'<button data-lens="'+j+'" aria-pressed="'+(state.lens===j)+'">'+t+'</button>').join('')+'</div>')+
 '<div class="sequence"><span><b>'+name+'</b><small>'+pad(pos+1)+' / '+pad(list.length)+(route?' 站':' 处')+'</small></span><div class="stepbtns"><button class="round" id="prev" aria-label="上一站" title="上一站">'+icon('left')+'</button>'+
 (route?'<button id="play" class="round"></button>':'')+'<button class="round" id="next" aria-label="下一站" title="下一站">'+icon('right')+'</button></div></div>'+
 (route?'<div class="track">'+list.map((id,j)=>'<button class="'+(j===i?'current':j<i?'past':'')+'" data-step="'+j+'" title="'+byId[id].name+'" aria-label="第'+(j+1)+'站 '+byId[id].name+'"></button>').join('')+'</div>':'');
 if(route)updatePlay();
 const stop=crossing?.steps[crossingStop];
 const side=stop||supplement;
 if(side){
  const body=$('detail'),source=body.querySelector('.source');
  body.querySelector('h2').textContent=side.name;
  body.querySelector('.story').textContent=side.info+(side.name!==p.name?'（借'+p.name+'定位）':'');
  source.href=book(side.ch);source.innerHTML='《红楼梦》'+chapter(side.ch)+icon('out');
  if(stop){
   body.querySelector('.sequence b').textContent=crossing.title;
   body.querySelector('.sequence small').textContent=pad(crossingStop+1)+' / '+pad(crossing.steps.length)+' 站';
   $('prev').disabled=crossingStop===0;
   const next=crossing.steps[crossingStop+1];
   const label=!next?'回总图':next.name==='太虚幻境牌坊'?'入梦':'下一站';
   setTitle($('next'),label);$('next').textContent=label+' ›';$('next').classList.add('cross')
  }
 }else if(!route&&p.id==='keqing'){
  $('detail').querySelector('.source').insertAdjacentHTML('afterend','<button id="dreamEntry">入梦太虚 ›</button>')
 }
 $('detail').scrollTop=0
}
function updatePlay(){
 const el=$('play');if(!el)return;
 el.innerHTML=icon(state.playing?'pause':'play');setTitle(el,state.playing?'暂停导览':'自动导览')
}
