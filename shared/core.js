// Each exported document remains a normal history entry. Only transient sheets use pushState.
window.Lexico = (() => {
  const page = document.body.dataset.page,
    params = new URLSearchParams(location.search);
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const ui = (key) => $('[data-ui="' + key + '"]');
  const all = (key) => $$('[data-ui="' + key + '"]');
  const text = (key, value) =>
    all(key).forEach((el) => {
      el.textContent = value;
    });
  const bar = (key, pct) =>
    all(key).forEach((el) => {
      el.style.width = Math.max(0, Math.min(100, pct)) + '%';
    });
  const on = (el, fn, type = 'click') => el?.addEventListener(type, fn);
  const tap = (el, fn) => {
    if (!el) return;
    if (!el.matches('a,button,input,textarea,select')) {
      el.dataset.tap = '';
      el.tabIndex = 0;
      el.setAttribute('role', 'button');
      on(
        el,
        (e) => {
          if (e.target === el && ['Enter', ' '].includes(e.key)) {
            e.preventDefault();
            el.click();
          }
        },
        'keydown'
      );
    }
    on(el, fn);
  };
  const url = (name, args = {}) => {
    if (!Object.hasOwn(LexicoRoutes, name)) throw Error('Unknown screen ' + name);
    const q = new URLSearchParams(args).toString();
    return '../' + LexicoRoutes[name] + (q ? '?' + q : '');
  };
  const go = (name, args, replace = false) => location[replace ? 'replace' : 'assign'](url(name, args));
  const link = (a, name, args) => {
    if (a) a.href = url(name, args);
  };
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const clock = (s) => [Math.floor(s / 60), Math.floor(s % 60)].map((n) => String(n).padStart(2, '0')).join(':');
  const today = (d = new Date()) =>
    [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, '0')).join('-');
  const storeKey = 'lexico.prototype.v1';
  function read(key, fallback = null) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  }
  const day = today();
  const state = Object.assign(
    {
      name: 'Huỳnh Lâm',
      daily: 15,
      minutes: 30,
      sound: true,
      reminder: true,
      streak: 7,
      last: day,
      xp: 1280,
      coins: 0,
      awards: {},
      days: {},
      saved: {},
      schedule: {},
      lookups: ['Resilience'],
      bookmarks: {},
      favorites: ['coffee-shop', 'shopping'],
      drafts: {},
      submissions: [],
      listening: [],
      speaking: [],
      quests: {},
      reports: [],
      weak: [],
      cardsToday: 0,
      started: day,
      practiceXp: 420,
    },
    read(storeKey, {})
  );
  let timer;
  function notice(message, ms = 2400) {
    let el = $('.lex-notice');
    if (!el) {
      el = document.createElement('div');
      el.className = 'lex-notice';
      el.setAttribute('role', 'status');
      document.body.append(el);
    }
    el.textContent = message;
    clearTimeout(timer);
    timer = setTimeout(() => el.remove(), ms);
  }
  // An open document must not recreate a profile erased in another tab.
  let staleRecord = false;
  on(window, event => {
    if (event.storageArea === localStorage && (event.key === storeKey || event.key === null) && event.newValue === null) {
      staleRecord = true;
      notice('Dữ liệu ở thẻ khác đã thay đổi. Tải lại để tiếp tục.', 5000);
    }
  }, 'storage');
  function save() {
    if (staleRecord) {
      notice('Tải lại để nhận tiến độ mới trước khi lưu.', 5000);
      return false;
    }
    try {
      localStorage.setItem(storeKey, JSON.stringify(state));
      return true;
    } catch {
      notice('Không thể lưu tiến độ trên trình duyệt này.');
      return false;
    }
  }
  function daily() {
    return (state.days[today()] ||= {
      xp: 0,
      minutes: 0,
      lessons: 0,
      cards: 0,
      words: 0,
      written: 0,
      good: 0,
      attempts: 0,
    });
  }
  function yesterday() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return today(d);
  }
  function currentStreak() {
    return state.last === today() || state.last === yesterday() ? state.streak : 0;
  }
  function complete(token, xp, metrics = {}) {
    if (!token || state.awards[token]) return false;
    const d = daily(),
      key = today();
    // Chests, promotions and badge claims don't count as study days.
    if (metrics.lessons !== 0 && state.last !== key) {
      state.streak = state.last === yesterday() ? state.streak + 1 : 1;
      state.last = key;
    }
    if (metrics.lessons !== 0) {
      try {
        sessionStorage.setItem('lexico.celebration', JSON.stringify({ token, first: !d.lessons }));
      } catch {
        // An unavailable animation cue must never block a saved result.
      }
    }
    state.awards[token] = { xp, date: key };
    state.xp += xp;
    d.xp += xp;
    for (const [k, v] of Object.entries({ lessons: 1, ...metrics })) d[k] = (d[k] || 0) + v;
    save();
    return true;
  }
  const total = (key) => Object.values(state.days).reduce((sum, d) => sum + (d[key] || 0), 0);
  const learned = () => 248 + Object.keys(state.saved).length;
  const score = () => Math.round((100 * (86 + total('good'))) / (100 + total('attempts')));
  const formatXP = () => state.xp.toLocaleString(page === 'home' ? 'vi-VN' : 'en-US');
  function header() {
    all('xp').forEach((el) => {
      el.textContent = formatXP() + (el.textContent.includes('XP') ? ' XP' : '');
    });
    all('streak').forEach((el) => {
      el.textContent = el.textContent.trim().replace(/^\d+/, currentStreak());
    });
    text('learned', learned());
    text('name', state.name);
    all('greeting').forEach((el) => {
      el.textContent = el.textContent.trim().replace('Huỳnh Lâm', state.name);
    });
    if (page === 'practice') text('learnXp', state.practiceXp);
    if (['learn', 'kingdom'].includes(page)) text('xp', state.practiceXp + ' XP');
  }
  const pages = Object.entries(LexicoRoutes);
  const prev = document.referrer ? new URL(document.referrer) : null;
  const from = prev?.origin === location.origin && pages.find(([, p]) => prev.pathname.endsWith('/' + p))?.[0];
  // Follow the origin when a shared destination has more than one valid parent.
  const back = $('header a[aria-label^="Back"], header a[aria-label^="Quay lại"]');
  const parents = {
    profile: ['home'],
    listening: ['home'],
    writing: ['home', 'skills'],
    speaking: ['home'],
    dictionary: ['home', 'mastery', 'dictionary'],
    achievements: ['stats', 'profile'],
    quest: ['kingdom'],
    prompt: ['writing', 'writeTopics'],
    detail: ['topics', 'speaking'],
    chat: ['speaking', 'detail'],
    result: ['writing', 'editor'],
  };
  if (back && parents[page]?.includes(from)) back.href = prev.href;
  if (back)
    on(back, (e) => {
      if (prev && back.href === prev.href && history.length > 1 && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        history.back();
      }
    });
  let modal;
  function closeSheet() {
    if (!modal) return;
    modal.close();
    modal.remove();
    modal = null;
  }
  function sheet(title, description = '', items = [], input) {
    const replacing = !!modal;
    closeSheet();
    const box = (modal = document.createElement('dialog'));
    box.className = 'lex-sheet';
    box.setAttribute('aria-label', title);
    const head = document.createElement('header'),
      x = document.createElement('button');
    head.textContent = title;
    x.textContent = '×';
    x.setAttribute('aria-label', 'Close');
    head.append(x);
    box.append(head);
    const cancel = () => {
      if (history.state?.lexSheet) history.back();
      else closeSheet();
    };
    on(x, cancel);
    on(
      box,
      (e) => {
        e.preventDefault();
        cancel();
      },
      'cancel'
    );
    on(box, (e) => {
      if (e.target === box && e.clientY < box.getBoundingClientRect().top) cancel();
    });
    if (description) {
      const p = document.createElement('p');
      p.textContent = description;
      box.append(p);
    }
    let field;
    if (input) {
      field = document.createElement('input');
      field.placeholder = input;
      field.maxLength = 300;
      box.append(field);
    }
    for (const [label, action, primary] of items) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      if (primary) b.className = 'lex-primary';
      on(b, () => {
        if (field && !field.value.trim()) {
          field.focus();
          return;
        }
        const result = action?.(field?.value.trim());
        if (box === modal && result !== false) cancel();
      });
      box.append(b);
    }
    if (field)
      on(
        field,
        (e) => {
          if (e.key === 'Enter' && !e.isComposing) {
            e.preventDefault();
            $('button.lex-primary', box)?.click();
          }
        },
        'keydown'
      );
    if (!replacing && !history.state?.lexSheet) history.pushState({ lexSheet: true }, '');
    document.body.append(box);
    box.showModal();
    return box;
  }
  const jump = (name, args) => {
    closeSheet();
    go(name, args, true);
  };
  on(window, closeSheet, 'popstate');
  if (history.state?.lexSheet) history.replaceState(null, '');
  // The original dialogs keep their own open/close buttons and animations.
  for (const el of $$('#day-sheet-backdrop,#badge-sheet-backdrop,#goal-modal,#edit-modal')) {
    const observe = new MutationObserver(() => {
      if (!el.hidden && !history.state?.inline) history.pushState({ inline: el.id }, '');
      else if (el.hidden && history.state?.inline === el.id) history.back();
    });
    observe.observe(el, { attributes: true, attributeFilter: ['hidden'] });
    on(
      window,
      () => {
        el.hidden = history.state?.inline !== el.id;
      },
      'popstate'
    );
    on(
      document,
      (e) => {
        if (e.key === 'Escape' && !el.hidden) el.hidden = true;
      },
      'keydown'
    );
    on(el, (e) => {
      if (e.target === el) el.hidden = true;
    });
  }
  if (history.state?.inline) {
    const el = document.getElementById(history.state.inline);
    if (el) el.hidden = false;
  }
  let speaking, clip;
  function speak(value, rate = 1, done) {
    const fallback = () => {
      notice(value, 4000);
      done?.();
    };
    stop();
    const track = window.LexicoAudio?.[value];
    if (typeof track === 'string') {
      clip = new Audio('../shared/audio/' + track);
      clip.playbackRate = rate;
      clip.onended = done || null;
      clip.play().catch((err) => {
        if (err.name !== 'AbortError') fallback();
      });
      return clip;
    }
    if (!window.speechSynthesis || !value) {
      fallback();
      return;
    }
    const utter = (speaking = new SpeechSynthesisUtterance(value));
    utter.lang = 'en-US';
    utter.rate = rate;
    utter.onend = () => {
      if (speaking === utter) done?.();
    };
    utter.onerror = () => {
      if (speaking === utter) fallback();
    };
    speechSynthesis.speak(utter);
  }
  function stop() {
    speaking = null;
    clip?.pause();
    clip = null;
    window.speechSynthesis?.cancel();
  }
  async function mediaURL(path) {
    if (location.protocol === 'file:') return path;
    try {
      const res = await fetch(path);
      if (!res.ok) return path;
      const blob = URL.createObjectURL(await res.blob());
      on(window, () => URL.revokeObjectURL(blob), 'pagehide');
      return blob;
    } catch {
      return path;
    }
  }
  function toggle(key, el, list = state.bookmarks, icons = ['bookmark_border', 'bookmark']) {
    const render = () => {
      const active = !!list[key];
      el.setAttribute('aria-pressed', String(active));
      const icon = $('span', el);
      icon.textContent = icons[+active];
      icon.style.color = active ? '#ff8200' : '';
      icon.style.fontVariationSettings = "'FILL' " + Number(active);
    };
    render();
    on(el, () => {
      list[key] = !list[key];
      render();
      save();
    });
  }
  function resultTime(start) {
    return Math.max(1, Math.round((Date.now() - start) / 60000));
  }
  on(window, stop, 'pagehide');
  on(
    window,
    (e) => {
      if (e.persisted) location.reload();
    },
    'pageshow'
  );
  header();
  return {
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
    url,
    go,
    link,
    id,
    clock,
    today,
    read,
    state,
    save,
    daily,
    complete,
    total,
    learned,
    score,
    get streak() { return currentStreak(); },
    header,
    from,
    back,
    notice,
    sheet,
    jump,
    speak,
    stop,
    toggle,
    resultTime,
    mediaURL,
  };
})();
