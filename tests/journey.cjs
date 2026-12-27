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
  for (const file of ['vocabulary', 'scenarios', 'journey']) {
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
  for (const scene of Object.values(Journey.topics))
    for (const word of scene.words) assert(Vocabulary.find(word), word);
});

test('all six scenes branch, close once and distinguish hints from independent use', () => {
  const { Journey } = setup();
  assert.equal(Journey.groups.length, 6);
  for (const key of Journey.groups) {
    const scene = Journey.topics[key];
    const branches = new Set();
    for (const choice of scene.choices) {
      const run = { key, word: scene.words[0], turns: [] };
      Journey.sessions.push(run);
      Journey.answer(run, choice, true);
      branches.add(Journey.prompt(run, 1)[0]);
      Journey.answer(run, Journey.prompt(run, 1)[1], true);
      Journey.answer(run, scene.finish, true);
      Journey.answer(run, 'Again', false);
      assert(run.finished);
      assert.equal(run.turns.length, 3);
      assert.equal(Journey.evidence(run.word).uses, 0);
    }
    assert.equal(branches.size, 2, key);
  }
});

test('only relevant, completed independent uses count', () => {
  const { Journey } = setup();
  for (const text of ['I want coffee.', 'Could she have some coffee?', 'Does she want coffee?', 'I eat coffee cake.'])
    assert.equal(Journey.assess('cafe', text).issues.length, 0);
  assert.equal(Journey.assess('cafe', 'I wants cofee.').corrected, 'I want coffee.');
  assert.equal(Journey.assess('group', 'We can to discuss about it.').corrected, 'We can discuss it.');
  assert.equal(Journey.inContext('cafe', 'Coffee', 'Coffee'), false);
  assert.equal(Journey.inContext('cafe', 'Coffee', 'Coffee, coffee.'), false);
  assert.equal(Journey.inContext('cafe', 'Coffee', 'A toucan coffee.'), false);
  assert.equal(Journey.inContext('cafe', 'Coffee', 'I would like black coffee.'), true);
  const run = { key: 'cafe', word: 'Coffee', turns: [] };
  Journey.sessions.push(run);
  Journey.answer(run, 'I wants coffee.', false);
  Journey.answer(run, 'I prefer black coffee.', false);
  assert.equal(Journey.evidence('Coffee').uses, 0);
  Journey.answer(run, 'Take away.', false);
  assert.equal(Journey.evidence('Coffee').uses, 1);
  assert.equal(run.turns[0].corrected, 'I want coffee.');
  assert.equal(run.turns[0].issues[0].id, 'agreement');
  assert.equal(run.turns[0].issues[0].status, undefined);
});
