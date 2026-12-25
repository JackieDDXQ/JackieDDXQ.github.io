const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const names=fs.readdirSync(path.join(__dirname,'../projects/prototypes/chuxing-equity/teld')).filter(f=>f.endsWith('.html'));
const base='http://127.0.0.1:8080/projects/prototypes/chuxing-equity/teld/';
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 try{
  for(const javaScriptEnabled of [true,false])for(const width of [1440,390,320]){
   const page=await browser.newPage({javaScriptEnabled,viewport:{width,height:900},reducedMotion:'reduce'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   for(const name of names){
    await page.goto(base+name);
    assert.equal(await page.locator('h1').count(),1,name+' main heading');
    if(width<761)await page.locator('.teld-mobile-navigation summary').press('Enter');
    const nav=page.getByRole('navigation',{name:width<761?'充电后台手机导航':'充电运营后台',exact:true});
    assert.ok(await nav.isVisible());assert.equal(await nav.getByRole('link').count(),7);
    assert.equal(await nav.locator('[aria-current]').count(),1);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' overflow');
    await nav.getByRole('link',{name:'用户管理',exact:true}).press('Enter');
    await page.waitForURL('**/user-management.html');
   }
   assert.deepEqual(errors,[]);
   await page.goto(base+'station-management.html');
   if(width<761)await page.locator('.teld-mobile-navigation summary').press('Enter');
   if(javaScriptEnabled&&width!==320)await page.screenshot({path:path.join(os.tmpdir(),'teld-navigation-'+width+'.png'),fullPage:true});
   if(width===1440&&javaScriptEnabled)for(const href of await page.locator('.teld-sidebar nav a').evaluateAll(es=>es.map(e=>e.href)))assert.equal((await page.request.get(href)).status(),200,href);
   await page.close();console.log('PASS 12 charging admin pages '+width+' scripts='+javaScriptEnabled);
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
