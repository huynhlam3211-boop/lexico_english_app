// Each scenario starts with an empty browser profile.
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const { test, before, after } = require('node:test');
process.chdir(path.join(__dirname, '..'));
let root = process.env.LEXICO_URL;
const routes = JSON.parse(fs.readFileSync('shared/routes.js', 'utf8').split('=')[1].trim().slice(0, -1));
let browser, preview;
before(async () => {
  if (!root) {
    preview = await require('./static.cjs')();
    root = preview.url;
  }
  browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--disable-background-networking', '--no-first-run', '--disable-extensions'],
  });
});
after(async () => {
  preview?.server.close();
  await browser?.close();
});

function scenario(name, run) {
  test(name, async (t) => {
    const failures = [],
      missing = [],
      exceptions = [];
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    page.setDefaultTimeout(10000);
    page.on('response', (r) => {
      if (r.status() >= 400) missing.push(r.status() + ' ' + r.url());
    });
    page.on('pageerror', (err) => exceptions.push(page.url().slice(root.length) + ' ' + err.stack.slice(0, 400)));
    page.on('console', (v) => {
      if (v.type() === 'error' && !v.text().includes('favicon')) failures.push(v.text().slice(0, 240));
    });
    const nav = async (name, q = '') => {
      await page.goto(root + (name === 'index' ? '' : routes[name]) + q, { waitUntil: 'load' });
    };
    const which = () => page.evaluate(() => document.body.dataset.page);
    const btn = (k) => '[data-ui="' + k + '"]';
    const get = (s) => page.locator(s).first();
    const tap = async (s) => get(s).click();
    const wait = async (n) => {
      await page.waitForURL((url) => url.pathname.endsWith(routes[n]), { waitUntil: 'load' });
      await page.waitForFunction((n) => document.body?.dataset.page === n, n);
    };
    const click = async (s, n) => {
      await tap(s);
      await wait(n);
    };
    const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('lexico.prototype.v1') || '{}'));
    const read = (s) => get(s).innerText();
    const fill = async (s, v) => get(s).fill(v);

    t.after(async () => await ctx.close());
    await run({ page, nav, which, btn, get, tap, wait, click, state, read, fill });
    assert.deepEqual(exceptions, []);
    assert.deepEqual(missing, []);
    assert.deepEqual(failures, []);
  });
}

scenario('inventory', async ({ page, nav }) => {
  await page.addInitScript(() => {
    const clicks = new WeakSet(),
      add = EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener = function (type, ...rest) {
      if (type === 'click') clicks.add(this);
      return add.call(this, type, ...rest);
    };
    window.handled = (b) => {
      for (; b && b !== document.body; b = b.parentElement) if (clicks.has(b)) return true;
      return false;
    };
  });
  const stats = { pages: 0, anchors: 0, buttons: 0, inputs: 0, images: 0, disabled: 0, navs: 0, problems: [] };
  for (const name of Object.keys(routes)) {
    await nav(name);
    const d = await page.evaluate(async (routes) => {
      await document.fonts.ready;
      const all = (s) => [...document.querySelectorAll(s)],
        btns = all('button'),
        links = all('a');
      const invalid = links
        .filter((a) => !Object.values(routes).some((x) => new URL(a.href).pathname === '/' + x))
        .map((a) => a.href);
      const unbound = btns
        .filter((b) => !window.handled(b) && !b.disabled)
        .map((b) => b.id || b.innerText || b.getAttribute('aria-label'));
      const bad = all('img')
        .filter((i) => !i.complete || !i.naturalWidth)
        .map((i) => i.alt);
      const nav = all('nav').map((n) =>
        [...n.querySelectorAll('a')].map((a) => Object.entries(routes).find(([, p]) => a.pathname === '/' + p)?.[0])
      );
      const wrong = nav.filter((n) => n.join(',') !== 'home,kingdom,review,stats,league');
      return {
        pages: 1,
        anchors: links.length,
        buttons: btns.length,
        inputs: all('input,textarea,select').length,
        images: all('img').length,
        disabled: btns.filter((b) => b.disabled).length,
        navs: nav.length,
        problems: [...invalid, ...unbound, ...bad, ...wrong],
      };
    }, routes);
    for (const k in d)
      if (k === 'problems') {
        if (d[k].length) stats[k].push([name, ...d[k]]);
      } else stats[k] += d[k];
  }
  console.log(stats);
  assert.equal(stats.pages, 52);
  assert.deepEqual(stats.problems, []);
  for (const width of [360, 390, 393]) {
    await page.setViewportSize({ width, height: 844 });
    const invalid = [];
    for (const name of Object.keys(routes)) {
      await nav(name);
      const rect = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        ...[...document.querySelectorAll('button,a,textarea,select')]
          .filter((b) => {
            const r = b.getBoundingClientRect();
            return r.width && (r.x < -1 || r.right > innerWidth + 1);
          })
          .map((b) => b.innerText),
      ]);
      if (rect[0] > width || rect.length > 1) invalid.push([name, rect]);
    }
    assert.deepEqual(invalid, [], String(width) + 'px overflow on ' + JSON.stringify(invalid));
  }
});

scenario('streak and completion feedback', async ({ page, nav, btn, get, tap, wait, state, read }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await nav('home');
  const seedDay = (ago) => page.evaluate((ago) => {
    const date = new Date();
    date.setDate(date.getDate() - ago);
    Lexico.state.last = Lexico.today(date);
    Lexico.state.streak = 6;
    Lexico.state.days = {};
    Lexico.save();
  }, ago);
  await seedDay(1);
  await page.reload();
  await get('.lex-streak-trigger').press('Enter');
  assert.equal(await page.locator('dialog .is-studied').count(), 6);
  await page.keyboard.press('Escape');
  await page.locator('dialog').waitFor({ state: 'detached' });
  assert(await get('.lex-streak-trigger').evaluate((el) => document.activeElement === el));

  const finish = async () => {
    await nav('practice', '?topic=greetings');
    for (const answer of [1, 3, 2]) {
      await tap('#options-list > button:nth-child(' + answer + ')');
      await tap('#check-btn');
      assert(await get('#feedback-banner').evaluate((el) => {
        const rect = el.getBoundingClientRect();
        return rect.top > 0 && rect.bottom <= document.querySelector('#continue-btn').getBoundingClientRect().top;
      }));
      await tap('#continue-btn');
    }
    await wait('victory');
  };
  await finish();
  assert.equal((await state()).streak, 7);
  assert.equal(await read('.lex-day-earned'), '7 ngày liên tiếp');
  assert.equal(await page.locator('main.lex-earned').count(), 1);
  await page.waitForFunction(() => document.querySelector('[data-ui="points"]').textContent.trim() === '+30 XP');
  const xp = (await state()).xp;
  await page.reload();
  assert.equal(await page.locator('main.lex-earned').count(), 0);
  assert.equal((await state()).xp, xp);
  await tap('.lex-streak-card');
  assert.equal(await page.locator('dialog .is-studied').count(), 7);
  await page.goBack();
  await page.locator('dialog').waitFor({ state: 'detached' });
  assert.equal((await state()).xp, xp);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await finish();
  assert.equal((await state()).streak, 7);
  assert.equal(await page.locator('.lex-day-earned,.lex-burst').count(), 0);
  assert.equal(await read(btn('points')), '+30 XP');
  await seedDay(2);
  await page.evaluate(() => localStorage.setItem('lexico_learn_present_simple_v1', '{"practice":true}'));
  await nav('kingdom');
  await tap('[data-lesson="chest-1"]');
  await tap('[data-lesson="chest-1"]');
  assert.equal((await state()).coins, 50);
  await nav('home');
  assert.equal(await read(btn('streak')), '0');
  await finish();
  assert.equal((await state()).streak, 1);
  assert.equal(await read('.lex-day-earned'), '1 ngày liên tiếp');
  await get('.lex-streak-card').press('Enter');
  assert.equal(await page.locator('dialog .is-studied').count(), 1);
});

scenario('learning', async ({ page, nav, which, btn, get, tap, wait, click, state, read, fill }) => {
  await nav('index');
  await wait('home');
  assert.equal(await which(), 'home');
  await click('nav a:nth-child(2)', 'kingdom');
  const lessonInView = (id) =>
    page.waitForFunction((lesson) => {
      const node = document.querySelector('[data-lesson="' + lesson + '"]');
      const bounds = node.getBoundingClientRect();
      const header = document.querySelector('header').parentElement.getBoundingClientRect();
      const preview = document.querySelector('#lesson-preview-card').getBoundingClientRect();
      return bounds.top >= header.bottom && bounds.bottom <= preview.top;
    }, id);
  await lessonInView('present-simple');
  assert.equal(await read('#preview-title'), 'Present Simple');
  await tap('[data-lesson="verbs"]');
  assert(await get('.lex-notice').isVisible());
  await tap('[data-lesson="present-simple"]');
  await click('#preview-cta', 'quest');
  await click('#step-video', 'video');
  await tap('#center-play-btn');
  await page.waitForFunction(
    () =>
      document.querySelector('#lesson-media').currentTime >= 103 &&
      document.querySelector('#video-time').innerText !== '01:42',
    null,
    { timeout: 10000 }
  );
  assert.equal(await page.evaluate(() => document.querySelector('#lesson-media').duration), 300);
  await tap('#mute-btn');
  await tap('#speed-btn');
  await tap('#cc-btn');
  await tap('#tab-transcript');
  await tap('#panel-transcript > div:nth-child(3)');
  await page.waitForFunction(() => document.querySelector('#lesson-media').currentTime >= 185);
  assert.match(await read('#video-time'), /03:0/);
  await tap('#bar-play-btn');
  await tap('#tab-notes');
  await tap('#fullscreen-btn');
  await page.waitForTimeout(300);
  await tap('#fullscreen-btn');
  await click('#continue-theory-btn', 'theory');
  await click('#practice-now-btn', 'practice');

  for (const index of [1, 1, 1, 2, 2]) {
    await tap('#options-list > button:nth-child(' + (index + 1) + ')');
    await tap('#check-btn');

    if ((await read('#question-progress-label')) === 'Câu 5 / 5') await click('#continue-btn', 'victory');
    else await tap('#continue-btn');
  }
  assert.equal((await state()).xp, 1320);
  assert.equal(await read(btn('accuracy')), '80%');
  await page.reload();
  assert.equal((await state()).xp, 1320);
  await click(btn('retry'), 'practice');
  assert.equal(await read('#question-progress-label'), 'Câu 1 / 1');
  await tap('.option-btn');
  await tap('#check-btn');
  await click('#continue-btn', 'victory');
  assert.equal((await state()).xp, 1320);
  await click('a:first-of-type', 'kingdom');
  await lessonInView('verbs');
  assert.equal(await read('#preview-title'), 'Everyday Verbs');
  await tap('[data-lesson="chest-1"]');
  assert.equal((await state()).coins, 50);
  await tap('[data-lesson="chest-1"]');
  assert.equal((await state()).coins, 50);
  await tap('[data-lesson="verbs"]');
  await click('#preview-cta', 'review');

  await nav('home');
  await click(btn('resume'), 'lesson');
  await tap(btn('sound'));
  await tap(btn('tip'));
  await tap('dialog header button');
  await page.waitForSelector('dialog', { state: 'detached' });
  await tap(btn('report'));
  await fill('dialog input', 'Test');
  await tap('dialog .lex-primary');
  await page.waitForSelector('dialog', { state: 'detached' });
  for (const [i, idx] of [1, 2, 2, 4, 2].entries()) {
    await tap('button[role=radio]:nth-child(' + idx + ')');
    await tap(btn('check'));
    if (i === 1) assert.match(await read('#feedback-banner'), /2 câu đúng liên tiếp/);
    if (i === 2) assert.match(await read('#feedback-banner'), /make/);
    if (i === 3) assert.doesNotMatch(await read('#feedback-banner'), /liên tiếp/);
    await tap(btn('check'));
  }
  await wait('lessonDone');
  assert.equal((await state()).xp, 1360);
  assert.equal(await read(btn('count')), '4 / 5');
  await page.reload();
  assert.equal((await state()).xp, 1360);
  assert.equal(await page.locator('.lex-burst').count(), 0);
  await click(btn('retry'), 'lesson');
  assert.equal(await read(btn('progress')), '1 / 10');

  await click('header a', 'kingdom');
  await click('nav a[href*="' + routes.home + '"]', 'home');
  for (const target of ['listening', 'dictionary', 'writing']) {
    await click('main a[href*="' + routes[target] + '"]', target);
    await click('header a[aria-label^="Back"], header a[aria-label^="Quay lại"]', 'home');
  }
});

scenario('kingdom', async ({ page, nav, btn, get, tap, wait, click, state, read }) => {
  await nav('kingdom');
  assert.equal(await read(btn('xp')), '1,280 XP');
  await page.evaluate(() => {
    Lexico.state.xp = 1545;
    Lexico.state.practiceXp = 460;
    Lexico.save();
    localStorage.setItem('lexico_learn_present_simple_v1', JSON.stringify({ video: true, xpAdded: 40 }));
  });
  await page.reload();
  assert.equal(await read(btn('xp')), '1,545 XP');
  for (const key of ['final', 'dialogues', 'stress', 'verbs', 'chest-1', 'chest-2']) {
    await tap('[data-lesson="' + key + '"]');
    assert(await get('.lex-notice').isVisible());
  }
  const finish = async (key, answers) => {
    const xp = (await state()).xp;
    await tap('[data-lesson="' + key + '"]');
    await click('#preview-cta', 'practice');
    assert.equal(await read(btn('learnXp')), xp.toLocaleString('en-US'));
    for (const i of answers) {
      await tap('#options-list > button:nth-child(' + i + ')');
      await tap('#check-btn');
      assert.match(await read('#feedback-title'), /Chính xác/);
      await tap('#continue-btn');
    }
    await wait('victory');
    await click('a:first-of-type', 'kingdom');
  };
  await finish('nouns', [2, 2, 3]);
  assert.equal((await state()).xp, 1580);
  assert.equal(await read(btn('xp')), '1,580 XP');
  await page.reload();
  assert.equal(await read(btn('xp')), '1,580 XP');
  await finish('greetings', [1, 3, 2]);
  await page.evaluate(() => {
    Lexico.state.quests = { words: true, voice: true, dialogue: true };
    Lexico.save();
  });
  await page.reload();
  await tap('[data-lesson="chest-2"]');
  assert.equal((await state()).coins, 50);
  await tap('[data-lesson="stress"]');
  await click('#preview-cta', 'speaking');
  await page.goBack();
  await wait('kingdom');
  await tap('[data-lesson="dialogues"]');
  await click('#preview-cta', 'topics');
  await page.goBack();
  await wait('kingdom');
  await finish('final', [2, 2, 3, 1, 3, 2, 1, 2, 2, 3, 3]);
  await nav('lesson', '?restart=1');
  for (let i = 0; i < 5; i++) {
    await tap('button[role=radio]:nth-child(' + (i === 0 ? 2 : 1) + ')');
    await tap(btn('check'));
    await tap(btn('check'));
  }
  assert.equal(await read(btn('hearts')), '0');
  await tap('dialog .lex-primary');
  assert.equal(await read(btn('hearts')), '5');
  await nav('home');
  const totalXp = (await state()).xp.toLocaleString('en-US') + ' XP';
  assert.equal(await read(btn('xp')), totalXp);
  for (const target of ['kingdom', 'review', 'stats', 'league', 'home']) {
    await click('nav a[href*="' + routes[target] + '"]', target);
    assert.equal(await read(btn('xp')), totalXp);
  }
  for (const n of ['speaking', 'listening', 'writing', 'dictionary']) {
    await click('main a[href*="' + routes[n] + '"]', n);
    await page.goBack();
    await wait('home');
  }
});

scenario('dictionary', async ({ page, nav, btn, get, tap, wait, click, state, read, fill }) => {
  const heading = async () => await read('#wordTitle');
  await nav('home');
  await click('a[href*="tra_t_banner"]', 'dictionary');
  assert.equal(await heading(), 'Resilience');
  await tap('#clearSearchBtn');
  assert.equal(await get('#searchInput').inputValue(), '');
  await fill('#searchInput', 'coffee');
  await get('#searchInput').press('Enter');
  await page.waitForURL(/word=Coffee/);
  assert.equal(await heading(), 'Coffee');
  await tap('#speakerBtn');
  await tap('#historyBtn');
  await get('dialog').waitFor();
  assert(
    await get('dialog')
      .innerText()
      .then((t) => t.includes('Resilience'))
  );
  await page.goBack();
  await get('dialog').waitFor({ state: 'hidden' });
  await click('#addVocabBtn', 'addWord');
  assert.equal(await read(btn('word')), 'Coffee');
  await get('#collectionSelect').selectOption({ index: 1 });
  await fill('#personalNoteInput', 'Test saved term');
  await click('#saveVocabBtn', 'dictionary');
  const first = await state();
  assert.equal(first.saved.Coffee.note, 'Test saved term');
  assert.equal(Object.values(first.days)[0].words, 1);
  await page.reload();
  assert.equal(await heading(), 'Coffee');
  await click('#addVocabBtn', 'addWord');
  assert.equal(await get('#personalNoteInput').inputValue(), 'Test saved term');
  await click('a[aria-label="Đóng"]', 'dictionary');
  await page.goBack();
  await wait('dictionary');
  assert.equal(await heading(), 'Resilience');
  await nav('home');
  await click(btn('notebook'), 'mastery');
  await get('dialog').waitFor();
  const content = await read('dialog');
  assert(!content.includes('\\n'));
  await page.getByRole('button', { name: 'IELTS Writing B2' }).click();
  await click('dialog button.lex-primary', 'setup');
  await click('#start-review-btn', 'front');
  assert.equal(await read(btn('word')), 'Coffee');
  await click(btn('flip'), 'answer');
  assert.equal(await read('#card-word'), 'Coffee');
  await click('[data-rating="forgot"]', 'mistakes');
  const n = await state();
  await tap('#check-btn');
  await get('.lex-notice').waitFor();
  await tap('.ans-opt:not([data-val="coffee"])');
  await click('#check-btn', 'check');
  assert.match(await read('#ac-heading'), /Chưa/);
  await tap('#toggle-state-btn');
  assert.match(await read('#ac-heading'), /Chính/);
  await tap('#toggle-state-btn');
  await tap(btn('sound'));
  await click('#continue-btn', 'reviewDone');
  const last = await state();
  assert.equal(last.xp, 1284);
  assert.equal(last.schedule.Coffee.rating, 'forgot');
  assert.equal(last.review.finished, true);
  await page.reload();
  assert.equal((await state()).xp, 1284);
  await click('a[data-component-id=button-primary]', 'review');
});

scenario('mistakes', async ({ page, nav, btn, get, tap, wait, click, state, read, fill }) => {
  await nav('dictionary');
  const visit = async (link, word) => {
    await tap(link);
    await page.waitForURL((u) => u.searchParams.get('word') === word);
    assert.equal(await read('#wordTitle'), word);
  };
  await visit('[data-word=Fortitude]', 'Fortitude');
  await visit('[data-word=Fragility]', 'Fragility');
  await visit('[data-word=Resilience]', 'Resilience');
  await visit(btn('related'), 'Resilient');
  await visit(btn('related2'), 'Resiliently');
  await visit(btn('related'), 'Resilience');
  await fill('#searchInput', 'Airport');
  await tap('#searchInput >> xpath=preceding-sibling::*[1]');
  await page.waitForURL(/word=Airport/);
  assert.equal(await read('#wordTitle'), 'Airport');
  await fill('#searchInput', 'randomphrase');
  await get('#searchInput').press('Enter');
  await get('dialog').waitFor();
  assert((await read('dialog')).includes('Chưa có'));
  await tap('dialog button[aria-label=Close]');
  await get('dialog').waitFor({ state: 'hidden' });
  await fill('#searchInput', 'resi');
  await get('#searchInput').press('Enter');
  await get('dialog').waitFor();
  await tap('dialog button:has-text("Resilience")');
  await page.waitForURL(/word=Resilience/);
  assert.equal(await read('#wordTitle'), 'Resilience');
  await click('#addVocabBtn', 'addWord');
  await page.keyboard.press('Escape');
  await wait('dictionary');

  await nav('mastery');
  for (const cat of await page.locator('.vocab-cat').all()) {
    await cat.click();
    assert.equal(await read('#donut-selected-label'), await cat.getAttribute('data-cat'));
  }
  for (const dot of await page.locator('.ret-dot').all()) {
    await dot.click();
    assert.equal(await read('#retention-point-label'), await dot.getAttribute('data-info'));
  }
  await tap('[aria-label^="Play pronunciation"]');
  await tap(btn('all'));
  await get('dialog').waitFor();
  await tap('dialog button[aria-label=Close]');
  await get('dialog').waitFor({ state: 'hidden' });
  await click(btn('weak'), 'setup');
  assert.equal(await get('.mode-opt[aria-checked=true]').getAttribute('data-mode'), 'mistakes');
  await click('#start-review-btn', 'mistakes');
  const st = await state();
  const nm = st.review.deck[0].toLowerCase();
  await tap('.ans-opt:not([data-val="' + nm + '"])');
  await click('#check-btn', 'check');
  assert.match(await read('#ac-heading'), /Chưa/);
  await click('header a', 'mistakes');
  await tap('.ans-opt[data-val="' + nm + '"]');
  await click('#check-btn', 'check');
  assert.match(await read('#ac-heading'), /Chính/);
  await click('#continue-btn', 'mistakes');
  await click('header a', 'review');
  await click('a[data-component-id=button-primary]', 'mistakes');
  assert.equal(await read(btn('progress')), '2 / 8');
});

scenario('review quantity and countdown', async ({ page, nav, btn, get, tap, click, state, read }) => {
  await nav('setup', '?mode=due');
  await tap('[data-qty="10"]');
  await tap('[data-mode=all]');
  assert(await get('[data-qty="10"]').isDisabled());
  assert(await get('[data-qty="20"]').isDisabled());
  assert.equal(await get('[data-qty=all]').getAttribute('aria-checked'), 'true');
  const estimate = await read('#est-time');
  await click('#start-review-btn', 'front');
  const all = (await state()).review;
  assert.equal(all.deck.length, await page.evaluate(() => Vocabulary.names.length));
  assert.equal(estimate, '~' + Math.ceil(all.deck.length * 0.3) + ' phút');

  await nav('setup', '?mode=all');
  assert(await get('[data-qty="10"]').isDisabled());
  await tap('[data-mode=due]');
  assert(await get('[data-qty="10"]').isEnabled());
  assert(await get('[data-qty="20"]').isEnabled());
  await tap('[data-qty="10"]');
  await click('#start-review-btn', 'front');
  const timer = btn('reviewTime');
  assert.match(await read(timer), /^(03:00|02:5[5-9])$/);
  const initial = await read(timer);
  await page.waitForFunction(({ selector, initial }) => document.querySelector(selector)?.textContent !== initial,
    { selector: timer, initial });
  await page.evaluate(() => {
    Lexico.state.review.start = Date.now() - 60000;
    Lexico.save();
  });
  await click(btn('flip'), 'answer');
  assert.match(await read(timer), /^(02:00|01:5[5-9])$/);
  await page.evaluate(() => {
    Lexico.state.review.start = Date.now() - 180000;
    Lexico.save();
  });
  await page.reload();
  assert.equal(await read(timer), '00:00');
  await click('[data-rating=good]', 'front');
  assert.equal(await read(timer), '00:00');
  assert.equal((await state()).review.index, 1);
});

scenario('flashcards', async ({ page, nav, btn, get, tap, click, state, read }) => {
  await nav('home');
  await click('nav [href*=review_hub]', 'review');
  await click('a[href*="mode=due"]', 'setup');
  await tap('[data-qty="10"]');
  assert.equal(await read('#est-time'), '~3 phút');
  await click('#start-review-btn', 'front');
  let cards = [];
  for (let i = 0; i < 10; i++) {
    const name = await read(btn('word'));
    cards.push(name);
    assert.equal(await read(btn('progress')), i + 1 + '/10');
    if (i === 1) {
      await click('header a', 'review');
      await click('a[data-component-id=button-primary]', 'front');
      assert.equal(await read(btn('word')), name);
    }
    await click(i === 0 ? 'main section' : btn('flip'), 'answer');
    if (i === 0) {
      await click('main section', 'front');
      await click(btn('flip'), 'answer');
    }
    assert.equal(await read('#card-word'), name);
    const rating = ['easy', 'good', 'hard', 'forgot', 'forgot'][i] || 'good';
    await click('[data-rating="' + rating + '"]', i < 9 ? 'front' : 'mistakes');
    const st = await state();
    assert.equal(st.schedule[name].rating, rating);
    const delay = st.schedule[name].due - Date.now();
    const day = 86400000;
    assert(Math.abs(delay - { easy: 7 * day, good: 4 * day, hard: day, forgot: 50000 }[rating]) < 10000);
  }

  for (let i = 0; i < 2; i++) {
    const key = cards[i + 3].toLowerCase();

    await tap('.ans-opt[data-val="' + key + '"]');
    await click('#check-btn', 'check');
    assert.match(await read('#ac-heading'), /Chính/);
    assert.equal(await read(btn('word')), key);
    await click('#continue-btn', i ? 'reviewDone' : 'mistakes');
  }
  const st = await state();
  assert.equal(st.xp, 1340);
  assert.equal(st.review.finished, true);
  await page.reload();
  assert.equal((await state()).xp, 1340);
  await click('a[data-component-id=button-secondary]', 'setup');
  await click('header a', 'review');
  await click('a[href*="mode=topics"]', 'setup');
  await get('dialog').waitFor();
  await tap('dialog button:has-text("Du lịch")');
  await tap('[data-qty=all]');
  await click('#start-review-btn', 'front');
});

scenario('listening', async ({ page, nav, which, btn, get, tap, wait, click, state, read, fill }) => {
  const lessons = Object.values(
    JSON.parse(fs.readFileSync('shared/listening-data.js', 'utf8').split('=')[1].trim().slice(0, -1))
  );
  const solve = async (lesson, n, ok = true) => {
    const pg = ['choice', 'blank', 'dictation', 'ordering', 'choice'][n];

    assert.equal(await which(), pg);
    await tap('#play-btn');
    await page.waitForFunction(() => document.querySelector('#play-icon')?.textContent.includes('pause'));
    await tap('#play-btn');
    if (n === 0 || n === 4) {
      await tap('.speed-btn');
      await tap('#replay-btn');
      await tap('.option-card[data-value="' + (ok ? (n === 0 ? 'B' : 'A') : 'C') + '"]');
    } else if (n === 1) {
      await tap(btn('replay'));
      await tap('#hint-btn');
      await fill('#blank-input', ok ? lesson.blank : 'wrong');
    } else if (n === 2) {
      await tap(btn('replay'));
      await tap('#slow-btn');
      await tap('#hint-btn');
      await fill('#dictation-input', 'xxx');
      await tap('#clear-btn');
      await fill('#dictation-input', ok ? lesson.tracks[n] : 'wrong');
    } else {
      await tap(btn('slow'));
      await tap('.bank-chip');
      await tap('.chosen-chip');
      await tap('.bank-chip');
      await tap('#reset-btn');
      const tokens = lesson.tracks[n].replace(/[.,?!]/g, '').split(' ');
      if (!ok) tokens.reverse();
      for (const t of tokens) await tap('.bank-chip[data-word="' + t + '"]');
    }
    await click('#check-btn', 'audioFeedback');
    const item = (await state()).listen.answers[n];
    assert.equal(item.ok, ok, JSON.stringify(item));
    assert.equal(new URL(page.url()).searchParams.get('state'), ok ? 'correct' : 'incorrect');
    await tap(btn('replay'));
    await tap('#toggle-state-btn');
    await tap('#toggle-state-btn');
    const run = (await state()).listen,
      next = run.order[run.pos + 1];
    await click(
      '#continue-btn',
      next === undefined ? 'listenDone' : ['choice', 'blank', 'dictation', 'ordering', 'choice'][next]
    );
  };
  await nav('index');
  await wait('home');
  await click('a[href*="01_listening_home"]', 'listening');
  for (const [i, lesson] of lessons.entries()) {
    if (i > 0) await nav('listening');
    await click('main a[href*="unit=' + ['coffee', 'airport', 'work', 'school'][i] + '"]', 'listenIntro');
    assert.equal(await read(btn('title')), lesson.title);
    await tap('#bookmark-btn');
    await page.reload();
    assert.equal(await get('#bookmark-btn').getAttribute('aria-pressed'), 'true');
    await click(btn('start'), 'choice');
    await tap('#play-btn');
    await page.waitForFunction(
      () =>
        document.querySelector('[data-ui=clock]').parentElement.previousElementSibling.firstElementChild.style
          .width !== ''
    );
    await tap('#play-btn');
    const wrong = i === 0 ? [0, 1, 2, 3, 4] : i === 1 ? [1, 3] : [];
    for (let n = 0; n < 5; n++) {
      if (n === 2) {
        await click('header a', 'listenIntro');
        await click('header a', 'listening');
        assert.equal(await read(btn('title')), lesson.title);
        assert.equal(await read(btn('percent')), '40%');
        await click(btn('resume'), 'dictation');
      }
      await solve(lesson, n, !wrong.includes(n));
    }
    assert.equal(await read(btn('correct')), 5 - wrong.length + '/5');
    const score = (await state()).xp;
    await page.reload();
    assert.equal((await state()).xp, score);
    if (wrong.length) {
      await click(btn('retry'), ['choice', 'blank', 'dictation', 'ordering', 'choice'][wrong[0]]);
      for (const n of wrong) await solve(lesson, n, true);
      assert.equal((await state()).xp, score);
      assert.equal(await read(btn('correct')), wrong.length + '/' + wrong.length);
    }
    await click('a[href*="01_listening_home"]', 'listening');
    await tap(btn('history'));
    await click('.lex-sheet > button:has-text("/5")', 'listenDone');
  }
});

scenario('speaking', async ({ page, nav, btn, get, tap, wait, click, state, read, fill }) => {
  await nav('index');
  await wait('home');
  await click('a[href*="speaking_home"]', 'speaking');
  await tap(btn('play'));
  await click('a[aria-label="View conversation detail"]', 'detail');
  await page.addInitScript(() => {
    window.played = [];
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (...args) {
      window.played.push(this.src);
      return play.apply(this, args);
    };
  });
  for (const topic of ['weather', 'meet-friend', 'coffee-shop', 'bookstore', 'school', 'airport', 'shopping']) {
    if (topic !== 'weather') {
      await nav('speaking');
      await click('a[aria-label="Explore Topics"]', 'topics');
      const b = page
        .locator('article')
        .filter({ has: page.locator('a[href*="' + topic + '"]') })
        .first()
        .locator('button');
      const old = await b.getAttribute('aria-pressed');
      await b.click();
      await page.reload();
      assert.notEqual(await b.getAttribute('aria-pressed'), old);
      await click('a[href*="' + topic + '"]', 'detail');
    } else await page.reload();
    assert.equal(new URL(page.url()).searchParams.get('topic'), topic);

    await tap(btn('bookmark'));
    await page.reload();
    assert.equal(await get(btn('bookmark')).getAttribute('aria-pressed'), 'true');
    for (const b of await page.locator('button[aria-label^="Play"],#vocab-chips button').all()) await b.click();
    assert.equal(await page.evaluate(() => window.played.length), 8);
    await click('#start-conversation-btn', 'chat');
    assert.equal(new URL(page.url()).searchParams.get('topic'), topic);
    for (const n of ['#ai-msg-1', '#user-msg-1', '#ai-msg-2']) await tap(n);
    assert.equal(await page.evaluate(() => window.played.length), 3);
    await tap('#mic-toggle-btn');
    assert.equal(await get('#mic-toggle-btn').getAttribute('aria-pressed'), 'false');
    await tap('#mic-toggle-btn');
    assert.equal(await get('#mic-toggle-btn').getAttribute('aria-pressed'), 'true');
    const xp = (await state()).xp;
    for (let j = 0; j < 3; j++) await tap('.suggestion-chip');
    await get('.lex-sheet').waitFor();
    assert.equal((await state()).xp, xp + 20);
    assert.equal((await state()).speaking[0].topic, topic);
    await click('.lex-sheet .lex-primary', 'speaking');
  }
  await click('a[aria-label="Explore Topics"]', 'topics');
  await tap(btn('history'));
  await click('.lex-sheet > button:has-text("replies")', 'detail');
  await nav('topics');
  await tap(btn('free'));
  await click('article a', 'chat');
  await tap(btn('more'));
  await tap('.lex-sheet > button:has-text("Type a reply")');
  await fill('.lex-sheet input', 'This is an answer.');
  await tap('.lex-sheet .lex-primary');
  await get('.lex-sheet').waitFor({ state: 'hidden' });
  assert((await read('main')).includes('This is an answer.'));
  await tap(btn('more'));
  await tap('.lex-sheet > button:has-text("Finish Lesson")');
  await click('.lex-sheet > button:has-text("Browse Topics")', 'topics');
  await tap(btn('roleplay'));
  await page.setViewportSize({ width: 320, height: 568 });
  await tap(btn('all'));
  const topicSheet = page.locator('dialog.lex-sheet');
  const sheetBounds = await topicSheet.boundingBox();
  assert(sheetBounds.x > 0 && sheetBounds.x + sheetBounds.width < 320);
  assert(sheetBounds.y > 0 && sheetBounds.y + sheetBounds.height < 568);
  const close = topicSheet.locator('header button');
  const initialClose = await close.boundingBox();
  await topicSheet.locator('button').last().scrollIntoViewIfNeeded();
  const scrolledClose = await close.boundingBox();
  assert(Math.abs(initialClose.y - scrolledClose.y) < 2);
  await close.click();
  await topicSheet.waitFor({ state: 'detached' });
  await tap(btn('all'));
  await click('.lex-sheet > button', 'detail');
});

scenario('writing', async ({ page, nav, which, btn, get, tap, click, state, read, fill }) => {
  const area = '#writing-textarea',
    back = 'header a[aria-label="Back"]',
    assistant = btn('assistant');
  const type = async () => page.locator(area).inputValue();

  await nav('home');
  await click('a[href*="writing_dashboard"]', 'writing');
  await click(btn('daily'), 'prompt');
  assert.equal(await read(btn('title')), 'My Daily Routine');
  await tap('#tips-toggle');
  assert.equal(await get('#tips-body').isVisible(), false);
  await tap('#tips-toggle');
  await click(btn('start'), 'editor');
  const sample = await type();
  assert.equal(await read('#word-counter'), '86 / 120 words');
  await tap('#prompt-toggle');
  assert.equal(await get('#prompt-body').isVisible(), true);
  await fill(area, '');
  await tap(btn('submit'));
  assert.equal(await which(), 'editor');
  const custom = 'I write a short story about my day.';
  await fill(area, custom);
  await tap('#save-draft-btn');
  await page.reload({ waitUntil: 'load' });
  assert.equal(await type(), custom);
  await click(assistant, 'assistant');
  await tap('[data-mode="vocab"]');
  await click(btn('hint'), 'editor');
  assert.ok((await type()).includes('clear-headed'));
  await click(assistant, 'assistant');
  await tap('[data-mode="structure"]');
  await click(btn('phrase'), 'editor');
  assert.ok((await type()).includes('Above all'));
  await click(assistant, 'assistant');
  await click('[aria-label="Đóng gợi ý viết"]', 'editor');
  assert.ok((await type()).includes('Above all'));
  await page.goBack({ waitUntil: 'load' });
  assert.equal(await which(), 'prompt');
  if ((await which()) === 'prompt') await click(btn('start'), 'editor');
  await fill(area, custom);
  await click(btn('submit'), 'result');
  const xp = (await state()).xp;
  assert.equal(xp, 1330);
  await page.reload();
  assert.equal((await state()).xp, xp);
  await click(btn('feedback'), 'feedback');
  assert.equal(await read(btn('original')), custom);
  await tap('[data-tab="vocabulary"]');
  for (const b of await page.locator('.save-vocab-btn').all()) await b.click();
  assert.equal(Object.keys((await state()).saved).length, 3);
  await tap('[data-tab="improved"]');
  assert.ok((await read(btn('polished'))).includes('short story'));
  await tap('[data-tab="corrections"]');
  await click(btn('rewrite'), 'editor');
  assert.equal(await type(), custom);
  await click(btn('submit'), 'result');
  assert.equal((await state()).xp, xp);
  await click(btn('feedback'), 'feedback');
  await click(btn('finish'), 'writingDone');
  assert.equal(await read(btn('words')), '8');
  assert.equal(await read(btn('title')), '“My Daily Routine”');
  await click('a[href*="writing_dashboard"]', 'writing');
  await click(btn('recent'), 'result');
  await click(back, 'writing');
  await click(btn('older'), 'result');
  assert.equal(await read(btn('score')), '88/100');
  await click(btn('again'), 'editor');
  assert.equal(await read(btn('title')), 'A Memorable Trip');
  assert.equal(await read('#word-counter'), '108 / 100 words');
  await nav('writing');
  await click(btn('daily'), 'prompt');
  await click(btn('start'), 'editor');
  await fill(area, sample);
  await click(btn('submit'), 'result');
  assert.equal(await read(btn('score')), '85/100');
  await click(btn('feedback'), 'feedback');
  await click(btn('finish'), 'writingDone');
  await click('a[href*="trang_ch"]', 'home');
});

scenario('topics', async ({ page, nav, btn, get, tap, wait, click, read, fill }) => {
  const back = 'header a[aria-label="Back"]',
    field = '#writing-textarea';
  for (const [mode, level, topic, goal] of [
    ['sentence', 'Beginner', 'Travel', '8–25 words'],
    ['essay', 'Intermediate', 'Work', '120–180 words'],
    ['ai', 'Advanced', 'Technology', '120–180 words'],
    ['paragraph', 'Intermediate', 'Education', '100–150 words'],
    ['paragraph', 'Advanced', 'Environment', '120–160 words'],
    ['paragraph', 'Intermediate', 'Daily Life', '80–120 words'],
  ]) {
    await nav('writing');
    await click('a[href*="mode=' + mode + '"]', 'writeTopics');
    await tap('[data-level="' + level + '"]');
    await tap('[data-topic="' + topic + '"]');
    await click(btn('continue'), 'prompt');
    assert.equal(await read(btn('topic')), topic);
    assert.equal(await read(btn('goal')), goal);
    await page.goBack({ waitUntil: 'load' });
    await wait('writeTopics');
    assert.equal(await page.locator('.topic-card[aria-pressed=true]').getAttribute('data-topic'), topic);
    await tap('[data-topic="' + topic + '"]');
    await click(btn('continue'), 'prompt');
    await click(btn('start'), 'editor');
    const phrase = 'My response about ' + topic + '.';
    await fill(field, phrase);
    await click(btn('assistant'), 'assistant');
    await tap('[data-mode="vocab"]');
    const hint = await read('#sugg-1');
    await click(btn('hint'), 'editor');
    const applied = await get(field).inputValue();
    assert.ok(applied.includes(phrase));
    assert.ok(hint.trim() && applied.length > phrase.length);
    await click(btn('submit'), 'result');
    await click(btn('feedback'), 'feedback');
    await click(btn('finish'), 'writingDone');
    await click('a[href*="writing_dashboard"]', 'writing');
  }
  await click('a[href$="02_select_a_writing_topic/code.html"]', 'writeTopics');
  await click(back, 'writing');
});

scenario('progress', async ({ page, nav, btn, get, tap, wait, click, state, read, fill }) => {
  await nav('home');
  await click(btn('openProfile'), 'profile');
  assert.equal(await page.locator(btn('premium')).count(), 0);
  await tap('#edit-profile-btn');
  await fill('#name-input', 'Lâm Anh');
  await tap('#save-profile-btn');
  await page.waitForTimeout(150);
  await tap('#daily-goal-btn');
  const picker = page.getByRole('dialog', { name: 'Mục tiêu mỗi ngày' });
  assert(await picker.getByRole('button', { name: '15 từ / ngày · Hiện tại' }).isVisible());
  await page.keyboard.press('Escape');
  await picker.waitFor({ state: 'hidden' });
  assert.match(await read('#daily-goal-value'), /15/);
  await tap('#daily-goal-btn');
  await picker.getByRole('button', { name: '30 từ / ngày', exact: true }).click();
  await picker.waitFor({ state: 'hidden' });
  assert.equal((await state()).reviewGoal, 30);
  for (const setting of ['reminder', 'sound']) {
    const toggle = get(`[data-setting="${setting}"]`);
    assert.equal(await toggle.getAttribute('aria-checked'), 'true');
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-checked'), 'false');
    assert.equal((await state())[setting], false);
  }
  await page.reload();
  assert.equal(await read('#profile-name'), 'Lâm Anh');
  assert.match(await read('#daily-goal-value'), /30/);
  for (const setting of ['reminder', 'sound']) {
    const selector = `[data-setting="${setting}"]`;
    const toggle = get(selector);
    assert.equal(await toggle.getAttribute('aria-checked'), 'false');
    await page.waitForFunction((selector) =>
      getComputedStyle(document.querySelector(selector)).backgroundColor === 'rgb(100, 116, 139)', selector);
    const icon = toggle.locator('..').locator('.profile-switch-icon');
    assert.equal(await icon.evaluate((el) => getComputedStyle(el).color), 'rgb(100, 116, 139)');
    await toggle.click();
    assert.notEqual(await icon.evaluate((el) => getComputedStyle(el).color), 'rgb(100, 116, 139)');
  }
  await click('a[href*="05_achievements"]', 'achievements');
  await tap('[data-filter="locked"]');
  assert.equal(await page.locator('.badge-card:visible').count(), 6);
  await tap('.badge-card:visible');
  await page.goBack();
  await page.waitForSelector('#badge-sheet-backdrop', { state: 'hidden' });
  await click('header a', 'profile');
  await click('header a', 'home');
  assert.match(await read(btn('greeting')), /Lâm Anh/);
  await click('a[href*="statistics"]', 'stats');
  await tap('.heat-cell');
  await tap('#close-day-sheet');
  await page.waitForTimeout(150);
  await tap('#prev-month-btn');
  await tap('.heat-cell');
  await tap('#close-day-sheet');
  await page.waitForTimeout(100);
  await tap('#next-month-btn');
  await click('a[href*="02_learning_activity"]', 'activity');
  const goalLine = await get('[data-ui="minuteGoal"]').locator('..').boundingBox();
  const saturday = await get('#weekly-bars > div:nth-child(6) > div').boundingBox();
  assert(Math.abs(goalLine.y - saturday.y) <= 1);
  assert.equal(await read(btn('weekStudyTotal')), '228 phút');
  assert.equal(await read(btn('weekStudyBestDay')), 'Thứ 5 · 52 phút');
  assert.equal(await read(btn('weekStudyAverage')), '33 phút');
  await tap('#prev-week-btn');
  assert.equal(await read(btn('weekStudyTotal')), '181 phút');
  assert.equal(await read(btn('weekStudyBestDay')), 'Thứ 7 · 53 phút');
  assert.equal(await read(btn('weekStudyAverage')), '26 phút');
  await tap('#next-week-btn');
  await tap('#adjust-goal-btn');
  await tap('.goal-opt');
  await page.waitForTimeout(150);
  await page.reload();
  assert.match(await read('#week-goal-label'), /15 phút/);
  await click('header a', 'stats');
  await click('a[href*="04_skill"]', 'skills');
  await tap('.skill-toggle');
  await click('a[href*="01_writing"]', 'writing');
  await page.goBack();
  await wait('skills');
  await click('header a', 'stats');
  await click('a[href*="03_vocabulary"]', 'mastery');
  await click('header a', 'stats');
  await click('nav a[href*="leaderboard"]', 'league');
  await click('a[href*="friends"]', 'friends');
  await tap('[aria-label="Friends standings"] > div:first-child');
  await tap('dialog header button');
  await page.waitForTimeout(150);
  await click('a[href*="weekly_leaderboard"]', 'league');
  await click('[aria-label="Open League Roadmap"]', 'roadmap');
  await tap(btn('next'));
  await wait('promotion');
  await click(btn('claim'), 'league');
  assert.equal((await state()).coins, 250);
  await click('a[href*="promotion"]', 'promotion');
  await click(btn('claim'), 'league');
  assert.equal((await state()).coins, 250);

  await page.evaluate(() => {
    Lexico.state.xp = 2010;
    Lexico.save();
  });
  await page.reload();
  assert.equal(await read(btn('rank')), '1');
  await nav('headerPreview');
  await tap('[aria-label="Tùy chọn"]');
  await tap('dialog button:nth-of-type(1).lex-primary,dialog > button:first-of-type');
  await wait('dictionary');
});

scenario('history', async ({ page, nav, btn, get, tap, wait, click, state, read, fill }) => {
  await nav('dictionary');
  await fill('#searchInput', 'bicycle');
  await get('#searchInput').press('Enter');
  await tap('dialog > button:last-of-type');
  await fill('dialog input', 'Xe đạp');
  await tap('dialog > button.lex-primary');
  await page.waitForURL(/word=Bicycle/);
  assert.equal(await read('#wordTitle'), 'Bicycle');
  assert.equal(await read('#wordMeaning'), 'Xe đạp');
  await click('#addVocabBtn', 'addWord');
  await click('#saveVocabBtn', 'dictionary');
  await page.reload();
  assert((await state()).saved.Bicycle);
  await nav('review', '?topic=verbs');
  await click('a[data-component-id=button-primary]', 'setup');
  assert.match(await read(btn('all')), /Everyday Verbs/);
  await click('#start-review-btn', 'front');
  assert(await page.evaluate(() => Lexico.state.review.deck.every((k) => Vocabulary.find(k).pos === 'Verb')));

  await nav('setup', '?mode=due');
  await tap('[data-qty="10"]');
  await click('#start-review-btn', 'front');
  assert.equal(await read(btn('word')), 'Bicycle');
  for (let i = 0; i < 10; ++i) {
    await click(btn('flip'), 'answer');
    await click(i ? '[data-rating=good]' : '[data-rating=forgot]', i === 9 ? 'mistakes' : 'front');
  }
  await tap('.ans-opt[data-val=bicycle]');
  await click('#check-btn', 'check');
  await page.goBack();
  await wait('mistakes');
  await tap('.ans-opt[data-val=bicycle]');
  await click('#check-btn', 'check');
  await click('#continue-btn', 'reviewDone');
  const xp = (await state()).xp;
  await page.goBack();
  await wait('setup');
  assert.equal((await state()).review.finished, true);
  assert.equal((await state()).xp, xp);
  await nav('practice', '?topic=greetings');
  for (const num of [1, 3, 2]) {
    await tap('#options-list > button:nth-child(' + num + ')');
    await tap('#check-btn');
    await tap('#continue-btn');
  }
  await wait('victory');
  assert.equal(await read(btn('accuracy')), '100%');
  await tap(btn('retry'));
  await click('dialog .lex-primary', 'kingdom');
  await tap('[data-lesson="stress"]');
  await click('#preview-cta', 'speaking');
  await click('a[aria-label="Tap microphone to continue speaking"]', 'chat');
  assert.match(await read('#ai-msg-2'), /weather/);
  await click('#ai-back-btn', 'speaking');
  await click('a[aria-label="Explore Topics"]', 'topics');
  await tap(btn('all'));
  await click('dialog > button:last-child', 'chat');
  assert.match(await read('#ai-msg-1'), /weekend/);
  for (let i = 0; i < 3; i++) await tap('.suggestion-chip');
  await click('dialog > button:has-text("Browse Topics")', 'topics');
  await tap(btn('history'));
  await click('dialog > button:has-text("replies")', 'chat');
  assert.match(await read('#ai-msg-1'), /weekend/);
});

scenario('connected discovery, map and flashcards', async ({ page, nav, click, btn, tap, fill, read, state }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await nav('home');
  assert.equal(await page.locator('a[href*=life_simulation]').count(), 0);
  await click('a:has-text("Bản đồ từ")', 'map');
  assert.match(await read('#map-count'), /3 từ mẫu · 2 chủ đề/);
  await page.getByRole('combobox', { name: 'Lọc theo chủ đề' }).selectOption('Quán cà phê');
  await page.getByRole('heading', { name: 'Coffee', exact: true }).waitFor();
  assert.match(await read('.map-details .status'), /Từ mẫu/);
  await click('.map-details button:has-text("Ôn bằng thẻ")', 'setup');
  assert.deepEqual((await state()).selection, ['Coffee']);
  assert.deepEqual((await state()).saved, {});
  await page.goBack();
  await click('.map-capture', 'world');
  await click('header a[aria-label="Quay lại"]', 'map');
  await click('header a[aria-label="Trang chủ"]', 'home');
  await click(btn('discover'), 'world');
  await tap('button[data-word=Coffee]');
  await tap('button.primary:visible:last-child');
  await click('a.primary', 'map');
  await fill('input', 'cà phê');
  assert.equal(await page.locator('[data-word=Coffee]').count(), 1);
  await tap('[aria-label="Phóng to"]');
  assert.match(await read('.atlas'), /120%/);
  await tap('button:has-text("Danh sách")');
  const selected = page.locator('.term[aria-pressed=true]');
  await selected.scrollIntoViewIfNeeded();
  assert(await selected.evaluate(node => getComputedStyle(node).color !== getComputedStyle(node).backgroundColor));
  await page.locator('.term').press('Enter');
  await click('.map-actions button:has-text("Ôn bằng thẻ")', 'setup');
  assert.deepEqual((await state()).selection, ['Coffee']);
  assert.equal(new URL(page.url()).searchParams.get('mode'), 'selection');
  assert.equal(Object.values((await state()).days)[0].words, 1);
  await nav('world');
  assert.equal(await page.locator('a.primary').count(), 1);
  await nav('profile');
  await tap(btn('resetLearning'));
  await page.keyboard.press('Escape');
  await page.waitForSelector('dialog', { state: 'hidden' });
  assert((await state()).saved.Coffee);
});

scenario('accessible alternatives', async ({ page, nav, tap, state, read }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia: async () => { throw new DOMException('Denied', 'NotAllowedError'); } }
    });
    window.SpeechRecognition = window.webkitSpeechRecognition = undefined;
  });
  await nav('world');
  await tap('button:has-text("Máy ảnh")');
  assert.match(await read('[role=status]'), /Chưa có quyền/);
  await page.locator('input[type=file]').setInputFiles({
    name: 'corrupt.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('invalid')
  });
  await page.getByText(/Không đọc được ảnh/).waitFor();
  assert.equal(await page.getByRole('searchbox').count(), 0);
  await page.getByRole('button', { name: 'Ảnh mẫu', exact: true }).press('Enter');
  await page.getByRole('button', { name: 'Chọn Phone', exact: true }).press('Enter');
  await tap('button:has-text("Lưu vào bản đồ")');
  assert((await state()).saved.Phone);
  await nav('map');
  await page.getByRole('heading', { name: 'Phone', exact: true }).waitFor();
});
