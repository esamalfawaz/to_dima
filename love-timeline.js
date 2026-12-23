(() => {
  'use strict';
  const startDay = Date.UTC(2026, 11, 7);
  const dayMs = 86400000;
  // Count Jordanian calendar days, not 24-hour blocks since first opening.
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Amman', year: 'numeric', month: '2-digit', day: '2-digit'
  });
  const memories = [
    ['تاريخ ميلاد ديما ❤️', '2001-09-06', '6/9/2001', '♥'],
    ['تاريخ ميلاد عاصم ❤️', '1994-01-20', '20/1/1994', '♥'],
    ['تاريخ أول كلام بيننا ❤️', '2026-12-07', '7/12/2026', '♥'],
    ['تاريخ فحص زواجنا وأول طلعة مميزة بيننا ❤️', '2026-12-22', '22/12/2026', '♥']
  ];
  const roots = document.querySelectorAll('[data-love-timeline]');
  if (!roots.length) return;
  for (const root of roots) {
    root.innerHTML = '<div class="love-counter"><span class="love-heart" aria-hidden="true">♥</span><div><strong class="love-number">—</strong><span class="love-counter-label">من أيام حبنا</span></div></div><h2 class="love-heading">أيام لا تنسى</h2><ul class="love-dates"></ul>';
    const list = root.querySelector('.love-dates');
    for (const [label, isoDate, displayDate, icon] of memories) {
      const item = document.createElement('li');
      item.className = 'love-date';
      const mark = document.createElement('span');
      mark.className = 'love-date-icon';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = icon;
      const content = document.createElement('div');
      content.className = 'love-date-content';
      const heading = document.createElement('strong');
      heading.textContent = label;
      const time = document.createElement('time');
      time.dateTime = isoDate;
      const hindiDate = displayDate.replace(/[0-9]/g, digit => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);
      time.dir = 'rtl';
      time.setAttribute('aria-label', hindiDate);
      // Separate direction-isolated day/month/year to preserve right-to-left order.
      for (const [index, part] of hindiDate.split('/').entries()) {
        if (index > 0) {
          const separator = document.createElement('span');
          separator.textContent = '/';
          separator.setAttribute('aria-hidden', 'true');
          time.append(separator);
        }
        const segment = document.createElement('bdi');
        segment.dir = 'ltr';
        segment.textContent = part;
        time.append(segment);
      }
      content.append(heading, time);
      item.append(mark, content);
      list.append(item);
    }
  }
  function update() {
    const fields = Object.fromEntries(formatter.formatToParts(new Date()).map(part => [part.type, part.value]));
    const today = Date.UTC(Number(fields.year), Number(fields.month) - 1, Number(fields.day));
    const days = Math.max(0, Math.floor((today - startDay) / dayMs));
    for (const root of roots) {
      root.querySelector('.love-number').textContent = String(days).replace(/[0-9]/g, digit => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);
      root.querySelector('.love-counter-label').textContent = days === 1 ? 'يوم من أيام حبنا' : days >= 3 && days <= 10 ? 'أيام من حبنا' : 'يوم من أيام حبنا';
    }
  }
  update();
  setInterval(update, 15000);
  window.addEventListener('pageshow', update);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });
})();
