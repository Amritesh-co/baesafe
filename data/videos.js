/**
 * Home page video section.
 *
 * Files live in /public/videos (H.264 MP4, max 720px wide, faststart) with
 * a matching first-frame poster in /public/images/video-posters. Reviews
 * are influencer reels; brand videos are Baesafe's own reels. Both are
 * vertical (9:16). Cards show no title text; `title` is optional.
 */

const clip = (name) => ({
  id: name,
  src: `/videos/${name}.mp4`,
  poster: `/images/video-posters/${name}.jpg`,
});

const REVIEW_COUNT = 13;
const BRAND_COUNT = 9;
const pad = (n) => String(n).padStart(2, '0');

export const VIDEO_REVIEWS = Array.from({ length: REVIEW_COUNT }, (_, i) =>
  clip(`review-${pad(i + 1)}`)
);

export const BRAND_VIDEOS = Array.from({ length: BRAND_COUNT }, (_, i) =>
  clip(`brand-${pad(i + 1)}`)
);

const IMG = '/images';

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
