import { useState } from 'react';
import { Key } from './Icons.jsx';

const MSG = {
  invalid: 'That key was rejected. It may be expired or mistyped.',
  unreachable: "Couldn't reach claude.ai. Check your connection.",
  'empty-key': 'Paste a session key first.',
  'no-profile': "The key worked but the profile couldn't be read.",
};

export default function AddKey({ onAdd }) {
  const [open, setOpen] = useState(false);
  const [key, setKey] = useState('');
  const [label, setLabel] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  function close() {
    setOpen(false); setKey(''); setLabel(''); setErr('');
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr('');
    const r = await onAdd(key, label);
    setBusy(false);
    if (r?.ok) close();
    else setErr(MSG[r?.error] || 'Something went wrong.');
  }

  if (!open) {
    return <button className="add" onClick={() => setOpen(true)}><Key /> Add with session key</button>;
  }

  return (
    <form className="card keyform" onSubmit={submit}>
      <input className="edit" placeholder="Name (optional)" value={label} maxLength={40}
        onChange={(e) => setLabel(e.target.value)} />
      <input className="edit" type="password" placeholder="Session key" value={key}
        autoComplete="off" spellCheck={false} autoFocus onChange={(e) => setKey(e.target.value)} />
      <span className="hint">DevTools → Application → Cookies → claude.ai → sessionKey. Treat it like a password.</span>
      {err && <span className="err">{err}</span>}
      <div className="btns">
        <button type="button" className="btn ghost" onClick={close}>Cancel</button>
        <button type="submit" className="btn" disabled={busy || !key.trim()}>{busy ? 'Checking…' : 'Add'}</button>
      </div>
    </form>
  );
}