const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const serve = require('./static.cjs');

const output = path.join(__dirname, '../test-results/journey');

test('mobile layout and accessibility across the learning journey', async t => {
  const preview = await serve();
  t.after(() => preview.server.close());
  const browser = await chromium.launch({ channel: 'chrome' });
  t.after(() => browser.close());
  fs.mkdirSync(output, { recursive: true });
  const rows = [];
  const failures = [];
  for (const width of [360, 390, 393]) {
    const page = await browser.newPage({
      viewport: { width, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce'
    });
    page.setDefaultTimeout(15000);
    page.on('response', response => {
      if (response.status() >= 400) failures.push(response.url());
    });
    page.on('pageerror', error => failures.push(error.message));
    page.on('console', message => {
      if (message.type() === 'error') failures.push(message.text());
    });
    await page.addInitScript({ path: require.resolve('axe-core/axe.min.js') });

    async function scan(name) {
      const data = await page.evaluate(async () => {
        await document.fonts.ready;
        const overflow = document.documentElement.scrollWidth > innerWidth;
        const controls = document.querySelectorAll('button,input,select,textarea,a');
        const clipped = [...controls].filter(element => {
          const rect = element.getBoundingClientRect();
          return !element.closest('.viewport,.chips') && rect.width &&
            (rect.right > innerWidth + 1 || rect.left < -1);
        }).map(element => element.outerHTML.slice(0, 120));
        // Use the loaded stylesheets. Preloading resolves the shared CSS import against the page URL.
        const results = await axe.run(document, {
          preload: false,
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }
        });
        const summarize = rules => rules.map(rule => ({
          id: rule.id, targets: rule.nodes.map(node => node.target)
        }));
        return { overflow, clipped, violations: summarize(results.violations), review: summarize(results.incomplete) };
      });
      rows.push({ name, width, ...data });
      await page.screenshot({ path: path.join(output, name + width + '.png'), fullPage: name !== 'home' });
    }

    await page.goto(preview.url);
    await page.waitForSelector('.journey-home');
    await scan('home');
    await page.click('[data-ui=discover]');
    await page.waitForSelector('.pin');
    await scan('world');
    await page.getByText('Lưu vào bản đồ').click();
    await page.locator('a.primary').click();
    await page.waitForSelector('button.node');
    await scan('map');
    await page.evaluate(() => {
      for (const word of ['Milk', 'Airport', 'Passport', 'Resilience', 'Slide', 'Book', 'Meeting', 'Laptop'])
        Journey.discover(word);
    });
    await page.reload();
    await scan('mapMore');
    await page.getByRole('button', { name: 'Danh sách' }).click();
    await scan('mapList');
    await page.goto(preview.url + 'life_simulation/code.html');
    await scan('scenes');
    await page.locator('.tile[href*=cafe]').click();
    await scan('intro');
    await page.click('button.primary');
    await scan('chat');
    for (const message of ['I wants coffee.', 'I prefer black coffee.', 'Here please.']) {
      await page.fill('textarea', message);
      await page.click('button.primary');
    }
    await scan('summary');
    await page.close();
  }
  fs.writeFileSync(path.join(output, 'audit.json'), JSON.stringify({ rows, failures }, null, 2));
  assert.equal(rows.length, 27);
  assert.deepEqual(failures, []);
  assert.deepEqual(rows.filter(row => row.overflow || row.clipped.length || row.violations.length), []);
});
