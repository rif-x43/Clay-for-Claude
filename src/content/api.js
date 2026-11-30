export const send = (msg) => chrome.runtime.sendMessage(msg);

// Asks claude.ai who is logged in. This endpoint is undocumented and may change,
// so we return null on any failure and treat that as "logged out".
export async function getProfile() {
  try {
    const r = await fetch('/api/account', { credentials: 'include' });
    if (!r.ok) return null;
    const j = await r.json();
    const email = j.email_address || j.email;
    if (!email) return null;
    return { email, name: j.full_name || j.display_name || email.split('@')[0] };
  } catch {
    return null;
  }
}

// Stable avatar color per account, derived from a string.
const PALETTE = ['#0e9f7e', '#6366f1', '#d97706', '#db2777', '#0891b2', '#7c3aed', '#65a30d'];

export function colorFor(seed = '') {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PALETTE[h % PALETTE.length];
}