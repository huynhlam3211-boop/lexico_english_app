// Connect discovered words to the notebook and the vocabulary map.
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
  function evidence(word) {
    // Keep credit from previously saved sessions after retiring Life Simulation.
    const uses = (state.simulations || []).filter(run => run.finished && run.turns.some(turn =>
      turn.practiced.includes(word) && !turn.assisted && !turn.issues.length)).length;
    const rating = state.schedule[word]?.rating;
    const weak = ['forgot', 'hard'].includes(rating);
    const level = uses >= 2 ? 'Vận dụng tốt' : uses ? 'Đã vận dụng' :
      weak ? 'Cần ôn' : rating ? 'Đã ôn thẻ' : state.saved[word] ? 'Đã lưu' : 'Chưa lưu';
    return { level, uses, weak };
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

  return { topics, topicFor, related, phrase, evidence, commit, discover };
})();
