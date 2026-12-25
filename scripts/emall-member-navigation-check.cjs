const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),os=require('node:os');
(async()=>{const b=await chromium.launch({headless:true,channel:'msedge'});try{
 for(const width of [1440,390,320]){
  const p=await b.newPage({viewport:{width,height:850}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:8080/projects/prototypes/physical-mall/emall/h5-new.html',{waitUntil:'domcontentloaded'});
  await p.getByRole('button',{name:'填入演示码',exact:true}).click();await p.getByRole('button',{name:'进入用户演示',exact:true}).click();
  const back=p.getByRole('button',{name:'返回上一页',exact:true}),category=p.locator('.category-item').first();
  for(let cycle=0;cycle<3;cycle++){
   await category.focus();await p.keyboard.press('Enter');await p.locator('#productListPage.active').waitFor();
   assert.equal(await p.locator('.tab-bar').first().isVisible(),false);
   const card=p.locator('#allProductGrid .product-card').last();await card.scrollIntoViewIfNeeded();await card.focus();const listScroll=await p.evaluate(()=>scrollY);await p.keyboard.press('Space');await p.locator('#productDetailPage.active').waitFor();
   assert.equal(await p.evaluate(()=>scrollY),0);
   assert(await p.locator('#headerTitle').evaluate(e=>e===document.activeElement));
   await back.click();await p.locator('#productListPage.active').waitFor();assert(await card.evaluate(e=>e===document.activeElement));assert(Math.abs((await p.evaluate(()=>scrollY))-listScroll)<=1);
   await p.locator('[onclick="clearCategoryFilter()"]').click();await back.click();await p.locator('#homePage.active').waitFor();assert(await category.evaluate(e=>e===document.activeElement));
  }
  const profile=p.locator('.tab-item[data-page="profile"]');await profile.focus();await p.keyboard.press('Enter');assert.equal(await profile.getAttribute('aria-current'),'page');
  for(const page of ['address','voucher']){
   const entry=p.locator('#profilePage [onclick="switchPage(\''+page+'\')"]');await entry.focus();await p.keyboard.press('Enter');await p.locator('#'+page+'Page.active').waitFor();
   await back.click();await p.locator('#profilePage.active').waitFor();assert(await entry.evaluate(e=>e===document.activeElement));
  }
  await p.locator('.tab-item[data-page="orders"]').click();await p.locator('#ordersPage.active').waitFor();assert.equal(await p.locator('#headerBack').isVisible(),false);
  await p.locator('.tab-item[data-page="home"]').click();await p.emulateMedia({reducedMotion:'reduce'});assert.equal(await p.locator('#productGrid .product-card').first().evaluate(e=>getComputedStyle(e).animationName),'none');
  await p.screenshot({path:path.join(os.tmpdir(),'emall-member-home-'+width+'.png'),fullPage:true});
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);await p.close();console.log('PASS member navigation, repeated back, focus and motion '+width);
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
