import { scrub, swapIcon, hover } from './dom.js';

// Adds the switch icon next to the sidebar's "Get apps and extensions" icon.
export function injectSidebar() {
  if (document.querySelector('[data-clay="sidebar"]')) return;
  const user = document.querySelector('[data-testid="user-menu-button"]');
  if (!user) return;

  let ref = document.querySelector('a[href="/downloads"][data-cds="Button"]');
  if (!ref) {
    // fallback: any visible button/link beside the profile button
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
}