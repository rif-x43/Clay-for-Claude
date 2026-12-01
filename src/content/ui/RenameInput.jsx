import { useEffect, useRef } from 'react';
import { ctl } from '../ctl.js';

// Inline text field that replaces an account's label while renaming.
// Enter or clicking away saves, Esc cancels. While mounted it pins the flyout open,
// because focusing a field can make claude.ai's menu close underneath us.
export default function RenameInput({ initial, onSave, onCancel }) {
  const ref = useRef(null);
  const done = useRef(false);

  useEffect(() => {
    ctl.pin();
    ref.current?.focus();
    ref.current?.select();
    return () => ctl.unpin();
  }, []);

  const finish = (save) => {
    if (done.current) return;
    done.current = true;
    if (save) onSave(ref.current.value.trim());
    else onCancel();
  };

  return (
    <input
      ref={ref}
      className="rename"
      defaultValue={initial}
      maxLength={40}
      spellCheck={false}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        e.stopPropagation(); // keep the keys away from claude.ai's menu (typeahead, arrows)
        if (e.key === 'Enter') finish(true);
        if (e.key === 'Escape') finish(false);
      }}
      onBlur={() => finish(true)}
    />
  );
}