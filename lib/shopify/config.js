import 'server-only';

/**
 * Shopify Storefront API settings, read from the environment.
 *
 * Every request goes through the server with the PRIVATE token, so no
 * token ever reaches the browser and nothing here is NEXT_PUBLIC_.
 *
 * Shopify stays off until SHOPIFY_ENABLED=true AND a domain and token are
 * set. While it is off the site renders purely from data/products.js,
 * exactly as it did before the integration existed.
 */
export const shopifyConfig = {
  enabled: process.env.SHOPIFY_ENABLED === 'true',
  domain: process.env.SHOPIFY_STORE_DOMAIN,
  apiVersion: process.env.SHOPIFY_API_VERSION || '2026-07',
  privateToken: process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN,
  webhookSecret: process.env.SHOPIFY_WEBHOOK_SECRET,
};

export function isShopifyEnabled() {
  return Boolean(
    shopifyConfig.enabled && shopifyConfig.domain && shopifyConfig.privateToken
  );
}

/** Cache tag on every catalogue read — the revalidation webhook busts it. */
export const CATALOGUE_TAG = 'shopify-catalogue';

/** Seconds before cached prices/stock are refetched in the background. */
export const CATALOGUE_REVALIDATE = 300;

/** Shopify carts expire ~10 days after their last update. */
export const CART_COOKIE = 'bs_cart';
export const CART_COOKIE_MAX_AGE = 60 * 60 * 24 * 10;
