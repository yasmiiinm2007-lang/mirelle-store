/**
 * MIRELLE – Home page controller
 * Renders categories, best sellers, new arrivals and demo reviews from the API layer.
 */
window.Mirelle = window.Mirelle || {};
Mirelle.Pages = Mirelle.Pages || {};

Mirelle.Pages.home = (function () {
  const U = Mirelle.Utils;

  function renderCategories() {
    const grid = U.qs('#category-grid');
    grid.innerHTML = Mirelle.COLLECTIONS.map((c, i) => `
      <a class="category-card" href="shop.html?collection=${c.key}" data-reveal style="--d:${i * 70}ms">
        <span class="category-card__media"><img src="${c.image}" alt="${U.escapeHtml(c.label)} collection" width="800" height="1000" loading="lazy" decoding="async"></span>
        <span class="category-card__body">
          <span class="category-card__title">${U.escapeHtml(c.label)}</span>
          <span class="category-card__link">Shop ${U.icon('arrow-right')}</span>
        </span>
      </a>`).join('');
  }

  async function renderProductsInto(sel, loader, count) {
    const grid = U.qs(sel);
    grid.setAttribute('aria-busy', 'true');
    grid.innerHTML = Mirelle.UI.skeletonCards(count);
    const items = await loader();
    Mirelle.UI.renderProducts(grid, items);
    U.qsa('.product-card', grid).forEach((el, i) => { el.setAttribute('data-reveal', ''); el.style.setProperty('--d', `${i * 60}ms`); });
    Mirelle.UI.bindReveal();
  }

  async function renderReviews() {
    const wrap = U.qs('#reviews-grid');
    const reviews = await Mirelle.API.getHomeReviews();
    wrap.innerHTML = reviews.map((r, i) => `
      <figure class="review-card" data-reveal style="--d:${i * 80}ms">
        <div class="review-card__top">${U.stars(r.rating)}<span class="demo-tag">Demo review</span></div>
        <blockquote><p>“${U.escapeHtml(r.text)}”</p></blockquote>
        <figcaption>
          <strong>${U.escapeHtml(r.name)}</strong>
          ${r.productName ? `<a href="product-details.html?id=${r.productId}">${U.escapeHtml(r.productName)}</a>` : ''}
        </figcaption>
      </figure>`).join('');
    Mirelle.UI.bindReveal();
  }

  function init() {
    renderCategories();
    renderProductsInto('#bestsellers-grid', () => Mirelle.API.getFeatured(8).then((l) => l.slice(0, 8)), 8);
    renderProductsInto('#new-grid', () => Mirelle.API.getNewArrivals(4), 4);
    renderReviews();
  }

  return { init };
})();
