const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),os=require('node:os');
const url='http://127.0.0.1:8080/projects/prototypes/physical-mall/emall/h5-new.html';
(async()=>{const b=await chromium.launch({headless:true,channel:'msedge'});try{
 for(const width of [1440,390,320])for(const mode of ['normal','malformed','denied']){
  const p=await b.newPage({viewport:{width,height:850}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',async d=>{errors.push('Unexpected alert: '+d.message());await d.dismiss();});
  await p.addInitScript(mode=>{
   if(mode==='denied')Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked for test')}});
   else{localStorage.setItem('userData','unrelated-demo-sentinel');if(mode==='malformed')for(const key of ['orders','userData','clerkData'])localStorage.setItem('jackie-emall-h5:v1:'+key,'{broken');}
  },mode);
  await p.goto(url,{waitUntil:'domcontentloaded'});await p.locator('#loginPage').waitFor({state:'visible'});
  const phone=p.getByLabel('示例手机号',{exact:true});await phone.fill('not-a-phone');await phone.press('Enter');assert.match(await p.locator('#userEntryFeedback').textContent(),/11 位/);assert(await phone.evaluate(e=>e===document.activeElement));
  await phone.fill('13800000000');await phone.press('Enter');assert.match(await p.locator('#userEntryFeedback').textContent(),/填入演示码/);
  await p.getByRole('button',{name:'填入演示码',exact:true}).click();assert.match(await p.locator('#userEntryFeedback').textContent(),/未发送短信/);assert.equal(await p.locator('#loginCode').inputValue(),'123456');
  if(mode==='normal')await p.screenshot({path:path.join(os.tmpdir(),'emall-member-entry-'+width+'.png'),fullPage:true});
  await p.getByRole('button',{name:'进入用户演示',exact:true}).click();await p.locator('#mainApp.active').waitFor({state:'visible'});assert(await p.locator('#headerTitle').evaluate(e=>e===document.activeElement));
  if(mode!=='denied'){assert.equal(await p.evaluate(()=>localStorage.getItem('userData')),'unrelated-demo-sentinel');assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('jackie-emall-h5:v1:userData')).isLoggedIn),true);}
  await p.evaluate(()=>handleLogout());await p.getByRole('button',{name:'店员演示入口',exact:true}).focus();await p.keyboard.press('Enter');const account=p.getByLabel('演示账号',{exact:true});assert(await account.evaluate(e=>e===document.activeElement));
  await account.fill('');await account.press('Enter');assert.match(await p.locator('#clerkEntryFeedback').textContent(),/演示账号/);await account.fill('demo-clerk');if(mode==='normal')await p.screenshot({path:path.join(os.tmpdir(),'emall-clerk-entry-'+width+'.png'),fullPage:true,animations:'disabled'});await account.press('Enter');await p.locator('#clerkApp.active').waitFor({state:'visible'});
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);await p.close();console.log('PASS member/clerk demo entry '+width+' '+mode);
 }
 const n=await b.newPage({javaScriptEnabled:false,viewport:{width:320,height:850}});await n.goto(url,{waitUntil:'domcontentloaded'});assert.equal(await n.getByRole('button',{name:'进入用户演示'}).count(),0);assert(await n.getByRole('link',{name:'返回实物商城案例'}).isVisible());await n.close();
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
