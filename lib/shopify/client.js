import 'server-only';
import { shopifyConfig } from '@/lib/shopify/config';

export class ShopifyError extends Error {
  constructor(message, details) {
    super(message);
    this.name = 'ShopifyError';
    this.details = details;
  }
}

/**
 * One POST to the Storefront GraphQL endpoint.
 *
 * Reads pass `tags` + `revalidate` so Next caches them (ISR); cart
 * mutations pass `cache: 'no-store'`. `buyerIp` is forwarded so Shopify's
 * bot protection throttles per shopper, not per server — required when
 * using the private token, or every shopper shares one rate limit.
 */
export async function shopifyFetch({
  query,
  variables,
  tags,
  revalidate,
  cache,
  buyerIp,
}) {
  const { domain, apiVersion, privateToken } = shopifyConfig;
  const endpoint = `https://${domain}/api/${apiVersion}/graphql.json`;

  const headers = {
    'Content-Type': 'application/json',
    'Shopify-Storefront-Private-Token': privateToken,
  };
  if (buyerIp) headers['Shopify-Storefront-Buyer-IP'] = buyerIp;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, variables }),
    ...(cache ? { cache } : { cache: 'force-cache', next: { tags, revalidate } }),
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    throw new ShopifyError(`Storefront API responded ${res.status}`, {
      status: res.status,
    });
  }

  const json = await res.json();
  if (json.errors?.length) {
    throw new ShopifyError(json.errors[0].message, json.errors);
  }
  return json.data;
}
