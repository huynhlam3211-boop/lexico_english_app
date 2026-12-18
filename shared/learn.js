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
    tap,
    link,
    go,
    state: s,
    save,
    complete,
    sheet,
    notice,
    jump,
    resultTime,
    read,
    id,
    clock,
    speak,
    stop,
  } = Lexico;
  const key = 'lexico_learn_present_simple_v1';
  const learned = read(key, { video: true });
  const main = 'present-simple';
  const titles = { nouns: 'Nouns & Articles', greetings: 'Greetings & Basics', final: 'Mastery Castle' };
  const topic = Object.hasOwn(titles, params.get('topic')) ? params.get('topic') : main;
  if (page === 'learn') {
    if (learned.practice) {
      text('percent', '75%');
      text('completion', '12 bài · Đã xong 9');
      bar('categoryBar', 75);
    }
    // The map and the course list share the same Learn section.
    const cards = $$('.category-card');
    [
      'present simple articles nouns grammar village kingdom',
      'dictionary words flashcards',
      'speaking sound stress',
      'conversation daily',
    ].forEach((v, i) => {
      cards[i].dataset.category += ' ' + v;
    });
    on(
      $('#lesson-search'),
      (e) => {
        if (e.key === 'Enter') cards.find((c) => !c.hidden)?.click();
      },
      'keydown'
    );
  }
  if (page === 'kingdom') {
    const next = $('#preview-cta');
    const completed = {
      verbs: s.quests.words,
      stress: s.quests.voice,
      dialogues: s.quests.dialogue,
      final: s.quests.final,
    };
    const stages = {
      verbs: [
        learned.practice,
        'Vocabulary Forest',
        'Everyday Verbs',
        'review',
        'Hoàn thành Present Simple để mở khóa.',
      ],
      stress: [
        s.quests.words,
        'Pronunciation Mountain',
        'Word Stress & Rhythm',
        'speaking',
        'Ôn xong một lượt từ vựng để mở khóa.',
      ],
      dialogues: [
        s.quests.voice,
        'Conversation Town',
        'Daily Dialogues',
        'topics',
        'Hoàn thành một lượt luyện nói để mở khóa.',
      ],
      final: [s.quests.dialogue, 'Mastery Castle', 'Final Challenge', 'practice', 'Hoàn thành một bài nhập vai để mở khóa.'],
    };
    for (const b of $$('.kingdom-node')) {
      const k = b.dataset.lesson,
        stage = stages[k];
      if (stage?.[0]) {
        b.classList.remove('node-locked', 'bg-subtle-surface', 'text-on-surface-variant');
        b.classList.add('node-completed', 'bg-primary', 'text-surface');
        b.setAttribute('aria-label', stage[2]);
        $('span', b).textContent = completed[k] ? 'check' : 'play_arrow';
      }
      on(b, () => {
        if (k.startsWith('chest')) {
          const ready = k === 'chest-1' ? learned.practice : s.quests.voice;
          if (!ready)
            return notice(
              k === 'chest-1'
                ? 'Hoàn thành Present Simple để mở rương này.'
                : 'Hoàn thành một lượt luyện nói để mở rương này.'
            );
          if (s.awards[k]) return notice('Phần thưởng đã nhận · ' + s.coins + ' Coins');
          s.coins += 50;
          complete(k, 0, { lessons: 0 });
          notice('+50 Coins');
          return;
        }
        if (stage && !stage[0]) {
          notice(stage[4]);
          return;
        }
        if (stage) {
          $('#preview-region').textContent = stage[1];
          $('#preview-title').textContent = stage[2];
          const percent = completed[k] ? '100%' : '0%';
          $('#preview-cta-text').textContent = completed[k] ? 'Review' : 'Start Lesson';
          $('#preview-progress-text').textContent = percent + ' done';
          $('#preview-progress-bar').style.width = percent;
          $('#preview-duration').textContent = '5 min';
          $('#preview-xp').textContent = k === 'verbs' ? '+4 XP / card' : k === 'final' ? '+40 XP' : '+20 XP';
        }
        if (k === main) link(next, 'quest');
        else link(next, stage?.[3] || 'practice', { topic: k });
      });
    }

    let latest = main;
    for (const [stage, [unlocked]] of Object.entries(stages)) {
      if (!unlocked) break;
      latest = stage;
    }
    const currentLesson = $('.kingdom-node[data-lesson="' + latest + '"]');
    currentLesson.click();

    // Center the lesson in the visible map area between the header and preview.
    on(window, () => {
      requestAnimationFrame(() => {
        const mapTop = $('header').parentElement.offsetHeight;
        const mapBottom = $('#lesson-preview-card').getBoundingClientRect().top;
        const { top, height } = currentLesson.getBoundingClientRect();
        const center = (mapTop + mapBottom) / 2;
        window.scrollTo({ top: window.scrollY + top + height / 2 - center, behavior: 'instant' });
      });
    }, 'pageshow');
  }
  if (page === 'video') {
    const slider = $('#video-timeline'),
      time = $('#video-time'),
      player = $('#video-player-box');
    const play = $('#bar-play-btn'),
      mute = $('#mute-btn'),
      speed = $('#speed-btn'),
      caption = $('#caption-overlay span');
    const notes = $$('#panel-transcript > div');
    const cues = [
      [0, 'Welcome to Grammar Village. Today, we will talk about the Present Simple.'],
      [12, $('p', notes[0]).textContent.trim()],
      [27, 'Listen to these examples. I read every morning. They walk to school. We work on Saturdays.'],
      [
        44,
        'What do these actions have in common? They happen regularly. Try saying one sentence about your morning.',
      ],
      [61, 'Often, usually, always and every day are useful time markers. I usually have breakfast at seven.'],
      [
        80,
        'You can also use this tense for facts. The sun rises in the east. Water boils at a hundred degrees Celsius.',
      ],
      [98, $('p', notes[1]).textContent.trim()],
      [117, 'Now make it negative. I do not drink coffee at night. In conversation, we often say, I don’t.'],
      [134, 'For questions with I, you, we, or they, start with do. Do you have breakfast every morning?'],
      [151, 'Listen and repeat. Do they study English? Yes, they do. They study every evening.'],
      [168, 'The next rule is for the third person singular. Listen carefully to the verb ending.'],
      [185, $('p', notes[2]).textContent.trim()],
      [203, 'For a verb ending in a consonant and Y, change Y to I E S. I study. She studies.'],
      [220, 'In negative sentences, use does not and the base verb. She does not study on Sundays.'],
      [239, 'Ask a question with does. Does he play guitar on weekends? Remember, play stays in its base form.'],
      [257, 'Schedules also use this tense. The train leaves at seven thirty. What time does your class start?'],
      [
        275,
        'Let’s review. Use the Present Simple for habits, facts and schedules. Check the subject before choosing a verb.',
      ],
      [290, 'Great work. Continue to Theory for more examples.'],
    ];
    const media = $('#lesson-media');
    let cue = -1,
      position = +slider.value;
    // Simple static servers may ignore Range requests. A local Blob keeps the timeline seekable.
    const source = media.getAttribute('src');
    const ready = Lexico.mediaURL(source).then((url) => {
      media.src = url;
      media.preload = 'auto';
      media.currentTime = position;
    });
    const rate = () => parseFloat(speed.textContent);
    function render() {
      const secs = media.readyState ? media.currentTime : position;
      slider.value = Math.floor(secs);
      time.textContent = clock(secs);
      const n = cues.findLastIndex((c) => secs >= c[0]);
      if (cue !== n) {
        cue = n;
        caption.textContent = cues[n][1];
      }
    }
    function icons() {
      const icon = media.paused ? 'play_arrow' : 'pause';
      $('#center-play-icon').textContent = icon;
      $('#bar-play-icon').textContent = icon;
    }
    function changePlay() {
      if (!media.paused) return media.pause();
      ready
        .then(() => media.play())
        .catch((e) => {
          if (e.name !== 'AbortError') notice('Mở bản chép lời để đọc nội dung bài học.');
        });
    }
    on(media, icons, 'play');
    on(media, icons, 'pause');
    on(
      media,
      () => {
        media.hidden = false;
      },
      'playing'
    );
    on(media, render, 'timeupdate');
    on(window, () => media.pause(), 'pagehide');
    on(play, changePlay);
    on($('#center-play-btn'), changePlay);
    on(mute, () => {
      media.muted = !media.muted;
      $('#mute-icon').textContent = media.muted ? 'volume_off' : 'volume_up';
    });
    on(speed, () => {
      media.playbackRate = rate();
    });
    function seek(seconds) {
      position = seconds;
      media.currentTime = position;
      render();
    }
    on(slider, () => seek(+slider.value), 'input');
    notes.forEach((n, i) =>
      tap(n, () => {
        seek([12, 98, 185][i]);
        if (media.paused) changePlay();
      })
    );
    on($('#fullscreen-btn'), async () => {
      if (player.classList.contains('lex-wide')) {
        player.classList.remove('lex-wide');
        return;
      }
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await player.requestFullscreen();
      } catch {
        player.classList.toggle('lex-wide');
      }
    });
    on(
      document,
      (e) => {
        if (e.key === 'Escape') player.classList.remove('lex-wide');
      },
      'keydown'
    );
  }
  if (page === 'victory' && s.grammarResult) {
    const r = s.grammarResult;
    text('accuracy', r.pct + '%');
    text('points', '+' + r.xp + ' XP');
    text('time', r.time + ' min');
    if (r.topic !== main) {
      for (const n of $$('main span,main strong')) {
        const label = n.textContent.trim();
        if (label === 'Present Simple') n.textContent = titles[r.topic];
        if (label === 'Vocab Forest') n.textContent = r.topic === 'final' ? 'Kingdom' : 'Present Simple';
        if (label === 'Đã mở chặng mới') n.textContent = 'Hoàn thành nhiệm vụ!';
      }
      if (r.topic === 'final') $('main strong').parentElement.lastChild.textContent = '.';
    }
    link(ui('retry'), 'practice', { topic: r.topic, retry: 1 });
    if (!r.errors.length)
      on(ui('retry'), (e) => {
        e.preventDefault();
        sheet('Review Mistakes', '100% · Bạn trả lời đúng tất cả.', [
          ['Review Lesson', () => jump('practice', { topic: r.topic })],
          ['Continue Adventure', () => jump('kingdom'), true],
        ]);
      });
  }
  if (page === 'lessonDone') {
    if (s.dailyResult) {
      text('count', s.dailyResult.count + ' / ' + s.dailyResult.count);
      text('points', '+' + s.dailyResult.xp + ' XP');
    }
    link(ui('retry'), 'lesson', { restart: 1 });
  }
  if (!['practice', 'lesson'].includes(page)) return;
  const general = page === 'lesson';
  const everyday = [
    ['Please ___ the window before you leave.', 'close|wear|write|send', 'Vui lòng đóng cửa sổ trước khi bạn đi.'],
    ['Can I ___ your pen for a minute?', 'buy|borrow|build|break', 'Cho tôi mượn bút của bạn một chút nhé?'],
    ['I usually ___ the bus to work.', 'go|move|take|useful', 'Tôi thường đi xe buýt đến chỗ làm.'],
    ['Let’s ___ for lunch tomorrow.', 'hear|meet|learn|read', 'Ngày mai mình gặp nhau ăn trưa nhé.'],
    [
      'Could you ___ this email to Anna?',
      'cut|wear|openly|forward',
      'Bạn có thể chuyển tiếp email này cho Anna không?',
    ],
    [
      'We had to ___ the meeting to next Tuesday afternoon.',
      'postpone|cancel|attend|confirm',
      'Chúng tôi phải dời cuộc họp sang chiều thứ Ba tuần tới.',
    ],
    ['Remember to ___ your tickets in advance.', 'sell|book|forget|draw', 'Hãy nhớ đặt vé trước.'],
    ['We need to ___ a decision today.', 'do|put|make|sit', 'Chúng ta cần đưa ra quyết định hôm nay.'],
    ['I will ___ you back after lunch.', 'speak|ask|talk|call', 'Tôi sẽ gọi lại cho bạn sau bữa trưa.'],
    ['Could you ___ that again, please?', 'repeatable|say|tell|listen', 'Bạn vui lòng nói lại được không?'],
  ];
  const nounSet = [
    ['I ate ___ apple.', 'a|an|many|two', 1, 'Dùng an trước một âm nguyên âm.'],
    ['She has two ___.', 'cat|cats|a cat|an cat', 1, 'Dùng danh từ số nhiều sau two.'],
    ['___ moon looks bright.', 'A|An|The|Two', 2, 'Dùng the cho một sự vật duy nhất.'],
  ];
  const greetings = [
    ['Good ___! It is 8 a.m.', 'morning|night|evening|afternoon', 0, 'Dùng good morning để chào trước buổi trưa.'],
    ['Nice to ___ you.', 'go|speak|meet|ask', 2, 'Nice to meet you là lời chào khi gặp ai lần đầu.'],
    ['How ___ you today?', 'is|are|do|be', 1, 'Dùng are với chủ ngữ you.'],
  ];
  const make = ([line, words, a, explanation], n) => {
    const [before, after] = line.split('___'),
      options = words.split('|');
    return { before, after, options, correct: options[a], explanation, num: n + 1 };
  };
  const grammar = general
    ? []
    : [
        make(['I ___ tea every morning.', 'drink|drinks|drank|drinking', 0, 'Dùng động từ nguyên mẫu với chủ ngữ I.'], 0),
        ...window.grammarQuestions,
      ];
  const lists = {
    nouns: nounSet.map(make),
    greetings: greetings.map(make),
    final: [...nounSet.map(make), ...greetings.map(make), ...grammar],
  };
  const questions = general
    ? everyday.map(([line, words, vi], i) => make([line, words, [0, 1, 2, 1, 3, 0, 1, 2, 3, 1][i], vi], i))
    : lists[topic] || grammar;
  const sessionKey = general ? 'everyday' : 'grammar';
  const retry = params.has('retry') && s.grammarResult?.topic === topic && s.grammarResult.errors.length;
  const start = general && !params.has('restart') && !s.dailyResult ? 5 : 0;
  const fresh = () => ({
    token: id(),
    topic,
    start: Date.now(),
    hearts: 5,
    selected: general && start === 5 ? 0 : -1,
    pos: start,
    errors: [],
    order: retry ? s.grammarResult.errors : questions.map((_, i) => i),
  });
  let run = s[sessionKey];
  if (
    !run ||
    run.topic !== topic ||
    run.finished ||
    ((params.has('restart') || params.has('retry')) && !history.state?.started)
  )
    run = fresh();
  history.replaceState({ started: true }, '');
  const buttons = $$(general ? '[role=radio]' : '.option-btn');
  const check = general ? ui('check') : $('#check-btn'),
    next = $('#continue-btn');
  const orig = buttons[general ? 1 : 0].className,
    selectedStyle = buttons[general ? 0 : 1].className;
  const tick = general && buttons[0].lastElementChild;
  const slot = general ? $('span', ui('question')) : $('#blank-slot');
  const prompt = general ? ui('question') : $('#question-prompt');
  const current = () => questions[run.order[run.pos]];
  function persist() {
    s[sessionKey] = run;
    save();
  }
  function render() {
    const q = current(),
      ok = q.options[run.selected] === q.correct;
    const pct = (100 * (run.pos + 1)) / run.order.length;
    if (general) {
      text('progress', run.pos + 1 + ' / ' + run.order.length);
      bar('bar', pct);
      text('hearts', run.hearts);
      text('hint', q.explanation);
      check.textContent = run.checked ? 'Tiếp tục' : 'Kiểm tra';
    } else {
      $('#hearts-count').textContent = run.hearts;
      $('#question-progress-label').textContent = 'Câu ' + (run.pos + 1) + ' / ' + run.order.length;
      $('#question-progress-bar').style.width = pct + '%';
      check.hidden = !!run.checked;
      next.hidden = !run.checked;
      const banner = $('#feedback-banner');
      banner.hidden = !run.checked;
      banner.classList.toggle('lex-wrong', !ok);
      banner.classList.toggle('lex-correct', ok);
      $('#feedback-title').textContent = ok
        ? 'Chính xác! Làm tốt lắm.'
        : 'Chưa đúng. Đáp án đúng: "' + q.correct + '"';
      $('#feedback-icon').textContent = ok ? 'check_circle' : 'error';
      $('#feedback-icon').style.color = ok ? '#10b981' : '#ef4444';
      $('#feedback-explanation').textContent = q.explanation;
    }
    slot.textContent = run.checked ? q.correct : general ? '________' : q.options[run.selected] || '___';
    prompt.replaceChildren(q.before, slot, q.after);
    buttons.forEach((b, i) => {
      const sel = run.selected === i,
        right = q.options[i] === q.correct;
      b.className = sel ? selectedStyle : orig;
      b.setAttribute(general ? 'aria-checked' : 'aria-pressed', String(sel));
      const label = $('[data-design-text-token="card-title"]', b);
      label.textContent = (general ? 'ABCD'[i] + '. ' : '') + q.options[i];
      if (general) {
        if (sel) b.append(tick);
        else if (tick.parentNode === b) tick.remove();
      } else {
        b.dataset.option = q.options[i];
        const icon = $('.option-check', b),
          letter = $('.option-letter', b);
        icon.style.color = sel ? '#ff8200' : 'transparent';
        icon.textContent = 'radio_button_checked';
        letter.style.background = sel ? '#ff8200' : '#f1f5f9';
        letter.style.color = sel ? 'white' : '#334155';
        if (run.checked && (sel || right)) {
          icon.textContent = right ? 'check_circle' : 'cancel';
          icon.style.color = right ? '#10b981' : '#ef4444';
          b.classList.add(right ? 'option-3d-correct' : 'option-3d-wrong');
        }
      }
      if (run.checked && (right || sel)) b.classList.add(right ? 'lex-correct' : 'lex-wrong');
    });
    persist();
  }
  function advance() {
    if (run.finished) return;
    if (!run.hearts) {
      sheet('Hết lượt', 'Ôn lại và thử lại với 5 tim.', [
        [
          'Thử lại',
          () => {
            run = fresh();
            render();
          },
          true,
        ],
        ['Học tập', () => jump('kingdom')],
      ]);
      return;
    }
    if (run.pos + 1 < run.order.length) {
      run.pos++;
      run.selected = -1;
      run.checked = false;
      render();
      return;
    }
    run.finished = true;
    const count = run.order.length,
      good = count - run.errors.length,
      xp = general ? 40 : retry ? 0 : topic === 'nouns' ? 35 : topic === 'greetings' ? 30 : 40;
    const r = {
      topic,
      errors: run.errors,
      xp,
      count,
      pct: Math.round((100 * good) / count),
      time: resultTime(run.start),
    };
    if (general) s.dailyResult = r;
    else {
      s.grammarResult = r;
      s.practiceXp += xp;
      if (topic === 'final') s.quests.final = true;
      if (topic === main && !retry && good === count) s.perfect = (s.perfect || 0) + 1;
      if (topic === main) {
        s.quests.grammar = true;
        localStorage.setItem(key, JSON.stringify({ video: true, theory: true, practice: true, xpAdded: 40 }));
      }
    }
    complete(run.token, xp, { good, attempts: count, minutes: r.time });
    go(general ? 'lessonDone' : 'victory');
  }
  buttons.forEach((b, i) =>
    on(b, () => {
      if (!run.checked) {
        run.selected = i;
        render();
      }
    })
  );
  on(check, (e) => {
    e.preventDefault();
    if (run.checked) return advance();
    if (run.selected < 0) return notice(general ? 'Hãy chọn một đáp án.' : 'Hãy chọn một đáp án trước.');
    run.checked = true;
    const q = current(),
      ok = q.options[run.selected] === q.correct;
    if (!ok) {
      run.errors.push(run.order[run.pos]);
      run.hearts--;
    }
    if (general) notice(ok ? 'Chính xác!' : 'Đáp án: ' + q.correct);
    render();
  });
  on(next, advance);
  on(ui('sound'), () => {
    const q = current();
    speak(q.before + q.correct + q.after);
  });
  on(ui('tip'), () =>
    sheet('Xem mẹo ghi nhớ', current().explanation + '\n' + current().before + current().correct + current().after)
  );
  on(ui('report'), () =>
    sheet(
      'Báo cáo lỗi',
      '',
      [
        [
          'Lưu',
          (v) => {
            s.reports.push({ question: run.pos + 1, description: v });
            save();
            notice('Đã lưu báo cáo');
          },
          true,
        ],
      ],
      'Mô tả lỗi'
    )
  );
  render();
})();
