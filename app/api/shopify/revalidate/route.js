import { revalidateTag } from 'next/cache';
import { CATALOGUE_TAG } from '@/lib/shopify/config';
import { CONTENT_TAG } from '@/lib/shopify/content';
import { readShopifyWebhook } from '@/lib/shopify/webhookAuth';

/**
 * Shopify webhook target. Expires cached Shopify data so admin edits
 * (price, stock, content) show on the very next request.
 *
 * - products/*, inventory_levels/*, collections/* → catalogue
 * - metaobjects/*, articles/*, blogs/*            → site content
 *   (banners, FAQs, reviews, home videos, founders note, blog posts)
 * - anything else                                 → both
 *
 * Webhooks point at https://baesafe.in/api/shopify/revalidate, signed with
 * the store's webhook secret (SHOPIFY_WEBHOOK_SECRET). Bodies over 1 MB
 * are rejected before buffering.
 */
const CATALOGUE_TOPICS = /^(products|inventory_levels|collections)\//;
const CONTENT_TOPICS = /^(metaobjects|articles|blogs)\//;

export async function POST(request) {
  const hook = await readShopifyWebhook(request);
  if (!hook.ok) return hook.response;

  const tags = CATALOGUE_TOPICS.test(hook.topic)
    ? [CATALOGUE_TAG]
    : CONTENT_TOPICS.test(hook.topic)
      ? [CONTENT_TAG]
      : [CATALOGUE_TAG, CONTENT_TAG];

  // { expire: 0 }: the next visitor gets fresh data, not one more stale
  // page. A sold-out or re-priced product must show as such straight away.
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  return Response.json({ revalidated: true, tags });
}
