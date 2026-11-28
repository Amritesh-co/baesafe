import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRateLimiter, clientIp } from '../../lib/rateLimit.js';

test('allows up to the limit, then blocks until the window resets', () => {
  const check = createRateLimiter({ limit: 3, windowMs: 1000 });
  const t = 1_000_000;
  for (let i = 0; i < 3; i++) assert.equal(check('a', t).ok, true);
  const blocked = check('a', t + 100);
  assert.equal(blocked.ok, false);
  assert.equal(blocked.retryAfter, 1);
  assert.equal(check('b', t + 100).ok, true, 'other IPs unaffected');
  assert.equal(check('a', t + 1000).ok, true, 'new window');
});

test('clientIp prefers x-real-ip and rejects junk', () => {
  const req = (h) => ({ headers: new Headers(h) });
  assert.equal(clientIp(req({ 'x-real-ip': '1.2.3.4', 'x-forwarded-for': '9.9.9.9' })), '1.2.3.4');
  assert.equal(clientIp(req({ 'x-forwarded-for': '5.6.7.8, 10.0.0.1' })), '5.6.7.8');
  assert.equal(clientIp(req({ 'x-real-ip': '<script>' })), 'unknown');
  assert.equal(clientIp(req({})), 'unknown');
});
