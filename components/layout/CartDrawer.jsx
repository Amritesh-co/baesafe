'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import clsx from 'clsx';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { AlertCircle, Loader2, Minus, Plus, Trash2, X } from 'lucide-react';
import Button from '@/components/ui/Button';
import { price } from '@/lib/format';
import { useCartDrawer, useCheckout } from '@/lib/useCart';
import { shippingHint } from '@/lib/cartRules';

const MAX_QUANTITY = 10;

/**
 * The bag: lines with pack, quantity and price, quantity +/− and remove,
 * then Shopify checkout. Quantities and totals always come from Shopify's
 * cart, never from the browser.
 */
export default function CartDrawer({ open, onClose }) {
  const reduced = useReducedMotion();
  const { cart, error, loading, busyLine, setQuantity } = useCartDrawer(open);
  const { checkout, pending: checkingOut, message: checkoutMessage } = useCheckout();
  const panelRef = useRef(null);

  // While open: Escape closes, Tab stays inside the drawer, the page
  // behind doesn't scroll. On close, focus returns to what opened it.
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement;
    const onKey = (e) => {
      if (e.key === 'Escape') return onClose();
      if (e.key !== 'Tab' || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    panelRef.current?.focus();
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, [open, onClose]);

  const lines = cart?.lines ?? [];
  const blocked = lines.some((l) => !l.available);
  const fade = reduced ? { duration: 0.01 } : { duration: 0.2 };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50">
          <motion.button
            type="button"
            aria-label="Close bag"
            className="absolute inset-0 bg-black/40"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
          />
          <motion.aside
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Your bag"
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-[var(--surface)] shadow-lift outline-none"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={reduced ? { duration: 0.01 } : { type: 'spring', bounce: 0.1, duration: 0.4 }}
          >
            <header className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
              <h2 className="font-display text-xl text-[var(--text)]">
                Your bag{cart?.totalQuantity ? ` (${cart.totalQuantity})` : ''}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close bag"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-[var(--bg-subtle)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {!cart && loading && (
                <p className="flex items-center gap-2 text-[var(--text-muted)]">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading your bag…
                </p>
              )}

              {cart && lines.length === 0 && (
                <div className="py-12 text-center">
                  <p className="font-display text-lg text-[var(--text)]">Your bag is empty</p>
                  <Button href="/shop" className="mt-5" onClick={onClose}>
                    Shop all
                  </Button>
                </div>
              )}

              <ul className="grid gap-4">
                {lines.map((line) => (
                  <li key={line.id} className="flex gap-3">
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[var(--radius-md)] bg-[var(--bg-subtle)]">
                      {line.image && (
                        <Image src={line.image} alt="" fill sizes="80px" className="object-cover" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          {line.handle ? (
                            <Link
                              href={`/shop/${line.handle}`}
                              onClick={onClose}
                              className="block truncate font-display text-[var(--text)] hover:underline"
                            >
                              {line.name}
                            </Link>
                          ) : (
                            <p className="truncate font-display text-[var(--text)]">{line.name}</p>
                          )}
                          {line.label && (
                            <p className="text-sm text-[var(--text-muted)]">{line.label}</p>
                          )}
                        </div>
                        <p className="shrink-0 font-semibold text-[var(--text)]">{price(line.lineTotal)}</p>
                      </div>

                      {!line.available && (
                        <p className="mt-1 flex items-center gap-1 text-sm font-medium text-red-700">
                          <AlertCircle className="h-4 w-4" aria-hidden="true" /> Sold out — remove to check out
                        </p>
                      )}

                      <div className="mt-2 flex items-center gap-2">
                        <div className="inline-flex items-center rounded-[var(--radius-pill)] border border-[var(--border)]">
                          <QtyButton
                            label={`One less ${line.name}`}
                            onClick={() => setQuantity(line.id, line.quantity - 1)}
                            disabled={busyLine !== null}
                          >
                            <Minus className="h-4 w-4" aria-hidden="true" />
                          </QtyButton>
                          <span className="min-w-8 text-center text-sm tabular-nums" aria-live="polite">
                            {busyLine === line.id ? (
                              <Loader2 className="mx-auto h-4 w-4 animate-spin" aria-label="Updating" />
                            ) : (
                              line.quantity
                            )}
                          </span>
                          <QtyButton
                            label={`One more ${line.name}`}
                            onClick={() => setQuantity(line.id, line.quantity + 1)}
                            disabled={busyLine !== null || line.quantity >= MAX_QUANTITY || !line.available}
                          >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                          </QtyButton>
                        </div>
                        <button
                          type="button"
                          onClick={() => setQuantity(line.id, 0)}
                          disabled={busyLine !== null}
                          className="inline-flex items-center gap-1 text-sm text-[var(--text-muted)] underline-offset-2 hover:underline disabled:opacity-50"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" /> Remove
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {error && (
                <p role="alert" className="mt-4 flex items-center gap-2 text-sm font-medium text-red-700">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" /> {error}
                </p>
              )}
            </div>

            {lines.length > 0 && (
              <footer className="border-t border-[var(--border)] px-5 py-4">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">Subtotal</span>
                  <span className="font-display text-xl text-[var(--text)]">{price(cart.total)}</span>
                </div>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  {shippingHint(cart.total)} MRP inclusive of all taxes. Discreet packaging.
                </p>
                <Button
                  type="button"
                  size="lg"
                  className="mt-4 w-full"
                  onClick={checkout}
                  disabled={checkingOut || blocked || busyLine !== null}
                  aria-busy={checkingOut}
                >
                  {checkingOut ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Preparing checkout…
                    </>
                  ) : (
                    'Checkout'
                  )}
                </Button>
                <p role="status" aria-live="polite" className={clsx('mt-2 text-center text-sm text-red-700', !checkoutMessage && 'sr-only')}>
                  {checkoutMessage}
                </p>
              </footer>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

function QtyButton({ label, onClick, disabled, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-[var(--bg-subtle)] disabled:opacity-40"
    >
      {children}
    </button>
  );
}
