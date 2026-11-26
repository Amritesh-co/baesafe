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

export async function GET() {
  const started = Date.now();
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
      { ok, shopify: ok ? 'up' : 'no-products', ms: Date.now() - started },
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
