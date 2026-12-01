const MATCH = 'https://claude.ai/*';

// Point one claude.ai tab at `path` (the active one if possible, else the first, else a new tab).
// Other claude.ai tabs are reloaded so they pick up the new session.
export async function openClaude(path) {
  const dest = `https://claude.ai${path}`;
  const [active] = await chrome.tabs.query({ url: MATCH, active: true, lastFocusedWindow: true });
  const all = await chrome.tabs.query({ url: MATCH });
  const target = active ?? all[0];
  if (!target) return chrome.tabs.create({ url: dest });
  await chrome.tabs.update(target.id, { url: dest, active: true });
  all.filter((t) => t.id !== target.id).forEach((t) => chrome.tabs.reload(t.id));
}