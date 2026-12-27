(() => {
  const {
    page,
    $,
    $$,
    ui,
    all,
    text,
    bar,
    on,
    tap,
    link,
    go,
    sheet,
    jump,
    notice,
    state: s,
    save,
    today,
    daily,
    total,
    learned,
    score,
    complete,
    header,
    streak,
  } = Lexico;
  const time = (min) => Math.floor(min / 60) + 'h ' + (min % 60) + 'm';
  const week = 228 + total('minutes'),
    lessons = 18 + total('lessons');
  const unlocked = [
    learned() >= 300,
    lessons >= 25,
    s.submissions.some((x) => x.score >= 80),
    streak >= 30,
    s.speaking.length >= 10,
    (s.perfect || 0) >= 5,
  ];
  const count = 6 + unlocked.filter(Boolean).length;
  const rank = 1 + [1840, 1620, 1510, 1420, 1340, 1195, 1120].filter((v) => v > s.xp).length;
  const profile = () => go('profile');
  if (page === 'home') {
    on(ui('openProfile'), profile);
    tap(ui('avatar'), profile);
    const hour = new Date().getHours();
    text('greeting', (hour < 12 ? 'Chào buổi sáng' : hour < 18 ? 'Chào buổi chiều' : 'Chào buổi tối') + ', ' + s.name + '!');
    const value = (s.started === today() ? 12 : 0) + daily().words;
    const pct = Math.min(100, Math.round((value * 100) / s.daily));
    text('count', value);
    text('goal', '/ ' + s.daily + ' từ');
    text('percent', pct + '%');
    bar('bar', pct);
    text(
      'remaining',
      value >= s.daily
        ? 'Đã hoàn thành mục tiêu hôm nay!'
        : 'Lưu thêm ' + (s.daily - value) + ' từ để đạt mục tiêu.'
    );
    const goal = ui('count').closest('section');
    goal.classList.add('lex-goal');
    const goalLink = document.createElement('a');
    link(goalLink, value >= s.daily ? 'review' : 'dictionary');
    goalLink.textContent = value >= s.daily ? 'Ôn tập ngay' : 'Tra từ';
    goalLink.className = 'lex-goal-link';
    goal.append(goalLink);
    text('due', Vocabulary.due().length + ' thẻ cần ôn tập');
    text('week', time(week) + ' tổng cộng · ' + Math.round((week / 198) * 100) + '% mục tiêu');
    if (s.everyday?.finished) {
      link(ui('resume'), 'kingdom');
      ui('resume').textContent = 'Học tiếp →';
      $('[data-component-id="card-learning-continuation"] h2').textContent = 'Learning Kingdom';
      $('[data-component-id="card-learning-continuation"] p').textContent = 'Chọn chặng tiếp theo';
    }
    const chart = $('#weekly-activity-chart');
    if (chart) {
      [...chart.children].forEach((c, i) => {
        tap(c, () => go('activity', { weekday: i }));
        c.style.setProperty('--chart-delay', i * 65 + 'ms');
      });
      if ('IntersectionObserver' in window) {
        chart.classList.add('chart-rising');
        const observer = new IntersectionObserver((entries) => {
          if (entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.25)) {
            chart.classList.add('chart-visible');
            observer.disconnect();
          }
        }, { threshold: 0.25, rootMargin: '0px 0px -80px 0px' });
        observer.observe(chart);
      }
    }
    return;
  }
  if (page === 'profile') {
    const input = $('#name-input');
    input.value = s.name;
    $('#profile-name').textContent = s.name;
    text('badges', count + ' / 12 đã mở');
    on($('#edit-profile-btn'), () => {
      input.value = s.name;
      input.focus();
    });
    on($('#save-profile-btn'), () => {
      s.name = input.value.trim() || s.name;
      save();
    });
    on(
      input,
      (e) => {
        if (e.key === 'Enter') $('#save-profile-btn').click();
      },
      'keydown'
    );
    $$('.toggle-switch').forEach((b) => {
      const k = b.dataset.setting;
      const render = () => b.setAttribute('aria-checked', String(s[k]));
      render();
      on(b, () => {
        s[k] = !s[k];
        render();
        save();
      });
    });
    const renderGoal = () => {
      $('#daily-goal-value').textContent = s.daily + ' từ / ngày';
    };
    on($('#daily-goal-btn'), () => {
      const options = [10, 15, 20, 30].map((words) => {
        const current = words === s.daily;
        return [words + ' từ / ngày' + (current ? ' · Hiện tại' : ''), () => {
          s.daily = words;
          s.reviewGoal = words;
          renderGoal();
          save();
        }, current];
      });
      const picker = sheet('Mục tiêu mỗi ngày', 'Chọn số từ bạn muốn học mỗi ngày.', options);
      $('header button', picker).setAttribute('aria-label', 'Đóng');
    });
    renderGoal();
    on(ui('resetLearning'), () => {
      sheet('Xóa toàn bộ dữ liệu Lexico?', 'Thao tác này không thể hoàn tác. Từ đã lưu, bản nháp, bài học, hội thoại và phần thưởng trên trình duyệt này sẽ bị xóa.', [
        ['Hủy', null, true],
        ['Xóa vĩnh viễn dữ liệu Lexico', () => {
          try {
            localStorage.removeItem('lexico.prototype.v1');
            localStorage.removeItem('lexico_learn_present_simple_v1');
            sessionStorage.removeItem('lexico.celebration');
            sessionStorage.removeItem('lexico.savedWord');
            jump('home');
          } catch {
            notice('Trình duyệt không cho phép xóa dữ liệu.');
          }
          return false;
        }]
      ]);
    });
    return;
  }
  if (page === 'headerPreview') {
    const [person, back, more, exit] = $$('button');
    on(person, profile);
    on(back, () => go('home'));
    on(exit, () => go('kingdom'));
    on(more, () =>
      sheet('Tùy chọn', '', [
        ['Tra từ', () => jump('dictionary')],
        ['Ôn tập', () => jump('review')],
      ])
    );
  }
  if (page === 'stats') {
    text('week', time(week));
    text('accuracy', score() + '%');
    text('words', 42 + total('words'));
    text('lessons', lessons);
    const grid = $('#heatmap-grid'),
      cells = $$('.heat-cell'),
      original = cells.map((b) => ({ ...b.dataset }));
    // Keep the exported calendar sample on its original date. Other months use the same cell styles.
    const now = new Date(),
      cursor = new Date(now.getFullYear(), now.getMonth(), 1);
    const sample = cells[0],
      empty = grid.lastElementChild.cloneNode(true);
    function draw() {
      const y = cursor.getFullYear(),
        m = cursor.getMonth(),
        seed = y === 2026 && m === 11;
      $('#month-label').textContent = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      const len = new Date(y, m + 1, 0).getDate(),
        start = (cursor.getDay() + 6) % 7;
      grid.replaceChildren();
      for (let i = 0; i < start; i++) grid.append(document.createElement('div'));
      for (let i = 1; i <= len; i++) {
        const date = new Date(y, m, i),
          key = today(date);
        if (key > today()) {
          const cell = empty.cloneNode(true);
          cell.textContent = i;
          grid.append(cell);
          continue;
        }
        const d = s.days[key] || {},
          base = seed ? original[i - 1] : null;
        const cell = (seed ? cells[i - 1] : null) || sample.cloneNode(true);
        const mins = (base ? parseInt(base.mins) : (i * 17 + m) % 49) + (d.minutes || 0);
        const xp = (base ? parseInt(base.xp) : Math.floor(mins / 10) * 10) + (d.xp || 0);
        const num = (base ? parseInt(base.lessons) : Math.floor(mins / 16)) + (d.lessons || 0);
        cell.textContent = i;
        cell.dataset.day =
          date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) +
          (key === today() ? ' (Today)' : '');
        cell.dataset.mins = mins + 'm';
        cell.dataset.xp = xp + ' XP';
        cell.dataset.lessons = num + ' lessons';
        cell.style.setProperty('--calendar-wave-delay', (i - 1) * 65 + 'ms');
        if (!cells.includes(cell)) {
          const active = mins > 35;
          cell.style.backgroundColor = active ? '#ffb347' : mins > 15 ? '#ffe5cc' : '#f1f5f9';
          cell.toggleAttribute('data-high-activity', active);
          on(cell, () => {
            for (const [key, value] of Object.entries({
              title: cell.dataset.day,
              mins: cell.dataset.mins,
              xp: cell.dataset.xp,
              lessons: cell.dataset.lessons,
            }))
              $('#sheet-day-' + key).textContent = value;
            $('#day-sheet-backdrop').hidden = false;
          });
        }
        grid.append(cell);
      }
    }
    on($('#prev-month-btn'), () => {
      cursor.setMonth(cursor.getMonth() - 1);
      draw();
    });
    on($('#next-month-btn'), () => {
      cursor.setMonth(cursor.getMonth() + 1);
      draw();
    });
    draw();
  }
  if (page === 'activity') {
    let offset = 0;
    const bars = $$('#weekly-bars > div');
    const colors = ['bg-subtle-surface', 'bg-orange-pastel', 'bg-soft-orange', 'bg-light-orange', 'bg-primary'];
    const cutoffs = [0, 25, 30, 39];
    const weekdays = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];
    const sampleWeek = [25, 38, 20, 52, 35, 30, 28];
    function draw() {
      const end = new Date();
      end.setDate(end.getDate() + ((7 - end.getDay()) % 7) + offset * 7);
      const start = new Date(end);
      start.setDate(start.getDate() - 6);
      const label = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      $('#week-range-label').textContent =
        label(start) + ' – ' + (start.getMonth() === end.getMonth() ? end.getDate() : label(end));
      $('#week-goal-label').textContent = 'Mục tiêu hằng ngày · ' + s.minutes + ' phút';
      text('minuteGoal', s.minutes + 'm goal');
      const values = sampleWeek.map((sample, i) => {
        const date = new Date(start);
        date.setDate(start.getDate() + i);
        const savedMinutes = s.days[today(date)]?.minutes || 0;
        const sampleMinutes = offset === 0 ? sample : offset < 0 ? (Math.abs(i * 11 + offset * 7) % 50) + 5 : 0;
        return sampleMinutes + savedMinutes;
      });
      const peak = Math.max(...values);
      const sum = values.reduce((minutes, value) => minutes + value, 0);
      const metGoal = values.filter((value) => value >= s.minutes).length;
      text('weekStudyTotal', sum + ' phút');
      text('weekStudyBestDay', peak > 0 ? weekdays[values.indexOf(peak)] + ' · ' + peak + ' phút' : 'Chưa có dữ liệu');
      text('weekStudyAverage', Math.round(sum / values.length) + ' phút');
      text('weekStudyInsight', 'Bạn đã đạt mục tiêu ' + metGoal + '/' + values.length + ' ngày trong tuần này.');
      const scale = Math.max(60, s.minutes, peak);
      const height = (minutes) => (minutes / scale) * 100 + '%';
      ui('minuteGoal').parentElement.style.bottom = height(s.minutes);
      bars.forEach((b, i) => {
        const value = values[i];
        const column = b.children[1];
        b.firstElementChild.textContent = value + 'm';
        b.toggleAttribute('data-peak', value > 0 && value === peak);
        column.style.height = height(value);
        column.classList.remove(...colors);
        column.classList.add(colors[cutoffs.filter((cutoff) => value > cutoff).length]);
      });
    }
    on($('#prev-week-btn'), () => {
      offset--;
      draw();
    });
    on($('#next-week-btn'), () => {
      offset++;
      draw();
    });
    $$('.goal-opt').forEach((b) =>
      on(b, () => {
        s.minutes = Number(b.dataset.goal);
        save();
        draw();
      })
    );
    bars.forEach((b) =>
      tap(b, () => notice(b.lastElementChild.textContent + ' · ' + b.firstElementChild.textContent))
    );
    draw();
  }
  if (page === 'achievements') {
    text('words', learned() + '/300');
    bar('wordBar', learned() / 3);
    text('lessons', lessons + '/25');
    bar('lessonBar', lessons * 4);
    text('badges', count + ' / 12 huy hiệu đã mở');
    const cards = $$('.badge-card');
    cards.slice(6).forEach((card, i) => {
      card.dataset.req = card.dataset.req.replace('248/300', learned() + '/300').replace('18/25', lessons + '/25');
      if (!unlocked[i]) return;
      const token = 'badge-' + i;
      complete(token, parseInt(card.dataset.reward), { lessons: 0 });
      card.dataset.status = 'unlocked';
      card.dataset.tone = cards[0].dataset.tone;
      card.dataset.date = 'Đã mở ngày ' + s.awards[token].date.split('-').reverse().join('/');
      card.className = cards[0].className;
      card.firstElementChild.className = cards[0].firstElementChild.className;
      card.firstElementChild.lastElementChild.remove();
    });
  }

  if (page === 'league' || page === 'friends') {
    const friends = page === 'friends';
    const list = $(friends ? 'section[aria-label="Friends standings"]' : 'section[aria-label="League standings"]');
    const rows = [...list.children].slice(friends ? 0 : 1);
    const points = (b) => Number(b.lastElementChild.textContent.replace(/\D/g, ''));
    const mine = ui('rank').parentElement;
    text('you', s.name + ' (You)');
    text('yourName', s.name);
    if (friends) {
      text('ranking', s.xp >= 1420 ? 'Hạng 1 trong 8 bạn bè' : 'Hạng 2 trong 8 bạn bè');
      text('gap', (s.xp >= 1420 ? 'Cao hơn' : 'Thấp hơn') + ' Linh Tran ' + Math.abs(1420 - s.xp) + ' XP');
    } else {
      text('rank', rank);
      if (s.awards.promotion) {
        text('league', 'Royal Guard League');
        ui('promotion').firstChild.textContent = 'Top 5 thăng lên hạng ';
        $('strong', ui('promotion')).textContent = 'Champion';
      }
      tap(ui('yourName').parentElement.parentElement, profile);
      const podium = $$('section[aria-label="Top 3 podium"] .grid > div');
      const podiumGrid = podium[0]?.parentElement;
      if (podiumGrid && 'IntersectionObserver' in window) {
        podiumGrid.classList.add('podium-rising');
        const observer = new IntersectionObserver((entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            podiumGrid.classList.add('podium-visible');
            observer.disconnect();
          }
        });
        observer.observe(podiumGrid);
      }
      if (rank < 4 && podium.length === 3) {
        const top = [podium[1], podium[0], podium[2]];
        const people = top.map((b) => ({
          label: $('img', b).alt,
          pic: $('img', b).src,
          score: parseInt([...b.children].find((x) => x.textContent.includes('XP')).textContent.replace(',', '')),
        }));
        people.splice(rank - 1, 0, {
          label: s.name,
          pic: '../new_material/Orange%20Bear%20Mullet%20Avatar.png',
          score: s.xp,
        });
        top.forEach((b, i) => {
          const p = people[i],
            img = $('img', b),
            label = [...b.children].find((x) => x.textContent.trim() === img.alt);
          if (label) label.textContent = p.label;
          img.alt = p.label;
          img.src = p.pic;
          [...b.children].find((x) => x.textContent.includes('XP')).textContent =
            p.score.toLocaleString('en-US') + ' XP';
        });
        const p = people[3],
          swap = rows[0].cloneNode(true);
        swap.children[1].textContent = 'CL';
        $('p', swap).textContent = p.label;
        swap.lastElementChild.textContent = '1,510 XP';
        rows.splice(rows.indexOf(mine), 1, swap);
        mine.remove();
      }
      podium.forEach((b) =>
        tap(b, () => {
          const user = $('img', b).alt;
          if (user === s.name) profile();
          else
            sheet(user, [...b.children].find((x) => x.textContent.includes('XP')).textContent, [
              ['Friends', () => jump('friends')],
            ]);
        })
      );
    }
    rows
      .sort((a, b) => points(b) - points(a))
      .forEach((row, i) => {
        list.append(row);
        row.firstElementChild.textContent = i + (friends ? 1 : 4);
        tap(row, () => {
          if (row === mine) return profile();
          const user = $('p', row)?.textContent.trim() || row.children[2].textContent.trim();
          sheet(user, row.lastElementChild.textContent.trim(), [
            ['Friends', () => jump('friends')],
            ['League Roadmap', () => jump('roadmap')],
          ]);
        });
      });
    if (!friends && 'IntersectionObserver' in window) {
      // A short demonstration of other learners earning XP during this visit.
      // Keep the real learner's locally earned XP intact and leave the podium in place.
      const snapshot = {
        'Khanh Tran': 1490,
        'Mai Pham': 1480,
        'Huy Vo': 1500,
        'Nhi Luu': 1495,
      };
      const pinnedChange = ui('yourName').nextElementSibling;
      const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
      let visible = false;
      let timer;
      function updateStandings() {
        if (!visible || document.hidden || document.querySelector('dialog[open]')) {
          timer = setTimeout(updateStandings, 1000);
          return;
        }
        observer.disconnect();
        const previous = new Map(rows.map((row, i) => [row, { place: i, top: row.getBoundingClientRect().top }]));
        for (const row of rows) {
          const name = $('p', row).textContent.trim();
          if (row !== mine && Object.hasOwn(snapshot, name)) {
            row.lastElementChild.textContent = snapshot[name].toLocaleString('en-US') + ' XP';
          }
        }
        rows.sort((a, b) => points(b) - points(a));
        rows.forEach((row) => list.append(row));
        rows.forEach((row, i) => {
          row.firstElementChild.textContent = i + 4;
          const change = previous.get(row).place - i;
          const badge = $('p', row).nextElementSibling;
          badge.classList.toggle('text-on-success-container', change > 0);
          badge.classList.toggle('text-on-error-container', change < 0);
          badge.classList.toggle('text-secondary-text', change === 0);
          badge.replaceChildren();
          if (change) {
            const arrow = document.createElement('span');
            arrow.className = 'material-symbols-outlined text-[13px]';
            arrow.setAttribute('aria-hidden', 'true');
            arrow.textContent = change > 0 ? 'arrow_upward' : 'arrow_downward';
            badge.append(arrow, String(Math.abs(change)));
          } else {
            badge.textContent = '—';
          }
          if (row === mine) {
            text('rank', i + 4);
            pinnedChange.textContent = change > 0 ? '+' + change : change < 0 ? String(change) : '—';
            pinnedChange.classList.toggle('bg-success-container', change >= 0);
            pinnedChange.classList.toggle('text-on-success-container', change >= 0);
            pinnedChange.classList.toggle('bg-error-container', change < 0);
            pinnedChange.classList.toggle('text-on-error-container', change < 0);
          }
          const delta = previous.get(row).top - row.getBoundingClientRect().top;
          if (delta && !reducedMotion.matches) {
            row.animate([{ transform: 'translateY(' + delta + 'px)' }, { transform: 'translateY(0)' }], {
              duration: 1150,
              easing: 'cubic-bezier(.4,0,.2,1)',
            });
          }
        });
      }
      const observer = new IntersectionObserver((entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        if (visible && timer === undefined) timer = setTimeout(updateStandings, 1500);
      }, { threshold: .1, rootMargin: '0px 0px -164px 0px' });
      observer.observe(list);
      on(window, () => {
        clearTimeout(timer);
        observer.disconnect();
      }, 'pagehide');
    }
  }
  if (page === 'roadmap') {
    const promoted = !!s.awards.promotion;
    text('place', 'Hạng ' + rank + ' · Top 10 được thăng hạng');
    if (promoted) {
      text('rank', 'Rank 3 / 5');
      text('current', 'Completed');
      text('next', 'Current Rank');
      text('unlock', '+250 xu · Huy hiệu Hoàng gia');
      text('place', 'Knight League · Completed');
    }
    $$('main h2').forEach((h, i) =>
      tap(h.parentElement.parentElement.parentElement, () => {
        if (i === 2) return go('promotion');
        sheet(h.textContent.trim(), h.parentElement.parentElement.querySelector('p')?.textContent.trim() || '', [
          ['League', () => jump('league')],
        ]);
      })
    );
  }
  if (page === 'promotion') {
    const claim = ui('claim');
    if (s.awards.promotion) {
      const label = claim.lastElementChild;
      label.textContent = 'Đã nhận · +250 xu';
      label.style.color = '#fff';
    }
    on(claim, () => {
      if (!s.awards.promotion) {
        s.coins += 250;
        complete('promotion', 0, { lessons: 0 });
      }
    });
  }
})();
