import { useCallback, useEffect, useState } from 'react';
import { send } from './api.js';
import { openClaude } from './tabs.js';

export function useAccounts() {
  const [s, setS] = useState({ accounts: [], me: null, loaded: false });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    const [l, m] = await Promise.all([send({ type: 'LIST' }), send({ type: 'ME' })]);
    const me = m?.me ?? null;
    let accounts = l?.accounts ?? [];
    // logged in as an account flagged expired -> its session works again
    const mine = me && accounts.find((a) => a.email === me.email);
    if (mine?.status === 'expired') {
      await send({ type: 'SAVE_CURRENT', profile: me });
      accounts = (await send({ type: 'LIST' }))?.accounts ?? accounts;
    }
    setS({ accounts, me, loaded: true });
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const { accounts, me } = s;
  const isActive = (a) => !!me && a.email === me.email;
  const isExpired = (a) => a.status === 'expired' && !isActive(a);
  const unsaved = me && !accounts.some(isActive) ? me : null;

  async function addNew() {
    await send({ type: 'ADD_NEW', current: me });
    await openClaude('/');
    window.close();
  }

  async function switchTo(a) {
    setError('');
    setBusy(true);
    const r = await send({ type: 'SWITCH', id: a.id, current: me });
    if (r?.ok) {
      await openClaude('/new');
      return window.close();
    }
    setBusy(false);
    setError(r?.error === 'expired' ? 'That session expired. Log in again to refresh it.' : "Couldn't switch. Please try again.");
    refresh();
  }

  return {
    ...s, error, busy, unsaved, isActive, isExpired,
    pick: (a) => (isActive(a) ? null : isExpired(a) ? addNew() : switchTo(a)),
    addNew,
    async addKey(key, label) {
      const r = await send({ type: 'ADD_KEY', key, label });
      if (r?.ok) refresh();
      return r;
    },
    async saveCurrent() { await send({ type: 'SAVE_CURRENT', profile: me }); refresh(); },
    async rename(a, label) { await send({ type: 'RENAME', id: a.id, label }); refresh(); },
    async remove(a) { await send({ type: 'REMOVE', id: a.id }); refresh(); },
  };
}