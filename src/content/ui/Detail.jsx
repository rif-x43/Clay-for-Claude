import Avatar from './Avatar.jsx';
import { Check, Trash, Plus } from './icons.jsx';

export default function Detail({ list }) {
  const { accounts, unsaved, isActive, isExpired, pick, saveCurrent, addNew, remove } = list;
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
        return (
          <div
            key={a.id}
            className="row"
            role="button"
            tabIndex={0}
            onClick={() => pick(a)}
            onKeyDown={(e) => e.key === 'Enter' && pick(a)}
          >
            <Avatar label={a.label} email={a.email} />
            <span className="text">
              <span className="label">{a.label}</span>
              {expired ? (
                <span className="sub warn">Session expired. Click to log in again</span>
              ) : (
                <span className="sub">{a.email}</span>
              )}
            </span>
            {isActive(a) && <span className="check"><Check /></span>}
            <button className="icon-btn" title="Remove" onClick={(e) => { e.stopPropagation(); remove(a); }}>
              <Trash />
            </button>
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