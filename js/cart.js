/**
 * MIRELLE – Cart logic (no UI)
 * State is { items: [{ id, qty }], promo: 'CODE' | null } stored in localStorage.
 *
 * BACKEND NOTE: when a cart API exists, keep these public method names and
 * replace the internals (read/write) with API calls. UI code only uses the
 * public methods and the `mirelle:cart` event.
 */
window.Mirelle = window.Mirelle || {};

Mirelle.Cart = (function () {
  const KEY = 'cart';
  const maxQty = () => Mirelle.config.maxQtyPerLine;

  function read() {
    const s = Mirelle.Storage.get(KEY, { items: [], promo: null });
    if (!s || !Array.isArray(s.items)) return { items: [], promo: null };
    return s;
  }
  function write(state) {
    Mirelle.Storage.set(KEY, state);
    document.dispatchEvent(new CustomEvent('mirelle:cart', { detail: { count: count() } }));
  }

  const getItems = () => read().items;
  const count = () => read().items.reduce((n, i) => n + i.qty, 0);
  const getPromo = () => read().promo;
  const qtyOf = (id) => {
    const line = read().items.find((i) => i.id === Number(id));
    return line ? line.qty : 0;
  };

  /**
   * Add a product. `product` is needed to check availability and stock.
   * @returns {{ok:boolean, message?:string, qty?:number}}
   */
  function add(product, qty = 1) {
    if (!product) return { ok: false, message: 'Product not found.' };
    if (product.availability === 'out-of-stock') return { ok: false, message: `${product.name} is currently out of stock.` };
    const state = read();
    const line = state.items.find((i) => i.id === product.id);
    const limit = Math.min(maxQty(), product.stock || maxQty());
    const current = line ? line.qty : 0;
    const next = Math.min(limit, current + qty);
    if (next === current) return { ok: false, message: `You already have the maximum available quantity (${limit}).` };
    if (line) line.qty = next; else state.items.push({ id: product.id, qty: next });
    write(state);
    return { ok: true, qty: next };
  }

  function setQty(id, qty, limit) {
    const state = read();
    const line = state.items.find((i) => i.id === Number(id));
    if (!line) return;
    const max = Math.min(maxQty(), limit || maxQty());
    line.qty = Mirelle.Utils.clamp(qty, 1, max);
    write(state);
  }

  function remove(id) {
    const state = read();
    state.items = state.items.filter((i) => i.id !== Number(id));
    if (!state.items.length) state.promo = null;
    write(state);
  }

  function clear() { write({ items: [], promo: null }); }

  function setPromo(code) {
    const state = read();
    state.promo = code || null;
    write(state);
  }

  /**
   * Price breakdown for a list of lines [{product, qty}] and an optional promo definition.
   * Pure calculation – safe to replace with server totals later.
   */
  function totals(lines, promoDef) {
    const subtotal = lines.reduce((s, l) => s + l.product.price * l.qty, 0);
    const quantity = lines.reduce((s, l) => s + l.qty, 0);
    const savings = lines.reduce((s, l) => s + (l.product.oldPrice ? (l.product.oldPrice - l.product.price) * l.qty : 0), 0);
    let discount = 0;
    if (promoDef && promoDef.valid) {
      if (promoDef.type === 'percent') discount = Math.round(subtotal * promoDef.value) / 100;
      else if (promoDef.type === 'fixed') discount = Math.min(subtotal, promoDef.value);
    }
    return { subtotal, quantity, savings, discount, total: Math.max(0, subtotal - discount) };
  }

  return { getItems, count, getPromo, qtyOf, add, setQty, remove, clear, setPromo, totals };
})();
