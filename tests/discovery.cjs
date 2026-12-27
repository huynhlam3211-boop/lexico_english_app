const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const serve = require('./static.cjs');

test('local detection, camera capture and persistence across a Chrome restart', async t => {
  const preview = await serve();
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'lexico-restart-'));
  let context;
  t.after(async () => {
    await context?.close();
    preview.server.close();
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3 });
  });
  const failures = [];
  async function launch() {
    context = await chromium.launchPersistentContext(profile, {
      channel: 'chrome', headless: true, viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true
    });
    const page = context.pages()[0];
    page.setDefaultTimeout(20000);
    page.on('pageerror', error => failures.push(error.message));
    page.on('response', response => {
      if (response.status() >= 400) failures.push(response.url());
    });
    page.on('console', message => {
      // The WASM runtime sends its CPU initialization notice to stderr.
      if (message.type() === 'error' && message.text() !== 'INFO: Created TensorFlow Lite XNNPACK delegate for CPU.')
        failures.push(message.text());
    });
    return page;
  }

  const page = await launch();
  await page.goto(preview.url);
  await page.click('[data-ui=discover]');
  await page.locator('input[type=file]').setInputFiles(path.join(__dirname, '../shared/images/listening-4.png'));
  await page.locator('.pin[data-word=Suitcase]').click();
  await page.getByText('Lưu vào bản đồ').click();
  await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 240;
    const fakeStream = canvas.captureStream(10);
    window.testTrack = fakeStream.getVideoTracks()[0];
    navigator.mediaDevices.getUserMedia = async () => {
      setTimeout(() => canvas.getContext('2d').fillRect(0, 0, 320, 240), 80);
      return fakeStream;
    };
  });
  await page.getByText('Máy ảnh', { exact: false }).first().click();
  await page.getByText('Chụp ảnh').click();
  await page.getByText(/Chưa thấy đồ vật/).waitFor();
  assert.equal(await page.evaluate(() => window.testTrack.readyState), 'ended');
  await page.getByRole('link', { name: 'Bản đồ' }).click();
  await page.locator('a.primary').click();
  await page.locator('button.primary').click();
  for (const reply of ['I have my passport.', 'I has one suitcase.', 'Where can I collect my suitcase?']) {
    await page.fill('textarea', reply);
    await page.click('button.primary');
  }
  await page.getByText('I have one suitcase.', { exact: true }).waitFor();
  await context.close();
  const reopened = await launch();
  await reopened.goto(preview.url);
  await reopened.click('a[href*=knowledge_map]');
  await reopened.getByText('Suitcase', { exact: true }).first().waitFor();
  assert.match(await reopened.locator('main').innerText(), /1 lượt tự dùng/);
  const raw = await reopened.evaluate(() => localStorage.getItem('lexico.prototype.v1'));
  assert.doesNotMatch(raw, /data:image|blob:/);
  assert.equal(JSON.parse(raw).simulations.length, 1);
  assert.deepEqual(failures, []);
});
