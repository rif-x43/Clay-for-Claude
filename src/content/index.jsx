import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import css from './styles.css';
import { ctl, rememberTheme } from './ctl.js';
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

  // highlight styles for injected elements (they live in the page, not our shadow root)
  const page = document.createElement('style');
  page.textContent = `
    [data-clay] { cursor: pointer; }
    [data-clay="menu"]:hover,
    [data-clay="menu"][data-clay-open] { background: color-mix(in srgb, currentColor 8%, transparent); }
    [data-clay="sidebar"][data-clay-open] { background: color-mix(in srgb, currentColor 10%, transparent); }
  `;
  document.head.appendChild(page);
}

// ---------- helpers ----------
// claude.ai draws icons with an icon-font span (data-cds="Icon") or an <svg>.
// Call this AFTER the clone is in the DOM so we can measure the original icon's size.
function swapIcon(container) {
  const slot = container.querySelector('svg, [data-cds="Icon"]');
  const tpl = document.createElement('template');
  tpl.innerHTML = ICON;
  const svg = tpl.content.firstChild;

  const size = Math.round(slot?.getBoundingClientRect().width) || 20;
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.style.flex = 'none';

  if (slot) {
    if (slot.getAttribute('class')) svg.setAttribute('class', slot.getAttribute('class'));
    slot.replaceWith(svg);
  } else {
    container.prepend(svg);
  }
}

// Remove attributes that tie a clone to claude.ai's own menus/tooltips.
function scrub(el) {
  for (const a of [...el.attributes]) {
    if (/^(id|href|aria-(controls|expanded|haspopup|describedby|owns)|data-(state|highlighted|testid|popup-open|pressed|open|base-ui.*|radix.*))$/.test(a.name)) {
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

// Find a menu row by its visible text: the nearest link/button/menuitem around that text.
function rowByText(root, text) {
  const rw = root.getBoundingClientRect().width;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    if (n.nodeValue.trim() !== text) continue;
    const el = n.parentElement.closest('a,button,[role^="menuitem"]');
    if (el && root.contains(el) && el.getBoundingClientRect().height <= 64) return el;
    // fallback: first ancestor that is nearly as wide as the menu
    for (let p = n.parentElement; p && p !== root; p = p.parentElement) {
      const r = p.getBoundingClientRect();
      if (r.width >= rw * 0.9 && r.height <= 64) return p;
    }
  }
  return null;
}

// ---------- injection 1: icon beside the sidebar's desktop-app icon ----------
function injectSidebar() {
  if (document.querySelector('[data-clay="sidebar"]')) return;
  const user = document.querySelector('[data-testid="user-menu-button"]');
  if (!user) return;

  // the "Get apps and extensions" link; fall back to any button next to the profile button
  let ref = document.querySelector('a[href="/downloads"][data-cds="Button"]');
  if (!ref) {
    let row = user.parentElement;
    while (row && row !== document.body && !ref) {
      ref = [...row.querySelectorAll('button,a')].find(
        (el) => !el.contains(user) && !user.contains(el) && el.getClientRects().length
      );
      if (!ref) row = row.parentElement;
    }
  }
  if (!ref) return;

  const btn = ref.cloneNode(true);
  scrub(btn);
  btn.setAttribute('data-clay', 'sidebar');
  btn.setAttribute('aria-label', 'Switch account');
  btn.setAttribute('role', 'button'); // an <a> without href isn't focusable otherwise
  btn.tabIndex = 0;
  ref.after(btn);
  swapIcon(btn);
  hover(btn, 'quick');
}

// ---------- injection 2: "Switch account" above "Log out" ----------
function injectMenu() {
  const trigger = document.querySelector('[data-testid="user-menu-button"][aria-expanded="true"]');
  if (!trigger) return; // menu is closed
  const root = document.getElementById(trigger.getAttribute('aria-controls')) || document.body;
  if (root.querySelector('[data-clay="menu"]')) return;

  const logout = rowByText(root, 'Log out');
  if (!logout) return;
  const tpl = rowByText(root, 'Learn more') || logout; // icon + text + chevron

  const item = tpl.cloneNode(true);
  scrub(item); // also removes href, so a cloned link can't navigate
  item.setAttribute('data-clay', 'menu');
  logout.before(item);
  swapIcon(item);
  setText(item, 'Switch account');
  hover(item, 'detail');

  rememberTheme(); // learn the real menu's look for the quick flyout too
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
  new MutationObserver(scan).observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['aria-expanded'],
  });
  scan();

  // Finish the "Add another account" flow: once logged in again, save the new session
  const me = await getProfile();
  if (me) {
    const { pending } = (await send({ type: 'CONSUME_PENDING' })) ?? {};
    if (pending) await send({ type: 'SAVE_CURRENT', profile: me });
  }
})();