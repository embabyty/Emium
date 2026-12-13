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
function microPlay(root, stagger = 45, start = 120) {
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

/* favicons: use the site's real icon; if it has none (Google hands back a 16px globe) or it fails,
   swap in a coloured tile with the site's first letter */
function favLetter(img) {
  if (img.dataset.letterDone) return;
  img.dataset.letterDone = '1';
  let host = '';
  try { const u = new URL(img.src); host = u.searchParams.get('domain') || new URL(u.searchParams.get('url') || 'http://x').hostname; } catch (e) {}
  host = host.replace(/^www\.|^m\./, '');
  let hash = 0; for (const c of host) hash = (hash * 31 + c.charCodeAt(0)) | 0;
  const span = document.createElement('span');
  span.className = (img.className ? img.className + ' ' : '') + 'fav-letter';
  span.textContent = (host[0] || '?').toUpperCase();
  const cs = getComputedStyle(img), w = parseFloat(cs.width) || 20;
  span.style.cssText = `width:${w}px;height:${parseFloat(cs.height) || w}px;font-size:${Math.round(w * .58)}px;background:hsl(${Math.abs(hash) % 360} 62% 48%)`;
  img.replaceWith(span);
}
const isFavSrc = (src) => /s2\/favicons|faviconV2/.test(src || '');
addEventListener('load', (e) => { const i = e.target; if (i.tagName === 'IMG' && isFavSrc(i.src) && i.naturalWidth <= 16) favLetter(i); }, true);
addEventListener('error', (e) => { const i = e.target; if (i.tagName === 'IMG' && isFavSrc(i.src)) favLetter(i); }, true);
