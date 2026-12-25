const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),os=require('node:os');
(async()=>{
 const b=await chromium.launch({headless:true,channel:'msedge'});
 const login='http://127.0.0.1:8080/projects/prototypes/multi-tenant-mall/shopping-mall/mobile/login.html';
 try{
  for(const width of [1440,390,320]){
   const p=await b.newPage({viewport:{width,height:950},reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(login);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
   assert.notEqual(await p.locator('.login-btn').evaluate(e=>getComputedStyle(e).backgroundImage),'none');
   await p.getByRole('button',{name:'获取演示验证码'}).click();
   assert.equal(await p.getByLabel('验证码',{exact:true}).inputValue(),'123456');
   assert.match(await p.getByRole('status').innerText(),/未发送短信/);
   await p.locator('.agreement summary').press('Enter');
   assert.ok(await p.getByText('本原型未提供正式用户协议',{exact:false}).isVisible());
   await p.screenshot({path:path.join(os.tmpdir(),'login-reviewed-'+width+'.png'),fullPage:true});
   await p.getByRole('button',{name:'微信登录流程演示'}).press('Enter');
   await p.waitForURL('**/mobile/index.html');assert.deepEqual(errors,[]);await p.close();
  }
  const ctx=await b.newContext({javaScriptEnabled:false,viewport:{width:390,height:950},reducedMotion:'reduce'});
  const p=await ctx.newPage();await p.goto(login);await p.getByRole('link',{name:'直接浏览会员首页 →'}).click();await p.waitForURL('**/mobile/index.html');
  for(const name of ['rights-management','multi-tenant-mall','physical-mall','chuxing-equity','zhishu-platform']){
   await p.goto('http://127.0.0.1:8080/projects/'+name+'.html#article');
   assert.equal(await p.locator('#project').count(),1);
   await p.locator('[data-article-return]').click();
   await p.waitForURL(url=>url.hash==='#project');
   assert.ok(await p.evaluate(()=>scrollY<300));
  }
  console.log('PASS login feedback, keyboard links, palette, 1440/390/320, native login and five native article-return anchors');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
