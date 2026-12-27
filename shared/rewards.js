// Presentation only. XP and study days are committed by Lexico.complete before navigation.
window.LexicoRewards = (() => {
  const { $, all, on, page, state, today, tap, sheet, jump } = Lexico;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const flame = `<svg class="lex-flame" viewBox="0 0 48 56" fill="none" aria-hidden="true">
    <path fill="#FF8200" d="M22 1C26 14 5 17 4 33a20 20 0 0 0 40 0c0-8-4-15-9-19 .6 5-1 8-3 9C34 12 29 5 22 1Z"/>
    <path fill="#FFB62F" d="M8 34c0-7 6-11 11-16-2 9 4 9 7 2 2 7 12 9 12 19a15 15 0 0 1-30-5Z"/>
    <path fill="#FFF4C6" d="M24 29c-1 6-9 8-9 15a9 9 0 0 0 18 0c0-6-5-8-9-15Z"/>
  </svg>`;

  function element(tag, className, label) {
    const el = document.createElement(tag);
    el.className = className;
    if (label !== undefined) el.textContent = label;
    return el;
  }

  // A rolling local week includes the prototype's initial streak and actual past lessons.
  function week() {
    const list = element('span', 'lex-week');
    const offset = state.last === today() ? 0 : 1;
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const active = state.days[today(date)]?.lessons > 0 || (i >= offset && i < Lexico.streak + offset);
      const day = element('span', active ? 'is-studied' : '');
      const label = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][date.getDay()];
      day.append(element('span', '', label), element('b', '', active ? '✓' : date.getDate()));
      day.setAttribute('aria-label', date.toLocaleDateString('vi-VN') + (active ? ', đã học' : ', chưa học'));
      if (!i) day.setAttribute('aria-current', 'date');
      day.style.setProperty('--day', 6 - i);
      list.append(day);
    }
    return list;
  }

  function showStreak() {
    const n = Lexico.streak;
    const active = state.last === today();
    const box = sheet('Chuỗi học tập', '', page === 'stats' ? [] : [
      ['Xem thống kê', () => jump('stats'), true],
    ]);
    box.classList.add('lex-streak-sheet');
    const content = element('div', 'lex-week-detail');
    const art = element('div', 'lex-ember');
    art.innerHTML = flame;
    const message = active
      ? 'Ngày hôm nay đã được ghi nhận. Hẹn bạn ngày mai!'
      : n ? 'Hoàn thành một bài hôm nay để giữ chuỗi.' : 'Hoàn thành một bài để bắt đầu chuỗi mới.';
    const goal = (Math.floor(n / 7) + 1) * 7;
    const progress = element('progress', 'lex-streak-progress');
    progress.max = goal;
    progress.value = n;
    progress.setAttribute('aria-label', 'Mốc tiếp theo');
    content.append(art, element('h2', '', n + ' ngày liên tiếp'), element('p', '', message),
      week(), element('strong', '', 'Còn ' + (goal - n) + ' ngày để đạt mốc ' + goal + ' ngày'), progress);
    $('header', box).after(content);
  }

  for (const number of all('streak')) {
    const trigger = number.parentElement;
    trigger.classList.add('lex-streak-trigger');
    trigger.setAttribute('aria-label', 'Chuỗi học ' + Lexico.streak + ' ngày. Xem chi tiết');
    trigger.setAttribute('aria-haspopup', 'dialog');
    const icon = $('.material-symbols-outlined', trigger);
    if (icon) icon.outerHTML = flame;
    tap(trigger, showStreak);
  }

  function burst(target) {
    if (reduced.matches || !target.animate) return;
    const layer = element('span', 'lex-burst');
    layer.setAttribute('aria-hidden', 'true');
    target.append(layer);
    const colors = ['#FF8200', '#FFC037', '#16B88A', '#6585FF', '#FC7090'];
    for (let i = 0; i < 28; i++) {
      const bit = element('i', '');
      bit.style.background = colors[i % colors.length];
      layer.append(bit);
      const x = (i % 2 ? -1 : 1) * (75 + Math.random() * 100);
      const y = -35 - Math.random() * 100;
      const spin = 180 + Math.random() * 440;
      const frames = Array.from({ length: 17 }, (_, j) => {
        const t = j / 16;
        return {
          transform: 'translate(' + x * (1 - (1 - t) ** 2) + 'px,' +
            (4 * y * t * (1 - t) + t * t * 150) + 'px) rotate(' + spin * t + 'deg)',
          opacity: Math.min(1, t * 10, (1 - t) * 4),
        };
      });
      bit.animate(frames, { duration: 950 + Math.random() * 420, delay: 80 + Math.random() * 150, fill: 'both' });
    }
    const clear = () => {
      layer.remove();
      reduced.removeEventListener('change', clear);
    };
    reduced.addEventListener('change', clear);
    setTimeout(clear, 1600);
  }

  function celebrate(token, dialog) {
    const award = state.awards[token];
    let cue;
    try {
      cue = JSON.parse(sessionStorage.getItem('lexico.celebration'));
      if (cue?.token === token) sessionStorage.removeItem('lexico.celebration');
    } catch { /* Static results also work without session storage. */ }
    const fresh = !!award && cue?.token === token && award.date === today();
    const main = dialog || $('main');
    const card = element(dialog ? 'div' : 'button', 'lex-streak-card');
    const badge = element('span', 'lex-streak-icon');
    badge.innerHTML = flame;
    const title = Lexico.streak ? Lexico.streak + ' ngày liên tiếp' : 'Bắt đầu chuỗi mới';
    card.append(badge, element('strong', '', title));
    if (dialog) {
      $('p', dialog).after(card);
    } else {
      card.type = 'button';
      card.setAttribute('aria-haspopup', 'dialog');
      const arrow = element('span', 'lex-streak-arrow');
      arrow.setAttribute('aria-hidden', 'true');
      card.append(arrow);
      on(card, showStreak);
      main.children[1].after(card);
    }
    if (!fresh) return;
    main.classList.add('lex-earned');
    if (cue.first) card.classList.add('lex-day-earned');
    if (reduced.matches) return;
    burst(dialog || main.firstElementChild);
    const points = $('[data-ui="points"], #xp-counter', main);
    if (!points || !award.xp) return;
    const value = points.lastChild;
    const finish = value.textContent;
    points.setAttribute('aria-label', finish.trim());
    const start = performance.now();
    function count(now) {
      const t = Math.max(0, Math.min(1, (now - start) / 630));
      if (t >= 1 || reduced.matches) {
        value.textContent = finish;
        return;
      }
      value.textContent = ' +' + Math.round(award.xp * (1 - (1 - t) ** 3)) + ' XP';
      requestAnimationFrame(count);
    }
    requestAnimationFrame(count);
  }
  return { celebrate, burst };
})();
