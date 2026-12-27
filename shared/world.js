(() => {
  const { el, box, row, hint, button, route, image, main, detail } = JourneyUI;
  const { on, params } = Lexico;
  const sample = [
    { name: 'Coffee', x: 16, y: 43 },
    { name: 'Phone', x: 56, y: 66 },
    { name: 'Plant', x: 87, y: 34 }
  ];
  const scene = el('figure', 'scene');
  const caption = hint('');
  caption.setAttribute('role', 'status');
  const options = el('div', 'chips');
  const info = el('div', 'stack');
  info.setAttribute('aria-live', 'polite');
  const choices = el('input');
  choices.placeholder = 'Tìm từ Anh hoặc Việt';
  choices.type = 'search';
  choices.setAttribute('aria-label', choices.placeholder);
  const results = el('div', 'wrap');
  const file = el('input');
  file.type = 'file';
  file.hidden = true;
  file.accept = 'image/png,image/jpeg,image/webp';
  const capture = button('Chụp ảnh', takePhoto, 'primary', 'camera_alt');
  const cancel = button('Hủy', reset);
  const liveControls = row(capture, cancel);
  const controls = el('div', 'camera-actions',
    button('Máy ảnh', openCamera, 'primary', 'photo_camera'),
    button('Tải ảnh', () => file.click(), 'soft', 'image'),
    button('Ảnh mẫu', reset, 'soft'));
  const video = el('video');
  video.playsInline = true;
  video.muted = true;
  const top = row(el('h2', '', 'Nhìn quanh bạn'), route('Bản đồ', 'map', {}, 'chip', 'hub'));
  main.append(top, scene, liveControls, caption, options, controls, file, info,
    el('h3', '', 'Tự chọn từ'), choices, results, route('Tra hoặc thêm từ khác', 'dictionary', {}, 'soft', 'search'),
    hint('Ảnh chỉ được xử lý trên thiết bị. Ảnh và video không được lưu vào sổ từ.'));
  let generation = 0;
  let detector;
  let stream;

  function select(name) {
    for (const b of [...scene.querySelectorAll('button'), ...options.children])
      b.setAttribute('aria-pressed', String(b.dataset.word === name));
    info.replaceChildren(detail(name));
  }

  function show(points) {
    options.replaceChildren();
    points.forEach(({ name, x, y }, i) => {
      const pin = button(String(i + 1), () => select(name), 'pin');
      pin.setAttribute('aria-label', 'Chọn ' + name);
      pin.style.left = 'clamp(24px, ' + x + '%, 100% - 24px)';
      pin.style.top = 'clamp(24px, ' + y + '%, 100% - 24px)';
      const chip = button((i + 1) + ' · ' + name, () => select(name), 'chip');
      pin.dataset.word = chip.dataset.word = name;
      scene.append(pin);
      options.append(chip);
    });
    if (points.length) select(points[0].name);
  }

  function stopCamera() {
    stream?.getTracks().forEach(track => track.stop());
    stream = null;
    video.srcObject = null;
    liveControls.hidden = true;
    controls.hidden = false;
  }

  function clear() {
    generation++;
    stopCamera();
    scene.classList.remove('sample-scene');
    scene.hidden = options.hidden = false;
    scene.replaceChildren();
    options.replaceChildren();
    info.replaceChildren();
    return generation;
  }

  function reset() {
    clear();
    scene.classList.add('sample-scene');
    const picture = image('world-cafe');
    picture.width = 1448;
    picture.height = 1086;
    picture.alt = 'Cốc cà phê bên trái, điện thoại ở giữa và chậu cây bên phải trên bàn gỗ';
    scene.append(picture);
    caption.textContent = 'Ảnh mẫu · Chọn một điểm hoặc một từ bên dưới.';
    show(sample);
  }

  async function openCamera() {
    const id = clear();
    caption.textContent = 'Đang chờ quyền truy cập máy ảnh…';
    controls.hidden = false;
    liveControls.hidden = false;
    capture.disabled = true;
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (id !== generation) {
        media.getTracks().forEach(track => track.stop());
        return;
      }
      stream = media;
      on(media.getVideoTracks()[0], () => {
        if (id !== generation) return;
        clear();
        caption.textContent = 'Máy ảnh đã dừng. Thử mở lại hoặc chọn ảnh khác.';
      }, 'ended');
      scene.append(video);
      video.srcObject = stream;
      await video.play();
      if (id !== generation) return;
      capture.disabled = false;
      controls.hidden = true;
      caption.textContent = 'Đưa đồ vật vào giữa khung hình rồi chụp.';
    } catch (error) {
      if (id !== generation) return;
      clear();
      caption.textContent = (error.name === 'NotAllowedError' ? 'Chưa có quyền dùng máy ảnh.' : 'Máy ảnh chưa sẵn sàng.') +
        ' Bạn có thể tải ảnh, dùng ảnh mẫu hoặc tự chọn từ.';
    }
  }

  function takePhoto() {
    if (video.videoWidth) analyze(video, video.videoWidth, video.videoHeight, ++generation);
  }

  async function loadDetector() {
    const base = '../shared/vendor/vision/';
    const { FilesetResolver, ObjectDetector } = await import('./vendor/vision/vision_bundle.mjs');
    return ObjectDetector.createFromOptions(await FilesetResolver.forVisionTasks(base + 'wasm'), {
      baseOptions: { modelAssetPath: base + 'efficientdet.tflite' },
      scoreThreshold: 0.42,
      maxResults: 20
    });
  }

  async function analyze(source, width, height, id) {
    const canvas = el('canvas');
    const scale = Math.min(1, 1100 / Math.max(width, height));
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    try {
      canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height);
      stopCamera();
      scene.replaceChildren(canvas);
      caption.textContent = 'Đang tìm đồ vật trên thiết bị…';
      detector ||= loadDetector();
      const model = await detector;
      if (id !== generation) return;
      const aliases = { 'cell phone': 'Phone', 'potted plant': 'Plant', 'dining table': 'Table', tv: 'Screen' };
      const points = [];
      for (const { categories, boundingBox: rect } of model.detect(canvas).detections) {
        const label = categories[0].categoryName;
        // Limit suggestions to words which lead to a practice scenario.
        const name = Vocabulary.find(aliases[label] || label)?.word;
        if (!name || !Journey.topicFor(name) || points.some(point => point.name === name)) continue;
        points.push({ name, x: (rect.originX + rect.width / 2) / canvas.width * 100,
          y: (rect.originY + rect.height / 2) / canvas.height * 100 });
        if (points.length === 5) break;
      }
      show(points);
      caption.textContent = points.length ? 'Gợi ý từ máy · Hãy kiểm tra trước khi lưu.' :
        'Chưa thấy đồ vật có trong từ điển. Thử ảnh rõ hơn hoặc tự chọn từ.';
    } catch {
      if (id !== generation) return;
      stopCamera();
      detector = null;
      caption.textContent = 'Không thể nhận diện trên thiết bị này. Hãy tự chọn từ hoặc dùng ảnh mẫu.';
    } finally {
      source.close?.();
    }
  }

  on(file, async () => {
    const upload = file.files[0];
    file.value = '';
    if (!upload) return;
    const id = clear();
    caption.textContent = 'Đang đọc ảnh…';
    try {
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(upload.type) || upload.size > 12000000) throw Error();
      const bitmap = await createImageBitmap(upload);
      if (id !== generation) return bitmap.close();
      await analyze(bitmap, bitmap.width, bitmap.height, id);
    } catch {
      if (id === generation) caption.textContent = 'Không đọc được ảnh. Chọn ảnh PNG, JPG hoặc WebP dưới 12 MB.';
    }
  }, 'change');

  function search() {
    const q = choices.value.toLowerCase().trim();
    const matches = q ? Vocabulary.words.filter(item =>
      (item.word + ' ' + item.meaning).toLowerCase().includes(q)).map(item => item.word) :
      ['Coffee', 'Book', 'Laptop', 'Suitcase'];
    results.replaceChildren(...matches.slice(0, 10).map(name => button(name, () => {
      select(name);
      info.querySelector('button').focus();
      info.scrollIntoView({ block: 'center' });
    }, 'chip')));
    if (!matches.length) results.append(hint('Chưa có từ này. Bạn có thể tự nhập nghĩa trong Tra từ.'));
  }
  on(choices, search, 'input');
  on(window, clear, 'pagehide');
  on(document, () => { if (document.hidden && !liveControls.hidden) reset(); }, 'visibilitychange');
  reset();
  search();
  const initial = Vocabulary.find(params.get('word'));
  if (initial) {
    select(initial.word);
    if (!sample.some(item => item.name === initial.word)) {
      scene.hidden = true;
      options.hidden = true;
      caption.textContent = 'Từ đang khám phá · ' + initial.word;
    }
  }
})();
