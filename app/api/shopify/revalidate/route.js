import { createHmac, timingSafeEqual } from 'node:crypto';
import { revalidateTag } from 'next/cache';
import { shopifyConfig, CATALOGUE_TAG } from '@/lib/shopify/config';
import { CONTENT_TAG } from '@/lib/shopify/content';

/**
 * Shopify webhook target. Expires cached Shopify data so admin edits
 * (price, stock, content) show on the very next request.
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

/**
 * Shopify product payloads are a few KB; anything far larger is not a
 * genuine webhook. Checked before buffering, so an unauthenticated caller
 * can't make the server hold a huge body in memory.
 */
const MAX_BODY_BYTES = 1024 * 1024;

export async function POST(request) {
  const secret = shopifyConfig.webhookSecret;
  if (!secret) return new Response('Not configured', { status: 503 });

  const declared = Number(request.headers.get('content-length') ?? 0);
  if (declared > MAX_BODY_BYTES) {
    return new Response('Payload too large', { status: 413 });
  }
  const body = await readCapped(request, MAX_BODY_BYTES);
  if (body === null) return new Response('Payload too large', { status: 413 });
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

  // { expire: 0 }: the next visitor gets fresh data, not one more stale
  // page. A sold-out or re-priced product must show as such straight away.
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  return Response.json({ revalidated: true, tags });
}

/** The body as text, or null once it passes `limit` bytes. */
async function readCapped(request, limit) {
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString('utf8');
}
