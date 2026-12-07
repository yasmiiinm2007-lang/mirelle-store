/**
 * MIRELLE – Shop page controller
 * Reads/writes filters to the URL query string so results are shareable and
 * the Back button works. All data comes from Mirelle.API.getProducts().
 */
window.Mirelle = window.Mirelle || {};
Mirelle.Pages = Mirelle.Pages || {};

Mirelle.Pages.shop = (function () {
  const U = Mirelle.Utils;
  const { escapeHtml: esc } = U;

  const PRICE_PRESETS = [
    { key: 'any', label: 'Any price', min: null, max: null },
    { key: 'u400', label: 'Under EGP 400', min: null, max: 399 },
    { key: '400-700', label: 'EGP 400 – 700', min: 400, max: 700 },
    { key: '700-1000', label: 'EGP 700 – 1,000', min: 700, max: 1000 },
    { key: 'o1000', label: 'EGP 1,000 +', min: 1000, max: null }
  ];
  const AVAILABILITY = [
    { key: 'in-stock', label: 'In stock' },
    { key: 'low-stock', label: 'Low stock' },
    { key: 'out-of-stock', label: 'Sold out' }
  ];
  const SORTS = [
    { key: 'featured', label: 'Featured' },
    { key: 'price-asc', label: 'Price: Low to High' },
    { key: 'price-desc', label: 'Price: High to Low' },
    { key: 'newest', label: 'Newest' },
    { key: 'rating', label: 'Best Rated' }
  ];

  const state = { q: '', collection: '', types: [], availability: [], minPrice: null, maxPrice: null, sort: 'featured', page: 1 };
  let facets = null;
  let reqId = 0;

  const el = {};

  /* ---------- state <-> URL ---------- */
  function readUrl() {
    const p = new URLSearchParams(window.location.search);
    state.q = p.get('q') || '';
    state.collection = p.get('collection') || '';
    state.types = p.get('types') ? p.get('types').split(',') : [];
    state.availability = p.get('availability') ? p.get('availability').split(',') : [];
    state.minPrice = p.get('min') !== null && p.get('min') !== '' ? Number(p.get('min')) : null;
    state.maxPrice = p.get('max') !== null && p.get('max') !== '' ? Number(p.get('max')) : null;
    state.sort = SORTS.some((s) => s.key === p.get('sort')) ? p.get('sort') : 'featured';
    state.page = Math.max(1, parseInt(p.get('page'), 10) || 1);
  }

  function writeUrl() {
    const p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    if (state.collection) p.set('collection', state.collection);
    if (state.types.length) p.set('types', state.types.join(','));
    if (state.availability.length) p.set('availability', state.availability.join(','));
    if (state.minPrice != null) p.set('min', state.minPrice);
    if (state.maxPrice != null) p.set('max', state.maxPrice);
    if (state.sort !== 'featured') p.set('sort', state.sort);
    if (state.page > 1) p.set('page', state.page);
    const qs = p.toString();
    try { window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname); } catch (e) { /* file:// in some browsers */ }
  }

  /* ---------- filter UI ---------- */
  function renderFilters() {
    const pricePreset = currentPreset();
    el.filters.innerHTML = `
      <div class="filter-group">
        <h3 class="filter-group__title">Collection</h3>
        <ul class="filter-list">
          <li><label class="choice"><input type="radio" name="collection" value=""${!state.collection ? ' checked' : ''}><span>All products</span></label></li>
          ${facets.collections.map((c) => `<li><label class="choice"><input type="radio" name="collection" value="${c.key}"${state.collection === c.key ? ' checked' : ''}><span>${esc(c.label)}</span></label></li>`).join('')}
        </ul>
      </div>
      <div class="filter-group">
        <h3 class="filter-group__title">Price</h3>
        <ul class="filter-list">
          ${PRICE_PRESETS.map((pr) => `<li><label class="choice"><input type="radio" name="pricePreset" value="${pr.key}"${pricePreset === pr.key ? ' checked' : ''}><span>${pr.label}</span></label></li>`).join('')}
        </ul>
        <div class="price-range">
          <div class="field"><label for="price-min">Min</label><input id="price-min" type="number" min="0" inputmode="numeric" placeholder="${facets.minPrice}" value="${state.minPrice != null ? state.minPrice : ''}"></div>
          <span aria-hidden="true">–</span>
          <div class="field"><label for="price-max">Max</label><input id="price-max" type="number" min="0" inputmode="numeric" placeholder="${facets.maxPrice}" value="${state.maxPrice != null ? state.maxPrice : ''}"></div>
        </div>
      </div>
      <div class="filter-group">
        <h3 class="filter-group__title">Product type</h3>
        <ul class="filter-list filter-list--cols">
          ${facets.types.map((t) => `<li><label class="choice choice--check"><input type="checkbox" name="type" value="${esc(t)}"${state.types.includes(t) ? ' checked' : ''}><span>${esc(t)}</span></label></li>`).join('')}
        </ul>
      </div>
      <div class="filter-group">
        <h3 class="filter-group__title">Availability</h3>
        <ul class="filter-list">
          ${AVAILABILITY.map((a) => `<li><label class="choice choice--check"><input type="checkbox" name="availability" value="${a.key}"${state.availability.includes(a.key) ? ' checked' : ''}><span>${a.label}</span></label></li>`).join('')}
        </ul>
      </div>`;
  }

  function currentPreset() {
    const hit = PRICE_PRESETS.find((p) => p.min === state.minPrice && p.max === state.maxPrice);
    return hit ? hit.key : 'custom';
  }

  function renderCollectionTabs() {
    const items = [{ key: '', label: 'All' }].concat(facets.collections);
    el.tabs.innerHTML = items.map((c) =>
      `<button type="button" class="chip${state.collection === c.key ? ' is-active' : ''}" data-collection="${c.key}" aria-pressed="${state.collection === c.key}">${esc(c.label)}</button>`).join('');
  }

  function renderActiveChips() {
    const chips = [];
    if (state.q) chips.push({ k: 'q', label: `“${state.q}”` });
    if (state.collection) { const c = facets.collections.find((x) => x.key === state.collection); chips.push({ k: 'collection', label: c ? c.label : state.collection }); }
    state.types.forEach((t) => chips.push({ k: 'type', v: t, label: t }));
    state.availability.forEach((a) => chips.push({ k: 'availability', v: a, label: (AVAILABILITY.find((x) => x.key === a) || {}).label || a }));
    if (state.minPrice != null || state.maxPrice != null) {
      const lo = state.minPrice != null ? U.formatPrice(state.minPrice) : null;
      const hi = state.maxPrice != null ? U.formatPrice(state.maxPrice) : null;
      chips.push({ k: 'price', label: lo && hi ? `${lo} – ${hi}` : lo ? `From ${lo}` : `Up to ${hi}` });
    }
    el.active.hidden = chips.length === 0;
    el.active.innerHTML = chips.length
      ? chips.map((c) => `<button type="button" class="chip chip--removable" data-remove="${c.k}" data-value="${esc(c.v || '')}">${esc(c.label)} ${U.icon('x')}<span class="sr-only">Remove filter</span></button>`).join('') +
        '<button type="button" class="link-btn" data-clear-all>Clear all</button>'
      : '';
    const n = chips.length;
    el.filterCount.textContent = n ? String(n) : '';
    el.filterCount.hidden = !n;
  }

  /* ---------- results ---------- */
  async function load({ append = false } = {}) {
    const id = ++reqId;
    el.grid.setAttribute('aria-busy', 'true');
    if (!append) el.grid.innerHTML = Mirelle.UI.skeletonCards(Mirelle.config.pageSize);
    el.empty.hidden = true;

    const res = await Mirelle.API.getProducts({
      q: state.q, collection: state.collection, types: state.types, availability: state.availability,
      minPrice: state.minPrice, maxPrice: state.maxPrice, sort: state.sort,
      page: state.page, pageSize: Mirelle.config.pageSize
    });
    if (id !== reqId) return; // a newer request superseded this one

    const prevCount = append ? U.qsa('.product-card', el.grid).length : 0;
    Mirelle.UI.renderProducts(el.grid, res.items);
    if (append) {
      U.qsa('.product-card', el.grid).slice(prevCount).forEach((c) => c.classList.add('is-new-batch'));
      const first = U.qsa('.product-card a.product-card__link', el.grid)[prevCount];
      if (first) first.focus({ preventScroll: false });
    }

    const shown = res.items.length;
    el.count.textContent = res.total === 0 ? 'No products' : `${res.total} ${res.total === 1 ? 'product' : 'products'}`;
    el.progress.hidden = res.total === 0;
    el.progress.textContent = `Showing ${shown} of ${res.total}`;
    el.loadMore.hidden = shown >= res.total;
    el.empty.hidden = res.total !== 0;
    el.grid.hidden = res.total === 0;
    const bar = U.qs('#load-progress-bar');
    if (bar) bar.style.width = res.total ? `${(shown / res.total) * 100}%` : '0%';
    el.pager.hidden = res.total === 0;

    renderActiveChips();
    renderCollectionTabs();
    updateHeading();
    writeUrl();
  }

  function updateHeading() {
    const c = facets.collections.find((x) => x.key === state.collection);
    const title = state.q ? `Results for “${state.q}”` : c ? c.label : 'The Collection';
    el.title.textContent = title;
    el.crumbCurrent.textContent = c ? c.label : state.q ? 'Search' : 'Shop';
    document.title = `${c ? c.label : state.q ? 'Search' : 'Shop'} | MIRELLE – Skincare & Makeup`;
  }

  function apply() { state.page = 1; load(); }

  /* ---------- events ---------- */
  function bindEvents() {
    el.filters.addEventListener('change', (e) => {
      const t = e.target;
      if (t.name === 'collection') { state.collection = t.value; }
      else if (t.name === 'pricePreset') {
        const pr = PRICE_PRESETS.find((p) => p.key === t.value);
        state.minPrice = pr.min; state.maxPrice = pr.max;
        U.qs('#price-min').value = pr.min != null ? pr.min : '';
        U.qs('#price-max').value = pr.max != null ? pr.max : '';
      } else if (t.name === 'type') {
        state.types = U.qsa('input[name="type"]:checked', el.filters).map((i) => i.value);
      } else if (t.name === 'availability') {
        state.availability = U.qsa('input[name="availability"]:checked', el.filters).map((i) => i.value);
      } else if (t.id === 'price-min' || t.id === 'price-max') {
        const lo = U.qs('#price-min').value, hi = U.qs('#price-max').value;
        state.minPrice = lo === '' ? null : Math.max(0, Number(lo));
        state.maxPrice = hi === '' ? null : Math.max(0, Number(hi));
        if (state.minPrice != null && state.maxPrice != null && state.minPrice > state.maxPrice) {
          [state.minPrice, state.maxPrice] = [state.maxPrice, state.minPrice];
          U.qs('#price-min').value = state.minPrice; U.qs('#price-max').value = state.maxPrice;
        }
        const preset = U.qsa('input[name="pricePreset"]', el.filters);
        const cur = currentPreset();
        preset.forEach((r) => { r.checked = r.value === cur; });
      }
      apply();
    });

    el.sort.addEventListener('change', () => { state.sort = el.sort.value; apply(); });

    el.search.addEventListener('input', U.debounce(() => { state.q = el.search.value.trim(); apply(); }, 280));
    el.searchForm.addEventListener('submit', (e) => { e.preventDefault(); state.q = el.search.value.trim(); apply(); });

    el.tabs.addEventListener('click', (e) => {
      const b = e.target.closest('[data-collection]');
      if (!b) return;
      state.collection = b.dataset.collection;
      syncFilterInputs();
      apply();
    });

    el.active.addEventListener('click', (e) => {
      if (e.target.closest('[data-clear-all]')) return clearAll();
      const b = e.target.closest('[data-remove]');
      if (!b) return;
      const k = b.dataset.remove, v = b.dataset.value;
      if (k === 'q') { state.q = ''; el.search.value = ''; }
      if (k === 'collection') state.collection = '';
      if (k === 'type') state.types = state.types.filter((x) => x !== v);
      if (k === 'availability') state.availability = state.availability.filter((x) => x !== v);
      if (k === 'price') { state.minPrice = null; state.maxPrice = null; }
      syncFilterInputs();
      apply();
    });

    U.qsa('[data-clear-filters]').forEach((b) => b.addEventListener('click', clearAll));

    el.loadMore.addEventListener('click', () => { state.page += 1; load({ append: true }); });

    // mobile filter drawer
    U.qs('[data-open-filters]').addEventListener('click', () => toggleDrawer(true));
    U.qsa('[data-close-filters]').forEach((b) => b.addEventListener('click', () => toggleDrawer(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleDrawer(false); });
  }

  function toggleDrawer(open) {
    const aside = U.qs('#filter-panel'), ov = U.qs('#filter-overlay'), btn = U.qs('[data-open-filters]');
    if (open === aside.classList.contains('is-open')) return;
    aside.classList.toggle('is-open', open);
    ov.classList.toggle('is-open', open);
    ov.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    U.lockScroll(open && window.innerWidth <= 960);
    if (open) { aside.focus(); aside._release = U.trapFocus(aside); }
    else { if (aside._release) aside._release(); btn.focus(); }
  }

  function syncFilterInputs() {
    renderFilters();
  }

  function clearAll() {
    Object.assign(state, { q: '', collection: '', types: [], availability: [], minPrice: null, maxPrice: null, page: 1 });
    el.search.value = '';
    syncFilterInputs();
    load();
  }

  /* ---------- init ---------- */
  async function init() {
    Object.assign(el, {
      filters: U.qs('#filters'), grid: U.qs('#product-grid'), count: U.qs('#result-count'), sort: U.qs('#sort-select'),
      search: U.qs('#shop-search'), searchForm: U.qs('#shop-search-form'), empty: U.qs('#empty-state'), loadMore: U.qs('#load-more'),
      progress: U.qs('#load-progress'), pager: U.qs('#pager'), active: U.qs('#active-filters'), tabs: U.qs('#collection-tabs'),
      title: U.qs('#shop-title'), crumbCurrent: U.qs('#crumb-current'), filterCount: U.qs('#filter-count')
    });

    readUrl();
    facets = await Mirelle.API.getFacets();
    el.sort.innerHTML = SORTS.map((s) => `<option value="${s.key}"${state.sort === s.key ? ' selected' : ''}>${s.label}</option>`).join('');
    el.search.value = state.q;
    renderFilters();
    renderCollectionTabs();
    bindEvents();
    await load();
  }

  return { init };
})();
