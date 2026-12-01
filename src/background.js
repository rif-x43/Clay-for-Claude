import * as store from './storage.js';

const ORIGIN = 'https://claude.ai';
const AUTH_COOKIE = 'sessionKey';

const cookieUrl = (c) => `https://${c.domain.replace(/^\./, '')}${c.path}`;
const readCookies = () => chrome.cookies.getAll({ domain: 'claude.ai' });
const hasSession = (cs) => cs.some((c) => c.name === AUTH_COOKIE);

async function clearCookies() {
  const cs = await readCookies();
  await Promise.all(
    cs.map((c) => chrome.cookies.remove({ url: cookieUrl(c), name: c.name, storeId: c.storeId }))
  );
}

async function writeCookies(cookies) {
  const now = Date.now() / 1000;
  for (const c of cookies) {
    if (!c.session && c.expirationDate && c.expirationDate < now) continue; // expired
    const d = {
      url: cookieUrl(c),
      name: c.name,
      value: c.value,
      path: c.path,
      secure: c.secure,
      httpOnly: c.httpOnly,
    };
    if (!c.hostOnly && !c.name.startsWith('__Host-')) d.domain = c.domain;
    if (c.sameSite && c.sameSite !== 'unspecified') d.sameSite = c.sameSite;
    if (!c.session && c.expirationDate) d.expirationDate = c.expirationDate;
    try {
      await chrome.cookies.set(d);
    } catch (e) {
      console.warn('Clay: could not set cookie', c.name, e);
    }
  }
}

// Asks claude.ai whether the cookies currently in the jar are a live session.
// Only a clear 401/403 counts as "expired"; anything unclear lets the switch go ahead.
async function checkSession() {
  try {
    const r = await fetch(`${ORIGIN}/api/account`, { credentials: 'include' });
    console.log('Clay: session check ->', r.status);
    if (r.status === 401 || r.status === 403) return 'expired';
    return 'ok';
  } catch (e) {
    console.warn('Clay: session check failed', e);
    return 'unknown';
  }
}

async function saveCurrent(profile) {
  const cookies = await readCookies();
  if (!profile?.email || !hasSession(cookies)) return { ok: false, error: 'not-logged-in' };
  const existing = (await store.getAccounts()).find((a) => a.email === profile.email);
  await store.upsert({
    email: profile.email,
    name: profile.name,
    cookies,
    status: 'ok',
    lastUsed: Date.now(),
    ...(existing ? {} : { label: profile.name }), // never overwrite a label you renamed
  });
  return { ok: true };
}

const handlers = {
  async LIST() {
    const list = await store.getAccounts();
    // cookies never leave the background worker
    return { accounts: list.map(({ cookies, ...rest }) => rest) };
  },

  SAVE_CURRENT: ({ profile }) => saveCurrent(profile),

  async SWITCH({ id, current }) {
    const target = await store.getAccount(id);
    if (!target) return { ok: false, error: 'missing-account' };

    if (current) await saveCurrent(current); // refresh the live session before leaving it
    const backup = await readCookies();

    await clearCookies();
    await writeCookies(target.cookies);

    if ((await checkSession()) === 'expired') {
      // roll back: put the user's current session back and flag the dead account
      await clearCookies();
      await writeCookies(backup);
      await store.upsert({ email: target.email, status: 'expired' });
      return { ok: false, error: 'expired' };
    }

    await store.upsert({ email: target.email, status: 'ok', lastUsed: Date.now() });
    return { ok: true };
  },

  async ADD_NEW({ current }) {
    if (current) await saveCurrent(current);
    await clearCookies(); // local only, we never hit "log out", so saved sessions stay valid
    await store.setPending(true);
    return { ok: true };
  },

  async RENAME({ id, label }) {
    const clean = typeof label === 'string' ? label.trim().slice(0, 40) : '';
    if (!clean) return { ok: false, error: 'empty-label' };
    return { ok: await store.rename(id, clean) };
  },

  async REMOVE({ id }) {
    await store.remove(id);
    return { ok: true };
  },

  async CONSUME_PENDING() {
    return { pending: await store.consumePending() };
  },
};

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (sender.id !== chrome.runtime.id || !handlers[msg?.type]) return;
  handlers[msg.type](msg).then(reply, (e) => reply({ ok: false, error: String(e) }));
  return true; // tells Chrome we'll reply asynchronously
});