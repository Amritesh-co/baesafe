'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { unstable_isUnrecognizedActionError } from 'next/navigation';
import { addToCart, getCheckoutUrl } from '@/lib/shopify/cart';

/** How long "Added" / an error stays on screen before it resets. */
const STATUS_MS = 2500;

const ADD_MESSAGES = {
  'sold-out': 'Sold out',
  'low-stock': 'Not enough stock',
  'not-found': 'Not available',
};

const CHECKOUT_MESSAGES = {
  empty: 'Your bag is empty',
  unavailable: 'Checkout is busy, try again',
};

/**
 * A deploy replaces the server's action IDs, so a tab opened before it
 * can no longer call them. Reloading picks up the new build; the cart
 * lives in a cookie, so nothing is lost.
 */
function reloadIfStaleDeploy(err) {
  if (unstable_isUnrecognizedActionError(err)) {
    window.location.reload();
    return true;
  }
  return false;
}

/** 'idle' | 'added' | 'error' plus a message, cleared after STATUS_MS. */
function useStatus() {
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const timer = useRef();

  useEffect(() => () => clearTimeout(timer.current), []);

  function show(next, msg = '') {
    clearTimeout(timer.current);
    setStatus(next);
    setMessage(msg);
    if (next !== 'idle') {
      timer.current = setTimeout(() => {
        setStatus('idle');
        setMessage('');
      }, STATUS_MS);
    }
  }

  return { status, message, show };
}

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
  const { status, message, show } = useStatus();
  const inFlight = useRef(false);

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
          show('error', ADD_MESSAGES[result.reason] ?? 'Try again');
        }
      } catch (err) {
        if (reloadIfStaleDeploy(err)) return;
        console.warn('[cart] add failed:', err);
        show('error', 'Try again');
      } finally {
        inFlight.current = false;
      }
    });
  }

  return { add, pending, status, message };
}

/**
 * The bag button: goes to Shopify checkout, or says why it can't
 * ("Your bag is empty") instead of silently doing nothing.
 */
export function useCheckout() {
  const [pending, startTransition] = useTransition();
  const { message, show } = useStatus();

  function checkout() {
    if (pending) return;
    show('idle');
    startTransition(async () => {
      try {
        const { url, reason } = await getCheckoutUrl();
        if (url) {
          window.location.assign(url);
        } else if (reason !== 'disabled') {
          show('error', CHECKOUT_MESSAGES[reason] ?? CHECKOUT_MESSAGES.unavailable);
        }
      } catch (err) {
        if (reloadIfStaleDeploy(err)) return;
        console.warn('[cart] checkout failed:', err);
        show('error', CHECKOUT_MESSAGES.unavailable);
      }
    });
  }

  return { checkout, pending, message };
}
