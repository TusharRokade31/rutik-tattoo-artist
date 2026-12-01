const SESSION_KEY = 'brocode_admin_session_v1';

// Default SHA-256 hash of "BroCode@2020" (customizable via VITE_ADMIN_PASS_HASH or VITE_ADMIN_PASS)
const DEFAULT_USER = 'rutik';
const DEFAULT_PASS_HASH =
  '20c6496e26ddcb22f93e7a9a5ec49f359029d3f36bb4d55dc8480a5e9d916441';

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function isAdminAuthenticated() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return false;
    const session = JSON.parse(raw);
    return Boolean(session?.authenticated && session.exp > Date.now());
  } catch {
    return false;
  }
}

export async function authenticateAdmin(username, password) {
  const expectedUser = (import.meta.env.VITE_ADMIN_USER || DEFAULT_USER).trim().toLowerCase();
  const envPlainPass = (import.meta.env.VITE_ADMIN_PASS || '').trim();
  const expectedHash = (import.meta.env.VITE_ADMIN_PASS_HASH || DEFAULT_PASS_HASH).trim();

  const normalizedUser = username.trim().toLowerCase();
  if (normalizedUser !== expectedUser) {
    return false;
  }

  let valid = false;
  if (envPlainPass) {
    valid = password.trim() === envPlainPass;
  } else {
    const inputHash = await sha256Hex(password);
    valid = inputHash === expectedHash;
  }

  if (valid) {
    sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        authenticated: true,
        user: normalizedUser,
        exp: Date.now() + 1000 * 60 * 60 * 6, // 6 hours
      })
    );
  }

  return valid;
}

export function logoutAdmin() {
  sessionStorage.removeItem(SESSION_KEY);
}
