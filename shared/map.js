(() => {
  const { el, route, hint, button, glyph, detail, icon, reviewWord } = JourneyUI;
  const { topics, topicFor, evidence } = Journey;
  const { $, params, on, link } = Lexico;
  const saved = Vocabulary.unique(Vocabulary.saved());
  const sample = !saved.length;
  const words = sample ? ['Plant', 'Phone', 'Coffee'] : saved;
  const search = $('#map-search');
  const filter = $('#topic-filter');
  const group = name => topics[topicFor(name)]?.label || Vocabulary.find(name).topic;
  for (const label of new Set(words.map(group))) filter.append(new Option(label, label));
  const count = $('#map-count');
  const area = $('.map-results');
  const panel = $('.map-details');
  const toggle = $('#view-toggle-btn');
  const review = $('#map-review');
  let list = params.get('view') === 'list';
  let selected = words.includes(params.get('word')) ? params.get('word') :
    words.find(word => evidence(word).weak) || words[0];
  on(toggle, () => {
    list = !list;
    render();
  });
  on(review, () => reviewWord(selected));
  for (const capture of document.querySelectorAll('[data-map-capture]')) link(capture, 'world');

  function select(name) {
    selected = name;
    for (const node of area.querySelectorAll('[data-word]'))
      node.setAttribute('aria-pressed', String(node.dataset.word === name));
    history.replaceState(null, '', Lexico.url('map', { word: name, view: list ? 'list' : 'graph' }));
    panel.replaceChildren(detail(name, { sample }));
    if (list) {
      panel.querySelector('button').focus({ preventScroll: true });
      panel.scrollIntoView({ block: 'start' });
    }
  }

  function wordButton(name) {
    const node = button(name, () => select(name), list ? 'term' : 'node');
    if (!list && name.length >= 7) node.classList.add('long-label');
    node.dataset.word = name;
    node.title = name;
    const status = sample ? 'Từ mẫu' : evidence(name).level;
    node.setAttribute('aria-pressed', String(selected === name));
    node.setAttribute('aria-label', name + ' · ' + status);
    if (list) {
      const { ipa, meaning } = Vocabulary.find(name);
      const label = el('strong', '', name);
      label.lang = 'en';
      const pronunciation = el('span', '', ipa);
      pronunciation.lang = 'en';
      node.replaceChildren(el('span', 'map-term-label', label,
        el('span', 'map-term-meaning', pronunciation, ' · ' + meaning)),
        el('span', 'map-topic', group(name)));
      node.setAttribute('aria-label', [name, meaning, group(name), status].join(' · '));
    }
    return node;
  }

  function graph(matches) {
    const viewport = el('div', 'viewport');
    viewport.tabIndex = 0;
    viewport.setAttribute('role', 'region');
    viewport.setAttribute('aria-label', 'Bản đồ từ vựng. Kéo hoặc dùng phím mũi tên để di chuyển.');
    const plane = el('div', 'plane');
    viewport.append(plane);
    const clusters = new Map();
    for (const name of matches) {
      const key = group(name);
      if (!clusters.has(key)) clusters.set(key, []);
      clusters.get(key).push(name);
    }
    // Keep positions fixed for this set of results. Selection only changes emphasis.
    const branches = [...clusters].map(([label, members]) => {
      const anchor = members.includes(selected) ? selected : members[0];
      const leaves = members.filter(name => name !== selected).map(wordButton);
      const suggestions = search.value.trim() || filter.value ? [] : Journey.related(anchor)
        .filter(name => !words.includes(name)).slice(0, Math.max(0, 6 - leaves.length));
      leaves.push(...suggestions.map(name => {
        const link = route(name, 'world', { word: name }, 'node suggestion');
        if (name.length >= 7) link.classList.add('long-label');
        link.setAttribute('aria-label', 'Khám phá ' + name);
        const mark = el('span', 'suggestion-mark', '+');
        mark.setAttribute('aria-hidden', 'true');
        link.append(mark);
        return link;
      }));
      return { label, leaves };
    });
    const step = 92;
    const compact = branches.every(({ leaves }) => leaves.length <= 6);
    const hubOffset = compact ? 84 : 113;
    const wing = compact ? 104 : 105;
    const width = Math.ceil(branches.length / 2) * 320;
    const reach = side => Math.max(0, ...branches.filter((_, i) => i % 2 === side)
      .map(({ leaves }) => leaves.length <= 6 ? 0 : Math.ceil(leaves.length / 2) - 1)) * step;
    const center = { x: 160, y: compact ? 190 : 260 + reach(0) };
    const height = compact ? 424 : center.y + 260 + reach(1);
    const positions = [{ ...center, item: wordButton(selected) }];
    const lines = [];
    const connect = (from, to, style = '') =>
      lines.push({ from, to, item: el('span', 'edge' + style) });
    branches.forEach(({ label, leaves }, i) => {
      const x = center.x + Math.floor(i / 2) * 320;
      const direction = i % 2 === 0 ? -1 : 1;
      const junction = { x, y: center.y };
      const hub = { x, y: center.y + direction * hubOffset, item: el('strong', 'hub', label) };
      if (i > 0 && i % 2 === 0) connect({ x: x - 320, y: center.y }, junction);
      connect(junction, hub, ' edge-trunk');
      positions.push(hub);
      // In a small branch the diagonals fan out. Larger branches use a clear
      // central spine with alternating leaves, so no line crosses a label.
      if (leaves.length <= 6) {
        const fan = compact
          ? [[-wing, 30], [wing, 30], [-56, 67], [56, 67], [-wing, -36], [wing, -36]]
          : [[-wing, 44], [wing, 44], [-50, 110], [50, 110], [-wing, -42], [wing, -42]];
        leaves.forEach((item, n) => {
          const [across, outward] = fan[n];
          const point = { x: x + across, y: hub.y + direction * outward, item };
          positions.push(point);
          connect(hub, point, item.matches('button') ? ' edge-saved' : '');
        });
      } else {
        leaves.forEach((item, n) => {
          const y = hub.y + direction * (36 + Math.floor(n / 2) * step);
          const point = { x: x + (n % 2 === 0 ? -wing : wing), y, item };
          positions.push(point);
          connect({ x, y }, point);
          if (n % 2 === 0) connect({ x, y: n === 0 ? hub.y : y - direction * step }, { x, y });
        });
      }
    });
    for (const line of lines) plane.append(line.item);
    for (const point of positions) plane.append(point.item);
    let scale = 1;
    let offsetX = 0;
    let offsetY = 0;
    const minus = glyph('Thu nhỏ', 'remove', () => draw(scale - .2));
    const plus = glyph('Phóng to', 'add', () => draw(scale + .2));
    const reset = button('100%', () => draw(1, true), 'chip');
    reset.setAttribute('aria-label', 'Đặt lại và tìm từ đã chọn');
    function draw(value, recenter = false) {
      const focus = recenter ? positions.find(point => point.item.dataset.word === selected) : {
        x: (viewport.scrollLeft + viewport.clientWidth / 2 - offsetX) / scale,
        y: (viewport.scrollTop + viewport.clientHeight / 2 - offsetY) / scale
      };
      scale = Math.round(value * 10) / 10;
      minus.disabled = scale <= .8;
      plus.disabled = scale >= 1.8;
      reset.textContent = Math.round(scale * 100) + '%';
      // Keep tap targets readable as the distance between nodes changes.
      const horizontal = Math.max(width * scale, viewport.clientWidth);
      const vertical = Math.max(height * scale, viewport.clientHeight);
      offsetX = (horizontal - width * scale) / 2;
      offsetY = (vertical - height * scale) / 2;
      plane.style.width = horizontal + 'px';
      plane.style.height = vertical + 'px';
      for (const { x, y, item } of positions) {
        item.style.left = offsetX + x * scale + 'px';
        item.style.top = offsetY + y * scale + 'px';
      }
      for (const { from, to, item } of lines) {
        item.style.left = offsetX + from.x * scale + 'px';
        item.style.top = offsetY + from.y * scale + 'px';
        item.style.width = Math.hypot(to.x - from.x, to.y - from.y) * scale + 'px';
        item.style.rotate = Math.atan2(to.y - from.y, to.x - from.x) + 'rad';
      }
      viewport.scrollLeft = offsetX + focus.x * scale - viewport.clientWidth / 2;
      viewport.scrollTop = offsetY + focus.y * scale - viewport.clientHeight / 2;
    }
    let start;
    on(viewport, event => {
      if (event.pointerType !== 'mouse' || event.target.closest('button,a')) return;
      start = { x: event.clientX + viewport.scrollLeft, y: event.clientY + viewport.scrollTop };
      viewport.setPointerCapture(event.pointerId);
    }, 'pointerdown');
    on(viewport, event => {
      if (start) viewport.scrollTo(start.x - event.clientX, start.y - event.clientY);
    }, 'pointermove');
    on(viewport, () => { start = null; }, 'lostpointercapture');
    const frame = el('div', 'atlas', viewport, el('div', 'map-zoom', minus, reset, plus));
    area.append(el('section', 'map-graph', frame));
    draw(1, true);
    const instructions = plane.querySelector('.suggestion')
      ? 'Chạm vào một từ để xem chi tiết, hoặc chọn dấu + để khám phá thêm.'
      : 'Chạm vào một từ để xem chi tiết.';
    area.append(hint(instructions));
  }

  function render() {
    area.replaceChildren();
    panel.replaceChildren();
    toggle.replaceChildren(icon(list ? 'hub' : 'list'), list ? 'Sơ đồ' : 'Danh sách');
    const query = search.value.trim().toLowerCase();
    const matches = words.filter(name => (!filter.value || filter.value === group(name)) &&
      (name + ' ' + Vocabulary.find(name).meaning).toLowerCase().includes(query));
    count.textContent = matches.length + (sample ? ' từ mẫu · ' : ' từ đã lưu · ') +
      new Set(matches.map(group)).size + ' chủ đề';
    review.hidden = !matches.length;
    if (!matches.length) {
      area.append(hint('Không có từ phù hợp.'), button('Xóa bộ lọc', () => {
        search.value = filter.value = '';
        render();
        search.focus();
      }));
      return;
    }
    if (!matches.includes(selected)) selected = matches[0];
    if (list) {
      const entries = el('section', 'map-list', ...matches.map(wordButton));
      entries.setAttribute('aria-label', 'Danh sách từ vựng');
      area.append(entries);
    } else graph(matches);
    panel.append(detail(selected, { sample }));
  }
  on(search, render, 'input');
  on(filter, render, 'change');
  render();
})();
