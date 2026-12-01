import { useCallback, useEffect, useState } from 'react';
import { send, getProfile } from '../api.js';
import { ctl } from '../ctl.js';

// Saved accounts + the live profile, plus every action the flyouts can trigger.
// `trigger` changes each time a flyout opens, which reloads the data.
export function useAccounts(trigger) {
  const [data, setData] = useState({ accounts: [], me: null, loaded: false });

  const refresh = useCallback(async () => {
    const [l, me] = await Promise.all([send({ type: 'LIST' }), getProfile()]);
    let accounts = l?.accounts ?? [];

    // We are logged in as an account Clay had flagged expired, so its session works again.
    const mine = me && accounts.find((a) => a.email === me.email);
    if (mine?.status === 'expired') {
      await send({ type: 'SAVE_CURRENT', profile: me });
      accounts = (await send({ type: 'LIST' }))?.accounts ?? accounts;
    }
    setData({ accounts, me, loaded: true });
  }, []);

  useEffect(() => {
    if (trigger) refresh();
  }, [trigger, refresh]);

  const { accounts, me } = data;
  const isActive = (a) => !!me && a.email === me.email;
  const isExpired = (a) => a.status === 'expired' && !isActive(a);
  const unsaved = me && !accounts.some(isActive) ? me : null;

  async function switchTo(a) {
    const r = await send({ type: 'SWITCH', id: a.id, current: me });
    if (r?.ok) location.assign('/new');
    else if (r?.error === 'expired') refresh(); // row now shows the expired state
    else alert("Couldn't switch account. Please try again.");
  }

  // sign out locally (saved sessions stay valid) and open the login page
  async function relogin() {
    await send({ type: 'ADD_NEW', current: me });
    location.assign('/');
  }

  return {
    accounts,
    loaded: data.loaded,
    isActive,
    isExpired,
    unsaved,

    pick(a) {
      if (isActive(a)) return ctl.close();
      return isExpired(a) ? relogin() : switchTo(a);
    },
    async saveCurrent() {
      await send({ type: 'SAVE_CURRENT', profile: me });
      refresh();
    },
    addNew: relogin,
    async rename(a, label) {
      if (label && label !== a.label) await send({ type: 'RENAME', id: a.id, label });
      refresh();
    },
    async remove(a) {
      if (confirm(`Remove "${a.label}" from Clay? (This doesn't log you out of claude.ai.)`)) {
        await send({ type: 'REMOVE', id: a.id });
        refresh();
      }
    },
  };
}