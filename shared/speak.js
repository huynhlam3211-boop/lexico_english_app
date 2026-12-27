(() => {
  const {
    page,
    params,
    $,
    $$,
    ui,
    on,
    tap,
    text,
    bar,
    link,
    go,
    state: s,
    id,
    save,
    complete,
    sheet,
    notice,
    jump,
    speak,
    stop,
    toggle,
    from,
    back,
  } = Lexico;
  const topics = {
    weather: 'Simple Everyday Conversations',
    'meet-friend': 'Meet a New Friend',
    'coffee-shop': 'At a Coffee Shop',
    bookstore: 'At the Bookstore',
    school: 'At School',
    airport: 'At the Airport',
    shopping: 'Going Shopping',
  };
  const dailyName = 'Daily Conversation · Lesson 5';
  const topic = Object.hasOwn(topics, params.get('topic'))
    ? params.get('topic')
    : page === 'detail'
      ? 'coffee-shop'
      : 'daily';
  if (page === 'speaking') {
    on(ui('play'), () => speak("How's the weather?"));
    const xp = 480 + s.speaking.length * 20;
    text('speakXp', xp + ' / ' + Math.max(600, Math.ceil(xp / 600) * 600) + ' XP');
    bar('bar', (100 * xp) / (Math.ceil(xp / 600) * 600));
    return;
  }
  if (page === 'topics') {
    const cards = $$('article'),
      role = ui('roleplay'),
      free = ui('free');
    const active = role.className,
      idle = free.className;
    const choose = (mode) => {
      [role, free].forEach((b, i) => {
        b.className = i === mode ? active : idle;
        b.setAttribute('aria-pressed', String(i === mode));
      });
      for (const card of cards) {
        const a = $('a', card),
          topic = new URL(a.href).searchParams.get('topic');
        link(a, mode ? 'chat' : 'detail', mode ? { topic, mode: 'free' } : { topic });
      }
      s.freeTalk = mode;
      save();
    };
    on(role, () => choose(0));
    on(free, () => choose(1));
    choose(params.get('topic') === 'dialogues' ? 0 : s.freeTalk || 0);
    for (const card of cards) {
      const btn = $('button', card),
        icon = $('span', btn),
        a = $('a', card),
        key = new URL(a.href).searchParams.get('topic');
      function update() {
        const starred = s.favorites.includes(key);
        btn.setAttribute('aria-pressed', String(starred));
        icon.textContent = starred ? 'favorite' : 'favorite_border';
        icon.style.fontVariationSettings = "'FILL' " + Number(starred);
        icon.style.color = starred ? '#ff8200' : 'white';
      }
      update();
      on(btn, () => {
        s.favorites = s.favorites.includes(key) ? s.favorites.filter((t) => t !== key) : [...s.favorites, key];
        update();
        save();
      });
      on(card, (e) => {
        if (!e.target.closest('a,button')) a.click();
      });
    }
    const daily = [dailyName, () => jump('chat', { topic: 'daily', mode: 'free' })];
    const list = () =>
      sheet('Explore Topics', '', [
        ...Object.entries(topics).map(([key, name]) => [
          (s.favorites.includes(key) ? '♥  ' : '') + name,
          () => jump(s.freeTalk ? 'chat' : 'detail', { topic: key, mode: s.freeTalk ? 'free' : 'role' }),
        ]),
        daily,
      ]);
    on(ui('all'), (e) => {
      e.preventDefault();
      list();
    });
    on(ui('history'), () =>
      sheet('Speaking history', '', [
        ...s.speaking.map((r) => [
          (topics[r.topic] || dailyName) + ' · ' + r.date + ' · ' + r.turns + ' replies',
          r.topic === 'daily' ? daily[1] : () => jump('detail', { topic: r.topic }),
        ]),
        ...Object.keys(topics)
          .filter((k) => s.bookmarks['speech-' + k])
          .map((k) => ['★ ' + topics[k], () => jump('detail', { topic: k })]),
        ['Explore Topics', list],
      ])
    );
    if (params.has('all')) list();
    return;
  }
  if (page === 'detail') {
    toggle('speech-' + topic, ui('bookmark'));
    const lines = ['#preview-ai-1', '#preview-user-1', '#preview-ai-2'];
    $$('button[aria-label^="Play"]').forEach((b, i) => on(b, () => speak($(lines[i]).textContent.trim())));
    $$('#vocab-chips button').forEach((b) => on(b, () => speak(b.lastElementChild.textContent.trim())));
    return;
  }
  // Suggested answers work without a microphone. Voice recognition starts only on request.
  const free = params.get('mode') === 'free' || topic === 'daily',
    main = $('main'),
    mic = $('#mic-toggle-btn'),
    chips = $$('#suggested-chips button');
  const scripts = {
    weather: ['What do you usually do when it rains?', 'What weather do you like best?'],
    'coffee-shop': ['Would you like anything to eat with that?', 'How would you like to pay?'],
    'meet-friend': ['How often do you do that?', 'Would you like to meet again tomorrow?'],
    bookstore: ['Would you prefer a paperback or an e-book?', 'Can I help you find anything else?'],
    school: ['Where should we meet?', 'What should we bring?'],
    airport: ['How many bags are you checking in?', 'Do you have your boarding pass?'],
    shopping: ['How does it fit?', 'Would you like to buy it?'],
  };
  const replies = {
    weather: [
      ['Read a book', 'Watch movies', 'Go for a walk'],
      ['Sunny days', 'Snow', 'Cool evenings'],
    ],
    'coffee-shop': [
      ['A sandwich', 'No, thanks', 'A cookie'],
      ['By card', 'Cash', 'Mobile wallet'],
    ],
    'meet-friend': [
      ['Every day', 'On weekends', 'Twice a week'],
      ['Of course', 'Maybe later', 'At noon?'],
    ],
    bookstore: [
      ['A paperback', 'An e-book', 'Either one'],
      ['No, thanks', 'The checkout', 'A gift card'],
    ],
    school: [
      ['At school', 'At the library', 'At my house'],
      ['Our notes', 'A laptop', 'Our books'],
    ],
    airport: [
      ['Just one', 'Two bags', 'None'],
      ['Here it is', 'On my phone', 'I need help'],
    ],
    shopping: [
      ['Just right', 'Too small', 'Too big'],
      ['Yes, please', 'Maybe later', 'No, thanks'],
    ],
  };
  const originalUser = $('#user-msg-1').closest('main > div'),
    originalTutor = $('#ai-msg-2').closest('main > div');
  if (from === 'speaking') link(back, 'speaking');
  else if (topic === 'daily' || (free && from === 'topics')) link(back, 'topics');
  const token = id();
  let turns = 0,
    sec = 84,
    ended = false,
    recognition;
  const playing = () => mic.getAttribute('aria-pressed') === 'true';
  setInterval(() => {
    if (playing() && !ended) text('clock', Lexico.clock(++sec));
  }, 1000);
  function append(template, value) {
    const copy = template.cloneNode(true),
      p = $('p', copy);
    p.removeAttribute('id');
    p.textContent = value;
    const time = $('[data-design-text-token=label-sm]', copy);
    if (time) time.textContent = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    main.append(copy);
    if (!main.style.maxHeight) main.style.maxHeight = Math.max(260, innerHeight - 380) + 'px';
    main.scrollTop = main.scrollHeight;
    if (template === originalTutor) tap(p, () => speak(value));
  }
  function finish() {
    if (!ended) {
      ended = true;
      stop();
      recognition?.stop();
      if (playing()) mic.click();
      if (turns) {
        s.speaking.unshift({ topic, turns, date: Lexico.today(), free });
        s.quests.voice = true;
        if (!free && topic !== 'weather') s.quests.dialogue = true;
        complete(token, 20, { minutes: Math.max(1, Math.round(sec / 60)) });
      }
    }
    const summary = sheet(topics[topic] || dailyName, turns + ' replies · ' + Lexico.clock(sec) + (turns ? ' · +20 XP' : ''), [
      ['Continue Speaking', () => jump('speaking'), true],
      ['Browse Topics', () => jump('topics')],
      ['Try Again', () => jump('chat', { topic, mode: free ? 'free' : 'role' })],
    ]);
    if (turns) LexicoRewards.celebrate(token, summary);
  }
  function reply(message) {
    if (ended) return finish();
    if (!playing()) mic.click();
    append(originalUser, message);
    turns++;
    if (turns === 3) {
      append(originalTutor, 'Great work!');
      finish();
      return;
    }
    const question = free
      ? ['Can you tell me more about that?', 'How does that make you feel?'][turns - 1]
      : scripts[topic][turns - 1];
    append(originalTutor, question);
    if (s.sound) speak(question);
    const suggestions = free
      ? [
          ['I enjoy it', 'It was difficult', 'I would try again'],
          ['Happy', 'A little nervous', 'Quite excited'],
        ][turns - 1]
      : replies[topic][turns - 1];
    chips.forEach((b, i) => {
      b.textContent = suggestions[i];
      b.classList.remove('bg-primary/15', 'border-primary');
      b.classList.add('bg-surface/80', 'border-primary/35');
    });
    $('#suggested-chips').scrollLeft = 0;
  }
  chips.forEach((b) => on(b, () => reply(b.textContent.trim())));
  for (const key of ['#ai-msg-1', '#ai-msg-2', '#user-msg-1'])
    tap($(key), () => speak($(key).innerText.trim().replace(/\s+/g, ' ')));
  const type = () => sheet('Daily Conversation', '', [['Send', (value) => reply(value), true]], 'Nhập câu trả lời');
  function record(fromMenu = false) {
    if (ended) return finish();
    if (recognition) return;
    stop();
    const fallback = () => {
      if (ended || $('dialog[open]:not([aria-label="Conversation options"])')) return;
      if (fromMenu) type();
      else notice('Micro không khả dụng. Chọn câu gợi ý hoặc mở ⋯ để nhập câu trả lời.', 4000);
    };
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Rec) return fallback();
    recognition = new Rec();
    recognition.lang = 'en-US';
    recognition.onresult = (e) => reply(e.results[0][0].transcript);
    recognition.onerror = (e) => {
      if (e.error !== 'aborted') fallback();
    };
    recognition.onend = () => {
      recognition = null;
    };
    recognition.onstart = () => {
      if (!playing()) mic.click();
      notice('Đang nghe…');
    };
    try {
      recognition.start();
    } catch {
      recognition = null;
      fallback();
    }
  }
  on(mic, (e) => {
    if (!playing()) {
      recognition?.stop();
      stop();
    } else if (e.isTrusted) record();
  });
  on(ui('more'), () =>
    sheet('Conversation options', '', [
      ['Speak', () => record(true)],
      ['Type a reply', type],
      ['Nghe lại câu hỏi', () => speak($('main > div:last-child p').textContent.trim())],
      ['Start again', () => jump('chat', { topic, mode: free ? 'free' : 'role' })],
      ['Finish Lesson', finish, true],
    ])
  );
  on(window, () => recognition?.abort(), 'pagehide');
})();
