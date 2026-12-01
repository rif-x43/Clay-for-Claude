import { ctl } from '../ctl.js';

// Positioned, themed container shared by both flyouts.
export default function Flyout({ s, kind, width, children }) {
  const t = s.theme;
  const bottom = Math.max(8, window.innerHeight - s.rect.bottom - (kind === 'detail' ? 4 : 0));
  const style = {
    left: Math.min(s.edge, window.innerWidth - width - 8),
    bottom,
    width,
    maxHeight: window.innerHeight - bottom - 16,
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
  return (
    <div className={`flyout ${kind}`} style={style} onMouseEnter={ctl.hold} onMouseLeave={ctl.closeSoon}>
      {children}
    </div>
  );
}