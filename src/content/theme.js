// Reads how claude.ai's own UI looks, so our flyouts can copy it.
const opaque = (c) => c && c !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(c);

// The profile menu popup, only while it is open.
export function menuPopup() {
  const t = document.querySelector('[data-testid="user-menu-button"][aria-expanded="true"]');
  return t ? document.getElementById(t.getAttribute('aria-controls')) : null;
}

// The element that actually carries the popup's background and border.
function findSurface(menu) {
  const mw = menu.getBoundingClientRect().width;
  const cands = [menu, ...menu.querySelectorAll(':scope > *, :scope > * > *')];
  for (const e of cands) {
    if (e.getBoundingClientRect().width >= mw * 0.95 && opaque(getComputedStyle(e).backgroundColor)) return e;
  }
  for (let n = menu.parentElement; n && n !== document.body; n = n.parentElement) {
    if (opaque(getComputedStyle(n).backgroundColor)) return n;
  }
  return menu;
}

export function menuRight() {
  const pop = menuPopup();
  return pop ? findSurface(pop).getBoundingClientRect().right : null;
}

// Right edge of the sidebar column.
export function sidebarRight() {
  const b = document.querySelector('[data-testid="user-menu-button"]');
  for (let n = b; n && n !== document.body; n = n.parentElement) {
    const r = n.getBoundingClientRect();
    if (r.height >= window.innerHeight * 0.6 && r.left <= 2) return r.right;
  }
  return 0;
}

function readNativeMenu() {
  const menu = menuPopup();
  if (!menu) return null;
  const cs = getComputedStyle(findSurface(menu));
  const leaves = [...menu.querySelectorAll('*')].filter(
    (e) => !e.children.length && e.textContent.trim().length > 2
  );
  const leaf = leaves.find((e) => e.textContent.trim() === 'Log out') || leaves[1] || leaves[0];
  if (!leaf) return null;
  const lcs = getComputedStyle(leaf);
  const row = leaf.closest('a,button,[role^="menuitem"]');
  const hasBorder = parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none';
  return {
    bg: cs.backgroundColor,
    fg: lcs.color,
    radius: cs.borderTopLeftRadius,
    border: hasBorder ? `${cs.borderTopWidth} solid ${cs.borderTopColor}` : 'none',
    shadow: cs.boxShadow !== 'none' ? cs.boxShadow : '0 8px 28px rgba(0,0,0,.28)',
    font: lcs.fontFamily,
    size: lcs.fontSize,
    weight: lcs.fontWeight,
    pad: cs.paddingTop,
    rowH: row ? Math.round(row.getBoundingClientRect().height) : 0,
  };
}

// Used only until the real menu has been opened once.
function fallbackTheme() {
  const btn = document.querySelector('[data-testid="user-menu-button"]');
  let bg = '';
  for (let n = btn; n && n !== document.documentElement; n = n.parentElement) {
    const c = getComputedStyle(n).backgroundColor;
    if (opaque(c)) { bg = c; break; }
  }
  const cs = getComputedStyle(btn);
  return {
    bg: `color-mix(in srgb, ${cs.color} 8%, ${bg || getComputedStyle(document.body).backgroundColor})`,
    fg: cs.color,
    radius: '12px',
    border: `1px solid color-mix(in srgb, ${cs.color} 14%, transparent)`,
    shadow: '0 8px 28px rgba(0,0,0,.28)',
    font: cs.fontFamily,
    size: cs.fontSize,
    weight: cs.fontWeight,
    pad: '6px',
    rowH: 0,
  };
}

// Cache per theme (the page background changes between light and dark).
const cacheKey = () => 'clay:theme:' + getComputedStyle(document.body).backgroundColor;

export function rememberTheme() {
  const t = readNativeMenu();
  if (t) {
    try { localStorage.setItem(cacheKey(), JSON.stringify(t)); } catch {}
  }
  return t;
}

export function getTheme() {
  const live = rememberTheme();
  if (live) return live;
  try {
    const c = JSON.parse(localStorage.getItem(cacheKey()));
    if (c?.bg) return c;
  } catch {}
  return fallbackTheme();
}