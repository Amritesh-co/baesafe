'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import clsx from 'clsx';
import { motion, useReducedMotion } from 'motion/react';
import { AlertCircle, Check, Loader2, ShoppingBag, Truck } from 'lucide-react';
import Button from '@/components/ui/Button';
import PriceBlock from '@/components/product/PriceBlock';
import VariantPicker from '@/components/product/VariantPicker';
import { ThemedTitle } from '@/components/product/ThemedPdp';
import { getPdpTheme } from '@/lib/pdpThemes';
import { useAddToCart } from '@/lib/useCart';
import { firstAvailableVariant, isVariantSoldOut } from '@/lib/availability';

export function ProductBuySection({ item }) {
  const isBundle = item.type === 'bundle';
  const [variant, setVariantState] = useState(() =>
    isBundle ? null : firstAvailableVariant(item)
  );

  // ?pack=10 selects that pack (links from search results, ads, and the
  // structured-data offer URLs). Read after mount so the page stays
  // statically cached; selecting a pack updates the URL without a reload.
  useEffect(() => {
    if (isBundle) return;
    const n = Number(new URLSearchParams(window.location.search).get('pack'));
    const match = item.variants.find((v) => v.count === n);
    if (match) setVariantState(match);
  }, [isBundle, item.variants]);

  function setVariant(v) {
    setVariantState(v);
    if (!v?.count) return;
    const url = new URL(window.location.href);
    url.searchParams.set('pack', String(v.count));
    window.history.replaceState(window.history.state, '', url);
  }
  return (
    <div className="flex flex-col">
      <div className="mb-6">
        <h1 className="font-display text-3xl text-[var(--text)] md:text-4xl lg:text-5xl">
          <ThemedTitle item={item} />
        </h1>

        {item.subtitle && (
          <p className="mt-2 text-lg font-medium text-[var(--line-ink)] md:text-xl">
            {item.subtitle}
          </p>
        )}

        {item.tagline && (
          <p className="mt-3 font-display text-xl text-[var(--line-ink)] md:text-2xl">
            {item.tagline}
          </p>
        )}

        {item.hero && (
          <p className="mt-4 max-w-lg text-base text-[var(--text-muted)] md:text-lg">
            {item.hero}
          </p>
        )}

        {item.support && (
          <p className="mt-2 max-w-lg text-sm text-[var(--text-muted)] md:text-base">
            {item.support}
          </p>
        )}
      </div>

      {isBundle ? (
        <BundleContents contents={item.contents} />
      ) : (
        <VariantPicker
          item={item}
          selected={variant}
          onSelect={setVariant}
        />
      )}

      <div className="mt-6">
        <PriceBlock item={item} variant={variant} size="md" />
      </div>

      <div className="mt-6 flex flex-col gap-4">
        <AddToCartButton
          item={item}
          variant={variant}
          size="lg"
          className="w-full"
          label="Add to Cart"
        />

        <p className="flex items-start gap-2 text-xs text-[var(--text-muted)] md:text-sm">
          <Truck
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--line)]"
            aria-hidden="true"
          />
          <span>
            Plain packaging, no brand name on the shipping label.{' '}
            <Link
              href="/discreet-shipping"
              className="underline underline-offset-2 hover:text-[var(--line)]"
            >
              Learn about discreet shipping
            </Link>
          </span>
        </p>
      </div>

      <StickyBuyBar item={item} selectedVariant={variant} />
    </div>
  );
}

/**
 * Disabled while the request is in flight, then shows "Added" or the
 * error for a moment. `compact` hides the text below `sm` (sticky bar),
 * except for status text, which always shows.
 */
function AddToCartButton({ item, variant, size, className, label, compact }) {
  const { add, pending, status, message } = useAddToCart();
  const iconCls = size === 'lg' ? 'h-5 w-5' : 'h-4 w-4';
  const soldOut = isVariantSoldOut(variant ?? item);

  let icon = <ShoppingBag className={iconCls} aria-hidden="true" />;
  let text = label;
  let hideText = compact;
  if (soldOut) {
    text = 'Sold out';
    hideText = false;
  } else if (pending) {
    icon = <Loader2 className={clsx(iconCls, 'animate-spin')} aria-hidden="true" />;
    text = 'Adding…';
  } else if (status === 'added') {
    icon = <Check className={iconCls} aria-hidden="true" />;
    text = 'Added';
    hideText = false;
  } else if (status === 'error') {
    icon = <AlertCircle className={iconCls} aria-hidden="true" />;
    text = message;
    hideText = false;
  }

  return (
    <>
      <Button
        type="button"
        variant={getPdpTheme(item)?.button ?? 'primary'}
        size={size}
        className={className}
        aria-label={compact ? `${text} — ${item.name}` : undefined}
        aria-busy={pending}
        disabled={pending || soldOut}
        onClick={() => add(item, variant)}
      >
        {icon}
        <span className={clsx(hideText && 'hidden sm:inline')}>{text}</span>
      </Button>
      <span className="sr-only" role="status" aria-live="polite">
        {status === 'added' ? `${item.name} added to cart` : status === 'error' ? message : ''}
      </span>
    </>
  );
}

function BundleContents({ contents }) {
  return (
    <div className="rounded-[var(--radius-lg)] bg-[var(--bg-subtle)] p-4 md:p-5">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        What's inside
      </h3>
      <ul className="grid gap-2">
        {contents.map((line, i) => (
          <li
            key={i}
            className="flex items-center gap-2 text-sm text-[var(--text)] md:text-base"
          >
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--line)]" />
            {line.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function StickyBuyBar({ item, selectedVariant }) {
  const [visible, setVisible] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const buyBox = document.getElementById('buy-box');
    if (!buyBox) return;

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting),
      { threshold: 0, rootMargin: '0px 0px -1px 0px' }
    );
    observer.observe(buyBox);

    return () => observer.disconnect();
  }, []);

  return (
    <motion.div
      initial={{ y: '100%' }}
      animate={{ y: visible ? '0%' : '100%' }}
      transition={
        reduced
          ? { duration: 0.01 }
          : { type: 'spring', bounce: 0.15, duration: 0.45 }
      }
      className={clsx(
        'fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--border)]',
        'bg-[var(--surface)]/95 shadow-lift backdrop-blur-md'
      )}
    >
      <div className="container-page flex items-center justify-between gap-3 py-2 sm:py-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-[var(--radius-md)] sm:h-12 sm:w-12">
            <Image
              src={item.images.hero}
              alt={item.name}
              fill
              sizes="48px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-sm text-[var(--text)]">
              {item.name}
            </p>
            <div className="scale-90 origin-left">
              <PriceBlock item={item} variant={selectedVariant} size="sm" />
            </div>
          </div>
        </div>

        <AddToCartButton
          item={item}
          variant={selectedVariant}
          size="sm"
          className="shrink-0"
          label="Add"
          compact
        />
      </div>
    </motion.div>
  );
}
