const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),os=require('node:os');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 try{
  for(const width of [1440,390,320])for(const kind of ['create','edit']){
   const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:8080/projects/prototypes/chuxing-equity/teld/'+kind+'-charging-rights.html');
   await page.getByLabel('权益名称',{exact:true}).fill('');
   await page.getByRole('button',{name:'检查配置'}).click();
   assert.match(await page.getByRole('status').innerText(),/权益名称/);
   assert.ok(await page.getByLabel('权益名称',{exact:true}).evaluate(e=>document.activeElement===e));
   await page.getByLabel('办理日',{exact:true}).check();
   assert.ok(await page.getByLabel('固定天数',{exact:true}).last().isVisible());
   await page.getByLabel('月对日自动适配',{exact:true}).check();
   assert.equal(await page.locator('#fixed-days-config').isVisible(),false);
   await page.getByLabel('自然月',{exact:true}).check();
   const before=await page.getByLabel('抵扣券名称',{exact:true}).count();
   await page.getByRole('button',{name:'添加抵扣券',exact:true}).click();
   assert.equal(await page.getByLabel('抵扣券名称',{exact:true}).count(),before+1);
   await page.locator('.card-remove').last().click();
   assert.equal(await page.getByLabel('抵扣券名称',{exact:true}).count(),before);
   for(const input of await page.locator('.form-container input:visible:not([type=radio]):not([type=checkbox])').all()){
    if(await input.getAttribute('readonly')!==null)continue;
    const type=await input.getAttribute('type');await input.fill(type==='number'?(await input.getAttribute('min')||'1'):'演示配置');
   }
   for(const select of await page.locator('.form-container select:visible').all()){
    if(!(await select.inputValue()))await select.selectOption({index:1});
   }
   await page.getByRole('button',{name:'检查配置'}).click();
   assert.match(await page.getByRole('status').innerText(),/未保存配置/);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   if(width===390&&kind==='create')await page.screenshot({path:path.join(os.tmpdir(),'teld-form-feedback.png')});
   await page.getByRole('link',{name:'返回权益列表',exact:true}).click();await page.waitForURL('**/jincke-teld-rights.html');
   assert.deepEqual(errors,[]);await page.close();console.log('PASS '+kind+' dynamic form, validation, navigation '+width);
  }
  const native=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:900}});
  await native.goto('http://127.0.0.1:8080/projects/prototypes/chuxing-equity/teld/create-charging-rights.html');
  assert.equal(await native.locator('#check-config').isVisible(),false);
  await native.getByRole('link',{name:'返回权益列表',exact:true}).click();await native.waitForURL('**/jincke-teld-rights.html');
  await native.close();console.log('PASS native return and unavailable-check disclosure');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
