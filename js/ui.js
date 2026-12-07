/**
 * MIRELLE – Shared UI rendering
 * Header, footer, search overlay, product cards, quick-view modal and the
 * global [data-action] handlers (add to cart, wishlist, quick view…).
 * Contains NO business logic: it calls Mirelle.Cart / Wishlist / API.
 */
window.Mirelle = window.Mirelle || {};

Mirelle.UI = (function () {
  const U = Mirelle.Utils;
  const { icon, escapeHtml: esc, formatPrice } = U;
  const cfg = () => Mirelle.config;

  /** Small in-memory cache so click handlers have product data synchronously. */
  const cache = new Map();
  function remember(products) { (Array.isArray(products) ? products : [products]).forEach((p) => p && cache.set(p.id, p)); }
  async function getProduct(id) {
    const n = Number(id);
    if (cache.has(n)) return cache.get(n);
    const p = await Mirelle.API.getProductById(n);
    if (p) cache.set(n, p);
    return p;
  }

  /* ============================== LAYOUT ============================== */

  const NAV = [
    { href: 'index.html', label: 'Home', page: 'home' },
    { href: 'shop.html', label: 'Shop', page: 'shop' },
    { href: 'about.html', label: 'About Us', page: 'about' },
    { href: 'contact.html', label: 'Contact', page: 'contact' }
  ];

  function headerHtml(page) {
    const c = cfg();
    const a = c.announcement;
    const links = NAV.map((n) =>
      `<a class="nav__link${n.page === page ? ' is-active' : ''}" href="${n.href}"${n.page === page ? ' aria-current="page"' : ''}>${n.label}</a>`).join('');
    const mobileLinks = NAV.map((n) =>
      `<a class="drawer__link${n.page === page ? ' is-active' : ''}" href="${n.href}">${n.label}</a>`).join('');
    const announcement = a.enabled
      ? `<div class="announcement"><p class="announcement__text">${esc(a.message)}${a.linkText ? ` <a href="${a.linkHref}">${esc(a.linkText)}</a>` : ''}</p></div>`
      : '';
    return `
      <a class="skip-link" href="#main">Skip to content</a>
      ${announcement}
      <header class="site-header" id="site-header-bar">
        <div class="container header__inner">
          <button class="icon-btn header__menu" type="button" data-action="open-menu" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-menu">${icon('menu')}</button>
          <nav class="nav" aria-label="Primary">${links}</nav>
          <a class="logo" href="index.html" aria-label="MIRELLE – Skincare &amp; Makeup, home">
            <img src="assets/logo/logo-wordmark.png" alt="MIRELLE" width="839" height="117">
          </a>
          <div class="header__actions">
            <button class="icon-btn" type="button" data-action="open-search" aria-label="Search products">${icon('search')}</button>
            <a class="icon-btn header__account" href="auth.html" aria-label="Account" data-account-link>${icon('user')}<span class="dot" hidden></span></a>
            <a class="icon-btn header__wish" href="wishlist.html" aria-label="Wishlist, 0 items" data-wishlist-link>${icon('heart')}<span class="badge" data-wishlist-count hidden>0</span></a>
            <a class="icon-btn" href="cart.html" aria-label="Shopping bag, 0 items" data-cart-link>${icon('bag')}<span class="badge" data-cart-count hidden>0</span></a>
          </div>
        </div>
      </header>

      <div class="drawer-overlay" data-action="close-menu" hidden></div>
      <aside class="drawer" id="mobile-menu" aria-label="Menu" aria-hidden="true" tabindex="-1">
        <div class="drawer__head">
          <img src="assets/logo/logo-wordmark.png" alt="MIRELLE" width="839" height="117" class="drawer__logo">
          <button class="icon-btn" type="button" data-action="close-menu" aria-label="Close menu">${icon('x')}</button>
        </div>
        <nav class="drawer__nav" aria-label="Mobile">
          ${mobileLinks}
          <hr>
          <a class="drawer__link drawer__link--sm" href="wishlist.html">${icon('heart')} Wishlist <span class="drawer__count" data-wishlist-count-text></span></a>
          <a class="drawer__link drawer__link--sm" href="auth.html">${icon('user')} <span data-account-label>Login / Register</span></a>
          <a class="drawer__link drawer__link--sm" href="cart.html">${icon('bag')} Shopping Bag <span class="drawer__count" data-cart-count-text></span></a>
        </nav>
        <p class="drawer__foot">Skincare &amp; Makeup</p>
      </aside>

      <div class="search-overlay" id="search-overlay" role="dialog" aria-modal="true" aria-label="Search products" hidden>
        <div class="search-overlay__panel">
          <form class="search-form" role="search" action="shop.html" method="get" autocomplete="off">
            <label class="sr-only" for="header-search-input">Search products</label>
            ${icon('search')}
            <input id="header-search-input" name="q" type="search" placeholder="Search for serums, lipsticks, SPF…" autocomplete="off">
            <button class="icon-btn" type="button" data-action="close-search" aria-label="Close search">${icon('x')}</button>
          </form>
          <div class="search-results" id="search-results" aria-live="polite"></div>
          <p class="search-hint">Popular: <a href="shop.html?q=serum">Serum</a> <a href="shop.html?q=lip">Lip</a> <a href="shop.html?collection=sun-protection">Sun protection</a></p>
        </div>
        <div class="search-overlay__backdrop" data-action="close-search"></div>
      </div>`;
  }

  function footerHtml() {
    const c = cfg();
    const year = new Date().getFullYear();
    return `
      <footer class="site-footer">
        <div class="container footer__grid">
          <div class="footer__brand">
            <a href="index.html" aria-label="MIRELLE home"><img src="assets/logo/logo-full.png" alt="MIRELLE – Skincare &amp; Makeup" width="839" height="514" loading="lazy"></a>
            <p>Considered skincare and makeup for everyday rituals. Beauty that begins with you.</p>
            <div class="social">
              <a class="social__link" href="${esc(c.social.instagram)}" target="_blank" rel="noopener noreferrer" aria-label="MIRELLE on Instagram (placeholder link)">${icon('instagram')}</a>
              <a class="social__link" href="${esc(c.social.facebook)}" target="_blank" rel="noopener noreferrer" aria-label="MIRELLE on Facebook (placeholder link)">${icon('facebook')}</a>
              <a class="social__link" href="https://wa.me/${esc(c.contact.whatsappNumber)}" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp (placeholder number)">${icon('whatsapp')}</a>
            </div>
          </div>
          <nav class="footer__col" aria-label="Quick links">
            <h2 class="footer__title">Explore</h2>
            <ul>
              <li><a href="index.html">Home</a></li>
              <li><a href="shop.html">Shop All</a></li>
              <li><a href="shop.html?collection=skincare">Skincare</a></li>
              <li><a href="shop.html?collection=makeup">Makeup</a></li>
              <li><a href="about.html">About Us</a></li>
            </ul>
          </nav>
          <nav class="footer__col" aria-label="Customer support">
            <h2 class="footer__title">Customer Care</h2>
            <ul>
              <li><a href="contact.html">Contact Us</a></li>
              <li><a href="contact.html#faq">FAQs</a></li>
              <li><a href="contact.html#shipping">Shipping &amp; Returns</a></li>
              <li><a href="auth.html">My Account</a></li>
              <li><a href="wishlist.html">Wishlist</a></li>
            </ul>
          </nav>
          <div class="footer__col footer__col--contact">
            <h2 class="footer__title">Get in touch</h2>
            <ul class="footer__contact">
              <li>${icon('mail')}<a href="mailto:${esc(c.contact.email)}">${esc(c.contact.email)}</a></li>
              <li>${icon('phone')}<a href="tel:${esc(c.contact.phone.replace(/\s/g, ''))}">${esc(c.contact.phone)}</a></li>
              <li>${icon('map-pin')}<span>${esc(c.contact.address)}</span></li>
            </ul>
            <p class="footer__note">Sample contact details – to be replaced.</p>
          </div>
          <div class="footer__col footer__col--news">
            <h2 class="footer__title">Newsletter</h2>
            <p>New arrivals and rituals, straight to your inbox.</p>
            <form class="newsletter-mini" data-newsletter-form novalidate>
              <div class="field">
                <label class="sr-only" for="footer-news-email">Email address</label>
                <input id="footer-news-email" name="email" type="email" placeholder="Your email" autocomplete="email">
              </div>
              <button class="btn btn--dark btn--sm" type="submit">Subscribe</button>
              <p class="newsletter-status" role="status" aria-live="polite"></p>
            </form>
          </div>
        </div>
        <div class="footer__bottom">
          <div class="container footer__bottom-inner">
            <p>&copy; ${year} MIRELLE. All rights reserved.</p>
            <p class="footer__demo">Front-end demo – sample products &amp; content.</p>
          </div>
        </div>
      </footer>`;
  }

  function renderLayout() {
    const page = document.body.dataset.page || '';
    const h = U.qs('#site-header');
    const f = U.qs('#site-footer');
    if (h) h.innerHTML = headerHtml(page);
    if (f) f.innerHTML = footerHtml();
    updateBadges();
    updateAccount();
  }

  /* ============================== BADGES / STATE ============================== */

  function updateBadges() {
    const cart = Mirelle.Cart.count();
    const wish = Mirelle.Wishlist.count();
    U.qsa('[data-cart-count]').forEach((el) => { el.textContent = cart > 99 ? '99+' : cart; el.hidden = cart === 0; });
    U.qsa('[data-wishlist-count]').forEach((el) => { el.textContent = wish; el.hidden = wish === 0; });
    U.qsa('[data-cart-count-text]').forEach((el) => { el.textContent = cart ? `(${cart})` : ''; });
    U.qsa('[data-wishlist-count-text]').forEach((el) => { el.textContent = wish ? `(${wish})` : ''; });
    U.qsa('[data-cart-link]').forEach((el) => el.setAttribute('aria-label', `Shopping bag, ${cart} ${cart === 1 ? 'item' : 'items'}`));
    U.qsa('[data-wishlist-link]').forEach((el) => el.setAttribute('aria-label', `Wishlist, ${wish} ${wish === 1 ? 'item' : 'items'}`));
    // heart buttons on cards
    U.qsa('[data-wish-id]').forEach((btn) => setWishButton(btn, Mirelle.Wishlist.has(btn.dataset.wishId)));
  }

  function setWishButton(btn, active) {
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    const name = btn.dataset.name || 'product';
    btn.setAttribute('aria-label', active ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`);
    if (btn.dataset.label === 'true') {
      const t = btn.querySelector('.btn__label');
      if (t) t.textContent = active ? 'In Wishlist' : 'Add to Wishlist';
    }
  }

  function updateAccount() {
    const s = Mirelle.Auth.getSession();
    U.qsa('[data-account-link] .dot').forEach((d) => { d.hidden = !s; });
    U.qsa('[data-account-link]').forEach((a) => a.setAttribute('aria-label', s ? `Account – signed in as ${s.name} (demo)` : 'Account'));
    U.qsa('[data-account-label]').forEach((el) => { el.textContent = s ? `Hi, ${s.name.split(' ')[0]}` : 'Login / Register'; });
  }

  /* ============================== PRODUCT CARD ============================== */

  function badgesHtml(p) {
    const out = [];
    const d = U.discountPercent(p);
    if (p.availability === 'out-of-stock') out.push('<span class="badge-tag badge-tag--muted">Sold out</span>');
    else {
      if (d) out.push(`<span class="badge-tag badge-tag--gold">−${d}%</span>`);
      if (p.isNew) out.push('<span class="badge-tag">New</span>');
      if (p.availability === 'low-stock') out.push('<span class="badge-tag badge-tag--outline">Low stock</span>');
    }
    return out.length ? `<div class="product-card__badges">${out.join('')}</div>` : '';
  }

  function priceHtml(p) {
    return `<p class="price"><span class="price__now">${formatPrice(p.price)}</span>${p.oldPrice ? `<del class="price__old"><span class="sr-only">Was </span>${formatPrice(p.oldPrice)}</del>` : ''}</p>`;
  }

  function productCard(p) {
    const wished = Mirelle.Wishlist.has(p.id);
    const out = p.availability === 'out-of-stock';
    const url = U.productUrl(p);
    return `
      <article class="product-card" data-id="${p.id}">
        <div class="product-card__media">
          <a class="product-card__link" href="${url}" aria-label="View ${esc(p.name)}">
            <img class="product-card__img" src="${p.images[0]}" alt="${esc(p.name)} – ${esc(p.type)} by MIRELLE" width="800" height="1000" loading="lazy" decoding="async">
            <img class="product-card__img product-card__img--alt" src="${p.images[1]}" alt="" width="800" height="1000" loading="lazy" decoding="async" aria-hidden="true">
          </a>
          ${badgesHtml(p)}
          <button class="product-card__wish${wished ? ' is-active' : ''}" type="button" data-action="toggle-wishlist" data-id="${p.id}" data-wish-id="${p.id}" data-name="${esc(p.name)}" aria-pressed="${wished}" aria-label="${wished ? 'Remove' : 'Add'} ${esc(p.name)} ${wished ? 'from' : 'to'} wishlist">${icon('heart')}</button>
          <div class="product-card__quick">
            <button class="btn btn--light btn--sm" type="button" data-action="quick-view" data-id="${p.id}">${icon('eye')} Quick View</button>
          </div>
        </div>
        <div class="product-card__body">
          <p class="product-card__cat">${esc(p.type)} <span aria-hidden="true">·</span> ${esc(p.category)}</p>
          <h3 class="product-card__title"><a href="${url}">${esc(p.name)}</a></h3>
          <div class="product-card__rating">${U.stars(p.rating)}<span class="product-card__count">(${p.reviewCount})</span></div>
          ${priceHtml(p)}
          <button class="btn ${out ? 'btn--disabled' : 'btn--outline'} btn--block product-card__add" type="button" data-action="add-to-cart" data-id="${p.id}"${out ? ' disabled' : ''}>${out ? 'Sold Out' : 'Add to Cart'}</button>
        </div>
      </article>`;
  }

  function skeletonCards(n = 4) {
    return Array.from({ length: n }, () => `
      <div class="product-card product-card--skeleton" aria-hidden="true">
        <div class="product-card__media skeleton"></div>
        <div class="product-card__body"><span class="skeleton skeleton--line"></span><span class="skeleton skeleton--line skeleton--short"></span></div>
      </div>`).join('');
  }

  /** Render a list of products into a container (and cache them). */
  function renderProducts(container, products) {
    remember(products);
    container.innerHTML = products.map(productCard).join('');
    container.removeAttribute('aria-busy');
  }

  /* ============================== ACTIONS ============================== */

  async function addToCart(id, qty = 1) {
    const p = await getProduct(id);
    const res = Mirelle.Cart.add(p, qty);
    if (res.ok) U.toast(`${p.name} added to your bag.`, 'success', { href: 'cart.html', linkText: 'View bag' });
    else U.toast(res.message, 'error');
    return res;
  }

  async function toggleWishlist(id) {
    const p = await getProduct(id);
    const now = Mirelle.Wishlist.toggle(id);
    U.toast(now ? `${p.name} saved to your wishlist.` : `${p.name} removed from your wishlist.`, now ? 'success' : 'info',
      now ? { href: 'wishlist.html', linkText: 'View wishlist' } : {});
    return now;
  }

  /* ============================== QUICK VIEW ============================== */

  let qv = { el: null, release: null, opener: null };

  function ensureQuickView() {
    if (qv.el) return qv.el;
    const el = document.createElement('div');
    el.className = 'modal';
    el.id = 'quick-view';
    el.hidden = true;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'qv-title');
    el.innerHTML = '<div class="modal__backdrop" data-action="close-quick-view"></div><div class="modal__panel" tabindex="-1"></div>';
    document.body.appendChild(el);
    qv.el = el;
    return el;
  }

  async function openQuickView(id, opener) {
    const p = await getProduct(id);
    if (!p) return;
    const el = ensureQuickView();
    const panel = el.querySelector('.modal__panel');
    const out = p.availability === 'out-of-stock';
    const wished = Mirelle.Wishlist.has(p.id);
    panel.innerHTML = `
      <button class="icon-btn modal__close" type="button" data-action="close-quick-view" aria-label="Close quick view">${icon('x')}</button>
      <div class="qv">
        <div class="qv__media">
          <img id="qv-main" src="${p.images[0]}" alt="${esc(p.name)}" width="800" height="1000">
          <div class="qv__thumbs">${p.images.map((src, i) => `<button type="button" class="thumb${i === 0 ? ' is-active' : ''}" data-action="qv-thumb" data-src="${src}" aria-label="Show image ${i + 1} of ${p.images.length}"><img src="${src}" alt="" width="80" height="100"></button>`).join('')}</div>
        </div>
        <div class="qv__info">
          <p class="eyebrow">${esc(p.type)} · ${esc(p.category)}</p>
          <h2 id="qv-title" class="qv__title">${esc(p.name)}</h2>
          <div class="qv__rating">${U.stars(p.rating)}<span>${p.rating.toFixed(1)} · ${p.reviewCount} reviews</span></div>
          ${priceHtml(p)}
          <p class="qv__desc">${esc(p.short)}</p>
          <p class="availability availability--${p.availability}">${availabilityText(p)}</p>
          <div class="qv__buy">
            <div class="qty" data-qty-wrap>
              <button type="button" class="qty__btn" data-action="qty-minus" aria-label="Decrease quantity">${icon('minus')}</button>
              <input class="qty__input" id="qv-qty" type="number" value="1" min="1" max="${Math.min(cfg().maxQtyPerLine, p.stock || 1)}" inputmode="numeric" aria-label="Quantity"${out ? ' disabled' : ''}>
              <button type="button" class="qty__btn" data-action="qty-plus" aria-label="Increase quantity">${icon('plus')}</button>
            </div>
            <button class="btn btn--primary btn--grow" type="button" data-action="add-to-cart" data-id="${p.id}" data-qty-source="#qv-qty"${out ? ' disabled' : ''}>${out ? 'Sold Out' : 'Add to Cart'}</button>
            <button class="icon-btn icon-btn--bordered${wished ? ' is-active' : ''}" type="button" data-action="toggle-wishlist" data-id="${p.id}" data-wish-id="${p.id}" data-name="${esc(p.name)}" aria-pressed="${wished}" aria-label="${wished ? 'Remove from' : 'Add to'} wishlist">${icon('heart')}</button>
          </div>
          <a class="link-arrow" href="${U.productUrl(p)}">View full details ${icon('arrow-right')}</a>
        </div>
      </div>`;
    qv.opener = opener || document.activeElement;
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add('is-open'));
    U.lockScroll(true);
    qv.release = U.trapFocus(panel);
    panel.focus();
  }

  function closeQuickView() {
    if (!qv.el || qv.el.hidden) return;
    qv.el.classList.remove('is-open');
    U.lockScroll(false);
    if (qv.release) qv.release();
    setTimeout(() => { qv.el.hidden = true; }, 250);
    if (qv.opener && qv.opener.focus) qv.opener.focus();
  }

  function availabilityText(p) {
    if (p.availability === 'out-of-stock') return 'Out of stock';
    if (p.availability === 'low-stock') return `Only ${p.stock} left in stock`;
    return 'In stock';
  }

  /* ============================== MENU / SEARCH ============================== */

  function openMenu() {
    const d = U.qs('#mobile-menu'), o = U.qs('.drawer-overlay');
    if (!d) return;
    o.hidden = false; d.classList.add('is-open'); d.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => o.classList.add('is-open'));
    U.qs('[data-action="open-menu"]').setAttribute('aria-expanded', 'true');
    U.lockScroll(true);
    d.focus();
    d._release = U.trapFocus(d);
  }
  function closeMenu() {
    const d = U.qs('#mobile-menu'), o = U.qs('.drawer-overlay');
    if (!d || !d.classList.contains('is-open')) return;
    d.classList.remove('is-open'); o.classList.remove('is-open'); d.setAttribute('aria-hidden', 'true');
    U.qs('[data-action="open-menu"]').setAttribute('aria-expanded', 'false');
    setTimeout(() => { o.hidden = true; }, 250);
    U.lockScroll(false);
    if (d._release) d._release();
    U.qs('[data-action="open-menu"]').focus();
  }

  function openSearch() {
    const o = U.qs('#search-overlay');
    o.hidden = false;
    requestAnimationFrame(() => o.classList.add('is-open'));
    U.lockScroll(true);
    const input = U.qs('#header-search-input');
    input.value = '';
    U.qs('#search-results').innerHTML = '';
    setTimeout(() => input.focus(), 50);
    o._release = U.trapFocus(o);
  }
  function closeSearch() {
    const o = U.qs('#search-overlay');
    if (!o || o.hidden) return;
    o.classList.remove('is-open');
    U.lockScroll(false);
    if (o._release) o._release();
    setTimeout(() => { o.hidden = true; }, 200);
    const btn = U.qs('[data-action="open-search"]');
    if (btn) btn.focus();
  }

  function bindSearch() {
    const input = U.qs('#header-search-input');
    const results = U.qs('#search-results');
    if (!input) return;
    const run = U.debounce(async () => {
      const q = input.value.trim();
      if (!q) { results.innerHTML = ''; return; }
      const items = await Mirelle.API.searchSuggestions(q, 6);
      if (input.value.trim() !== q) return;
      results.innerHTML = items.length
        ? `<ul class="search-list">${items.map((i) => `
            <li><a class="search-item" href="product-details.html?id=${i.id}">
              <img src="${i.image}" alt="" width="56" height="70">
              <span class="search-item__text"><strong>${esc(i.name)}</strong><small>${esc(i.category)}</small></span>
              <span class="search-item__price">${formatPrice(i.price)}</span></a></li>`).join('')}</ul>
           <a class="link-arrow search-all" href="shop.html?q=${encodeURIComponent(q)}">See all results for “${esc(q)}” ${icon('arrow-right')}</a>`
        : `<p class="search-empty">No products match “${esc(q)}”. Try “serum”, “lip” or “cream”.</p>`;
    }, 180);
    input.addEventListener('input', run);
    U.qs('.search-form').addEventListener('submit', (e) => {
      if (!input.value.trim()) { e.preventDefault(); input.focus(); }
    });
  }

  /* ============================== NEWSLETTER ============================== */

  function bindNewsletter(root = document) {
    U.qsa('[data-newsletter-form]', root).forEach((form) => {
      if (form.dataset.bound) return;
      form.dataset.bound = '1';
      const status = form.querySelector('.newsletter-status');
      Mirelle.Validators.attach(form, {
        email: Mirelle.Validators.chain(
          Mirelle.Validators.rules.required('Please enter your email address.'),
          Mirelle.Validators.rules.email()
        )
      }, async (vals) => {
        const btn = form.querySelector('button[type="submit"]');
        btn.disabled = true;
        await Mirelle.API.subscribeNewsletter(vals.email);
        btn.disabled = false;
        form.reset();
        if (status) {
          status.textContent = 'Thank you – you are on the list. (Demo: no email was sent.)';
          status.classList.add('is-success');
        }
        U.toast('Thanks for subscribing to MIRELLE.');
      });
      form.querySelector('input').addEventListener('input', () => { if (status) { status.textContent = ''; status.classList.remove('is-success'); } });
    });
  }

  /* ============================== REVEAL / HEADER SCROLL ============================== */

  function bindReveal() {
    const items = U.qsa('[data-reveal]');
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach((el) => io.observe(el));
  }

  function bindHeaderScroll() {
    const bar = U.qs('#site-header-bar');
    if (!bar) return;
    const on = () => bar.classList.toggle('is-scrolled', window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
  }

  /* ============================== GLOBAL EVENTS ============================== */

  function bindGlobal() {
    document.addEventListener('click', async (e) => {
      const t = e.target.closest('[data-action]');
      if (!t) return;
      const action = t.dataset.action;
      switch (action) {
        case 'open-menu': openMenu(); break;
        case 'close-menu': closeMenu(); break;
        case 'open-search': openSearch(); break;
        case 'close-search': closeSearch(); break;
        case 'add-to-cart': {
          let qty = 1;
          if (t.dataset.qtySource) {
            const inp = U.qs(t.dataset.qtySource);
            qty = inp ? U.clamp(parseInt(inp.value, 10) || 1, 1, parseInt(inp.max, 10) || 10) : 1;
          }
          t.disabled = true;
          await addToCart(t.dataset.id, qty);
          t.disabled = false;
          break;
        }
        case 'toggle-wishlist': await toggleWishlist(t.dataset.id); break;
        case 'quick-view': openQuickView(t.dataset.id, t); break;
        case 'close-quick-view': closeQuickView(); break;
        case 'qv-thumb': {
          U.qs('#qv-main').src = t.dataset.src;
          U.qsa('.qv__thumbs .thumb').forEach((b) => b.classList.toggle('is-active', b === t));
          break;
        }
        case 'qty-minus':
        case 'qty-plus': {
          const wrap = t.closest('[data-qty-wrap]');
          const inp = wrap && wrap.querySelector('.qty__input');
          if (!inp || inp.disabled) break;
          const max = parseInt(inp.max, 10) || 10;
          const next = (parseInt(inp.value, 10) || 1) + (action === 'qty-plus' ? 1 : -1);
          inp.value = U.clamp(next, parseInt(inp.min, 10) || 1, max);
          inp.dispatchEvent(new Event('change', { bubbles: true }));
          break;
        }
        default: break;
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeQuickView(); closeMenu(); closeSearch(); }
    });

    document.addEventListener('mirelle:cart', updateBadges);
    document.addEventListener('mirelle:wishlist', updateBadges);
    document.addEventListener('mirelle:auth', updateAccount);
    window.addEventListener('storage', () => { updateBadges(); updateAccount(); }); // keep tabs in sync
    window.addEventListener('resize', U.debounce(() => { if (window.innerWidth > 960) closeMenu(); }, 150));
  }

  function initShared() {
    renderLayout();
    bindGlobal();
    bindSearch();
    bindNewsletter();
    bindHeaderScroll();
  }

  return {
    initShared, bindReveal, bindNewsletter, productCard, renderProducts, skeletonCards, remember, getProduct,
    priceHtml, availabilityText, updateBadges, openQuickView, addToCart, toggleWishlist
  };
})();
