const assert = require('node:assert/strict');
const path = require('node:path');
const os = require('node:os');
const {chromium} = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const base = 'http://127.0.0.1:8080/projects/prototypes/multi-tenant-mall/shopping-mall/mobile/';
const pages = ['index','orders','profile','help-center','package-detail','benefit-detail','benefit-item-detail','benefit-item-detail-3'];
(async () => {
 const browser = await chromium.launch({headless:true,channel:'msedge'});
 try {
  for (const width of [1440,390,320]) for (const javaScriptEnabled of [true,false]) {
   const context = await browser.newContext({viewport:{width,height:900},javaScriptEnabled});
   const p = await context.newPage(); const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   for (const name of pages) {
    assert.equal((await p.goto(base+name+'.html')).status(),200);
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' overflow');
    assert.equal(await p.locator('.tab-item:not(a), .back-btn:not(a)').count(),0,name+' native navigation');
    for(const link of await p.locator('a.tab-item, a.back-btn').all()) assert(await link.getAttribute('href'));
   }
   await p.goto(base+'profile.html');
   assert.equal(await p.getByRole('heading',{level:1}).count(),1);
   assert.equal(await p.locator('.menu-item:not(a)').count(),0);
   for(const [label,destination] of [['我的订购','orders'],['我的权益','benefit-detail'],['帮助中心','help-center'],['返回登录演示','login']]){
    await p.goto(base+'profile.html');
    await p.getByRole('link',{name:new RegExp(label)}).focus();
    await p.keyboard.press('Enter');
    await p.waitForURL('**/'+destination+'.html');
   }
   await p.goto(base+'help-center.html');
   assert.equal(await p.getByRole('heading',{level:1}).count(),1);
   assert.equal(await p.locator('details.faq-item').count(),3);
   for(const faq of await p.locator('details.faq-item').all()){
    assert.equal(await faq.locator('.faq-answer').isVisible(),false);
    await faq.locator('summary').focus(); await p.keyboard.press('Enter');
    assert(await faq.locator('.faq-answer').isVisible());
    await p.keyboard.press('Space');
    assert.equal(await faq.locator('.faq-answer').isVisible(),false);
    await faq.locator('summary').click();
    assert(await faq.locator('.faq-answer').isVisible());
   }
   assert.match(await p.locator('.faq-list').textContent(),/不会执行取消续费/);
   for(const href of await p.locator('.faq-answer a').evaluateAll(els=>els.map(el=>el.href))) assert.equal((await context.request.get(href)).status(),200);
   if(javaScriptEnabled){
    await p.screenshot({path:path.join(os.tmpdir(),'member-help-'+width+'.png'),fullPage:true});
    await p.emulateMedia({reducedMotion:'reduce'});
    assert.equal(await p.locator('.faq-answer').first().evaluate(el=>getComputedStyle(el).animationName),'none');
    await p.emulateMedia({reducedMotion:'no-preference'});
   }
   await p.goto(base+'index.html');
   const manage=p.getByRole('link',{name:'管理订阅'});
   await manage.focus(); await p.keyboard.press('Enter');
   await p.waitForURL('**/benefit-detail.html');
   await p.getByText('退订说明',{exact:true}).click();
   assert(await p.locator('.subscription-help').getAttribute('open')!==null);
   await p.getByRole('link',{name:'查看订单示例'}).click(); await p.waitForURL('**/orders.html');
   await p.getByRole('link',{name:'浏览黄金套餐'}).click(); await p.waitForURL('**/package-detail.html');
   await p.getByRole('link',{name:'查看开通后示例'}).click(); await p.waitForURL('**/benefit-detail.html');
   await p.getByRole('link',{name:'领取',exact:true}).click(); await p.waitForURL('**/benefit-item-detail.html?benefitId=1');
   if(javaScriptEnabled){
    await p.getByRole('button',{name:'演示领取反馈'}).click();
    assert.match(await p.locator('#claim-feedback').textContent(),/未发放优惠券/);
    assert(await p.getByRole('button',{name:'已演示领取'}).isDisabled());
   } else assert.equal(await p.getByRole('button').count(),0);
   await p.goto(base+'index.html');
   for(const summary of await p.locator('.tier-preview summary').all()) await summary.click();
   assert.equal(await p.locator('.tier-preview[open]').count(),3);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   if(javaScriptEnabled){
    await p.screenshot({path:path.join(os.tmpdir(),'member-flow-'+width+'.png'),fullPage:true});
    await p.emulateMedia({reducedMotion:'reduce'});
    assert.equal(await p.locator('.tier-preview p').first().evaluate(el=>getComputedStyle(el).animationName),'none');
   }
   assert.deepEqual(errors,[]); console.log({width,javaScriptEnabled,pages:pages.length,flow:'passed'});
   await context.close();
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
