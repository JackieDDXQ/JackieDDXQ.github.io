const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),os=require('node:os');
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a8WQAAAAASUVORK5CYII=','base64');
const sample={name:'local.png',mimeType:'image/png',buffer:png};
(async()=>{const b=await chromium.launch({headless:true,channel:'msedge'});try{
 for(const width of [1440,390,320]){
  const p=await b.newPage({viewport:{width,height:800}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:8080/projects/prototypes/physical-mall/emall/product-detail.html');
  for(const [kind,id,limit] of [['轮播图','detailCarouselContainer',9],['详情图','detailImageContainer',20]]){
   const trigger=p.getByRole('button',{name:'添加'+kind,exact:true}),images=p.locator('#'+id+' .image');
   await trigger.press('Enter');const d=p.getByRole('dialog',{name:'添加'+kind+'预览',exact:true}),apply=d.getByRole('button',{name:'添加到本页预览'}),file=d.locator('input[type=file]');
   assert(await apply.isDisabled());await file.setInputFiles(sample);await p.waitForFunction(()=>!document.querySelector('#imageUploadModal .btn-success').disabled);
   await p.keyboard.press('Escape');await d.waitFor({state:'hidden'});assert.equal(await images.count(),2);assert(await trigger.evaluate(e=>e===document.activeElement));
   await trigger.click();assert(await apply.isDisabled());assert.equal(await file.inputValue(),'');
   await file.setInputFiles({name:'bad.png',mimeType:'image/png',buffer:Buffer.from('corrupt')});await p.waitForFunction(()=>document.querySelector('#imageUploadModal').textContent.includes('无法读取'));assert(await apply.isDisabled());
   await file.setInputFiles({name:'large.png',mimeType:'image/png',buffer:Buffer.alloc(5*1024*1024+1)});assert(await apply.isDisabled());
   await file.setInputFiles(sample);await p.waitForFunction(()=>!document.querySelector('#imageUploadModal .btn-success').disabled);
   await p.emulateMedia({reducedMotion:'reduce'});assert.equal(await d.evaluate(e=>getComputedStyle(e).animationName),'none');
   const box=await d.boundingBox();assert(box.x>=0&&box.x+box.width<=width+1&&box.height<=800);await p.screenshot({path:path.join(os.tmpdir(),'product-image-'+kind+'-'+width+'.png')});
   await apply.click();await d.waitFor({state:'hidden'});assert.equal(await images.count(),3);assert(await trigger.evaluate(e=>e===document.activeElement));
   if(kind==='轮播图'){
    await p.getByRole('button',{name:'设为封面 轮播图第 3 张',exact:true}).click();assert.equal(await images.first().locator('img').getAttribute('alt'),'local.png');assert.equal(await p.locator('#'+id+' .primary-badge').count(),1);
    await p.getByRole('button',{name:'删除 轮播图第 2 张',exact:true}).click();assert.equal(await images.first().locator('img').getAttribute('alt'),'local.png');
   }
   if(width===320){
    while(await images.count()<limit){await trigger.click();await file.setInputFiles(sample);await p.waitForFunction(()=>!document.querySelector('#imageUploadModal .btn-success').disabled);await apply.click();}
    await trigger.click();await file.setInputFiles(sample);await p.waitForFunction(()=>!document.querySelector('#imageUploadModal .btn-success').disabled);await apply.click();assert.match(await d.textContent(),new RegExp('最多 '+limit+' 张'));assert.equal(await images.count(),limit);await p.keyboard.press('Escape');
   }
   while(await images.count()>(kind==='轮播图'?1:0)){await images.last().getByRole('button',{name:/删除/}).click();}
   if(kind==='轮播图'){await images.first().getByRole('button',{name:/删除/}).click();assert.equal(await images.count(),1);}
   await p.emulateMedia({reducedMotion:'no-preference'});
  }
  await p.evaluate(()=>{const decode=HTMLImageElement.prototype.decode;HTMLImageElement.prototype.decode=async function(){await decode.call(this);await new Promise(resolve=>window.releaseImageDecode=resolve);};});
  const reopen=p.getByRole('button',{name:'添加详情图',exact:true});await reopen.click();const upload=p.getByRole('dialog',{name:'添加详情图预览',exact:true});
  await upload.locator('input[type=file]').setInputFiles(sample);await p.waitForFunction(()=>typeof window.releaseImageDecode==='function');await p.keyboard.press('Escape');await reopen.click();
  await p.evaluate(async()=>{window.releaseImageDecode();await Promise.resolve();await Promise.resolve();});
  assert(await upload.getByRole('button',{name:'添加到本页预览'}).isDisabled());assert.equal(await upload.locator('#previewImage').getAttribute('src'),null);await p.keyboard.press('Escape');
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);await p.close();console.log('PASS cancel/apply/cover/remove and pending-decode cancellation '+width);
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
