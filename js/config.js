/**
 * MIRELLE – Site configuration
 * Everything a client or developer is likely to change lives here:
 * announcement text, contact details, social links and promo codes.
 */
window.Mirelle = window.Mirelle || {};

Mirelle.config = {
  brand: 'MIRELLE',
  currency: 'EGP',
  locale: 'en-EG',

  /* Top announcement bar. Set enabled:false to hide it. */
  announcement: {
    enabled: true,
    message: 'Discover Your Beauty Ritual – Explore Our Collection.',
    linkText: 'Shop now',
    linkHref: 'shop.html'
  },

  /* SAMPLE DETAILS – replace with the real information when supplied. */
  contact: {
    email: 'hello@mirelle.example',
    phone: '+20 000 000 0000',
    whatsappNumber: '200000000000', // international format, digits only
    address: 'Sample Address, Cairo, Egypt',
    hours: 'Sun – Thu, 10:00 – 18:00 (sample)'
  },

  /* Placeholder social URLs – replace with the real brand profiles. */
  social: {
    instagram: 'https://www.instagram.com/',
    facebook: 'https://www.facebook.com/'
  },

  /* Demo promo codes. In production these are validated by the backend. */
  promoCodes: {
    MIRELLE10: { type: 'percent', value: 10, label: '10% off your order' }
  },

  /* Shop page */
  pageSize: 8,

  /* Simulated network latency (ms) for the local demo data layer.
     Set to 0 to disable. Remove entirely once a real API is connected. */
  simulatedLatency: 220,

  /* Maximum units of one product per cart line. */
  maxQtyPerLine: 10
};
