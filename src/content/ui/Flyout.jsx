import { ctl } from '../ctl.js';

// Themed container shared by both flyouts.
// quick:  positioned by CSS (above the sidebar icon).
// detail: positioned here (beside the profile menu, never on top of it).
export default function Flyout({ s, kind, width, children }) {
  const t = s.theme;
  const theme = {
    fontFamily: t.font,
    '--clay-bg': t.bg,
    '--clay-fg': t.fg,
    '--clay-radius': t.radius,
    '--clay-border': t.border,
    '--clay-shadow': t.shadow,
    '--clay-size': t.size,
    '--clay-weight': t.weight,
    '--clay-pad': t.pad,
    '--clay-rowh': (t.rowH || 36) + 'px',
  };

  let place = {};
  if (kind === 'detail') {
    // shrink to the space that is actually free beside the menu instead of sliding over it
    const room = window.innerWidth - s.edge - 8;
    const w = Math.max(240, Math.min(width, room));
    const bottom = Math.max(8, window.innerHeight - s.rect.bottom - 4);
    place = {
      left: Math.min(s.edge, window.innerWidth - w - 8),
      bottom,
      width: w,
      maxHeight: window.innerHeight - bottom - 16,
    };
  }

  return (
    <div
      className={`flyout ${kind}`}
      style={{ ...theme, ...place }}
      onMouseEnter={ctl.hold}
      onMouseLeave={ctl.closeSoon}
    >
      {children}
    </div>
  );
}