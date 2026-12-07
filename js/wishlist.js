/**
 * MIRELLE – Wishlist logic (no UI)
 * Stores an array of product IDs in localStorage.
 *
 * BACKEND NOTE: replace read/write with API calls (e.g. GET/PUT /api/wishlist)
 * and keep the public methods and `mirelle:wishlist` event.
 */
window.Mirelle = window.Mirelle || {};

Mirelle.Wishlist = (function () {
  const KEY = 'wishlist';

  function read() {
    const v = Mirelle.Storage.get(KEY, []);
    return Array.isArray(v) ? v : [];
  }
  function write(ids) {
    Mirelle.Storage.set(KEY, ids);
    document.dispatchEvent(new CustomEvent('mirelle:wishlist', { detail: { count: ids.length } }));
  }

  const ids = () => read();
  const count = () => read().length;
  const has = (id) => read().includes(Number(id));

  /** @returns {boolean} true when the product is now in the wishlist */
  function toggle(id) {
    const n = Number(id);
    const list = read();
    const i = list.indexOf(n);
    if (i >= 0) { list.splice(i, 1); write(list); return false; }
    list.unshift(n);
    write(list);
    return true;
  }

  function remove(id) {
    write(read().filter((x) => x !== Number(id)));
  }

  return { ids, count, has, toggle, remove };
})();
