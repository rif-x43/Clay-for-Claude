import { getTheme, menuRight } from './theme.js';

// Which flyout is open, and where. Hover timing and "pinning" live here too.
let state = { open: null };
let pinned = false; // true while the user is typing in a flyout (rename)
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
    if (pinned) return; // typing: stay open even if claude.ai's menu closes underneath us
    if (state.open) {
      state = { open: null };
      emit();
    }
  },

  pin() {
    pinned = true;
    clearTimeout(timer);
  },

  unpin() {
    pinned = false;
    // if claude.ai's menu is gone, nothing else will close us
    if (state.open && !state.anchor.isConnected) ctl.close();
  },
};