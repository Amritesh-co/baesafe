/**
 * Baesafe catalogue — normalised for the storefront.
 *
 * Source of truth is brand/catalogue.json, which carries no SKUs, ids,
 * slugs, currency or image references. This file adds them.
 *
 * Locked decisions this file encodes:
 *  - Bubblebae is 0.05mm / 50 microns (not 60).
 *  - Dark Desire has NO recorded thickness — the 0.05mm claim must not
 *    render on it. See `claims` per product, never a sitewide list.
 *  - The bundle is the "Honeymoon Kit" and contains 9 condoms (3+3+3).
 *  - The 3+3 combo sells at Rs 210 against an MRP of Rs 234.
 *  - Two Bubblebae creatives claiming 60 microns are quarantined and are
 *    deliberately absent from public/images.
 */

export const IMG = '/images';

/* ------------------------------------------------------------------ */
/* Claims — scoped, never global                                       */
/* ------------------------------------------------------------------ */

export const BRAND_CLAIMS = [
  { id: 'candy-box', label: "India's 1st Candy Box Condoms", note: 'superlative — hold substantiation' },
  { id: 'easy-peel', label: 'Easy Peel packaging — no hassle, no damage' },
  { id: 'disposal-bag', label: 'Hygienic disposable bag in every pack' },
  { id: 'no-vulgar', label: 'No vulgar designs — clean, classy, 100% discreet' },
  { id: 'quality-5x', label: '5X Stringent Quality Check' },
  { id: 'confidence', label: 'Confidence is for Everyone' },
];

/** Only lines with a recorded thickness may carry this. */
export const ULTRA_THIN_CLAIM = '0.05mm ultra-thin';

export const QUALITY_TESTS = [
  'Air burst test',
  'Water leak test',
  'Electrical conductivity test',
  'Lubricant test',
  'Elongation test',
];

/* ------------------------------------------------------------------ */
/* Product lines                                                       */
/* ------------------------------------------------------------------ */

export const products = [
  {
    id: 'ultrathin-extratime',
    handle: 'ultrathin-extratime',
    line: 'ultrathin',
    name: 'Ultrathin – Extratime',
    shortName: 'Extratime',
    subtitle: 'Ultra-Thin Delay Condoms',
    tagline: null,
    hero: 'Skin Feel',
    support: null,
    accentWord: 'powder blue',
    pillars: [
      'Ultra-Thin 0.05mm — for a natural skin-to-skin feel',
      'Delay Effect — helps extend pleasure and improve control',
      'Premium Comfort — superior latex with smooth lubrication',
    ],
    features: [
      '0.05mm ultra-thin',
      '4.5% benzocaine delay',
      'Premium latex, smooth lubrication',
      'Easy peel',
      'Disposable bag included',
    ],
    specs: {
      thickness_mm: 0.05,
      length_min_mm: 180,
      lateralWidth_mm: '52 ± 2',
      material: 'Natural rubber latex',
      lubricant: 'Silicone-based',
      active: '4.5% benzocaine',
    },
    claims: ['candy-box', 'easy-peel', 'disposal-bag', 'no-vulgar', 'quality-5x'],
    ultraThin: true,
    /** Regulatory: benzocaine is an active. This must render on the PDP. */
    safetyNote:
      'Contains 4.5% benzocaine, a topical anaesthetic that helps delay climax. Do not use if you or your partner has a known benzocaine or local-anaesthetic allergy. Discontinue use if irritation occurs.',
    images: {
      hero: `${IMG}/ultra-thin-3pack-box-foil-white.webp`,
      gallery: [
        `${IMG}/ultra-thin-3pack-box-foil-white.webp`,
        `${IMG}/ultra-thin-10pack-box-foil-white.webp`,
        `${IMG}/ultra-thin-pack-20.webp`,
        `${IMG}/ultra-thin-pack-30.webp`,
        `${IMG}/ultra-thin-pack-60.webp`,
        `${IMG}/ultra-thin-50-micron-callouts-black.webp`,
        `${IMG}/range-ultra-thin-flavoured-feature-cards.webp`,
      ],
      callouts: `${IMG}/ultra-thin-50-micron-callouts-black.webp`,
      // Line-specific creative does not exist for these; unbranded fallbacks.
      easyPeel: `${IMG}/feature-easy-peel-360-lilac.webp`,
      pouch: `${IMG}/feature-disposable-pouch-lilac.webp`,
      protection: `${IMG}/feature-reliable-protection-lilac.webp`,
      delivery: `${IMG}/feature-discreet-delivery-lilac.webp`,
    },
    /** Known creative gap — 7 of 10 shot types missing for this line. */
    creativeGap: true,
    /**
     * PDP look, taken from the box: powder-blue sky, a floating bubble,
     * and ✦ sparkles between claims. "Ultra" is set heavy and "thin"
     * hairline, exactly as it is lettered on the pack front.
     */
    theme: 'sky',
    wordmark: { heavy: 'Ultra', light: 'thin', suffix: 'Extratime' },
    pillarIcons: ['Feather', 'Hourglass', 'Droplets'],
    /** Transcribed from the box side panel (ultra-thin-3pack-box-foil-white). */
    packClaims: [
      '0.05mm Ultra Thin',
      'Natural Latex',
      'Extra Lubricated',
      'With 4.5% Benzocaine',
      'Smooth & Comfort Fit',
      'Electronically Tested',
      'Dermatologically Tested',
    ],
    variants: [
      { sku: 'BS-UT-P03', count: 3, mrp: 135, price: 135, asin: 'B0GYJ8RP5V' },
      { sku: 'BS-UT-P10', count: 10, mrp: 420, price: 420, asin: 'B0GYRYS2Y6' },
      { sku: 'BS-UT-P20', count: 20, mrp: 840, price: 756, asin: null },
      { sku: 'BS-UT-P30', count: 30, mrp: 1260, price: 1134, asin: null },
      { sku: 'BS-UT-P60', count: 60, mrp: 2520, price: 2268, asin: null },
    ],
  },

  {
    id: 'dark-desire',
    handle: 'dark-desire',
    line: 'darkdesire',
    name: 'Dark Desire',
    shortName: 'Dark Desire',
    subtitle: 'Chocolate Flavoured, Multi-Textured (Dotted + Ribbed)',
    tagline: 'Taste the Temptation',
    hero: 'Multiple Textures. Maximum Pleasure.',
    support: 'Silky Smooth. Effortless Feel.',
    accentWord: 'chocolate',
    pillars: [
      'Dotted and ribbed multi-texture for heightened sensation',
      'Rich chocolate flavour',
      'Silicone-based premium lubrication',
    ],
    features: [
      'Rich chocolate flavour',
      'Dotted & ribbed multi-texture',
      'Silicone-based premium lubrication',
      'Easy peel',
      'Disposable bag included',
    ],
    specs: {
      // No thickness recorded in brand/catalogue.json. Do not invent one.
      thickness_mm: null,
      length_min_mm: 190,
      lateralWidth_mm: '53 ± 2',
      material: 'Natural rubber latex',
      lubricant: 'Silicone-based',
      active: null,
    },
    claims: ['candy-box', 'easy-peel', 'disposal-bag', 'no-vulgar', 'quality-5x'],
    ultraThin: false, // thickness unknown — claim withheld
    safetyNote: null,
    images: {
      hero: `${IMG}/dark-desire-3pack-box-foil-white.webp`,
      gallery: [
        `${IMG}/dark-desire-3pack-box-chocolate-hero.webp`,
        `${IMG}/dark-desire-3pack-box-foil-white.webp`,
        `${IMG}/dark-desire-10pack-box-foil-white.webp`,
        `${IMG}/dark-desire-pack-20.webp`,
        `${IMG}/dark-desire-pack-30.webp`,
        `${IMG}/dark-desire-pack-60.webp`,
        `${IMG}/dark-desire-360-texture-diagram-kraft-tan.webp`,
        `${IMG}/dark-desire-box-back-panel.webp`,
      ],
      diagram: `${IMG}/dark-desire-360-texture-diagram-kraft-tan.webp`,
      diagramAlt: `${IMG}/dark-desire-360-texture-diagram-kraft-clear.webp`,
      comparison: `${IMG}/dark-desire-why-choose-comparison-kraft.webp`,
      quality: `${IMG}/dark-desire-5x-quality-check-kraft.webp`,
      easyPeel: `${IMG}/dark-desire-easy-peel-360-kraft.webp`,
      pouch: `${IMG}/dark-desire-disposable-pouch-kraft.webp`,
      protection: `${IMG}/dark-desire-reliable-protection-kraft.webp`,
      delivery: `${IMG}/dark-desire-discreet-delivery-kraft.webp`,
      backPanel: `${IMG}/dark-desire-box-back-panel.webp`,
    },
    /**
     * PDP look, taken from the box: kraft cream, a glossy chocolate drip,
     * serif name, and a dark-chocolate side panel with cream ✦ claims.
     */
    theme: 'chocolate',
    wordmark: { serif: 'Dark Desire' },
    pillarIcons: ['Waves', 'Cookie', 'Droplets'],
    /**
     * Transcribed from the box side panel (dark-desire-3pack-box-foil-white).
     * NOTE: the pack says "Contoured" as well as dotted + ribbed; the
     * catalogue subtitle only says dotted + ribbed. Confirm with the brand.
     */
    packClaims: [
      'Chocolate Flavour',
      'Multi-textured: Dotted, Ribbed & Contoured',
      'Natural Latex',
      'Extra Lubricated',
      'Smooth & Comfort Fit',
      'Electronically Tested',
      'Dermatologically Tested',
    ],
    creativeGap: false,
    variants: [
      { sku: 'BS-DD-P03', count: 3, mrp: 99, price: 99, asin: 'B0H2C1DYV1' },
      { sku: 'BS-DD-P10', count: 10, mrp: 299, price: 299, asin: 'B0H29KFDXG' },
      { sku: 'BS-DD-P20', count: 20, mrp: 598, price: 538, asin: null },
      { sku: 'BS-DD-P30', count: 30, mrp: 897, price: 807, asin: null },
      { sku: 'BS-DD-P60', count: 60, mrp: 1794, price: 1615, asin: null },
    ],
  },

  {
    id: 'bubblebae',
    handle: 'bubblebae',
    line: 'bubblebae',
    name: 'Bubblebae',
    shortName: 'Bubblebae',
    subtitle: 'Bubblegum Flavoured Ultra-Thin',
    tagline: null,
    hero: 'Feel Everything. Nothing in Between.',
    support:
      'Smart Packaging. Sweet Discretion. Candy-inspired on the outside, completely discreet on the inside.',
    accentWord: 'pink',
    pillars: [
      'Ultra-thin 0.05mm for a natural feel',
      'Bubblegum scent and flavour',
      'Candy-box packaging that carries without announcing itself',
    ],
    features: [
      '0.05mm ultra-thin',
      'Bubblegum scent & flavour',
      'Silicone-based lubrication',
      'Candy-box packaging',
      'Easy peel',
      'Disposable bag included',
    ],
    specs: {
      thickness_mm: 0.05, // 50 microns — confirmed against packaging
      length_min_mm: 180,
      lateralWidth_mm: '53 ± 2',
      material: 'Natural rubber latex',
      lubricant: 'Silicone-based',
      active: null,
    },
    claims: ['candy-box', 'easy-peel', 'disposal-bag', 'no-vulgar', 'quality-5x'],
    ultraThin: true,
    safetyNote: null,
    images: {
      hero: `${IMG}/bubble-bae-3pack-box-foil-white.webp`,
      gallery: [
        `${IMG}/bubble-bae-3pack-box-gum-flatlay.webp`,
        `${IMG}/bubble-bae-3pack-box-foil-white.webp`,
        `${IMG}/bubble-bae-10pack-box-foil-white.webp`,
        `${IMG}/bubble-bae-pack-20.webp`,
        `${IMG}/bubble-bae-pack-30.webp`,
        `${IMG}/bubble-bae-pack-60.webp`,
        `${IMG}/bubble-bae-shape-diagram-pink.webp`,
        `${IMG}/bubble-bae-box-back-panel.webp`,
      ],
      diagram: `${IMG}/bubble-bae-shape-diagram-pink.webp`,
      // NOTE: comparison + micron callout creatives are quarantined
      // (they claim 60 microns against a confirmed 50). Do not restore
      // until re-rendered.
      comparison: null,
      callouts: null,
      easyPeel: `${IMG}/bubble-bae-easy-peel-360-pink.webp`,
      easyPeelHands: `${IMG}/bubble-bae-easy-peel-hands-pink.webp`,
      easyPeelPocket: `${IMG}/bubble-bae-easy-peel-pocket-pink.webp`,
      pouch: `${IMG}/bubble-bae-disposable-pouch-pink.webp`,
      protection: `${IMG}/bubble-bae-reliable-protection-pink.webp`,
      delivery: `${IMG}/bubble-bae-discreet-delivery-pink.webp`,
      backPanel: `${IMG}/bubble-bae-box-back-panel.webp`,
    },
    /**
     * PDP look, taken from the box: hot candy pink, puffy rounded
     * "Bubble bae" lettering and glossy bubblegum bubbles.
     */
    theme: 'bubblegum',
    wordmark: { bubbly: ['Bubble', 'bae'] },
    pillarIcons: ['Feather', 'Candy', 'Gift'],
    /**
     * Transcribed from the box side panel (bubble-bae-10pack-box-foil-white).
     * The rest of the panel is hidden behind the foil in every shot.
     */
    packClaims: [
      '0.05mm Ultra Thin',
      'Natural Latex',
      'Extra Lubricated',
      'Smooth & Comfort Fit',
      'Electronically Tested',
    ],
    creativeGap: false,
    variants: [
      { sku: 'BS-BB-P03', count: 3, mrp: 99, price: 99, asin: 'B0GYQ97N5G' },
      { sku: 'BS-BB-P10', count: 10, mrp: 299, price: 299, asin: 'B0H294VJM1' },
      { sku: 'BS-BB-P20', count: 20, mrp: 598, price: 538, asin: null },
      { sku: 'BS-BB-P30', count: 30, mrp: 897, price: 807, asin: null },
      { sku: 'BS-BB-P60', count: 60, mrp: 1794, price: 1615, asin: null },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Bundles                                                             */
/* ------------------------------------------------------------------ */

export const bundles = [
  {
    id: 'honeymoon-kit',
    handle: 'honeymoon-kit',
    line: 'kit',
    type: 'bundle',
    name: 'Honeymoon Kit',
    subtitle: 'All-in-One Protection Box',
    tagline: 'Your all-in-one protection box for every mood.',
    hero: 'Intimacy Made Effortless',
    support: 'One ribbon, Endless Possibilities.',
    sku: 'BS-COMBOBOX',
    asin: 'B0GYLMHN2H',
    mrp: 319,
    price: 319,
    /** 3 + 3 + 3 = 9 condoms. The Amazon listing's "10 Count" is wrong. */
    condomCount: 9,
    contents: [
      { productId: 'ultrathin-extratime', qty: 3, label: 'Ultrathin – Extratime × 3' },
      { productId: 'dark-desire', qty: 3, label: 'Dark Desire × 3' },
      { productId: 'bubblebae', qty: 3, label: 'Bubblebae × 3' },
      { productId: null, qty: 1, label: 'Baesafe scented candle' },
      { productId: null, qty: 1, label: 'Satin blindfold (purple)' },
      { productId: null, qty: 1, label: 'Wet wipes' },
      { productId: null, qty: 1, label: 'Disposable bags' },
      { productId: null, qty: 1, label: "'The After-Hours Box' position cards" },
    ],
    positionCards: [
      'Reverse Cowgirl',
      'Bae On Top',
      'The Side Ride',
      'Standing',
      'The Lotus',
      'The OG 69',
    ],
    pillars: ['Trusted Protection', 'Condoms for Every Mood', 'Made For You'],
    /** Mixed-rate: candle, wipes and blindfold are NOT GST-exempt. */
    mixedRate: true,
    dimensions_cm: [22, 13.5, 2.7],
    weight_g: 186,
    images: {
      hero: `${IMG}/honeymoon-kit-intimacy-made-effortless.webp`,
      gallery: [
        `${IMG}/honeymoon-kit-intimacy-made-effortless.webp`,
        `${IMG}/honeymoon-kit-contents.webp`,
        `${IMG}/range-three-variants-podium-hero.webp`,
      ],
      contents: `${IMG}/honeymoon-kit-contents.webp`,
    },
  },
  {
    id: 'variety-combo',
    handle: 'variety-combo',
    line: 'kit',
    type: 'bundle',
    name: '3 + 3 Combo',
    subtitle: 'Extratime × 3 + Dark Desire × 3',
    tagline: 'Two moods, one box.',
    hero: 'Try Both. Decide Later.',
    support: null,
    sku: 'BS-COMBO-33',
    asin: 'B0H198VKJX',
    /** On Amazon this is Rs 234 = 135 + 99 exactly, a 0% saving.
     *  On the site it is discounted ~10% to match the any-3 BYO tier. */
    mrp: 234,
    price: 210,
    condomCount: 6,
    contents: [
      { productId: 'ultrathin-extratime', qty: 3, label: 'Ultrathin – Extratime × 3' },
      { productId: 'dark-desire', qty: 3, label: 'Dark Desire × 3' },
    ],
    pillars: ['Two textures', 'One box', 'Real saving'],
    mixedRate: false,
    images: {
      hero: `${IMG}/range-dark-desire-ultra-thin-duo-boxes.webp`,
      gallery: [
        `${IMG}/range-dark-desire-ultra-thin-duo-boxes.webp`,
        `${IMG}/range-three-variants-podium-hero.webp`,
      ],
    },
  },
  /*
   * Every other mix of the three condoms (added Dec 2026), each once:
   * the two pairs with Bubblebae and all three together. Same ~10% saving
   * as the 3 + 3 Combo. No Amazon listing, so no ASIN.
   */
  {
    id: 'extratime-bubblebae-combo',
    handle: 'extratime-bubblebae-combo',
    line: 'kit',
    type: 'bundle',
    name: 'Extratime + Bubblebae Combo',
    subtitle: 'Extratime × 3 + Bubblebae × 3',
    tagline: 'Last longer, then feel everything.',
    hero: 'Slow Down. Lighten Up.',
    support: null,
    sku: 'BS-COMBO-UTBB',
    asin: null,
    mrp: 234,
    price: 210,
    condomCount: 6,
    contents: [
      { productId: 'ultrathin-extratime', qty: 3, label: 'Ultrathin – Extratime × 3' },
      { productId: 'bubblebae', qty: 3, label: 'Bubblebae × 3' },
    ],
    pillars: ['Two moods', 'One box', 'Real saving'],
    mixedRate: false,
    images: {
      hero: `${IMG}/combo-ultrathin-bubblebae-boxes.webp`,
      gallery: [
        `${IMG}/combo-ultrathin-bubblebae-boxes.webp`,
        `${IMG}/range-three-variants-podium-hero.webp`,
      ],
    },
  },
  {
    id: 'dark-desire-bubblebae-combo',
    handle: 'dark-desire-bubblebae-combo',
    line: 'kit',
    type: 'bundle',
    name: 'Dark Desire + Bubblebae Combo',
    subtitle: 'Dark Desire × 3 + Bubblebae × 3',
    tagline: 'Chocolate or bubblegum, your call.',
    hero: 'Two Flavours. Zero Boring.',
    support: null,
    sku: 'BS-COMBO-DDBB',
    asin: null,
    mrp: 198,
    price: 179,
    condomCount: 6,
    contents: [
      { productId: 'dark-desire', qty: 3, label: 'Dark Desire × 3' },
      { productId: 'bubblebae', qty: 3, label: 'Bubblebae × 3' },
    ],
    pillars: ['Two flavours', 'One box', 'Real saving'],
    mixedRate: false,
    images: {
      hero: `${IMG}/combo-dark-desire-bubblebae-boxes.webp`,
      gallery: [
        `${IMG}/combo-dark-desire-bubblebae-boxes.webp`,
        `${IMG}/range-three-variants-podium-hero.webp`,
      ],
    },
  },
  {
    id: 'trio-combo',
    handle: 'trio-combo',
    line: 'kit',
    type: 'bundle',
    name: 'Trio Combo',
    subtitle: 'Extratime × 3 + Dark Desire × 3 + Bubblebae × 3',
    tagline: 'The whole range in one box.',
    hero: 'One of Each Mood.',
    support: null,
    sku: 'BS-COMBO-333',
    asin: null,
    mrp: 333,
    price: 299,
    condomCount: 9,
    contents: [
      { productId: 'ultrathin-extratime', qty: 3, label: 'Ultrathin – Extratime × 3' },
      { productId: 'dark-desire', qty: 3, label: 'Dark Desire × 3' },
      { productId: 'bubblebae', qty: 3, label: 'Bubblebae × 3' },
    ],
    pillars: ['Three moods', 'One box', 'Real saving'],
    mixedRate: false,
    images: {
      hero: `${IMG}/range-three-variants-podium-hero.webp`,
      gallery: [
        `${IMG}/range-three-variants-podium-hero.webp`,
        `${IMG}/combo-ultrathin-bubblebae-boxes.webp`,
        `${IMG}/combo-dark-desire-bubblebae-boxes.webp`,
      ],
    },
  },
  {
    id: 'mix-30-combo',
    handle: 'mix-30-combo',
    line: 'kit',
    type: 'bundle',
    name: 'Mix 30 Combo',
    subtitle: 'Bubblebae × 10 + Extratime × 10 + Dark Desire × 10',
    tagline: 'Thirty condoms, three moods.',
    hero: 'One Box of Each. Ten of Each.',
    support: null,
    sku: 'BS-COMBO-10X3',
    asin: null,
    /** 299 (Bubblebae x10) + 420 (Extratime x10) + 299 (Dark Desire x10); ~10% off. */
    mrp: 1018,
    price: 916,
    condomCount: 30,
    contents: [
      { productId: 'bubblebae', qty: 10, label: 'Bubblebae × 10' },
      { productId: 'ultrathin-extratime', qty: 10, label: 'Ultrathin – Extratime × 10' },
      { productId: 'dark-desire', qty: 10, label: 'Dark Desire × 10' },
    ],
    pillars: ['Three moods', 'Ten of each', 'Real saving'],
    mixedRate: false,
    images: {
      hero: `${IMG}/range-three-variants-podium-hero.webp`,
      gallery: [`${IMG}/range-three-variants-podium-hero.webp`],
    },
  },
  {
    id: 'mix-60-combo',
    handle: 'mix-60-combo',
    line: 'kit',
    type: 'bundle',
    name: 'Mix 60 Combo',
    subtitle: 'Bubblebae × 20 + Extratime × 20 + Dark Desire × 20',
    tagline: 'Sixty condoms, three moods.',
    hero: 'Stock Up On All Three.',
    support: null,
    sku: 'BS-COMBO-20X3',
    asin: null,
    /** 598 + 840 + 598; ~10% off. */
    mrp: 2036,
    price: 1832,
    condomCount: 60,
    contents: [
      { productId: 'bubblebae', qty: 20, label: 'Bubblebae × 20' },
      { productId: 'ultrathin-extratime', qty: 20, label: 'Ultrathin – Extratime × 20' },
      { productId: 'dark-desire', qty: 20, label: 'Dark Desire × 20' },
    ],
    pillars: ['Three moods', 'Twenty of each', 'Real saving'],
    mixedRate: false,
    images: {
      hero: `${IMG}/range-three-variants-podium-hero.webp`,
      gallery: [`${IMG}/range-three-variants-podium-hero.webp`],
    },
  },
];

/* ------------------------------------------------------------------ */
/* Brand-level imagery + facts                                         */
/* ------------------------------------------------------------------ */

export const brandImages = {
  rangeHero: `${IMG}/range-three-variants-podium-hero.webp`,
  duoBoxes: `${IMG}/range-dark-desire-ultra-thin-duo-boxes.webp`,
  featureCards: `${IMG}/range-ultra-thin-flavoured-feature-cards.webp`,
  discreetPromise: `${IMG}/brand-discreet-delivery-promise.webp`,
  disposal: `${IMG}/brand-care-beyond-the-moment-disposal.webp`,
  quality: `${IMG}/dark-desire-5x-quality-check-kraft.webp`,
  multiTextured: `${IMG}/feature-multi-textured-callouts-black.webp`,
};

export const logos = {
  blue: '/logos/logo-blue.webp',
  black: '/logos/logo-black.webp',
  white: '/logos/logo-white.webp',
  darkPink: '/logos/logo-dark-pink.webp',
  lightPink: '/logos/logo-light-pink.webp',
};

export const company = {
  legalName: 'Baesafe Private Limited',
  trademark: 'Baesafe™',
  lockup: 'Be Safe With Baesafe',
  address:
    '18/1232, Sai Nagar, Devendra Nagar, Fafadih, Raipur, Chhattisgarh 492009',
  phones: ['7470699103', '9131814127'],
  email: 'baesafeindia@gmail.com',
  manufacturer: 'Tarun Biotech Pvt Ltd, Maharashtra',
  countryOfOrigin: 'India',
  instagram: '@baesafe_',
  /**
   * Official profiles, for structured data (schema.org sameAs) so search
   * engines and agents can confirm these all belong to Baesafe. Add any
   * other official profile URL here (Amazon brand store, Facebook,
   * YouTube, LinkedIn…).
   */
  sameAs: ['https://www.instagram.com/baesafe_/'],
  // BLOCKED — required on every PDP under the Medical Devices Rules 2017.
  cdscoLicence: null,
  gstin: '22AAOCB4360R1Z7',
  cin: null,
  grievanceOfficer: null,
  // Default assumption; must be confirmed before it is published.
  statementDescriptor: 'BAESAFE PVT LTD',
};

/**
 * HSN codes for GST invoices (confirmed 5 Dec 2026):
 * condoms (singles, packs and combos) 40141010; Honeymoon Kit 48239099.
 */
export const HSN = { condoms: '40141010', honeymoonKit: '48239099' };

/** HSN code for a Baesafe SKU, or null for an unknown SKU. */
export function hsnForSku(sku) {
  if (!sku) return null;
  if (sku === 'BS-COMBOBOX') return HSN.honeymoonKit;
  return sku.startsWith('BS-') ? HSN.condoms : null;
}

/* ------------------------------------------------------------------ */
/* Accessors                                                           */
/* ------------------------------------------------------------------ */

export const allSellables = [...products, ...bundles];

export function getProduct(handle) {
  return products.find((p) => p.handle === handle) ?? null;
}

export function getBundle(handle) {
  return bundles.find((b) => b.handle === handle) ?? null;
}

export function getSellable(handle) {
  return getProduct(handle) ?? getBundle(handle);
}

export function allHandles() {
  return allSellables.map((p) => p.handle);
}

/** Lowest price across a product's variants, for "from ₹X" display. */
export function fromPrice(item) {
  if (item.variants?.length) {
    return Math.min(...item.variants.map((v) => v.price));
  }
  return item.price;
}

/** Total pieces, used for per-unit maths. */
export function pieceCount(item, variant) {
  if (variant) return variant.count;
  return item.condomCount ?? null;
}
