import 'server-only';
import nodemailer from 'nodemailer';

/**
 * Sends the invoice email over SMTP. Configure on the server (Hostinger →
 * baesafe.in → Node.js → Environment variables), never in code:
 *
 *   SMTP_HOST      e.g. smtp.hostinger.com
 *   SMTP_PORT      465 (SSL) or 587 (STARTTLS)
 *   SMTP_USER      the mailbox, e.g. orders@baesafe.in
 *   SMTP_PASS      that mailbox's password
 *   INVOICE_FROM   e.g. "Baesafe <orders@baesafe.in>" (defaults to SMTP_USER)
 *   INVOICE_BCC    optional: a copy of every invoice for your records
 */
export function mailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

let transport;
function getTransport() {
  // Test mode: SMTP_HOST=__file__ writes each email as an .eml file to
  // <INVOICE_DATA_DIR>/outbox instead of sending it.
  if (process.env.SMTP_HOST === '__file__') {
    return {
      async sendMail(msg) {
        const { mkdir, writeFile } = await import('node:fs/promises');
        const { join } = await import('node:path');
        const { homedir } = await import('node:os');
        const out = join(process.env.INVOICE_DATA_DIR || join(homedir(), 'baesafe-invoices'), 'outbox');
        await mkdir(out, { recursive: true });
        const built = await nodemailer.createTransport({ streamTransport: true, buffer: true }).sendMail(msg);
        const name = `${Date.now()}-${String(msg.subject).replace(/[^A-Za-z0-9]+/g, '-').slice(0, 60)}.eml`;
        await writeFile(join(out, name), built.message);
        return { messageId: built.messageId };
      },
    };
  }
  if (!transport) {
    const port = Number(process.env.SMTP_PORT || 465);
    transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      connectionTimeout: 15000,
      socketTimeout: 20000,
    });
  }
  return transport;
}

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const inr = (n) => '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function invoiceEmail(inv) {
  const status = inv.cod
    ? `Payment due on delivery: <strong>${inr(inv.total)}</strong> (Cash on Delivery).`
    : `Paid: <strong>${inr(inv.total)}</strong>. Thank you!`;
  const rows = inv.items
    .map(
      (it) =>
        `<tr><td style="padding:6px 0;color:#1b1f3b">${esc(it.name)}${it.variant ? ` <span style="color:#61667f">· ${esc(it.variant)}</span>` : ''} × ${it.quantity}</td><td style="padding:6px 0;text-align:right;color:#1b1f3b">${inr(it.lineTotal)}</td></tr>`
    )
    .join('');
  const extra = [
    inv.discounts > 0 ? ['Discount', `−${inr(inv.discounts)}`] : null,
    ['Delivery', inv.shipping > 0 ? inr(inv.shipping) : 'Free'],
  ].filter(Boolean);
  const extraRows = extra
    .map(([k, v]) => `<tr><td style="padding:6px 0;color:#61667f">${k}</td><td style="padding:6px 0;text-align:right;color:#61667f">${v}</td></tr>`)
    .join('');
  const html = `<!doctype html><html><body style="margin:0;background:#fde7ef;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fde7ef;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;padding:28px">
<tr><td><a href="https://baesafe.in"><img src="https://baesafe.in/logos/logo-blue-email.png" alt="Baesafe" width="160" style="display:block;border:0;height:auto;font-size:26px;font-weight:bold;color:#2b3fd6"></a></td></tr>
<tr><td style="padding-top:16px;font-size:16px;color:#1b1f3b">Hi ${esc(inv.customer.name.split(' ')[0])},</td></tr>
<tr><td style="padding-top:8px;font-size:14px;line-height:1.6;color:#1b1f3b">Your invoice for order <strong>${esc(inv.orderName)}</strong> is attached (${esc(inv.invoiceNumber)}). ${status}</td></tr>
<tr><td style="padding-top:16px"><table role="presentation" width="100%" style="font-size:14px;border-top:1px solid #f0c6d7;border-bottom:1px solid #f0c6d7">${rows}${extraRows}
<tr><td style="padding:10px 0;font-weight:bold;color:#2b3fd6">Total</td><td style="padding:10px 0;text-align:right;font-weight:bold;color:#2b3fd6">${inr(inv.total)}</td></tr></table></td></tr>
<tr><td style="padding-top:16px;font-size:13px;line-height:1.6;color:#61667f">Your order ships in plain, unbranded packaging. Questions? Just reply to this email or write to ${esc(inv.company.email)}.</td></tr>
<tr><td style="padding-top:16px;font-size:12px;color:#61667f">${esc(inv.company.legalName)} · baesafe.in</td></tr>
</table></td></tr></table></body></html>`;
  const text = `Hi ${inv.customer.name.split(' ')[0]},\n\nYour invoice for order ${inv.orderName} is attached (${inv.invoiceNumber}).\n${inv.cod ? `Payment due on delivery: ${inr(inv.total)} (Cash on Delivery).` : `Paid: ${inr(inv.total)}.`}\n\n${inv.items.map((it) => `- ${it.name}${it.variant ? ` (${it.variant})` : ''} x ${it.quantity}: ${inr(it.lineTotal)}`).join('\n')}\n${extra.map(([k, v]) => `${k}: ${v}`).join('\n')}\nTotal: ${inr(inv.total)}\n\nQuestions? Reply to this email or write to ${inv.company.email}.\n${inv.company.legalName} · baesafe.in\n`;
  return { subject: `Your Baesafe invoice ${inv.invoiceNumber} — order ${inv.orderName}`, html, text };
}

export async function sendInvoiceEmail(inv, pdfBytes) {
  const { subject, html, text } = invoiceEmail(inv);
  const from = process.env.INVOICE_FROM || process.env.SMTP_USER;
  const info = await getTransport().sendMail({
    from,
    to: inv.customer.email,
    bcc: process.env.INVOICE_BCC || undefined,
    replyTo: inv.company.email,
    subject,
    text,
    html,
    attachments: [
      {
        filename: `Baesafe-invoice-${inv.orderName.replace(/[^A-Za-z0-9]/g, '')}.pdf`,
        content: Buffer.from(pdfBytes),
        contentType: 'application/pdf',
      },
    ],
  });
  return info.messageId;
}
