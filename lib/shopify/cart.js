'use server';

import { cookies, headers } from 'next/headers';
import { shopifyFetch } from '@/lib/shopify/client';
import { getLiveSellable, getCatalogue } from '@/lib/shopify/catalogue';
import { isValidQuantity } from '@/lib/cartRules';
import {
  CART_QUERY,
  CART_CREATE,
  CART_LINES_ADD,
  CART_LINES_UPDATE,
  CART_LINES_REMOVE,
} from '@/lib/shopify/queries';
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

/**
 * Item count for the bag badge. Not httpOnly, so the header can show it
 * on page load without a Shopify call; it holds no cart id or personal
 * data, only a number.
 */
const COUNT_COOKIE = 'bs_cart_count';

async function setCountCookie(n) {
  (await cookies()).set(COUNT_COOKIE, String(Math.max(0, n | 0)), {
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: CART_COOKIE_MAX_AGE,
  });
}


const IP_PATTERN = /^[0-9a-f.:]{3,45}$/i;

/**
 * The shopper's IP for Shopify's per-buyer throttling. Taken from the
 * proxy's x-real-ip (confirmed present on Hostinger's CDN, 26 Nov 2026),
 * else the first x-forwarded-for hop. cf-connecting-ip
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

  if (!isValidQuantity(quantity)) return { ok: false, reason: 'bad-quantity' };
  const qty = quantity;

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
      if (result?.userErrors?.length) {
        // An error can also mean the cart is gone (expired, or its
        // checkout was completed): Shopify then answers "The specified
        // cart does not exist." alongside an unrelated empty cart. Check:
        // a gone cart is replaced below; a live one keeps its items and
        // reports the error.
        const { cart: stillThere } = await cartRequest(CART_QUERY, { cartId });
        if (stillThere) {
          return { ok: false, reason: result.userErrors[0].message ?? 'cart-error' };
        }
        result = null;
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

    const cart = await cartView(result.cart);
    await setCountCookie(cart.totalQuantity);
    const problem = stockProblem(result.warnings);
    if (problem) return { ok: false, reason: problem, cart };
    return { ok: true, totalQuantity: result.cart.totalQuantity, cart };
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

/* ------------------------------------------------------------------ */
/* Cart drawer                                                         */
/* ------------------------------------------------------------------ */

const EMPTY_CART = { lines: [], totalQuantity: 0, total: 0, checkoutUrl: null };
const LINE_ID = /^gid:\/\/shopify\/CartLine\/[A-Za-z0-9-]{1,200}(\?[A-Za-z0-9=&_-]{0,200})?$/;

const amount = (money) => {
  const n = Number(money?.amount);
  return Number.isFinite(n) ? n : 0;
};

/**
 * What the drawer shows. Names and pack shots come from the site's own
 * catalogue (matched by handle and SKU) so the drawer looks like the
 * product pages; prices and quantities always come from Shopify's cart.
 */
async function cartView(cart) {
  if (!cart) return EMPTY_CART;
  let byHandle = new Map();
  try {
    const { products, bundles } = await getCatalogue();
    byHandle = new Map([...products, ...bundles].map((i) => [i.handle, i]));
  } catch {
    // Shopify catalogue down: fall back to Shopify's own titles/images.
  }

  const lines = (cart.lines?.nodes ?? [])
    .filter((l) => l.merchandise?.id)
    .map((l) => {
      const m = l.merchandise;
      const item = byHandle.get(m.product?.handle);
      const variant = item?.variants?.find((v) => v.sku === m.sku);
      const label = variant?.count
        ? `Pack of ${variant.count}`
        : variant?.label ?? (m.title && m.title !== 'Default Title' ? m.title : null);
      return {
        id: l.id,
        quantity: l.quantity,
        handle: m.product?.handle ?? null,
        name: item?.name ?? m.product?.title ?? 'Item',
        label,
        image: item?.images?.hero ?? m.image?.url ?? null,
        unitPrice: amount(m.price),
        mrp: m.compareAtPrice ? amount(m.compareAtPrice) : amount(m.price),
        lineTotal: amount(l.cost?.totalAmount),
        available: m.availableForSale !== false,
      };
    });

  return {
    lines,
    totalQuantity: cart.totalQuantity ?? 0,
    // Subtotal, before delivery: once Shopify knows a delivery address
    // (a signed-in or returning buyer), totalAmount already includes the
    // shipping charge, so the bag would show ₹135 + ₹49 as "Subtotal".
    total: amount(cart.cost?.subtotalAmount ?? cart.cost?.totalAmount),
    checkoutUrl: cart.checkoutUrl ?? null,
  };
}

/** The current cart for the drawer: `{ ok, cart }` or `{ ok: false, reason }`. */
export async function getCart() {
  if (!isShopifyEnabled()) return { ok: false, reason: 'disabled', cart: EMPTY_CART };
  const cartId = (await cookies()).get(CART_COOKIE)?.value;
  if (!cartId) {
    await setCountCookie(0); // keep the badge in step with the bag
    return { ok: true, cart: EMPTY_CART };
  }

  try {
    const { cart } = await cartRequest(CART_QUERY, { cartId });
    const view = await cartView(cart);
    await setCountCookie(view.totalQuantity);
    return { ok: true, cart: view };
  } catch (err) {
    console.error('[shopify] getCart failed:', err);
    return { ok: false, reason: 'unavailable', cart: null };
  }
}

/**
 * Set a line's quantity (0 removes it). The line ID is checked against
 * Shopify's format and Shopify only accepts lines of this cart, so a
 * request can't touch anyone else's cart.
 */
export async function updateCartLine({ lineId, quantity }) {
  if (!isShopifyEnabled()) return { ok: false, reason: 'disabled' };
  if (typeof lineId !== 'string' || !LINE_ID.test(lineId)) {
    return { ok: false, reason: 'bad-line' };
  }
  if (!isValidQuantity(quantity, 0)) return { ok: false, reason: 'bad-quantity' };
  const qty = quantity;

  const cartId = (await cookies()).get(CART_COOKIE)?.value;
  if (!cartId) return { ok: false, reason: 'empty', cart: EMPTY_CART };

  try {
    const result =
      qty === 0
        ? (await cartRequest(CART_LINES_REMOVE, { cartId, lineIds: [lineId] })).cartLinesRemove
        : (await cartRequest(CART_LINES_UPDATE, { cartId, lines: [{ id: lineId, quantity: qty }] }))
            .cartLinesUpdate;

    if (result.userErrors?.length || !result.cart) {
      return { ok: false, reason: result.userErrors?.[0]?.message ?? 'cart-error' };
    }
    const cart = await cartView(result.cart);
    await setCountCookie(cart.totalQuantity);
    const problem = stockProblem(result.warnings);
    return problem ? { ok: false, reason: problem, cart } : { ok: true, cart };
  } catch (err) {
    console.error('[shopify] updateCartLine failed:', err);
    return { ok: false, reason: 'unavailable' };
  }
}
