import { PDFDocument, rgb } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { LOGO_PNG, LOGO_SIZE, FONT_TTF } from './assets.js';

/**
 * A4 invoice PDF: pastel pink page, official blue Baesafe logo, items with
 * quantity and price breakdown, totals, payment status. Input is the model
 * from lib/invoice/model.js. Returns a Uint8Array.
 */
const A4 = [595.28, 841.89];
const M = 42; // page margin

const PINK = rgb(0.992, 0.906, 0.937); // #FDE7EF pastel pink
const PANEL = rgb(1, 0.973, 0.984); // near-white pink panel
const LINE = rgb(0.937, 0.776, 0.843); // soft pink rule
const BLUE = rgb(0.169, 0.247, 0.839); // #2B3FD6 cobalt, matches the logo
const INK = rgb(0.106, 0.122, 0.231); // #1B1F3B
const MUTED = rgb(0.38, 0.4, 0.5);
const GREEN = rgb(0.067, 0.475, 0.255);
const AMBER = rgb(0.69, 0.4, 0.02);

const money = (n, cur = 'INR') =>
  (cur === 'INR' ? '₹' : `${cur} `) +
  Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const dateIN = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });

export async function renderInvoicePdf(inv) {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const font = await pdf.embedFont(Buffer.from(FONT_TTF, 'base64'), { subset: true });
  const logo = await pdf.embedPng(Buffer.from(LOGO_PNG, 'base64'));

  pdf.setTitle(`Invoice ${inv.invoiceNumber}`);
  pdf.setAuthor(inv.company.legalName);
  pdf.setSubject(`Baesafe order ${inv.orderName}`);
  pdf.setCreator('baesafe.in');

  let page;
  let y;
  const width = (t, s) => font.widthOfTextAtSize(String(t), s);

  const text = (t, x, yy, { size = 10, color = INK, bold = false, align = 'left' } = {}) => {
    const s = String(t ?? '');
    const w = width(s, size);
    const xx = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
    page.drawText(s, { x: xx, y: yy, size, font, color });
    // Geist ships one weight; a second pass offset by a hair reads as bold.
    if (bold) page.drawText(s, { x: xx + 0.35, y: yy, size, font, color });
    return w;
  };

  const wrap = (t, maxW, size) => {
    const words = String(t ?? '').split(/\s+/);
    const lines = [];
    let line = '';
    for (const w of words) {
      const next = line ? `${line} ${w}` : w;
      if (width(next, size) <= maxW || !line) line = next;
      else {
        lines.push(line);
        line = w;
      }
    }
    if (line) lines.push(line);
    return lines;
  };

  const newPage = () => {
    page = pdf.addPage(A4);
    page.drawRectangle({ x: 0, y: 0, width: A4[0], height: A4[1], color: PINK });
    y = A4[1] - M;
  };

  // ---------- Header ----------
  newPage();
  const logoW = 200;
  const logoH = (LOGO_SIZE.height / LOGO_SIZE.width) * logoW;
  page.drawImage(logo, { x: M, y: y - logoH, width: logoW, height: logoH });

  const right = A4[0] - M;
  const title = inv.company.gstin ? 'TAX INVOICE' : 'INVOICE';
  text(title, right, y - 18, { size: 22, color: BLUE, bold: true, align: 'right' });
  text(`Invoice no. ${inv.invoiceNumber}`, right, y - 36, { size: 10, align: 'right' });
  text(`Date: ${dateIN(inv.date)}`, right, y - 50, { size: 10, align: 'right' });
  text(`Order: ${inv.orderName}`, right, y - 64, { size: 10, align: 'right' });

  y -= Math.max(logoH, 70) + 18;

  // Seller
  const c = inv.company;
  text(c.legalName, M, y, { size: 11, bold: true });
  y -= 14;
  for (const line of wrap(c.address, 300, 9)) {
    text(line, M, y, { size: 9, color: MUTED });
    y -= 12;
  }
  text(`${c.email} · ${c.phones?.[0] ?? ''}`, M, y, { size: 9, color: MUTED });
  y -= 12;
  if (c.gstin) {
    text(`GSTIN: ${c.gstin}`, M, y, { size: 9, color: MUTED });
    y -= 12;
  }
  text('baesafe.in', M, y, { size: 9, color: BLUE });
  y -= 22;

  // ---------- Bill to / Ship to ----------
  const colW = (A4[0] - 2 * M - 16) / 2;
  const block = (label, x, addr, extra) => {
    let yy = y;
    text(label, x, yy, { size: 9, color: BLUE, bold: true });
    yy -= 14;
    const lines = [...(addr?.lines ?? []), ...extra].filter(Boolean);
    for (const l of lines) {
      for (const w of wrap(l, colW, 9.5)) {
        text(w, x, yy, { size: 9.5 });
        yy -= 12.5;
      }
    }
    return yy;
  };
  const billEnd = block('BILL TO', M, inv.billing ?? { lines: [inv.customer.name] }, [
    inv.customer.email,
    inv.customer.phone || inv.billing?.phone,
  ]);
  const shipEnd = block('SHIP TO', M + colW + 16, inv.shippingAddress, [inv.shippingAddress?.phone]);
  y = Math.min(billEnd, shipEnd) - 14;

  // ---------- Items table ----------
  const cols = {
    n: M + 10,
    item: M + 30,
    qty: A4[0] - M - 250,
    unit: A4[0] - M - 175,
    disc: A4[0] - M - 95,
    amt: A4[0] - M - 10,
  };
  const itemW = cols.qty - cols.item - 30;

  const tableHeader = () => {
    page.drawRectangle({ x: M, y: y - 8, width: A4[0] - 2 * M, height: 24, color: BLUE });
    const hy = y;
    text('#', cols.n, hy, { size: 9, color: rgb(1, 1, 1), bold: true });
    text('Item', cols.item, hy, { size: 9, color: rgb(1, 1, 1), bold: true });
    text('Qty', cols.qty, hy, { size: 9, color: rgb(1, 1, 1), bold: true, align: 'right' });
    text('Unit price', cols.unit, hy, { size: 9, color: rgb(1, 1, 1), bold: true, align: 'right' });
    text('Discount', cols.disc, hy, { size: 9, color: rgb(1, 1, 1), bold: true, align: 'right' });
    text('Amount', cols.amt, hy, { size: 9, color: rgb(1, 1, 1), bold: true, align: 'right' });
    y -= 26;
  };
  tableHeader();

  inv.items.forEach((it, i) => {
    const nameLines = wrap(it.name, itemW, 10);
    const sub = [it.variant, it.sku && `SKU ${it.sku}`, it.hsn && `HSN ${it.hsn}`].filter(Boolean).join(' · ');
    const rowH = nameLines.length * 13 + (sub ? 12 : 0) + 12;
    if (y - rowH < 230) {
      newPage();
      tableHeader();
    }
    page.drawRectangle({ x: M, y: y - rowH + 10, width: A4[0] - 2 * M, height: rowH, color: i % 2 ? PANEL : rgb(1, 1, 1) });
    let ry = y - 4;
    text(String(i + 1), cols.n, ry, { size: 10, color: MUTED });
    nameLines.forEach((l, k) => text(l, cols.item, ry - k * 13, { size: 10, bold: k === 0 }));
    if (sub) text(sub, cols.item, ry - nameLines.length * 13, { size: 8.5, color: MUTED });
    text(String(it.quantity), cols.qty, ry, { size: 10, align: 'right' });
    text(money(it.unitPrice, inv.currency), cols.unit, ry, { size: 10, align: 'right' });
    text(it.discount ? `−${money(it.discount, inv.currency)}` : '—', cols.disc, ry, { size: 10, align: 'right', color: it.discount ? GREEN : MUTED });
    text(money(it.lineTotal, inv.currency), cols.amt, ry, { size: 10, align: 'right' });
    y -= rowH;
  });
  page.drawLine({ start: { x: M, y: y + 6 }, end: { x: A4[0] - M, y: y + 6 }, thickness: 1, color: LINE });
  y -= 14;

  // ---------- Totals ----------
  if (y < 230) newPage();
  const labelX = A4[0] - M - 210;
  const valX = A4[0] - M - 10;
  const row = (label, value, opts = {}) => {
    text(label, labelX, y, { size: 10, color: opts.color ?? MUTED, bold: opts.bold });
    text(value, valX, y, { size: 10, align: 'right', color: opts.color ?? INK, bold: opts.bold });
    y -= 16;
  };
  row('Subtotal', money(inv.subtotal + inv.discounts, inv.currency));
  if (inv.discounts) row(`Discount${inv.discountCodes.length ? ` (${inv.discountCodes.join(', ')})` : ''}`, `−${money(inv.discounts, inv.currency)}`, { color: GREEN });
  row('Shipping', inv.shipping ? money(inv.shipping, inv.currency) : 'Free');
  if (inv.taxesIncluded) {
    for (const t of inv.taxLines) row(`Includes ${t.title}${t.rate ? ` (${+(t.rate * 100).toFixed(2)}%)` : ''}`, money(t.amount, inv.currency));
  } else {
    for (const t of inv.taxLines) row(`${t.title}${t.rate ? ` (${+(t.rate * 100).toFixed(2)}%)` : ''}`, money(t.amount, inv.currency));
  }
  y -= 16;
  page.drawRectangle({ x: labelX - 12, y: y - 10, width: valX - labelX + 22, height: 30, color: BLUE });
  text('Total', labelX, y, { size: 12, color: rgb(1, 1, 1), bold: true });
  text(money(inv.total, inv.currency), valX, y, { size: 13, color: rgb(1, 1, 1), bold: true, align: 'right' });
  y -= 34;
  if (inv.taxesIncluded) {
    text('Prices are MRP inclusive of all taxes.', valX, y, { size: 8.5, color: MUTED, align: 'right' });
    y -= 18;
  }

  // ---------- Payment status ----------
  const status = inv.cod
    ? { label: `PAYMENT DUE ON DELIVERY: ${money(inv.total, inv.currency)}`, sub: 'Cash on Delivery — please keep the exact amount ready.', color: AMBER }
    : inv.paid
      ? { label: 'PAID', sub: `Paid via ${inv.paymentMethod}.`, color: GREEN }
      : { label: 'PAYMENT PENDING', sub: inv.paymentMethod, color: AMBER };
  page.drawRectangle({ x: M, y: y - 26, width: 300, height: 40, color: rgb(1, 1, 1), borderColor: status.color, borderWidth: 1.2 });
  text(status.label, M + 12, y - 4, { size: 11, color: status.color, bold: true });
  text(status.sub, M + 12, y - 18, { size: 8.5, color: MUTED });
  y -= 56;

  // ---------- Footer ----------
  const fy = Math.min(y, 120);
  page.drawLine({ start: { x: M, y: fy }, end: { x: A4[0] - M, y: fy }, thickness: 0.8, color: LINE });
  text('Thank you for choosing Baesafe. Be Safe With Baesafe.', M, fy - 16, { size: 10, color: BLUE, bold: true });
  const notes = [
    'Shipped in plain, unbranded packaging. Intimate products cannot be returned once opened, for hygiene reasons.',
    `Damaged or incorrect item? Write to ${c.email} within 24 hours of delivery with photos and your order number.`,
    'This is a computer-generated invoice and needs no signature.',
  ];
  let ny = fy - 32;
  for (const n of notes) {
    for (const l of wrap(n, A4[0] - 2 * M, 8.5)) {
      text(l, M, ny, { size: 8.5, color: MUTED });
      ny -= 11;
    }
  }

  // Page numbers when more than one page.
  const pages = pdf.getPages();
  if (pages.length > 1) {
    pages.forEach((p, i) => {
      const label = `Page ${i + 1} of ${pages.length}`;
      p.drawText(label, { x: A4[0] - M - width(label, 8), y: 20, size: 8, font, color: MUTED });
    });
  }

  return pdf.save();
}
