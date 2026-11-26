import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { shopifyConfig } from '@/lib/shopify/config';

/**
 * Reads and verifies a Shopify webhook: body capped before buffering,
 * HMAC-SHA256 of the raw body with the store's webhook signing secret,
 * compared in constant time.
 *
 * Returns { ok: true, body, topic, webhookId } or { ok: false, response }.
 */
export async function readShopifyWebhook(request, { maxBytes = 1024 * 1024 } = {}) {
  const secret = shopifyConfig.webhookSecret;
  if (!secret) return { ok: false, response: new Response('Not configured', { status: 503 }) };

  const declared = Number(request.headers.get('content-length') ?? 0);
  if (declared > maxBytes) return { ok: false, response: new Response('Payload too large', { status: 413 }) };
  const body = await readCapped(request, maxBytes);
  if (body === null) return { ok: false, response: new Response('Payload too large', { status: 413 }) };

  const received = Buffer.from(request.headers.get('x-shopify-hmac-sha256') ?? '', 'base64');
  const expected = createHmac('sha256', secret).update(body).digest();
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
    return { ok: false, response: new Response('Invalid signature', { status: 401 }) };
  }

  return {
    ok: true,
    body,
    topic: (request.headers.get('x-shopify-topic') ?? '').toLowerCase(),
    webhookId: request.headers.get('x-shopify-webhook-id') ?? null,
  };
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
