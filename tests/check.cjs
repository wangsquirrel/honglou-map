// Run with Playwright and Chromium installed, using the locally served docs/ directory.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {readFileSync}=require('node:fs'),{join}=require('node:path');
const source=readFileSync(join(__dirname,'../src/atlas.js'),'utf8');
const layout=readFileSync(join(__dirname,'../src/layout.js'),'utf8');
const {places,tours,byId,measure,X,Z,GX,GZ}=new Function(source+'\n'+layout+`
return {places,tours,byId,X,Z,GX,GZ,measure(before){
 positionSites(before);
 return {depth:halfDepth*2,width:X(survey.east)-X(survey.west),lane:X(survey.eastLane)-X(survey.westLane)}
}}`)();
for(const before of [true,false]){
 const {depth,width,lane}=measure(before);
 assert.equal((depth/width).toFixed(2),before?'1.42':'1.76');
 assert.equal(lane/width,30/1011);
 assert.equal(places.filter(p=>p.present).length,before?20:38);
 for(const p of places.filter(p=>p.present)){
  assert(Math.abs(p.x)<=width/2&&Math.abs(p.z)<=depth/2,p.name+' outside survey')
 }
 for(const id of ['rong','hall','rongxi'])assert.equal(byId[id].x,X(335));
 for(const id of ['ning','main','ninghall'])assert.equal(byId[id].x,X(855));
 assert.equal(byId.rong.z,byId.ning.z);assert.equal(byId.rong.z,Z(1462));
 assert.equal((byId.rong.z-byId.hall.z)/depth,492/(before?1436:1782));
 assert.equal((byId.ning.z-byId.ninghall.z)/depth,354/(before?1436:1782));
 assert(byId.matriarch.x<byId.rongxi.x&&byId.rongxi.x<byId.wang.x);
 assert(byId.shrine.x<byId.main.x&&byId.main.x<byId.you.x);
 if(!before){
  assert.equal(GX(940)-GX(210),GZ(1021)-GZ(291));
  assert(byId.yi.z>Z(380)&&byId.yi.x>X(579)&&byId.xiao.z<Z(380));
  assert(byId.pear.z<Z(44)&&byId.xi.z<Z(44))
 }
}
console.log('Proportions, axes and both sets of landmarks passed');
assert.equal(places.length,38);assert.equal(Object.keys(byId).length,places.length);
for(let t of tours){assert.equal(t.path.length,t.guide.length);t.path.forEach(id=>assert(byId[id]))}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader']});
 const errors=[];
 try{
  const url=process.env.TEST_URL||'http://127.0.0.1:3000/jia.html';
  const p=await browser.newPage({viewport:{width:1024,height:720},reducedMotion:'reduce'});
  p.setDefaultTimeout(35000);p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  p.on('request',req=>{if(!req.url().startsWith(url)&&!req.url().startsWith('data:'))errors.push('unexpected external request '+req.url())});
  const click=sel=>p.locator(sel).click();
  const heading=()=>p.locator('#detail h2').innerText();
  await p.goto(url);await p.locator('#loading').waitFor({state:'hidden'});
  assert.equal(await p.locator('.pin.major:visible').count(),3);
  assert(await p.locator('#world').isVisible());
  await click('#painting');
  assert.equal(new URL(p.url()).searchParams.get('view'),'rongxi');
  assert.equal(await p.locator('.pin:visible').count(),0);
  assert.equal(await p.locator('#eras').isVisible(),false);
  assert(await p.locator('#lettering').isVisible());
  await click('#directory');assert.equal(await p.locator('.entry').count(),38);
  await click('#catalog .closer');assert(await p.locator('body.painting').isVisible());
  await click('#world');assert.equal(await p.locator('.pin.major:visible').count(),3);
  assert.equal(new URL(p.url()).searchParams.has('view'),false);
  await click('#top');await click('#before');
  await p.waitForSelector('.major[data-zone="2"]',{state:'hidden'});
  assert.equal(await p.locator('.major:visible').count(),2);
  assert.equal(await p.locator('#before').getAttribute('aria-pressed'),'true');
  assert.equal(await p.locator('#top').getAttribute('aria-pressed'),'true');
  assert.equal(new URL(p.url()).searchParams.get('era'),'before');
  assert.equal(new URL(p.url()).searchParams.get('view'),'plan');
  assert.match(await p.locator('#tips').innerText(),/1.42/);
  assert.equal(await p.locator('.pin[data-place="xiao"]:visible').count(),0);
  assert(await p.locator('#streets').isVisible());
  // Check screen-space ratios with the actual roof dots, not just the input grid.
  const anchors=async()=>p.evaluate(()=>['[data-zone="0"]','[data-zone="1"]','[data-place="hall"]','[data-place="ninghall"]'].map(sel=>{
   const el=document.querySelector('.pin.side'+sel),box=el.getBoundingClientRect(),dot=getComputedStyle(el,'::after');
   return [box.x+parseFloat(dot.left)+1,box.y+parseFloat(dot.top)+1]
  }));
  for(const era of ['before','after']){
   if(era==='after'){await click('#after');await p.waitForSelector('.major[data-zone="2"]');assert.match(await p.locator('#tips').innerText(),/1.76/)}
   const [rong,ning,hall,ninghall]=await anchors();
   const scale=(ning[0]-rong[0])/520;
   assert(Math.abs(rong[1]-ning[1])<.01);
   assert(Math.abs(hall[0]-rong[0])<.01);
   assert(Math.abs(ninghall[0]-ning[0])<.01);
   assert(Math.abs(rong[1]-hall[1]-492*scale)<.1);
   assert(Math.abs(ning[1]-ninghall[1]-354*scale)<.1)
  }
  await click('#world');
  console.log('Switching periods and north-up map projection passed');
  await click('#labels');await p.waitForSelector('.pin:visible',{state:'hidden'});await click('#labels');
  await click('#search');assert.equal(await p.locator('.entry').count(),38);
  for(let [person,place] of [['黛玉','潇湘馆'],['宝玉','怡红院'],['宝钗','蘅芜苑'],['王熙凤','凤姐院']]){
   await p.fill('#filter',person);assert.equal(await p.locator('.entry b').first().innerText(),place)
  }
  await p.fill('#filter','第十七回');assert.equal(await p.locator('.entry').count(),7);
  await click('.entry [data-place="xiao"]');
  assert.match(await p.innerText('#detail .source'),/第十七回/);
  assert.match(await p.innerText('#detail .story'),/有凤来仪/);
  await click('#back');assert.equal(await p.locator('#filter').inputValue(),'第十七回');
  await p.fill('#filter','林黛玉');await p.keyboard.press('Enter');assert.equal(await heading(),'潇湘馆');
  await click('#detail .save');await click('#back');await p.fill('#filter','');await click('[data-filter="3"]');
  assert.equal(await p.locator('.entry b').innerText(),'潇湘馆');await click('.entry .save');assert.equal(await p.locator('.entry').count(),0);
  await click('#reset');await click('#info');assert(await p.locator('#about').isVisible());await p.keyboard.press('Escape');
  await click('#top');await click('[data-zone="1"]');assert.match(await p.locator('#up').innerText(),/宁国府/);await click('#world');
  const angle=async page=>{
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve())));
   return page.locator('#needle').getAttribute('transform')
  };
  const drag=async(button,x,y,dx,dy)=>{
   await p.mouse.move(x,y);await p.mouse.down({button});
   await p.mouse.move(x+dx,y+dy,{steps:3});await p.mouse.up({button})
  };
  const start=await angle(p);
  await drag('left',420,401,78,11);
  assert.equal(await angle(p),start,'left drag must preserve orientation');
  assert.equal(await p.locator('.pin.side:visible').count(),0,'drag left full extent');
  await drag('right',480,380,81,36);
  assert.notEqual(await angle(p),start,'right drag must orbit');
  assert.equal(await p.locator('#detail').isVisible(),false);
  await click('#north');assert.equal(await angle(p),'rotate(0 24 46)');
  await click('#world');await p.mouse.move(550,305);await p.mouse.wheel(0,-240);
  await p.waitForFunction(s=>document.querySelector('#needle').getAttribute('transform')!==s,start);
  await click('#plus');await click('#minus');await click('#top');
  await drag('right',500,275,10,38);await p.mouse.wheel(0,-100);
  assert.equal(await angle(p),'rotate(0 24 46)','plan must stay north-up');
  await click('#world');
  console.log('Pan, orbit, zoom and north lock passed');
  await click('#day');assert(await p.locator('body.night').isVisible());await click('#day');
  console.log('Desktop passed');
  for(let i=0;i<tours.length;i++){
   const t=tours[i];await click('#journeys');await click('[data-route="'+i+'"]');await click('#play');
   assert.equal(await heading(),byId[t.path[0]].name);
   await click('#next');assert.equal(await heading(),byId[t.path[1]].name);
   await click('#prev');assert.equal(await heading(),byId[t.path[0]].name);
   await click('.track button:last-child');assert.equal(await heading(),byId[t.path.at(-1)].name);
   await click('#detail .closer')
  }
  console.log('4 routes passed');
  for(const [width,height] of [[390,844],[360,740],[320,640],[844,390],[768,1024],[1366,768]]){
   await p.setViewportSize({width,height});
   await p.waitForFunction(w=>document.querySelector('#scene').clientWidth===w&&document.querySelector('#scene').width>=w,width);
   const issues=await p.evaluate(()=>[...document.querySelectorAll('header button,#dock button,#controls button,.pin:not([hidden])')].filter(el=>{const r=el.getBoundingClientRect();return r.x<-.2||r.y<-.2||r.right>innerWidth+.2||r.bottom>innerHeight+.2}).map(el=>el.innerText));
   assert.deepEqual(issues,[],width+' viewport');
   assert.equal(await p.locator('.major:visible').count(),3,width+' region labels');
   console.log('size',width,height,'passed')
  }
  await p.goto(url+'?view=rongxi');await p.waitForSelector('#loading',{state:'hidden'});
  assert(await p.locator('body.painting').isVisible());assert.equal(await p.locator('.pin:visible').count(),0);
  await p.mouse.click(630,365);assert.equal(await heading(),'荣禧堂');
  await click('#detail .closer');assert(await p.locator('body.painting').isVisible());
  await p.keyboard.press('Escape');assert.equal(await p.locator('.pin.major:visible').count(),3);
  console.log('Rongxi Hall painting and direct link passed');
  await p.goto(url+'?flat=1#place=yi');assert.equal(await heading(),'怡红院');
  const q=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  q.on('pageerror',e=>errors.push(e.message));
  await q.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(name,...args){return name==='webgl2'?null:original.call(this,name,...args)}});
  await q.goto(url+'?era=before&view=plan');await q.waitForSelector('#loading',{state:'hidden'});
  assert.equal(await q.locator('#before').getAttribute('aria-pressed'),'true');
  assert.equal(await q.locator('#top').getAttribute('aria-pressed'),'true');
  assert.equal(await q.locator('.major:visible').count(),2);
  assert(await q.locator('#world').isVisible());await q.locator('#directory').tap();
  await q.fill('#filter','宝钗');await q.locator('.entry b').first().tap();
  assert.equal(await q.locator('#detail h2').innerText(),'蘅芜苑');
  assert.equal(new URL(q.url()).searchParams.has('era'),false);
  assert.equal(await q.locator('#after').getAttribute('aria-pressed'),'true');
  if(process.env.CAPTURE)await q.screenshot({path:process.env.CAPTURE});
  await q.locator('#detail .closer').tap();await q.locator('#reset').tap();await q.locator('#before').tap();await q.locator('#after').tap();
  const beforeDrag=await angle(q);
  const client=await q.context().newCDPSession(q);
  const touch=(type,points=[])=>client.send('Input.dispatchTouchEvent',{
   type,touchPoints:points.map(([x,y],i)=>({x,y,id:i+1}))
  });
  const swipe=async(from,to)=>{
   await touch('touchStart',from);
   for(const k of [.25,.5,.75,1])await touch('touchMove',from.map(([x,y],j)=>[x+(to[j][0]-x)*k,y+(to[j][1]-y)*k]));
   await touch('touchEnd');
   await q.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve())))
  };
  const pin=q.locator('.pin[data-zone="0"]');
  const old=await pin.boundingBox();
  await swipe([[95,360]],[[136,396]]);
  assert.equal(await angle(q),beforeDrag);
  assert((await pin.boundingBox()).x>old.x+30,'one-finger pan');
  await swipe([[88,392],[273,392]],[[88,322],[273,322]]);
  const tilted=await angle(q);
  assert.notEqual(tilted,beforeDrag,'parallel two-finger tilt');
  await swipe([[90,400],[270,400]],[[108,346],[252,454]]);
  const turned=await angle(q);
  assert.notEqual(turned,tilted,'two-finger twist');
  await swipe([[147,405],[243,405]],[[40,405],[350,405]]);
  assert.equal(await q.locator('.pin.major:visible').count(),0,'pinch past overview');
  assert.equal(await q.locator('#detail').isVisible(),false,'gestures must not open a place');
  await q.locator('#top').tap();
  await swipe([[90,400],[270,400]],[[108,346],[252,454]]);
  assert.equal(await angle(q),'rotate(0 24 46)');
  await q.locator('#world').tap();await q.locator('#labels').tap();
  // A patch of open paving between the front gate and the ceremonial gate.
  await q.touchscreen.tap(105,629);await q.touchscreen.tap(105,629);
  assert.notEqual(await angle(q),beforeDrag,'double tap approaches open ground');
  assert.equal(await q.locator('#detail').isVisible(),false);
  console.log('Pinch, twist, tilt and double tap passed');
  console.log('Deep links, touch and no-WebGL fallback passed');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
