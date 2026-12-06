// Light or dark. The page follows the device setting until the reader taps the moon or sun in the top bar;
// then their choice is remembered in this browser. Choosing the same as the device forgets it again,
// so the page goes back to following the device.
// The first decision is made in Base.astro, before the page paints; this keeps it up to date.
const KEY = 'sb-theme';
const html = document.documentElement;
const device = matchMedia('(prefers-color-scheme: dark)');

function stored() { try { return localStorage.getItem(KEY); } catch { return null; } }
function store(v) { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch {} }

function apply(theme, btn) {
  html.dataset.theme = theme;
  const meta = document.getElementById('sb-theme-color');
  if (meta) meta.content = theme === 'dark' ? '#0e0f12' : '#ffffff';
  if (btn) {
    btn.setAttribute('aria-pressed', String(theme === 'dark'));
  }
}

export function startTheme() {
  const btn = document.getElementById('sb-theme-btn');
  const current = () => stored() || (device.matches ? 'dark' : 'light');
  apply(current(), btn);
  const toggle = () => {
    const next = html.dataset.theme === 'dark' ? 'light' : 'dark';
    store(next === (device.matches ? 'dark' : 'light') ? null : next);
    apply(next, btn);
  };
  btn?.addEventListener('click', toggle);
  device.addEventListener('change', () => { if (!stored()) apply(current(), btn); });
  // another tab changed it
  window.addEventListener('storage', e => { if (e.key === KEY) apply(current(), btn); });
  window.addEventListener('keydown', e => {
    if (e.key !== 'd' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest?.('input, textarea, select, [contenteditable], [data-keys]')) return;
    e.preventDefault(); toggle();
  });
}
