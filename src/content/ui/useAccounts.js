import { useCallback, useEffect, useState } from 'react';
import { send, getProfile } from '../api.js';
import { ctl } from '../ctl.js';

// Saved accounts + the live profile, plus every action the flyouts can trigger.
// `trigger` changes each time a flyout opens, which reloads the data.
export function useAccounts(trigger) {
  const [data, setData] = useState({ accounts: [], me: null, loaded: false });

  const refresh = useCallback(async () => {
    const [l, me] = await Promise.all([send({ type: 'LIST' }), getProfile()]);
    setData({ accounts: l?.accounts ?? [], me, loaded: true });
  }, []);

  useEffect(() => {
    if (trigger) refresh();
  }, [trigger, refresh]);

  const { accounts, me } = data;
  const isActive = (a) => !!me && a.email === me.email;
  const unsaved = me && !accounts.some(isActive) ? me : null;

  return {
    accounts,
    loaded: data.loaded,
    isActive,
    unsaved,

    async switchTo(a) {
      if (isActive(a)) return ctl.close();
      const r = await send({ type: 'SWITCH', id: a.id, current: me });
      if (r?.ok) location.assign('/new');
    },
    async saveCurrent() {
      await send({ type: 'SAVE_CURRENT', profile: me });
      refresh();
    },
    async addNew() {
      await send({ type: 'ADD_NEW', current: me });
      location.assign('/');
    },
    async remove(a) {
      if (confirm(`Remove "${a.label}" from Clay? (This doesn't log you out of claude.ai.)`)) {
        await send({ type: 'REMOVE', id: a.id });
        refresh();
      }
    },
  };
}