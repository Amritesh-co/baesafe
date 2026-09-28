import 'server-only';
import { cache } from 'react';
import { products, bundles } from '@/data/products';
import { shopifyFetch } from '@/lib/shopify/client';
import { CATALOGUE_QUERY } from '@/lib/shopify/queries';
import {
  isShopifyEnabled,
  CATALOGUE_TAG,
  CATALOGUE_REVALIDATE,
} from '@/lib/shopify/config';

/**
 * The catalogue with live commerce data merged in.
 *
 * Products are matched to Shopify by handle, variants by SKU — so the
 * Shopify store needs the same handles (ultrathin-extratime, dark-desire,
 * bubblebae, honeymoon-kit, variety-combo) and SKUs (BS-UT-P03, …) as
 * data/products.js. Nothing else has to be copied across.
 *
 * Shopify's compare-at price is read as the MRP. Set it on every variant
 * (equal to the price when there is no discount) — MRP is a Legal
 * Metrology field and must never silently disappear.
 *
 * Any failure falls back to local data, so a Shopify outage degrades to
 * "prices may be stale" rather than a broken storefront.
 */
export const getCatalogue = cache(async () => {
  const local = { products, bundles };
  if (!isShopifyEnabled()) return local;

  try {
    const data = await shopifyFetch({
      query: CATALOGUE_QUERY,
      tags: [CATALOGUE_TAG],
      revalidate: CATALOGUE_REVALIDATE,
    });
    const byHandle = new Map(data.products.nodes.map((p) => [p.handle, p]));

    return {
      products: products.map((p) => mergeProduct(p, byHandle.get(p.handle))),
      bundles: bundles.map((b) => mergeBundle(b, byHandle.get(b.handle))),
    };
  } catch (err) {
    console.error('[shopify] catalogue fetch failed, using local data:', err);
    return local;
  }
});

export async function getLiveSellable(handle) {
  const { products, bundles } = await getCatalogue();
  return (
    products.find((p) => p.handle === handle) ??
    bundles.find((b) => b.handle === handle) ??
    null
  );
}

/** Swap each local item for its live counterpart, keeping order. */
export async function withLiveData(items) {
  const { products, bundles } = await getCatalogue();
  const live = new Map([...products, ...bundles].map((i) => [i.handle, i]));
  return items.map((i) => live.get(i.handle) ?? i);
}

/* ------------------------------------------------------------------ */

const rupees = (money) => (money ? Number(money.amount) : null);

function liveFields(localPrice, sv) {
  const price = rupees(sv.price) ?? localPrice;
  return {
    price,
    mrp: rupees(sv.compareAtPrice) ?? price,
    available: sv.availableForSale,
    merchandiseId: sv.id,
  };
}

function mergeProduct(item, shopifyProduct) {
  if (!shopifyProduct) return item;
  const bySku = new Map(shopifyProduct.variants.nodes.map((v) => [v.sku, v]));

  return {
    ...item,
    available: shopifyProduct.availableForSale,
    variants: item.variants.map((v) => {
      const sv = bySku.get(v.sku);
      return sv ? { ...v, ...liveFields(v.price, sv) } : v;
    }),
  };
}

function mergeBundle(item, shopifyProduct) {
  if (!shopifyProduct) return item;
  const nodes = shopifyProduct.variants.nodes;
  const sv = nodes.find((v) => v.sku === item.sku) ?? nodes[0];
  return sv ? { ...item, ...liveFields(item.price, sv) } : item;
}
