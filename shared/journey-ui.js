window.JourneyUI = (() => {
  const { $, state, link, on, page, from, back, speak } = Lexico;
  const main = $('main');
  if (from && from !== page) back.href = document.referrer;
  else if (page === 'simulation' && location.search) link(back, 'simulation');

  function el(tag, style, ...children) {
    const item = document.createElement(tag);
    if (style) item.className = style;
    item.append(...children);
    return item;
  }
  const box = (...children) => el('div', 'stack', ...children);
  const row = (...children) => el('div', 'row', ...children);
  const hint = text => el('p', 'hint', text);
  const english = (tag, value, style) => {
    const item = el(tag, style, value);
    item.lang = 'en';
    return item;
  };
  function icon(name) {
    const item = el('span', 'material-symbols-outlined', name);
    item.setAttribute('aria-hidden', 'true');
    return item;
  }
  function button(label, action, style = 'soft', symbol = '') {
    const b = el('button', style, label);
    b.type = 'button';
    if (symbol) b.prepend(icon(symbol));
    on(b, action);
    return b;
  }
  function glyph(label, symbol, action) {
    const b = button('', action, 'glyph', symbol);
    b.setAttribute('aria-label', label);
    b.title = label;
    return b;
  }
  function route(label, dest, args = {}, style = 'soft', symbol = '') {
    const a = el('a', style, label);
    if (symbol) a.prepend(icon(symbol));
    link(a, dest, args);
    return a;
  }
  function image(name, style) {
    const picture = el('img', style);
    picture.src = '../shared/images/' + name + '.png';
    picture.alt = '';
    return picture;
  }
  function update(content) {
    const changingView = main.childElementCount > 0;
    main.replaceChildren(content);
    window.scrollTo(0, 0);
    const heading = $('h2', main);
    if (changingView && heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }
  function detail(name) {
    const item = Vocabulary.find(name);
    const panel = el('section', 'paper stack',
      row(box(english('h2', item.word), english('p', item.ipa, 'hint')),
        glyph('Nghe ' + name, 'volume_up', () => speak(name))),
      el('strong', 'definition', item.meaning),
      el('div', 'sample', english('p', item.example), hint(item.vi)));
    const key = Journey.topicFor(name);
    if (page === 'world') {
      const actions = box();
      function refresh() {
        if (state.saved[name]) {
          actions.replaceChildren(route('Xem trên bản đồ', 'map', { word: name }, 'primary', 'check_circle'));
        } else {
          const save = button('Lưu vào bản đồ', () => {
            if (Journey.discover(name)) {
              refresh();
              actions.firstElementChild.focus();
              Lexico.notice('Đã lưu ' + name + ' vào sổ từ và bản đồ.');
            }
          }, 'primary', 'bookmark_add');
          actions.append(save);
        }
      }
      refresh();
      panel.append(actions);
    } else {
      const { level, uses } = Journey.evidence(name);
      panel.append(el('strong', 'status', level), hint(uses + ' lượt tự dùng'));
      if (key) panel.append(route('Luyện tại ' + Journey.topics[key].title, 'simulation',
        { scene: key, word: name }, 'primary', 'forum'));
      panel.append(button('Ôn bằng thẻ', () => {
        if (state.review && !state.review.finished && state.review.phase) {
          Lexico.sheet('Bạn đang ôn dở', 'Bắt đầu ôn riêng từ này sẽ thay phiên ôn hiện tại.', [
            ['Tiếp tục phiên cũ', () => Lexico.jump('review'), true],
            ['Ôn riêng ' + name, () => {
              if (!Journey.commit(() => { state.selection = [name]; })) return false;
              Lexico.jump('setup', { mode: 'selection' });
            }]
          ]);
          return;
        }
        if (Journey.commit(() => { state.selection = [name]; })) Lexico.go('setup', { mode: 'selection' });
      }, 'soft', 'style'));
    }
    if (key) {
      const links = Journey.related(name).slice(0, 4).map(term =>
        route(term, state.saved[term] ? 'map' : 'world', { word: term }, 'chip'));
      const phrase = Journey.phrase(name);
      if (phrase) panel.append(english('p', phrase, 'collocation'));
      panel.append(hint('Cùng chủ đề · ' + Journey.topics[key].label), el('div', 'wrap', ...links));
    }
    return panel;
  }
  return { el, box, row, hint, english, icon, button, glyph, route, image, main, update, detail };
})();
