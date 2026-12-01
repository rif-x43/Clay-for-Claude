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

// Adds the switch icon next to the sidebar's "Get apps and extensions" icon.
export function injectSidebar() {
  if (document.querySelector('[data-clay="sidebar"]')) return;
  const user = document.querySelector('[data-testid="user-menu-button"]');
  if (!user) return;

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
  btn.setAttribute('role', 'button');
  btn.tabIndex = 0;
  ref.after(btn);
  swapIcon(btn);
  hover(btn, 'quick');
  mountQuickHost(ref.parentElement);
}