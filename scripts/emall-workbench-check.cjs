const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),os=require('node:os');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 try {
  for(const width of [1440,390,320]){
   const page=await browser.newPage({viewport:{width,height:740}}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   for(const [name,label,id] of [['brand','品牌','brandModal'],['store','门店','storeModal'],['staff','店员','staffModal']]){
    await page.goto('http://127.0.0.1:8080/projects/prototypes/physical-mall/emall/'+name+'-manage.html');
    const opener=page.getByRole('button',{name:'新建'+label,exact:true});
    await opener.focus(); await opener.press('Enter');
    const dialog=page.getByRole('dialog',{name:'新建'+label,exact:true});
    await dialog.waitFor({state:'visible'});
    assert.ok(await dialog.evaluate(e=>e.contains(document.activeElement)));
    assert.ok(await page.locator('.container').evaluate(e=>e.inert));
    const close=dialog.getByRole('button',{name:'关闭弹窗'});
    await close.press('Shift+Tab');
    assert.equal(await page.evaluate(()=>document.activeElement.textContent.trim()),'保存');
    await page.keyboard.press('Tab');
    assert.ok(await close.evaluate(e=>e===document.activeElement));
    const box=await dialog.boundingBox();assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=741);
    assert.ok(await dialog.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    assert.equal(await dialog.evaluate(e=>getComputedStyle(e).animationName),'emall-dialog-in');
    await page.emulateMedia({reducedMotion:'reduce'});
    assert.equal(await dialog.evaluate(e=>getComputedStyle(e).animationName),'none');
    const imagePicker=dialog.getByRole('button',{name:'选择品牌 Logo 图片'});
    if(await imagePicker.count()){
     const picker=page.waitForEvent('filechooser');await imagePicker.press('Enter');await picker;
    }
    await page.screenshot({path:path.join(os.tmpdir(),'emall-'+name+'-dialog-'+width+'.png'),fullPage:true});
    await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
    assert.ok(await opener.evaluate(e=>e===document.activeElement));
    assert.equal(await page.locator('.container').evaluate(e=>e.inert),false);
    const edit=page.locator('td.btn-group .btn-edit').first();
    if(await edit.count()){
     assert.equal(await edit.evaluate(e=>getComputedStyle(e).whiteSpace),'nowrap');
     await edit.click();await page.getByRole('dialog',{name:'编辑'+label,exact:true}).waitFor({state:'visible'});
     await page.getByRole('dialog').filter({visible:true}).getByRole('button',{name:'取消',exact:true}).click();
     assert.ok(await edit.evaluate(e=>e===document.activeElement));
    }
    const importButton=page.getByRole('button',{name:'批量导入',exact:true});
    if(await page.locator('#importModal').count()){
     await importButton.click();const importDialog=page.getByRole('dialog',{name:'批量导入'+label,exact:true});
     await importDialog.waitFor({state:'visible'});await page.keyboard.press('Escape');
     assert.ok(await importButton.evaluate(e=>e===document.activeElement));
    }
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await page.emulateMedia({reducedMotion:'no-preference'});
   }
   assert.deepEqual(errors,[]);console.log('PASS brand/store/staff dialogs, actions and motion at '+width);await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
