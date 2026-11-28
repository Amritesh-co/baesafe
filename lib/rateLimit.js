/**
 * Small in-memory, per-IP fixed-window rate limiter for public endpoints.
 *
 * One Node process on Hostinger, so memory is enough; the map is pruned
 * as windows expire so it cannot grow without bound. Not a security
 * boundary: it stops one client from hammering an endpoint.
 */
const IP_PATTERN = /^[0-9a-fA-F:.]{3,45}$/;
const MAX_KEYS = 10_000;

/** Client IP as set by Hostinger's CDN (x-real-ip), else the first XFF hop. */
export function clientIp(request) {
  const ip =
    request.headers.get('x-real-ip')?.trim() ??
    request.headers.get('x-forwarded-for')?.split(',')[0].trim();
  return ip && IP_PATTERN.test(ip) ? ip : 'unknown';
}

export function createRateLimiter({ limit, windowMs }) {
  const hits = new Map(); // ip -> { count, resetAt }

  function prune(now) {
    for (const [key, entry] of hits) if (entry.resetAt <= now) hits.delete(key);
  }

  /** { ok, retryAfter } — retryAfter in whole seconds when blocked. */
  return function check(key, now = Date.now()) {
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      if (hits.size >= MAX_KEYS) prune(now);
      if (hits.size >= MAX_KEYS) hits.clear(); // still full: start over rather than grow
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;
    if (entry.count > limit) {
      return { ok: false, retryAfter: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
    }
    return { ok: true, retryAfter: 0 };
  };
}
