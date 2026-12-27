(() => {
  const {
    page,
    params,
    $,
    $$,
    ui,
    all,
    text,
    bar,
    on,
    tap,
    go,
    link,
    id,
    state: s,
    save,
    daily,
    complete,
    notice,
    sheet,
    jump,
    speak,
    learned,
    resultTime,
    from,
  } = Lexico;
  const { find, words, names, store, due, weak, saved, unique } = Vocabulary;
  const word = find(params.get('word')) || words[1];
  const action = (w, label = w) => [label, () => jump('dictionary', { word: w })];
  const lookup = (w) => go('dictionary', { word: w });
  function book(list, title) {
    const items = list.map((w) =>
      action(w, w + ' · ' + find(w).meaning + (s.saved[w]?.note ? '\n' + s.saved[w].note : ''))
    );
    const groups = [...new Set(saved().map((n) => s.saved[n].collection))];
    if (title === 'Sổ từ') {
      for (const group of groups)
        items.unshift([
          group,
          () =>
            book(
              saved().filter((w) => s.saved[w].collection === group),
              group
            ),
        ]);
    }
    if (list.length)
      items.unshift([
        'Ôn tập',
        () => {
          s.selection = list;
          save();
          jump('setup', { mode: 'selection' });
        },
        true,
      ]);
    items.push(['Tra từ', () => jump('dictionary'), true]);
    const dialog = sheet(title, list.length ? list.length + ' từ' : 'Chưa có từ nào trong bộ sưu tập.', items);
    dialog.classList.add('lex-word-book');
  }
  if (page === 'dictionary') {
    const input = $('#searchInput'),
      add = $('#addVocabBtn');
    const name = word.word;
    s.lookups = unique([name, ...s.lookups]).slice(0, 24);
    save();
    if (word !== words[1]) {
      input.value = name;
      for (const [key, v] of Object.entries({
        Title: name,
        Ipa: word.ipa,
        Type: word.type,
        Level: word.level,
        Meaning: word.meaning,
        Definition: word.definition,
        Explanation: word.meaning + '. ' + word.vi,
        ExampleEn: word.example,
        ExampleVi: word.vi,
      }))
        $('#word' + key).textContent = v;
      // Only show relationships supported by the local dictionary.
      const positive = ['Resilience', 'Toughness', 'Fortitude', 'Perseverance', 'Adaptability'];
      const negative = ['Fragility', 'Weakness', 'Vulnerability'];
      const similar = positive.includes(name) ? positive : negative.includes(name) ? negative : null;
      const render = (id, list) => {
        const group = $(id),
          template = $('button', group);
        if (!list) {
          group.parentElement.hidden = true;
          return;
        }
        group.replaceChildren(
          ...list
            .filter((x) => x !== name)
            .map((x) => {
              const b = template.cloneNode(true);
              b.textContent = x;
              b.dataset.word = x;
              return b;
            })
        );
      };
      render('#synonymsList', similar);
      render('#antonymsList', similar && (similar === positive ? negative : positive));
      const relatedRows = [ui('related'), ui('related2')];
      const family = ['Resilience', 'Resilient', 'Resiliently'];
      const block = relatedRows[0].parentElement.parentElement;
      if (!family.includes(name)) {
        block.hidden = true;
        if (!similar) block.closest('section').hidden = true;
      } else {
        const others = family.filter((w) => w !== name);
        relatedRows.forEach((row, i) => {
          const item = find(others[i]);
          row.firstElementChild.textContent = item.word;
          row.lastElementChild.textContent = item.type + ' · ' + item.meaning;
        });
      }
    }
    const search = () => {
      const v = input.value.trim().toLowerCase();
      if (!v) {
        input.focus();
        return;
      }
      const hit = find(v);
      if (hit) {
        if (hit !== word) lookup(hit.word);
        else input.blur();
        return;
      }
      const matching = words.filter((w) => w.word.toLowerCase().includes(v) || w.meaning.toLowerCase().includes(v));
      const suggestions = (matching.length ? matching : words.slice(0, 6)).map((w) => action(w.word));
      if (/^[a-z][a-z' -]{0,39}$/.test(v)) {
        const term = v[0].toUpperCase() + v.slice(1);
        suggestions.push([
          'Tự nhập nghĩa cho “' + term + '”',
          () =>
            sheet(
              term,
              '',
              [
                [
                  'Thêm vào từ điển',
                  (meaning) => {
                    s.personal ||= {};
                    s.personal[term] = meaning;
                    save();
                    jump('dictionary', { word: term });
                  },
                  true,
                ],
              ],
              'Nhập nghĩa tiếng Việt'
            ),
        ]);
      }
      sheet('Tra từ', matching.length ? '' : 'Chưa có từ này trong từ điển. Thử một từ sau.', suggestions);
    };
    input.setAttribute('enterkeyhint', 'search');
    on(
      input,
      (e) => {
        if (e.key === 'Enter' && !e.isComposing) {
          // A native Enter would immediately activate the newly focused sheet close button.
          e.preventDefault();
          search();
        }
      },
      'keydown'
    );
    const searchButton = input.previousElementSibling;
    searchButton.removeAttribute('aria-hidden');
    searchButton.setAttribute('aria-label', 'Tra từ');
    tap(searchButton, search);
    on($('#clearSearchBtn'), () => {
      input.value = '';
      input.focus();
    });
    on($('#historyBtn'), () =>
      sheet(
        'Lịch sử tra từ',
        '',
        s.lookups.map((w) => action(w))
      )
    );
    on($('#micBtn'), () => {
      const fallback = () =>
        sheet(
          'Tìm kiếm bằng giọng nói',
          'Nhập từ hoặc cụm từ muốn tra.',
          [
            [
              'Tra từ',
              (v) => {
                input.value = v;
                search();
                if (find(v) && find(v) !== word) return false;
              },
              true,
            ],
          ],
          'Nhập từ tiếng Anh cần tra...'
        );
      const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!Speech) return fallback();
      const rec = new Speech();
      rec.lang = 'en-US';
      rec.onresult = (e) => {
        input.value = e.results[0][0].transcript.replace(/[.!?]$/, '');
        search();
      };
      rec.onerror = fallback;
      rec.onstart = () => notice('Đang nghe…');
      try {
        rec.start();
      } catch {
        fallback();
      }
    });
    on($('#speakerBtn'), () => speak(name));
    $$('#synonymsList button,#antonymsList button').forEach((b) => on(b, () => lookup(b.textContent.trim())));
    for (const k of ['related', 'related2']) tap(ui(k), () => lookup($('span', ui(k)).textContent.trim()));
    if (s.saved[name]) {
      $('#addVocabIcon').textContent = 'check';
      $('#addVocabLabel').textContent = 'Đã thêm vào từ vựng';
      if (params.has('saved') || sessionStorage.getItem('lexico.savedWord') === name) {
        sessionStorage.removeItem('lexico.savedWord');
        const count = (s.started === Lexico.today() ? 12 : 0) + daily().words;
        const progress = count >= s.daily ? 'Đã đạt mục tiêu hôm nay!' : count + '/' + s.daily + ' từ hôm nay';
        notice('Đã lưu “' + name + '” · ' + progress);
        if (params.has('saved')) history.replaceState(null, '', Lexico.url('dictionary', { word: name }));
      }
    }
    on(add, () => go('addWord', { word: name }));
  }
  if (page === 'addWord') {
    const name = word.word;
    const exit = (saved = false) => {
      // A sheet launched from search must pop its own entry on both close and save.
      if (from === 'dictionary' && history.length > 1) {
        if (saved) sessionStorage.setItem('lexico.savedWord', name);
        history.back();
      } else go('dictionary', saved ? { word: name, saved: 1 } : { word: name }, true);
    };
    const close = $('a[aria-label="Đóng"]');
    link(close, 'dictionary', { word: name });
    on(close, (e) => {
      e.preventDefault();
      exit();
    });
    if (word !== words[1])
      for (const [key, value] of Object.entries({ ...word, explain: word.vi })) text(key, value);
    const select = $('#collectionSelect'),
      note = $('#personalNoteInput');
    if (s.saved[name]) {
      select.value = s.saved[name].collection;
      note.value = s.saved[name].note;
    }
    on($('#saveVocabBtn'), () => {
      store(name, select.value, note.value.trim());
      exit(true);
    });
    on($('#bottomSheetBackdrop'), (e) => {
      if (e.target === e.currentTarget) exit();
    });
    on(
      document,
      (e) => {
        if (e.key === 'Escape') exit();
      },
      'keydown'
    );
  }
  if (page === 'mastery') {
    const entries = $$('.vocab-cat');
    const n = saved().length;
    text('new', 32 + n);
    const counts = [114, 48, 54, 32 + n];
    entries.forEach((b, i) => {
      b.dataset.cat =
        b.dataset.cat.split(':')[0] +
        ': ' +
        counts[i] +
        ' words (' +
        Math.round((100 * counts[i]) / learned()) +
        '%)';
    });
    $$('button[aria-label^="Play pronunciation"]').forEach((b) => {
      const name = b.getAttribute('aria-label').split('for ')[1];
      on(b, () => speak(name));
      tap(b.nextElementSibling, () => lookup(name));
    });
    $$('.ret-dot').forEach((dot) => {
      dot.ownerSVGElement.removeAttribute('aria-hidden');
      dot.setAttribute('aria-label', dot.dataset.info);
      tap(dot, () => {});
    });
    const plot = $('#retention-plot');
    if (plot && 'IntersectionObserver' in window) {
      plot.classList.add('retention-drawing');
      const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          plot.classList.add('retention-visible');
          observer.disconnect();
        }
      }, { threshold: 0.35, rootMargin: '0px 0px -24px 0px' });
      observer.observe(plot.ownerSVGElement);
    }
    if (Object.keys(s.schedule).length || n) {
      text('due', due().length + ' words');
      const later = Object.values(s.schedule)
        .map((x) => x.due - Date.now())
        .filter((d) => d > 0);
      text('tomorrow', 12 + later.filter((t) => t <= 86400000).length + ' words');
      text('upcoming', 65 + later.length + ' words');
    }
    on(ui('all'), (e) => {
      e.preventDefault();
      book(unique([...weak(), ...saved()]), 'Words Needing Attention');
    });
    if (params.has('book')) {
      history.replaceState(null, '', location.pathname);
      book(params.get('book') === 'weak' ? weak() : unique([...saved(), ...names]), 'Sổ từ');
    }
  }
  if (page === 'review') {
    const n = due().length,
      count = (s.started === Lexico.today() ? 12 : 0) + daily().cards;
    text('due', n + ' từ đến hạn');
    text('dueCount', n + ' từ');
    text('weakCount', weak().length + ' từ');
    const goal = s.reviewGoal || 20;
    text('goal', 'Mục tiêu mỗi ngày: ' + goal + ' từ');
    text('progress', count + ' / ' + goal + ' từ');
    bar('bar', (100 * count) / goal);
    const a = $('a[data-component-id=button-primary]');
    if (params.get('topic') === 'verbs' && (s.review?.mode !== 'verbs' || s.review.finished)) {
      link(a, 'setup', { mode: 'verbs' });
    } else if (s.review && !s.review.finished && s.review.phase) {
      const r = s.review;
      link(a, r.phase, r.phase === 'check' ? { state: r.pending?.ok ? 'correct' : 'incorrect' } : {});
    }
  }
  const reviewMinutes = (size) => Math.ceil(size * 0.3);
  function session(deck, mode = 'due') {
    return {
      id: id(),
      deck,
      mode,
      start: Date.now(),
      index: 0,
      ratings: [],
      mistakes: mode === 'mistakes' ? deck.slice() : [],
      pos: 0,
      answers: [],
      phase: mode === 'mistakes' ? 'mistakes' : 'front',
    };
  }
  if (page === 'setup') {
    const modes = $$('.mode-opt'),
      quantities = $$('.qty-opt'),
      start = $('#start-review-btn');
    let mode = params.get('mode') || 'due',
      group = '',
      quantity = '20';
    if (mode === 'selection' && !s.selection?.length) mode = 'all';
    const options = () =>
      mode === 'due'
        ? due()
        : mode === 'mistakes'
          ? weak()
          : mode === 'selection'
            ? s.selection
            : mode === 'verbs'
              ? words.filter((w) => w.pos === 'Verb').map((w) => w.word)
              : mode === 'topics'
                ? words.filter((w) => w.topic === group).map((w) => w.word)
                : unique([...saved(), ...names]);
    const update = () => {
      const qty = mode === 'all' ? 'all' : quantity;
      for (const button of quantities) {
        button.disabled = mode === 'all' && button.dataset.qty !== 'all';
        button.setAttribute('aria-checked', String(button.dataset.qty === qty));
      }
      const size = Math.min(options().length, Number(qty) || Infinity);
      $('#est-time').textContent = '~' + reviewMinutes(size) + ' phút';
      text('xpPreview', '+' + size * (mode === 'mistakes' ? 10 : 4) + ' XP');
      link(start, mode === 'mistakes' ? 'mistakes' : 'front');
      return size;
    };
    text('due', due().length + ' từ cần ôn theo lịch SRS');
    text('weak', weak().length + ' từ từng trả lời chưa đúng');
    text('all', learned() + ' từ trong kho từ vựng của bạn');
    const chooseTopic = () =>
      sheet(
        'Ôn theo chủ đề',
        '',
        ['Giao tiếp', 'Công việc', 'Du lịch', 'IELTS'].map((t) => [
          t,
          () => {
            group = t;
            mode = 'topics';
            text('all', t + ' · ' + options().length + ' từ');
            update();
          },
        ])
      );
    (modes.find((b) => b.dataset.mode === mode) || modes[2]).click();
    if (mode === 'topics') {
      group = 'Giao tiếp';
      text('all', group + ' · ' + options().length + ' từ');
      chooseTopic();
    }
    if (mode === 'selection') text('all', options().length + ' từ đã chọn');
    if (mode === 'verbs') text('all', 'Everyday Verbs · ' + options().length + ' từ');
    modes.forEach((b) =>
      on(b, () => {
        mode = b.dataset.mode;
        text('all', learned() + ' từ trong kho từ vựng của bạn');
        update();
      })
    );
    quantities.forEach((button) =>
      on(button, () => {
        if (mode !== 'all') quantity = button.dataset.qty;
        update();
      })
    );
    update();
    on(start, (e) => {
      e.preventDefault();
      const deck = options().slice(0, update());
      if (!deck.length)
        return sheet('Ôn tập', 'Không có từ cần ôn trong nhóm này.', [['Tất cả từ', () => modes[2].click(), true]]);
      s.review = session(deck, mode);
      save();
      go(s.review.phase);
    });
  }
  if (!['front', 'answer', 'mistakes', 'check', 'reviewDone'].includes(page)) return;
  const last = s.review;
  if (page === 'reviewDone') {
    if (!last?.finished) return LexicoRewards.celebrate();
    const n = last.deck.length,
      wrong = last.mode === 'mistakes' ? last.answers.filter((a) => !a.ok).length : last.mistakes.length;
    ui('points').lastChild.textContent = ' +' + last.xp + ' XP';
    for (const [key, value, label] of [
      ['count', n, 'từ đã ôn tập'],
      ['good', n - wrong, 'từ đã nhớ'],
      ['weak', wrong, 'từ cần củng cố'],
    ]) {
      text(key, value);
      text(key + 'Label', label);
    }
    text('time', last.minutes + ' phút');
    const upcoming = Object.values(s.schedule)
      .map((v) => v.due)
      .sort((a, b) => a - b);
    if (upcoming.length) {
      const t = new Date(upcoming[0]),
        n = upcoming.filter((x) => Lexico.today(new Date(x)) === Lexico.today(t)).length;
      text('nextDate', 'Lịch ôn tiếp theo: ' + t.toLocaleDateString('vi-VN'));
      text(
        'tomorrow',
        n + ' từ sẽ đến hạn vào ' + t.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
      );
    }
    LexicoRewards.celebrate(last.id);
    return;
  }
  const isMistake = ['mistakes', 'check'].includes(page);
  let run = last;
  // When leaving an answer sheet, reuse its original question entry. This keeps
  // Back from reopening a completed deck and overwriting the saved results.
  if (history.state?.reviewId && run?.finished && page === 'mistakes') {
    go('reviewDone', {}, true);
    return;
  }
  if (!run || run.finished || (isMistake && !run.mistakes.length) || (!isMistake && run.index >= run.deck.length)) {
    run = session(
      isMistake ? names.slice(0, 3) : unique([...saved(), ...names]).slice(0, 20),
      isMistake ? 'mistakes' : 'all'
    );
    s.review = run;
  }
  if (page === 'mistakes') history.replaceState({ ...history.state, reviewId: run.id }, '');
  function phase(next, args = {}) {
    run.phase = next;
    save();
    if (page === 'check' && from === 'mistakes' && history.length > 1) history.back();
    else go(next, args, true);
  }
  function finish() {
    if (run.finished) return;
    run.finished = true;
    run.minutes = resultTime(run.start);
    run.xp = run.ratings.length * 4 + run.answers.filter((a) => a.ok).length * 10;
    const good = run.ratings.filter((r) => r !== 'forgot').length + run.answers.filter((a) => a.ok).length;
    s.quests.words = true;
    complete(run.id, run.xp, {
      cards: run.deck.length,
      minutes: run.minutes,
      good,
      attempts: run.ratings.length + run.answers.length,
    });
    phase('reviewDone');
  }
  const time = ui('reviewTime');
  const deadline = run.start + reviewMinutes(run.deck.length) * 60000;
  const tick = () => {
    const remaining = Math.max(0, deadline - Date.now());
    const seconds = Math.ceil(remaining / 1000);
    time.textContent = [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, '0')).join(':');
    if (remaining > 0) setTimeout(tick, remaining % 1000 || 1000);
  };
  tick();
  time.parentElement.hidden = false;
  const w = find(isMistake ? run.mistakes[run.pos] : run.deck[run.index]) || words[0];
  const name = w.word;
  run.phase = page;
  save();
  if (!isMistake) {
    const n = run.index + 1,
      total = run.deck.length;
    text('pos', w.pos);
    const audio = $('#audio-btn');
    audio.setAttribute('aria-label', 'Nghe phát âm ' + name);
    on(audio, () => speak(name));
    if (s.sound && from === 'answer' && page === 'front') speak(name);
    const card = $('main section');
    card.classList.add('lex-flip');
    tap(card, (e) => {
      if (!e.target.closest('button,a')) go(page === 'front' ? 'answer' : 'front', {}, true);
    });
    if (page === 'front') {
      text('progress', n + '/' + total);
      bar('bar', (100 * n) / total);
      for (const key of ['word', 'ipa']) text(key, w[key]);
      on(ui('flip'), (e) => {
        e.preventDefault();
        phase('answer');
      });
    } else {
      $('#answer-progress-text').textContent = n + '/' + total;
      $('#answer-progress-bar').style.width = (100 * n) / total + '%';
      for (const [key, value] of Object.entries({
        word: name,
        ipa: w.ipa,
        meaning: w.meaning,
        def: w.definition,
        'ex-en': '“' + w.example + '”',
        'ex-vi': w.vi,
      }))
        $('#card-' + key).textContent = value;
      $$('.srs-btn').forEach((b) =>
        on(b, () => {
          if (run.index !== n - 1) return;
          const rating = b.dataset.rating,
            delay = { forgot: 50000, hard: 86400000, good: 345600000, easy: 604800000 }[rating];
          s.schedule[name] = { rating, due: Date.now() + delay };
          if (rating === 'forgot') run.mistakes.push(name);
          if (['forgot', 'hard'].includes(rating)) s.weak = unique([name, ...s.weak]);
          run.ratings.push(rating);
          run.index++;
          if (run.index < total) phase('front');
          else if (run.mistakes.length) phase('mistakes');
          else finish();
        })
      );
    }
    return;
  }

  const position = run.pos + 1 + ' / ' + run.mistakes.length;
  text('progress', position);
  bar('bar', (100 * (run.pos + 1)) / run.mistakes.length);
  text('counter', 'Câu ' + position);
  const key = name.toLowerCase();
  if (w !== words[0]) {
    const slot = $('span', ui('question'));
    const at = w.example.toLowerCase().indexOf(key);
    slot.textContent = page === 'check' ? key : '______';
    if (at >= 0) ui('question').replaceChildren(w.example.slice(0, at), slot, w.example.slice(at + key.length));
    else ui('question').replaceChildren(slot, ' · ' + w.definition);
    text('hint', 'Nghĩa gợi ý: ' + w.meaning);
  }
  if (page === 'mistakes') {
    const opts = $$('.ans-opt'),
      ans = $('#check-btn');
    const choices = [
      key,
      ...names
        .filter((x) => x !== name)
        .slice(0, 3)
        .map((x) => x.toLowerCase()),
    ];
    let selected;
    opts.forEach((b, i) => {
      if (w !== words[0]) {
        b.dataset.val = choices[(i + run.pos) % 4];
        b.firstElementChild.textContent = b.dataset.val;
      }
      on(b, () => {
        selected = b.dataset.val;
        opts.forEach((o) => {
          o.classList.toggle('lex-selected', o === b);
          o.setAttribute('aria-checked', String(o === b));
          $('.opt-icon', o).textContent = o === b ? 'check_circle' : 'radio_button_unchecked';
        });
      });
    });
    on(ans, () => {
      if (!selected) return notice('Hãy chọn một đáp án.');
      run.pending = { name, choice: selected, ok: selected === key };
      // Keep the question in history while its answer sheet is open.
      run.phase = 'check';
      save();
      go('check', { state: run.pending.ok ? 'correct' : 'incorrect' });
    });
  } else {
    const pending = run.pending || { name, ok: params.get('state') !== 'incorrect', choice: key };
    if (w !== words[0]) {
      text('correct', key);
      text('word', key);
      text('meaning', w.meaning);
      text('ipa', w.ipa + ' · ' + w.pos);
      text('example', '“' + w.example + '”');
      text('translation', w.vi);
    }
    if (!pending.ok) text('other', pending.choice);
    ui('sound').setAttribute('aria-label', 'Nghe phát âm từ ' + key);
    const label = () => {
      const span = $('#ac-subline span');
      if (span) span.textContent = key;
    };
    label();
    on($('#toggle-state-btn'), label);
    on(ui('sound'), () => speak(name));
    let continued = false;
    on($('#continue-btn'), (e) => {
      e.preventDefault();
      if (continued) return;
      continued = true;
      const ok = pending.ok;
      s.schedule[name] = { rating: ok ? 'hard' : 'forgot', due: Date.now() + (ok ? 86400000 : 50000) };
      s.weak = ok ? s.weak.filter((v) => v !== name) : unique([name, ...s.weak]);
      run.answers.push(pending);
      run.pending = null;
      run.pos++;
      if (run.pos < run.mistakes.length) phase('mistakes');
      else finish();
    });
  }
})();
