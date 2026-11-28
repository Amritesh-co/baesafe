'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { unstable_isUnrecognizedActionError } from 'next/navigation';
import { addToCart, getCheckoutUrl, getCart, updateCartLine } from '@/lib/shopify/cart';

/** How long "Added" / an error stays on screen before it resets. */
const STATUS_MS = 2500;

const ADD_MESSAGES = {
  'sold-out': 'Sold out',
  'low-stock': 'Not enough stock',
  'not-found': 'Not available',
};

const LINE_MESSAGES = {
  'sold-out': 'This pack just sold out',
  'low-stock': 'Not enough stock for that quantity',
};

const CART_EVENT = 'bs:cart';

/** Tell the header (badge) and drawer that the cart changed. */
function emitCart(cart) {
  if (cart) window.dispatchEvent(new CustomEvent(CART_EVENT, { detail: cart }));
}

function readCountCookie() {
  const m = document.cookie.match(/(?:^|;\s*)bs_cart_count=(\d+)/);
  return m ? Number(m[1]) : 0;
}

const VERIFY_KEY = 'bs_cart_verified_at';
const VERIFY_EVERY_MS = 2 * 60 * 1000;

/** True at most once per VERIFY_EVERY_MS per tab session. */
function verifyDue() {
  try {
    const last = Number(sessionStorage.getItem(VERIFY_KEY) || 0);
    if (Date.now() - last < VERIFY_EVERY_MS) return false;
    sessionStorage.setItem(VERIFY_KEY, String(Date.now()));
    return true;
  } catch {
    return true; // storage blocked: still check, once per page load
  }
}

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
        emitCart(result.cart);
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

/** Item count for the bag badge: cookie on load, then live cart events. */
export function useCartCount() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const cached = readCountCookie();
    setCount(cached);
    const onCart = (e) => setCount(e.detail?.totalQuantity ?? 0);
    window.addEventListener(CART_EVENT, onCart);
    // The count cookie only changes on our own cart actions, so after a
    // checkout on Shopify it still shows the old items. When it shows
    // any, confirm with the real cart (at most every 2 minutes).
    if (cached > 0 && verifyDue()) {
      getCart()
        .then((r) => r.ok && r.cart && emitCart(r.cart))
        .catch(() => {}); // badge stays as is; the drawer re-checks on open
    }
    return () => window.removeEventListener(CART_EVENT, onCart);
  }, []);
  return count;
}

/**
 * Drawer state: loads the cart when opened, and changes line quantities
 * (0 removes). One change at a time, so taps can't race each other.
 */
export function useCartDrawer(open) {
  const [cart, setCart] = useState(null);
  const [error, setError] = useState('');
  const [loading, startLoad] = useTransition();
  const [busyLine, setBusyLine] = useState(null);
  const inFlight = useRef(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    startLoad(async () => {
      try {
        const result = await getCart();
        if (result.ok) {
          setCart(result.cart);
          emitCart(result.cart);
        } else if (result.reason !== 'disabled') {
          setError('Couldn’t load your bag. Try again in a moment.');
        } else {
          setCart({ lines: [], totalQuantity: 0, total: 0 });
        }
      } catch (err) {
        if (reloadIfStaleDeploy(err)) return;
        setError('Couldn’t load your bag. Try again in a moment.');
      }
    });
  }, [open]);

  async function setQuantity(lineId, quantity) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusyLine(lineId);
    setError('');
    try {
      const result = await updateCartLine({ lineId, quantity });
      if (result.cart) {
        setCart(result.cart);
        emitCart(result.cart);
      }
      if (!result.ok) {
        setError(LINE_MESSAGES[result.reason] ?? 'Couldn’t update your bag. Try again.');
      }
    } catch (err) {
      if (reloadIfStaleDeploy(err)) return;
      setError('Couldn’t update your bag. Try again.');
    } finally {
      inFlight.current = false;
      setBusyLine(null);
    }
  }

  return { cart, error, loading, busyLine, setQuantity };
}
