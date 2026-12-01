// A tiny store holding the DOM node that the quick flyout renders into.
// That node lives inside claude.ai's sidebar footer (see inject/sidebar.js).
let node = null;
const subs = new Set();

export const quickHost = {
  get: () => node,
  sub: (f) => (subs.add(f), () => subs.delete(f)),
  set(n) {
    node = n;
    subs.forEach((f) => f());
  },
};