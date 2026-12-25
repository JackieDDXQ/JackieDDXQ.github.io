const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const base='http://127.0.0.1:8080/projects/prototypes/chuxing-equity/carlife/index.html';
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'}),report=[];
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));await page.goto(base);
  const buttons=page.locator('.prototype-shell > aside button');await buttons.first().waitFor();
  for(let i=0;i<await buttons.count();i++){
   const label=await buttons.nth(i).innerText();await buttons.nth(i).click();
   const state=await page.locator('.phone').evaluate(e=>({text:e.innerText,images:[...e.querySelectorAll('img')].map(i=>({alt:i.alt,src:i.getAttribute('src'),loaded:i.complete&&i.naturalWidth>0})),class:e.firstElementChild.className}));
   report.push({label,url:page.url(),...state});
   assert.ok(state.text.trim().length>0||state.images.length>0,label+' empty');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  assert.deepEqual(errors,[]);console.log('Desktop state entries: '+report.length);
  const routes=[...new Set(report.map(r=>r.url))];console.log('Observed unique route URLs: '+routes.length);
  for(const width of [390,320]){
   await page.setViewportSize({width,height:900});
   for(const entry of report){
    await page.goto(entry.url);await page.locator('.phone').waitFor();
    assert.equal(await page.locator('.prototype-shell > aside button.active').innerText(),entry.label);
    assert.equal(await page.locator('.prototype-context [aria-current]').textContent(),entry.label);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),entry.url+' overflow');
   }
   await page.locator('.prototype-context summary').press('Enter');
   await page.getByRole('navigation',{name:'充电原型流程目录'}).getByRole('link',{name:'退款处理中',exact:true}).press('Enter');
   await page.waitForURL(url=>url.hash==='#/refund-processing');
   assert.equal(await page.locator('.prototype-context details').getAttribute('open'),null);
   assert.ok(await page.locator('#root').evaluate(e=>document.activeElement===e));
  }
  for(const mode of ['disabled','blocked']){
   const native=await browser.newPage({javaScriptEnabled:mode!=='disabled',viewport:{width:390,height:900}});
   if(mode==='blocked')await native.route('**/assets/index-*.js',route=>route.abort());
   await native.goto(base);assert.ok(await native.locator('.prototype-fallback').isVisible());
   await native.locator('.prototype-fallback a').click();await native.waitForURL('**/projects/chuxing-equity.html');await native.close();
  }
  fs.writeFileSync(path.join(os.tmpdir(),'carlife-route-report.json'),JSON.stringify(report,null,2));
  console.log('PASS rendered entries, mobile route loads and overflow; report in temporary directory');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
