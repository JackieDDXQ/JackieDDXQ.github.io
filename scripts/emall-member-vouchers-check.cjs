const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),os=require('node:os');
const url='http://127.0.0.1:8080/projects/prototypes/physical-mall/emall/h5-new.html';
async function enter(p){await p.goto(url,{waitUntil:'domcontentloaded'});await p.getByRole('button',{name:'填入演示码',exact:true}).click();await p.getByRole('button',{name:'进入用户演示',exact:true}).click();await p.locator('#mainApp.active').waitFor();await p.locator('.tab-item[data-page="profile"]').click();await p.locator('#profilePage [onclick="switchPage(\'voucher\')"]').click();}
(async()=>{const b=await chromium.launch({headless:true,channel:'msedge'});try{
 for(const width of [1440,390,320]){
  const p=await b.newPage({viewport:{width,height:740},timezoneId:'Asia/Shanghai'}),errors=[],alerts=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',async d=>{alerts.push(d.message());await d.dismiss()});
  await p.clock.install({time:new Date('2026-09-22T12:00:00+08:00')});await enter(p);
  const cards=p.locator('#voucherCards .voucher-card'),filters=p.getByRole('group',{name:'券样例状态'}),back=p.getByRole('button',{name:'返回上一页',exact:true});
  assert.equal(await cards.count(),4);assert.equal(await p.locator('#voucherCards .expired').count(),3);assert.equal(await p.locator('#voucherCards .used').count(),1);assert.equal(await p.getByRole('button',{name:'去使用',exact:true}).count(),0);
  await filters.getByRole('button',{name:'可用样例',exact:true}).click();assert.equal(await cards.count(),0);assert.match(await p.locator('#voucherResults').innerText(),/0 \/ 4/);
  await filters.getByRole('button',{name:'已使用',exact:true}).click();assert.equal(await cards.count(),1);await filters.getByRole('button',{name:'全部',exact:true}).click();
  const before=await p.evaluate(()=>JSON.stringify({orders,userData}));
  for(const [id,name] of [['V001','蓝牙耳机 Pro Max'],['V002','运动T恤 男款'],['V003','智能手表 Ultra'],['V004','坚果礼盒装']]){
   const source=p.locator('#voucherCards article[data-voucher-id="'+id+'"]').getByRole('button',{name:'查看适用商品',exact:true});await source.focus();const scroll=await p.evaluate(()=>scrollY);await p.keyboard.press('Enter');await p.locator('#productDetailPage.active').waitFor();assert.equal(await p.locator('#detailName').innerText(),name);assert.match(await p.locator('#checkoutFeedback').innerText(),/未使用或扣减/);assert.equal(await p.locator('#purchasePay').getAttribute('aria-pressed'),'true');
   await back.click();await p.locator('#voucherPage.active').waitFor();assert(await source.evaluate(el=>el===document.activeElement));assert(Math.abs((await p.evaluate(()=>scrollY))-scroll)<=1);
  }
  assert.equal(await p.evaluate(()=>JSON.stringify({orders,userData})),before);await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:path.join(os.tmpdir(),'emall-vouchers-'+width+'.png'),fullPage:true,animations:'disabled'});
  await back.click();await p.locator('#profilePage.active').waitFor();const helpSource=p.locator('#profilePage [onclick="showDeliveryInfo()"]');await helpSource.focus();await p.keyboard.press('Space');
  const help=p.getByRole('dialog',{name:'配送与演示说明',exact:true});await help.waitFor();assert(await p.locator('#mainApp').evaluate(el=>el.inert));const close=help.getByRole('button',{name:'关闭配送与演示说明',exact:true}),link=help.getByRole('link',{name:'返回实物商城案例',exact:true});
  await close.focus();await p.keyboard.press('Shift+Tab');assert(await link.evaluate(el=>el===document.activeElement));await p.keyboard.press('Tab');assert(await close.evaluate(el=>el===document.activeElement));
  const summaries=help.locator('summary');for(let i=0;i<4;i++){const summary=summaries.nth(i);await summary.focus();const old=await summary.evaluate(el=>el.parentElement.open);await p.keyboard.press('Enter');assert.equal(await summary.evaluate(el=>el.parentElement.open),!old);if(old)await p.keyboard.press('Enter');}
  assert.match(await help.innerText(),/不能据此承诺/);assert.equal(await help.locator('a[href^="tel:"]').count(),0);assert(!/400-808|1-3个工作日|7天内/.test(await help.innerText()));assert((await link.getAttribute('href')).endsWith('physical-mall.html'));
  await p.emulateMedia({reducedMotion:'reduce'});assert.equal(await help.locator('.modal-content').evaluate(el=>getComputedStyle(el).animationName),'none');await close.focus();await p.screenshot({path:path.join(os.tmpdir(),'emall-delivery-help-'+width+'.png')});const box=await help.locator('.modal-content').boundingBox();assert(box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=741);assert(await help.locator('.modal-body').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await p.keyboard.press('Escape');assert(await helpSource.evaluate(el=>el===document.activeElement));assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);assert.deepEqual(alerts,[]);await p.close();console.log('PASS voucher views and help keyboard/focus/content '+width);
 }
 // Expiration includes the full stated local date, with no fabricated future dates.
 const p=await b.newPage({viewport:{width:320,height:568},timezoneId:'Asia/Shanghai'});await p.clock.install({time:new Date('2025-12-31T23:59:00+08:00')});await enter(p);
 const sample=p.locator('#voucherCards article[data-voucher-id="V001"]');assert.equal(await sample.locator('.available').count(),1);
 await sample.getByRole('button',{name:'查看适用商品',exact:true}).click();await p.clock.setFixedTime(new Date('2026-01-01T00:00:00+08:00'));await p.getByRole('button',{name:'返回上一页',exact:true}).click();assert.equal(await sample.locator('.expired').count(),1);assert(await sample.getByRole('button',{name:'查看适用商品',exact:true}).evaluate(el=>el===document.activeElement));assert.match(await p.locator('#voucherListPage .member-demo-note').first().innerText(),/2026-01-01/);await p.close();console.log('PASS voucher end-date boundary and rebuilt focus');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
