const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const assert = require('node:assert/strict');
const path = require('node:path'), os = require('node:os');
const names = ['index', 'create-product', 'product-detail', 'order-manage', 'brand-manage', 'store-manage', 'staff-manage', 'address-manage'];
const base = 'http://127.0.0.1:8080/projects/prototypes/physical-mall/emall/';
(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'msedge' });
  try {
    for (const javaScriptEnabled of [true, false]) {
      for (const width of [1440, 390, 320]) {
        const context = await browser.newContext({ javaScriptEnabled, viewport: { width, height: 950 }, reducedMotion: 'reduce' });
        const page = await context.newPage(), errors = [];
        page.on('pageerror', error => errors.push(error.message));
        for (const name of names) {
          await page.goto(base + name + '.html');
          const nav = page.getByRole('navigation', { name: width > 760 ? '实物商城后台' : '实物商城手机导航', exact: true });
          if (width <= 760) {
            await page.locator('.emall-mobile-navigation summary').press('Enter');
            assert.ok(await nav.isVisible(), name + ' mobile navigation');
          }
          assert.equal(await nav.getByRole('link').count(), 8);
          assert.equal(await nav.locator('[aria-current]').count(), 1);
          assert.equal(await page.locator('h1').count(), 1, name + ' unique main heading');
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), name + ' overflow');
          for (const href of await nav.getByRole('link').evaluateAll(links => links.map(link => link.href))) {
            assert.equal((await context.request.get(href)).status(), 200, href);
          }
          const destination = name === 'order-manage' ? '品牌管理' : '订单管理';
          await nav.getByRole('link', { name: destination, exact: true }).press('Enter');
          await page.waitForURL('**/' + (destination === '订单管理' ? 'order-manage' : 'brand-manage') + '.html');
        }
        assert.deepEqual(errors, []);
        await page.goto(base + 'brand-manage.html');
        if (width <= 760) await page.locator('.emall-mobile-navigation summary').press('Enter');
        if (javaScriptEnabled && width !== 320) await page.screenshot({ path: path.join(os.tmpdir(), 'emall-navigation-' + width + '.png'), fullPage: true });
        await context.close();
        console.log('PASS eight pages, width=' + width + ', scripts=' + javaScriptEnabled);
      }
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
