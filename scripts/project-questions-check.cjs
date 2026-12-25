const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 try{
  for(const width of [1440,768,390,320])for(const noAnimationAPI of [false,true]){
   const page=await browser.newPage({viewport:{width,height:900}}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   if(noAnimationAPI)await page.addInitScript(()=>{Element.prototype.animate=undefined});
   await page.goto('http://127.0.0.1:8080/projects.html');
   await page.locator('[data-home-view="questions"]').click();
   const tabs=page.getByRole('tab'),count=await tabs.count();assert.ok(count>=4);
   await tabs.first().focus();
   for(let i=0;i<count;i++){
    assert.equal(await tabs.nth(i).getAttribute('aria-selected'),'true');
    const panel=page.getByRole('tabpanel');assert.equal(await panel.count(),1);
    const id=await panel.getAttribute('id');assert.equal(new URL(page.url()).hash,'#'+id);
    assert.ok((await panel.locator('.question-example').count())>=2);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    for(const href of await panel.locator('.question-example a').evaluateAll(es=>es.map(e=>e.href))){
     assert.equal((await page.request.get(href)).status(),200);
    }
    await page.keyboard.press('ArrowDown');
   }
   await page.keyboard.press('End');assert.equal(await tabs.last().getAttribute('aria-selected'),'true');
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.waitForFunction(()=>document.getAnimations().length===0);
   await page.keyboard.press('Home');assert.equal(await tabs.first().getAttribute('aria-selected'),'true');
   assert.equal(await page.evaluate(()=>document.getAnimations().length),0);
   await page.locator('[data-home-view="projects"]').click();assert.equal(await page.getByRole('tabpanel').count(),0);
   assert.deepEqual(errors,[]);await page.close();console.log('PASS question tabs '+width+' noAnimationAPI='+noAnimationAPI);
  }
  const native=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:900},reducedMotion:'reduce'});
  await native.goto('http://127.0.0.1:8080/projects.html');
  assert.ok(await native.locator('.question-dossier').count()>=4);
  for(const panel of await native.locator('.question-dossier').all())assert.ok(await panel.isVisible());
  await native.locator('.question-index a').last().click();
  assert.ok(new URL(native.url()).hash.startsWith('#question-'));
  await native.close();console.log('PASS native question-directory reading');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
