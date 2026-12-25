const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),os=require('node:os');
const url='http://127.0.0.1:8080/projects/prototypes/physical-mall/emall/h5-new.html';
(async()=>{const b=await chromium.launch({headless:true,channel:'msedge'});try{
 for(const width of [1440,390,320]){
  const p=await b.newPage({viewport:{width,height:740}}),errors=[],dialogs=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('dialog',async d=>{dialogs.push(d.message());await d.dismiss()});
  await p.goto(url,{waitUntil:'domcontentloaded'});
  await p.getByRole('button',{name:'填入演示码',exact:true}).click();await p.getByRole('button',{name:'进入用户演示',exact:true}).click();
  const navigate=async()=>{await p.locator('.tab-item[data-page="profile"]').click();await p.locator('#profilePage [onclick="switchPage(\'address\')"]').click()};
  await navigate();const list=p.locator('#addressList');assert.equal(await list.locator('.address-item').count(),2);
  assert.equal(await p.locator('[id="addressList"]').count(),1);
  const edit=p.getByRole('button',{name:'编辑地址：张三',exact:true});await edit.focus();await p.keyboard.press('Enter');
  const editor=p.getByRole('dialog',{name:'编辑地址',exact:true});await editor.waitFor();
  assert.equal(await editor.getByLabel('城市',{exact:true}).inputValue(),'北京市');assert.equal(await editor.getByLabel('区县',{exact:true}).inputValue(),'海淀区');
  assert(await p.locator('#mainApp').evaluate(el=>el.inert));
  await editor.getByLabel('收货人',{exact:true}).fill('取消的内容');await p.keyboard.press('Escape');
  assert(await edit.evaluate(el=>el===document.activeElement));await edit.click();assert.equal(await editor.getByLabel('收货人',{exact:true}).inputValue(),'张三');
  await editor.getByLabel('收货人',{exact:true}).fill('演示甲');await editor.getByRole('button',{name:'保存到本地演示'}).click();
  assert.equal(await list.getByText('演示甲 · 13812348888',{exact:true}).count(),1);
  assert(await p.getByRole('button',{name:'编辑地址：演示甲'}).evaluate(el=>el===document.activeElement));
  await p.locator('#addressPage .btn-add-address').click();const add=p.getByRole('dialog',{name:'添加地址',exact:true});
  const save=add.getByRole('button',{name:'保存到本地演示'});await save.click();assert(await add.getByLabel('收货人',{exact:true}).evaluate(el=>el===document.activeElement));
  await add.getByLabel('收货人',{exact:true}).fill('<img src=x onerror=alert(1)>');await add.getByLabel('手机号',{exact:true}).fill('123');await save.click();assert.match(await add.locator('[role=status]').innerText(),/11 位/);
  await add.getByLabel('手机号',{exact:true}).fill('13800000000');await add.getByLabel('省／直辖市',{exact:true}).selectOption('广东');await add.getByLabel('城市',{exact:true}).selectOption('深圳市');await add.getByLabel('区县',{exact:true}).selectOption('南山区');
  await save.click();assert(await add.getByLabel('详细地址',{exact:true}).evaluate(el=>el===document.activeElement));
  await add.getByLabel('详细地址',{exact:true}).fill('虚构路 1 号，仅用于演示');await add.getByLabel('设为默认地址').check();
  await p.emulateMedia({reducedMotion:'reduce'});assert.equal(await add.locator('.modal-content').evaluate(el=>getComputedStyle(el).animationName),'none');
  await p.screenshot({path:path.join(os.tmpdir(),'emall-member-address-'+width+'.png')});
  const bounds=await add.locator('.modal-content').boundingBox();assert(bounds.x>=0&&bounds.y>=0&&bounds.x+bounds.width<=width+1&&bounds.y+bounds.height<=741);
  const close=add.getByRole('button',{name:'关闭添加地址'});await close.focus();await p.keyboard.press('Shift+Tab');assert(await save.evaluate(el=>el===document.activeElement));await p.keyboard.press('Tab');assert(await close.evaluate(el=>el===document.activeElement));
  await save.click();assert.equal(await list.locator('.address-item').count(),3);assert.equal(await list.locator('img').count(),0);assert.equal(await list.locator('.address-tag').count(),1);
  const last=list.locator('.address-item').last();assert.equal(await last.locator('.address-tag').count(),1);
  await last.getByRole('button',{name:'删除',exact:true}).click();await last.getByRole('button',{name:'取消',exact:true}).click();assert.equal(await list.locator('.address-item').count(),3);
  await list.locator('.address-item').first().getByRole('button',{name:'设为默认',exact:true}).click();assert.equal(await list.locator('.address-item').first().locator('.address-tag').count(),1);
  await p.reload();await navigate();assert.equal(await list.locator('.address-item').count(),3);
  while(await list.locator('.address-item').count()){
   const row=list.locator('.address-item').first();await row.getByRole('button',{name:'删除',exact:true}).click();await row.getByRole('button',{name:'确认删除',exact:true}).click();
   if(await list.locator('.address-item').count())assert.equal(await list.locator('.address-tag').count(),1);
  }
  await p.reload();await navigate();assert.equal(await list.locator('.address-item').count(),0);assert.match(await list.innerText(),/暂无收货地址/);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);assert.deepEqual(dialogs,[]);await p.close();console.log('PASS member address edits, validation, cancellation, persistence, focus and empty state '+width);
 }
 // A denied browser cache must not be reported as a persisted save.
 const p=await b.newPage();await p.addInitScript(()=>{Storage.prototype.setItem=()=>{throw new Error('denied')}});await p.goto(url);
 await p.getByRole('button',{name:'填入演示码',exact:true}).click();await p.getByRole('button',{name:'进入用户演示',exact:true}).click();
 await p.locator('.tab-item[data-page="profile"]').click();await p.locator('#profilePage [onclick="switchPage(\'address\')"]').click();
 await p.getByRole('button',{name:'编辑地址：张三'}).click();await p.getByRole('dialog',{name:'编辑地址',exact:true}).getByRole('button',{name:'保存到本地演示'}).click();assert.match(await p.locator('#addressList [role=status]').innerText(),/缓存不可用/);await p.close();console.log('PASS member address denied storage feedback');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
