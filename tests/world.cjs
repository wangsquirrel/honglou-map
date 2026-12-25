// Start a local server for docs/ first. WORLD_URL may also point at GitHub Pages.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const tours=JSON.parse(fs.readFileSync(__dirname+'/../src/world/tours.json','utf-8'));
const root=process.env.WORLD_URL||'http://127.0.0.1:3000/';
const errors=[];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox','--disable-webgl']});
 try{
  const p=await browser.newPage({viewport:{width:1360,height:825},reducedMotion:'reduce'});
  p.on('pageerror',e=>errors.push(e.stack));p.setDefaultTimeout(15000);
  async function ready(){await p.waitForSelector('#splash[hidden]',{state:'attached'})}
  const click=sel=>p.locator(sel).click();
  const checkText=async(sel,expected)=>p.waitForFunction(([s,t])=>document.querySelector(s)?.textContent===t,[sel,expected]);
  await p.goto(root);await ready();await click('#index');
  assert.equal(await p.locator('#list button').count(),170);
  for(const [key,name] of [['甄士隐','甄宅书房'],['长安城','都中'],['馒头庵','水月庵'],['第五回','秦氏卧房'],['太虚幻境','薄命司']]){
   await p.fill('#query',key);assert((await p.locator('#list b').allTextContents()).includes(name),key)
  }
  await p.fill('#query','真真国');await click('#list button');await checkText('#detail h2','真真国');
  await click('#detail .row button');await click('#names');await p.waitForTimeout(100);
  assert.equal(await p.locator('.pin:visible').count(),0);await click('#names');
  await p.waitForSelector('[data-poi="扬州"]');
  const before=await p.locator('[data-poi="扬州"]').boundingBox();
  await p.mouse.move(420,360);await p.mouse.down();await p.mouse.move(465,410,{steps:5});await p.mouse.up();await p.waitForTimeout(100);
  const after=await p.locator('[data-poi="扬州"]').boundingBox();
  assert(Math.abs(after.x-before.x)>28&&Math.abs(after.y-before.y)>23);
  await click('#reset');await click('#in');await click('#out');await click('#reset');
  for(const [width,height] of [[390,844],[320,680],[768,1024],[844,390],[1024,700],[1360,825]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(140);
   for(const n of ['金陵','扬州','姑苏','都中','贾府'])assert(await p.locator('[data-poi="'+n+'"]').isVisible(),n+' at '+width);
   const clipped=await p.evaluate(()=>Array.from(document.querySelectorAll('header button,#dock button,#tools button,.pin')).filter(el=>{
    const a=el.getBoundingClientRect();return a.width>0&&(a.left<-.6||a.right>innerWidth+.6||a.top<0||a.bottom>innerHeight+.6)
   }).map(b=>b.innerText));
   assert.deepEqual(clipped,[],'controls '+width+': '+clipped)
  }
  console.log('170 entries, search, pan, zoom, tools and six overview layouts passed');
  const cap=await p.locator('[data-poi="都中"]').boundingBox();
  await p.mouse.click(cap.x+cap.width/2,cap.y-17);
  await p.waitForSelector('[data-id=jing][aria-current=page]');await click('#back');
  await p.waitForSelector('[data-id=all][aria-current=page]');
  for(const id of ['jing','nan','yang','su','county','dream']){
   await click('[data-id="'+id+'"]');await p.waitForSelector('[data-id="'+id+'"][aria-current="page"]');
   await p.locator('.pin:visible').first().waitFor();
   assert(await p.locator('.pin:visible').count()>=3,id);
   await click('#back');await p.waitForSelector('[data-id=all][aria-current=page]')
  }
  console.log('All six illustrated detail maps passed');
  for(const [i,r] of tours.entries()){
   await click('#guide');await p.locator('#list button').nth(i).click();
   for(const [j,step] of r.steps.entries()){
    await checkText('#detail h2',step.name);
    if(step.id){
     assert(p.url().includes('jia.html?'),p.url());
     assert.equal(new URL(p.url()).hash,'#place='+step.id);
     assert((await p.innerText('#detail .sequence')).includes(r.title))
    }else{
     assert(p.url().includes('#map='+step.map),p.url());
     assert((await p.innerText('#detail .eyebrow')).includes(r.title))
    }
    if(j<r.steps.length-1){
     if(step.id)await click('#next');else await p.locator('#detail .buttons button').last().click()
    }
   }
   console.log(r.title,r.steps.length,'stops passed');
   if(r.steps.at(-1).id)await click('#next');
   else await p.locator('#detail .buttons button').last().click();
   await ready()
  }
  await p.goto(root+'?era=before#place=west');await checkText('#detail h2','西角门');
  assert.equal(await p.locator('#before').getAttribute('aria-pressed'),'true');await click('#toAtlas');await ready();
  await click('[data-poi="贾府"]');await p.waitForSelector('#loading[hidden]',{state:'attached'});
  assert(await p.locator('#scene').isVisible());await click('#toAtlas');await ready();
  await p.goto(root+'#place=keqing');await click('#dreamEntry');await checkText('#detail h2','太虚幻境牌坊');
  assert.deepEqual(errors,[]);console.log('Legacy links, 3D entry, dream entrance and return to atlas passed')
 }catch(e){console.error(errors);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
