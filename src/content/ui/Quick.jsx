import Avatar from './Avatar.jsx';
import { Plus } from './icons.jsx';

export default function Quick({ list }) {
  const { accounts, unsaved, isActive, isExpired, pick, saveCurrent } = list;
  return (
    <>
      {unsaved && (
        <button className="pick" title={`Save ${unsaved.name}`} aria-label={`Save ${unsaved.name}`} onClick={saveCurrent}>
          <Avatar label={unsaved.name} email={unsaved.email} />
          <span className="badge"><Plus /></span>
        </button>
      )}
      {accounts.map((a) => {
        const expired = isExpired(a);
        const title = expired ? `${a.label} (session expired, click to log in again)` : a.label;
        return (
          <button
            key={a.id}
            className={`pick ${isActive(a) ? 'active' : ''} ${expired ? 'expired' : ''}`}
            title={title}
            aria-label={title}
            onClick={() => pick(a)}
          >
            <Avatar label={a.label} email={a.email} />
            {expired && <span className="badge warn">!</span>}
          </button>
        );
      })}
    </>
  );
}