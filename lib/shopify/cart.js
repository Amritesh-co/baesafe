'use server';

import { cookies, headers } from 'next/headers';
import { shopifyFetch } from '@/lib/shopify/client';
import { getLiveSellable } from '@/lib/shopify/catalogue';
import { CART_QUERY, CART_CREATE, CART_LINES_ADD } from '@/lib/shopify/queries';
import {
  isShopifyEnabled,
  CART_COOKIE,
  CART_COOKIE_MAX_AGE,
} from '@/lib/shopify/config';

/**
 * Cart Server Functions. The client only ever sends a handle and SKU —
 * the Shopify variant ID is resolved here, so a tampered request cannot
 * add merchandise that is not in the catalogue.
 *
 * Payment happens on Shopify's hosted checkout (`checkoutUrl`). The
 * Storefront API has no way to take payment on this domain.
 */

/** Cloudflare Tunnel puts the shopper's IP in cf-connecting-ip. */
async function buyerIp() {
  const h = await headers();
  return (
    h.get('cf-connecting-ip') ??
    h.get('x-forwarded-for')?.split(',')[0].trim() ??
    undefined
  );
}

async function cartRequest(query, variables) {
  return shopifyFetch({ query, variables, cache: 'no-store', buyerIp: await buyerIp() });
}

export async function addToCart({ handle, sku, quantity = 1 }) {
  if (!isShopifyEnabled()) return { ok: false, reason: 'disabled' };

  const item = await getLiveSellable(handle);
  const target = item?.variants
    ? item.variants.find((v) => v.sku === sku)
    : item;
  if (!target?.merchandiseId) return { ok: false, reason: 'not-found' };
  if (target.available === false) return { ok: false, reason: 'sold-out' };

  const lines = [{ merchandiseId: target.merchandiseId, quantity }];
  const jar = await cookies();
  const cartId = jar.get(CART_COOKIE)?.value;

  try {
    let result;
    if (cartId) {
      const data = await cartRequest(CART_LINES_ADD, { cartId, lines });
      result = data.cartLinesAdd;
    }
    // No cart yet, or the stored one expired — start a fresh cart.
    if (!result?.cart) {
      const data = await cartRequest(CART_CREATE, { lines });
      result = data.cartCreate;
    }
    if (result.userErrors?.length || !result.cart) {
      return { ok: false, reason: result.userErrors?.[0]?.message ?? 'cart-error' };
    }

    jar.set(CART_COOKIE, result.cart.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: CART_COOKIE_MAX_AGE,
    });
    return { ok: true, totalQuantity: result.cart.totalQuantity };
  } catch (err) {
    console.error('[shopify] addToCart failed:', err);
    return { ok: false, reason: 'unavailable' };
  }
}

/** The hosted-checkout URL for the current cart, or null if it is empty. */
export async function getCheckoutUrl() {
  if (!isShopifyEnabled()) return null;

  const cartId = (await cookies()).get(CART_COOKIE)?.value;
  if (!cartId) return null;

  try {
    const { cart } = await cartRequest(CART_QUERY, { cartId });
    return cart?.totalQuantity ? cart.checkoutUrl : null;
  } catch (err) {
    console.error('[shopify] getCheckoutUrl failed:', err);
    return null;
  }
}
