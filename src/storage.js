// All account/cookie storage lives here. Nothing else touches chrome.storage.
// Later: passphrase encryption goes inside these functions only.
const KEY = 'clay:accounts';
const PENDING = 'clay:pendingAdd';

export const getAccounts = async () =>
  (await chrome.storage.local.get(KEY))[KEY] ?? [];

const put = (list) => chrome.storage.local.set({ [KEY]: list });

export async function getAccount(id) {
  return (await getAccounts()).find((a) => a.id === id);
}

// Insert a new account, or merge into the existing one with the same email.
export async function upsert(data) {
  const list = await getAccounts();
  const i = list.findIndex((a) => a.email && a.email === data.email);
  if (i >= 0) list[i] = { ...list[i], ...data, id: list[i].id };
  else list.push({ id: crypto.randomUUID(), savedAt: Date.now(), ...data });
  await put(list);
  return i >= 0 ? list[i] : list[list.length - 1];
}

export async function rename(id, label) {
  const list = await getAccounts();
  const a = list.find((x) => x.id === id);
  if (!a) return false;
  a.label = label;
  await put(list);
  return true;
}

export async function remove(id) {
  await put((await getAccounts()).filter((a) => a.id !== id));
}

// Flag used by the "Add another account" flow.
export const setPending = (v) => chrome.storage.local.set({ [PENDING]: v });

export async function consumePending() {
  const v = (await chrome.storage.local.get(PENDING))[PENDING] === true;
  if (v) await setPending(false);
  return v;
}