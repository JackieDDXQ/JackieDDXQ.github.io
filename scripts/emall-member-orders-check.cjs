const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),os=require('node:os');
const url='http://127.0.0.1:8080/projects/prototypes/physical-mall/emall/h5-new.html';
const key='jackie-emall-h5:v1:orders';
async function enter(p){await p.goto(url,{waitUntil:'domcontentloaded'});await p.getByRole('button',{name:'填入演示码',exact:true}).click();await p.getByRole('button',{name:'进入用户演示',exact:true}).click();await p.locator('.tab-item[data-page="orders"]').click();}
const row=(p,id)=>p.locator('.order-card-new').filter({has:p.locator('.order-card-orderNo',{hasText:id})});
const noOverflow=async p=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
(async()=>{const b=await chromium.launch({headless:true,channel:'msedge'});try{
 for(const width of [1440,390,320]){
  const p=await b.newPage({viewport:{width,height:740}}),errors=[],alerts=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('dialog',async d=>{alerts.push(d.message());await d.dismiss()});await enter(p);
  const ids=['ORD20250525001','ORD20250524002','ORD20250523003','ORD20250522004','ORD20250521005'];
  const detail=p.getByRole('dialog',{name:'订单详情',exact:true});
  for(const id of ids){
   const source=row(p,id).getByRole('button',{name:'查看详情',exact:true});await source.focus();const listScroll=await p.evaluate(()=>scrollY);await p.keyboard.press('Enter');await detail.waitFor();
   const back=detail.getByRole('button',{name:'返回订单列表',exact:true});assert(await back.evaluate(el=>el===document.activeElement));assert(await p.locator('#mainApp').evaluate(el=>el.inert));
   assert.equal(await p.locator('#detailStatus').innerText(),await row(p,id).locator('.order-card-status').innerText());
   const last=detail.locator('#detailFooter button').last();await p.keyboard.press('Shift+Tab');assert(await last.evaluate(el=>el===document.activeElement));await p.keyboard.press('Tab');assert(await back.evaluate(el=>el===document.activeElement));
   if(id===ids[2]){assert.match(await p.locator('#detailStatus').innerText(),/待自提/);assert.equal(await p.locator('#detailPickupStore').innerText(),'北京中关村店')}
   await noOverflow(p);assert(await detail.locator('.order-detail-page').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   if(id===ids[0])await p.screenshot({path:path.join(os.tmpdir(),'emall-order-detail-'+width+'.png'),animations:'disabled'});
   await p.keyboard.press('Escape');assert(await source.evaluate(el=>el===document.activeElement));assert.equal(await p.locator('#mainApp').evaluate(el=>el.inert),false);assert(Math.abs((await p.evaluate(()=>scrollY))-listScroll)<=1);
  }
  const pending=row(p,ids[0]),receive=pending.getByRole('button',{name:'模拟收货',exact:true});await receive.click();const confirm=p.getByRole('dialog',{name:'模拟确认收货',exact:true});await confirm.waitFor();
  assert(await confirm.getByRole('button',{name:'取消',exact:true}).evaluate(el=>el===document.activeElement));await p.keyboard.press('Shift+Tab');assert(await confirm.getByRole('button',{name:'确认模拟收货',exact:true}).evaluate(el=>el===document.activeElement));await p.keyboard.press('Tab');assert(await confirm.getByRole('button',{name:'取消',exact:true}).evaluate(el=>el===document.activeElement));await p.keyboard.press('Escape');assert(await receive.evaluate(el=>el===document.activeElement));assert.match(await pending.innerText(),/待收货/);
  await receive.click();const apply=confirm.getByRole('button',{name:'确认模拟收货',exact:true});await apply.evaluate(el=>{el.click();el.click()});assert.match(await pending.innerText(),/已完成/);assert.equal(await pending.getByRole('button',{name:'模拟收货',exact:true}).count(),0);assert(await pending.getByRole('button',{name:'查看详情',exact:true}).evaluate(el=>el===document.activeElement));assert.match(await p.locator('#ordersFeedback').innerText(),/未变更真实订单/);
  // Repeat from detail and ensure the state updates in-place and restores the list source.
  const shipping=row(p,ids[1]);await shipping.getByRole('button',{name:'查看详情',exact:true}).click();await detail.getByRole('button',{name:'模拟收货',exact:true}).click();
  assert(await detail.evaluate(el=>el.inert));assert((await confirm.evaluate(el=>+getComputedStyle(el).zIndex))>(await detail.evaluate(el=>+getComputedStyle(el).zIndex)));
  await p.emulateMedia({reducedMotion:'reduce'});assert.equal(await detail.evaluate(el=>getComputedStyle(el).animationName),'none');assert.equal(await confirm.locator('.modal-content').evaluate(el=>getComputedStyle(el).animationName),'none');
  await p.screenshot({path:path.join(os.tmpdir(),'emall-order-receipt-'+width+'.png')});await apply.click();assert.match(await p.locator('#detailStatus').innerText(),/已完成/);assert(await p.locator('#detailStatus').evaluate(el=>el===document.activeElement));assert.match(await p.locator('#orderDetailFeedback').innerText(),/未变更真实订单/);
  await p.keyboard.press('Escape');assert(await shipping.getByRole('button',{name:'查看详情',exact:true}).evaluate(el=>el===document.activeElement));
  const pickup=row(p,ids[2]);await pickup.getByRole('button',{name:'查看详情',exact:true}).click();const voucherSource=detail.getByRole('button',{name:'查看样例凭证',exact:true});await voucherSource.click();
  const voucher=p.getByRole('dialog',{name:'取货凭证样例',exact:true});await voucher.waitFor();assert(await detail.evaluate(el=>el.inert));assert.equal(await voucher.locator('svg').count(),0);assert.equal(await voucher.locator('#voucherCode').innerText(),ids[2]);assert.match(await voucher.innerText(),/运动T恤 男款 × 2/);assert.match(await voucher.innerText(),/不能扫码、核销/);
  const bounds=await voucher.locator('.voucher-modal-content').boundingBox();assert(bounds.x>=0&&bounds.y>=0&&bounds.x+bounds.width<=width+1&&bounds.y+bounds.height<=741);await p.keyboard.press('Shift+Tab');assert(await voucher.getByRole('button',{name:'返回',exact:true}).evaluate(el=>el===document.activeElement));await p.keyboard.press('Tab');assert(await voucher.getByRole('button',{name:'关闭取货凭证样例',exact:true}).evaluate(el=>el===document.activeElement));
  await p.screenshot({path:path.join(os.tmpdir(),'emall-order-voucher-'+width+'.png')});await p.keyboard.press('Escape');assert(await voucherSource.evaluate(el=>el===document.activeElement));await p.keyboard.press('Escape');
  const directVoucher=pickup.getByRole('button',{name:'查看样例凭证',exact:true});await directVoucher.click();await voucher.getByRole('button',{name:'返回',exact:true}).click();assert(await directVoucher.evaluate(el=>el===document.activeElement));assert.match(await pickup.innerText(),/待自提/);
  await p.reload();await p.locator('.tab-item[data-page="orders"]').click();assert.match(await row(p,ids[0]).innerText(),/已完成/);assert.match(await row(p,ids[1]).innerText(),/已完成/);assert.equal(await p.evaluate(()=>document.body.style.overflow),'');await noOverflow(p);assert.deepEqual(errors,[]);assert.deepEqual(alerts,[]);await p.close();console.log('PASS member order states, five details, receipt transactions, vouchers and focus '+width);
 }
 for(const mode of ['malformed','empty','literal-text','denied']){
  const p=await b.newPage({viewport:{width:320,height:568}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  if(mode==='malformed')await p.addInitScript(key=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify([{id:'broken',total:1}]))},key);
  if(mode==='empty')await p.addInitScript(key=>{if(!localStorage.getItem(key))localStorage.setItem(key,'[]')},key);
  if(mode==='literal-text')await p.addInitScript(key=>{localStorage.setItem(key,JSON.stringify([{id:"quote'\"<id>",total:1,status:'pending',deliveryType:'express',purchaseMethod:'pay',createTime:'固定样例时间',product:{name:'<img src=x onerror=alert(1)>'+'长'.repeat(80),price:1}}]))},key);
  if(mode==='denied')await p.addInitScript(()=>{Storage.prototype.setItem=()=>{throw Error('denied')}});
  await enter(p);
  if(mode==='malformed')assert.equal(await p.locator('.order-card-new').count(),5);
  if(mode==='empty'){assert.equal(await p.locator('.order-card-new').count(),0);await p.getByRole('button',{name:'浏览样例商品',exact:true}).click();await p.locator('#homePage.active').waitFor();}
  if(mode==='literal-text'){
   assert.match(await p.locator('.order-card-name').innerText(),/<img src=x/);assert.equal(await p.locator('#ordersContent img[src="x"]').count(),0);await noOverflow(p);await p.getByRole('button',{name:'查看详情',exact:true}).click();const detail=p.getByRole('dialog',{name:'订单详情',exact:true});assert.match(await p.locator('#detailProduct').innerText(),/<img src=x/);assert.equal(await p.locator('#detailProduct img[src="x"]').count(),0);assert(await detail.locator('.order-detail-page').evaluate(el=>el.scrollWidth<=el.clientWidth+1));await p.keyboard.press('Escape');
  }
  if(mode==='denied'){await p.getByRole('button',{name:'模拟收货',exact:true}).first().click();await p.getByRole('button',{name:'确认模拟收货',exact:true}).click();assert.match(await p.locator('#ordersFeedback').innerText(),/刷新后不保留/);}
  assert.deepEqual(errors,[]);await p.close();console.log('PASS member orders '+mode);
 }
 const slow=await b.newPage(),slowErrors=[];slow.on('pageerror',e=>slowErrors.push(e.message));
 let releaseScript;const ready=new Promise(resolve=>{releaseScript=resolve});
 await slow.route('**/member-orders.js',async route=>{await ready;await route.continue()});
 await slow.goto(url,{waitUntil:'commit'});await slow.waitForFunction(()=>typeof handleUserLogin==='function');
 await slow.getByRole('button',{name:'填入演示码',exact:true}).click();await slow.getByRole('button',{name:'进入用户演示',exact:true}).click();assert.match(await slow.locator('#userEntryFeedback').innerText(),/正在加载/);assert.equal(await slow.locator('#mainApp').isVisible(),false);
 await slow.getByRole('button',{name:'店员演示入口',exact:true}).click();await slow.getByRole('button',{name:'进入店员演示',exact:true}).click();assert.match(await slow.locator('#clerkEntryFeedback').innerText(),/正在加载/);
 releaseScript();await slow.waitForLoadState('domcontentloaded');await slow.getByRole('button',{name:'用户演示入口',exact:true}).click();await slow.getByRole('button',{name:'进入用户演示',exact:true}).click();await slow.locator('.tab-item[data-page="orders"]').click();assert.equal(await slow.locator('.order-card-new').count(),5);assert.deepEqual(slowErrors,[]);await slow.close();console.log('PASS member entry while order module is delayed');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
