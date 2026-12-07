/**
 * MIRELLE – Sample product data (DEMO CONTENT)
 *
 * This file is the single source of truth for the demo catalogue.
 * The UI never reads it directly: it is accessed through js/api.js,
 * so replacing this file with real API calls does not touch the UI.
 *
 * Product shape
 * {
 *   id, slug, name, category ('Skincare' | 'Makeup'), type, collections[],
 *   price, oldPrice|null, size, images[3], short, description,
 *   benefits[], ingredients[], howToUse, rating, reviewCount,
 *   availability ('in-stock' | 'low-stock' | 'out-of-stock'), stock,
 *   featured, isNew, createdAt (ISO date)
 * }
 *
 * Images are locally generated illustrations (assets/images/products/).
 * Swap the paths for real product photography when it is available.
 *
 * Ingredient lists and descriptions are SAMPLE copy. They must be replaced
 * with the approved INCI lists and compliant claims before launch.
 */
window.Mirelle = window.Mirelle || {};

(function () {
  const img = (slug) => [1, 2].map((n) => `assets/images/products/${slug}-${n}.svg`);
  const SAMPLE_NOTE = 'Sample ingredient list – replace with the approved INCI list.';

  Mirelle.PRODUCTS = [
    /* ------------------------------ SKINCARE ------------------------------ */
    {
      id: 1, slug: 'gentle-facial-cleanser', name: 'Gentle Facial Cleanser', category: 'Skincare', type: 'Cleanser',
      collections: ['skincare', 'face-care'], price: 420, oldPrice: null, size: '150 ml',
      images: img('gentle-facial-cleanser'),
      short: 'A soft-foaming daily cleanser that leaves skin feeling clean and comfortable.',
      description: 'A soft-foaming cleanser designed for morning and evening rituals. It lifts away the day without leaving skin feeling tight, and its fresh, lightly scented texture makes cleansing a calm moment in your routine.',
      benefits: ['Soft, creamy lather', 'Leaves skin feeling clean and comfortable', 'Suitable for daily use', 'Light, fresh scent'],
      ingredients: ['Water', 'Glycerin', 'Coco-Glucoside', 'Panthenol', 'Aloe Barbadensis Leaf Juice', 'Sodium Hyaluronate', SAMPLE_NOTE],
      howToUse: 'Massage a small amount onto damp skin using gentle circular motions. Rinse thoroughly with lukewarm water and pat dry. Use morning and evening.',
      rating: 4.7, reviewCount: 186, availability: 'in-stock', stock: 48, featured: true, isNew: false, createdAt: '2026-03-02'
    },
    {
      id: 2, slug: 'hydrating-face-moisturizer', name: 'Hydrating Face Moisturizer', category: 'Skincare', type: 'Moisturizer',
      collections: ['skincare', 'face-care'], price: 650, oldPrice: null, size: '50 ml',
      images: img('hydrating-face-moisturizer'),
      short: 'A cushiony everyday cream that keeps skin feeling soft and hydrated.',
      description: 'A lightweight yet cushiony cream for everyday comfort. It melts into skin, leaving a soft, natural finish that sits comfortably under makeup and sunscreen.',
      benefits: ['Lightweight, cushiony texture', 'Comfortable all-day feel', 'Sits well under makeup', 'Non-greasy finish'],
      ingredients: ['Water', 'Glycerin', 'Squalane', 'Shea Butter', 'Ceramide NP', 'Tocopherol', SAMPLE_NOTE],
      howToUse: 'After cleansing and serum, warm a pea-sized amount between your fingertips and press gently into face and neck. Use morning and evening.',
      rating: 4.8, reviewCount: 241, availability: 'in-stock', stock: 36, featured: true, isNew: false, createdAt: '2026-02-14'
    },
    {
      id: 3, slug: 'vitamin-c-brightening-serum', name: 'Vitamin C Brightening Serum', category: 'Skincare', type: 'Serum',
      collections: ['skincare', 'face-care'], price: 890, oldPrice: 1100, size: '30 ml',
      images: img('vitamin-c-brightening-serum'),
      short: 'A fresh, lightweight serum to support a brighter-looking, more radiant complexion.',
      description: 'A silky daily serum formulated with vitamin C to help skin look brighter and more even over time. Its lightweight texture absorbs quickly and layers easily with your moisturizer and sunscreen.',
      benefits: ['Helps skin look brighter and more radiant', 'Lightweight, fast-absorbing texture', 'Layers easily with other products', 'Ideal for morning routines'],
      ingredients: ['Water', 'Ascorbyl Glucoside', 'Glycerin', 'Propanediol', 'Ferulic Acid', 'Sodium Hyaluronate', SAMPLE_NOTE],
      howToUse: 'Apply 3–4 drops to clean, dry skin in the morning. Follow with moisturizer and a broad-spectrum sunscreen.',
      rating: 4.8, reviewCount: 312, availability: 'in-stock', stock: 22, featured: true, isNew: false, createdAt: '2026-01-20'
    },
    {
      id: 4, slug: 'hyaluronic-acid-serum', name: 'Hyaluronic Acid Serum', category: 'Skincare', type: 'Serum',
      collections: ['skincare', 'face-care'], price: 780, oldPrice: null, size: '30 ml',
      images: img('hyaluronic-acid-serum'),
      short: 'A weightless hydration serum for a plump, dewy-looking finish.',
      description: 'A weightless, water-light serum that layers multiple forms of hyaluronic acid for a soft, dewy-looking finish. A quiet essential for any hydration-focused routine.',
      benefits: ['Weightless, water-light feel', 'Dewy, plump-looking finish', 'Pairs with any moisturizer', 'Suitable for morning and evening'],
      ingredients: ['Water', 'Sodium Hyaluronate', 'Glycerin', 'Panthenol', 'Betaine', 'Allantoin', SAMPLE_NOTE],
      howToUse: 'Apply a few drops to slightly damp skin, then press in gently. Follow with moisturizer.',
      rating: 4.6, reviewCount: 158, availability: 'in-stock', stock: 31, featured: true, isNew: false, createdAt: '2026-02-03'
    },
    {
      id: 5, slug: 'daily-sunscreen-spf-50', name: 'Daily Sunscreen SPF 50', category: 'Skincare', type: 'Sunscreen',
      collections: ['skincare', 'face-care', 'sun-protection'], price: 560, oldPrice: null, size: '50 ml',
      images: img('daily-sunscreen-spf-50'),
      short: 'A light, comfortable daily sunscreen with a soft, invisible-feeling finish.',
      description: 'A light daily sunscreen with SPF 50 designed to feel comfortable on skin and sit neatly under makeup. Reapply as directed when spending time outdoors.',
      benefits: ['SPF 50 daily protection', 'Light, comfortable texture', 'Layers well under makeup', 'Soft, natural finish'],
      ingredients: ['Water', 'Homosalate', 'Butyl Methoxydibenzoylmethane', 'Glycerin', 'Niacinamide', 'Tocopherol', SAMPLE_NOTE],
      howToUse: 'Apply generously as the final step of your morning routine, 15 minutes before sun exposure. Reapply every two hours when outdoors.',
      rating: 4.7, reviewCount: 274, availability: 'in-stock', stock: 60, featured: true, isNew: false, createdAt: '2026-03-18'
    },
    {
      id: 6, slug: 'niacinamide-serum', name: 'Niacinamide Serum', category: 'Skincare', type: 'Serum',
      collections: ['skincare', 'face-care'], price: 690, oldPrice: 820, size: '30 ml',
      images: img('niacinamide-serum'),
      short: 'A balancing serum that helps skin look smoother and more refined.',
      description: 'A clear, lightweight serum with niacinamide to help skin look smoother and more refined. Easy to layer, and a good everyday companion to your moisturizer.',
      benefits: ['Helps skin look smoother', 'Lightweight, clear texture', 'Easy to layer', 'Everyday companion'],
      ingredients: ['Water', 'Niacinamide', 'Zinc PCA', 'Glycerin', 'Panthenol', 'Propanediol', SAMPLE_NOTE],
      howToUse: 'Apply 3–4 drops to clean skin morning or evening, before moisturizer. Introduce gradually into your routine.',
      rating: 4.5, reviewCount: 129, availability: 'low-stock', stock: 6, featured: false, isNew: false, createdAt: '2026-02-26'
    },
    {
      id: 7, slug: 'nourishing-night-cream', name: 'Nourishing Night Cream', category: 'Skincare', type: 'Moisturizer',
      collections: ['skincare', 'face-care'], price: 950, oldPrice: null, size: '50 ml',
      images: img('nourishing-night-cream'),
      short: 'A rich evening cream for a cocooning, comforting end to your day.',
      description: 'A rich, velvety cream made for the evening ritual. Its comforting texture melts in slowly, leaving skin feeling soft and cared for by morning.',
      benefits: ['Rich, velvety texture', 'Comforting evening ritual', 'Skin feels soft by morning', 'Subtle, calming scent'],
      ingredients: ['Water', 'Shea Butter', 'Squalane', 'Glycerin', 'Ceramide NP', 'Bisabolol', SAMPLE_NOTE],
      howToUse: 'In the evening, after cleansing and serum, massage onto face and neck. Avoid the immediate eye area.',
      rating: 4.9, reviewCount: 203, availability: 'in-stock', stock: 18, featured: true, isNew: true, createdAt: '2026-10-05'
    },
    {
      id: 8, slug: 'exfoliating-face-scrub', name: 'Exfoliating Face Scrub', category: 'Skincare', type: 'Exfoliator',
      collections: ['skincare', 'face-care'], price: 380, oldPrice: null, size: '75 ml',
      images: img('exfoliating-face-scrub'),
      short: 'A fine-grain scrub that leaves skin feeling smooth and refreshed.',
      description: 'A fine-grain scrub that gently buffs the skin’s surface, leaving it feeling smooth and refreshed. Intended for use once or twice a week.',
      benefits: ['Fine, gentle grains', 'Leaves skin feeling smooth', 'Refreshing weekly treat', 'Rinses clean'],
      ingredients: ['Water', 'Glycerin', 'Jojoba Esters', 'Sucrose', 'Kaolin', 'Panthenol', SAMPLE_NOTE],
      howToUse: 'Massage onto damp skin 1–2 times a week, avoiding the eye area. Rinse well. Follow with moisturizer.',
      rating: 4.4, reviewCount: 97, availability: 'in-stock', stock: 40, featured: false, isNew: false, createdAt: '2026-01-11'
    },
    {
      id: 9, slug: 'rose-water-toner', name: 'Rose Water Toner', category: 'Skincare', type: 'Toner',
      collections: ['skincare', 'face-care'], price: 340, oldPrice: null, size: '120 ml',
      images: img('rose-water-toner'),
      short: 'A refreshing rose-scented toner mist for a calm, dewy finish.',
      description: 'A refreshing toner with a delicate rose scent. Use it after cleansing to refresh skin or throughout the day for a soft, dewy lift.',
      benefits: ['Delicate rose scent', 'Refreshing, lightweight mist', 'Soft, dewy finish', 'Use any time of day'],
      ingredients: ['Rosa Damascena Flower Water', 'Glycerin', 'Panthenol', 'Aloe Barbadensis Leaf Juice', SAMPLE_NOTE],
      howToUse: 'After cleansing, mist over face with eyes closed, or sweep on with a cotton pad. Follow with serum and moisturizer.',
      rating: 4.6, reviewCount: 142, availability: 'in-stock', stock: 52, featured: false, isNew: true, createdAt: '2026-10-22'
    },
    {
      id: 10, slug: 'eye-repair-cream', name: 'Eye Repair Cream', category: 'Skincare', type: 'Eye Care',
      collections: ['skincare', 'face-care'], price: 720, oldPrice: null, size: '15 ml',
      images: img('eye-repair-cream'),
      short: 'A soft, cushioning eye cream for a refreshed, well-rested look.',
      description: 'A soft, cushioning cream made for the delicate eye area. It glides on easily and helps eyes look refreshed and well-rested.',
      benefits: ['Soft, cushioning texture', 'Glides on easily', 'Helps eyes look refreshed', 'Suitable for day and night'],
      ingredients: ['Water', 'Caffeine', 'Glycerin', 'Squalane', 'Peptide Blend', 'Tocopherol', SAMPLE_NOTE],
      howToUse: 'Tap a small amount around the orbital bone with your ring finger, morning and evening.',
      rating: 4.5, reviewCount: 88, availability: 'in-stock', stock: 27, featured: false, isNew: true, createdAt: '2026-11-04'
    },

    /* ------------------------------ MAKEUP ------------------------------ */
    {
      id: 11, slug: 'matte-liquid-foundation', name: 'Matte Liquid Foundation', category: 'Makeup', type: 'Foundation',
      collections: ['makeup'], price: 780, oldPrice: null, size: '30 ml',
      images: img('matte-liquid-foundation'),
      short: 'A buildable, soft-matte foundation with a natural, skin-like finish.',
      description: 'A buildable liquid foundation with a soft-matte, skin-like finish. Medium coverage that can be layered for more intensity, and comfortable through the day.',
      benefits: ['Buildable medium coverage', 'Soft-matte, natural finish', 'Blends smoothly', 'Comfortable wear'],
      ingredients: ['Water', 'Cyclopentasiloxane', 'Glycerin', 'Titanium Dioxide', 'Silica', 'Iron Oxides', SAMPLE_NOTE],
      howToUse: 'Apply 1–2 pumps to the centre of the face and blend outward with a brush, sponge or fingertips.',
      rating: 4.6, reviewCount: 167, availability: 'in-stock', stock: 29, featured: true, isNew: false, createdAt: '2026-03-30'
    },
    {
      id: 12, slug: 'hydrating-lipstick', name: 'Hydrating Lipstick', category: 'Makeup', type: 'Lipstick',
      collections: ['makeup', 'lip-products'], price: 450, oldPrice: null, size: '3.5 g',
      images: img('hydrating-lipstick'),
      short: 'A comfortable, creamy lipstick in a rich, rosewood shade.',
      description: 'A creamy lipstick with a comfortable, satin finish and rich colour payoff. The rosewood shade flatters a wide range of skin tones.',
      benefits: ['Creamy, comfortable feel', 'Rich colour payoff', 'Satin finish', 'Flattering rosewood shade'],
      ingredients: ['Ricinus Communis Seed Oil', 'Candelilla Wax', 'Shea Butter', 'Tocopherol', 'Iron Oxides', 'Mica', SAMPLE_NOTE],
      howToUse: 'Apply directly from the bullet, starting at the centre of the lips and working outward. Layer for more intensity.',
      rating: 4.8, reviewCount: 259, availability: 'in-stock', stock: 44, featured: true, isNew: false, createdAt: '2026-02-09'
    },
    {
      id: 13, slug: 'volumizing-mascara', name: 'Volumizing Mascara', category: 'Makeup', type: 'Mascara',
      collections: ['makeup'], price: 430, oldPrice: 520, size: '9 ml',
      images: img('volumizing-mascara'),
      short: 'A lash-defining mascara for a full, voluminous look.',
      description: 'A lash-defining mascara with a flexible brush that coats from root to tip. Build for a soft everyday look or a fuller, more dramatic effect.',
      benefits: ['Full, voluminous look', 'Flexible brush', 'Defines and separates', 'Buildable intensity'],
      ingredients: ['Water', 'Beeswax', 'Carnauba Wax', 'Black Iron Oxide', 'Panthenol', 'Tocopherol', SAMPLE_NOTE],
      howToUse: 'Starting at the base of the upper lashes, wiggle the brush upward to the tips. Apply a second coat for more volume.',
      rating: 4.5, reviewCount: 211, availability: 'in-stock', stock: 55, featured: true, isNew: false, createdAt: '2026-01-29'
    },
    {
      id: 14, slug: 'soft-blush', name: 'Soft Blush', category: 'Makeup', type: 'Blush',
      collections: ['makeup'], price: 390, oldPrice: null, size: '5 g',
      images: img('soft-blush'),
      short: 'A silky powder blush for a soft, natural flush of colour.',
      description: 'A silky, finely milled powder blush that melts into skin for a soft, natural flush. The dusty rose shade builds gradually for easy, believable colour.',
      benefits: ['Finely milled, silky powder', 'Natural, buildable flush', 'Blends easily', 'Dusty rose shade'],
      ingredients: ['Talc', 'Mica', 'Zinc Stearate', 'Dimethicone', 'Iron Oxides', 'Tocopherol', SAMPLE_NOTE],
      howToUse: 'Sweep onto the apples of the cheeks with a soft brush and blend upward toward the temples.',
      rating: 4.7, reviewCount: 134, availability: 'in-stock', stock: 33, featured: false, isNew: true, createdAt: '2026-09-18'
    },
    {
      id: 15, slug: 'liquid-concealer', name: 'Liquid Concealer', category: 'Makeup', type: 'Concealer',
      collections: ['makeup'], price: 420, oldPrice: null, size: '8 ml',
      images: img('liquid-concealer'),
      short: 'A creamy, blendable concealer with natural-looking coverage.',
      description: 'A creamy, blendable concealer with a doe-foot applicator. Provides natural-looking coverage under the eyes and around the face without feeling heavy.',
      benefits: ['Natural-looking coverage', 'Creamy, blendable', 'Precise doe-foot applicator', 'Comfortable, lightweight feel'],
      ingredients: ['Water', 'Cyclopentasiloxane', 'Glycerin', 'Titanium Dioxide', 'Iron Oxides', 'Tocopherol', SAMPLE_NOTE],
      howToUse: 'Dot onto areas to be concealed and blend gently with a sponge, brush or fingertip.',
      rating: 4.4, reviewCount: 109, availability: 'low-stock', stock: 5, featured: false, isNew: false, createdAt: '2026-03-12'
    },
    {
      id: 16, slug: 'nude-eyeshadow-palette', name: 'Nude Eyeshadow Palette', category: 'Makeup', type: 'Eyeshadow',
      collections: ['makeup'], price: 980, oldPrice: 1250, size: '12 shades',
      images: img('nude-eyeshadow-palette'),
      short: 'Twelve wearable neutral shades in matte and shimmer finishes.',
      description: 'Twelve wearable neutrals in a refined case, from soft ivory to deep espresso. A mix of matte and satin finishes covers everything from daytime wash to evening definition.',
      benefits: ['12 wearable neutral shades', 'Matte and satin finishes', 'Blendable, easy to build', 'Compact, travel-friendly case'],
      ingredients: ['Talc', 'Mica', 'Magnesium Stearate', 'Dimethicone', 'Iron Oxides', 'Ultramarines', SAMPLE_NOTE],
      howToUse: 'Apply lighter shades across the lid and deeper tones in the crease and outer corner. Blend with a soft brush.',
      rating: 4.9, reviewCount: 287, availability: 'in-stock', stock: 20, featured: true, isNew: false, createdAt: '2026-02-21'
    },
    {
      id: 17, slug: 'lip-gloss', name: 'Lip Gloss', category: 'Makeup', type: 'Lip Gloss',
      collections: ['makeup', 'lip-products'], price: 320, oldPrice: null, size: '6 ml',
      images: img('lip-gloss'),
      short: 'A non-sticky gloss with a soft, glassy shine.',
      description: 'A comfortable, non-sticky gloss with a soft, glassy shine. Wear it alone for a hint of colour or layer over lipstick for extra dimension.',
      benefits: ['Soft, glassy shine', 'Non-sticky feel', 'Sheer rosy tint', 'Wear alone or over lipstick'],
      ingredients: ['Polybutene', 'Hydrogenated Polyisobutene', 'Jojoba Esters', 'Tocopherol', 'Mica', SAMPLE_NOTE],
      howToUse: 'Apply from the wand to the centre of the lips. Reapply as desired.',
      rating: 4.6, reviewCount: 171, availability: 'in-stock', stock: 47, featured: false, isNew: true, createdAt: '2026-10-14'
    },
    {
      id: 18, slug: 'setting-powder', name: 'Setting Powder', category: 'Makeup', type: 'Powder',
      collections: ['makeup'], price: 520, oldPrice: null, size: '10 g',
      images: img('setting-powder'),
      short: 'A finely milled powder that sets makeup for a soft-focus finish.',
      description: 'A finely milled pressed powder that sets makeup and softens shine with a soft-focus finish. Weightless, translucent and easy to carry for touch-ups.',
      benefits: ['Soft-focus, translucent finish', 'Finely milled and weightless', 'Helps set makeup', 'Handy for touch-ups'],
      ingredients: ['Talc', 'Silica', 'Mica', 'Boron Nitride', 'Dimethicone', 'Iron Oxides', SAMPLE_NOTE],
      howToUse: 'Press or sweep lightly over foundation and concealer with a powder brush or puff.',
      rating: 4.5, reviewCount: 118, availability: 'in-stock', stock: 38, featured: false, isNew: false, createdAt: '2026-01-25'
    },
    {
      id: 19, slug: 'eyeliner', name: 'Eyeliner', category: 'Makeup', type: 'Eyeliner',
      collections: ['makeup'], price: 280, oldPrice: null, size: '0.6 ml',
      images: img('eyeliner'),
      short: 'A fine-tip liquid liner for precise lines in a deep black.',
      description: 'A fine-tip liquid liner for precise lines, from a delicate lash definition to a bold wing. Deep black pigment with a comfortable, flexible feel.',
      benefits: ['Fine, precise tip', 'Deep black pigment', 'Flexible, comfortable feel', 'From subtle to bold'],
      ingredients: ['Water', 'Acrylates Copolymer', 'Black Iron Oxide', 'Glycerin', 'Panthenol', SAMPLE_NOTE],
      howToUse: 'Draw along the upper lash line from inner to outer corner. Build thickness for a bolder look.',
      rating: 4.3, reviewCount: 76, availability: 'out-of-stock', stock: 0, featured: false, isNew: false, createdAt: '2026-02-17'
    },
    {
      id: 20, slug: 'makeup-setting-spray', name: 'Makeup Setting Spray', category: 'Makeup', type: 'Setting Spray',
      collections: ['makeup'], price: 480, oldPrice: null, size: '100 ml',
      images: img('makeup-setting-spray'),
      short: 'A fine, weightless mist that helps makeup stay put.',
      description: 'A fine, weightless mist that helps makeup look fresh and stay in place through the day. Leaves a natural, skin-like finish.',
      benefits: ['Fine, even mist', 'Helps makeup stay in place', 'Natural, skin-like finish', 'Weightless feel'],
      ingredients: ['Water', 'Alcohol Denat.', 'Glycerin', 'PVP', 'Panthenol', 'Aloe Barbadensis Leaf Juice', SAMPLE_NOTE],
      howToUse: 'Close eyes and mist 20–30 cm from the face once makeup is complete. Allow to dry naturally.',
      rating: 4.6, reviewCount: 145, availability: 'in-stock', stock: 41, featured: false, isNew: true, createdAt: '2026-11-18'
    }
  ];

  /**
   * Collections shown in "Shop by Category" and in the shop filters.
   * `key` matches the values in each product's `collections` array.
   */
  Mirelle.COLLECTIONS = [
    { key: 'skincare', label: 'Skincare', image: 'assets/images/scenes/cat-skincare.svg', blurb: 'Daily rituals for skin' },
    { key: 'makeup', label: 'Makeup', image: 'assets/images/scenes/cat-makeup.svg', blurb: 'Colour, considered' },
    { key: 'face-care', label: 'Face Care', image: 'assets/images/scenes/cat-facecare.svg', blurb: 'Serums, creams & more' },
    { key: 'sun-protection', label: 'Sun Protection', image: 'assets/images/scenes/cat-sun.svg', blurb: 'Light, everyday SPF' },
    { key: 'lip-products', label: 'Lip Products', image: 'assets/images/scenes/cat-lips.svg', blurb: 'Lipsticks & glosses' }
  ];

  /* Clearly labelled DEMO reviews. Not real customers, not verified purchases. */
  Mirelle.DEMO_REVIEWS = [
    { name: 'Nour A.', rating: 5, title: 'A calm little ritual', text: 'The texture is lovely and it sits beautifully under makeup. The packaging feels so elegant on my shelf.', date: '2026-09-12' },
    { name: 'Salma K.', rating: 5, title: 'Exactly what I wanted', text: 'Soft, comfortable and easy to use every day. I like that nothing about it feels heavy.', date: '2026-08-27' },
    { name: 'Mariam H.', rating: 4, title: 'Very pretty and easy to wear', text: 'Lovely finish and a light scent. I would love a few more sizes, but I am happy with it.', date: '2026-08-03' },
    { name: 'Dina M.', rating: 5, title: 'My new favourite', text: 'I reach for this first every morning. It feels polished and thoughtful from the first use.', date: '2026-07-19' },
    { name: 'Yasmin R.', rating: 4, title: 'Nice everyday essential', text: 'Comfortable on my skin and simple to fit into my routine. Good value for the quality.', date: '2026-06-30' },
    { name: 'Farah S.', rating: 5, title: 'Beautiful finish', text: 'The finish looks soft and natural. I have already gifted one to a friend.', date: '2026-06-11' },
    { name: 'Heba T.', rating: 4, title: 'Gentle and pleasant', text: 'Pleasant to apply and feels light. I will be restocking when I run out.', date: '2026-05-24' },
    { name: 'Rana E.', rating: 5, title: 'Worth it', text: 'The whole experience feels premium, from the packaging to how it applies.', date: '2026-05-02' }
  ];
})();
