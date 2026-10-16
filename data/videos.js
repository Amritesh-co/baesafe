/**
 * Home page video section.
 *
 * No footage exists yet — every entry has `src: null` and renders as a
 * "coming soon" card over a product still. To publish a video, drop the
 * file in /public/videos (MP4, H.264) and set `src`, e.g.
 * `src: '/videos/review-bubblebae-1.mp4'`. A `poster` is the still shown
 * before playback; any image in /public works.
 *
 * Reviews are vertical (9:16, phone-shot reels). Brand films are 16:9.
 * Titles are placeholders — replace with the real reviewer / film names.
 */

const IMG = '/images';

export const VIDEO_REVIEWS = [
  {
    id: 'review-1',
    title: 'Customer review',
    product: 'Bubblebae',
    poster: `${IMG}/bubble-bae-3pack-box-gum-flatlay.webp`,
    src: null,
  },
  {
    id: 'review-2',
    title: 'Customer review',
    product: 'Ultrathin – Extratime',
    poster: `${IMG}/ultra-thin-3pack-box-foil-white.webp`,
    src: null,
  },
  {
    id: 'review-3',
    title: 'Customer review',
    product: 'Dark Desire',
    poster: `${IMG}/dark-desire-3pack-box-chocolate-hero.webp`,
    src: null,
  },
  {
    id: 'review-4',
    title: 'Customer review',
    product: 'Honeymoon Kit',
    poster: `${IMG}/honeymoon-kit-contents.webp`,
    src: null,
  },
  {
    id: 'review-5',
    title: 'Customer review',
    product: 'Bubblebae',
    poster: `${IMG}/bubble-bae-easy-peel-hands-pink.webp`,
    src: null,
  },
];

export const BRAND_VIDEOS = [
  {
    id: 'brand-1',
    title: 'Meet the Baesafe range',
    poster: `${IMG}/range-three-variants-podium-hero.webp`,
    src: null,
  },
  {
    id: 'brand-2',
    title: 'Easy-peel, explained',
    poster: `${IMG}/feature-easy-peel-360-lilac.webp`,
    src: null,
  },
  {
    id: 'brand-3',
    title: 'How discreet delivery works',
    poster: `${IMG}/brand-discreet-delivery-promise.webp`,
    src: null,
  },
];

/**
 * One clip per test in the 5X quality check (QUALITY_TESTS in
 * data/products.js), shown on the home page after "Find your match".
 * Vertical 9:16. No footage yet — set `src` when it exists.
 */
export const QUALITY_VIDEOS = [
  {
    id: 'qc-air-burst',
    title: 'Air burst test',
    poster: `${IMG}/dark-desire-5x-quality-check-kraft.webp`,
    src: null,
  },
  {
    id: 'qc-water-leak',
    title: 'Water leak test',
    poster: `${IMG}/feature-reliable-protection-lilac.webp`,
    src: null,
  },
  {
    id: 'qc-electrical',
    title: 'Electrical conductivity test',
    poster: `${IMG}/ultra-thin-50-micron-callouts-black.webp`,
    src: null,
  },
  {
    id: 'qc-lubricant',
    title: 'Lubricant test',
    poster: `${IMG}/bubble-bae-reliable-protection-pink.webp`,
    src: null,
  },
  {
    id: 'qc-elongation',
    title: 'Elongation test',
    poster: `${IMG}/dark-desire-reliable-protection-kraft.webp`,
    src: null,
  },
];
