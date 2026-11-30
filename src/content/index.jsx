import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import css from './styles.css';
import { ctl } from './ctl.js';
import { send, getProfile } from './api.js';

const ICON = `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h12m0 0-3-3m3 3-3 3"/><path d="M17 13H5m0 0 3-3m-3 3 3 3"/></svg>`;

// ---------- React host (Shadow DOM) ----------
function mount() {
  const host = document.createElement('div');
  host.id = 'clay-host';
  document.body.appendChild(host);
  const root = host.attachShadow({ mode: 'open' });

  const style = document.createElement('style');
  style.textContent = css;
  const mountPoint = document.createElement('div');
  root.append(style, mountPoint);

  // claude.ai's menu closes on outside clicks; stop those events at our host
  for (const t of ['pointerdown', 'mousedown']) {
    host.addEventListener(t, (e) => e.stopPropagation());
  }
  createRoot(mountPoint).render(<App />);

  // highlight styles for the injected elements (they live in the page, not our shadow root)
  const page = document.createElement('style');
  page.textContent = `
    [data-clay="menu"]:hover,
    [data-clay="menu"][data-clay-open] { background: color-mix(in srgb, currentColor 8%, transparent); }
    [data-clay="sidebar"][data-clay-open] { background: color-mix(in srgb, currentColor 10%, transparent); }
  `;
  document.head.appendChild(page);
}

// ---------- helpers ----------
// Replace the icon inside a cloned element, keeping the original icon's size classes.
function swapIcon(container) {
  const old = container.querySelector('svg');
  const tpl = document.createElement('template');
  tpl.innerHTML = ICON;
  const svg = tpl.content.firstChild;
  if (old) {
    for (const a of ['class', 'width', 'height']) {
      if (old.hasAttribute(a)) svg.setAttribute(a, old.getAttribute(a));
    }
    old.replaceWith(svg);
  } else {
    svg.setAttribute('width', '20');
    svg.setAttribute('height', '20');
    container.prepend(svg);
  }
}

// Strip attributes that would tie the clone to claude.ai's own menus/tooltips.
function scrub(el) {
  for (const a of [...el.attributes]) {
    if (/^(id|href|aria-(controls|expanded|haspopup|describedby)|data-(state|highlighted|testid|radix.*))$/.test(a.name)) {
      el.removeAttribute(a.name);
    }
  }
  el.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
}

function setText(el, text) {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    if (n.nodeValue.trim()) {
      n.nodeValue = text;
      return;
    }
  }
}

function hover(el, kind) {
  el.addEventListener('mouseenter', () => ctl.open(kind, el));
  el.addEventListener('mouseleave', ctl.closeSoon);
  el.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    ctl.open(kind, el);
  });
}

// ---------- injection 1: icon beside the sidebar's desktop-app icon ----------
function injectSidebar() {
  if (document.querySelector('[data-clay="sidebar"]')) return;
  const user = document.querySelector('[data-testid="user-menu-button"]');
  if (!user) return;

  // climb until we find another visible button/link next to the profile button
  let row = user.parentElement;
  let ref = null;
  while (row && row !== document.body && !ref) {
    ref = [...row.querySelectorAll('button,a')].find(
      (el) => !el.contains(user) && !user.contains(el) && el.getClientRects().length
    );
    if (!ref) row = row.parentElement;
  }
  if (!ref) return;

  const btn = ref.cloneNode(true);
  scrub(btn);
  btn.setAttribute('data-clay', 'sidebar');
  btn.setAttribute('aria-label', 'Switch account');
  btn.removeAttribute('title');
  swapIcon(btn);
  hover(btn, 'quick');
  ref.after(btn);
}

// ---------- injection 2: "Switch account" above "Log out" ----------
function injectMenu() {
  for (const menu of document.querySelectorAll('[role="menu"]')) {
    if (menu.querySelector('[data-clay="menu"]')) continue;
    const items = [...menu.querySelectorAll('[role="menuitem"]')];
    const logout = items.find((i) => /^\s*log\s*out\s*$/i.test(i.textContent));
    if (!logout) continue;

    // "Learn more" already has icon + text + chevron, a good template for a flyout item
    const tpl = items.find((i) => /learn more/i.test(i.textContent)) || logout;
    const item = tpl.cloneNode(true);
    scrub(item);
    item.setAttribute('data-clay', 'menu');
    swapIcon(item);
    setText(item, 'Switch account');
    hover(item, 'detail');
    logout.before(item);
  }
}

// ---------- watch the page ----------
let queued = false;
function scan() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    injectSidebar();
    injectMenu();
    const s = ctl.get();
    if (s.open && !s.anchor.isConnected) ctl.close(); // the menu was dismissed
  });
}

(async function boot() {
  mount();
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  scan();

  // Finish the "Add another account" flow: once you're logged in again, save the new session
  const me = await getProfile();
  if (me) {
    const { pending } = (await send({ type: 'CONSUME_PENDING' })) ?? {};
    if (pending) await send({ type: 'SAVE_CURRENT', profile: me });
  }
})();