// The slide engine: left/right between slides, down opens the details.
// Each slide (.col) gets a "slide:enter" event when the reader arrives and "slide:leave" when they go.
// Pieces listen for those through onSlide() in ./slide.js.
export function startDeck() {
  const $ = id => document.getElementById(id);
  const deck = $('sb-deck');
  const cols = [...deck.querySelectorAll('.col')];
  const cnt = $('sb-cnt'), prev = $('sb-prev'), next = $('sb-next'), more = $('sb-more'), menu = $('sb-menu'), outline = $('sb-outline'), goNext = $('sb-go');
  let cur = -1;

  // built-in quiz
  deck.querySelectorAll('.quiz').forEach(q => q.addEventListener('click', e => {
    const b = e.target.closest('.opt'); if (!b) return;
    q.querySelectorAll('.opt').forEach(o => o.setAttribute('aria-pressed', String(o === b)));
    q.querySelectorAll('.fb').forEach(f => { f.hidden = f.dataset.fb !== b.dataset.i; });
  }));

  const isOpen = c => c.scrollTop > 40;
  const hasDetail = c => c.classList.contains('has-detail');
  function hud() {
    const c = cols[cur];
    cnt.textContent = (cur + 1) + ' / ' + cols.length;
    prev.disabled = cur === 0;
    const last = cur === cols.length - 1;
    next.disabled = last && !goNext; next.hidden = last && !!goNext; if (goNext) goNext.hidden = !last;
    more.hidden = !hasDetail(c); more.textContent = isOpen(c) ? '↑ Slide' : '↓ Details';
  }
  function arrive(i) {
    if (i === cur) return;
    const was = cur; cur = i;
    cols.forEach((c, k) => { if (k !== cur) c.scrollTop = 0; c.classList.toggle('here', k === cur); });
    if (was >= 0) cols[was].dispatchEvent(new CustomEvent('slide:leave'));
    cols[cur].dispatchEvent(new CustomEvent('slide:enter'));
    history.replaceState(null, '', '#' + cols[cur].id);
    outline.querySelectorAll('li').forEach((li, k) => li.classList.toggle('here', k === cur));
    hud();
  }
  function go(i, smooth = true) {
    i = Math.max(0, Math.min(cols.length - 1, i));
    deck.scrollTo({ left: i * deck.clientWidth, behavior: smooth ? 'smooth' : 'auto' });
    if (!smooth) arrive(i);
  }
  let st; deck.addEventListener('scroll', () => { clearTimeout(st); st = setTimeout(() => arrive(Math.round(deck.scrollLeft / deck.clientWidth)), 90); });
  cols.forEach(c => c.addEventListener('scroll', () => { if (cols[cur] === c) hud(); }));
  function toggle() { const c = cols[cur]; if (!hasDetail(c)) return; c.scrollTo({ top: isOpen(c) ? 0 : c.querySelector('.face').offsetHeight, behavior: 'smooth' }); }
  function openOutline(on) { outline.hidden = !on; if (on) { const a = outline.querySelectorAll('a[data-go]')[cur]; a && a.focus(); } else menu.focus(); }

  prev.addEventListener('click', () => go(cur - 1));
  next.addEventListener('click', () => go(cur + 1));
  more.addEventListener('click', toggle);
  menu.addEventListener('click', () => openOutline(true));
  outline.addEventListener('click', e => {
    const a = e.target.closest('a[data-go]');
    if (a) { e.preventDefault(); openOutline(false); go(+a.dataset.go, false); }
    else if (e.target.closest('[data-close]') || e.target === outline) openOutline(false);
  });
  deck.querySelectorAll('[data-up]').forEach(b => b.addEventListener('click', () => cols[cur].scrollTo({ top: 0, behavior: 'smooth' })));
  // links to other slides in this chapter
  deck.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const k = cols.findIndex(c => '#' + c.id === a.getAttribute('href'));
    if (k >= 0) { e.preventDefault(); cols[cur].scrollTo({ top: 0 }); go(k); }
  });
  window.addEventListener('keydown', e => {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    if (!outline.hidden) { if (e.key === 'Escape') openOutline(false); return; }
    if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable],[data-keys]')) return;
    const c = cols[cur];
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); if (cur === cols.length - 1 && goNext) location.href = goNext.href; else go(cur + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(cur - 1); }
    else if (e.key === 'ArrowDown' || (e.key === ' ' && !e.shiftKey && !e.target.closest('button,a'))) { e.preventDefault(); isOpen(c) ? c.scrollBy({ top: 260, behavior: 'smooth' }) : toggle(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); c.scrollBy({ top: -260, behavior: 'smooth' }); }
    else if (e.key === 'Escape') { c.scrollTo({ top: 0, behavior: 'smooth' }); }
    else if (e.key === 'Home') { e.preventDefault(); go(0); }
    else if (e.key === 'End') { e.preventDefault(); go(cols.length - 1); }
    else if (e.key === 'o' || e.key === 'm') { openOutline(true); }
    else if (e.key === 'f') { fullscreen(); }
  });
  window.addEventListener('resize', () => { deck.scrollLeft = cur * deck.clientWidth; });
  function fullscreen() { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {} }
  $('sb-fs').addEventListener('click', fullscreen);
  if (!document.documentElement.requestFullscreen) $('sb-fs').hidden = true;

  // start where the address says: #slide-name or #3
  function fromHash() {
    const h = decodeURIComponent(location.hash.slice(1));
    let k = cols.findIndex(c => c.id === h);
    if (k < 0 && /^\d+$/.test(h)) k = +h - 1;
    return k >= 0 && k < cols.length ? k : 0;
  }
  window.addEventListener('hashchange', () => { const k = fromHash(); if (k !== cur) go(k, false); });
  requestAnimationFrame(() => { go(fromHash(), false); deck.focus({ preventScroll: true }); });
}
