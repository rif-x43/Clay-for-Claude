import { useEffect, useSyncExternalStore } from 'react';
import { ctl } from '../ctl.js';
import { useAccounts } from './useAccounts.js';
import Flyout from './Flyout.jsx';
import Quick from './Quick.jsx';
import Detail from './Detail.jsx';

export default function App() {
  const s = useSyncExternalStore(ctl.sub, ctl.get);
  const list = useAccounts(s.open ? s.anchor : null);

  // keep the trigger highlighted while its flyout is open
  useEffect(() => {
    s.anchor?.setAttribute('data-clay-open', '');
    return () => s.anchor?.removeAttribute('data-clay-open');
  }, [s.anchor]);

  if (!s.open || !list.loaded) return null;

  const detail = s.open === 'detail';
  return (
    <Flyout s={s} kind={s.open} width={detail ? 340 : 56}>
      {detail ? <Detail list={list} /> : <Quick list={list} />}
    </Flyout>
  );
}