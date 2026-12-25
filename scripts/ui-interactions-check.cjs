const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const output=process.env.UI_AUDIT_DIR || require('node:os').tmpdir();
(async()=>{
  const browser=await chromium.launch({headless:true,channel:'msedge'});
  const errors=[];
  try {
    const page=await browser.newPage({viewport:{width:390,height:850}});
    page.on('pageerror',e=>errors.push(e.message));
    for(const route of ['contact.html','lab/index.html']) {
      await page.goto('http://127.0.0.1:8080/'+route);
      await page.locator('.menu-button').click();
      assert.equal(await page.locator('.collection-nav').isVisible(),true);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('.menu-button').getAttribute('aria-expanded'),'false');
      assert.equal(await page.locator('.menu-button').evaluate(e=>e===document.activeElement),true);
      await page.setViewportSize({width:1440,height:960});
      assert.equal(await page.locator('.collection-nav').isVisible(),true);
      await page.locator('.collection-nav a').first().focus();
      await page.setViewportSize({width:390,height:850});
      await page.waitForFunction(()=>document.activeElement?.matches('.menu-button'));
      assert.equal(await page.locator('.menu-button').evaluate(e=>e===document.activeElement),true);
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.waitForFunction(()=>document.getAnimations().length===0);
      assert.equal(await page.evaluate(()=>document.getAnimations().length),0);
      await page.screenshot({path:path.join(output,'verified-'+route.replaceAll('/','-')+'.png'),fullPage:true});
    }
    for (const route of ['lab/editorial-atlas.html','lab/spatial-graph.html','lab/spatial-canvas.html','projects/data-dashboard.html']) {
      await page.goto('http://127.0.0.1:8080/'+route,{waitUntil:'networkidle'});
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,route+' overflow');
      await page.screenshot({path:path.join(output,'verified-'+route.replaceAll('/','-')+'.png'),fullPage:true});
      await page.setViewportSize({width:320,height:850});
      await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth+1);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,route+' 320px overflow');
      await page.setViewportSize({width:390,height:850});
    }
    const native=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:850}});
    const fallback=await native.newPage();
    for(const route of ['contact.html','lab/index.html','lab/spatial-canvas.html']) {
      await fallback.goto('http://127.0.0.1:8080/'+route);
      assert.equal(await fallback.locator('h1').isVisible(),true);
      assert.equal(await fallback.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS: menu keyboard/resize, reduced motion, changed-page mobile layout, native content, browser errors');
  }finally{await browser.close();}
})();
