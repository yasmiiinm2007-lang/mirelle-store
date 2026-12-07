/**
 * MIRELLE – Wishlist page controller (UI only)
 */
window.Mirelle = window.Mirelle || {};
Mirelle.Pages = Mirelle.Pages || {};

Mirelle.Pages.wishlist = (function () {
  const U = Mirelle.Utils;
  const { escapeHtml: esc, icon, formatPrice } = U;

  function itemHtml(p) {
    const out = p.availability === 'out-of-stock';
    return `
      <article class="wish-card" data-id="${p.id}">
        <a class="wish-card__img" href="${U.productUrl(p)}"><img src="${p.images[0]}" alt="${esc(p.name)}" width="400" height="500" loading="lazy"></a>
        <button class="wish-card__remove icon-btn" type="button" data-remove="${p.id}" aria-label="Remove ${esc(p.name)} from wishlist">${icon('x')}</button>
        <div class="wish-card__body">
          <p class="product-card__cat">${esc(p.type)} · ${esc(p.category)}</p>
          <h3 class="product-card__title"><a href="${U.productUrl(p)}">${esc(p.name)}</a></h3>
          ${Mirelle.UI.priceHtml(p)}
          <p class="availability availability--${p.availability}"><span class="availability__dot" aria-hidden="true"></span>${Mirelle.UI.availabilityText(p)}</p>
          <div class="wish-card__actions">
            <button class="btn btn--primary btn--sm" type="button" data-move="${p.id}"${out ? ' disabled' : ''}>${out ? 'Sold Out' : 'Move to Bag'}</button>
            <a class="btn btn--outline btn--sm" href="${U.productUrl(p)}">View Details</a>
          </div>
        </div>
      </article>`;
  }

  async function render() {
    const root = U.qs('#wishlist-root');
    const ids = Mirelle.Wishlist.ids();
    U.qs('#wishlist-count').textContent = `${ids.length} ${ids.length === 1 ? 'item' : 'items'}`;
    if (!ids.length) {
      root.innerHTML = `
        <div class="empty-state">
          <div class="empty-state__mark">${icon('heart')}</div>
          <h2 class="empty-state__title">Your wishlist is empty</h2>
          <p>Tap the heart on any product to save it here for later.</p>
          <a class="btn btn--primary" href="shop.html">Discover the collection</a>
        </div>`;
      return;
    }
    const products = await Mirelle.API.getProductsByIds(ids);
    Mirelle.UI.remember(products);
    root.innerHTML = `
      <div class="wish-toolbar">
        <p class="muted">Saved on this device.</p>
        <button class="btn btn--dark btn--sm" type="button" id="move-all">Move all available to bag</button>
      </div>
      <div class="wish-grid">${products.map(itemHtml).join('')}</div>`;
  }

  function bind() {
    const root = U.qs('#wishlist-root');
    root.addEventListener('click', async (e) => {
      const rm = e.target.closest('[data-remove]');
      if (rm) {
        const p = await Mirelle.UI.getProduct(rm.dataset.remove);
        Mirelle.Wishlist.remove(rm.dataset.remove);
        U.toast(`${p.name} removed from your wishlist.`, 'info');
        return render();
      }
      const mv = e.target.closest('[data-move]');
      if (mv) {
        const p = await Mirelle.UI.getProduct(mv.dataset.move);
        const res = Mirelle.Cart.add(p, 1);
        if (res.ok) {
          Mirelle.Wishlist.remove(p.id);
          U.toast(`${p.name} moved to your bag.`, 'success', { href: 'cart.html', linkText: 'View bag' });
          render();
        } else U.toast(res.message, 'error');
        return;
      }
      if (e.target.closest('#move-all')) {
        const products = await Mirelle.API.getProductsByIds(Mirelle.Wishlist.ids());
        let moved = 0;
        products.forEach((p) => { if (Mirelle.Cart.add(p, 1).ok) { Mirelle.Wishlist.remove(p.id); moved += 1; } });
        U.toast(moved ? `${moved} ${moved === 1 ? 'item' : 'items'} moved to your bag.` : 'Nothing available to move.', moved ? 'success' : 'info',
          moved ? { href: 'cart.html', linkText: 'View bag' } : {});
        render();
      }
    });
  }

  function init() {
    bind();
    window.addEventListener('storage', (e) => { if (e.key && e.key.includes('wishlist')) render(); });
    return render();
  }

  return { init };
})();
