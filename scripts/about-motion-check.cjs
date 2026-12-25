const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');
const base='http://127.0.0.1:8080/about.html';
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 try{
  for(const width of [1440,390]){
   const page=await browser.newPage({viewport:{width,height:900}}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   // Extend only test animation durations to inspect focus cancellation deterministically.
   await page.addInitScript(()=>{
    const original=Element.prototype.animate;
    Element.prototype.animate=function(frames,options){return original.call(this,frames,{...options,duration:5000})};
   });
   await page.goto(base);
   const item=page.locator('.experience-item').first();
   await item.scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>document.getAnimations().some(a=>a.effect?.target.matches('.experience-item')));
   await item.locator('a').first().focus();
   await page.waitForFunction(()=>!document.getAnimations().some(a=>a.effect?.target.matches('.experience-item')));
   const summary=page.locator('.method-folder summary').first();
   await summary.press('Enter');assert.equal(await page.locator('.method-folder').first().getAttribute('open'),null);
   await summary.press('Enter');assert.notEqual(await page.locator('.method-folder').first().getAttribute('open'),null);
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.waitForFunction(()=>document.getAnimations().length===0);
   await summary.press('Enter');await summary.press('Enter');
   assert.equal(await page.evaluate(()=>document.getAnimations().length),0);
   assert.deepEqual(errors,[]);await page.close();console.log('PASS about keyboard/focus/reduced-motion '+width);
  }
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{Element.prototype.animate=undefined});
  await page.goto(base);assert.ok(await page.locator('h1').isVisible());
  const summary=page.locator('.method-folder summary').first();
  await summary.press('Enter');await summary.press('Enter');
  assert.ok(await page.locator('.method-paper').first().isVisible());assert.deepEqual(errors,[]);
  await page.close();console.log('PASS native reading without Web Animations API');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
