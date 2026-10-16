import { products } from '@/data/products';
import { getPdpTheme } from '@/lib/pdpThemes';

/**
 * Themed PDPs (lib/pdpThemes.js) are designed around their boxes, so they
 * always render light, whatever the visitor's OS setting, and each carries
 * the logo colour that matches its pack.
 */
const THEMED = products.filter((p) => getPdpTheme(p));

// The quiz page is painted on a fixed pastel ground, so it stays light too.
export const LIGHT_ONLY_PATHS = [...THEMED.map((p) => `/shop/${p.handle}`), '/quiz'];

const normalise = (pathname) => pathname?.replace(/\/$/, '');

export function isLightOnly(pathname) {
  return LIGHT_ONLY_PATHS.includes(normalise(pathname));
}

const themedItem = (pathname) =>
  THEMED.find((p) => `/shop/${p.handle}` === normalise(pathname));

/** PDP theme key for the current route (set as html[data-pdp]), or null. */
export function routePdpTheme(pathname) {
  return themedItem(pathname)?.theme ?? null;
}

/** Logo override for the current route, or null for the default. */
export function routeLogo(pathname) {
  const item = themedItem(pathname);
  return item ? getPdpTheme(item).logo : null;
}
