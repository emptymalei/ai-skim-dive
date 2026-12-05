// The deep-dive layer: notes open as a panel over the deck, and a note can open a deeper note on top.
// The open notes form a stack; the address keeps it (#slide/note/deeper-note), so a deep dive can be sent to someone.
// Opening pushes a browser history entry, so the phone's back gesture closes one layer at a time.
export function startDive({ onChange, hashFor }) {
  const root = document.getElementById('sb-dive');
  const api = { stack: [], open() {}, set() {}, back() {}, closeAll() {}, isOpen: () => false };
  if (!root) return api;
  const panel = root.querySelector('.dv-panel');
  const scroller = root.querySelector('.dv-scroll');
  const trail = root.querySelector('.dv-trail');
  const notes = new Map([...root.querySelectorAll('.dv-note')].map(a => [a.dataset.id, a]));
  const stack = api.stack;
  const scrollAt = [];   // where the reader was in each note, to return there on the way back up
  let pushed = 0;        // history entries this panel added
  let lastFocus = null;

  function render() {
    const top = stack[stack.length - 1];
    notes.forEach((a, id) => { a.hidden = id !== top; });
    panel.dataset.depth = Math.min(stack.length, 4);
    root.hidden = !top;
    document.documentElement.classList.toggle('diving', !!top);
    trail.innerHTML = '';
    const crumbs = [{ label: 'Details', depth: 0 }, ...stack.map((id, i) => ({ label: notes.get(id)?.dataset.title || id, depth: i + 1 }))];
    crumbs.forEach((c, i) => {
      const li = document.createElement('li');
      if (i < crumbs.length - 1) {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = c.label; b.dataset.depth = c.depth;
        li.append(b);
      } else { li.textContent = c.label; li.setAttribute('aria-current', 'location'); }
      trail.append(li);
    });
    trail.scrollLeft = trail.scrollWidth;
    onChange?.(stack.slice());
  }

  function show(ids, { restore = false } = {}) {
    const wasOpen = stack.length > 0;
    if (!wasOpen) lastFocus = document.activeElement;
    stack.splice(0, stack.length, ...ids.filter(id => notes.has(id)));
    render();
    if (stack.length) {
      scroller.scrollTop = restore ? (scrollAt[stack.length - 1] || 0) : 0;
      scrollAt.length = stack.length;
      scroller.focus({ preventScroll: true });
    } else if (wasOpen) {
      scrollAt.length = 0;
      lastFocus?.focus?.({ preventScroll: true });
    }
  }

  // open a note: on top of the current one when the link is inside the panel, as the first layer otherwise
  api.open = (id, fromPanel) => {
    if (!notes.has(id)) return false;
    if (stack.length) scrollAt[stack.length - 1] = scroller.scrollTop;
    const ids = fromPanel ? [...stack] : [];
    const at = ids.indexOf(id);
    if (at >= 0) ids.length = at;   // a link back to a note already open goes back to it instead of looping
    ids.push(id);
    history.pushState(null, '', hashFor(ids));
    pushed = Math.min(pushed + 1, ids.length);
    show(ids);
    return true;
  };
  // follow the address (back and forward buttons, or a shared link)
  api.set = ids => {
    const same = ids.length === stack.length && ids.every((id, i) => id === stack[i]);
    if (same) return;
    const goingUp = ids.length < stack.length && ids.every((id, i) => id === stack[i]);
    pushed = Math.min(pushed, ids.length);
    show(ids, { restore: goingUp });
  };
  // go up to a depth: 0 closes every note
  function upTo(depth) {
    const n = stack.length - depth;
    if (n <= 0) return;
    if (pushed >= n) { pushed -= n; history.go(-n); }   // the hashchange that follows calls set()
    else { const ids = stack.slice(0, depth); pushed = Math.min(pushed, depth); history.replaceState(null, '', hashFor(ids)); show(ids, { restore: true }); }
  }
  api.back = () => upTo(stack.length - 1);
  api.closeAll = () => upTo(0);
  api.isOpen = () => stack.length > 0;
  // close everything without touching history (used when a link in a note leads to another slide)
  api.reset = () => { pushed = 0; show([]); };

  root.addEventListener('click', e => {
    const crumb = e.target.closest('.dv-trail button');
    if (crumb) return upTo(+crumb.dataset.depth);
    if (e.target.closest('[data-dv-back]')) return api.back();
    if (e.target.closest('[data-dv-close]')) return api.closeAll();
  });
  // keep Tab inside the panel while it is open
  panel.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const f = [...panel.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(el => el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === scroller)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  return api;
}
