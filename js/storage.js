/**
 * MIRELLE – Storage manager
 * A tiny, safe wrapper around localStorage. All keys are namespaced.
 * Falls back to in-memory storage when localStorage is unavailable
 * (private mode, blocked storage, etc.) so the site never throws.
 *
 * To move cart/wishlist to a server later, replace the implementations
 * inside js/cart.js and js/wishlist.js; this module can stay for UI preferences.
 */
window.Mirelle = window.Mirelle || {};

Mirelle.Storage = (function () {
  const PREFIX = 'mirelle:';
  const memory = {};

  function available() {
    try {
      const k = PREFIX + '__test';
      window.localStorage.setItem(k, '1');
      window.localStorage.removeItem(k);
      return true;
    } catch (e) {
      return false;
    }
  }
  const useLocal = available();

  return {
    get(key, fallback = null) {
      try {
        const raw = useLocal ? window.localStorage.getItem(PREFIX + key) : memory[key];
        return raw == null ? fallback : JSON.parse(raw);
      } catch (e) {
        return fallback;
      }
    },
    set(key, value) {
      const raw = JSON.stringify(value);
      try {
        if (useLocal) window.localStorage.setItem(PREFIX + key, raw);
        else memory[key] = raw;
      } catch (e) {
        memory[key] = raw;
      }
    },
    remove(key) {
      try {
        if (useLocal) window.localStorage.removeItem(PREFIX + key);
      } catch (e) { /* ignore */ }
      delete memory[key];
    },
    isPersistent: useLocal
  };
})();
