const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),os=require('node:os'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({headless:true,channel:'msedge'});
 try{for(const width of [1440,390,320]){
  const p=await b.newPage({viewport:{width,height:800}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:8080/projects/prototypes/physical-mall/emall/address-manage.html');
  const rows=p.locator('tbody tr:visible');assert.equal(await rows.count(),5);
  await p.getByLabel('收货人',{exact:true}).fill('张三');await p.getByLabel('收货人',{exact:true}).press('Enter');assert.equal(await rows.count(),1);
  await p.getByRole('button',{name:'重置',exact:true}).click();await p.waitForFunction(()=>document.querySelectorAll('tbody tr:not([hidden])').length===5);assert.equal(await rows.count(),5);
  await p.getByLabel('联系电话',{exact:true}).fill('5678');await p.getByRole('button',{name:'搜索',exact:true}).click();assert.match(await rows.textContent(),/李四/);
  await p.getByRole('button',{name:'重置',exact:true}).click();await p.waitForFunction(()=>document.querySelectorAll('tbody tr:not([hidden])').length===5);
  await p.getByLabel('省或直辖市',{exact:true}).selectOption('广东省');await p.getByRole('button',{name:'搜索',exact:true}).click();assert.equal(await rows.count(),2);
  await p.getByLabel('市或直辖市辖区',{exact:true}).selectOption('深圳市');await p.getByLabel('区县',{exact:true}).selectOption('南山区');
  await p.getByRole('button',{name:'搜索',exact:true}).click();assert.equal(await rows.count(),1);assert.match(await rows.textContent(),/赵六/);
  await p.getByLabel('省或直辖市',{exact:true}).selectOption('北京市');assert.equal(await p.locator('#city').inputValue(),'');assert(await p.locator('#district').isDisabled());
  await p.getByRole('button',{name:'搜索',exact:true}).click();assert.equal(await rows.count(),2);
  await p.getByLabel('收货人',{exact:true}).fill('不存在');await p.getByRole('button',{name:'搜索',exact:true}).click();assert.equal(await rows.count(),0);assert(await p.locator('#address-empty').isVisible());
  await p.emulateMedia({reducedMotion:'reduce'});assert.equal(await p.locator('#address-empty').evaluate(e=>getComputedStyle(e).animationName),'none');
  await p.screenshot({path:path.join(os.tmpdir(),'emall-address-empty-'+width+'.png'),fullPage:true});
  await p.getByRole('button',{name:'重置',exact:true}).click();await p.waitForFunction(()=>document.querySelectorAll('tbody tr:not([hidden])').length===5);assert.equal(await rows.count(),5);assert.equal(await p.locator('#province').inputValue(),'');assert(await p.locator('#city').isDisabled());
  const table=p.getByRole('region',{name:'收货地址示例表，可横向滚动'});await table.focus();await p.keyboard.press('ArrowRight');
  if(width<1000)await p.waitForFunction(()=>document.querySelector('.table-container').scrollLeft>0);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);await p.close();
  const native=await b.newPage({javaScriptEnabled:false,viewport:{width,height:800}});await native.goto('http://127.0.0.1:8080/projects/prototypes/physical-mall/emall/address-manage.html');
  assert.equal(await native.locator('tbody tr:visible').count(),5);assert.equal(await native.locator('#address-filter').isVisible(),false);
  assert(await native.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await native.close();console.log('PASS address filtering, reset, empty state and native fallback '+width);
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
