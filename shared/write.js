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
    go,
    link,
    id,
    state: s,
    save,
    daily,
    complete,
    notice,
    back,
    from,
  } = Lexico;
  const topics = {
    'Daily Life': [
      'My Daily Routine',
      'Mô tả một ngày thường lệ và giải thích bạn thích nhất khoảng thời gian nào trong ngày.',
      'Intermediate',
      10,
      80,
      120,
      'morning routine|productive|unwind|energized|evening walk',
    ],
    Travel: [
      'A Memorable Trip',
      'Kể về một chuyến đi bạn nhớ rõ. Điều gì khiến chuyến đi đó đặc biệt?',
      'Beginner',
      8,
      60,
      100,
      'destination|journey|explore|scenery|souvenir',
    ],
    Education: [
      'Learning a New Skill',
      'Kể về một kỹ năng bạn đã học và cách bạn vượt qua một khó khăn khi học.',
      'Intermediate',
      12,
      100,
      150,
      'practice|progress|challenge|master|motivation',
    ],
    Technology: [
      'Technology in Our Lives',
      'Giải thích công nghệ thay đổi cách giao tiếp như thế nào. Hãy trình bày cả lợi ích và hạn chế.',
      'Advanced',
      15,
      120,
      180,
      'innovation|connect|privacy|device|digital habits',
    ],
    Work: [
      'My Ideal Workplace',
      'Mô tả nơi làm việc giúp bạn làm việc hiệu quả nhất và giải thích lý do lựa chọn.',
      'Intermediate',
      10,
      80,
      120,
      'collaboration|focus|flexibility|team|workspace',
    ],
    Environment: [
      'A Greener Future',
      'Giải thích cách cộng đồng của bạn có thể bảo vệ môi trường và đề xuất những thay đổi thiết thực.',
      'Advanced',
      15,
      120,
      160,
      'recycle|sustainable|conserve|pollution|renewable energy',
    ],
  };
  const defaultTopic = 'Daily Life',
    modes = ['sentence', 'paragraph', 'essay', 'ai'];
  const clamp = (v) => Math.min(100, Math.round(v));
  // Keep a time and its am/pm marker together, as in the 86-word example.
  const wordCount = (t) =>
    t.trim()
      ? t
          .trim()
          .replace(/(\d)\s+([ap]\.?m\.?)(?=\s|$)/gi, '$1$2')
          .split(/\s+/).length
      : 0;
  function getTask(topic, mode, level) {
    if (!Object.hasOwn(topics, topic)) topic = defaultTopic;
    const [title, ask, diff, duration, a, b, list] = topics[topic];
    const [min, max] =
      mode === 'sentence' ? [8, 25] : mode === 'essay' ? [Math.max(120, a), Math.max(180, b)] : [a, b];
    const prompt =
      mode === 'sentence'
        ? 'Viết một câu về chủ đề «' + topic + '».'
        : mode === 'essay'
          ? 'Viết một bài luận ngắn. ' + ask
          : mode === 'ai'
            ? 'Viết tự do về chủ đề «' + topic + '». ' + ask
            : ask;
    return {
      topic,
      mode,
      level: level || diff,
      title,
      prompt,
      duration,
      min,
      max,
      words: list.split('|'),
      key: [topic, mode, level || diff].join('/'),
    };
  }
  const regular = getTask(defaultTopic, 'paragraph');
  const seeds = [
    {
      id: 'trip',
      task: getTask('Travel', 'paragraph'),
      score: 88,
      count: 108,
      value:
        'My favorite trip was to the coast with my family. We explored the town and watched the sun set over the sea. I still remember the sound of the waves. Every morning, my sister and I went swimming before breakfast. Later we took a small boat to an island and ate fresh fish at a quiet restaurant. The owner gave us a map and showed us a path to a hidden beach. We spent the afternoon there, reading and collecting shells. On the journey home, I realized that the best part of the trip was having time to talk and laugh together without worrying about work or school.',
    },
    {
      id: 'coffee',
      task: {
        ...regular,
        title: 'Morning Coffee Habits',
        prompt: 'Mô tả cách bạn pha cà phê buổi sáng.',
        key: 'coffee',
      },
      score: 84,
      count: 94,
      value:
        'I start my day with a cup of coffee. I like to take my time and watch the city wake up outside my window. First, I grind the beans and heat some water. Then I pour it slowly over the coffee and wait for the first drops to fall into my cup. The smell fills the whole room. Sometimes I read the news, but most mornings I write down three things I would like to do that day. This small habit helps me start work with a clear head and a very calm mind.',
    },
  ];
  const historyList = [...s.submissions, ...seeds];
  const r = params.has('history')
    ? historyList[Number(params.get('history'))]
    : historyList.find((x) => x.id === params.get('result'));
  const task = r?.task || history.state?.writingTask || s.task || regular;
  const instructions = task.key === 'coffee' ? seeds[1].task.prompt : getTask(task.topic, task.mode).prompt;
  // Restoring a prompt via Back must not pick up a different topic selected later.
  if (['prompt', 'editor', 'assistant'].includes(page))
    history.replaceState({ ...history.state, writingTask: task }, '');
  const n = (s.started === Lexico.today() ? 140 : 0) + daily().written;
  const goal = task.min + '–' + task.max + ' words';
  const draft = s.drafts[task.key];
  if (page === 'writing') {
    text('words', n + ' / 200 words');
    bar('bar', n / 2);
    text(
      'remaining',
      n >= 200 ? 'Đã đạt mục tiêu viết hôm nay' : 'Viết thêm ' + (200 - n) + ' từ để đạt mục tiêu hôm nay'
    );
    on(ui('daily'), () => {
      s.task = regular;
      save();
    });
    ['recent', 'older'].forEach((key, i) => {
      const item = historyList[i];
      if (s.submissions.length) {
        text(key + 'Name', item.task.title);
        text(key + 'Score', item.score + '/100');
        text(key + 'Info', item.task.topic + ' · ' + item.count + ' words · ' + (item.date || 'Yesterday'));
      }
      link(ui(key), 'result', { result: item.id });
    });
    return;
  }
  if (page === 'writeTopics') {
    let selected = defaultTopic,
      filter = null;
    const mode = modes.includes(params.get('mode')) ? params.get('mode') : 'paragraph';
    const cards = $$('.topic-card'),
      chips = $$('.diff-chip');
    const active = chips[1].className,
      inactive = chips[0].className;
    function select(card) {
      selected = card.dataset.topic;
      cards.forEach((c) => c.setAttribute('aria-pressed', String(c === card)));
      chips.forEach((c) => {
        const pressed = c.dataset.level === topics[selected][2];
        c.setAttribute('aria-pressed', String(pressed));
        c.className = pressed ? active : inactive;
      });
      history.replaceState({ ...history.state, filter, selected }, '');
    }
    cards.forEach((card) => {
      on(card, () => select(card));
      const info = getTask(card.dataset.topic, mode);
      $('[data-design-text-token="body-sm"]', card).textContent =
        info.duration + ' mins · ' + info.min + '–' + info.max + ' words';
    });
    chips.forEach((chip) =>
      on(chip, () => {
        filter = filter === chip.dataset.level ? null : chip.dataset.level;
        cards.forEach((card) => {
          card.hidden = filter && topics[card.dataset.topic][2] !== filter;
        });
        const visible = cards.filter((c) => !c.hidden);
        text('count', visible.length + (visible.length === 1 ? ' topic' : ' topics'));
        (visible.find((c) => c.dataset.topic === selected) || visible[0]).click();
      })
    );
    const current = history.state;
    chips.find((c) => c.dataset.level === current?.filter)?.click();
    const chosen = cards.find((c) => c.dataset.topic === current?.selected);
    if (chosen) chosen.click();
    else select(cards[0]);
    on(ui('continue'), () => {
      s.task = getTask(selected, mode);
      save();
    });
    return;
  }
  if (page === 'prompt') {
    text('level', task.level);
    text('duration', task.duration + ' mins');
    text('goal', goal);
    text('topic', task.topic);
    text('title', task.title);
    text('prompt', instructions);
    all('vocab').forEach((el, i) => {
      el.textContent = task.words[i];
    });
    if (task.key !== regular.key)
      all('tip').forEach((el, i) => {
        el.textContent = [
          'Bắt đầu bằng một ý rõ ràng về chủ đề «' + task.topic + '».',
          'Đưa ra một ví dụ cụ thể để làm rõ ý của bạn.',
          'Kiểm tra dạng động từ, dấu câu và số từ.',
        ][i];
      });
    on(ui('start'), () => {
      s.task = task;
      s.startedWriting = Date.now();
      save();
    });
    return;
  }
  if (page === 'editor') {
    const area = $('#writing-textarea'),
      sample = area.defaultValue.trim();
    text('title', task.title);
    text('promptTitle', 'Đề bài · ' + task.title);
    $('#prompt-body p').textContent = instructions + ' (Mục tiêu: ' + goal + ')';
    area.value = draft ?? (task.key === regular.key ? sample : '');
    // Let the saved value win over a stale textarea restored by browser history.
    area.setAttribute('autocomplete', 'off');
    const update = () => {
      $('#word-counter').textContent = wordCount(area.value) + ' / ' + task.max + ' words';
      s.drafts[task.key] = area.value;
      s.task = task;
      save();
    };
    update();
    on(area, update, 'input');
    on($('#save-draft-btn'), () => {
      update();
      notice('Đã lưu bản nháp');
    });
    on(ui('assistant'), update);
    on(ui('submit'), (e) => {
      e.preventDefault();
      update();
      const v = area.value.trim(),
        count = wordCount(v);
      if (!count) {
        area.focus();
        notice('Nhập bài viết của bạn');
        return;
      }
      const existing = s.submissions.find((x) => x.value === v && x.task.key === task.key);
      if (existing) return go('result', { result: existing.id });
      const model = v === sample && task.key === regular.key;
      const parts = model
        ? [82, 86, 88, 84]
        : [
            60 + (/^[A-Z]/.test(v) ? 18 : 0) + (/[.!?]$/.test(v) ? 18 : 0),
            clamp(
              48 +
                new Set(v.toLowerCase().split(/\s+/)).size * 1.3 +
                task.words.filter((w) => v.toLowerCase().includes(w)).length * 4
            ),
            clamp(
              48 +
                Math.min(30, (v.match(/[.!?]/g) || []).length * 8) +
                (/\b(but|because|after|also|however|and)\b/i.test(v) ? 18 : 0)
            ),
            clamp(
              count < task.min
                ? (count / task.min) * 90
                : count <= task.max
                  ? 98
                  : Math.max(50, 98 - (count - task.max))
            ),
          ];
      const entry = {
        id: id(),
        task,
        value: v,
        count,
        model,
        parts,
        score: Math.round(parts.reduce((a, b) => a + b, 0) / 4),
        date: Lexico.today(),
      };
      s.submissions.unshift(entry);
      s.submissions = s.submissions.slice(0, 40);
      complete(entry.id, 50, { written: count, minutes: Lexico.resultTime(s.startedWriting || Date.now()) });
      go('result', { result: entry.id });
    });
    return;
  }
  if (page === 'assistant') {
    text('title', task.title);
    text('subtitle', 'Gợi ý cho bài “' + task.title + '”');
    text('words', wordCount(draft || '') + ' / ' + task.max + ' words');
    if (draft !== undefined) text('draft', draft.slice(0, 210) + (draft.length > 210 ? '...' : ''));
    let mode = 'brainstorm';
    const phrase = () =>
      ({
        brainstorm:
          task.key === regular.key
            ? [
                'In the evening, reading a book helps me relax and sleep better.',
                'Once my afternoon study session ends, I look forward to a quiet evening.',
              ]
            : ['One thing I remember about ' + task.topic.toLowerCase() + ' is', 'For example,'],
        vocab:
          task.key === regular.key
            ? ['I feel clear-headed and focused.', 'This peaceful evening routine helps me recharge my energy.']
            : [task.words[0], task.words[1]],
        structure:
          task.key === regular.key
            ? [
                'After drinking warm water, I take a brisk morning walk to clear my mind.',
                'Above all, I value this time because it helps me unwind.',
              ]
            : ['To begin with,', 'Above all,'],
      })[mode];
    const suggestions = () => {
      if (task.key !== regular.key)
        phrase().forEach((v, i) => {
          $('#sugg-' + (i + 1)).textContent = 'Thử dùng “' + v + '” trong bài viết.';
        });
    };
    suggestions();
    $$('.ai-opt').forEach((b) =>
      on(b, () => {
        mode = b.dataset.mode;
        suggestions();
      })
    );
    ['hint', 'phrase'].forEach((k, i) =>
      on(ui(k), () => {
        s.drafts[task.key] = ((draft || '').trim() + ' ' + phrase()[i]).trim();
        save();
      })
    );
    function closeAssistant(e) {
      e.preventDefault();
      if (from === 'editor' && history.length > 1) history.back();
      else go('editor', {}, true);
    }
    $$('a').forEach((a) => on(a, closeAssistant));
    on(
      document,
      (e) => {
        if (e.key === 'Escape') closeAssistant(e);
      },
      'keydown'
    );
    on($('[role=dialog]').previousElementSibling, closeAssistant);
    return;
  }
  const item = r || s.submissions[0],
    args = item ? { result: item.id } : {};
  const restore = () => {
    if (item) {
      s.task = item.task;
      s.drafts[item.task.key] = item.value;
      save();
    }
  };
  if (item) text('score', item.score + '/100');
  if (page === 'result') {
    if (item) {
      const parts = item.parts || [-3, 1, 3, -1].map((n) => item.score + n);
      ui('arc').setAttribute('stroke-dashoffset', 326.7 * (1 - item.score / 100));
      all('part').forEach((el, i) => {
        el.textContent = parts[i] + '/100';
        all('bar')[i].style.width = parts[i] + '%';
      });
      if (!item.model) {
        const short = item.count < item.task.min;
        text('headline', short ? 'Cố gắng thêm nhé!' : 'Làm tốt lắm!');
        text(
          'comment',
          short ? 'Thêm một ví dụ để phát triển câu trả lời.' : item.task.title + ' · ' + item.count + ' words'
        );
        text(
          'summary',
          'Bài viết của bạn có ' +
            item.count +
            ' từ. ' +
            (short
              ? 'Bổ sung chi tiết cho ý chính. '
              : 'Kiểm tra xem mỗi câu có làm rõ ý chính không. ') +
            'Kiểm tra cách viết hoa, từ nối và dấu kết câu.'
        );
      }
    }
    link(ui('feedback'), 'feedback', args);
    on(ui('again'), restore);
    if (from !== 'writing') on(back, restore);
  }
  if (page === 'feedback') {
    link(back, 'result', args);
    link(ui('finish'), 'writingDone', args);
    on(ui('rewrite'), restore);
    $$('.save-vocab-btn').forEach((b, i) => {
      const name = ['Recharge', 'Clear-headed', 'Brisk walk'][i];
      if (s.saved[name]) b.click();
      on(b, () => {
        if (!s.saved[name]) Vocabulary.store(name);
        notice('Đã lưu · ' + name);
      });
    });
    if (item) {
      if (item.model) {
        // Retain the original marked phrases, including the export's red strike-through.
        const marks = $$('span', ui('original'));
        let rest = item.value;
        ui('original').replaceChildren();
        for (const mark of marks) {
          const at = rest.indexOf(mark.textContent);
          if (at < 0) continue;
          ui('original').append(rest.slice(0, at), mark);
          rest = rest.slice(at + mark.textContent.length);
        }
        ui('original').append(rest);
      } else text('original', item.value);
      if (!item.model) {
        const v = item.value,
          revised = v
            .replace(/\bi\b/g, 'I')
            .replace(/\s+/g, ' ')
            .replace(/^./, (m) => m.toUpperCase())
            .replace(/([^.!?])$/, '$1.');
        text('polished', revised);
        const sections = {
          issue: ['Capitalization · #1', 'Punctuation · #2'],
          before: [v.slice(0, 58), v.slice(-58)],
          after: [revised.slice(0, 58), revised.slice(-58)],
          why: [
            'Viết hoa chữ đầu câu và luôn viết hoa đại từ “I”.',
            'Dùng dấu chấm, dấu hỏi hoặc dấu chấm than ở cuối câu.',
          ],
        };
        for (const [k, list] of Object.entries(sections))
          all(k).forEach((el, i) => {
            el.textContent = list[i];
          });
      }
    }
  }
  if (page === 'writingDone' && item) {
    text('title', '“' + item.task.title + '”');
    text('words', item.count);
    text('percent', Math.min(100, Math.round(n / 2)) + '%');
    bar('bar', n / 2);
    text('goal', n + ' / 200 từ hôm nay');
  }
  if (page === 'writingDone') LexicoRewards.celebrate(item?.id);
})();
