(() => {
  const {
    page,
    params,
    $,
    $$,
    ui,
    text,
    bar,
    on,
    go,
    link,
    id,
    clock,
    state: s,
    save,
    complete,
    sheet,
    jump,
    speak,
    toggle,
    resultTime,
  } = Lexico;
  const lessons = ListeningLessons;
  const unit = Object.hasOwn(lessons, params.get('unit')) ? params.get('unit') : 'coffee';
  const info = lessons[unit],
    args = { unit };
  const pictures = { coffee: 'listening-3', airport: 'listening-4', school: 'listening-5' };
  function showPicture(pic, key) {
    if (!pictures[key]) return;
    pic.src = '../shared/images/' + pictures[key] + '.png';
    pic.alt = lessons[key].title;
  }
  const pages = ['choice', 'blank', 'dictation', 'ordering', 'choice'],
    sources = ['mc1', 'fill', 'dictation', 'order', 'mc5'];
  const start = (order = [0, 1, 2, 3, 4], review = false) => ({
    id: id(),
    unit,
    start: Date.now(),
    hearts: 5,
    order,
    review,
    answers: {},
    pos: 0,
  });
  const destination = (n) => ({ unit, q: n + 1 });
  const weekly = Math.min(5, 3 + s.listening.filter((r) => !r.review).length);
  let run = s.listen;
  if (page === 'listening') {
    on(ui('history'), () => {
      const items = s.listening.map((r) => [
        lessons[r.unit].title + ' · ' + r.good + '/' + r.order.length,
        () => jump('listenDone', { unit: r.unit, run: r.id }),
      ]);
      for (const [u, l] of Object.entries(lessons))
        if (s.bookmarks['audio-' + u]) items.unshift(['★ ' + l.title, () => jump('listenIntro', { unit: u })]);
      if (!items.length) items.push(['Airport Check-in · B1', () => jump('listenIntro', { unit: 'airport' })]);
      sheet('Lịch sử luyện nghe', '', items);
    });
    text('progress', weekly + '/5 bài');
    bar('bar', weekly * 20);
    if (run) {
      const next = run.order[run.pos] ?? 0;
      const active = lessons[run.unit];
      text('title', active.title);
      text('resumeLevel', active.level);
      text('resumeInfo', active.duration + ' phút · ' + run.order.length + ' câu');
      showPicture(ui('resumeImage'), run.unit);
      const percent = run.finished ? 100 : Math.round((100 * run.pos) / run.order.length);
      text('percent', percent + '%');
      bar('lessonBar', percent);
      if (!run.finished) link(ui('resume'), pages[next], { unit: run.unit, q: next + 1 });
      else link(ui('resume'), 'listenIntro', { unit: run.unit });
      for (const card of $$('main a:has(img)')) {
        const key = new URL(card.href).searchParams.get('unit') || 'coffee';
        const label = $('h3 + div', card).lastElementChild,
          icon = card.lastElementChild;
        if (s.listening.some((r) => r.unit === key && !r.review)) {
          label.textContent = 'Hoàn thành';
          icon.textContent = 'check_circle';
          label.style.color = '#065f46';
          icon.style.color = '#10b981';
        } else if (run.unit === key && !run.finished) {
          label.textContent = 'Đang học';
          icon.textContent = 'play_circle';
          label.style.color = '#9a3412';
          icon.style.color = '#ff8200';
        }
      }
    }
    return;
  }
  if (page === 'listenIntro') {
    toggle('audio-' + unit, $('#bookmark-btn'));
    if (unit !== 'coffee') {
      text('title', info.title);
      text('translation', info.vi);
      text('category', info.category);
      text('level', 'Trình độ ' + info.level);
      text('duration', info.duration + ' phút');
      text('goal1', 'Hiểu đoạn hội thoại · ' + info.vi + '.');
      showPicture($('main img'), unit);
    }
    const resume = run && !run.finished && run.unit === unit;
    const first = resume ? run.order[run.pos] : 0;
    link(ui('start'), pages[first], destination(first));
    on(ui('start'), () => {
      if (!resume) {
        s.listen = start();
        save();
      }
    });
    return;
  }
  if (page === 'listenDone') {
    const r = s.listening.find((v) => v.id === params.get('run')) || s.listening[0];
    if (r) {
      const size = r.order.length;
      text('accuracy', Math.round((100 * r.good) / size) + '%');
      text('correct', r.good + '/' + size);
      text('wrong', size - r.good + '/' + size);
      text('time', clock(r.secs));
      text('progress', weekly + '/5 bài');
      bar('bar', weekly * 20);
      const t = performance.now();
      function frames(now) {
        const x = Math.min(1, (now - t) / 340);
        $('#xp-counter').textContent = '+' + Math.round(x * r.xp) + ' XP';
        if (x < 1) requestAnimationFrame(frames);
      }
      requestAnimationFrame(frames);
    }
    on(ui('retry'), (e) => {
      e.preventDefault();
      const wrong = r ? r.order.filter((k) => !r.answers[k]?.ok) : [4];
      s.listen = start(wrong.length ? wrong : [0, 1, 2, 3, 4], true);
      s.listen.unit = r?.unit || unit;
      save();
      const n = s.listen.order[0];
      go(pages[n], { q: n + 1, unit: s.listen.unit });
    });
    return;
  }
  const isFeedback = page === 'audioFeedback';
  const n = isFeedback
    ? Math.max(0, sources.indexOf(params.get('from')))
    : page === 'choice' && params.get('q') === '5'
      ? 4
      : pages.indexOf(page);
  const multiple = n === 0 || n === 4;
  const options = n === 4 ? info.last : info.first,
    transcript = info.tracks[n],
    translation = info.viTracks[n];
  const correct = [info.first[2], info.blank, transcript, transcript, info.last[1]][n];
  const tidy = (value) =>
    value
      .toLowerCase()
      .replace(/[’']/g, '')
      .replace(/[.,?!“”"]/g, '')
      .trim()
      .replace(/\s+/g, ' ');
  // Revisiting a finished exercise with browser Back must never grant the same XP twice.
  const previous = s.listening.find((r) => r.id === history.state?.listeningId);
  if (previous && !isFeedback) {
    run = start([n], true);
  } else if (!run || run.unit !== unit || !run.order.includes(n) || (run.finished && !isFeedback)) {
    run = start([0, 1, 2, 3, 4].slice(n));
  }
  history.replaceState({ ...history.state, listeningId: previous?.id || run.id }, '');
  text('title', info.title);
  text('hearts', run.hearts);
  link($('header a'), 'listenIntro', args);
  if (isFeedback) {
    const answer = run.answers[n] || { ok: params.get('state') !== 'incorrect', value: correct };
    const setDetails = () => {
      const wrong = $('#fb-xp').hidden;
      if (!(n === 0 && unit === 'coffee'))
        $('#fb-explanation').textContent = wrong ? 'Hãy nghe lại và chú ý đến cụm “' + correct + '”.' : translation;
      if (run.review) $('#fb-xp').hidden = true;
      text('correct', correct);
    };
    $('#bg-progress-label').textContent = n + 1 + '/5';
    bar('bar', (n + 1) * 20);
    $('#bg-question').textContent = multiple
      ? options[0]
      : ['', 'Điền vào chỗ trống', 'Nghe chép chính tả', 'Sắp xếp câu'][n];
    const label = (value) => 'ABCD'[options.indexOf(value) - 1] + '. ' + value;
    text('optionA', multiple ? label(answer.value === options[1] ? options[2] : options[1]) : translation);
    text('optionB', multiple ? label(answer.value) : answer.value);
    $('#fb-transcript').textContent = '“' + transcript + '”';
    $('#fb-translation').textContent = translation;
    setDetails();
    on($('#toggle-state-btn'), setDetails);
    on(ui('replay'), () => speak(transcript));
    const next = run.order[run.order.indexOf(n) + 1];
    const btn = $('#continue-btn');
    link(btn, next === undefined ? 'listenDone' : pages[next], next === undefined ? args : destination(next));
    on(btn, (e) => {
      e.preventDefault();
      if (run.finished) return go('listenDone', { unit, run: run.id }, true);
      run.answers[n] = answer;
      s.listen = run;
      if (next !== undefined) {
        run.pos = run.order.indexOf(next);
        save();
        go(pages[next], destination(next), true);
        return;
      }
      run.good = run.order.filter((k) => run.answers[k]?.ok).length;
      run.xp = run.review ? 0 : run.good * 10;
      run.secs = Math.max(1, Math.floor((Date.now() - run.start) / 1000));
      run.finished = true;
      s.listening.unshift(run);
      s.listening = s.listening.slice(0, 30);
      complete(run.id, run.xp, { minutes: resultTime(run.start), good: run.good, attempts: run.order.length });
      go('listenDone', { unit, run: run.id }, true);
    });
    return;
  }
  const play = $('#play-btn'),
    icon = $('#play-icon'),
    audio = new Audio();
  const ready = Lexico.mediaURL('../shared/audio/' + LexicoAudio[transcript]).then((src) => {
    audio.src = src;
  });
  const show = () => {
    icon.textContent = audio.paused ? 'play_arrow' : 'pause';
    $('#audio-card').classList.toggle('playing', !audio.paused);
  };
  const begin = () =>
    ready
      .then(() => audio.play())
      .catch((err) => {
        if (err.name !== 'AbortError') Lexico.notice(transcript);
      });
  on(play, () => (audio.paused ? begin() : audio.pause()));
  on($('#replay-btn') || ui('replay'), () => {
    audio.currentTime = 0;
    begin();
  });
  on(audio, show, 'play');
  on(audio, show, 'pause');
  const timeline = ui('clock')?.parentElement.previousElementSibling;
  const waves = $$('.wave-bar');
  on(
    audio,
    () => {
      if (!Number.isFinite(audio.duration)) return;
      const progress = audio.currentTime / audio.duration;
      text('clock', clock(audio.currentTime));
      text('length', clock(Math.ceil(audio.duration)));
      if (timeline) timeline.firstElementChild.style.width = 100 * progress + '%';
      waves.forEach((el, i) => {
        el.style.backgroundColor = i < progress * waves.length ? '#ff8200' : '#ffd099';
      });
    },
    'timeupdate'
  );
  if (timeline) {
    timeline.tabIndex = 0;
    timeline.setAttribute('role', 'slider');
    timeline.setAttribute('aria-label', 'Thời gian phát');
    timeline.style.cursor = 'pointer';
    on(
      audio,
      () => timeline.setAttribute('aria-valuenow', Math.round((100 * audio.currentTime) / audio.duration)),
      'timeupdate'
    );
    on(
      timeline,
      (e) => {
        if (!Number.isFinite(audio.duration) || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
        e.preventDefault();
        audio.currentTime = Math.min(
          audio.duration,
          Math.max(0, audio.currentTime + (e.key === 'ArrowLeft' ? -0.5 : 0.5))
        );
      },
      'keydown'
    );
  }
  on(timeline, (e) => {
    if (!Number.isFinite(audio.duration)) return;
    const rect = timeline.getBoundingClientRect();
    audio.currentTime = (audio.duration * (e.clientX - rect.left)) / rect.width;
  });
  on(window, () => audio.pause(), 'pagehide');
  $$('.speed-btn').forEach((b) =>
    on(b, () => {
      audio.playbackRate = parseFloat(b.textContent);
    })
  );
  const slow = $('#slow-btn') || ui('slow');
  on(slow, () => {
    audio.playbackRate = audio.playbackRate === 1 ? 0.75 : 1;
    slow.classList.toggle('lex-selected', audio.playbackRate < 1);
    begin();
  });
  let value = '';
  if (multiple) {
    $('#question-text').textContent = options[0];
    $$('.option-card').forEach((b, i) => {
      b.firstElementChild.textContent = 'ABCD'[i] + '. ' + options[i + 1];
      on(b, () => {
        value = options[i + 1];
      });
    });
  } else if (page === 'blank') {
    const p = ui('question'),
      slot = $('span', p),
      [a, b] = transcript.split(info.blank);
    p.replaceChildren('“' + a, slot, b + '”');
    $('#hint-text').textContent = info.hint;
  } else if (page === 'dictation') $('#hint-text').textContent = info.dictHint;
  else {
    const tokens = transcript.replace(/[.,?!]/g, '').split(' ');
    const chips = $$('.bank-chip');
    if (unit !== 'coffee')
      chips.forEach((b, i) => {
        b.textContent = b.dataset.word = tokens[[6, 4, 0, 2, 1, 3, 5][i]];
      });
  }
  const submit = $('#check-btn');
  on(submit, () => {
    if (page === 'blank') value = $('#blank-input').value;
    if (page === 'dictation') value = $('#dictation-input').value;
    if (page === 'ordering')
      value = $$('.chosen-chip')
        .map((c) => c.firstElementChild.textContent)
        .join(' ');
    if (!value.trim()) return;
    const ok = tidy(value) === tidy(correct);
    run.pos = run.order.indexOf(n);
    run.answers[n] = { ok, value: value.trim() };
    run.hearts = Math.max(0, 5 - Object.values(run.answers).filter((a) => !a.ok).length);
    s.listen = run;
    save();
    go('audioFeedback', { unit, from: sources[n], state: ok ? 'correct' : 'incorrect' });
  });
})();
