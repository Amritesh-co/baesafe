/**
 * Unit, property and fuzz tests for the pure rules — `npm test`.
 * Seeded random inputs, so a failure always reproduces.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isValidQuantity, packCount, MAX_QUANTITY } from '../../lib/cartRules.js';
import { jsonLd, price, perUnit, savingPct } from '../../lib/format.js';
import { isSoldOut, isVariantSoldOut, firstAvailableVariant } from '../../lib/availability.js';

// Mulberry32: tiny seeded PRNG.
function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = rng(20261126);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const randString = (max = 40) => {
  const chars = 'abcXYZ0123456789 -_<>/"\'&;:{}[]()\\\u0000‮😀पैक';
  let s = '';
  const n = Math.floor(rand() * max);
  for (let i = 0; i < n; i++) s += pick([...chars]);
  return s;
};
const weird = [
  undefined, null, NaN, Infinity, -Infinity, -0, 0, -1, 1.5, 1e21, '1', '10', ' 3 ',
  [], {}, [1], true, false, () => 1, Symbol('x'), 10n, Number.MAX_SAFE_INTEGER, 2 ** 53 + 1,
];

test('isValidQuantity: accepts exactly the integers 1..10', () => {
  for (let n = -5; n <= 15; n++) {
    assert.equal(isValidQuantity(n), n >= 1 && n <= MAX_QUANTITY, `n=${n}`);
  }
  assert.equal(isValidQuantity(0, 0), true, 'zero allowed when min=0 (remove)');
});

test('isValidQuantity: fuzz — non-integers and non-numbers never pass', () => {
  for (const v of weird) {
    const ok = typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= MAX_QUANTITY;
    assert.equal(isValidQuantity(v), ok, String(typeof v === 'symbol' ? 'symbol' : v));
  }
  for (let i = 0; i < 5000; i++) {
    const v = pick([rand() * 1e6 - 5e5, Math.floor(rand() * 40) - 20, randString(5)]);
    const r = isValidQuantity(v);
    if (r) assert.ok(Number.isInteger(v) && v >= 1 && v <= MAX_QUANTITY, `accepted ${v}`);
  }
});

test('packCount: known Shopify titles', () => {
  const cases = [
    ['3 Pack', 3], ['Pack of 10', 10], ['10 pcs', 10], ['3', 3], ['12-pack', 12],
    ['1 condom', 1], ['100ml', null], ['Default Title', null], ['', null], ['0', null],
  ];
  for (const [title, want] of cases) assert.equal(packCount({ title }), want, title);
  assert.equal(packCount({ selectedOptions: [{ value: 'Pack of 3' }], title: 'x' }), 3);
});

test('packCount: fuzz — never throws, returns null or a positive integer ≤ 9999', () => {
  for (let i = 0; i < 5000; i++) {
    const variant = pick([
      { title: randString() },
      { selectedOptions: [{ value: randString() }, { value: pick(weird) }], title: pick(weird) },
      pick(weird),
      { selectedOptions: pick([null, undefined, [], [null]]) },
    ]);
    const n = packCount(variant);
    assert.ok(n === null || (Number.isInteger(n) && n > 0 && n <= 9999), `got ${n}`);
  }
});

test('jsonLd: output never contains "<" and round-trips', () => {
  for (let i = 0; i < 3000; i++) {
    const value = { name: randString(80), nested: [randString(20), { d: randString(10) }], n: rand() };
    const out = jsonLd(value);
    assert.ok(!out.includes('<'), out);
    assert.deepEqual(JSON.parse(out), value);
  }
  assert.ok(!jsonLd({ x: '</script><script>alert(1)</script>' }).includes('</script'));
});

test('price helpers: sane on edge values', () => {
  assert.equal(perUnit(99, 0), null);
  assert.equal(savingPct(0, 10), 0);
  assert.equal(savingPct(100, 100), 0);
  assert.equal(savingPct(100, 150), 0, 'never a negative saving');
  for (let i = 0; i < 2000; i++) {
    const mrp = Math.round(rand() * 1000);
    const sp = Math.round(rand() * 1000);
    const pct = savingPct(mrp, sp);
    assert.ok(pct >= 0 && pct < 100, `${mrp}/${sp} → ${pct}`);
    assert.equal(typeof price(sp), 'string');
  }
});

test('availability: sold out only when Shopify says so', () => {
  assert.equal(isVariantSoldOut({ available: false }), true);
  assert.equal(isVariantSoldOut({}), false, 'local fallback data is never sold out');
  assert.equal(isSoldOut({ variants: [{ available: false }, { available: true }] }), false);
  assert.equal(isSoldOut({ variants: [{ available: false }, { available: false }] }), true);
  assert.equal(isSoldOut({ available: false }), true, 'bundle');
  assert.equal(firstAvailableVariant({ variants: [{ sku: 'a', available: false }, { sku: 'b' }] }).sku, 'b');
  assert.equal(firstAvailableVariant({ variants: [{ sku: 'a', available: false }] }).sku, 'a');
  for (const v of weird) {
    assert.doesNotThrow(() => { isSoldOut(v); isVariantSoldOut(v); firstAvailableVariant(v); });
  }
});

test('shippingHint matches the Shopify rate (₹49, free from ₹399)', async () => {
  const { shippingHint } = await import('../../lib/cartRules.js');
  assert.match(shippingHint(135), /Add ₹264 more for free delivery/);
  assert.equal(shippingHint(399), 'Free delivery on this order.');
  assert.equal(shippingHint(420), 'Free delivery on this order.');
});
