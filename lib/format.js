/** Indian rupee formatting and per-unit maths. */

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrPaise = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function price(n) {
  return inr.format(n);
}

/** Per-piece price, always to 2dp — the honest comparison unit. */
export function perUnit(total, count) {
  if (!count) return null;
  return inrPaise.format(total / count);
}

/** Percentage saved, rounded down so we never overstate a discount. */
export function savingPct(mrp, sellingPrice) {
  if (!mrp || mrp <= sellingPrice) return 0;
  return Math.floor(((mrp - sellingPrice) / mrp) * 100);
}

export function saving(mrp, sellingPrice) {
  if (!mrp || mrp <= sellingPrice) return 0;
  return mrp - sellingPrice;
}

/** Legal Metrology requires this exact framing next to every price. */
export const TAX_LINE = 'MRP inclusive of all taxes';

/**
 * JSON for an inline <script type="application/ld+json">. Escapes "<" so
 * text from Shopify (titles, descriptions) can never close the script tag
 * early ("</script>") and inject markup.
 */
export function jsonLd(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
