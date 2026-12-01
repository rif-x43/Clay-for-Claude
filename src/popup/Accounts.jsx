import AddKey from './AddKey.jsx';
import { useAccounts } from './useAccounts.js';
import AccountRow from './AccountRow.jsx';
import { Plus } from './Icons.jsx';

export default function Accounts() {
  const x = useAccounts();
  if (!x.loaded) return <div className="card">Loading…</div>;

  return (
    <>
      {x.error && <div className="note">{x.error}</div>}

      {x.unsaved && (
        <div className="card save">
          <span className="who">
            <span className="name">{x.unsaved.name}</span>
            <span className="mail">{x.unsaved.email}</span>
          </span>
          <button className="btn" onClick={x.saveCurrent}>Save</button>
        </div>
      )}

      {x.accounts.length === 0 && !x.unsaved && (
        <div className="card">No accounts yet. Log in to claude.ai, then open Clay to save it.</div>
      )}

      <ul className="list">
        {x.accounts.map((a) => (
          <AccountRow key={a.id} a={a} busy={x.busy}
            active={x.isActive(a)} expired={x.isExpired(a)}
            onPick={x.pick} onRename={x.rename} onRemove={x.remove} />
        ))}
      </ul>

      <button className="add" onClick={x.addNew}><Plus /> Add another account</button>
      <AddKey onAdd={x.addKey} />
    </>
  );
}