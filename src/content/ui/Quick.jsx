import Avatar from './Avatar.jsx';
import { Plus } from './icons.jsx';

export default function Quick({ list }) {
  const { accounts, unsaved, isActive, switchTo, saveCurrent } = list;
  return (
    <>
      {unsaved && (
        <button className="pick" title={`Save ${unsaved.name}`} aria-label={`Save ${unsaved.name}`} onClick={saveCurrent}>
          <Avatar label={unsaved.name} email={unsaved.email} />
          <span className="badge"><Plus /></span>
        </button>
      )}
      {accounts.map((a) => (
        <button
          key={a.id}
          className={`pick ${isActive(a) ? 'active' : ''}`}
          title={a.label}
          aria-label={a.label}
          onClick={() => switchTo(a)}
        >
          <Avatar label={a.label} email={a.email} />
        </button>
      ))}
    </>
  );
}