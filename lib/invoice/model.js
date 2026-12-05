/**
 * Turns a Shopify order webhook payload (orders/paid, orders/create) into
 * the plain invoice model the PDF and email use. Pure: no I/O.
 *
 * All money comes from Shopify's order, never recalculated here, so the
 * invoice always matches what the customer was charged.
 */

import { hsnForSku } from '../../data/products.js';

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

const shopMoney = (set, fallback) => num(set?.shop_money?.amount ?? fallback);

const COD_PATTERN = /cash\s*on\s*delivery|\bcod\b|cash_on_delivery/i;

/** True when the customer chose Cash on Delivery. */
export function isCashOnDelivery(order) {
  const gateways = [...(order?.payment_gateway_names ?? []), order?.gateway].filter(Boolean);
  return gateways.some((g) => COD_PATTERN.test(String(g)));
}

function address(a) {
  if (!a) return null;
  const lines = [
    [a.first_name, a.last_name].filter(Boolean).join(' ') || a.name,
    a.company,
    a.address1,
    a.address2,
    [a.city, a.province, a.zip].filter(Boolean).join(', '),
    a.country,
  ].filter((l) => l && String(l).trim());
  return { lines, phone: a.phone || null };
}

/** Indian financial year label for a date, e.g. 2026-27. */
export function financialYear(date) {
  const d = new Date(date);
  const y = d.getUTCFullYear();
  const start = d.getUTCMonth() >= 3 ? y : y - 1; // FY starts 1 April
  return `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
}

export function invoiceModel(order, { company } = {}) {
  const paidNow = ['paid', 'partially_refunded', 'refunded'].includes(order.financial_status);
  // COD shows "payment due" until Shopify marks the order paid.
  const cod = isCashOnDelivery(order) && !paidNow;
  const currency = order.currency || order.presentment_currency || 'INR';
  const created = order.processed_at || order.created_at || new Date().toISOString();
  const orderNumber = order.order_number ?? String(order.name ?? '').replace(/\D/g, '');

  const items = (order.line_items ?? []).map((li) => {
    const qty = num(li.quantity);
    const unit = num(li.price);
    const discount = num(li.total_discount);
    const tax = (li.tax_lines ?? []).reduce((s, t) => s + num(t.price), 0);
    return {
      name: li.title || li.name || 'Item',
      variant: li.variant_title && li.variant_title !== 'Default Title' ? li.variant_title : null,
      sku: li.sku || null,
      hsn: hsnForSku(li.sku),
      quantity: qty,
      unitPrice: unit,
      discount,
      tax,
      taxRate: (li.tax_lines ?? []).reduce((s, t) => s + num(t.rate), 0),
      lineTotal: unit * qty - discount,
    };
  });

  const taxLines = (order.tax_lines ?? []).map((t) => ({
    title: t.title || 'Tax',
    rate: num(t.rate),
    amount: num(t.price),
  }));

  const shipping = shopMoney(order.total_shipping_price_set, (order.shipping_lines ?? []).reduce((s, l) => s + num(l.price), 0));
  const subtotal = num(order.subtotal_price ?? order.current_subtotal_price);
  const discounts = num(order.total_discounts);
  const tax = num(order.total_tax);
  const total = num(order.total_price ?? order.current_total_price);

  return {
    invoiceNumber: `BS/${financialYear(created)}/${orderNumber}`,
    orderName: order.name || `#${orderNumber}`,
    orderId: order.id,
    date: created,
    currency,
    cod,
    paid: paidNow,
    paymentMethod: (order.payment_gateway_names ?? []).filter(Boolean).join(', ') || (cod ? 'Cash on Delivery' : 'Online payment'),
    taxesIncluded: Boolean(order.taxes_included),
    customer: {
      name:
        [order.customer?.first_name, order.customer?.last_name].filter(Boolean).join(' ') ||
        order.billing_address?.name ||
        order.shipping_address?.name ||
        'Customer',
      email: order.email || order.contact_email || order.customer?.email || null,
      phone: order.phone || order.billing_address?.phone || order.shipping_address?.phone || null,
    },
    billing: address(order.billing_address),
    shippingAddress: address(order.shipping_address),
    items,
    discountCodes: (order.discount_codes ?? []).map((d) => d.code).filter(Boolean),
    subtotal,
    discounts,
    shipping,
    taxLines,
    tax,
    total,
    company,
  };
}
