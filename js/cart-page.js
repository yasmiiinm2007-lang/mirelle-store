/**
 * MIRELLE – Shopping cart page controller (UI only)
 * Uses Mirelle.Cart for state and Mirelle.API for product data / promo validation.
 */
window.Mirelle = window.Mirelle || {};
Mirelle.Pages = Mirelle.Pages || {};

Mirelle.Pages.cart = (function () {
  const U = Mirelle.Utils;
  const { escapeHtml: esc, icon, formatPrice } = U;
  let promoDef = null;

  async function load() {
    const items = Mirelle.Cart.getItems();
    const products = await Mirelle.API.getProductsByIds(items.map((i) => i.id));
    Mirelle.UI.remember(products);
    // Drop lines whose product no longer exists
    const lines = items.map((i) => ({ product: products.find((p) => p.id === i.id), qty: i.qty })).filter((l) => l.product);
    const saved = Mirelle.Cart.getPromo();
    promoDef = saved ? await Mirelle.API.validatePromo(saved) : null;
    if (saved && !(promoDef && promoDef.valid)) { Mirelle.Cart.setPromo(null); promoDef = null; }
    return lines;
  }

  function lineHtml(l) {
    const p = l.product;
    const limit = Math.min(Mirelle.config.maxQtyPerLine, p.stock || 1);
    return `
      <li class="cart-line" data-id="${p.id}">
        <a class="cart-line__img" href="${U.productUrl(p)}"><img src="${p.images[0]}" alt="${esc(p.name)}" width="120" height="150" loading="lazy"></a>
        <div class="cart-line__info">
          <p class="cart-line__cat">${esc(p.type)} · ${esc(p.size)}</p>
          <h3 class="cart-line__title"><a href="${U.productUrl(p)}">${esc(p.name)}</a></h3>
          <p class="cart-line__unit">${formatPrice(p.price)}${p.oldPrice ? ` <del>${formatPrice(p.oldPrice)}</del>` : ''} <span class="muted">each</span></p>
          <button class="link-btn cart-line__remove" type="button" data-remove="${p.id}">${icon('trash')} Remove</button>
        </div>
        <div class="qty" data-qty-wrap>
          <button type="button" class="qty__btn" data-qty-step="-1" data-id="${p.id}" aria-label="Decrease quantity of ${esc(p.name)}">${icon('minus')}</button>
          <input class="qty__input" type="number" value="${l.qty}" min="1" max="${limit}" inputmode="numeric" data-qty-input="${p.id}" aria-label="Quantity of ${esc(p.name)}">
          <button type="button" class="qty__btn" data-qty-step="1" data-id="${p.id}" aria-label="Increase quantity of ${esc(p.name)}">${icon('plus')}</button>
        </div>
        <p class="cart-line__total" aria-label="Line total">${formatPrice(p.price * l.qty)}</p>
      </li>`;
  }

  function summaryHtml(t) {
    return `
      <h2 class="summary__title">Order Summary</h2>
      <dl class="summary__rows">
        <div><dt>Items</dt><dd>${t.quantity}</dd></div>
        <div><dt>Subtotal</dt><dd>${formatPrice(t.subtotal)}</dd></div>
        ${t.savings ? `<div class="summary__save"><dt>Already saving</dt><dd>${formatPrice(t.savings)}</dd></div>` : ''}
        ${t.discount ? `<div class="summary__discount"><dt>Promo <span class="tag">${esc(promoDef.code)}</span></dt><dd>− ${formatPrice(t.discount)}</dd></div>` : ''}
        <div><dt>Shipping</dt><dd class="muted">Calculated at checkout</dd></div>
      </dl>
      <div class="summary__total"><span>Total</span><strong>${formatPrice(t.total)}</strong></div>

      <form class="promo" id="promo-form" novalidate>
        <label for="promo-input" class="promo__label">Promo code</label>
        <div class="promo__row">
          <input id="promo-input" name="promo" type="text" placeholder="Enter code" autocomplete="off" value="${promoDef && promoDef.valid ? esc(promoDef.code) : ''}"${promoDef && promoDef.valid ? ' readonly' : ''}>
          ${promoDef && promoDef.valid
            ? '<button class="btn btn--outline btn--sm" type="button" id="promo-remove">Remove</button>'
            : '<button class="btn btn--dark btn--sm" type="submit">Apply</button>'}
        </div>
        <p class="promo__msg${promoDef && promoDef.valid ? ' is-success' : ''}" id="promo-msg" role="status" aria-live="polite">${promoDef && promoDef.valid ? esc(promoDef.label) + ' applied.' : 'Try the sample code <strong>MIRELLE10</strong>.'}</p>
      </form>

      <button class="btn btn--primary btn--block" type="button" id="checkout-btn">Proceed to Checkout</button>
      <a class="btn btn--ghost btn--block" href="shop.html">Continue Shopping</a>
      <p class="summary__note">${icon('info')} <span><strong>Demo store:</strong> payment and shipping integration will be added in a future backend phase. No orders are placed.</span></p>`;
  }

  async function render() {
    const root = U.qs('#cart-root');
    const lines = await load();
    if (!lines.length) {
      root.innerHTML = `
        <div class="empty-state container">
          <div class="empty-state__mark">${icon('bag')}</div>
          <h2 class="empty-state__title">Your bag is empty</h2>
          <p>Add a few favourites and they will appear here. Your bag is saved on this device.</p>
          <div class="empty-state__actions">
            <a class="btn btn--primary" href="shop.html">Start Shopping</a>
            <a class="btn btn--outline" href="wishlist.html">View Wishlist</a>
          </div>
        </div>`;
      return;
    }
    const t = Mirelle.Cart.totals(lines, promoDef);
    root.innerHTML = `
      <div class="cart-layout container">
        <section class="cart-list" aria-label="Items in your bag">
          <div class="cart-list__head" aria-hidden="true"><span>Product</span><span>Quantity</span><span>Total</span></div>
          <ul>${lines.map(lineHtml).join('')}</ul>
          <button class="link-btn" type="button" id="clear-cart">Clear bag</button>
        </section>
        <aside class="summary" aria-label="Order summary">${summaryHtml(t)}</aside>
      </div>`;
    U.qs('#cart-heading-count').textContent = `${t.quantity} ${t.quantity === 1 ? 'item' : 'items'}`;
  }

  function bind() {
    const root = U.qs('#cart-root');

    root.addEventListener('click', async (e) => {
      const step = e.target.closest('[data-qty-step]');
      if (step) {
        const id = Number(step.dataset.id);
        const current = Mirelle.Cart.qtyOf(id);
        const p = await Mirelle.UI.getProduct(id);
        const next = current + Number(step.dataset.qtyStep);
        if (next < 1) return;
        Mirelle.Cart.setQty(id, next, p.stock);
        return render();
      }
      const rm = e.target.closest('[data-remove]');
      if (rm) {
        const p = await Mirelle.UI.getProduct(rm.dataset.remove);
        Mirelle.Cart.remove(rm.dataset.remove);
        U.toast(`${p.name} removed from your bag.`, 'info');
        return render();
      }
      if (e.target.closest('#clear-cart')) {
        Mirelle.Cart.clear();
        U.toast('Your bag has been cleared.', 'info');
        return render();
      }
      if (e.target.closest('#promo-remove')) {
        Mirelle.Cart.setPromo(null);
        U.toast('Promo code removed.', 'info');
        return render();
      }
      if (e.target.closest('#checkout-btn')) openCheckoutNotice();
    });

    root.addEventListener('change', async (e) => {
      const inp = e.target.closest('[data-qty-input]');
      if (!inp) return;
      const id = Number(inp.dataset.qtyInput);
      const p = await Mirelle.UI.getProduct(id);
      Mirelle.Cart.setQty(id, parseInt(inp.value, 10) || 1, p.stock);
      render();
    });

    root.addEventListener('submit', async (e) => {
      if (e.target.id !== 'promo-form') return;
      e.preventDefault();
      const code = U.qs('#promo-input').value;
      const res = await Mirelle.API.validatePromo(code);
      if (res.valid) {
        Mirelle.Cart.setPromo(res.code);
        U.toast(`${res.label} applied.`);
        render();
      } else {
        const msg = U.qs('#promo-msg');
        msg.textContent = res.message;
        msg.classList.remove('is-success');
        msg.classList.add('is-error');
        U.qs('#promo-input').setAttribute('aria-invalid', 'true');
        U.qs('#promo-input').focus();
      }
    });
  }

  function openCheckoutNotice() {
    let m = U.qs('#checkout-modal');
    if (!m) {
      m = document.createElement('div');
      m.className = 'modal modal--small';
      m.id = 'checkout-modal';
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      m.setAttribute('aria-labelledby', 'checkout-title');
      m.innerHTML = `
        <div class="modal__backdrop" data-close-checkout></div>
        <div class="modal__panel" tabindex="-1">
          <button class="icon-btn modal__close" type="button" data-close-checkout aria-label="Close">${icon('x')}</button>
          <div class="notice">
            <div class="empty-state__mark">${icon('sparkle')}</div>
            <h2 id="checkout-title" class="notice__title">Checkout is coming soon</h2>
            <p>This is a front-end demo. Secure payment and shipping will be connected in a future backend phase, so no order can be placed yet. Your bag is saved and ready.</p>
            <button class="btn btn--primary" type="button" data-close-checkout>Back to my bag</button>
          </div>
        </div>`;
      document.body.appendChild(m);
      m.addEventListener('click', (e) => { if (e.target.closest('[data-close-checkout]')) close(); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    }
    function close() {
      if (m.hidden) return;
      m.classList.remove('is-open');
      U.lockScroll(false);
      if (m._release) m._release();
      setTimeout(() => { m.hidden = true; }, 250);
      const b = U.qs('#checkout-btn'); if (b) b.focus();
    }
    m.hidden = false;
    requestAnimationFrame(() => m.classList.add('is-open'));
    U.lockScroll(true);
    const panel = m.querySelector('.modal__panel');
    m._release = U.trapFocus(panel);
    panel.focus();
  }

  function init() {
    bind();
    document.addEventListener('mirelle:cart', () => { /* header badge handled in ui.js */ });
    window.addEventListener('storage', (e) => { if (e.key && e.key.includes('cart')) render(); });
    return render();
  }

  return { init };
})();
