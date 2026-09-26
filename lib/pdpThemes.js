/**
 * Per-line PDP themes, each drawn from its own box. A product opts in with
 * `theme: '<key>'` in data/products.js. Every themed page renders light-only
 * (the creative is all shot on light grounds) — see lib/routeTheme.js.
 *
 * Colours live in globals.css under [data-line]; this file only holds the
 * choices that aren't colours.
 */
export const PDP_THEMES = {
  // Ultrathin — powder-blue sky, feather, bubble
  sky: {
    logo: '/logos/logo-blue.webp',
    button: 'primary', // cobalt already matches the box wordmark
  },
  // Dark Desire — kraft cream, chocolate drip
  chocolate: {
    logo: '/logos/logo-black.webp',
    button: 'ink',
  },
  // Bubblebae — candy pink, bubblegum bubbles
  bubblegum: {
    logo: '/logos/logo-dark-pink.webp',
    button: 'deep', // the box's hot pink; ink reads dusty against it
  },
};

export function getPdpTheme(item) {
  return (item?.theme && PDP_THEMES[item.theme]) || null;
}
