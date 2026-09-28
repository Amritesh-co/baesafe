import { createHmac, timingSafeEqual } from 'node:crypto';
import { revalidateTag } from 'next/cache';
import { shopifyConfig, CATALOGUE_TAG } from '@/lib/shopify/config';

/**
 * Shopify webhook target for products/create, products/update,
 * products/delete and inventory_levels/update. Marks the cached
 * catalogue stale so price and stock changes show within one request,
 * instead of waiting out the 5-minute revalidate window.
 *
 * Point the webhooks at https://baesafe.in/api/shopify/revalidate and
 * put the store's webhook signing secret in SHOPIFY_WEBHOOK_SECRET.
 */
export async function POST(request) {
  const secret = shopifyConfig.webhookSecret;
  if (!secret) return new Response('Not configured', { status: 503 });

  const body = await request.text();
  const received = Buffer.from(
    request.headers.get('x-shopify-hmac-sha256') ?? '',
    'base64'
  );
  const expected = createHmac('sha256', secret).update(body).digest();

  if (
    received.length !== expected.length ||
    !timingSafeEqual(received, expected)
  ) {
    return new Response('Invalid signature', { status: 401 });
  }

  revalidateTag(CATALOGUE_TAG, 'max');
  return Response.json({ revalidated: true });
}
