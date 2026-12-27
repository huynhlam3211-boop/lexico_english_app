(() => {
  const { el, row, hint, button, main, detail } = JourneyUI;
  const { on, params } = Lexico;
  const sample = [
    { name: 'Coffee', x: 24, y: 36 },
    { name: 'Phone', x: 55, y: 60 },
    { name: 'Plant', x: 82, y: 24 }
  ];
  const scene = el('figure', 'scene');
  const caption = hint('');
  caption.setAttribute('role', 'status');
  const options = el('div', 'chips');
  const info = el('div', 'stack world-details');
  info.setAttribute('aria-live', 'polite');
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
  const sources = el('section', 'stack world-sources', scene, liveControls, caption, options, controls, file);
  sources.setAttribute('aria-label', 'Ảnh nhận diện đồ vật');
  main.append(sources, info);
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
    const picture = el('img');
    picture.src = 'images/image_1.png';
    picture.width = 1376;
    picture.height = 768;
    picture.alt = 'Bàn gỗ quán cà phê với tách cà phê, điện thoại và chậu cây';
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
        ' Bạn có thể tải ảnh hoặc dùng ảnh mẫu.';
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
        'Chưa thấy đồ vật có trong từ điển. Hãy thử ảnh rõ hơn hoặc dùng ảnh mẫu.';
    } catch {
      if (id !== generation) return;
      stopCamera();
      detector = null;
      caption.textContent = 'Không thể nhận diện trên thiết bị này. Hãy dùng ảnh mẫu.';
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

  on(window, clear, 'pagehide');
  on(document, () => { if (document.hidden && !liveControls.hidden) reset(); }, 'visibilitychange');
  reset();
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
