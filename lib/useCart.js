'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { addToCart, getCheckoutUrl } from '@/lib/shopify/cart';

/** How long "Added" / an error stays on the button before it resets. */
const STATUS_MS = 2500;

const ERROR_MESSAGES = {
  'sold-out': 'Sold out',
  'not-found': 'Not available',
};

/**
 * Client-side cart hooks. They wire the existing buttons to the Shopify
 * Server Functions. While Shopify is disabled the calls resolve to no-ops.
 *
 * `add` ignores clicks while a request is in flight, so repeated taps
 * can't silently raise the quantity. `status` is 'idle' | 'added' |
 * 'error', with `message` set for errors, for the button to show.
 */
export function useAddToCart() {
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const inFlight = useRef(false);
  const timer = useRef();

  useEffect(() => () => clearTimeout(timer.current), []);

  function show(next, msg = '') {
    clearTimeout(timer.current);
    setStatus(next);
    setMessage(msg);
    if (next !== 'idle') {
      timer.current = setTimeout(() => setStatus('idle'), STATUS_MS);
    }
  }

  function add(item, variant) {
    // A ref, not `pending`: two taps in the same frame both see the old
    // `pending` value before React re-renders.
    if (inFlight.current) return;
    inFlight.current = true;
    show('idle');

    startTransition(async () => {
      try {
        const result = await addToCart({
          handle: item.handle,
          sku: variant?.sku ?? item.sku,
        });
        if (result.ok) {
          show('added');
        } else if (result.reason !== 'disabled') {
          console.warn('[cart] add failed:', result.reason);
          show('error', ERROR_MESSAGES[result.reason] ?? 'Try again');
        }
      } catch (err) {
        console.warn('[cart] add failed:', err);
        show('error', 'Try again');
      } finally {
        inFlight.current = false;
      }
    });
  }

  return { add, pending, status, message };
}

export function useCheckout() {
  const [pending, startTransition] = useTransition();

  function checkout() {
    startTransition(async () => {
      const url = await getCheckoutUrl();
      if (url) window.location.assign(url);
    });
  }

  return { checkout, pending };
}
