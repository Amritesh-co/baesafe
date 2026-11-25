/**
 * Sold-out checks, from the `available` flags the Shopify catalogue sets
 * (availableForSale). Local fallback data has no flags, so it never reads
 * as sold out: when Shopify is unreachable we don't claim stock is gone.
 */

/** A variant (or a bundle, which is its own variant) that can't be bought. */
export function isVariantSoldOut(variant) {
  return variant?.available === false;
}

/** Every pack of the item is sold out (or the bundle itself is). */
export function isSoldOut(item) {
  if (item?.variants?.length) return item.variants.every(isVariantSoldOut);
  return isVariantSoldOut(item);
}

/** The first pack that can be bought, else the first pack. */
export function firstAvailableVariant(item) {
  if (!item?.variants?.length) return null;
  return item.variants.find((v) => !isVariantSoldOut(v)) ?? item.variants[0];
}
