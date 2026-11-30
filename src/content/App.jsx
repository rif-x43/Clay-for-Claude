import { useEffect, useState, useSyncExternalStore, useCallback } from 'react';
import { ctl } from './ctl.js';
import { send, getProfile, colorFor } from './api.js';

function Avatar({ label, email, size = 28 }) {
  return (
    <span
      className="avatar"
      style={{ width: size, height: size, background: colorFor(email || label), fontSize: size * 0.46 }}
    >
      {(label || '?').trim()[0]?.toUpperCase()}
    </span>
  );
}

const Check = () => (
  <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="m4.5 10.5 3.5 3.5 7.5-8" />
  </svg>
);
const Trash = () => (
  <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 6h12M8 6V4h4v2m-5 3v6m6-6v6M5.5 6l.7 10h7.6l.7-10" />
  </svg>
);
const Plus = () => (
  <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M10 4v12M4 10h12" />
  </svg>
);

export default function App() {
  const s = useSyncExternalStore(ctl.sub, ctl.get);
  const [data, setData] = useState({ accounts: [], me: null, loaded: false });

  const refresh = useCallback(async () => {
    const [l, me] = await Promise.all([send({ type: 'LIST' }), getProfile()]);
    setData({ accounts: l?.accounts ?? [], me, loaded: true });
  }, []);

  // reload data every time a flyout opens
  useEffect(() => {
    if (s.open) refresh();
  }, [s.open, s.anchor, refresh]);

  // keep the trigger highlighted while its flyout is open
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

  const width = detail ? 300 : 220;
  const bottom = Math.max(8, window.innerHeight - s.rect.bottom);
  const style = {
    left: Math.min(s.edge + 8, window.innerWidth - width - 8),
    bottom,
    width,
    maxHeight: window.innerHeight - bottom - 16,
    '--clay-bg': s.theme.bg,
    '--clay-fg': s.theme.fg,
    fontFamily: s.theme.font,
  };

  return (
    <div
      className={`flyout ${detail ? 'detail' : 'quick'}`}
      style={style}
      onMouseEnter={ctl.hold}
      onMouseLeave={ctl.closeSoon}
    >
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
          className={`row ${isActive(a) ? 'active' : ''}`}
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
            <button
              className="icon-btn"
              title="Remove"
              onClick={(e) => { e.stopPropagation(); removeAcc(a); }}
            >
              <Trash />
            </button>
          )}
        </div>
      ))}

      {data.loaded && !accounts.length && !unsaved && (
        <div className="empty">No saved accounts yet.</div>
      )}

      {detail && (
        <>
          <div className="divider" />
          <button className="row" onClick={addNew}>
            <span className="avatar ghost" style={{ width: 28, height: 28 }}><Plus /></span>
            <span className="text"><span className="label">Add another account</span></span>
          </button>
        </>
      )}
    </div>
  );
}