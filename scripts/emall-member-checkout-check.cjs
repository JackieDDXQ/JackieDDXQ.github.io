const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),os=require('node:os');
const url='http://127.0.0.1:8080/projects/prototypes/physical-mall/emall/h5-new.html';
const count=async p=>p.evaluate(()=>orders.length);
async function enter(p){await p.goto(url,{waitUntil:'domcontentloaded'});await p.getByRole('button',{name:'填入演示码',exact:true}).click();await p.getByRole('button',{name:'进入用户演示',exact:true}).click();await p.locator('#productGrid .product-card').first().click();}
(async()=>{const b=await chromium.launch({headless:true,channel:'msedge'});try{
 for(const width of [1440,390,320]){
  const p=await b.newPage({viewport:{width,height:740}}),errors=[],dialogs=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('dialog',async d=>{dialogs.push(d.message());await d.dismiss()});await enter(p);
  const before=await count(p),preview=p.getByRole('button',{name:'预览演示订单',exact:true});
  assert(await p.getByRole('button',{name:'减少数量',exact:true}).isDisabled());
  await p.getByRole('button',{name:'增加数量',exact:true}).evaluate(el=>{for(let i=0;i<120;i++)el.click()});assert.equal(await p.locator('#detailQty').innerText(),'99');assert(await p.getByRole('button',{name:'增加数量',exact:true}).isDisabled());
  await p.getByRole('button',{name:'减少数量',exact:true}).evaluate(el=>{for(let i=0;i<120;i++)el.click()});assert.equal(await p.locator('#detailQty').innerText(),'1');
  await p.getByRole('button',{name:'增加数量',exact:true}).click();await preview.focus();await p.keyboard.press('Enter');
  const confirmation=p.getByRole('dialog',{name:'确认演示订单',exact:true});await confirmation.waitFor();assert.equal(await p.locator('#confirmQuantity').innerText(),'2');assert.equal(await p.locator('#confirmTotal').innerText(),'¥598.00');
  await confirmation.getByRole('button',{name:'更改默认地址',exact:true}).click();
  const address=p.getByRole('dialog',{name:'收货地址',exact:true});await address.waitFor();assert(await confirmation.evaluate(el=>el.inert));
  assert((await address.evaluate(el=>Number(getComputedStyle(el).zIndex)))>(await confirmation.evaluate(el=>Number(getComputedStyle(el).zIndex))));
  await p.screenshot({path:path.join(os.tmpdir(),'emall-checkout-address-'+width+'.png'),animations:'disabled'});
  await address.getByRole('button',{name:'设为默认',exact:true}).click();await p.keyboard.press('Escape');
  assert.match(await p.locator('#confirmAddress').innerText(),/李四/);assert.equal(await confirmation.evaluate(el=>el.inert),false);assert(await confirmation.getByRole('button',{name:'更改默认地址',exact:true}).evaluate(el=>el===document.activeElement));
  await p.keyboard.press('Escape');assert.equal(await count(p),before);assert(await preview.evaluate(el=>el===document.activeElement));
  await preview.click();await p.emulateMedia({reducedMotion:'reduce'});assert.equal(await confirmation.locator('.modal-content').evaluate(el=>getComputedStyle(el).animationName),'none');
  const close=confirmation.getByRole('button',{name:'关闭确认演示订单'}),submit=confirmation.getByRole('button',{name:'生成本地演示记录',exact:true});
  await close.focus();await p.keyboard.press('Shift+Tab');assert(await submit.evaluate(el=>el===document.activeElement));
  await p.screenshot({path:path.join(os.tmpdir(),'emall-checkout-confirm-'+width+'.png')});
  const bounds=await confirmation.locator('.modal-content').boundingBox();assert(bounds.x>=0&&bounds.y>=0&&bounds.x+bounds.width<=width+1&&bounds.y+bounds.height<=741);
  // Force two synchronous clicks to verify the submit guard rather than click timing.
  await submit.evaluate(el=>{el.click();el.click()});assert.equal(await count(p),before+1);
  const result=p.getByRole('dialog',{name:'演示记录已生成',exact:true});await result.waitFor();assert.match(await result.innerText(),/未支付、未扣券/);
  assert.equal(await p.evaluate(()=>orders[0].address.name),'李四');assert.equal(await p.evaluate(()=>orders[0].status),'demo');
  await result.getByRole('button',{name:'查看订单',exact:true}).click();await p.locator('#ordersPage.active').waitFor();
  assert.match(await p.locator('.order-card-new').first().innerText(),/演示记录/);assert.equal(await p.locator('.order-card-new').first().getByRole('button').count(),1);
  await p.locator('.order-card-new').first().getByRole('button',{name:'查看详情',exact:true}).click();assert.equal(await p.locator('#detailPaymentState').innerText(),'本地演示，未支付');assert.match(await p.locator('#detailAddress').innerText(),/上海/);await p.locator('#detailFooter').getByRole('button',{name:'返回',exact:true}).click();
  await p.locator('.tab-item[data-page="home"]').click();await p.locator('#productGrid .product-card').first().click();assert.equal(await p.locator('#detailQty').innerText(),'1');
  const pickup=p.locator('#deliveryPickup');await pickup.focus();await p.keyboard.press('Space');assert.equal(await pickup.getAttribute('aria-pressed'),'true');
  await p.locator('#purchaseCode').click();assert.equal(await p.locator('#purchaseCode').getAttribute('aria-pressed'),'true');await preview.click();
  const stores=p.getByRole('dialog',{name:'自提门店列表',exact:true});await stores.waitFor();assert(await stores.getByRole('button',{name:'使用此门店',exact:true}).isDisabled());
  await p.screenshot({path:path.join(os.tmpdir(),'emall-checkout-stores-'+width+'.png')});
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await stores.getByRole('button',{name:'上海',exact:true}).click();assert.equal(await stores.getByRole('button',{name:'上海',exact:true}).getAttribute('aria-pressed'),'true');assert.equal(await stores.locator('.pickup-store-item').count(),2);
  await stores.getByLabel('搜索样例门店名称或地址').fill('没有该店');assert.equal(await stores.locator('.pickup-store-item').count(),0);assert.match(await stores.locator('#storeResultStatus').innerText(),/0 \/ 5/);
  await stores.getByLabel('搜索样例门店名称或地址').fill('');await stores.getByRole('button',{name:'选择门店：上海徐家汇店',exact:true}).click();await stores.getByRole('button',{name:'取消',exact:true}).click();assert.equal(await p.evaluate(()=>selectedStore),'');
  await p.locator('#pickupStoreLink').click();await stores.getByRole('button',{name:'选择门店：北京国贸店',exact:true}).click();await stores.getByRole('button',{name:'使用此门店',exact:true}).click();assert.match(await p.locator('#pickupStoreLink').innerText(),/北京国贸店/);
  await p.locator('#pickupStoreLink').click();await stores.getByRole('button',{name:'选择门店：上海徐家汇店',exact:true}).click();await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>selectedStore),'北京国贸店');
  await preview.click();assert.match(await p.locator('#confirmStore').innerText(),/北京国贸店/);assert.match(await p.locator('#confirmPurchase').innerText(),/不核验或扣券/);await submit.click();await result.getByRole('button',{name:'查看订单',exact:true}).click();
  assert.equal(await count(p),before+2);assert.equal(await p.evaluate(()=>orders[0].pickupStore.name),'北京国贸店');await p.locator('.order-card-new').first().getByRole('button',{name:'查看详情',exact:true}).click();assert.equal(await p.locator('#detailPickupStore').innerText(),'北京国贸店');assert.match(await p.locator('#detailVoucher').innerText(),/未核验或扣券/);await p.locator('#detailFooter').getByRole('button',{name:'返回',exact:true}).click();
  await p.reload();assert.equal(await count(p),before+2);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);assert.deepEqual(dialogs,[]);await p.close();console.log('PASS checkout express/pickup, nested address, cancel, duplicate guard, persistence, keyboard '+width);
 }
 for(const mode of ['empty-address','empty-confirmation','denied-storage']){
  const p=await b.newPage({viewport:{width:320,height:568}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  if(mode==='empty-address')await p.addInitScript(()=>localStorage.setItem('jackie-emall-h5:v1:userData',JSON.stringify({isLoggedIn:false,phone:'',addresses:[]})));
  else if(mode==='denied-storage')await p.addInitScript(()=>{Storage.prototype.setItem=()=>{throw Error('denied')}});
  await enter(p);await p.getByRole('button',{name:'预览演示订单',exact:true}).click();
  if(mode==='empty-confirmation'){
   const before=await count(p);await p.getByRole('button',{name:'更改默认地址',exact:true}).click();const address=p.getByRole('dialog',{name:'收货地址',exact:true});
   while(await address.locator('.address-item').count()){const row=address.locator('.address-item').first();await row.getByRole('button',{name:'删除',exact:true}).click();await row.getByRole('button',{name:'确认删除',exact:true}).click();}
   await p.keyboard.press('Escape');assert(await p.getByRole('button',{name:'生成本地演示记录',exact:true}).isDisabled());assert.match(await p.locator('#confirmAddress').innerText(),/暂无地址/);assert.equal(await count(p),before);await p.keyboard.press('Escape');await p.getByRole('button',{name:'预览演示订单',exact:true}).click();await address.waitFor();assert.deepEqual(errors,[]);await p.close();console.log('PASS checkout empty confirmation guard');continue;
  }
  if(mode==='empty-address'){
   const address=p.getByRole('dialog',{name:'收货地址',exact:true});await address.getByRole('button',{name:'添加新地址',exact:true}).click();
   const add=p.getByRole('dialog',{name:'添加地址',exact:true});await add.getByLabel('收货人',{exact:true}).fill('演示乙');await add.getByLabel('手机号',{exact:true}).fill('13800000000');await add.getByLabel('省／直辖市',{exact:true}).selectOption('北京');await add.getByLabel('城市',{exact:true}).selectOption('北京市');await add.getByLabel('区县',{exact:true}).selectOption('海淀区');await add.getByLabel('详细地址',{exact:true}).fill('虚构路一号');await add.getByRole('button',{name:'保存到本地演示',exact:true}).click();await p.keyboard.press('Escape');await p.getByRole('button',{name:'预览演示订单',exact:true}).click();assert.match(await p.locator('#confirmAddress').innerText(),/演示乙/);
  }
  await p.getByRole('button',{name:'生成本地演示记录',exact:true}).click();const result=p.getByRole('dialog',{name:'演示记录已生成',exact:true});await result.waitFor();if(mode==='denied-storage')assert.match(await result.innerText(),/刷新后不保留/);assert.deepEqual(errors,[]);await p.close();console.log('PASS checkout '+mode);
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
