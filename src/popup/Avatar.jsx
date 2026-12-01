import { colorFor } from '../content/api.js';

export default function Avatar({ label, email }) {
  return (
    <span className="avatar" style={{ background: colorFor(email || label) }}>
      {(label || '?').trim()[0]?.toUpperCase()}
    </span>
  );
}