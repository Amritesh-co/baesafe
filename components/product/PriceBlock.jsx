import { price, perUnit, savingPct, TAX_LINE } from '@/lib/format';

/**
 * Shared price block.
 *
 * Renders the price, struck MRP when there is a real saving, per-unit maths,
 * and the legally required tax line. Accepts a `variant` for PDP selection
 * and a `size` prop so the same component works in cards and product pages.
 */
export default function PriceBlock({
  item,
  variant = null,
  from = false,
  size = 'sm',
}) {
  const hasVariants = Array.isArray(item.variants) && item.variants.length > 0;

  let displayPrice;
  let displayMrp;
  let count;

  if (variant) {
    displayPrice = variant.price;
    displayMrp = variant.mrp;
    count = variant.count;
  } else if (hasVariants) {
    // Card view: surface the entry price (lowest total) and its pack size.
    const entry = item.variants.reduce((a, b) => (a.price <= b.price ? a : b));
    displayPrice = entry.price;
    displayMrp = entry.mrp;
    count = entry.count;
  } else {
    displayPrice = item.price;
    displayMrp = item.mrp;
    count = item.condomCount ?? null;
  }

  const unit = perUnit(displayPrice, count);
  const pct = savingPct(displayMrp, displayPrice);
  const showSaving = displayMrp > displayPrice;
  const showFrom = from && hasVariants && item.variants.length > 1;

  const sizeMap = {
    sm: {
      price: 'text-xl',
      from: 'text-sm',
      mrp: 'text-sm',
      saving: 'text-xs',
      meta: 'text-xs',
    },
    md: {
      price: 'text-3xl',
      from: 'text-base',
      mrp: 'text-base',
      saving: 'text-sm',
      meta: 'text-sm',
    },
  };
  const s = sizeMap[size] ?? sizeMap.sm;

  return (
    <div className="mt-2">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        {showFrom && (
          <span className={`${s.from} text-[var(--text-muted)]`}>from</span>
        )}
        <span className={`${s.price} font-semibold text-[var(--text)]`}>
          {price(displayPrice)}
        </span>

        {showSaving && (
          <span className={`${s.mrp} text-[var(--text-muted)] line-through`}>
            {price(displayMrp)}
          </span>
        )}

        {showSaving && pct > 0 && (
          <span
            className={`${s.saving} inline-flex items-center rounded-full px-2 py-0.5 font-medium bg-[var(--line-wash)] text-[var(--line-ink)]`}
          >
            Save {pct}%
          </span>
        )}
      </div>

      {unit && (
        <p className={`${s.meta} mt-0.5 text-[var(--text-muted)]`}>
          {unit} per condom
        </p>
      )}

      <p className={`${s.meta} mt-1 text-[var(--text-muted)]`}>{TAX_LINE}</p>
    </div>
  );
}
