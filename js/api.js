/**
 * MIRELLE – Data / service layer
 * ---------------------------------------------------------------------------
 * EVERY read/write the UI needs goes through this file. Each function returns
 * a Promise, exactly like a real HTTP client would.
 *
 * The implementations below are a LOCAL DEMO: they read js/products.js and
 * wait a short, simulated delay. They are NOT a backend and do not talk to
 * any server. A backend developer replaces the body of each function with a
 * fetch() call and keeps the same return shape – the UI will not change.
 *
 * Each function documents the endpoint it is expected to map to.
 * ---------------------------------------------------------------------------
 */
window.Mirelle = window.Mirelle || {};

Mirelle.API = (function () {
  const cfg = () => Mirelle.config;
  const all = () => Mirelle.PRODUCTS;

  /** Simulated latency so loading states are visible in the demo. */
  function resolve(value) {
    const ms = cfg().simulatedLatency || 0;
    return new Promise((res) => setTimeout(() => res(value), ms));
  }
  const clone = (o) => JSON.parse(JSON.stringify(o));

  /* ------------------------------ Products ------------------------------ */

  /**
   * GET /api/products?q=&collection=&minPrice=&maxPrice=&types=&availability=&sort=&page=&pageSize=
   * @param {Object} params
   * @param {string}   [params.q]            free-text search on name / type / short description
   * @param {string}   [params.collection]   'skincare' | 'makeup' | 'face-care' | 'sun-protection' | 'lip-products'
   * @param {number}   [params.minPrice]
   * @param {number}   [params.maxPrice]
   * @param {string[]} [params.types]        product types (e.g. 'Serum')
   * @param {string[]} [params.availability] 'in-stock' | 'low-stock' | 'out-of-stock'
   * @param {string}   [params.sort]         'featured' | 'price-asc' | 'price-desc' | 'newest' | 'rating'
   * @param {number}   [params.page]         1-based
   * @param {number}   [params.pageSize]
   * @returns {Promise<{items: Object[], total: number, page: number, pageSize: number}>}
   */
  function getProducts(params = {}) {
    let list = all().slice();
    const q = (params.q || '').trim().toLowerCase();
    if (q) {
      list = list.filter((p) =>
        [p.name, p.type, p.category, p.short].join(' ').toLowerCase().includes(q));
    }
    if (params.collection) list = list.filter((p) => p.collections.includes(params.collection));
    if (typeof params.minPrice === 'number' && !isNaN(params.minPrice)) list = list.filter((p) => p.price >= params.minPrice);
    if (typeof params.maxPrice === 'number' && !isNaN(params.maxPrice)) list = list.filter((p) => p.price <= params.maxPrice);
    if (params.types && params.types.length) list = list.filter((p) => params.types.includes(p.type));
    if (params.availability && params.availability.length) list = list.filter((p) => params.availability.includes(p.availability));

    switch (params.sort) {
      case 'price-asc': list.sort((a, b) => a.price - b.price); break;
      case 'price-desc': list.sort((a, b) => b.price - a.price); break;
      case 'newest': list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); break;
      case 'rating': list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount); break;
      default: // featured: featured first, then by rating
        list.sort((a, b) => (b.featured - a.featured) || (b.rating - a.rating));
    }

    const total = list.length;
    const pageSize = params.pageSize || total || 1;
    const page = params.page || 1;
    // "Load more" UX: return everything up to the requested page
    const items = list.slice(0, page * pageSize);
    return resolve(clone({ items, total, page, pageSize }));
  }

  /** GET /api/products/:id  -> product | null */
  function getProductById(id) {
    const p = all().find((x) => String(x.id) === String(id));
    return resolve(p ? clone(p) : null);
  }

  /** GET /api/products?ids=1,2,3  -> product[] (order preserved) */
  function getProductsByIds(ids) {
    const out = ids.map((id) => all().find((x) => String(x.id) === String(id))).filter(Boolean);
    return resolve(clone(out));
  }

  /** GET /api/products/:id/related?limit= */
  function getRelatedProducts(id, limit = 4) {
    const base = all().find((x) => String(x.id) === String(id));
    if (!base) return resolve([]);
    const score = (p) =>
      (p.type === base.type ? 3 : 0) +
      p.collections.filter((c) => base.collections.includes(c)).length +
      (p.category === base.category ? 1 : 0);
    const list = all()
      .filter((p) => p.id !== base.id)
      .sort((a, b) => score(b) - score(a) || b.rating - a.rating)
      .slice(0, limit);
    return resolve(clone(list));
  }

  /** GET /api/products?featured=true&limit= */
  function getFeatured(limit = 8) {
    const list = all().filter((p) => p.featured).sort((a, b) => b.reviewCount - a.reviewCount).slice(0, limit);
    return resolve(clone(list));
  }

  /** GET /api/products?isNew=true&limit= */
  function getNewArrivals(limit = 4) {
    const list = all().filter((p) => p.isNew).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, limit);
    return resolve(clone(list));
  }

  /** GET /api/search/suggestions?q=  (lightweight, for the header search) */
  function searchSuggestions(q, limit = 6) {
    const term = (q || '').trim().toLowerCase();
    if (!term) return resolve([]);
    const list = all()
      .filter((p) => p.name.toLowerCase().includes(term) || p.type.toLowerCase().includes(term))
      .slice(0, limit)
      .map((p) => ({ id: p.id, name: p.name, category: p.category, price: p.price, image: p.images[0] }));
    return resolve(list);
  }

  /** GET /api/products/facets -> filter options for the shop sidebar */
  function getFacets() {
    const types = Array.from(new Set(all().map((p) => p.type))).sort();
    const prices = all().map((p) => p.price);
    return resolve({
      types,
      minPrice: Math.min(...prices),
      maxPrice: Math.max(...prices),
      collections: Mirelle.COLLECTIONS.map((c) => ({ key: c.key, label: c.label }))
    });
  }

  /* ------------------------------ Reviews ------------------------------ */

  /**
   * GET /api/products/:id/reviews
   * DEMO: deterministic sample reviews. Not real customers.
   */
  function getReviews(productId) {
    const reviews = Mirelle.DEMO_REVIEWS;
    const n = Number(productId) || 1;
    const picks = [0, 1, 2, 3].map((i) => reviews[(n + i * 2) % reviews.length]);
    return resolve(clone(picks));
  }

  /** GET /api/reviews/featured -> homepage testimonials (DEMO) */
  function getHomeReviews() {
    const picks = [
      { ...Mirelle.DEMO_REVIEWS[0], productId: 3 },
      { ...Mirelle.DEMO_REVIEWS[3], productId: 7 },
      { ...Mirelle.DEMO_REVIEWS[5], productId: 12 }
    ];
    const withNames = picks.map((r) => {
      const p = all().find((x) => x.id === r.productId);
      return { ...r, productName: p ? p.name : '' };
    });
    return resolve(clone(withNames));
  }

  /* ------------------------------ Promo codes ------------------------------ */

  /**
   * POST /api/cart/promo  { code, subtotal }
   * @returns {Promise<{valid:boolean, code?:string, type?:string, value?:number, label?:string, message?:string}>}
   */
  function validatePromo(code) {
    const key = String(code || '').trim().toUpperCase();
    const promo = cfg().promoCodes[key];
    if (!key) return resolve({ valid: false, message: 'Please enter a promo code.' });
    if (!promo) return resolve({ valid: false, message: 'That code is not valid. Try MIRELLE10.' });
    return resolve({ valid: true, code: key, ...promo });
  }

  /* ------------------------------ Forms ------------------------------ */

  /**
   * POST /api/newsletter  { email }
   * DEMO ONLY: nothing is sent or stored.
   */
  function subscribeNewsletter(email) {
    return resolve({ ok: true, email });
  }

  /**
   * POST /api/contact  { name, email, subject, message }
   * DEMO ONLY: nothing is sent or stored.
   */
  function sendContactMessage(payload) {
    return resolve({ ok: true, payload });
  }

  return {
    getProducts, getProductById, getProductsByIds, getRelatedProducts, getFeatured,
    getNewArrivals, searchSuggestions, getFacets, getReviews, getHomeReviews,
    validatePromo, subscribeNewsletter, sendContactMessage
  };
})();
