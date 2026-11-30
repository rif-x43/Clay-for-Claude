let state = { open: null };
const subs = new Set();
let timer;
const emit = () => subs.forEach((f) => f());

// Find the first non-transparent background above an element, plus its text color and font.
function sampleTheme(el) {
  let bg = '';
  for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
    const c = getComputedStyle(n).backgroundColor;
    if (c && c !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(c)) {
      bg = c;
      break;
    }
  }
  const cs = getComputedStyle(el);
  return {
    bg: bg || getComputedStyle(document.body).backgroundColor,
    fg: cs.color,
    font: cs.fontFamily,
  };
}

export const ctl = {
  get: () => state,
  sub: (f) => (subs.add(f), () => subs.delete(f)),

  open(kind, anchor) {
    clearTimeout(timer);
    const rect = anchor.getBoundingClientRect();
    const menu = anchor.closest('[role="menu"]');
    state = {
      open: kind, // 'quick' or 'detail'
      anchor,
      rect,
      edge: (menu ? menu.getBoundingClientRect() : rect).right,
      theme: sampleTheme(anchor),
    };
    emit();
  },

  hold() {
    clearTimeout(timer);
  },

  // small delay so the mouse can travel from the trigger to the flyout
  closeSoon() {
    clearTimeout(timer);
    timer = setTimeout(ctl.close, 180);
  },

  close() {
    clearTimeout(timer);
    if (state.open) {
      state = { open: null };
      emit();
    }
  },
};