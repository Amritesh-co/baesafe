import { createHmac, timingSafeEqual } from 'node:crypto';
import { revalidateTag } from 'next/cache';
import { shopifyConfig, CATALOGUE_TAG } from '@/lib/shopify/config';
import { CONTENT_TAG } from '@/lib/shopify/content';

/**
 * Shopify webhook target. Marks cached Shopify data stale so admin edits
 * show within one request instead of waiting out the revalidate window.
 *
 * - products/*, inventory_levels/*, collections/* → catalogue
 * - metaobjects/*, articles/*, blogs/*            → site content
 *   (banners, FAQs, reviews, home videos, founders note, blog posts)
 * - anything else                                 → both
 *
 * Point the webhooks at https://baesafe.in/api/shopify/revalidate and
 * put the store's webhook signing secret in SHOPIFY_WEBHOOK_SECRET.
 */
const CATALOGUE_TOPICS = /^(products|inventory_levels|collections)\//;
const CONTENT_TOPICS = /^(metaobjects|articles|blogs)\//;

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

  const topic = (request.headers.get('x-shopify-topic') ?? '').toLowerCase();
  const tags = CATALOGUE_TOPICS.test(topic)
    ? [CATALOGUE_TAG]
    : CONTENT_TOPICS.test(topic)
      ? [CONTENT_TAG]
      : [CATALOGUE_TAG, CONTENT_TAG];

  for (const tag of tags) revalidateTag(tag, 'max');
  return Response.json({ revalidated: true, tags });
}
