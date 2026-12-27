(() => {
  const { el, box, row, english, hint, route, image, glyph, button, update, icon } = JourneyUI;
  const { topics, sessions, recommend, topicFor, commit, answer, prompt } = Journey;
  const { params, on, speak, stop } = Lexico;
  let recognition;

  function silence() {
    stop();
    recognition?.abort();
    recognition = null;
  }
  on(window, silence, 'pagehide');

  function catalog() {
    const content = box(el('h2', '', 'Bạn muốn đi đâu?'),
      hint('Hội thoại mô phỏng · Ba lượt trả lời theo kịch bản, nhận xét bằng quy tắc.'));
    const recent = sessions.find(run => !run.finished);
    if (recent) content.append(route('Tiếp tục · ' + topics[recent.key].title, 'simulation', { run: recent.id }, 'primary', 'play_arrow'));
    const featured = topicFor(Vocabulary.saved().find(topicFor));
    for (const key of Journey.groups.slice().sort((a, b) => Number(b === featured) - Number(a === featured))) {
      const scene = topics[key];
      const word = recommend(key);
      const label = box(english('h3', scene.title), hint(scene.goal),
        el('span', 'definition', scene.level + ' · ' + word));
      const tile = route(label, 'simulation', { scene: key, word }, 'paper tile');
      tile.prepend(image(scene.photo, 'thumb'));
      tile.append(icon('chevron_right'));
      content.append(tile);
    }
    update(content);
  }

  function hero(scene) {
    return el('div', 'hero', image(scene.photo), box(english('h2', scene.title), el('p', '', scene.role)));
  }

  function intro(key) {
    const scene = topics[key];
    const target = params.get('word');
    const word = topicFor(target) === key ? target : recommend(key);
    const item = Vocabulary.find(word);
    const resume = sessions.find(run => run.key === key && run.word === word && !run.finished);
    const content = box(hero(scene), el('section', 'paper stack',
      el('strong', 'definition', scene.level + ' · 3 lượt'), el('h3', '', scene.goal),
      row(box(hint('Thử dùng từ'), english('h2', word), hint(item.meaning)),
        glyph('Nghe ' + word, 'volume_up', () => speak(word)))),
      hint('Nhập vai theo kịch bản. Câu trả lời lưu trên trình duyệt để bạn xem lại. Nhận xét dựa trên quy tắc, bạn quyết định lỗi nào cần ôn.'));
    if (resume) content.append(route('Tiếp tục lượt ' + (resume.turns.length + 1), 'simulation', { run: resume.id }, 'primary'));
    content.append(button(resume ? 'Bắt đầu lượt mới' : 'Bắt đầu hội thoại', () => start(key, word), resume ? 'soft' : 'primary', 'forum'),
      route('Đổi tình huống', 'simulation', {}, 'chip'));
    update(content);
  }

  function start(key, word) {
    const run = { id: Lexico.id(), key, word, turns: [], started: Lexico.today() };
    if (!commit(() => sessions.unshift(run))) return;
    history.replaceState(null, '', Lexico.url('simulation', { run: run.id }));
    chat(run);
  }

  function listen(field, mic, status) {
    if (recognition) {
      recognition.stop();
      return;
    }
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    const fallback = () => {
      status.textContent = 'Micro chưa dùng được. Hãy nhập câu hoặc chọn gợi ý.';
      field.focus();
    };
    if (!Speech) return fallback();
    try {
      const current = recognition = new Speech();
      current.lang = 'en-US';
      current.onstart = () => {
        mic.setAttribute('aria-pressed', 'true');
        status.textContent = 'Đang nghe… Nhấn micro để dừng.';
      };
      current.onresult = event => {
        if (recognition !== current) return;
        field.value = (field.value + ' ' + event.results[0][0].transcript).trim().slice(0, field.maxLength);
        status.textContent = 'Kiểm tra lại câu trước khi gửi.';
        field.focus();
      };
      current.onerror = () => { if (recognition === current) fallback(); };
      current.onend = () => {
        if (recognition !== current) return;
        mic.setAttribute('aria-pressed', 'false');
        recognition = null;
        if (status.textContent.startsWith('Đang nghe')) status.textContent = 'Đã dừng micro.';
      };
      stop();
      current.start();
    } catch {
      recognition = null;
      fallback();
    }
  }

  function chat(run) {
    silence();
    const scene = topics[run.key];
    const heading = row(image(scene.photo, 'avatar'), box(english('h2', scene.title), hint(scene.role)),
      route('Thoát', 'simulation', {}, 'chip'));
    const content = box(heading, el('strong', 'definition',
      'Lượt ' + (run.turns.length + 1) + '/3 · Thử dùng “' + run.word + '”'), hint(scene.goal));
    const log = el('div', 'log stack');
    for (const turn of run.turns)
      log.append(english('p', turn.question, 'bubble'), english('p', turn.reply, 'bubble mine'));
    const [question, ...examples] = prompt(run, run.turns.length);
    const active = el('div', 'bubble row', english('p', question),
      glyph('Nghe câu hỏi', 'volume_up', () => speak(question)));
    log.append(active);
    const input = el('textarea');
    input.rows = 2;
    input.maxLength = 300;
    input.placeholder = 'Nhập câu trả lời bằng tiếng Anh';
    input.setAttribute('aria-label', input.placeholder);
    const suggestions = el('details', '', el('summary', '', 'Gợi ý cho lượt này'));
    let usedExample = false;
    on(suggestions, () => { if (suggestions.open) usedExample = true; }, 'toggle');
    const help = box(hint(run.turns.length ? 'Trả lời trực tiếp câu hỏi. Bạn có thể sửa câu mẫu trước khi gửi.' : scene.hint));
    if (!run.turns.length) {
      const item = Vocabulary.find(run.word);
      help.append(hint(run.word + ' · ' + item.meaning), english('p', item.example, 'sample'));
      const phrase = Journey.phrase(run.word);
      if (phrase) help.append(english('p', phrase, 'collocation'));
    }
    for (const text of examples) help.append(button(text, () => {
      usedExample = true;
      input.value = text;
      input.focus();
    }, 'chip'));
    suggestions.append(help);
    const status = hint('Nhận giọng nói có thể dùng dịch vụ của trình duyệt.');
    status.setAttribute('role', 'status');
    const mic = glyph('Nhập bằng giọng nói', 'mic', () => listen(input, mic, status));
    mic.setAttribute('aria-pressed', 'false');
    const submit = button(run.turns.length === 2 ? 'Gửi và xem nhận xét' : 'Gửi câu trả lời', send, 'primary', 'send');
    function send() {
      const reply = input.value.trim();
      if (!reply) {
        status.textContent = 'Hãy nhập câu trả lời hoặc chọn gợi ý.';
        input.focus();
        return;
      }
      if (submit.disabled || !submit.isConnected) return;
      submit.disabled = true;
      silence();
      if (!commit(() => answer(run, reply, usedExample))) {
        submit.disabled = false;
        return;
      }
      if (run.finished) summary(run);
      else chat(run);
    }
    on(input, event => {
      if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        send();
      }
    }, 'keydown');
    content.append(log, suggestions, input, row(mic, submit), status, hint('Mô phỏng theo kịch bản · Lưu trên máy'));
    update(content);
    log.scrollTop = log.scrollHeight;
    if (run.turns.length) {
      active.tabIndex = -1;
      active.focus({ preventScroll: true });
    }
  }

  function feedback(run, turn) {
    const card = el('section', 'paper stack', hint(turn.question), english('p', turn.reply));
    if (turn.issues.length) {
      card.append(el('strong', 'status', 'Câu sửa đề xuất'), english('p', turn.corrected, 'sample'));
      for (const issue of turn.issues)
        card.append(el('strong', '', issue.category + ' · ' + issue.title), hint(issue.explanation));
    } else if (turn.assisted) card.append(hint('Đã dùng câu mẫu. Thử diễn đạt theo cách của bạn ở lần sau.'));
    else if (turn.practiced.length) card.append(el('strong', 'status', 'Đã vận dụng · ' + turn.practiced.join(', ')));
    else card.append(hint('Một cách trả lời khác'), english('p', prompt(run, run.turns.indexOf(turn))[1], 'sample'));
    if (/^i want\b/i.test(turn.reply) && run.key === 'cafe')
      card.append(hint('Gợi ý phong cách · “I’d like…” nghe lịch sự hơn. Không tính là lỗi.'));
    return card;
  }

  function summary(run) {
    const scene = topics[run.key];
    const applied = run.turns.some(turn => !turn.assisted && !turn.issues.length && turn.practiced.includes(run.word));
    const content = box(el('h2', '', 'Nhận xét hội thoại'), hint(scene.title + ' · ' + run.finished),
      el('div', 'paper stack', el('strong', 'definition', applied ? 'Đã tự dùng “' + run.word + '”' : 'Luyện thêm · ' + run.word),
        hint('Nhận xét theo quy tắc giúp bạn chuẩn bị cho lần nhập vai tiếp theo.')),
      ...run.turns.map(turn => feedback(run, turn)),
      button('Thử lại tình huống', () => start(run.key, run.word), 'primary', 'replay'),
      route('Đổi tình huống', 'simulation', {}, 'chip'));
    if (Lexico.state.saved[run.word]) content.append(route('Xem bản đồ', 'map', { word: run.word }, 'chip'));
    else content.append(route('Khám phá ' + run.word, 'world', { word: run.word }, 'chip'));
    update(content);
  }

  const run = sessions.find(item => item.id === params.get('run'));
  const key = params.get('scene');
  if (run?.finished) summary(run);
  else if (run) chat(run);
  else if (Object.hasOwn(topics, key)) intro(key);
  else catalog();
})();
