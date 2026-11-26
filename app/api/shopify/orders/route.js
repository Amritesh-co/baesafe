import { after } from 'next/server';
import { readShopifyWebhook } from '@/lib/shopify/webhookAuth';
import { isCashOnDelivery } from '@/lib/invoice/model';
import { processOrder, retryPending } from '@/lib/invoice/send';

/**
 * Order webhooks → automatic invoice email.
 *
 *   orders/paid    prepaid orders: invoice once payment is captured
 *   orders/create  Cash on Delivery orders: invoice as soon as Shopify
 *                  confirms the order (marked "payment due on delivery")
 *
 * Each order is emailed once (a COD order later marked paid is not sent
 * again). Shopify needs a reply within 5 s, so the PDF and email are done
 * after responding; failures are queued and retried on the next order
 * webhook. Register both topics in Shopify → Settings → Notifications →
 * Webhooks with URL https://baesafe.in/api/shopify/orders.
 */
export async function POST(request) {
  const hook = await readShopifyWebhook(request, { maxBytes: 2 * 1024 * 1024 });
  if (!hook.ok) return hook.response;

  let order;
  try {
    order = JSON.parse(hook.body);
  } catch {
    return new Response('Bad JSON', { status: 400 });
  }

  const send =
    hook.topic === 'orders/paid' ||
    (hook.topic === 'orders/create' && isCashOnDelivery(order));

  if (send) {
    after(async () => {
      await processOrder(order, { trigger: hook.topic });
      await retryPending();
    });
  }
  return Response.json({ received: true, invoice: send ? 'queued' : 'not-needed' });
}
