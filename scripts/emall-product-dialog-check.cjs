const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),os=require('node:os'),path=require('node:path');
(async()=>{const b=await chromium.launch({headless:true,channel:'msedge'});try{
 for(const width of [1440,390,320]){
  const p=await b.newPage({viewport:{width,height:800}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:8080/projects/prototypes/physical-mall/emall/product-detail.html');
  for(const [label,title] of [['编辑基本信息','编辑基本信息'],['关联权益','关联权益'],['关联品牌','关联配置-云仓品牌'],['关联门店','关联配置-云仓门店'],['编辑','编辑详情']]){
   const trigger=p.getByRole('button',{name:label,exact:true});await trigger.focus();await p.keyboard.press('Enter');
   const d=p.getByRole('dialog',{name:title,exact:true});await d.waitFor({state:'visible'});
   assert(await d.evaluate(e=>e.contains(document.activeElement)));assert(await p.locator('.container').evaluate(e=>e.inert));
   const close=d.getByRole('button',{name:'关闭弹窗'});await close.press('Shift+Tab');assert(await d.evaluate(e=>e.contains(document.activeElement)));await p.keyboard.press('Tab');assert(await close.evaluate(e=>e===document.activeElement));
   const box=await d.boundingBox();assert(box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=801,title+' bounds');
   assert(await d.locator('.modal-body').evaluate(e=>e.scrollWidth<=e.clientWidth+1),title+' body overflow');
   await p.emulateMedia({reducedMotion:'reduce'});assert.equal(await d.evaluate(e=>getComputedStyle(e).animationName),'none');
   await p.screenshot({path:path.join(os.tmpdir(),'product-dialog-'+label+'-'+width+'.png')});
   await p.keyboard.press('Escape');await d.waitFor({state:'hidden'});assert(await trigger.evaluate(e=>e===document.activeElement));
   assert.equal(await p.locator('.container').evaluate(e=>e.inert),false);await p.emulateMedia({reducedMotion:'no-preference'});
  }
  for(const [id,label,column] of [['brandModal','关联品牌',1],['storeModal','关联门店',1],['benefitModal','关联权益',2]]){
   await p.getByRole('button',{name:label,exact:true}).click();const modal=p.locator('#'+id),rows=modal.locator('.modal-table tbody tr'),search=modal.locator('.modal-search');
   const total=await rows.count();const term=(await rows.first().locator('td').nth(column).textContent()).trim();
   await search.locator('input').first().fill(term);await search.locator('input').first().press('Enter');assert.equal(await modal.locator('.modal-table tbody tr:visible').count(),1);
   assert.equal(await modal.locator('.modal-pagination-controls').count(),0);assert.match(await modal.locator('.association-count').textContent(),new RegExp('显示 1 / '+total));
   const all=modal.getByRole('checkbox',{name:'全选当前筛选结果',exact:true});
   if(await all.count()){await all.check();assert(await rows.first().locator('input').isChecked());}
   await search.locator('input').first().fill('无匹配样例');await search.getByRole('button',{name:'搜索',exact:true}).click();assert(await modal.locator('.association-empty').isVisible());assert.equal(await modal.locator('.modal-table tbody tr:visible').count(),0);
   if(await all.count())assert(await all.isDisabled());
   await search.getByRole('button',{name:'重置',exact:true}).click();assert.equal(await modal.locator('.modal-table tbody tr:visible').count(),total);
   if(await all.count()){assert(await rows.first().locator('input').isChecked());assert(await all.evaluate(e=>e.indeterminate));}
   assert(await modal.locator('.modal-body').evaluate(e=>e.scrollWidth<=e.clientWidth+1));await p.keyboard.press('Escape');
  }
  for(const [id,label] of [['brandModal','关联品牌'],['storeModal','关联门店'],['benefitModal','关联权益']]){
   const opener=p.getByRole('button',{name:label,exact:true}),main=p.locator('.detail-panel').filter({has:opener});await opener.click();
   const modal=p.locator('#'+id),choices=modal.locator('.modal-table tbody input');
   const original=await choices.evaluateAll(els=>els.map(e=>e.checked));
   await choices.last().check();await modal.getByRole('button',{name:'取消',exact:true}).click();await opener.click();assert.deepEqual(await choices.evaluateAll(els=>els.map(e=>e.checked)),original);
   if(id!=='brandModal')for(const choice of await choices.all())await choice.uncheck();
   await choices.last().check();const selectedCode=(await modal.locator('.modal-table tbody tr').last().locator('td').nth(1).textContent()).trim();
   await modal.getByRole('button',{name:'应用到本页预览'}).click();await modal.waitFor({state:'hidden'});assert.match(await main.textContent(),new RegExp(selectedCode));assert.match(await main.textContent(),/未保存或发布/);assert(await opener.evaluate(e=>e===document.activeElement));
   await opener.click();assert(await choices.last().isChecked());assert.equal(await choices.evaluateAll(els=>els.filter(e=>e.checked).length),1);await p.keyboard.press('Escape');
   if(id!=='brandModal'){await main.getByRole('button',{name:new RegExp('移除.*关联 '+selectedCode)}).click();assert.match(await main.textContent(),/尚未关联/);await opener.click();assert.equal(await choices.evaluateAll(els=>els.filter(e=>e.checked).length),0);await p.keyboard.press('Escape');}
  }
  const trigger=p.getByRole('button',{name:'编辑基本信息',exact:true});await trigger.click();
  const basic=p.getByRole('dialog',{name:'编辑基本信息',exact:true}),apply=basic.getByRole('button',{name:'应用到本页预览'});
  const name=basic.getByLabel('商品名称',{exact:true}),price=basic.getByLabel('价格',{exact:true});
  await name.fill('');await apply.click();assert.equal(await name.getAttribute('aria-invalid'),'true');assert(await name.evaluate(e=>e===document.activeElement));
  await name.fill('本页预览商品');await price.fill('-1');await apply.click();assert.equal(await price.getAttribute('aria-invalid'),'true');
  await price.fill('88.80');await basic.getByLabel('支付购买',{exact:true}).uncheck();await basic.getByLabel('权益兑换',{exact:true}).uncheck();await apply.click();assert.match(await basic.locator('#basic-edit-feedback').textContent(),/购买方式/);
  await basic.getByLabel('权益兑换',{exact:true}).check();await basic.getByLabel('商品上架状态（示例）',{exact:true}).uncheck();await apply.click();await basic.waitFor({state:'hidden'});
  assert(await trigger.evaluate(e=>e===document.activeElement));
  const panel=p.locator('.detail-panel').filter({has:trigger});assert.match(await panel.textContent(),/本页预览商品/);assert.match(await panel.textContent(),/¥88.80/);assert.match(await panel.textContent(),/下架/);assert.match(await panel.textContent(),/未保存到服务器/);
  await trigger.click();assert.equal(await name.inputValue(),'本页预览商品');await name.fill('取消的修改');await basic.getByRole('button',{name:'取消',exact:true}).click();await trigger.click();assert.equal(await name.inputValue(),'本页预览商品');await name.fill('Escape 修改');await p.keyboard.press('Escape');await trigger.click();assert.equal(await name.inputValue(),'本页预览商品');await p.keyboard.press('Escape');
  const edit=p.getByRole('button',{name:'编辑',exact:true});await edit.click();
  const detail=p.getByRole('dialog',{name:'编辑详情',exact:true});const editor=detail.getByRole('textbox',{name:'商品详细描述',exact:true});
  await detail.getByLabel('商品简介',{exact:true}).fill('简介预览');
  await editor.fill('第一项');await editor.focus();await p.keyboard.press('Control+a');
  const bold=detail.getByRole('button',{name:'加粗',exact:true});await bold.focus();await p.keyboard.press('Enter');assert.equal(await bold.getAttribute('aria-pressed'),'true');
  const list=detail.getByRole('button',{name:'有序列表',exact:true});await list.focus();await p.keyboard.press('Enter');assert.equal(await list.getAttribute('aria-pressed'),'true');
  await detail.getByRole('button',{name:'应用到本页预览'}).click();await detail.waitFor({state:'hidden'});assert(await edit.evaluate(e=>e===document.activeElement));
  const preview=p.locator('#product-description-preview');assert.equal(await preview.locator('ol').count(),1);assert.match(await preview.textContent(),/第一项/);assert.equal(await preview.locator('b,strong').count(),1,await preview.innerHTML());
  await edit.click();assert.equal(await detail.getByLabel('商品简介',{exact:true}).inputValue(),'简介预览');await editor.fill('不应应用');await p.keyboard.press('Escape');assert.doesNotMatch(await preview.textContent(),/不应应用/);
  await edit.click();assert.match(await editor.textContent(),/第一项/);await editor.evaluate(e=>{e.innerHTML='<p onclick="alert(1)" style="position:fixed;text-align:center"><b>保留格式</b><a href="javascript:alert(1)">移除链接</a></p>';});
  await detail.getByRole('button',{name:'应用到本页预览'}).click();assert.equal(await preview.locator('[onclick],a,[style*="fixed"]').count(),0);assert.equal(await preview.locator('b').count(),1);assert.equal(await preview.locator('p').evaluate(e=>e.style.textAlign),'center');
  await p.reload();assert.match(await panel.textContent(),/蓝牙耳机 Pro Max/);assert.doesNotMatch(await panel.textContent(),/本页预览商品/);assert.doesNotMatch(await preview.textContent(),/保留格式/);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);await p.close();console.log('PASS five product dialogs and local basic-edit transaction '+width);
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
