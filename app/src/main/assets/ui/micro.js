/* micro-animations: every menu icon gets its own little move (ghost blinks + swishes, star outlines then refills…).
   microTag() labels icons by name; they play on hover/press, and microPlay() runs them once, staggered, as a menu opens. */
function microTag(root) {
  root.querySelectorAll('svg > use').forEach((u) => {
    const svg = u.parentNode, id = (u.getAttribute('href') || '').replace('#i-', '');
    svg.dataset.i = id;
    const host = svg.closest('button, .row, .m-item, .switch-row');
    if (host) host.classList.add('mi');
  });
}
function microPlay() { /* removed: icons only move on hover / press now */ }
function _unusedMicroPlay(root, stagger = 45, start = 120) {
  if (!((typeof MOTION_SCALE !== 'undefined' ? MOTION_SCALE : MOTION) > 0)) return;
  [...root.querySelectorAll('svg[data-i]')].forEach((s, i) => {
    s.classList.remove('mi-play');
    setTimeout(() => { s.classList.add('mi-play'); s.addEventListener('animationend', () => s.classList.remove('mi-play'), { once: true }); }, start + i * stagger);
  });
}
// press/hover replays the icon's move
document.addEventListener('pointerdown', (e) => {
  const host = e.target.closest && e.target.closest('.mi');
  const s = host && host.querySelector('svg[data-i]');
  if (!s) return;
  s.classList.remove('mi-play'); void s.getBoundingClientRect(); s.classList.add('mi-play');
  s.addEventListener('animationend', () => s.classList.remove('mi-play'), { once: true });
}, true);

// hover animations only for real mice (touch screens play them on press instead)
if (matchMedia('(hover: hover)').matches) document.documentElement.classList.add('hov');

/* settings: section chips that jump + highlight as you scroll, and a search that filters settings */
function settingsNav(body, scroller) {
  const cards = [...body.querySelectorAll('.set-card')];
  if (!cards.length) return;
  const nav = document.createElement('div');
  nav.className = 'set-nav';
  nav.innerHTML = `<label class="set-find"><svg><use href="#i-search"/></svg><input placeholder="Search settings" spellcheck="false"></label><div class="set-chips"></div>`;
  const chips = nav.querySelector('.set-chips');
  cards.forEach((c, i) => {
    const h = c.querySelector('h3');
    const b = document.createElement('button');
    b.textContent = h ? h.textContent.replace(/ &.*/, '') : 'Section';
    b.onclick = () => {
      const top = c.offsetTop - nav.offsetHeight - 6;
      scroller.scrollTo({ top, behavior: 'smooth' });
    };
    chips.appendChild(b);
  });
  body.prepend(nav);
  const mark = () => {
    if (!cards[cards.length - 1].offsetTop) return; // not laid out yet (panel still opening)
    const y = scroller.scrollTop + nav.offsetHeight + 40;
    let cur = 0;
    cards.forEach((c, i) => { if (c.offsetTop <= y) cur = i; });
    [...chips.children].forEach((b, i) => b.classList.toggle('on', i === cur));
    const on = chips.children[cur];
    if (on) chips.scrollTo({ left: on.offsetLeft - chips.clientWidth / 2 + on.offsetWidth / 2, behavior: 'smooth' });
  };
  scroller.addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true });
  mark(); setTimeout(mark, 80); setTimeout(mark, 400);
  const empty = document.createElement('div');
  empty.className = 'set-empty'; empty.textContent = 'No settings match that'; empty.hidden = true;
  body.appendChild(empty);
  nav.querySelector('input').addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    let any = false;
    cards.forEach((c) => {
      const rows = [...c.querySelectorAll('.switch-row, .seg-row, .btn-row, .swatches, .set-input, .about, details, p')];
      const cardHit = !q || c.textContent.toLowerCase().includes(q);
      c.classList.toggle('hit-none', !cardHit);
      if (cardHit) any = true;
      if (q && (c.querySelector('h3') || {}).textContent.toLowerCase().includes(q)) { rows.forEach((r) => r.hidden = false); return; }
      rows.forEach((r) => { r.hidden = !!q && !r.textContent.toLowerCase().includes(q) && !r.querySelector('input'); });
    });
    empty.hidden = any;
    chips.parentElement.querySelector('.set-chips').style.display = q ? 'none' : '';
  });
}
