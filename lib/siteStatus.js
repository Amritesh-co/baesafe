/**
 * Maintenance switch, shared by proxy.js (pages) and the public agent
 * endpoints (/api/mcp, /api/markdown).
 *
 * SITE_OFFLINE = true  → baesafe.in pages answer "We'll be back soon" (503)
 *                        and the agent endpoints answer 503 too, so no
 *                        catalogue or prices leak while the store is closed.
 *                        Webhooks and /api/health keep working.
 * SITE_OFFLINE = false → the site is live.
 *
 * Only the public domain is closed; the Hostinger preview URL keeps the
 * full site for testing.
 */
export const SITE_OFFLINE = false;

/** The public domain the maintenance switch closes. */
export const PUBLIC_HOSTS = new Set(['baesafe.in', 'www.baesafe.in']);

export function hostOf(request) {
  return (request.headers.get('x-forwarded-host') || request.headers.get('host') || '')
    .split(',')[0]
    .trim()
    .toLowerCase()
    .replace(/:\d+$/, '');
}

/** True when this request is for the public domain while it is closed. */
export function isClosedFor(request) {
  return SITE_OFFLINE && PUBLIC_HOSTS.has(hostOf(request));
}

/** 503 for API routes while the store is closed. */
export function closedResponse(contentType = 'text/plain; charset=utf-8') {
  return new Response('Baesafe is temporarily closed. Please try again later.\n', {
    status: 503,
    headers: { 'Content-Type': contentType, 'Retry-After': '86400', 'Cache-Control': 'no-store' },
  });
}
