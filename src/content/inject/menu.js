import { scrub, swapIcon, setText, hover, rowByText } from './dom.js';
import { rememberTheme } from '../theme.js';

// Adds "Switch account" above "Log out" while the profile menu is open.
export function injectMenu() {
  const trigger = document.querySelector('[data-testid="user-menu-button"][aria-expanded="true"]');
  if (!trigger) return;
  const root = document.getElementById(trigger.getAttribute('aria-controls')) || document.body;
  if (root.querySelector('[data-clay="menu"]')) return;

  const logout = rowByText(root, 'Log out');
  if (!logout) return;
  const tpl = rowByText(root, 'Learn more') || logout; // icon + text + chevron

  const item = tpl.cloneNode(true);
  scrub(item);
  item.setAttribute('data-clay', 'menu');
  logout.before(item);
  swapIcon(item);
  setText(item, 'Switch account');
  hover(item, 'detail');

  rememberTheme(); // learn the real menu's look for the quick flyout
}