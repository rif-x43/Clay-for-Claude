import { useRef, useState } from 'react';
import Avatar from './Avatar.jsx';
import { Pencil, Trash } from './Icons.jsx';

export default function AccountRow({ a, active, expired, busy, onPick, onRename, onRemove }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [confirming, setConfirming] = useState(false);
  const skip = useRef(false);

  function startEdit() {
    skip.current = false;
    setDraft(a.label);
    setEditing(true);
  }
  function commit() {
    if (skip.current) return;
    setEditing(false);
    const v = draft.trim();
    if (v && v !== a.label) onRename(a, v);
  }
  function onKey(e) {
    if (e.key === 'Enter') e.currentTarget.blur();
    if (e.key === 'Escape') { skip.current = true; setEditing(false); }
  }

  const status = active ? 'Active' : expired ? 'Expired' : null;

  return (
    <li className={`row${active ? ' on' : ''}`}>
      {editing ? (
        <div className="main">
          <Avatar label={a.label} email={a.email} />
          <input className="edit" autoFocus value={draft} maxLength={40}
            onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={onKey} />
        </div>
      ) : (
        <button className="main" onClick={() => onPick(a)} disabled={busy}>
          <Avatar label={a.label} email={a.email} />
          <span className="who">
            <span className="name">{a.label}</span>
            <span className="mail">{a.email}</span>
          </span>
          {status && <span className={`chip ${active ? 'live' : ''}`}>{status}</span>}
        </button>
      )}

      {confirming ? (
        <span className="confirm">
          Remove?
          <button className="link" onClick={() => onRemove(a)}>Yes</button>
          <button className="link" onClick={() => setConfirming(false)}>No</button>
        </span>
      ) : (
        <span className="acts">
          <button className="mini" aria-label="Rename" onClick={startEdit}><Pencil /></button>
          <button className="mini" aria-label="Remove" onClick={() => setConfirming(true)}><Trash /></button>
        </span>
      )}
    </li>
  );
}