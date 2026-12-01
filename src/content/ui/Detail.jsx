import { useState } from 'react';
import Avatar from './Avatar.jsx';
import RenameInput from './RenameInput.jsx';
import { Check, Trash, Plus, Pencil } from './icons.jsx';

export default function Detail({ list }) {
  const { accounts, unsaved, isActive, isExpired, pick, saveCurrent, addNew, rename, remove } = list;
  const [editing, setEditing] = useState(null); // id of the account being renamed

  return (
    <>
      <div className="title">Switch account</div>

      {unsaved && (
        <button className="row" onClick={saveCurrent}>
          <Avatar label={unsaved.name} email={unsaved.email} />
          <span className="text">
            <span className="label">Save {unsaved.name}</span>
            <span className="sub">{unsaved.email}</span>
          </span>
          <Plus />
        </button>
      )}

      {accounts.map((a) => {
        const expired = isExpired(a);
        const isEditing = editing === a.id;
        return (
          <div
            key={a.id}
            className="row"
            role="button"
            tabIndex={0}
            onClick={() => !editing && pick(a)} // no accidental switching while renaming
            onKeyDown={(e) => e.key === 'Enter' && !editing && pick(a)}
          >
            <Avatar label={a.label} email={a.email} />
            <span className="text">
              {isEditing ? (
                <RenameInput
                  initial={a.label}
                  onSave={(label) => { setEditing(null); rename(a, label); }}
                  onCancel={() => setEditing(null)}
                />
              ) : (
                <span className="label">{a.label}</span>
              )}
              {expired ? (
                <span className="sub warn">Session expired. Click to log in again</span>
              ) : (
                <span className="sub">{a.email}</span>
              )}
            </span>
            {isActive(a) && <span className="check"><Check /></span>}
            {!isEditing && (
              <>
                <button className="icon-btn" title="Rename" onClick={(e) => { e.stopPropagation(); setEditing(a.id); }}>
                  <Pencil />
                </button>
                <button className="icon-btn" title="Remove" onClick={(e) => { e.stopPropagation(); remove(a); }}>
                  <Trash />
                </button>
              </>
            )}
          </div>
        );
      })}

      <div className="divider" />
      <button className="row" onClick={addNew}>
        <span className="avatar ghost"><Plus /></span>
        <span className="text"><span className="label">Add another account</span></span>
      </button>
    </>
  );
}