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

// Who does the cookie jar currently log in as? Never logs any values.
async function fetchProfile() {
  try {
    const r = await fetch(`${ORIGIN}/api/account`, { credentials: 'include' });
    if (r.status === 401 || r.status === 403) return { status: 'expired' };
    if (!r.ok) return { status: 'unknown' };
    const j = await r.json();
    const email = j.email_address || j.email;
    if (!email) return { status: 'unknown' };
    return { status: 'ok', profile: { email, name: j.full_name || j.display_name || email.split('@')[0] } };
  } catch {
    return { status: 'unknown' };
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
  async ME() {
    return { me: (await fetchProfile()).profile ?? null };
  },
  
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

  async ADD_KEY({ key, label }) {
    const value = typeof key === 'string' ? key.trim() : '';
    if (!value) return { ok: false, error: 'empty-key' };

    const cookie = {
      name: AUTH_COOKIE, value, domain: 'claude.ai', hostOnly: true, path: '/',
      secure: true, httpOnly: true, session: false, sameSite: 'lax',
      expirationDate: Date.now() / 1000 + 30 * 24 * 3600,
    };

    const backup = await readCookies();
    let result;
    try {
      await clearCookies();
      await writeCookies([cookie]);
      result = await fetchProfile();
    } finally {
      await clearCookies();
      await writeCookies(backup); // always put the user's real session back
    }

    if (result.status === 'expired') return { ok: false, error: 'invalid' };
    if (!result.profile) return { ok: false, error: result.status === 'unknown' ? 'unreachable' : 'no-profile' };

    const p = result.profile;
    const clean = typeof label === 'string' ? label.trim().slice(0, 40) : '';
    const existing = (await store.getAccounts()).find((a) => a.email === p.email);
    await store.upsert({
      email: p.email,
      name: p.name,
      cookies: [cookie],
      status: 'ok',
      ...(clean ? { label: clean } : existing ? {} : { label: p.name }),
    });
    return { ok: true, email: p.email };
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