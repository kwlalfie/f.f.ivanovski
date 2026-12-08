(function () {
  const bar = document.querySelector('.bar--top');
  if (!bar) return;

  const links = bar.querySelector('.bar-links');
  const items = Array.from(links.children);
  const mark = bar.querySelector('.item--mark .cell');
  const markText = mark.firstElementChild;
  const menuItem = bar.querySelector('.item--menu');
  const btn = menuItem.querySelector('button');
  const panel = bar.querySelector('.menu-panel');

  function setOpen(open) {
    bar.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open);
    btn.firstElementChild.textContent = open ? 'CLOSE' : 'MENU';
  }

  // Show as many links as fit; move the rest into the dropdown
  function layout() {
    items.forEach(li => (li.hidden = false));
    menuItem.hidden = false;
    const menuW = menuItem.offsetWidth;
    menuItem.hidden = true;

    const markPad = parseFloat(getComputedStyle(mark).paddingLeft) * 2;
    const markMin = markText.offsetWidth + markPad + 16;   // 16 = breathing room
    const widths = items.map(li => li.offsetWidth);
    const total = widths.reduce((a, b) => a + b, 0);
    const room = bar.clientWidth - markMin;

    let visible = items.length;
    if (total > room) {
      let used = 0;
      visible = 0;
      for (const w of widths) {
        if (used + w > room - menuW) break;
        used += w;
        visible++;
      }
    }

    items.forEach((li, i) => (li.hidden = i >= visible));
    menuItem.hidden = visible === items.length;

    panel.replaceChildren(...items.slice(visible).map(li => {
      const c = li.cloneNode(true);
      c.hidden = false;
      return c;
    }));

    if (menuItem.hidden) setOpen(false);
  }

  btn.addEventListener('click', () => setOpen(!bar.classList.contains('is-open')));
  panel.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('click', e => { if (!bar.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });

  new ResizeObserver(layout).observe(bar);
  if (document.fonts) {
    document.fonts.ready.then(layout);
    document.fonts.addEventListener('loadingdone', layout);   // Inter loads late
  }
  window.addEventListener('load', layout);
  layout();
})();
