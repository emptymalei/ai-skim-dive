// The slide engine: left/right between slides, down opens the details.
// Each slide (.col) gets a "slide:enter" event when the reader arrives and "slide:leave" when they go.
// Pieces listen for those through onSlide() in ./slide.js.
// Deep-dive notes (the third layer) open as a panel over the deck: see ./dive.js.
import { startDive } from './dive.js';
import { OPEN_DETAILS } from './topbar.js';

const LAYERS = ['Slide', 'Details', 'Deep dive'];
export function startDeck() {
  const $ = id => document.getElementById(id);
  const deck = $('sb-deck');
  const cols = [...deck.querySelectorAll('.col')];
  const cnt = $('sb-cnt'), prev = $('sb-prev'), next = $('sb-next'), more = $('sb-more'), menu = $('sb-menu'), outline = $('sb-outline'), goNext = $('sb-go');
  let cur = -1;
  const hashFor = ids => '#' + (cols[cur] || cols[0]).id + ids.map(id => '/' + encodeURIComponent(id)).join('');
  const dive = startDive({ hashFor, onChange: () => hud() });
  const depthEls = [$('sb-depth-2')].filter(Boolean);
  const rail = $('sb-rail'), where = $('sb-where'), endTag = $('sb-end');
  const segs = [...document.querySelectorAll('.hud .prog i')];
  let lastLabel = '', talkT, lastWhere = '';
  const slideTitle = c => (c.querySelector('.say-it :is(h1,h2)') || outline.querySelectorAll('li a')[cols.indexOf(c)])?.textContent.trim().replace(/\s+/g, ' ') || '';

  // built-in quiz
  deck.querySelectorAll('.quiz').forEach(q => q.addEventListener('click', e => {
    const b = e.target.closest('.opt'); if (!b) return;
    q.querySelectorAll('.opt').forEach(o => o.setAttribute('aria-pressed', String(o === b)));
    q.querySelectorAll('.fb').forEach(f => { f.hidden = f.dataset.fb !== b.dataset.i; });
  }));

  const isOpen = c => c.scrollTop > 40;
  const hasDetail = c => c.classList.contains('has-detail');
  const hasNotes = c => !!c.querySelector('.detail a.dive');
  function hud() {
    const c = cols[cur];
    cnt.textContent = (cur + 1) + ' / ' + cols.length;
    prev.disabled = cur === 0;
    const last = cur === cols.length - 1;
    next.disabled = last && !goNext; next.hidden = last && !!goNext; if (goNext) goNext.hidden = !last;
    const open = isOpen(c);
    more.hidden = !hasDetail(c); endTag.hidden = hasDetail(c) || (last && !!goNext);
    more.classList.toggle('is-open', open);
    more.querySelector('.lbl').textContent = open ? 'Slide' : 'Details';
    more.setAttribute('aria-label', open ? 'Back up to the slide' : 'Open the details under this slide');
    segs.forEach((s, k) => { s.className = k < cur ? 'done' : k === cur ? 'cur' : ''; });
    // depth marker: 1 slide, 2 details, 3 and on deep dives (a note opened from a note is one more)
    const notes = dive.stack.length, level = notes ? 2 + notes : (isOpen(c) ? 2 : 1);
    const label = notes > 1 ? `${LAYERS[2]} · ${notes}` : LAYERS[level - 1];
    // the rail on the right edge: where the reader is, and which layers this slide has
    rail.dataset.level = Math.min(level, 3);
    rail.dataset.has = hasDetail(c) ? (hasNotes(c) ? 3 : 2) : 1;
    const has = +rail.dataset.has;
    const said = `${label}.` + (level === 1 ? (has > 1 ? ' Details below.' : ' This slide has no details.') : '');
    if (where.textContent !== said) where.textContent = said;
    if (label !== lastLabel) {
      // say the layer's name for a moment when the reader changes layer
      if (lastLabel) { rail.classList.add('talk'); clearTimeout(talkT); talkT = setTimeout(() => rail.classList.remove('talk'), 1600); }
      lastLabel = label;
    }
    // tell the top bar where the reader is (it shows it and keeps the reader's history)
    const w = { id: c.id, n: cur + 1, total: cols.length, layer: Math.min(level, 3), title: slideTitle(c), chapter: deck.dataset.chapter,
      notes: dive.stack.map(id => ({ id, title: document.querySelector(`.dv-note[data-id="${CSS.escape(id)}"]`)?.dataset.title || id })) };
    const key = JSON.stringify(w);
    if (key !== lastWhere) { lastWhere = key; document.dispatchEvent(new CustomEvent('sb:where', { detail: w })); }
    depthEls.forEach(d => { d.dataset.level = Math.min(level, 3); d.querySelector('.dl').textContent = label; d.title = `You are at: ${label}. Layers: slide, details, deep dive.`; });
  }
  function arrive(i) {
    if (i === cur) return;
    const was = cur; cur = i;
    cols.forEach((c, k) => { if (k !== cur) c.scrollTop = 0; c.classList.toggle('here', k === cur); });
    if (was >= 0) cols[was].dispatchEvent(new CustomEvent('slide:leave'));
    cols[cur].dispatchEvent(new CustomEvent('slide:enter'));
    history.replaceState(null, '', hashFor(dive.stack));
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
  deck.querySelectorAll('[data-dig]').forEach(b => b.addEventListener('click', toggle));
  menu.addEventListener('click', () => openOutline(true));
  outline.addEventListener('click', e => {
    const a = e.target.closest('a[data-go]');
    if (a) { e.preventDefault(); openOutline(false); go(+a.dataset.go, false); }
    else if (e.target.closest('[data-close]') || e.target === outline) openOutline(false);
  });
  deck.querySelectorAll('[data-up]').forEach(b => b.addEventListener('click', () => cols[cur].scrollTo({ top: 0, behavior: 'smooth' })));
  // links to other slides in this chapter, from a slide, its details, or a note in the panel
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a'); if (!a) return;
    const inPanel = !!a.closest('#sb-dive');
    // a deep-dive link opens the note as a panel; with a modifier key it opens the note's own page
    if (a.dataset.note && dive.open(a.dataset.note, inPanel)) { e.preventDefault(); return; }
    const href = a.getAttribute('href') || '';
    if (!href.startsWith('#')) return;
    const k = cols.findIndex(c => '#' + c.id === href);
    if (k < 0) return;
    e.preventDefault();
    if (inPanel) dive.reset();
    cols[cur].scrollTo({ top: 0 }); go(k);
  });
  window.addEventListener('keydown', e => {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    if (document.documentElement.classList.contains('tb-open')) return;
    if (!outline.hidden) { if (e.key === 'Escape') openOutline(false); return; }
    if (dive.isOpen()) {
      // in a note, the arrows scroll it. Escape (or Backspace) goes back up one layer
      if (e.key === 'Escape' || (e.key === 'Backspace' && !e.target.closest('input,textarea,[contenteditable]'))) { e.preventDefault(); dive.back(); }
      return;
    }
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
  outline.querySelector('[data-fs]').addEventListener('click', () => { openOutline(false); fullscreen(); });
  if (!document.documentElement.requestFullscreen) { $('sb-fs').hidden = true; outline.querySelector('[data-fs]').hidden = true; }

  // start where the address says: #slide-name or #3, then any open notes: #slide-name/note/deeper-note
  function fromHash() {
    const [h, ...notes] = location.hash.slice(1).split('/').map(decodeURIComponent);
    let k = cols.findIndex(c => c.id === h);
    if (k < 0 && /^\d+$/.test(h)) k = +h - 1;
    return { k: k >= 0 && k < cols.length ? k : 0, notes: notes.filter(Boolean) };
  }
  function follow() {
    const { k, notes } = fromHash();
    if (k !== cur) go(k, false);
    // a note is opened from the details, so closing it should land the reader there
    if (notes.length && !isOpen(cols[cur]) && hasDetail(cols[cur])) cols[cur].scrollTop = cols[cur].querySelector('.face').offsetHeight;
    // a place in the reader's history where they were reading the details opens on the details
    let want = null; try { want = sessionStorage.getItem(OPEN_DETAILS); sessionStorage.removeItem(OPEN_DETAILS); } catch (e) {}
    if (want && want.endsWith('#' + cols[cur].id) && hasDetail(cols[cur])) cols[cur].scrollTop = cols[cur].querySelector('.face').offsetHeight;
    dive.set(notes);
    history.replaceState(null, '', hashFor(dive.stack));
    hud();
  }
  window.addEventListener('hashchange', follow);
  requestAnimationFrame(() => { follow(); if (!dive.isOpen()) deck.focus({ preventScroll: true }); });
}
