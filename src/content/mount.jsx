import { createRoot } from 'react-dom/client';
import App from './ui/App.jsx';
import css from './ui/styles.css';

// claude.ai's menu closes on any press it considers "outside" of it, and it listens in the
// capture phase on document, so it would see presses on our flyout first. We intercept those
// presses earlier (window capture) so the menu never hears about them. `click` is untouched,
// which is what our rows use.
const OUR_HOSTS = new Set(['clay-host', 'clay-quick-host']);
const fromOurUI = (e) => e.composedPath().some((n) => OUR_HOSTS.has(n.id));

for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup']) {
  window.addEventListener(
    type,
    (e) => {
      if (!fromOurUI(e)) return;
      e.stopPropagation();
      if (type === 'mousedown') e.preventDefault(); // don't pull focus out of the menu
    },
    true
  );
}

// Our UI lives in a Shadow DOM so claude.ai's CSS and ours can't affect each other.
export function mount() {
  const host = document.createElement('div');
  host.id = 'clay-host';
  document.body.appendChild(host);
  const root = host.attachShadow({ mode: 'open' });

  const style = document.createElement('style');
  style.textContent = css;
  const mountPoint = document.createElement('div');
  root.append(style, mountPoint);

  createRoot(mountPoint).render(<App />);

  // styles for the elements we inject into the page itself
  const page = document.createElement('style');
  page.textContent = `
    [data-clay] { cursor: pointer; }
    [data-clay="menu"]:hover,
    [data-clay="menu"][data-clay-open] { background: color-mix(in srgb, currentColor 8%, transparent); }
    [data-clay="sidebar"][data-clay-open] { background: color-mix(in srgb, currentColor 10%, transparent); }
  `;
  document.head.appendChild(page);
}