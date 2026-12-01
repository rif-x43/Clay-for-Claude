import { mount } from './mount.jsx';
import { ctl } from './ctl.js';
import { injectSidebar } from './inject/sidebar.js';
import { injectMenu } from './inject/menu.js';
import { send, getProfile } from './api.js';

// claude.ai re-renders constantly, so re-check our injections whenever the page changes.
let queued = false;
function scan() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    injectSidebar();
    injectMenu();
    const s = ctl.get();
    if (s.open && !s.anchor.isConnected) ctl.close(); // the menu was dismissed
  });
}

// "Add another account" flow: after logging in again, save the new session.
async function finishPendingAdd() {
  const me = await getProfile();
  if (!me) return;
  const { pending } = (await send({ type: 'CONSUME_PENDING' })) ?? {};
  if (pending) await send({ type: 'SAVE_CURRENT', profile: me });
}

mount();
new MutationObserver(scan).observe(document.body, {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ['aria-expanded'],
});
scan();
finishPendingAdd();