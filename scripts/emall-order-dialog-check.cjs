const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),os=require('node:os');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 try{
  for(const width of [1440,390,320]){
   const p=await browser.newPage({viewport:{width,height:740}}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto('http://127.0.0.1:8080/projects/prototypes/physical-mall/emall/order-manage.html');
   const batch=p.locator('#batch-ship-btn');assert(await batch.isDisabled());
   for(const id of ['header-checkbox','select-all']){
    await p.locator('#'+id).check();assert.equal(await p.locator('.order-checkbox:checked').count(),6);
    assert(await p.locator('#header-checkbox').isChecked());assert(await p.locator('#select-all').isChecked());
    await p.locator('.order-checkbox').first().uncheck();
    for(const control of await p.locator('#header-checkbox,#select-all').all()) assert(await control.evaluate(e=>e.indeterminate));
    await p.locator('#'+id).check();await p.locator('#'+id).uncheck();assert(await batch.isDisabled());
   }
   const check=async(opener,name,id)=>{
    await opener.focus();await p.keyboard.press('Enter');
    const d=p.getByRole('dialog',{name,exact:true});await d.waitFor({state:'visible'});
    assert(await d.evaluate(e=>e.contains(document.activeElement)));assert(await p.locator('.container').evaluate(e=>e.inert));
    const close=d.getByRole('button',{name:'关闭弹窗'});await close.press('Shift+Tab');
    assert(await d.evaluate(e=>e.contains(document.activeElement)));await p.keyboard.press('Tab');assert(await close.evaluate(e=>e===document.activeElement));
    const box=await d.boundingBox();assert(box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=741,name+' containment');
    assert(await d.evaluate(e=>e.scrollWidth<=e.clientWidth+1),name+' overflow');
    if(id==='detail-modal'){
     assert.match(await d.textContent(),/订单编号/);
     const body=d.locator('.modal-body');await body.evaluate(e=>e.scrollTop=e.scrollHeight);
     assert(await d.getByRole('button',{name:'关闭',exact:true}).isVisible());
     await d.evaluate(async e=>{await Promise.all(e.getAnimations().map(a=>a.finished.catch(()=>{})))});
     await p.screenshot({path:path.join(os.tmpdir(),'emall-order-detail-'+width+'.png')});
    }
    if(id==='batch-ship-modal'){
     const chooser=p.waitForEvent('filechooser');await d.getByRole('button',{name:'选择导入文件'}).press('Enter');await chooser;
    }
    await p.emulateMedia({reducedMotion:'reduce'});assert.equal(await d.evaluate(e=>getComputedStyle(e).animationName),'none');
    await p.keyboard.press('Escape');await d.waitFor({state:'hidden'});
    assert(await opener.evaluate(e=>e===document.activeElement));assert.equal(await p.locator('.container').evaluate(e=>e.inert),false);
    await p.emulateMedia({reducedMotion:'no-preference'});
   };
   for(const button of await p.locator('button.btn-detail').all()) await check(button,'订单详情','detail-modal');
   await check(p.locator('button.btn-verify'),'确认核销','verify-modal');
   await check(p.locator('button.btn-ship'),'确认发货','ship-modal');
   await p.locator('.order-checkbox').first().check();
   await check(batch,'批量发货','batch-ship-modal');
   assert.equal(await batch.isDisabled(),false);assert.equal(await p.locator('.order-checkbox:checked').count(),1);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);
   console.log('PASS order selection and nine dialog entries at '+width);await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
