import 'server-only';
import { company } from '@/data/products';
import { invoiceModel } from './model.js';
import { renderInvoicePdf } from './pdf.js';
import { mailConfigured, sendInvoiceEmail } from './mail.js';
import { claimOrder, releaseClaim, markSent, savePdf, savePending, listPending } from './store.js';

/**
 * One order → one invoice email, at most once. Logs use searchable
 * markers: [invoice] SENT / SKIPPED / NO_EMAIL / NOT_CONFIGURED / SEND_FAILED.
 * No customer details are logged, only order names.
 */
export async function processOrder(order, { trigger }) {
  if (!order?.id) return 'invalid';
  if (!(await claimOrder(order.id))) {
    console.log(`[invoice] SKIPPED ${order.name ?? order.id}: already sent or in progress (${trigger})`);
    return 'duplicate';
  }
  try {
    const inv = invoiceModel(order, { company });
    const pdf = await renderInvoicePdf(inv);
    await savePdf(inv.invoiceNumber, pdf);

    if (!inv.customer.email) {
      await markSent(order.id, { invoiceNumber: inv.invoiceNumber, order: inv.orderName, emailed: false, trigger });
      console.warn(`[invoice] NO_EMAIL ${inv.orderName}: order has no email; PDF saved (${inv.invoiceNumber})`);
      return 'no-email';
    }
    if (!mailConfigured()) {
      await savePending(order, 'smtp-not-configured');
      await releaseClaim(order.id);
      console.error(`[invoice] NOT_CONFIGURED ${inv.orderName}: set SMTP_HOST/SMTP_USER/SMTP_PASS; PDF saved, email queued`);
      return 'queued';
    }
    const messageId = await sendInvoiceEmail(inv, pdf);
    await markSent(order.id, { invoiceNumber: inv.invoiceNumber, order: inv.orderName, emailed: true, cod: inv.cod, trigger, messageId });
    console.log(`[invoice] SENT ${inv.orderName} ${inv.invoiceNumber} (${trigger}${inv.cod ? ', COD' : ''})`);
    return 'sent';
  } catch (err) {
    await savePending(order, err?.message ?? 'error').catch(() => {});
    await releaseClaim(order.id).catch(() => {});
    console.error(`[invoice] SEND_FAILED ${order.name ?? order.id}:`, err?.message ?? err);
    return 'failed';
  }
}

/** Retries queued emails (e.g. SMTP was down or not set up yet). */
export async function retryPending(limit = 5) {
  if (!mailConfigured()) return;
  for (const order of await listPending(limit)) {
    await processOrder(order, { trigger: 'retry' });
  }
}
