/**
 * Pure cart and catalogue rules, shared by the server code and the unit /
 * fuzz tests (tests/unit). No Next.js or Shopify imports here.
 */

/** Most packs anyone needs in one line; Shopify sets no maximum itself. */
export const MAX_QUANTITY = 10;

/** A quantity a shopper may set: an integer from `min` to MAX_QUANTITY. */
export function isValidQuantity(value, min = 1) {
  const n = typeof value === 'number' ? value : Number.NaN;
  return Number.isInteger(n) && n >= min && n <= MAX_QUANTITY;
}

/** "3 Pack", "Pack of 10", "10 pcs", "3" → piece count; "100ml" → null. */
export function packCount(variant) {
  const candidates = [
    ...(variant?.selectedOptions ?? []).map((o) => o?.value),
    variant?.title,
  ].filter(Boolean);

  for (const text of candidates) {
    const s = String(text).trim().slice(0, 100);
    const m =
      s.match(/^(\d{1,4})$/) ||
      s.match(/^(\d{1,4})\s*[- ]?\s*(?:pack|pk|pcs|pieces?|count|ct|condoms?|units?)\b/i) ||
      s.match(/\bpack\s+of\s+(\d{1,4})\b/i);
    if (m) {
      const n = Number(m[1]);
      if (Number.isInteger(n) && n > 0) return n;
    }
  }
  return null;
}

/**
 * Delivery charge shown in the bag and Shipping Policy. The real charge is
 * set in Shopify (Markets → India → Shipping: "Standard delivery"); keep
 * these two numbers in step with it.
 */
export const SHIPPING_FEE = 49;
export const FREE_SHIPPING_MIN = 399;

/** Bag hint: how much more for free delivery, or that it is free. */
export function shippingHint(subtotal) {
  const total = Number(subtotal) || 0;
  if (total >= FREE_SHIPPING_MIN) return 'Free delivery on this order.';
  const more = Math.ceil(FREE_SHIPPING_MIN - total);
  return `Add ₹${more} more for free delivery (₹${SHIPPING_FEE} below ₹${FREE_SHIPPING_MIN}).`;
}
