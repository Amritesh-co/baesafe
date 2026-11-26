/** Invoice model and PDF — `npm test`. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { invoiceModel, isCashOnDelivery, financialYear } from '../../lib/invoice/model.js';
import { renderInvoicePdf } from '../../lib/invoice/pdf.js';
import { company } from '../../data/products.js';

const order = JSON.parse(await readFile(new URL('../fixtures/order-paid.json', import.meta.url), 'utf8'));

test('financial year runs April to March', () => {
  assert.equal(financialYear('2026-03-31T12:00:00Z'), '2025-26');
  assert.equal(financialYear('2026-04-01T12:00:00Z'), '2026-27');
  assert.equal(financialYear('2027-01-15T12:00:00Z'), '2026-27');
});

test('COD detection', () => {
  assert.equal(isCashOnDelivery({ payment_gateway_names: ['Cash on Delivery (COD)'] }), true);
  assert.equal(isCashOnDelivery({ payment_gateway_names: ['cash_on_delivery'] }), true);
  assert.equal(isCashOnDelivery({ gateway: 'COD' }), true);
  assert.equal(isCashOnDelivery({ payment_gateway_names: ['Razorpay'] }), false);
  assert.equal(isCashOnDelivery({}), false);
});

test('model uses Shopify amounts and line breakdown', () => {
  const inv = invoiceModel(order, { company });
  assert.equal(inv.invoiceNumber, 'BS/2026-27/1001');
  assert.equal(inv.orderName, '#1001');
  assert.equal(inv.total, 537);
  assert.equal(inv.discounts, 10);
  assert.equal(inv.shipping, 50);
  assert.equal(inv.items.length, 2);
  assert.deepEqual(inv.items.map((i) => [i.quantity, i.unitPrice, i.lineTotal]), [[1, 299, 289], [2, 99, 198]]);
  assert.equal(inv.paid, true);
  assert.equal(inv.cod, false);
  assert.equal(inv.customer.email, 'customer@example.com');
});

test('COD: payment due until Shopify marks it paid', () => {
  const cod = { ...order, payment_gateway_names: ['Cash on Delivery (COD)'], financial_status: 'pending' };
  assert.equal(invoiceModel(cod, { company }).cod, true);
  assert.equal(invoiceModel({ ...cod, financial_status: 'paid' }, { company }).cod, false);
});

test('PDF renders for normal, COD, missing data and many items', async () => {
  const variants = [
    order,
    { ...order, payment_gateway_names: ['Cash on Delivery (COD)'], financial_status: 'pending' },
    { id: 1, name: '#1', line_items: [], total_price: '0' }, // nearly empty payload
    { ...order, line_items: Array.from({ length: 40 }, (_, i) => ({ ...order.line_items[i % 2], title: `Item ${i} ${'very long name '.repeat(3)}` })) },
  ];
  for (const o of variants) {
    const bytes = await renderInvoicePdf(invoiceModel(o, { company }));
    assert.ok(bytes.length > 5000);
    assert.equal(Buffer.from(bytes.slice(0, 5)).toString(), '%PDF-');
  }
});
