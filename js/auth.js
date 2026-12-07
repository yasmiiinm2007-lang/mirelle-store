/**
 * MIRELLE – Authentication DEMO logic (no UI)
 * ---------------------------------------------------------------------------
 * THIS IS NOT REAL AUTHENTICATION.
 *  - No account is created on any server.
 *  - Passwords are neither stored nor verified.
 *  - A "session" is just a label saved in this browser's localStorage so the
 *    interface can show a signed-in state.
 *
 * Backend developers: implement the same four methods with real API calls
 *   login(credentials)    -> POST /api/auth/login
 *   register(details)     -> POST /api/auth/register
 *   logout()              -> POST /api/auth/logout
 *   getSession()          -> GET  /api/auth/me
 * and return the same shapes. Never persist passwords in the browser.
 * ---------------------------------------------------------------------------
 */
window.Mirelle = window.Mirelle || {};

Mirelle.Auth = (function () {
  const SESSION_KEY = 'demo-session';
  const USERS_KEY = 'demo-users'; // [{ name, email }] – names only, no passwords
  const REMEMBER_KEY = 'demo-remembered-email';
  const delay = (v) => new Promise((r) => setTimeout(() => r(v), Mirelle.config.simulatedLatency || 0));

  const users = () => Mirelle.Storage.get(USERS_KEY, []);

  function nameFromEmail(email) {
    const local = email.split('@')[0].replace(/[._-]+/g, ' ').trim();
    return local.replace(/\b\w/g, (c) => c.toUpperCase()) || 'Guest';
  }

  function emit() {
    document.dispatchEvent(new CustomEvent('mirelle:auth', { detail: { session: getSession() } }));
  }

  function getSession() {
    return Mirelle.Storage.get(SESSION_KEY, null);
  }

  /** @param {{email:string, password:string, remember:boolean}} c */
  function login(c) {
    const email = c.email.trim().toLowerCase();
    const known = users().find((u) => u.email === email);
    const session = { name: known ? known.name : nameFromEmail(email), email, demo: true, signedInAt: new Date().toISOString() };
    Mirelle.Storage.set(SESSION_KEY, session);
    if (c.remember) Mirelle.Storage.set(REMEMBER_KEY, email); else Mirelle.Storage.remove(REMEMBER_KEY);
    emit();
    return delay({ ok: true, session });
  }

  /** @param {{name:string, email:string, password:string}} d */
  function register(d) {
    const email = d.email.trim().toLowerCase();
    const list = users().filter((u) => u.email !== email);
    list.push({ name: d.name.trim(), email });
    Mirelle.Storage.set(USERS_KEY, list);
    const session = { name: d.name.trim(), email, demo: true, signedInAt: new Date().toISOString() };
    Mirelle.Storage.set(SESSION_KEY, session);
    emit();
    return delay({ ok: true, session });
  }

  function logout() {
    Mirelle.Storage.remove(SESSION_KEY);
    emit();
    return delay({ ok: true });
  }

  const rememberedEmail = () => Mirelle.Storage.get(REMEMBER_KEY, '');

  return { login, register, logout, getSession, rememberedEmail };
})();
