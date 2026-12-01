import { getTheme, menuRight, sidebarRight } from './theme.js';

// Which flyout is open, and where. Hover timing lives here too.
let state = { open: null };
const subs = new Set();
let timer;
const emit = () => subs.forEach((f) => f());

export const ctl = {
  get: () => state,
  sub: (f) => (subs.add(f), () => subs.delete(f)),

  open(kind, anchor) {
    clearTimeout(timer);
    const rect = anchor.getBoundingClientRect();
    state = {
      open: kind, // 'quick' | 'detail'
      anchor,
      rect,
      // quick: just past the sidebar edge. detail: right beside the menu, like a native submenu.
      edge: kind === 'quick' ? Math.max(rect.right, sidebarRight()) + 6 : (menuRight() ?? rect.right) + 4,
      theme: getTheme(),
    };
    emit();
  },

  hold() { clearTimeout(timer); },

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