import { useEffect, useState, useSyncExternalStore, useCallback } from 'react';
import { ctl } from './ctl.js';
import { send, getProfile, colorFor } from './api.js';

function Avatar({ label, email }) {
  return (
    <span className="avatar" style={{ background: colorFor(email || label) }}>
      {(label || '?').trim()[0]?.toUpperCase()}
    </span>
  );
}

const icon = { width: '1.1em', height: '1.1em', viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' };
const Check = () => (<svg {...icon} strokeWidth="1.8"><path d="m4.5 10.5 3.5 3.5 7.5-8" /></svg>);
const Trash = () => (<svg {...icon} strokeWidth="1.6"><path d="M4 6h12M8 6V4h4v2m-5 3v6m6-6v6M5.5 6l.7 10h7.6l.7-10" /></svg>);
const Plus = () => (<svg {...icon} strokeWidth="1.8"><path d="M10 4v12M4 10h12" /></svg>);

export default function App() {
  const s = useSyncExternalStore(ctl.sub, ctl.get);
  const [data, setData] = useState({ accounts: [], me: null, loaded: false });

  const refresh = useCallback(async () => {
    const [l, me] = await Promise.all([send({ type: 'LIST' }), getProfile()]);
    setData({ accounts: l?.accounts ?? [], me, loaded: true });
  }, []);

  useEffect(() => {
    if (s.open) refresh();
  }, [s.open, s.anchor, refresh]);

  useEffect(() => {
    s.anchor?.setAttribute('data-clay-open', '');
    return () => s.anchor?.removeAttribute('data-clay-open');
  }, [s.anchor]);

  if (!s.open) return null;

  const { accounts, me } = data;
  const isActive = (a) => me && a.email === me.email;
  const unsaved = me && !accounts.some(isActive);
  const detail = s.open === 'detail';

  const doSwitch = async (a) => {
    if (isActive(a)) return ctl.close();
    const r = await send({ type: 'SWITCH', id: a.id, current: me });
    if (r?.ok) location.assign('/new');
  };
  const saveCurrent = async () => {
    await send({ type: 'SAVE_CURRENT', profile: me });
    refresh();
  };
  const addNew = async () => {
    await send({ type: 'ADD_NEW', current: me });
    location.assign('/');
  };
  const removeAcc = async (a) => {
    if (confirm(`Remove "${a.label}" from Clay? (This doesn't log you out of claude.ai.)`)) {
      await send({ type: 'REMOVE', id: a.id });
      refresh();
    }
  };

  const t = s.theme;
  const width = detail ? 340 : 240;
  const bottom = Math.max(8, window.innerHeight - s.rect.bottom - (detail ? 4 : 0));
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
    <div className="flyout" style={style} onMouseEnter={ctl.hold} onMouseLeave={ctl.closeSoon}>
      {detail && <div className="title">Switch account</div>}

      {unsaved && (
        <button className="row" onClick={saveCurrent}>
          <Avatar label={me.name} email={me.email} />
          <span className="text">
            <span className="label">Save {me.name}</span>
            {detail && <span className="sub">{me.email}</span>}
          </span>
          <Plus />
        </button>
      )}

      {accounts.map((a) => (
        <div
          key={a.id}
          className="row"
          role="button"
          tabIndex={0}
          onClick={() => doSwitch(a)}
          onKeyDown={(e) => e.key === 'Enter' && doSwitch(a)}
        >
          <Avatar label={a.label} email={a.email} />
          <span className="text">
            <span className="label">{a.label}</span>
            {detail && <span className="sub">{a.email}</span>}
          </span>
          {isActive(a) && <span className="check"><Check /></span>}
          {detail && (
            <button className="icon-btn" title="Remove" onClick={(e) => { e.stopPropagation(); removeAcc(a); }}>
              <Trash />
            </button>
          )}
        </div>
      ))}

      {data.loaded && !accounts.length && !unsaved && <div className="empty">No saved accounts yet.</div>}

      {detail && (
        <>
          <div className="divider" />
          <button className="row" onClick={addNew}>
            <span className="avatar ghost"><Plus /></span>
            <span className="text"><span className="label">Add another account</span></span>
          </button>
        </>
      )}
    </div>
  );
}