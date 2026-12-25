const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),os=require('node:os');
const base='http://127.0.0.1:8080/lab/spatial-system.html';
const topics=['product','systems','mechanism','experience','research','architecture','notes'];
const stories=['structure','policy','business','impact','evidence'];
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 try{
  for(const width of [1440,768,390,320]){
   const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base);
   for(const topic of topics){
    await page.locator('[data-node="'+topic+'"]').press('Enter');
    assert.equal(new URL(page.url()).hash,'#'+topic);
    assert.equal(await page.locator('[data-node="'+topic+'"]').getAttribute('aria-current'),'location');
    assert.ok(await page.locator('.topic-copy').isVisible());
    assert.ok(await page.locator('.trail [aria-current]').evaluate(e=>{
     const item=e.getBoundingClientRect(),nav=e.parentElement.getBoundingClientRect();
     return item.left>=nav.left-1&&item.right<=nav.right+1;
    }),'current breadcrumb visible');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),topic+' overflow '+width);
    if(width<=1000){
     const overlaps=await page.evaluate(()=>{
      const items=[...document.querySelectorAll('.nodes a,.topic-copy,.project-node')];
      return items.flatMap((a,i)=>items.slice(i+1).filter(b=>{
       const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();
       return Math.min(x.right,y.right)-Math.max(x.left,y.left)>1&&Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>1;
      }).map(b=>[a.textContent.trim(),b.textContent.trim()]));
     });assert.deepEqual(overlaps,[],topic+' overlapping content');
     assert.ok(await page.locator('.nodes').evaluate(nav=>{
      const bounds=nav.getBoundingClientRect();
      return [...nav.children].every(node=>{const r=node.getBoundingClientRect();return r.top>=bounds.top&&r.bottom<=bounds.bottom+1;});
     }),topic+' node escapes grid');
    }
   }
   await page.locator('.project-node').press('Enter');
   assert.equal(await page.locator('body').getAttribute('data-view'),'project');
   for(const story of stories){
    await page.locator('.object[href="#'+story+'"]').press('Enter');
    assert.equal(await page.locator('body').getAttribute('data-view'),'reading');
    assert.ok(await page.locator('#'+story).isVisible());
    assert.equal(await page.locator('.story:visible').count(),1);
    assert.ok(await page.locator('#'+story+' h2').evaluate(e=>e===document.activeElement));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),story+' overflow '+width);
    await page.locator('.skip').focus();await page.locator('.skip').press('Enter');
    assert.ok(await page.locator('#main-content').evaluate(e=>e===document.activeElement));
    await page.keyboard.press('Escape');
   }
   await page.locator('.cross-links a[href="#systems"]').press('Enter');
   await page.goBack();assert.equal(await page.locator('body').getAttribute('data-view'),'project');
   await page.goto(base+'#mechanism');
   await page.screenshot({path:path.join(os.tmpdir(),'spatial-system-mechanism-'+width+'.png'),fullPage:true});
   assert.deepEqual(errors,[]);await page.close();console.log('PASS spatial routes '+width);
  }
  for(const width of [1440,390,320]){
   const page=await browser.newPage({javaScriptEnabled:false,viewport:{width,height:900},reducedMotion:'reduce'});
   await page.goto(base);
   for(const topic of topics){
    await page.locator('[data-node="'+topic+'"]').press('Enter');
    assert.ok(await page.locator('.static-topics #'+topic).isVisible());
    assert.ok(await page.locator('#'+topic).evaluate(e=>e.getBoundingClientRect().top>=0&&e.getBoundingClientRect().top<innerHeight));
   }
   for(const id of stories) assert.ok(await page.locator('#'+id).isVisible());
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'native overflow '+width);
   await page.close();console.log('PASS native topics/articles '+width);
  }
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  await page.goto(base);await page.locator('.project-node').press('Enter');
  await page.waitForFunction(()=>document.getAnimations().length>0);
  await page.locator('.motion-toggle').click();
  await page.waitForFunction(()=>document.getAnimations().length===0);
  await page.locator('.object[href="#policy"]').press('Enter');
  assert.equal(await page.evaluate(()=>document.getAnimations().length),0);
  await page.locator('.motion-toggle').click();await page.keyboard.press('Escape');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>document.querySelector('.motion-toggle').disabled);
  await page.waitForFunction(()=>document.getAnimations().length===0);
  assert.ok(await page.locator('.motion-toggle').isDisabled());
  for(let cycle=0;cycle<3;cycle++){
   await page.emulateMedia({reducedMotion:'no-preference'});
   await page.waitForFunction(()=>!document.querySelector('.motion-toggle').disabled);
   assert.equal(await page.locator('.motion-toggle').getAttribute('aria-pressed'),'true');
   await page.locator('.object[href="#policy"]').press('Enter');
   await page.keyboard.press('Escape');
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.waitForFunction(()=>document.querySelector('.motion-toggle').disabled);
   await page.waitForFunction(()=>document.getAnimations().length===0);
  }
  await page.close();console.log('PASS motion pause/resume and live reduced motion');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
