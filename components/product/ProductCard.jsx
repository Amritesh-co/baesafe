import Image from 'next/image';
import Link from 'next/link';
import PriceBlock from './PriceBlock';
import Feather from '@/components/ui/Feather';
import { isSoldOut } from '@/lib/availability';

/**
 * One reusable product card used in grids, rails and search.
 *
 * The card sets `data-line` from the item so colour theming is automatic,
 * and every interactive state is transform-only — no layout shift.
 */
export default function ProductCard({ item, className = '' }) {
  const href = `/shop/${item.handle}`;
  const soldOut = isSoldOut(item);

  return (
    <Link
      href={href}
      data-line={item.line}
      className={[
        'group block overflow-hidden rounded-[var(--radius-md)] bg-[var(--surface)] shadow-card',
        'transition-transform duration-300 ease-[var(--ease-out-soft)]',
        'hover:-translate-y-1.5 hover:shadow-card-hover',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--line)] focus-visible:ring-offset-2',
        className,
      ].join(' ')}
    >
      <div className="relative aspect-square overflow-hidden bg-[var(--line-wash)]">
        <Image
          src={item.images.hero}
          alt={`${item.name} pack shot`}
          fill
          sizes="(max-width: 768px) 90vw, (max-width: 1024px) 45vw, 30vw"
          className="object-cover transition-transform duration-300 ease-[var(--ease-out-soft)] group-hover:scale-105"
        />
        {soldOut && (
          <span className="absolute left-3 top-3 rounded-[var(--radius-pill)] bg-[var(--text)] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--surface)]">
            Sold out
          </span>
        )}
        {/* Ultrathin's feather drifts over its pack shot */}
        {item.theme === 'sky' && (
          <span className="feather-bob absolute top-3 right-3">
            <Feather variant={1} size={88} className="transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:-translate-y-2 group-hover:rotate-12" />
          </span>
        )}
      </div>

      <div className="p-4 md:p-5">
        <h3 className="font-display text-lg leading-tight text-[var(--text)]">
          {item.name}
        </h3>
        {item.subtitle && (
          <p className="mt-1 text-sm text-[var(--text-muted)]">{item.subtitle}</p>
        )}
        {item.hero && (
          <p className="mt-2 text-base font-medium text-[var(--line-ink)]">
            {item.hero}
          </p>
        )}
        <PriceBlock item={item} from size="sm" />
      </div>
    </Link>
  );
}
