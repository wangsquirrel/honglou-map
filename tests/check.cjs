// Run with Playwright and Chromium installed, using the locally served docs/ directory.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {readFileSync}=require('node:fs'),{join}=require('node:path');
const source=readFileSync(join(__dirname,'../src/atlas.js'),'utf8');
const {places,tours,byId}=new Function(source+'\nreturn {places,tours,byId}')();
assert.equal(places.length,38);assert.equal(Object.keys(byId).length,places.length);
for(let t of tours){assert.equal(t.path.length,t.guide.length);t.path.forEach(id=>assert(byId[id]))}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader']});
 const errors=[];
 try{
  const url=process.env.TEST_URL||'http://127.0.0.1:3000/';
  const p=await browser.newPage({viewport:{width:1024,height:720},reducedMotion:'reduce'});
  p.setDefaultTimeout(35000);p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  p.on('request',req=>{if(!req.url().startsWith(url)&&!req.url().startsWith('data:'))errors.push('unexpected external request '+req.url())});
  const click=sel=>p.locator(sel).click();
  const heading=()=>p.locator('#detail h2').innerText();
  await p.goto(url);await p.locator('#loading').waitFor({state:'hidden'});
  assert.equal(await p.locator('.pin.major:visible').count(),3);
  assert(await p.locator('#world').isVisible());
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
  const angle=()=>p.locator('#needle').getAttribute('transform');const start=await angle();
  await p.mouse.move(420,401);await p.mouse.down();await p.mouse.move(498,412,{steps:3});await p.mouse.up();
  await p.waitForFunction(s=>document.querySelector('#needle').getAttribute('transform')!==s,start);
  await click('#north');await p.mouse.wheel(0,100);await click('#plus');await click('#minus');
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
   await p.waitForFunction(w=>document.querySelector('#scene').width===w,width);
   const issues=await p.evaluate(()=>[...document.querySelectorAll('header button,#dock button,#controls button,.pin:not([hidden])')].filter(el=>{const r=el.getBoundingClientRect();return r.x<-.2||r.y<-.2||r.right>innerWidth+.2||r.bottom>innerHeight+.2}).map(el=>el.innerText));
   assert.deepEqual(issues,[],width+' viewport');
   assert.equal(await p.locator('.major:visible').count(),3,width+' region labels');
   console.log('size',width,height,'passed')
  }
  await p.goto(url+'?flat=1#place=yi');assert.equal(await heading(),'怡红院');
  const q=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  q.on('pageerror',e=>errors.push(e.message));
  await q.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(name,...args){return name==='webgl2'?null:original.call(this,name,...args)}});
  await q.goto(url);await q.waitForSelector('#loading',{state:'hidden'});
  assert(await q.locator('#world').isVisible());await q.locator('#directory').tap();
  await q.fill('#filter','宝钗');await q.locator('.entry b').first().tap();
  assert.equal(await q.locator('#detail h2').innerText(),'蘅芜苑');
  if(process.env.CAPTURE)await q.screenshot({path:process.env.CAPTURE});
  console.log('Deep links, touch and no-WebGL fallback passed');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
