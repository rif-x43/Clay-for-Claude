import { useEffect, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { ctl } from '../ctl.js';
import { quickHost } from '../quickHost.js';
import { useAccounts } from './useAccounts.js';
import Flyout from './Flyout.jsx';
import Quick from './Quick.jsx';
import Detail from './Detail.jsx';

export default function App() {
  const s = useSyncExternalStore(ctl.sub, ctl.get);
  const qhost = useSyncExternalStore(quickHost.sub, quickHost.get);
  const list = useAccounts(s.open ? s.anchor : null);

  // keep the trigger highlighted while its flyout is open
  useEffect(() => {
    s.anchor?.setAttribute('data-clay-open', '');
    return () => s.anchor?.removeAttribute('data-clay-open');
  }, [s.anchor]);

  if (!s.open || !list.loaded) return null;

  if (s.open === 'detail') {
    return (
      <Flyout s={s} kind="detail" width={340}>
        <Detail list={list} />
      </Flyout>
    );
  }

  // quick: rendered inside the sidebar footer, not in the page-level host
  if (!qhost) return null;
  return createPortal(
    <Flyout s={s} kind="quick">
      <Quick list={list} />
    </Flyout>,
    qhost
  );
}