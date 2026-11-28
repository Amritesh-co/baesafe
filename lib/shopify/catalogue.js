import 'server-only';
import { cache } from 'react';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { products, bundles, brandImages } from '@/data/products';
import { packCount } from '@/lib/cartRules';
import { shopifyFetch } from '@/lib/shopify/client';
import { CATALOGUE_QUERY, CATALOGUE_PAGE_SIZE } from '@/lib/shopify/queries';
import {
  isShopifyEnabled,
  CATALOGUE_TAG,
  CATALOGUE_REVALIDATE,
} from '@/lib/shopify/config';

/**
 * The catalogue, driven by Shopify with data/products.js as the fallback.
 *
 * What the team can do from Shopify admin, with no code change:
 *
 *  - Change price / MRP / stock of a known product. Products are matched
 *    by handle (ultrathin-extratime, dark-desire, bubblebae,
 *    honeymoon-kit, variety-combo), variants by SKU (BS-UT-P03, …). Known
 *    products keep their rich local copy, claims, specs and imagery.
 *
 *  - ADD a product. Anything published to the storefront's sales channel
 *    that is not in data/products.js gets a card in /shop and its own
 *    page at /shop/<handle>, built from the Shopify title, description,
 *    images and variants. Tag it `kit`, `bundle` or `combo` to list it
 *    under "Kits & Combos"; tag it with a category slug (`condoms`,
 *    `best-sellers`, `lubes`, `toys`, …) to list it on that category page.
 *    Tag it `quality-5x` to show the 5X quality-check section on its page.
 *    A variant's pack size is read from an option/title like "3 Pack",
 *    "Pack of 10" or "10 pcs" (used for per-condom pricing).
 *
 *  - REMOVE a product. Unpublish it from the sales channel (or tag it
 *    `hidden`) and it disappears from listings, and its page 404s.
 *    Guard: if Shopify returns no products at all (empty or misconfigured
 *    store), nothing is hidden and the local catalogue is shown instead.
 *
 * Shopify's compare-at price is read as the MRP. Set it on every variant
 * (equal to the price when there is no discount) — MRP is a Legal
 * Metrology field and must never silently disappear, so a missing
 * compare-at price falls back to the selling price, never to nothing.
 *
 * A Shopify outage at runtime serves the last catalogue Shopify returned
 * (see the catch below); local data is used only when Shopify is switched
 * off, the store returns no products, or Shopify fails during a build.
 */
export const getCatalogue = cache(async () => {
  const local = { products, bundles };
  if (!isShopifyEnabled()) return local;

  try {
    const nodes = await fetchAllProducts();
    // Guard: an empty (or misconfigured) store must never wipe the site.
    if (!nodes.length) {
      console.warn('[shopify] catalogue returned no products, using local data');
      return local;
    }

    const visible = nodes.filter((p) => !hasTag(p, HIDE_TAGS));
    const byHandle = new Map(visible.map((p) => [p.handle, p]));
    const localHandles = new Set([...products, ...bundles].map((i) => i.handle));

    // Local items keep their order; ones missing from Shopify were removed
    // by the team and are dropped.
    const liveProducts = products
      .filter((p) => byHandle.has(p.handle))
      .map((p) => mergeProduct(p, byHandle.get(p.handle)));
    const liveBundles = bundles
      .filter((b) => byHandle.has(b.handle))
      .map((b) => mergeBundle(b, byHandle.get(b.handle)));

    // Shopify-only products, in Shopify's order, appended after local ones.
    for (const sp of visible) {
      if (localHandles.has(sp.handle)) continue;
      const item = fromShopify(sp);
      if (!item) continue;
      (item.listAsKit ? liveBundles : liveProducts).push(item);
    }

    const live = { products: liveProducts, bundles: liveBundles };
    rememberLastGood(live);
    return live;
  } catch (err) {
    // While building, a Shopify hiccup must not fail the deploy: build
    // from local data.
    if (process.env.NEXT_PHASE === 'phase-production-build') {
      console.error('[shopify] CATALOGUE_FALLBACK during build, using local data:', err);
      return local;
    }
    // At runtime, use the last catalogue Shopify actually returned (live
    // prices, removed products still removed). Local data would show stale
    // prices and 404 Shopify-only products. Tested: without this, a webhook
    // that expires the cache during an outage turns pages into 500s.
    const lastGood = await readLastGood();
    if (lastGood) {
      console.error('[shopify] CATALOGUE_UNAVAILABLE, serving last good catalogue:', err);
      return lastGood;
    }
    console.error('[shopify] CATALOGUE_UNAVAILABLE and no last good copy:', err);
    throw err;
  }
});

/* ------------------------------------------------------------------ */
/* Last good catalogue (outage fallback)                               */
/* ------------------------------------------------------------------ */

// In memory for this process, plus a file so it survives a restart.
const LAST_GOOD_FILE = join(process.cwd(), '.next', 'cache', 'baesafe-last-catalogue.json');
let lastGoodMemory = null;

function rememberLastGood(catalogue) {
  lastGoodMemory = catalogue;
  // Written at build time too, so a fresh deploy has a fallback before its
  // first runtime fetch. Temp file + rename: build workers and requests may
  // write at once, and a reader must never see half a file.
  const tmp = `${LAST_GOOD_FILE}.${process.pid}.${Date.now()}.tmp`;
  mkdir(dirname(LAST_GOOD_FILE), { recursive: true })
    .then(() => writeFile(tmp, JSON.stringify(catalogue)))
    .then(() => rename(tmp, LAST_GOOD_FILE))
    .catch(() => {}); // best effort; memory copy still works
}

async function readLastGood() {
  if (lastGoodMemory) return lastGoodMemory;
  try {
    lastGoodMemory = JSON.parse(await readFile(LAST_GOOD_FILE, 'utf8'));
    return lastGoodMemory;
  } catch {
    return null;
  }
}

export async function getLiveSellable(handle) {
  const { products, bundles } = await getCatalogue();
  return (
    products.find((p) => p.handle === handle) ??
    bundles.find((b) => b.handle === handle) ??
    null
  );
}

/** Every handle that should have a PDP right now. */
export async function getLiveHandles() {
  const { products, bundles } = await getCatalogue();
  return [...products, ...bundles].map((i) => i.handle);
}

/**
 * Swap each local item for its live counterpart, keeping order. Items the
 * team removed from Shopify are dropped (when Shopify is off or failing,
 * the catalogue is the local one, so nothing is dropped).
 */
export async function withLiveData(items) {
  const { products, bundles } = await getCatalogue();
  const live = new Map([...products, ...bundles].map((i) => [i.handle, i]));
  return items.map((i) => live.get(i.handle)).filter(Boolean);
}

/**
 * A category's items: its local list (live, minus removed products) plus
 * any Shopify product tagged — or typed — with the category's slug or
 * label (e.g. tag `lubes` or "Lubes").
 */
export async function getCategoryItems(category) {
  const items = await withLiveData(category.items);
  const { products, bundles } = await getCatalogue();
  const keys = new Set([slugify(category.slug), slugify(category.label)]);
  const have = new Set(items.map((i) => i.handle));

  const tagged = [...products, ...bundles].filter(
    (i) => !have.has(i.handle) && i.categoryKeys?.some((k) => keys.has(k))
  );
  return [...items, ...tagged];
}

/* ------------------------------------------------------------------ */
/* Fetch                                                               */
/* ------------------------------------------------------------------ */

/** Hard stop on pagination: 5 × 100 products is far beyond this range. */
const MAX_PAGES = 5;

async function fetchAllProducts() {
  const nodes = [];
  let after = null;

  for (let page = 0; page < MAX_PAGES; page++) {
    const data = await shopifyFetch({
      query: CATALOGUE_QUERY,
      variables: { first: CATALOGUE_PAGE_SIZE, after },
      tags: [CATALOGUE_TAG],
      revalidate: CATALOGUE_REVALIDATE,
    });
    const conn = data?.products;
    if (!conn || !Array.isArray(conn.nodes)) {
      throw new Error('Catalogue response had no products connection');
    }
    nodes.push(...conn.nodes.filter((n) => n?.handle));
    if (!conn.pageInfo?.hasNextPage || !conn.pageInfo.endCursor) break;
    after = conn.pageInfo.endCursor;
  }
  return nodes;
}

/* ------------------------------------------------------------------ */
/* Merge — products that exist locally                                 */
/* ------------------------------------------------------------------ */

const rupees = (money) => {
  if (!money) return null;
  const n = Number(money.amount);
  return Number.isFinite(n) ? n : null;
};

function liveFields(localPrice, sv) {
  const price = rupees(sv.price) ?? localPrice;
  return {
    price,
    mrp: rupees(sv.compareAtPrice) ?? price,
    available: sv.availableForSale,
    merchandiseId: sv.id,
  };
}

/**
 * Local variants are matched to Shopify by SKU. Shopify is the source of
 * truth for which packs exist:
 *  - a local pack whose SKU is gone from Shopify is dropped (it can't be
 *    added to a cart anyway);
 *  - a pack added in Shopify (new SKU) is appended, built from Shopify.
 * If nothing matches at all (SKUs not set up yet), the local packs stay,
 * so a half-configured product never loses its buy box.
 */
function mergeProduct(item, shopifyProduct) {
  const nodes = shopifyProduct.variants?.nodes ?? [];
  const bySku = new Map(nodes.filter((v) => v.sku).map((v) => [v.sku, v]));
  const localSkus = new Set(item.variants.map((v) => v.sku));

  const matched = item.variants
    .filter((v) => bySku.has(v.sku))
    .map((v) => ({ ...v, ...liveFields(v.price, bySku.get(v.sku)) }));

  if (!matched.length) {
    console.warn(`[shopify] ${item.handle}: no variant SKUs match Shopify, showing local packs`);
    return {
      ...item,
      available: shopifyProduct.availableForSale,
      updatedAt: shopifyProduct.updatedAt ?? null,
      categoryKeys: categoryKeys(shopifyProduct),
    };
  }

  const dropped = item.variants.filter((v) => !bySku.has(v.sku));
  if (dropped.length) {
    console.warn(
      `[shopify] ${item.handle}: hiding packs not in Shopify: ${dropped.map((v) => v.sku).join(', ')}`
    );
  }

  const added = nodes
    .filter((sv) => !localSkus.has(sv.sku))
    .map(mapVariant)
    .filter(Boolean);

  return {
    ...item,
    available: shopifyProduct.availableForSale,
    updatedAt: shopifyProduct.updatedAt ?? null,
    categoryKeys: categoryKeys(shopifyProduct),
    variants: [...matched, ...added],
  };
}

function mergeBundle(item, shopifyProduct) {
  const nodes = shopifyProduct.variants?.nodes ?? [];
  const sv = nodes.find((v) => v.sku === item.sku) ?? nodes[0];
  const merged = {
    ...item,
    updatedAt: shopifyProduct.updatedAt ?? null,
    categoryKeys: categoryKeys(shopifyProduct),
  };
  return sv ? { ...merged, ...liveFields(item.price, sv) } : merged;
}

/* ------------------------------------------------------------------ */
/* Map — products that exist only in Shopify                           */
/* ------------------------------------------------------------------ */

const HIDE_TAGS = new Set(['hidden', 'hide', 'hide-from-site']);
const KIT_TAGS = new Set(['kit', 'kits', 'bundle', 'bundles', 'combo', 'combos']);
const QUALITY_TAGS = new Set(['quality-5x', '5x-quality-check']);

function slugify(s) {
  return String(s ?? '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function categoryKeys(sp) {
  return [...(sp.tags ?? []), sp.productType].map(slugify).filter(Boolean);
}

function hasTag(sp, set) {
  return categoryKeys(sp).some((k) => set.has(k));
}

function mapVariant(sv) {
  const price = rupees(sv.price);
  if (price === null) return null;
  const count = packCount(sv);
  const title = sv.title && sv.title !== 'Default Title' ? sv.title : null;

  return {
    // SKU can be blank in Shopify; the variant ID is unique and stable.
    sku: sv.sku || sv.id,
    count,
    label: count ? null : title || 'Standard',
    price,
    // MRP never disappears: compare-at, else the selling price.
    mrp: rupees(sv.compareAtPrice) ?? price,
    available: sv.availableForSale,
    merchandiseId: sv.id,
  };
}

function splitCopy(description) {
  const text = String(description ?? '').replace(/\s+/g, ' ').trim();
  if (!text) return { hero: null, support: null };

  const m = text.match(/^(.+?[.!?])(\s|$)/);
  let hero = m ? m[1] : text;
  if (hero.length > 160) {
    hero = `${hero.slice(0, 157).replace(/\s+\S*$/, '')}…`;
  }
  const rest = text.slice(m ? m[1].length : text.length).trim();
  const support = rest
    ? rest.length > 600
      ? `${rest.slice(0, 597).replace(/\s+\S*$/, '')}…`
      : rest
    : null;

  return { hero, support };
}

function mapImages(sp) {
  const urls = [
    sp.featuredImage?.url,
    ...(sp.images?.nodes ?? []).map((i) => i?.url),
    ...(sp.variants?.nodes ?? []).map((v) => v.image?.url),
  ].filter(Boolean);
  const gallery = [...new Set(urls)];
  const hero = gallery[0] ?? brandImages.rangeHero;

  return { hero, gallery: gallery.length ? gallery : [hero] };
}

/**
 * Build a storefront item with the same shape as the entries in
 * data/products.js. Optional fields get safe empty values so every
 * component renders: no specs (spec table hidden), no claims, no theme
 * (the standard, un-themed PDP) and the neutral `kit` line colours.
 */
function fromShopify(sp) {
  const variants = (sp.variants?.nodes ?? []).map(mapVariant).filter(Boolean);
  if (!variants.length) return null;

  const { hero, support } = splitCopy(sp.description);

  return {
    id: sp.handle,
    handle: sp.handle,
    shopifyId: sp.id,
    updatedAt: sp.updatedAt ?? null,
    source: 'shopify',
    line: 'kit',
    name: sp.title || sp.handle,
    shortName: sp.title || sp.handle,
    subtitle: sp.productType || null,
    tagline: null,
    hero,
    support,
    descriptionHtml: sp.descriptionHtml || null,
    accentWord: null,
    pillars: [],
    features: [],
    specs: null,
    claims: [],
    ultraThin: false,
    safetyNote: null,
    images: mapImages(sp),
    creativeGap: true,
    theme: null,
    wordmark: null,
    pillarIcons: [],
    packClaims: [],
    qualityChecked: hasTag(sp, QUALITY_TAGS),
    tags: sp.tags ?? [],
    categoryKeys: categoryKeys(sp),
    listAsKit: hasTag(sp, KIT_TAGS),
    available: sp.availableForSale,
    variants,
  };
}
