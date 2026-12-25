const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const output=process.env.UI_AUDIT_DIR || path.join(require('node:os').tmpdir(),'prototype-ui-audit');
function walk(dir){return fs.readdirSync(path.join(root,dir),{withFileTypes:true}).flatMap(f=>f.name==='node_modules'?[]:f.isDirectory()?walk(dir+'/'+f.name):f.name.endsWith('.html')?[dir+'/'+f.name]:[])}
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'}),report=[];
 fs.mkdirSync(output,{recursive:true});
 try{
  const origin='http://127.0.0.1:8080/';
  const hub=await browser.newPage();await hub.goto(origin+'projects/prototypes/rights-management/index.html');
  const routes=await hub.locator('a[href*="dist/index.html"]').evaluateAll(es=>es.map(e=>e.href));
  await hub.close();
  const files=walk('projects/prototypes').filter(f=>!(/\/(depot|omni|cel\/frontend)\/index.html$/.test(f)));
  const urls=[...new Set([...files.map(f=>origin+f),...routes])];
  for(const width of [1440,390]){
   const context=await browser.newContext({viewport:{width,height:950},reducedMotion:'reduce'});
   for(const url of urls){
    const p=await context.newPage(),errors=[],missing=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.status()>=400 && r.url().startsWith(origin))missing.push(r.url().replace(origin,''))});
    try{
     await p.goto(url,{waitUntil:'load',timeout:20000});
     if(url.includes('/dist/index.html'))await p.waitForFunction(()=>{
       const main=document.querySelector('.rm-page');
       return main && main.innerText.trim().length>10;
     });
     await p.evaluate(()=>document.fonts.ready);
     // Wait two paint cycles for framework layout without assuming network idleness.
     await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
     const state=await p.evaluate(()=>({title:document.title,overflow:document.documentElement.scrollWidth>innerWidth+1,text:document.body.innerText.slice(0,170),font:getComputedStyle(document.body).fontFamily,animations:document.getAnimations().length}));
     state.empty=!state.title.trim() || !state.text.trim();
     const route=url.replace(origin,'');report.push({route,width,...state,errors,missing});
     if(/#\/product$|#\/system\/dictionary$|admin\/package-config.html$/.test(url))await p.screenshot({path:path.join(output,route.replace(/[^a-z0-9-]/gi,'_')+'-'+width+'.png'),fullPage:true});
     if(errors.length||state.overflow||missing.length||state.empty)console.log(JSON.stringify({route,width,...state,errors,missing}));
    }catch(e){report.push({route:url.replace(origin,''),width,error:e.message});console.log('ERROR',url,e.message.split('\n')[0]);}
    await p.close();
   }
   await context.close();console.log('Completed',urls.length,'prototype entries at',width);
  }
  if(report.some(row=>row.error||row.empty||row.overflow||row.errors?.length||row.missing?.length))process.exitCode=1;
 }finally{fs.writeFileSync(path.join(output,'prototype-report.json'),JSON.stringify(report,null,2));await browser.close()}
})();
