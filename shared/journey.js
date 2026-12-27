// Evidence stays with the turn that produced it. Reopening a result never regrades it.
window.Journey = (() => {
  const { state, save, today, notice } = Lexico;
  const topics = window.LearningTopics;
  const groups = Object.keys(topics);
  const topicFor = word => groups.find(key => topics[key].words.includes(word));
  // Word pairs describe a relationship beyond co-occurrence in a lesson.
  const links = [
    ['Coffee', 'Cup', 'a cup of coffee'], ['Coffee', 'Milk', 'coffee with milk'],
    ['Water', 'Bottle', 'a bottle of water'], ['Apple', 'Cake', 'apple cake'],
    ['Passport', 'Airport', 'show a passport at the airport'], ['Suitcase', 'Travel', 'travel with a suitcase'],
    ['Ticket', 'Airplane', 'an airplane ticket'], ['Laptop', 'Keyboard', 'a laptop keyboard'],
    ['Experience', 'Manager', 'experience as a manager'], ['Chart', 'Slide', 'a chart on a slide'],
    ['Research', 'Chart', 'present research in a chart'], ['Notebook', 'Pen', 'write in a notebook with a pen'],
    ['Book', 'Learn', 'learn from a book'], ['Meeting', 'Postpone', 'postpone a meeting'],
    ['Project', 'Team', 'a project team'], ['Plan', 'Idea', 'turn an idea into a plan'],
    ['Brisk walk', 'Recharge', 'a brisk walk helps people recharge'], ['Unwind', 'Brisk walk', 'unwind with a brisk walk'],
    ['Fragility', 'Vulnerability', 'study the link between fragility and vulnerability'],
    ['Resiliently', 'Resilience', 'respond resiliently under pressure'], ['Toughness', 'Fortitude', 'mental toughness and fortitude'],
    ['Clear-headed', 'Productive', 'stay clear-headed and productive'], ['Happy', 'Team', 'happy to help the team'],
    ['Hello', 'Friend', 'say hello to a friend'], ['Love', 'Cake', 'I would love a slice of cake.']
  ];
  const pairs = word => links.filter(([a, b]) => a === word || b === word);
  const phrase = word => pairs(word)[0]?.[2];
  const related = word => Vocabulary.unique([
    ...pairs(word).map(([a, b]) => a === word ? b : a),
    ...(topics[topicFor(word)]?.words || [])
  ]).filter(name => name !== word);
  const sessions = state.simulations ||= [];
  const normalize = value => value.toLowerCase().replace(/[’‘]/g, "'").replace(/[.,!?;:]/g, ' ').trim().replace(/\s+/g, ' ');
  const contains = (value, word) => (' ' + normalize(value) + ' ').includes(' ' + normalize(word) + ' ');
  const rules = [
    ['agreement', 'Ngữ pháp', 'Chia động từ với I', /\bI wants\b/gi, 'I want', 'Sau “I”, dùng “want” ở hiện tại đơn.'],
    ['agreement', 'Ngữ pháp', 'Chia động từ với I', /\bI (needs|likes|works|uses|thinks|prefers|takes|goes|has)\b/gi,
      (_, verb) => 'I ' + ({ has: 'have', goes: 'go' }[verb.toLowerCase()] || verb.slice(0, -1)), 'Chủ ngữ “I” đi với động từ nguyên mẫu ở hiện tại đơn.'],
    ['be', 'Ngữ pháp', 'Động từ to be', /\bI (?:is|are)\b/gi, 'I am', 'Với “I”, dùng “am” ở hiện tại.'],
    ['be', 'Ngữ pháp', 'Động từ to be', /\b(we|they|you) is\b/gi, '$1 are', 'Dùng “are” với we, they hoặc you.'],
    ['third', 'Ngữ pháp', 'Ngôi thứ ba', /\b(he|she) (want|need|like|work|use|prefer)\b/gi, '$1 $2s', 'Trong câu khẳng định hiện tại đơn, he và she đi với động từ thêm -s.'],
    ['modal', 'Cấu trúc câu', 'Động từ sau can', /\b(can|could) to (have|get|see|take|use|order|bring|buy|learn|meet|borrow|discuss)\b/gi, '$1 $2', 'Sau can hoặc could, dùng động từ nguyên mẫu không có “to”.'],
    ['infinitive', 'Cấu trúc câu', 'Want to + động từ', /\bwant (buy|order|drink|learn|take|use|borrow|meet|discuss)\b/gi, 'want to $1', 'Khi muốn thực hiện một hành động, dùng “want to” trước động từ.'],
    ['coffee', 'Từ vựng', 'Chính tả của coffee', /\b(cofee|coffe|coffie|coffey)\b/gi, 'coffee', 'Coffee có hai chữ f và hai chữ e.'],
    ['passport', 'Từ vựng', 'Chính tả của passport', /\bpasport\b/gi, 'passport', 'Passport có hai chữ s.'],
    ['luggage', 'Từ vựng', 'Danh từ không đếm được', /\b(luggage|information|advice|research)s\b/gi, '$1', 'Trong ngữ cảnh này, danh từ không đếm được thường giữ nguyên dạng.'],
    ['meeting', 'Ngữ cảnh', 'Cụm từ với meeting', /\bdo a meeting\b/gi, 'have a meeting', 'Để nói về việc họp nhóm, dùng “have a meeting”.', 'group'],
    ['drink', 'Ngữ cảnh', 'Động từ gọi đồ uống', /\beat (a |my |some )?coffee\b(?! (cake|beans?|ice cream|grounds?|flavou?red))/gi, 'drink $1coffee', 'Khi nói về cà phê dạng đồ uống, dùng “drink”.', 'cafe'],
    ['airport', 'Ngữ cảnh', 'Giới từ với arrive', /\barrive to the airport\b/gi, 'arrive at the airport', 'Dùng “arrive at” cho một địa điểm cụ thể như sân bay.', 'airport'],
    ['discuss', 'Cấu trúc câu', 'Discuss + chủ đề', /\bdiscuss about\b/gi, 'discuss', 'Đặt chủ đề ngay sau “discuss”. Có thể dùng “talk about” thay thế.']
  ];

  function assess(key, reply) {
    let corrected = reply;
    const issues = [];
    for (const [id, category, title, pattern, replacement, explanation, scene] of rules) {
      if (scene && scene !== key) continue;
      if (id === 'third' && /\b(does|did|can|will|would|should|could|may|might)\s+(he|she)\b/i.test(reply)) continue;
      const next = corrected.replace(pattern, replacement);
      if (next !== corrected && !issues.some(issue => issue.id === id))
        issues.push({ id, category, title, explanation });
      corrected = next;
    }
    return { corrected, issues };
  }

  function inContext(key, word, reply) {
    if (!word || !contains(reply, word)) return false;
    const rest = normalize(reply).split(normalize(word)).join(' ').trim();
    return rest.split(' ').some(token => {
      const match = token.match(topics[key].context);
      return match && match.index === 0 && /^(s|es|ed|ing)?$/.test(token.slice(match[0].length));
    });
  }

  function prompt(run, index) {
    const scene = topics[run.key];
    if (index === 0) return [scene.intro, ...scene.choices];
    if (index === 1) {
      const branch = scene.branch.test(run.turns[0].reply) ? 0 : 1;
      return [scene.follow[branch], scene.next[branch]];
    }
    return [scene.end, scene.finish];
  }

  function answer(run, reply, assisted) {
    if (run.finished || !reply.trim() || run.turns.length >= 3) return;
    const [question] = prompt(run, run.turns.length);
    const result = assess(run.key, reply);
    const targets = Vocabulary.unique([run.word, ...Vocabulary.saved().filter(word => topicFor(word) === run.key)]);
    const practiced = targets.filter(word => inContext(run.key, word, result.corrected));
    run.turns.push({ question, reply, ...result, practiced, assisted });
    if (run.turns.length === 3) run.finished = today();
  }

  function evidence(word) {
    const uses = sessions.filter(run => run.finished && run.turns.some(turn =>
      turn.practiced.includes(word) && !turn.assisted && !turn.issues.length)).length;
    const rating = state.schedule[word]?.rating;
    const weak = ['forgot', 'hard'].includes(rating);
    const level = uses >= 2 ? 'Vận dụng tốt' : uses ? 'Đã vận dụng' :
      weak ? 'Cần ôn' : rating ? 'Đã ôn thẻ' : state.saved[word] ? 'Đã lưu' : 'Chưa lưu';
    return { level, uses, weak };
  }

  function recommend(key) {
    const saved = Vocabulary.saved().filter(word => topicFor(word) === key);
    return saved.find(word => evidence(word).weak) ||
      saved.find(word => !evidence(word).uses) || saved[0] || topics[key].words[0];
  }

  // Do not overwrite progress if another tab has saved a newer record.
  const storageKey = 'lexico.prototype.v1';
  const readVersion = () => {
    try { return localStorage.getItem(storageKey); } catch { return null; }
  };
  let version = readVersion();
  let needsReload = false;
  function commit(change) {
    if (needsReload || version !== readVersion()) {
      notice('Tải lại trang để dùng dữ liệu đã lưu gần nhất.', 5500);
      return false;
    }
    const before = structuredClone(state);
    change();
    if (!save()) {
      Object.assign(state, before);
      needsReload = true;
      notice('Chưa lưu được. Kiểm tra bộ nhớ và tải lại trang.', 5000);
      return false;
    }
    version = readVersion();
    return true;
  }

  function discover(word) {
    const item = Vocabulary.find(word);
    if (!item || state.saved[item.word]) return false;
    return commit(() => {
      state.saved[item.word] = { collection: 'Từ vựng của tôi', note: '', discovered: today() };
      Lexico.daily().words++;
    });
  }

  return { topics, groups, topicFor, related, phrase, sessions, prompt, assess, answer,
    evidence, recommend, commit, discover, inContext };
})();
