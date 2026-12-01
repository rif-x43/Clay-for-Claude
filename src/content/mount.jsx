import { createRoot } from 'react-dom/client';
import App from './ui/App.jsx';
import css from './ui/styles.css';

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

  // claude.ai's menu closes on outside clicks; stop those events at our host
  for (const t of ['pointerdown', 'mousedown']) {
    host.addEventListener(t, (e) => e.stopPropagation());
  }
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