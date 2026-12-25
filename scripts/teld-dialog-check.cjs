const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),os=require('node:os');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 try{
  for(const width of [1440,390,320]){
   const page=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:8080/projects/prototypes/chuxing-equity/teld/station-management.html');
   const triggers=page.getByRole('button',{name:'设备状态',exact:true});assert.equal(await triggers.count(),5);
   for(let i=0;i<await triggers.count();i++){
    const trigger=triggers.nth(i);await trigger.press('Enter');
    const dialog=page.getByRole('dialog',{name:'充电桩详情 · 示例'});await dialog.waitFor({state:'visible'});
    assert.ok(await dialog.evaluate(e=>e.contains(document.activeElement)));
    assert.ok(await page.getByText('以下为统一的设备状态示例',{exact:false}).isVisible());
    const box=await dialog.boundingBox();assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=851);
    const contentBox=await dialog.locator('.modal-content').boundingBox();assert.ok(box.height<=contentBox.height+3,'dialog should fit its content');
    const region=dialog.getByRole('region');await region.focus();
    assert.ok(await region.evaluate(e=>e.scrollWidth>e.clientWidth));
    await region.press('ArrowRight');await page.waitForFunction(()=>document.querySelector('#equipmentStatusModal .table-container').scrollLeft>0);
    await page.keyboard.press('Tab');assert.equal(await page.locator('.container').evaluate(e=>e.contains(document.activeElement)),false);
    await dialog.getByRole('button',{name:'关闭设备状态'}).focus();
    if(i===0)await page.screenshot({path:path.join(os.tmpdir(),'teld-equipment-dialog-'+width+'.png')});
    await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
    assert.ok(await trigger.evaluate(e=>e===document.activeElement));
   }
   await triggers.first().press('Enter');await page.getByRole('button',{name:'关闭设备状态'}).click();
   assert.ok(await triggers.first().evaluate(e=>e===document.activeElement));
   assert.deepEqual(errors,[]);await page.close();console.log('PASS five device triggers, dialog keyboard/scroll/focus '+width);
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
