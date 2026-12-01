import { scrub, swapIcon, hover } from './dom.js';
import { quickHost } from '../quickHost.js';
import css from '../ui/styles.css';

// The quick flyout needs its own shadow host INSIDE the sidebar footer, so the pointer
// stays within the sidebar while using it (claude.ai hides a peeking sidebar on leave).
function mountQuickHost(group) {
  document.getElementById('clay-quick-host')?.remove();
  if (getComputedStyle(group).position === 'static') group.style.position = 'relative';

  const host = document.createElement('div');
  host.id = 'clay-quick-host';
  // zero-size anchor at the top-right corner of the icon group; the flyout grows upward from it
  host.style.cssText = 'position:absolute;top:0;right:0;width:0;height:0;';

  const root = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = css;
  const point = document.createElement('div');
  root.append(style, point);

  group.appendChild(host);
  quickHost.set(point);
}

// The footer = the block holding the profile button AND the icon buttons beside it.
function findFooter() {
  const user = document.querySelector('[data-testid="user-menu-button"]');
  if (!user) return null;
  return (user.closest('[data-sidebar-account]') ?? user.parentElement)?.parentElement ?? null;
}

// Adds the switch icon next to the sidebar's "Get apps and extensions" icon.
export function injectSidebar() {
  const footer = findFooter();

  // remove stray copies anywhere outside the footer (e.g. from a half-rendered page)
  for (const el of document.querySelectorAll('[data-clay="sidebar"]')) {
    if (!footer || !footer.contains(el)) el.remove();
  }
  if (!footer || footer.querySelector('[data-clay="sidebar"]')) return;

  // no fallback on purpose: if the real link isn't rendered yet, wait for the next page change
  const ref = footer.querySelector('a[href="/downloads"][data-cds="Button"]');
  if (!ref) return;

  const btn = ref.cloneNode(true);
  scrub(btn);
  btn.setAttribute('data-clay', 'sidebar');
  btn.setAttribute('aria-label', 'Switch account');
  btn.setAttribute('role', 'button');
  btn.tabIndex = 0;
  ref.after(btn);
  swapIcon(btn);
  hover(btn, 'quick');
  mountQuickHost(ref.parentElement);
}