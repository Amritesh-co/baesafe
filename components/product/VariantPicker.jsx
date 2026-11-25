'use client';

import clsx from 'clsx';
import { perUnit } from '@/lib/format';
import { isVariantSoldOut } from '@/lib/availability';

export default function VariantPicker({ item, selected, onSelect }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2" role="group" aria-label="Choose pack size">
      {item.variants.map((variant) => {
        const isSelected = selected?.sku === variant.sku;
        const soldOut = isVariantSoldOut(variant);
        const unit = perUnit(variant.price, variant.count);

        return (
          <button
            key={variant.sku}
            type="button"
            onClick={() => onSelect(variant)}
            aria-pressed={isSelected}
            className={clsx(
              'relative flex flex-col items-start rounded-[var(--radius-lg)] border-2 p-4 text-left transition-all',
              isSelected
                ? 'border-[var(--line)] bg-[var(--line-wash)] shadow-card'
                : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--line)]',
              soldOut && 'opacity-60'
            )}
          >
            <span className="font-display text-lg text-[var(--text)]">
              {variant.count ? `Pack of ${variant.count}` : variant.label}
            </span>
            {unit && (
              <span className="text-sm text-[var(--text-muted)]">{unit} each</span>
            )}
            <span
              className={clsx(
                'mt-2 text-xs font-semibold uppercase tracking-wider',
                isSelected ? 'text-[var(--line-ink)]' : 'text-[var(--text-muted)]'
              )}
            >
              {soldOut ? 'Sold out' : isSelected ? 'Selected' : 'Select'}
            </span>
          </button>
        );
      })}
    </div>
  );
}
