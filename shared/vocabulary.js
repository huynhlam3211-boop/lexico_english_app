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
  // Append after the original positional seed. Keep existing personal translations.
  const surroundings = [
    "Cup|kʌp|Tách, cốc|Can I have a small cup?|Cho tôi một cốc nhỏ được không?",
    "Milk|mɪlk|Sữa|I want coffee with milk.|Tôi muốn cà phê sữa.",
    "Bottle|ˈbɒtl|Chai|Can I buy a bottle of water?|Tôi có thể mua một chai nước không?",
    "Table|ˈteɪbl|Bàn|Can we sit at this table?|Chúng tôi ngồi bàn này được không?",
    "Chair|tʃeə|Ghế|May I take this chair?|Tôi lấy chiếc ghế này được không?",
    "Cake|keɪk|Bánh ngọt|I'd like a slice of cake.|Tôi muốn một miếng bánh.",
    "Sandwich|ˈsænwɪtʃ|Bánh mì kẹp|Can I order a sandwich?|Tôi gọi bánh mì kẹp được không?",
    "Banana|bəˈnɑːnə|Chuối|I would like a banana.|Tôi muốn một quả chuối.",
    "Orange|ˈɒrɪndʒ|Quả cam|Can I have an orange?|Cho tôi một quả cam nhé?",
    "Spoon|spuːn|Thìa|I need a spoon, please.|Cho tôi xin một chiếc thìa.",
    "Bowl|bəʊl|Bát|Could I have a bowl of soup?|Cho tôi một bát súp được không?",
    "Water|ˈwɔːtə|Nước|May I have some water?|Cho tôi xin ít nước nhé?",
    "Suitcase|ˈsuːtkeɪs|Va li|I have one suitcase.|Tôi có một va li.",
    "Airplane|ˈeəpleɪn|Máy bay|When can we board the airplane?|Khi nào chúng ta được lên máy bay?",
    "Backpack|ˈbækpæk|Ba lô|Can I bring my backpack?|Tôi mang ba lô theo được không?",
    "Ticket|ˈtɪkɪt|Vé|Here is my ticket.|Đây là vé của tôi.",
    "Handbag|ˈhændbæɡ|Túi xách|Can I carry my handbag on board?|Tôi mang túi xách lên máy bay được không?",
    "Umbrella|ʌmˈbrelə|Ô, dù|Can I take an umbrella on board?|Tôi được mang ô lên máy bay không?",
    "Bus|bʌs|Xe buýt|Where is the airport bus?|Xe buýt sân bay ở đâu?",
    "Car|kɑː|Ô tô|Where can I park my car?|Tôi có thể đỗ ô tô ở đâu?",
    "Laptop|ˈlæptɒp|Máy tính xách tay|I use my laptop for work.|Tôi dùng máy tính xách tay để làm việc.",
    "Keyboard|ˈkiːbɔːd|Bàn phím|I use keyboard shortcuts.|Tôi dùng phím tắt.",
    "Manager|ˈmænɪdʒə|Quản lý|I work with the project manager.|Tôi làm việc với quản lý dự án.",
    "Experience|ɪkˈspɪəriəns|Kinh nghiệm|I have experience in sales.|Tôi có kinh nghiệm bán hàng.",
    "Mouse|maʊs|Chuột máy tính|I use a wireless mouse.|Tôi sử dụng chuột không dây.",
    "Desk|desk|Bàn làm việc|I keep my desk tidy.|Tôi giữ bàn làm việc gọn gàng.",
    "Research|rɪˈsɜːtʃ|Nghiên cứu|Our research shows a change.|Nghiên cứu của chúng tôi cho thấy sự thay đổi.",
    "Chart|tʃɑːt|Biểu đồ|This chart shows our results.|Biểu đồ này cho thấy kết quả của chúng tôi.",
    "Slide|slaɪd|Trang trình chiếu|This slide shows our data.|Trang này hiển thị dữ liệu của chúng tôi.",
    "Screen|skriːn|Màn hình|Can you see the screen?|Bạn thấy màn hình không?",
    "Remote|rɪˈməʊt|Điều khiển từ xa|I use a remote for the slides.|Tôi dùng điều khiển để chuyển trang.",
    "Notebook|ˈnəʊtbʊk|Vở ghi|I write in my notebook.|Tôi viết vào vở.",
    "Pen|pen|Bút mực|Can I borrow a pen?|Tôi mượn bút mực được không?",
    "Pencil|ˈpensl|Bút chì|Can I borrow a pencil?|Tôi mượn bút chì được không?",
    "Clock|klɒk|Đồng hồ|Look at the clock.|Hãy nhìn đồng hồ.",
    "Scissors|ˈsɪzəz|Kéo|I need a pair of scissors.|Tôi cần một chiếc kéo.",
    "Phone|fəʊn|Điện thoại|Can I use my phone?|Tôi có thể dùng điện thoại không?",
    "Plant|plɑːnt|Cây|We study the plant in class.|Chúng tôi tìm hiểu về cây trên lớp.",
    "Vase|vɑːz|Bình hoa|I see a vase on the desk.|Tôi nhìn thấy một bình hoa trên bàn.",
    "Cat|kæt|Mèo|I want to write about my cat.|Tôi muốn viết về con mèo của mình.",
    "Dog|dɒɡ|Chó|I want to write about my dog.|Tôi muốn viết về con chó của mình.",
    "Project|ˈprɒdʒekt|Dự án|We can finish our project today.|Hôm nay chúng ta có thể hoàn thành dự án.",
    "Idea|aɪˈdɪə|Ý tưởng|I have an idea.|Tôi có một ý tưởng.",
    "Plan|plæn|Kế hoạch|I agree with the plan.|Tôi đồng ý với kế hoạch.",
    "Team|tiːm|Nhóm|Our team can help.|Nhóm chúng tôi có thể giúp.",
  ];
  for (const row of surroundings) {
    const [word, ipa, meaning, example, vi] = row.split('|');
    if (Object.hasOwn(s.personal || {}, word)) continue;
    words.push({ word, ipa: '/' + ipa + '/', meaning, example, vi, definition: meaning,
      pos: 'Noun', type: 'Danh từ', level: 'A2', topic: 'Giao tiếp' });
  }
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
    s.saved[name] = { ...s.saved[name], collection, note };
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
