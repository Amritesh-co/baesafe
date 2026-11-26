import 'server-only';
import { mkdir, open, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';

/**
 * Invoice records on the server, outside the app folder so they survive
 * deploys: INVOICE_DATA_DIR, default ~/baesafe-invoices.
 *
 *   sent/<orderId>.json     one per emailed invoice (blocks duplicates)
 *   pending/<orderId>.json  order payloads whose email failed (retried)
 *   pdf/<invoice>.pdf       a copy of every invoice generated
 */
const ROOT = process.env.INVOICE_DATA_DIR || join(homedir(), 'baesafe-invoices');
const dir = (d) => join(ROOT, d);
const safe = (s) => String(s).replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 80);

async function ensure() {
  await Promise.all(['sent', 'pending', 'pdf', 'claims'].map((d) => mkdir(dir(d), { recursive: true })));
}

/**
 * Atomically claims an order so two webhooks arriving together (Shopify
 * retries, or orders/create + orders/paid) can't both send. Returns false
 * when it was already claimed or sent.
 */
export async function claimOrder(orderId) {
  await ensure();
  const id = safe(orderId);
  try {
    await readFile(join(dir('sent'), `${id}.json`));
    return false;
  } catch {}
  try {
    const fh = await open(join(dir('claims'), `${id}.lock`), 'wx');
    await fh.close();
    return true;
  } catch {
    return false;
  }
}

export async function releaseClaim(orderId) {
  await rm(join(dir('claims'), `${safe(orderId)}.lock`), { force: true });
}

export async function markSent(orderId, record) {
  await writeFile(join(dir('sent'), `${safe(orderId)}.json`), JSON.stringify({ ...record, sentAt: new Date().toISOString() }, null, 2));
  await rm(join(dir('pending'), `${safe(orderId)}.json`), { force: true });
  await releaseClaim(orderId);
}

export async function savePdf(invoiceNumber, bytes) {
  await ensure();
  await writeFile(join(dir('pdf'), `${safe(invoiceNumber)}.pdf`), bytes);
}

export async function savePending(order, reason) {
  await ensure();
  await writeFile(join(dir('pending'), `${safe(order.id)}.json`), JSON.stringify({ reason, savedAt: new Date().toISOString(), order }));
}

export async function listPending(limit = 5) {
  await ensure();
  const files = (await readdir(dir('pending'))).filter((f) => f.endsWith('.json')).slice(0, limit);
  const out = [];
  for (const f of files) {
    try {
      out.push(JSON.parse(await readFile(join(dir('pending'), f), 'utf8')).order);
    } catch {}
  }
  return out;
}
