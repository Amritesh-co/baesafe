import { shopifyFetch } from '@/lib/shopify/client';
import { isShopifyEnabled } from '@/lib/shopify/config';

/**
 * Uptime-monitor target: GET /api/health.
 *
 * Pages keep returning 200 from cache while Shopify is down, so checking
 * the home page can't tell you carts and checkout are broken. This makes
 * one uncached Storefront call and returns 503 when it fails. Point an
 * uptime monitor (UptimeRobot, Better Stack…) here and alert on non-200.
 */
const PING = /* GraphQL */ `
  query Health {
    shop { name }
    products(first: 1) { nodes { id } }
  }
`;

/**
 * Which forwarding headers reach the app (names only, never values), so
 * the buyer-IP header used for Shopify throttling can be confirmed on the
 * live host. See buyerIp() in lib/shopify/cart.js.
 */
const IP_HEADERS = ['x-real-ip', 'x-forwarded-for', 'cf-connecting-ip', 'true-client-ip', 'x-client-ip', 'forwarded'];

export async function GET(request) {
  const started = Date.now();
  const ipHeaders = IP_HEADERS.filter((h) => request.headers.has(h));
  if (!isShopifyEnabled()) {
    return Response.json(
      { ok: false, shopify: 'disabled' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  try {
    const data = await shopifyFetch({ query: PING, cache: 'no-store' });
    const ok = data?.products?.nodes?.length > 0;
    return Response.json(
      { ok, shopify: ok ? 'up' : 'no-products', ms: Date.now() - started, ipHeaders },
      { status: ok ? 200 : 503, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('[shopify] HEALTH_FAILED:', err);
    return Response.json(
      {
        ok: false,
        shopify: 'down',
        status: err?.details?.status ?? null,
        ms: Date.now() - started,
      },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
