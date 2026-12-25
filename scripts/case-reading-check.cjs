const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const output=process.env.UI_AUDIT_DIR || path.join(require('node:os').tmpdir(),'portfolio-cases');
const cases=['rights-management','chuxing-equity','multi-tenant-mall','physical-mall','zhishu-platform'];
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 fs.mkdirSync(output,{recursive:true});
 try{
  for(const width of [1440,390])for(const name of cases){
   const page=await browser.newPage({viewport:{width,height:950},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   page.on('requestfailed',request=>console.error('Request failed:',request.url(),request.failure()?.errorText));
   await page.goto('http://127.0.0.1:8080/projects/'+name+'.html#article');
   await page.locator('#project-article').waitFor({state:'visible'});
   await page.screenshot({path:path.join(output,name+'-article-'+width+'.png'),fullPage:true});
   const chapters=await page.locator('.article-contents a').first().getAttribute('href');
   await page.locator('.article-contents a').first().click();
   assert.ok(await page.locator(chapters).isVisible());
   await page.locator('[data-mode="text"]').click();
   assert.equal(await page.locator('#materials').isVisible(),true);
   await page.locator('#materials details summary').first().click();
   assert.equal(await page.locator('#materials details').first().getAttribute('open')!==null,true);
   await page.locator('[data-mode="cards"]').click();
   const ids=await page.locator('#grid .card[data-item]').evaluateAll(es=>es.map(e=>e.dataset.item));
   for(const id of ids){
    const card=page.locator('#grid .card[data-item="'+id+'"]');
    const folder=await card.evaluate(e=>e.closest('.topic-folder').dataset.folder);
    const cover=page.locator('[data-folder-toggle="'+folder+'"]');
    if(await cover.getAttribute('aria-expanded')==='false')await cover.click();
    await card.click();
    await page.locator('#reader[open]').waitFor();
    assert.ok((await page.locator('#reader-title').innerText()).trim());
    assert.ok((await page.locator('#reader-body').innerText()).trim());
    await page.keyboard.press('Escape');
    await page.locator('#reader').waitFor({state:'hidden'});
    assert.equal(await page.evaluate(()=>document.activeElement?.matches('.card')),true,name+' restored card');
   }
   await page.locator('[data-mode="article"]').click();
   await page.evaluate(id=>{location.hash='project/'+id},ids[0]);
   await page.locator('#reader[open]').waitFor();
   assert.equal(await page.locator('.canvas-shell').isVisible(),true,name+' material link must switch to cards');
   await page.keyboard.press('Escape');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
   assert.deepEqual(errors,[]);
   console.log('PASS',name,width,ids.length,'materials, chapters, modes, deep-link return');
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
