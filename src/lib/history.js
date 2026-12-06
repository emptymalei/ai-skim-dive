// The reader's own history: the slides, details and deep dives they opened, newest first.
// Kept only in this browser (localStorage); nothing is sent anywhere.
// Each entry: { path (from the site root, with #slide/note), title, sub, layer (0 page, 1 slide, 2 details, 3 deep dive), t }
const KEY = 'slidebook:history:v1';
const MAX = 150;

export function load() {
  try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; }
  catch { return []; }
}
function save(list) { try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX))); } catch {} }

// one entry per place: visiting it again moves it to the top
export function add(entry) {
  const list = load();
  const at = list.findIndex(e => e.path === entry.path);
  if (at >= 0) list.splice(at, 1);
  list.unshift({ ...entry, t: Date.now() });
  save(list);
  return list;
}
export function clear() { try { localStorage.removeItem(KEY); } catch {} }
