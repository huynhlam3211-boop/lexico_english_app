// Small offline dictionary used by search, writing suggestions and the review queue.
window.Vocabulary = (() => {
  const { state: s, save, daily } = Lexico;
  const data = [
    'Resilient|/rɪˈzɪliənt/|Adjective|Kiên cường|Able to recover quickly from difficult conditions or setbacks.|She stayed resilient despite every challenge.|Cô ấy vẫn kiên cường dù đối mặt với mọi thử thách.',
    'Resilience|/rɪˈzɪl.i.əns/|Noun|Sự kiên cường|The capacity to withstand or to recover quickly from difficulties; toughness and adaptability in the face of adversity.|Her resilience helped her overcome every obstacle in her career.|Sự kiên cường của cô ấy đã giúp cô vượt qua mọi trở ngại trong sự nghiệp.',
    'Perseverance|/ˌpɜːsɪˈvɪərəns/|Noun|Sự kiên trì|Continued effort despite obstacles.|Learning takes perseverance.|Việc học đòi hỏi sự kiên trì.',
    'Ambiguous|/æmˈbɪɡjuəs/|Adjective|Mơ hồ|Having more than one possible meaning.|His answer was ambiguous.|Câu trả lời của anh ấy mơ hồ.',
    'Eloquent|/ˈeləkwənt/|Adjective|Hùng hồn|Fluent and persuasive in speech.|She gave an eloquent speech.|Cô ấy đã có một bài phát biểu hùng hồn.',
    'Toughness|/ˈtʌfnəs/|Noun|Sự bền bỉ|The ability to handle hardship.|The race tested our toughness.|Cuộc đua thử thách sự bền bỉ của chúng tôi.',
    'Adaptability|/əˌdæptəˈbɪləti/|Noun|Khả năng thích nghi|The ability to adjust to change.|We value adaptability at work.|Chúng tôi coi trọng khả năng thích nghi trong công việc.',
    'Fortitude|/ˈfɔːrtɪtuːd/|Noun|Nghị lực|Courage in a difficult situation.|He showed great fortitude.|Anh ấy đã thể hiện nghị lực phi thường.',
    'Fragility|/frəˈdʒɪləti/|Noun|Sự mong manh|The quality of being easily broken.|Handle it carefully because of its fragility.|Hãy cầm cẩn thận vì nó rất dễ vỡ.',
    'Vulnerability|/ˌvʌlnərəˈbɪləti/|Noun|Sự dễ bị tổn thương|The state of being exposed to harm.|Trust allows vulnerability.|Niềm tin cho phép ta thể hiện sự yếu mềm.',
    'Weakness|/ˈwiːknəs/|Noun|Điểm yếu|A lack of strength or a limitation.|Spelling is my weakness.|Chính tả là điểm yếu của tôi.',
    'Resiliently|/rɪˈzɪliəntli/|Adverb|Một cách kiên cường|In a way that shows resilience.|They responded resiliently.|Họ đã phản ứng một cách kiên cường.',
    'Recharge|/riːˈtʃɑːrdʒ/|Verb|Nạp lại năng lượng|To regain energy.|I read to recharge.|Tôi đọc sách để nạp lại năng lượng.',
    'Clear-headed|/ˌklɪr ˈhedɪd/|Adjective|Minh mẫn|Able to think clearly.|A short break keeps me clear-headed.|Nghỉ ngắn giúp tôi minh mẫn.',
    'Brisk walk|/brɪsk wɔːk/|Noun|Đi bộ nhanh|A walk at a quick pace.|We take a brisk walk every day.|Chúng tôi đi bộ nhanh mỗi ngày.',
    'Postpone|/pəʊstˈpəʊn/|Verb|Trì hoãn|To arrange something for a later time.|We had to postpone the meeting.|Chúng tôi phải dời cuộc họp.',
    'Coffee|/ˈkɒfi/|Noun|Cà phê|A drink made from roasted beans.|I like coffee.|Tôi thích cà phê.',
    'Airport|/ˈerpɔːrt/|Noun|Sân bay|A place where planes take off and land.|We arrived at the airport.|Chúng tôi đã tới sân bay.',
    'Passport|/ˈpæspɔːrt/|Noun|Hộ chiếu|A document used for international travel.|Here is my passport.|Đây là hộ chiếu của tôi.',
    'Departure|/dɪˈpɑːrtʃər/|Noun|Sự khởi hành|The act of leaving.|Check your departure time.|Hãy kiểm tra giờ khởi hành.',
    'Journey|/ˈdʒɜːrni/|Noun|Hành trình|Travel from one place to another.|Enjoy your journey.|Chúc bạn có một hành trình vui vẻ.',
    'Meeting|/ˈmiːtɪŋ/|Noun|Cuộc họp|A gathering to discuss something.|Our meeting starts at nine.|Cuộc họp bắt đầu lúc chín giờ.',
    'Productive|/prəˈdʌktɪv/|Adjective|Hiệu quả|Producing good results.|We had a productive day.|Chúng tôi đã có một ngày hiệu quả.',
    'Unwind|/ʌnˈwaɪnd/|Verb|Thư giãn|To relax after work.|I like to unwind after dinner.|Tôi thích thư giãn sau bữa tối.',
    'Hello|/həˈləʊ/|Interjection|Xin chào|A greeting.|Hello, how are you?|Xin chào, bạn khỏe không?',
    'Apple|/ˈæpəl/|Noun|Quả táo|A round fruit.|I ate an apple.|Tôi ăn một quả táo.',
    'Book|/bʊk/|Noun|Sách|A collection of written pages.|I read a book.|Tôi đọc một cuốn sách.',
    'Learn|/lɜːrn/|Verb|Học|To gain a new skill or knowledge.|I learn English every day.|Tôi học tiếng Anh mỗi ngày.',
    'Happy|/ˈhæpi/|Adjective|Vui vẻ|Feeling pleased.|I am happy today.|Hôm nay tôi rất vui.',
    'Friend|/frend/|Noun|Bạn bè|A person you know and like.|She is my friend.|Cô ấy là bạn tôi.',
    'Travel|/ˈtrævəl/|Verb|Du lịch|To go on a journey.|I love to travel.|Tôi thích đi du lịch.',
    'Love|/lʌv/|Verb|Yêu thích|To like something very much.|I love music.|Tôi yêu âm nhạc.',
  ];
  const words = data.map((row, i) => {
    const [word, ipa, pos, meaning, definition, example, vi] = row.split('|');
    return {
      word,
      ipa,
      pos,
      meaning,
      definition,
      example,
      vi,
      level: i < 12 ? 'B2' : i < 16 ? 'B1' : 'A2',
      type: { Noun: 'Danh từ', Adjective: 'Tính từ', Adverb: 'Trạng từ', Verb: 'Động từ', Interjection: 'Thán từ' }[
        pos
      ],
      topic:
        (i >= 16 && i <= 20) || i === 30
          ? 'Du lịch'
          : [6, 13, 15, 21, 22].includes(i)
            ? 'Công việc'
            : i < 12
              ? 'IELTS'
              : 'Giao tiếp',
    };
  });
  // A learner can supply a translation for terms outside the sample dictionary.
  for (const [word, meaning] of Object.entries(s.personal || {})) {
    words.push({
      word,
      meaning,
      definition: meaning,
      level: '★',
      ipa: '',
      pos: 'Personal',
      type: 'Từ của tôi',
      topic: 'Giao tiếp',
      example: 'How do you spell “' + word + '”?',
      vi: 'Bạn đánh vần “' + word + '” như thế nào?',
    });
  }
  const find = (value) => words.find((x) => x.word.toLowerCase() === String(value).trim().toLowerCase());
  const names = words.map((w) => w.word);
  const unique = (arr) => [...new Set(arr)].filter((n) => names.includes(n));
  const saved = () => Object.keys(s.saved).reverse();
  function store(name, collection = 'Từ vựng của tôi', note = '') {
    if (!find(name)) return;
    if (!s.saved[name]) daily().words++;
    s.saved[name] = { collection, note };
    save();
  }
  const due = () =>
    unique([...saved(), ...names.slice(0, 24)]).filter((n) => !s.schedule[n] || s.schedule[n].due <= Date.now());
  const weak = () =>
    unique([...s.weak, ...names.slice(0, 8)]).filter(
      (n) => !s.schedule[n] || ['forgot', 'hard'].includes(s.schedule[n].rating)
    );
  return { find, words, names, store, due, weak, saved, unique };
})();
