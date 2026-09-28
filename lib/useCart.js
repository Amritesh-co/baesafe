'use client';

import { useTransition } from 'react';
import { addToCart, getCheckoutUrl } from '@/lib/shopify/cart';

/**
 * Client-side cart hooks. They wire the existing buttons to the Shopify
 * Server Functions without changing any markup. While Shopify is
 * disabled the calls resolve to no-ops.
 */
export function useAddToCart() {
  const [pending, startTransition] = useTransition();

  function add(item, variant) {
    startTransition(async () => {
      const result = await addToCart({
        handle: item.handle,
        sku: variant?.sku ?? item.sku,
      });
      if (!result.ok && result.reason !== 'disabled') {
        console.warn('[cart] add failed:', result.reason);
      }
    });
  }

  return { add, pending };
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
