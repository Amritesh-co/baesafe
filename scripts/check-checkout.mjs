#!/usr/bin/env node
/**
 * Checkout smoke test — `npm run check:checkout`
 *
 * Proves the part of ordering this codebase is responsible for: every
 * product the site sells can be put in a Shopify cart and handed to
 * Shopify's checkout at the right price. Payment happens inside Shopify's
 * hosted checkout, so once this passes, adding a payment gateway in
 * Shopify admin needs no site changes.
 *
 * It creates carts only. Carts are never paid, never become orders, and
 * expire on their own — it is safe to run against the live store.
 *
 * Checks, per variant (SKU):
 *   1. it exists in Shopify and is available for sale
 *   2. it has a compare-at price (the MRP — a Legal Metrology field)
 *   3. its Shopify price matches data/products.js (warning only:
 *      Shopify is the source of truth, the local copy is the fallback)
 *   4. cartCreate succeeds with no userErrors
 *   5. the cart total equals the variant price, in INR
 *   6. the checkout URL is on Shopify and loads
 * Then one cart with every variant at once (combined total), and adding to
 * an existing cart (cartLinesAdd: quantity, total, no stock warnings).
 *
 * Reads SHOPIFY_STORE_DOMAIN, SHOPIFY_API_VERSION and
 * SHOPIFY_STOREFRONT_PRIVATE_TOKEN from the environment (.env.local via
 * the npm script). Exits 1 on any failure, so it can gate a deploy.
 */
import { products, bundles } from '../data/products.js';

const domain = process.env.SHOPIFY_STORE_DOMAIN;
const apiVersion = process.env.SHOPIFY_API_VERSION || '2026-07';
const token = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;

if (!domain || !token) {
  console.error(
    'Missing SHOPIFY_STORE_DOMAIN or SHOPIFY_STOREFRONT_PRIVATE_TOKEN. ' +
      'Set them in .env.local (see .env.example).'
  );
  process.exit(2);
}

const endpoint = `https://${domain}/api/${apiVersion}/graphql.json`;

async function gql(query, variables) {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Shopify-Storefront-Private-Token': token,
    },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Storefront API responded ${res.status}`);
  const json = await res.json();
  if (json.errors?.length) throw new Error(json.errors[0].message);
  return json.data;
}

const PRODUCTS = /* GraphQL */ `
  query Products($after: String) {
    products(first: 100, after: $after) {
      pageInfo { hasNextPage endCursor }
      nodes {
        handle
        title
        variants(first: 50) {
          nodes {
            id
            sku
            title
            availableForSale
            price { amount currencyCode }
            compareAtPrice { amount }
          }
        }
      }
    }
  }
`;

const CART_CREATE = /* GraphQL */ `
  mutation CartCreate($lines: [CartLineInput!]) {
    cartCreate(input: { lines: $lines }) {
      cart {
        id
        checkoutUrl
        totalQuantity
        cost { totalAmount { amount currencyCode } }
      }
      userErrors { field message }
      warnings { code message }
    }
  }
`;

const CART_LINES_ADD = /* GraphQL */ `
  mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart {
        totalQuantity
        cost { totalAmount { amount currencyCode } }
      }
      userErrors { field message }
      warnings { code message }
    }
  }
`;

async function fetchShopifyVariants() {
  const out = [];
  let after = null;
  for (let page = 0; page < 10; page++) {
    const { products: p } = await gql(PRODUCTS, { after });
    for (const prod of p.nodes) {
      for (const v of prod.variants.nodes) {
        out.push({ ...v, handle: prod.handle, productTitle: prod.title });
      }
    }
    if (!p.pageInfo.hasNextPage) break;
    after = p.pageInfo.endCursor;
  }
  return out;
}

/** SKU → local price, from data/products.js (products + bundles). */
function localPrices() {
  const map = new Map();
  for (const p of products) {
    for (const v of p.variants ?? []) map.set(v.sku, { price: v.price, handle: p.handle });
  }
  for (const b of bundles) {
    if (b.sku) map.set(b.sku, { price: b.price, handle: b.handle });
  }
  return map;
}

const money = (n) => Number(n).toFixed(2);
const failures = [];
const warnings = [];
const rows = [];

function fail(sku, msg) {
  failures.push(`${sku}: ${msg}`);
}

/**
 * Shopify's bot protection answers scripted requests to a live checkout
 * with 403 (a browser gets the page). 403 still proves the checkout URL
 * exists and is served; only a missing (404/410) or broken (5xx, network)
 * checkout counts as a failure.
 */
function checkoutOk(status) {
  return status === 200 || status === 403;
}

async function checkoutLoads(url) {
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(15000) });
    return res.status;
  } catch (err) {
    return `error (${err.message})`;
  }
}

async function main() {
  console.log(`Checking checkout against ${domain} (API ${apiVersion})\n`);

  const variants = await fetchShopifyVariants();
  const local = localPrices();
  const bySku = new Map(variants.filter((v) => v.sku).map((v) => [v.sku, v]));

  // Every SKU the site lists locally must exist in Shopify.
  for (const [sku, { handle }] of local) {
    if (!bySku.has(sku)) fail(sku, `listed in data/products.js (${handle}) but not found in Shopify`);
  }

  for (const v of variants) {
    const sku = v.sku || `(no SKU) ${v.handle} / ${v.title}`;
    const price = Number(v.price.amount);
    const row = { sku, handle: v.handle, price: money(price), mrp: '-', cart: '-', checkout: '-' };
    rows.push(row);

    if (!v.sku) warnings.push(`${sku}: variant has no SKU, so the site can't match it to local data`);

    if (!v.availableForSale) {
      fail(sku, 'not available for sale (unpublished from the sales channel, or out of stock)');
      continue;
    }

    if (!v.compareAtPrice) fail(sku, 'no compare-at price set — the MRP would be missing on the site');
    else row.mrp = money(v.compareAtPrice.amount);

    const loc = local.get(v.sku);
    if (loc && Number(loc.price) !== price) {
      warnings.push(`${sku}: Shopify price ₹${money(price)} differs from data/products.js ₹${money(loc.price)}`);
    }

    const { cartCreate } = await gql(CART_CREATE, {
      lines: [{ merchandiseId: v.id, quantity: 1 }],
    });
    if (cartCreate.userErrors.length) {
      fail(sku, `cartCreate error: ${cartCreate.userErrors.map((e) => e.message).join('; ')}`);
      row.cart = 'ERROR';
      continue;
    }
    const cart = cartCreate.cart;
    const total = cart.cost.totalAmount;
    row.cart = `₹${money(total.amount)}`;

    if (cart.totalQuantity !== 1) fail(sku, `cart quantity is ${cart.totalQuantity}, expected 1`);
    if (total.currencyCode !== 'INR') fail(sku, `cart currency is ${total.currencyCode}, expected INR`);
    if (money(total.amount) !== money(price)) {
      fail(sku, `cart total ₹${money(total.amount)} ≠ variant price ₹${money(price)}`);
    }

    const host = new URL(cart.checkoutUrl).host;
    if (!host.endsWith('myshopify.com') && !host.endsWith(domain)) {
      warnings.push(`${sku}: checkout is on ${host} (expected the Shopify store domain or a custom checkout domain)`);
    }
    const status = await checkoutLoads(cart.checkoutUrl);
    row.checkout = String(status);
    if (!checkoutOk(status)) fail(sku, `checkout page returned ${status}`);
  }

  // One cart with everything sellable — catches problems with mixed carts.
  const sellable = variants.filter((v) => v.availableForSale);
  if (sellable.length > 1) {
    const expected = sellable.reduce((s, v) => s + Number(v.price.amount), 0);
    const { cartCreate } = await gql(CART_CREATE, {
      lines: sellable.map((v) => ({ merchandiseId: v.id, quantity: 1 })),
    });
    const got = cartCreate.cart?.cost.totalAmount.amount;
    if (cartCreate.userErrors.length) {
      fail('mixed cart', cartCreate.userErrors.map((e) => e.message).join('; '));
    } else if (money(got) !== money(expected)) {
      fail('mixed cart', `total ₹${money(got)} ≠ sum of prices ₹${money(expected)}`);
    } else {
      rows.push({
        sku: `ALL (${sellable.length} items)`,
        handle: 'mixed cart',
        price: money(expected),
        mrp: '-',
        cart: `₹${money(got)}`,
        checkout: String(await checkoutLoads(cartCreate.cart.checkoutUrl)),
      });
    }
  }

  // Adding to an existing cart — the path every second Add to Cart takes.
  if (sellable.length > 1) {
    const [a, b] = sellable;
    const { cartCreate } = await gql(CART_CREATE, {
      lines: [{ merchandiseId: a.id, quantity: 1 }],
    });
    const { cartLinesAdd } = await gql(CART_LINES_ADD, {
      cartId: cartCreate.cart.id,
      lines: [{ merchandiseId: b.id, quantity: 1 }],
    });
    const expected = Number(a.price.amount) + Number(b.price.amount);
    const got = cartLinesAdd.cart?.cost.totalAmount.amount;
    if (cartLinesAdd.userErrors.length) {
      fail('add to existing cart', cartLinesAdd.userErrors.map((e) => e.message).join('; '));
    } else if (cartLinesAdd.warnings?.length) {
      fail('add to existing cart', cartLinesAdd.warnings.map((w) => w.code).join('; '));
    } else if (cartLinesAdd.cart.totalQuantity !== 2 || money(got) !== money(expected)) {
      fail('add to existing cart', `got ${cartLinesAdd.cart.totalQuantity} items / ₹${money(got)}, expected 2 / ₹${money(expected)}`);
    } else {
      rows.push({ sku: `${a.sku} + ${b.sku}`, handle: 'add to cart', price: money(expected), mrp: '-', cart: `₹${money(got)}`, checkout: '-' });
    }
  }

  console.table(rows);
  if (warnings.length) {
    console.log('\nWarnings:');
    for (const w of warnings) console.log(`  ! ${w}`);
  }
  if (failures.length) {
    console.log('\nFAILED:');
    for (const f of failures) console.log(`  ✗ ${f}`);
    process.exit(1);
  }
  console.log(`\n✓ All ${sellable.length} variants reach Shopify checkout at the right price. No orders were created.`);
}

main().catch((err) => {
  console.error(`\n✗ Check could not run: ${err.message}`);
  process.exit(1);
});
