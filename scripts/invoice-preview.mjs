#!/usr/bin/env node
/**
 * Invoice preview — `npm run invoice:preview [order.json] [--cod]`
 * Renders the invoice PDF for a sample (or given) Shopify order payload to
 * invoice-preview.pdf, without sending anything.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { company } from '../data/products.js';
import { invoiceModel } from '../lib/invoice/model.js';
import { renderInvoicePdf } from '../lib/invoice/pdf.js';

const file = process.argv.find((a) => a.endsWith('.json')) ?? 'tests/fixtures/order-paid.json';
const order = JSON.parse(await readFile(file, 'utf8'));
if (process.argv.includes('--cod')) {
  order.payment_gateway_names = ['Cash on Delivery (COD)'];
  order.financial_status = 'pending';
}
const pdf = await renderInvoicePdf(invoiceModel(order, { company }));
const out = process.argv.includes('--cod') ? 'invoice-preview-cod.pdf' : 'invoice-preview.pdf';
await writeFile(out, pdf);
console.log(`Wrote ${out} (${pdf.length} bytes)`);
