const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function setup() {
  const state = { saved: {}, schedule: {}, personal: { Notebook: 'Sổ tay của An' }, drafts: { old: 'draft' } };
  const days = { words: 0 };
  const context = vm.createContext({
    Lexico: { state, notice() {}, daily: () => days, today: () => '2026-12-27', save: () => true },
    window: {}, structuredClone
  });
  for (const file of ['vocabulary', 'learning-topics', 'journey']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../shared', file + '.js'), 'utf8'), context);
    Object.assign(context, context.window);
  }
  return { ...context.window, days, state };
}

test('discovery respects personal words, existing notes and canonical keys', () => {
  const { Journey, Vocabulary, days, state } = setup();
  assert.equal(Vocabulary.find('Notebook').meaning, 'Sổ tay của An');
  assert(Journey.discover(' coffee '));
  state.saved.Coffee.note = 'small';
  assert(!Journey.discover('COFFEE'));
  assert.equal(days.words, 1);
  assert.equal(state.saved.Coffee.note, 'small');
  assert.equal(state.drafts.old, 'draft');
  assert.equal(Vocabulary.names.length, 77);
  for (const name of Vocabulary.names) assert(Journey.topicFor(name), name);
  for (const topic of Object.values(Journey.topics))
    for (const word of topic.words) assert(Vocabulary.find(word), word);
});

test('map preserves independent practice credit from saved sessions', () => {
  const { Journey, state } = setup();
  const independent = { practiced: ['Coffee'], assisted: false, issues: [] };
  assert.equal(Journey.evidence('Coffee').uses, 0);
  assert.equal(state.simulations, undefined);
  state.simulations = [
    { finished: '2026-12-27', turns: [independent, independent] },
    { finished: '2026-12-27', turns: [{ ...independent, assisted: true }] },
    { finished: '2026-12-27', turns: [{ ...independent, issues: [{ id: 'agreement' }] }] },
    { turns: [independent] }
  ];
  assert.equal(Journey.evidence('Coffee').uses, 1);
  assert.equal(Journey.evidence('Coffee').level, 'Đã vận dụng');
});
