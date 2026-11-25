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

/** Most packs anyone needs in one add; Shopify sets no maximum itself. */
const MAX_QUANTITY = 10;

const IP_PATTERN = /^[0-9a-f.:]{3,45}$/i;

/**
 * The shopper's IP for Shopify's per-buyer throttling. Taken from the
 * proxy's x-real-ip, else the first x-forwarded-for hop. cf-connecting-ip
 * is NOT trusted: the site is not behind Cloudflare, so any client could
 * set it and dodge the throttle.
 */
async function buyerIp() {
  const h = await headers();
  const ip =
    h.get('x-real-ip')?.trim() ?? h.get('x-forwarded-for')?.split(',')[0].trim();
  return ip && IP_PATTERN.test(ip) ? ip : undefined;
}

async function cartRequest(query, variables) {
  return shopifyFetch({ query, variables, cache: 'no-store', buyerIp: await buyerIp() });
}

/** Shopify keeps the line but flags it; tell the shopper instead of "Added". */
function stockProblem(warnings) {
  const codes = new Set((warnings ?? []).map((w) => w.code));
  if (codes.has('MERCHANDISE_OUT_OF_STOCK')) return 'sold-out';
  if (codes.has('MERCHANDISE_NOT_ENOUGH_STOCK')) return 'low-stock';
  return null;
}

export async function addToCart({ handle, sku, quantity = 1 }) {
  if (!isShopifyEnabled()) return { ok: false, reason: 'disabled' };

  const qty = Number(quantity);
  if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QUANTITY) {
    return { ok: false, reason: 'bad-quantity' };
  }

  let item;
  try {
    item = await getLiveSellable(handle);
  } catch {
    return { ok: false, reason: 'unavailable' }; // Shopify unreachable
  }
  const target = item?.variants
    ? item.variants.find((v) => v.sku === sku)
    : item;
  if (!target) return { ok: false, reason: 'not-found' };
  // Known product but no Shopify ID: the catalogue is on its local
  // fallback because Shopify is unreachable. Temporary, so "try again".
  if (!target.merchandiseId) return { ok: false, reason: 'unavailable' };
  if (target.available === false) return { ok: false, reason: 'sold-out' };

  const lines = [{ merchandiseId: target.merchandiseId, quantity: qty }];
  const jar = await cookies();
  const cartId = jar.get(CART_COOKIE)?.value;

  try {
    let result;
    if (cartId) {
      const data = await cartRequest(CART_LINES_ADD, { cartId, lines });
      result = data.cartLinesAdd;
      // A real error on a live cart: report it and keep the cart (and its
      // items). Only a cart Shopify no longer knows (null cart, no errors)
      // is replaced below.
      if (!result?.cart && result?.userErrors?.length) {
        return { ok: false, reason: result.userErrors[0].message ?? 'cart-error' };
      }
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

    const problem = stockProblem(result.warnings);
    if (problem) return { ok: false, reason: problem };
    return { ok: true, totalQuantity: result.cart.totalQuantity };
  } catch (err) {
    console.error('[shopify] addToCart failed:', err);
    return { ok: false, reason: 'unavailable' };
  }
}

/**
 * Where the cart button should go: `{ url }` for Shopify's checkout, or
 * `{ reason }` — 'empty' (no cart, expired, or nothing in it),
 * 'unavailable' (Shopify unreachable) or 'disabled'.
 */
export async function getCheckoutUrl() {
  if (!isShopifyEnabled()) return { reason: 'disabled' };

  const cartId = (await cookies()).get(CART_COOKIE)?.value;
  if (!cartId) return { reason: 'empty' };

  try {
    const { cart } = await cartRequest(CART_QUERY, { cartId });
    return cart?.totalQuantity ? { url: cart.checkoutUrl } : { reason: 'empty' };
  } catch (err) {
    console.error('[shopify] getCheckoutUrl failed:', err);
    return { reason: 'unavailable' };
  }
}
