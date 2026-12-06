// The top bar: home, "where you are" (a map of the site), and the reader's history.
// On a deck it listens for "sb:where" from deck.js, which says which slide and layer the reader is on.
import { load, add, clear } from './history.js';

const LAYER = ['Page', 'Slide', 'Details', 'Deep dive'];
export const OPEN_DETAILS = 'slidebook:open-details';

export function startTopBar() {
  const bar = document.getElementById('sb-top');
  if (!bar) return;
  const root = bar.dataset.root, url = bar.dataset.url, kind = bar.dataset.kind;
  const html = document.documentElement;
  const mapBtn = document.getElementById('sb-where-btn'), histBtn = document.getElementById('sb-hist-btn');
  const map = document.getElementById('sb-map'), hist = document.getElementById('sb-hist');
  const hlist = document.getElementById('sb-hlist'), hclear = document.getElementById('sb-hclear');
  const mapPos = document.getElementById('sb-map-pos');
  const sheets = [[map, mapBtn], [hist, histBtn]];
  let openSheet = null, lastFocus = null;

  // ---------- sheets ----------
  function open(sheet) {
    if (openSheet === sheet) return close();
    if (openSheet) close(false);
    if (sheet === hist) renderHistory();
    if (sheet === map) markSeen();
    lastFocus = document.activeElement;
    sheet.hidden = false; openSheet = sheet;
    html.classList.add('tb-open'); show();
    sheets.forEach(([s, b]) => b.setAttribute('aria-expanded', String(s === sheet)));
    (sheet.querySelector('[aria-current], a, button') || sheet).focus({ preventScroll: true });
  }
  function close(refocus = true) {
    if (!openSheet) return;
    openSheet.hidden = true; openSheet = null;
    html.classList.remove('tb-open');
    sheets.forEach(([, b]) => b.setAttribute('aria-expanded', 'false'));
    if (refocus) lastFocus?.focus?.({ preventScroll: true });
  }
  mapBtn.addEventListener('click', () => open(map));
  histBtn.addEventListener('click', () => open(hist));
  sheets.forEach(([s]) => s.addEventListener('click', e => {
    if (e.target === s || e.target.closest('[data-tb-close]')) return close();
    const a = e.target.closest('a'); if (!a) return;
    if (a.dataset.layer === '2') { try { sessionStorage.setItem(OPEN_DETAILS, a.dataset.path); } catch {} }
    close(false);
  }));
  document.addEventListener('pointerdown', e => {
    if (openSheet && !openSheet.contains(e.target) && !bar.contains(e.target)) close(false);
  });
  window.addEventListener('keydown', e => {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === 'Escape' && openSheet) { e.preventDefault(); e.stopImmediatePropagation(); return close(); }
    if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable],[data-keys]')) return;
    if (html.classList.contains('diving') || document.getElementById('sb-outline')?.hidden === false) return;
    if (e.key === 'h') { e.preventDefault(); open(hist); }
    else if (e.key === 'g') { e.preventDefault(); open(map); }
  }, true);

  // ---------- history ----------
  const here = () => url + location.hash;
  function record(entry) { add({ ...entry, path: entry.path }); }
  function dayLabel(t) {
    const d = new Date(t), now = new Date();
    const day = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diff = Math.round((day(now) - day(d)) / 864e5);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    return d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' });
  }
  const ago = t => {
    const m = Math.round((Date.now() - t) / 6e4);
    if (m < 1) return 'just now';
    if (m < 60) return m + ' min ago';
    return new Date(t).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  };
  function renderHistory() {
    const list = load();
    hlist.innerHTML = '';
    hclear.hidden = !list.length;
    if (!list.length) {
      hlist.innerHTML = '<p class="tb-empty">Nothing yet. The slides, details and deep dives you open will show up here, so you can jump back to them.</p>';
      return;
    }
    const now = here();
    let group = null, ol = null;
    for (const e of list) {
      const g = dayLabel(e.t);
      if (g !== group) {
        group = g;
        const h = document.createElement('h3'); h.textContent = g; hlist.append(h);
        ol = document.createElement('ol'); hlist.append(ol);
      }
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = root + e.path; a.dataset.path = e.path; a.dataset.layer = e.layer;
      if (e.path === now) a.setAttribute('aria-current', 'location');
      a.innerHTML = `<span class="tb-glyph" data-l="${e.layer}" aria-hidden="true"><i></i><i></i><i></i></span><span class="tb-ht"></span><span class="tb-hs"></span><span class="tb-hm"></span>`;
      a.querySelector('.tb-ht').textContent = e.title;
      a.querySelector('.tb-hs').textContent = [e.layer ? LAYER[e.layer] : '', e.sub].filter(Boolean).join(' · ');
      a.querySelector('.tb-hm').textContent = e.path === now ? 'You are here' : ago(e.t);
      li.append(a); ol.append(li);
    }
  }
  hclear.addEventListener('click', () => { clear(); renderHistory(); hist.querySelector('[data-tb-close]').focus(); });
  function markSeen() {
    const seen = new Set(load().map(e => e.path.split('#')[0]));
    map.querySelectorAll('li[data-ch]').forEach(li => li.classList.toggle('seen', seen.has(li.dataset.ch)));
  }

  // pages other than decks are recorded when they open
  const title = document.querySelector('main h1')?.textContent.trim();
  if (kind === 'series' && title) record({ path: url, title, sub: 'Chapters', layer: 0 });
  if (kind === 'note' && title) record({ path: url, title, sub: document.querySelector('main .kick')?.textContent.trim() || '', layer: 3 });

  // on a deck: record where the reader settles (after a moment, so swiping past a slide doesn't count)
  let settle, cur = null, deepest = 0;
  document.addEventListener('sb:where', ({ detail: w }) => {
    if (mapPos) mapPos.textContent = `Slide ${w.n} of ${w.total}` + ['', '', ' · reading the details', ' · in a deep dive'][w.layer];
    bar.classList.toggle('solid', w.layer >= 2);
    if (w.layer < 2) show();
    const top = w.notes[w.notes.length - 1];
    const path = url + '#' + w.id + w.notes.map(n => '/' + encodeURIComponent(n.id)).join('');
    if (path !== cur) { cur = path; deepest = 0; }
    deepest = Math.max(deepest, w.layer);
    const entry = top
      ? { path, title: top.title, sub: `from “${w.title}”`, layer: 3 }
      : { path, title: w.title || `Slide ${w.n}`, sub: `${w.chapter} · ${w.n}/${w.total}`, layer: deepest };
    clearTimeout(settle);
    settle = setTimeout(() => { record(entry); if (openSheet === hist) renderHistory(); }, 900);
  });

  // ---------- slide away while reading down, come back on the way up ----------
  let lastY = 0;
  function show() { bar.classList.remove('away'); }
  document.addEventListener('scroll', e => {
    const el = e.target;
    if (!(el instanceof Element) || !el.classList.contains('col')) {
      if (el === document || el === document.documentElement) {
        const y = window.scrollY; bar.classList.toggle('solid', y > 8);
        if (y > lastY + 6 && y > 80 && !openSheet) bar.classList.add('away'); else if (y < lastY - 6) show();
        lastY = y;
      }
      return;
    }
    const y = el.scrollTop;
    // a jump (arriving on the details from a link) is not reading down, so the bar stays
    if (y > lastY + 6 && y < lastY + 240 && y > 80 && !openSheet) bar.classList.add('away');
    else if (y < lastY - 6 || y < 40) show();
    lastY = y;
  }, { capture: true, passive: true });
}
