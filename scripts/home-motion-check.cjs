const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,channel:'msedge'});
 try{
  for(const width of [1440,390]){
   const p=await b.newPage({viewport:{width,height:950}}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>{
    if(!localStorage.getItem('portfolio:hero-motion'))localStorage.setItem('portfolio:hero-motion','off');
    window.aiAnimationCalls=[];
    const animate=Element.prototype.animate;
    Element.prototype.animate=function(...args){
     if(this.closest('.home-ai'))window.aiAnimationCalls.push([...document.querySelectorAll('.home-ai *')].indexOf(this));
     return animate.apply(this,args);
    };
   });
   await p.goto('http://127.0.0.1:8080/');
   await p.locator('.atlas-motion').waitFor({state:'visible'});
   assert.equal(await p.locator('html').evaluate(e=>e.classList.contains('home-motion-off')),true);
   await p.locator('.home-ai').evaluate(e=>e.scrollIntoView({behavior:'instant'}));
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   assert.deepEqual(await p.evaluate(()=>window.aiAnimationCalls),[]);
   await p.locator('.home-ai .ai-notes article').first().hover();
   assert.equal(await p.locator('.home-ai').evaluate(e=>getComputedStyle(e).transform),'none');
   assert.equal(await p.locator('.home-ai').evaluate(e=>getComputedStyle(e,'::before').transform),'none');
   await p.getByRole('button',{name:'开启动效',exact:true}).click();
   await p.locator('.home-ai').evaluate(e=>e.scrollIntoView({behavior:'instant'}));
   await p.waitForFunction(()=>window.aiAnimationCalls.length>0);
   const calls=await p.evaluate(()=>window.aiAnimationCalls);
   assert.equal(new Set(calls).size,calls.length,'AI content must not receive duplicate entrance animations');
   await p.emulateMedia({reducedMotion:'reduce'});
   await p.waitForFunction(()=>document.documentElement.classList.contains('home-motion-off'));
   assert.equal(await p.locator('.home-ai').evaluate(e=>e.getAnimations({subtree:true}).length),0);
   assert.equal(await p.locator('.atlas-motion').getAttribute('aria-disabled'),'true');
   await p.locator('.atlas-motion').press('Enter');
   assert.equal(await p.locator('html').evaluate(e=>e.classList.contains('home-motion-off')),true);
   await p.emulateMedia({reducedMotion:'no-preference'});
   await p.getByRole('button',{name:'暂停动效',exact:true}).click();
   await p.reload();
   await p.getByRole('button',{name:'开启动效',exact:true}).waitFor();
   assert.equal(await p.evaluate(()=>localStorage.getItem('portfolio:hero-motion')),'off');
   assert.deepEqual(errors,[]);console.log('PASS',width,'pause, hover, unique entrances, live reduced motion, preference persistence');
   await p.close();
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
