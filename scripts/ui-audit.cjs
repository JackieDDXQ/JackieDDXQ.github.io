// Read-only browser inventory. Run with PLAYWRIGHT_PATH and an optional UI_AUDIT_DIR.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const output = process.env.UI_AUDIT_DIR || path.join(require('node:os').tmpdir(), 'portfolio-ui-audit');
const html = dir => fs.readdirSync(path.join(root, dir), {withFileTypes:true})
  .filter(f => f.isFile() && f.name.endsWith('.html')).map(f => path.posix.join(dir, f.name));
const pages = [...html(''), ...html('projects'), ...html('lab')];
(async () => {
  fs.mkdirSync(output, {recursive:true});
  const browser = await chromium.launch({channel:'msedge', headless:true});
  const report = [];
  try {
    for (const width of (process.env.UI_AUDIT_WIDTHS || '1440,390,320').split(',').map(Number)) {
      const context = await browser.newContext({viewport:{width,height:960}, reducedMotion:'reduce'});
      for (const file of pages) {
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        await page.goto('http://127.0.0.1:8080/' + file, {waitUntil:'networkidle'});
        const state = await page.evaluate(() => {
          const visible = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
          const ids = [...document.querySelectorAll('[id]')].map(e=>e.id);
          return {
            title:document.title, url:location.pathname,
            overflow:document.documentElement.scrollWidth > innerWidth + 1,
            wide:[...document.querySelectorAll('body *')].filter(e=>visible(e) && e.getBoundingClientRect().right > innerWidth + 2 && getComputedStyle(e).position !== 'fixed').slice(0,8).map(e=>e.tagName+'.'+e.className),
            h1:[...document.querySelectorAll('h1')].filter(visible).map(e=>e.textContent.trim()),
            duplicateIds:ids.filter((id,i)=>ids.indexOf(id)!==i),
            brokenImages:[...document.images].filter(e=>!e.complete || e.naturalWidth===0).map(e=>e.src),
            nav:[...document.querySelectorAll('.collection-nav a')].map(e=>e.textContent),
            font:getComputedStyle(document.body).fontFamily
          };
        });
        report.push({file,width,...state,errors});
        if (process.env.UI_AUDIT_SCREENSHOTS === 'all' || (width !== 320 && (file === 'contact.html' || file === 'projects/data-dashboard.html' || file === 'lab/index.html')))
          await page.screenshot({path:path.join(output,file.replaceAll('/','-')+'-'+width+'.png'),fullPage:true});
        console.log(JSON.stringify({file,width,overflow:state.overflow,errors,h1:state.h1.length}));
        await page.close();
      }
      await context.close();
    }
  } finally { await browser.close(); fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(report,null,2)); }
})();
