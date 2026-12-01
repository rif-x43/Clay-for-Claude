import { getTheme, menuRight } from './theme.js';

// Which flyout is open, and where. Hover timing lives here too.
let state = { open: null };
const subs = new Set();
let timer;
const emit = () => subs.forEach((f) => f());

const GRACE_MS = 350; // time allowed to travel from the trigger to the flyout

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
      edge: (menuRight() ?? rect.right) + 4, // only the detail flyout uses this
      theme: getTheme(),
    };
    emit();
  },

  hold() { clearTimeout(timer); },

  closeSoon() {
    clearTimeout(timer);
    timer = setTimeout(ctl.close, GRACE_MS);
  },

  close() {
    clearTimeout(timer);
    if (state.open) {
      state = { open: null };
      emit();
    }
  },
};