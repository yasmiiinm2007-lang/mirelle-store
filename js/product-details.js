/**
 * MIRELLE – Product details page controller
 * One template for every product: the product is loaded by ?id= from the API layer.
 */
window.Mirelle = window.Mirelle || {};
Mirelle.Pages = Mirelle.Pages || {};

Mirelle.Pages['product-details'] = (function () {
  const U = Mirelle.Utils;
  const { escapeHtml: esc, icon } = U;

  function notFound(root) {
    document.title = 'Product not found | MIRELLE';
    root.innerHTML = `
      <div class="empty-state container">
        <div class="empty-state__mark">${icon('search')}</div>
        <h1 class="empty-state__title">We couldn’t find that product</h1>
        <p>It may have been moved or is no longer available. Explore the full collection instead.</p>
        <a class="btn btn--primary" href="shop.html">Browse the shop</a>
      </div>`;
  }

  function ratingBars(reviews, product) {
    // Visual summary derived from the average rating (demo distribution).
    const r = product.rating;
    const dist = [5, 4, 3, 2, 1].map((star) => {
      const w = Math.max(2, Math.round(100 * Math.exp(-Math.pow(star - Math.min(5, r + 0.3), 2) / 1.1)));
      return { star, w };
    });
    const total = dist.reduce((s, d) => s + d.w, 0);
    return dist.map((d) => `<div class="bar-row"><span>${d.star}</span>${icon('star', 'bar-row__star')}<span class="bar"><span class="bar__fill" style="width:${Math.round((d.w / total) * 100)}%"></span></span></div>`).join('');
  }

  function render(root, p) {
    const out = p.availability === 'out-of-stock';
    const wished = Mirelle.Wishlist.has(p.id);
    const maxQty = Math.min(Mirelle.config.maxQtyPerLine, p.stock || 1);
    const d = U.discountPercent(p);
    document.title = `${p.name} | MIRELLE – Skincare & Makeup`;
    const meta = U.qs('meta[name="description"]');
    if (meta) meta.setAttribute('content', `${p.name} by MIRELLE – ${p.short}`);

    U.qs('#crumb-category').textContent = p.category;
    U.qs('#crumb-category').href = `shop.html?collection=${p.category.toLowerCase()}`;
    U.qs('#crumb-name').textContent = p.name;

    root.innerHTML = `
      <div class="pd__gallery">
        <div class="pd__main">
          <img id="pd-main" src="${p.images[0]}" alt="${esc(p.name)} – main view" width="800" height="1000">
          ${d && !out ? `<span class="badge-tag badge-tag--gold pd__badge">−${d}%</span>` : ''}
        </div>
        <div class="pd__thumbs" role="group" aria-label="Product images">
          ${p.images.map((src, i) => `<button type="button" class="thumb${i === 0 ? ' is-active' : ''}" data-thumb="${src}" data-alt="${esc(p.name)} – view ${i + 1}" aria-label="Show view ${i + 1} of ${p.images.length}" aria-pressed="${i === 0}"><img src="${src}" alt="" width="120" height="150" loading="lazy"></button>`).join('')}
        </div>
      </div>

      <div class="pd__info">
        <p class="eyebrow">${esc(p.type)} · ${esc(p.category)}</p>
        <h1 class="pd__title">${esc(p.name)}</h1>
        <a class="pd__rating" href="#reviews" aria-label="Rated ${p.rating.toFixed(1)} from ${p.reviewCount} reviews. Jump to reviews">${U.stars(p.rating)}<span>${p.rating.toFixed(1)} · ${p.reviewCount} reviews</span></a>
        ${Mirelle.UI.priceHtml(p).replace('class="price"', 'class="price price--lg"')}
        <p class="pd__short">${esc(p.short)}</p>
        <p class="pd__size">Size: <strong>${esc(p.size)}</strong></p>
        <p class="availability availability--${p.availability}"><span class="availability__dot" aria-hidden="true"></span>${Mirelle.UI.availabilityText(p)}</p>

        <div class="pd__buy">
          <div class="qty" data-qty-wrap>
            <button type="button" class="qty__btn" data-action="qty-minus" aria-label="Decrease quantity"${out ? ' disabled' : ''}>${icon('minus')}</button>
            <input class="qty__input" id="pd-qty" type="number" value="1" min="1" max="${maxQty}" inputmode="numeric" aria-label="Quantity"${out ? ' disabled' : ''}>
            <button type="button" class="qty__btn" data-action="qty-plus" aria-label="Increase quantity"${out ? ' disabled' : ''}>${icon('plus')}</button>
          </div>
          <button class="btn btn--primary btn--grow" type="button" data-action="add-to-cart" data-id="${p.id}" data-qty-source="#pd-qty"${out ? ' disabled' : ''}>${out ? 'Sold Out' : 'Add to Cart'}</button>
        </div>
        <button class="btn btn--outline btn--block pd__wish${wished ? ' is-active' : ''}" type="button" data-action="toggle-wishlist" data-id="${p.id}" data-wish-id="${p.id}" data-name="${esc(p.name)}" data-label="true" aria-pressed="${wished}">${icon('heart')} <span class="btn__label">${wished ? 'In Wishlist' : 'Add to Wishlist'}</span></button>

        <div class="accordion" id="pd-accordion">
          <details open>
            <summary>Description ${icon('chevron-down')}</summary>
            <div class="accordion__body"><p>${esc(p.description)}</p></div>
          </details>
          <details>
            <summary>Key benefits ${icon('chevron-down')}</summary>
            <div class="accordion__body"><ul class="check-list">${p.benefits.map((b) => `<li>${icon('check')}${esc(b)}</li>`).join('')}</ul></div>
          </details>
          <details>
            <summary>Ingredients ${icon('chevron-down')}</summary>
            <div class="accordion__body"><p>${p.ingredients.map(esc).join(', ')}</p></div>
          </details>
          <details>
            <summary>How to use ${icon('chevron-down')}</summary>
            <div class="accordion__body"><p>${esc(p.howToUse)}</p></div>
          </details>
        </div>
        <p class="pd__demo-note">Sample product content for demonstration.</p>
      </div>`;

    bindGallery(root, p);
    const qty = U.qs('#pd-qty');
    qty.addEventListener('change', () => {
      qty.value = U.clamp(parseInt(qty.value, 10) || 1, 1, maxQty);
    });
  }

  function bindGallery(root, p) {
    const main = U.qs('#pd-main', root);
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-thumb]');
      if (!b) return;
      main.src = b.dataset.thumb;
      main.alt = b.dataset.alt;
      U.qsa('.pd__thumbs .thumb', root).forEach((t) => { t.classList.toggle('is-active', t === b); t.setAttribute('aria-pressed', t === b); });
    });
  }

  async function renderReviews(p) {
    const reviews = await Mirelle.API.getReviews(p.id);
    const wrap = U.qs('#reviews-body');
    wrap.innerHTML = `
      <div class="reviews__summary">
        <p class="reviews__score">${p.rating.toFixed(1)}</p>
        ${U.stars(p.rating)}
        <p class="reviews__total">${p.reviewCount} reviews</p>
        <div class="bars" aria-hidden="true">${ratingBars(reviews, p)}</div>
      </div>
      <div class="reviews__list">
        <p class="demo-banner">${icon('info')} The reviews below are sample content for demonstration, not feedback from real customers.</p>
        ${reviews.map((r) => `
          <article class="review">
            <div class="review__top">${U.stars(r.rating)}<span class="demo-tag">Demo review</span></div>
            <h3 class="review__title">${esc(r.title)}</h3>
            <p>${esc(r.text)}</p>
            <p class="review__meta"><strong>${esc(r.name)}</strong> · ${U.formatDate(r.date)}</p>
          </article>`).join('')}
      </div>`;
  }

  async function renderRelated(p) {
    const grid = U.qs('#related-grid');
    grid.innerHTML = Mirelle.UI.skeletonCards(4);
    const items = await Mirelle.API.getRelatedProducts(p.id, 4);
    Mirelle.UI.renderProducts(grid, items);
  }

  async function init() {
    const root = U.qs('#pd-root');
    const id = U.getParam('id');
    const p = id ? await Mirelle.API.getProductById(id) : null;
    if (!p) { U.qs('#pd-extra').hidden = true; U.qs('.breadcrumb').hidden = true; return notFound(root); }
    Mirelle.UI.remember(p);
    render(root, p);
    renderReviews(p);
    renderRelated(p);
  }

  return { init };
})();
