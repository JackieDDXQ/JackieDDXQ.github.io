const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const origin='http://127.0.0.1:8080';
const apps=['depot','omni','cel/frontend'].map(app=>`/projects/prototypes/rights-management/${app}/dist/index.html`);
const pages=['/index.html','/projects.html','/about.html','/contact.html','/lab/index.html',...['rights-management','chuxing-equity','multi-tenant-mall','physical-mall','zhishu-platform'].map(name=>`/projects/${name}.html`)];
(async()=>{
 const b=await chromium.launch({headless:true,channel:'msedge'});
 try{
  for(const width of [1440,390]){
   const ctx=await b.newContext({javaScriptEnabled:false,viewport:{width,height:950},reducedMotion:'reduce'});
   for(const route of [...pages,...apps]){
    const p=await ctx.newPage();
    assert.equal((await p.goto(origin+route)).status(),200);
    await p.locator('h1').first().waitFor({state:'visible'});
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,route);
    if(apps.includes(route)){
     assert.ok((await p.locator('.prototype-startup').innerText()).includes('JavaScript'));
     for(const href of await p.locator('.prototype-startup a').evaluateAll(es=>es.map(e=>e.href))){
      const r=await ctx.request.get(href);assert.equal(r.status(),200,href);
     }
    }else if(route.startsWith('/projects/')){
     assert.equal(await p.locator('#project-article').isVisible(),true);
     assert.ok(await p.locator('#project-article > section').count()>=5);
    }
    if(route==='/index.html'||route==='/about.html'||route===apps[0])await p.screenshot({path:path.join(require('node:os').tmpdir(),'fallback-'+route.replaceAll('/','_')+'-'+width+'.png')});
    await p.close();
   }
   await ctx.close();console.log('PASS no JavaScript:',13,'pages at',width);
  }
  const ctx=await b.newContext({viewport:{width:390,height:950}});
  for(const route of apps){
   const p=await ctx.newPage();
   await p.route('**/*.js',r=>r.abort());
   await p.goto(origin+route);
   await p.locator('.prototype-startup h1').waitFor();
   await p.locator('.prototype-startup a').first().click();
   await p.locator('#project-article').waitFor({state:'visible'});
   await p.close();
  }
  await ctx.close();
  const live=await b.newContext({viewport:{width:1440,height:950},reducedMotion:'reduce'});
  for(const route of apps){
   const p=await live.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(origin+route);
   await p.waitForFunction(()=>document.querySelector('.rm-page')?.innerText.trim().length>10);
   assert.equal(await p.locator('.prototype-startup').count(),0);
   assert.deepEqual(errors,[]);await p.close();
  }
  await live.close();
  console.log('PASS blocked application bundles: readable fallbacks and case return; normal builds mount without duplicate fallback content');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
