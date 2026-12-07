# MIRELLE – Skincare & Makeup (front-end store)

A complete, responsive, front-end-only e-commerce website for the MIRELLE brand.
Built with **HTML5, CSS3 and vanilla JavaScript (ES6+)**. No frameworks, no build step, no server.

> **Status:** front-end demo. There is no backend, database, payment, shipping or real authentication.
> All products, prices, ingredients, reviews and contact details are **sample content**.

---

## 1. How to run

No installation is needed. Either:

- **Double-click `index.html`** (works from `file://`, scripts are plain classic scripts), or
- Serve the folder with any static server, e.g.
  `python3 -m http.server 8080` then open <http://localhost:8080>.

Fonts (Cormorant Garamond, Jost) load from Google Fonts. Without internet the site falls back to Georgia / Helvetica.

## 2. Pages

| Page | File | Notes |
|---|---|---|
| Home | `index.html` | Hero, categories, best sellers, promo, new arrivals, story, demo reviews, newsletter |
| Shop | `shop.html` | Search, collection chips, filters (collection, price, type, availability), sorting, Load More, empty state. State is kept in the URL (`?collection=makeup&sort=rating`) |
| Product details | `product-details.html?id=3` | One template for every product, loaded by ID |
| Cart | `cart.html` | Quantities, remove, promo code `MIRELLE10`, totals, empty state |
| Wishlist | `wishlist.html` | Remove, move to bag, view details |
| About | `about.html` | Brand story |
| Contact | `contact.html` | Validated form, sample details, WhatsApp placeholder, FAQ |
| Login / Register | `auth.html` | **Demo-mode** authentication (see §6) |

## 3. Project structure

```
mirelle-store/
├── index.html  shop.html  product-details.html  cart.html
├── wishlist.html  about.html  contact.html  auth.html
├── assets/
│   ├── logo/            official logo (cropped, transparent PNGs) + original
│   ├── images/
│   │   ├── products/    2 illustrations per product (slug-1/2.svg)
│   │   └── scenes/      hero, category, promo, story and about images
│   └── icons/           (reserved – icons are inline SVG from js/utils.js)
├── css/
│   ├── style.css        tokens, base, layout, header/footer, page sections
│   ├── components.css   buttons, cards, forms, modals, toasts, accordion…
│   └── responsive.css   breakpoints (≤1180, ≤960, ≤640)
└── js/
    ├── config.js        announcement text, contact info, social links, promo codes
    ├── products.js      sample catalogue + collections + demo reviews (DATA ONLY)
    ├── storage.js       safe, namespaced localStorage wrapper
    ├── utils.js         formatting, icons, DOM helpers, toasts
    ├── validators.js    validation rules + form wiring
    ├── api.js           ★ service layer – the only file the UI uses for data
    ├── cart.js          cart logic (no UI)
    ├── wishlist.js      wishlist logic (no UI)
    ├── auth.js          DEMO authentication logic (no UI)
    ├── ui.js            header/footer, product card, quick view, search, global actions
    ├── app.js           bootstrap: renders layout, starts the page controller
    └── home.js · shop.js · product-details.js · cart-page.js
        wishlist-page.js · auth-page.js · contact.js      page controllers
```

Script order matters (classic scripts, shared `window.Mirelle` namespace):
`config → products → storage → utils → validators → api → cart → wishlist → auth → ui → app → <page>`.

## 4. Main JavaScript modules

| Module | Responsibility |
|---|---|
| `Mirelle.config` | Everything a client edits: announcement bar, contact details, social URLs, promo codes, page size |
| `Mirelle.PRODUCTS` | Sample data (20 products) |
| `Mirelle.API` | Async data functions: `getProducts`, `getProductById`, `getRelatedProducts`, `getFacets`, `validatePromo`, `subscribeNewsletter`, `sendContactMessage`… |
| `Mirelle.Cart` / `Mirelle.Wishlist` | State in `localStorage` + `mirelle:cart` / `mirelle:wishlist` events |
| `Mirelle.Auth` | Demo sign-in state (see §6) |
| `Mirelle.Validators` | Reusable rules and `attach(form, schema, onValid)` |
| `Mirelle.UI` | Shared rendering and delegated `data-action` handlers (`add-to-cart`, `toggle-wishlist`, `quick-view`…) |
| `Mirelle.Pages.*` | One small controller per page |

## 5. Replacing the demo product data

Edit `js/products.js`. Each product looks like:

```js
{
  id: 3, slug: 'vitamin-c-brightening-serum', name: '…', category: 'Skincare', type: 'Serum',
  collections: ['skincare', 'face-care'],   // keys used by "Shop by Category" and filters
  price: 890, oldPrice: 1100, size: '30 ml',
  images: ['…-1.svg', '…-2.svg'], // first = main image, second = hover image and 2nd gallery view
  short: '…', description: '…', benefits: [], ingredients: [], howToUse: '…',
  rating: 4.8, reviewCount: 312,
  availability: 'in-stock',                  // 'in-stock' | 'low-stock' | 'out-of-stock'
  stock: 22, featured: true, isNew: false, createdAt: '2026-01-20'
}
```

- **Images:** the shipped images are locally generated packaging illustrations (so the site always loads offline). Replace them with real photography at a 4:5 ratio (e.g. 1200×1500) and update the `images` paths.
- **Ingredients / claims:** the ingredient lists are placeholders. Replace with approved INCI lists and compliant copy before launch.
- To change the announcement, contact details, social links or promo codes, edit `js/config.js`.

## 6. Connecting a backend later

The UI never reads `products.js` directly; everything goes through **`js/api.js`**, which returns Promises exactly like an HTTP client. Replace each function body with `fetch()` and keep the same return shape:

```js
// before (demo)
function getProductById(id) { return resolve(clone(all().find(p => String(p.id) === String(id)) || null)); }

// after (real API)
async function getProductById(id) {
  const res = await fetch(`/api/products/${encodeURIComponent(id)}`);
  return res.ok ? res.json() : null;
}
```

Each function in `api.js` documents the endpoint it is meant to map to (e.g. `GET /api/products?...`, `POST /api/cart/promo`, `POST /api/newsletter`, `POST /api/contact`).

Other integration points:

- **Cart & wishlist** (`cart.js`, `wishlist.js`): swap the private `read()` / `write()` for API calls; keep the public methods and the change events.
- **Authentication** (`auth.js`): implement `login`, `register`, `logout`, `getSession` against real endpoints. The current version is a *simulation*: nothing is created on a server, **passwords are never stored or checked**, and a "session" is only a label in `localStorage`. Never store passwords in the browser.
- **Checkout:** the “Proceed to Checkout” button opens a notice explaining that payment and shipping will be added in a backend phase.
- Remove `simulatedLatency` from `config.js` when a real API is connected.

## 7. Features checklist

Search · filters (collection, price, type, availability) · 5 sort options · Load More · URL-synced shop state · Quick View modal · cart with quantity limits, promo code and persistence · wishlist with persistence · related products · demo reviews (clearly labelled) · validated newsletter, contact, login and register forms · show/hide password · toasts · skeleton loading states · keyboard-accessible menu, drawers and dialogs (focus trap, Esc to close) · skip link · `prefers-reduced-motion` support · responsive layouts with a mobile drawer, filter drawer, bottom-sheet quick view and stacked cart lines.

## 8. Demo promo code

`MIRELLE10` → 10% off the subtotal (edit in `js/config.js`).

## 9. Browser support

Current versions of Chrome, Edge, Firefox and Safari.
