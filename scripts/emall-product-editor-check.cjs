const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),os=require('node:os'),path=require('node:path');
const url='http://127.0.0.1:8080/projects/prototypes/physical-mall/emall/create-product.html';
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a8WQAAAAASUVORK5CYII=','base64');
(async()=>{const b=await chromium.launch({headless:true,channel:'msedge'});try{
 for(const width of [1440,390,320]){
  const p=await b.newPage({viewport:{width,height:800}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(url);
  const check=p.getByRole('button',{name:'检查商品配置'});await check.click();assert(await p.getByLabel('商品名称',{exact:true}).evaluate(e=>e===document.activeElement));
  await p.getByLabel('商品名称',{exact:true}).fill('测试商品');await p.getByLabel('价格',{exact:true}).fill('-2');await check.click();assert.match(await p.locator('#product-feedback').textContent(),/非负数/);
  await p.getByLabel('价格',{exact:true}).fill('19.90');await check.click();assert.match(await p.locator('#product-feedback').textContent(),/购买方式/);
  await p.getByLabel('支付购买',{exact:true}).check();await check.click();assert.match(await p.locator('#product-feedback').textContent(),/收货方式/);
  await p.getByLabel('快递寄送',{exact:true}).check();await check.click();assert.match(await p.locator('#product-feedback').textContent(),/未保存或发布/);
  const picker=p.waitForEvent('filechooser');await p.getByRole('button',{name:'添加轮播图',exact:true}).press('Enter');await picker;
  const file=p.locator('#carouselContainer + input');
  await file.setInputFiles({name:'preview.png',mimeType:'image/png',buffer:png});await p.waitForFunction(()=>document.querySelectorAll('#carouselContainer .image').length===3);
  await p.getByRole('button',{name:'将轮播图第 3 张向前移动',exact:true}).click();await p.getByRole('button',{name:'将轮播图第 2 张向前移动',exact:true}).click();assert.equal(await p.locator('#carouselContainer .image').first().locator('img').getAttribute('alt'),'preview.png');
  assert.equal(await p.locator('#carouselContainer .primary-badge').count(),1);
  await file.setInputFiles({name:'wrong.txt',mimeType:'text/plain',buffer:Buffer.from('x')});await p.waitForFunction(()=>document.querySelector('#carouselContainer').parentElement.textContent.includes('仅支持'));
  assert.equal(await p.locator('#carouselContainer .image').count(),3);
  await p.getByRole('button',{name:'移除轮播图第 3 张',exact:true}).click();await p.getByRole('button',{name:'移除轮播图第 2 张',exact:true}).click();await p.getByRole('button',{name:'移除轮播图第 1 张',exact:true}).click();assert.equal(await p.locator('#carouselContainer .image').count(),1);
  await file.setInputFiles({name:'huge.png',mimeType:'image/png',buffer:Buffer.alloc(5*1024*1024+1)});
  await p.waitForFunction(()=>document.querySelector('#carouselContainer').parentElement.textContent.includes('huge.png：仅支持'));
  assert.equal(await p.locator('#carouselContainer .image').count(),1);
  await file.setInputFiles({name:'corrupt.png',mimeType:'image/png',buffer:Buffer.from('not an image')});
  await p.waitForFunction(()=>document.querySelector('#carouselContainer').parentElement.textContent.includes('无法读取图片'));
  assert.equal(await p.locator('#carouselContainer .image').count(),1);
  for(const [id,limit] of [['carouselContainer',9],['detailContainer',20]]){
   if(id==='detailContainer'){
    await p.locator('#detailContainer + input').setInputFiles({name:'exact-5mb.png',mimeType:'image/png',buffer:Buffer.concat([png,Buffer.alloc(5*1024*1024-png.length)])});
    await p.waitForFunction(()=>document.querySelectorAll('#detailContainer .image').length===3);
   }
   await p.locator('#'+id+' + input').setInputFiles(Array.from({length:limit+1},(_,i)=>({name:'limit-'+i+'.png',mimeType:'image/png',buffer:png})));
   await p.waitForFunction(({id,limit})=>document.getElementById(id).parentElement.textContent.includes('已达'+limit+'张上限'),{id,limit});
   assert.equal(await p.locator('#'+id+' .image').count(),limit);
  }
  const editor=p.getByRole('textbox',{name:'商品描述',exact:true});
  for(const [label,command] of [['加粗','bold'],['斜体','italic'],['下划线','underline'],['有序列表','insertOrderedList'],['无序列表','insertUnorderedList'],['左对齐','justifyLeft'],['居中对齐','justifyCenter'],['右对齐','justifyRight']]){
   await editor.fill('格式测试文本');await editor.focus();await p.keyboard.press('Control+a');
   const button=p.getByRole('button',{name:label,exact:true});await button.focus();await p.keyboard.press('Enter');
   assert.equal(await button.getAttribute('aria-pressed'),'true',label+' pressed');
   assert(await editor.evaluate(e=>e===document.activeElement),label+' focus');
   assert(await p.evaluate(cmd=>document.queryCommandState(cmd),command),label+' applied');
   if(command==='insertOrderedList')assert.equal(await editor.locator('ol').count(),1);
   if(command==='insertUnorderedList')assert.equal(await editor.locator('ul').count(),1);
  }
  await check.click();await p.screenshot({path:path.join(os.tmpdir(),'emall-product-editor-'+width+'.png'),fullPage:true});
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.equal(await p.locator('img').evaluateAll(els=>els.filter(e=>!e.complete||!e.naturalWidth).length),0);assert.deepEqual(errors,[]);await p.close();
  const n=await b.newPage({javaScriptEnabled:false,viewport:{width,height:800}});await n.goto(url);assert.equal(await n.getByRole('button',{name:'检查商品配置'}).count(),0);await n.getByRole('link',{name:'返回商品列表',exact:true}).click();await n.waitForURL('**/emall/index.html');await n.close();console.log('PASS product configuration, images and native return '+width);
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
