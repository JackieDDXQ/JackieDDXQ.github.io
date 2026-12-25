const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),os=require('node:os');
const url='http://127.0.0.1:8080/projects/prototypes/physical-mall/emall/h5-new.html';
(async()=>{const b=await chromium.launch({headless:true,channel:'msedge'});try{
 for(const width of [1440,390,320]){
  const p=await b.newPage({viewport:{width,height:800}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(url,{waitUntil:'domcontentloaded'});
  await p.getByRole('button',{name:'填入演示码',exact:true}).click();await p.getByRole('button',{name:'进入用户演示',exact:true}).click();
  const home=p.getByRole('searchbox',{name:'搜索样例商品',exact:true}),search=p.getByRole('searchbox',{name:'筛选样例商品',exact:true}),cards=p.locator('#allProductGrid .product-card'),back=p.getByRole('button',{name:'返回上一页',exact:true});
  assert.equal(await p.locator('#productGrid button.product-card').count(),6);assert(!/5折|限时活动/.test(await p.locator('.banner').innerText()));
  await home.fill('  PRO   MAX  ');await home.press('Enter');await p.locator('#productListPage.active').waitFor();assert.equal(await cards.count(),1);assert.match(await cards.innerText(),/蓝牙耳机/);assert.equal(await p.locator('#headerTitle').innerText(),'搜索结果');
  const first=cards.first();await first.focus();const listScroll=await p.evaluate(()=>scrollY);await p.keyboard.press('Space');await p.locator('#productDetailPage.active').waitFor();assert.equal(await p.locator('#detailName').innerText(),'蓝牙耳机 Pro Max');await back.click();assert.equal(await search.inputValue(),'PRO   MAX');assert(await first.evaluate(el=>el===document.activeElement));assert(Math.abs((await p.evaluate(()=>scrollY))-listScroll)<=1);
  await back.click();await p.locator('#homePage.active').waitFor();assert(await home.evaluate(el=>el===document.activeElement));assert.equal(await home.inputValue(),'  PRO   MAX  ');
  await p.locator('.category-item').filter({hasText:'数码电子'}).click();assert.equal(await cards.count(),3);assert.equal(await search.inputValue(),'');
  await search.fill('包');assert.equal(await cards.count(),0);assert.match(await p.locator('#catalogResults').innerText(),/分类：数码电子/);assert(await p.getByRole('button',{name:'重置全部条件',exact:true}).isVisible());
  await p.getByRole('button',{name:'清除筛选',exact:true}).click();assert.equal(await cards.count(),1);assert.equal(await search.inputValue(),'包');assert(await search.evaluate(el=>el===document.activeElement));assert.match(await cards.innerText(),/笔记本电脑包/);
  await search.fill('<img src=x onerror=alert(1)>');assert.equal(await cards.count(),0);assert.match(await p.locator('#catalogResults').innerText(),/<img src=x/);assert.equal(await p.locator('#catalogResults img').count(),0);await p.getByRole('button',{name:'重置全部条件',exact:true}).click();assert.equal(await cards.count(),6);assert.equal(await search.inputValue(),'');
  await search.fill('家居生活');assert.equal(await cards.count(),1);await p.getByRole('button',{name:'清空搜索',exact:true}).click();assert.equal(await cards.count(),6);assert(await search.evaluate(el=>el===document.activeElement));
  await search.evaluate(el=>{el.value='蓝牙';el.dispatchEvent(new InputEvent('input',{bubbles:true,isComposing:true}));});assert.equal(await cards.count(),6);await search.dispatchEvent('compositionend');assert.equal(await cards.count(),1);
  await search.fill('20000mAh');assert.equal(await cards.count(),1);assert.match(await cards.innerText(),/充电宝/);await search.fill('不存在的样例商品');await p.screenshot({path:path.join(os.tmpdir(),'emall-catalog-empty-'+width+'.png'),fullPage:true,animations:'disabled'});
  await p.getByRole('button',{name:'重置全部条件',exact:true}).click();await p.emulateMedia({reducedMotion:'reduce'});assert.equal(await cards.first().evaluate(el=>getComputedStyle(el).animationName),'none');await p.screenshot({path:path.join(os.tmpdir(),'emall-catalog-results-'+width+'.png'),fullPage:true});
  await back.click();await p.locator('#homePage.active').waitFor();const more=p.getByRole('button',{name:'查看更多',exact:true});await more.focus();await p.keyboard.press('Enter');assert.equal(await cards.count(),6);await back.click();assert(await more.evaluate(el=>el===document.activeElement));
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);await p.close();console.log('PASS member search, category intersection, empty/reset, composition and returns '+width);
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
