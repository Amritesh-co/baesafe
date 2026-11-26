import { NextResponse } from 'next/server';

/**
 * Maintenance switch.
 *
 * SITE_OFFLINE = true  → every page answers "We'll be back soon" with
 *                        HTTP 503 + Retry-After, so search engines treat it
 *                        as temporary and keep the site's ranking.
 * SITE_OFFLINE = false → the site is live.
 *
 * To bring the site back: set it to false, commit, push (Hostinger
 * redeploys main; or start a deploy in hPanel).
 *
 * /api/* stays reachable so Shopify webhooks and the health check keep
 * working while the storefront is closed.
 */
const SITE_OFFLINE = true;

const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Baesafe — back soon</title>
<style>
  html,body{margin:0;height:100%}
  body{display:flex;align-items:center;justify-content:center;padding:24px;
       font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;
       background:#fffaf3;color:#1b1f3b;text-align:center}
  h1{font-size:clamp(28px,5vw,44px);margin:0 0 12px;color:#2b3fd6}
  p{margin:0 auto;max-width:28rem;line-height:1.6;opacity:.8}
</style>
</head>
<body>
  <main>
    <h1>Baesafe</h1>
    <p>We’re getting things ready. The store will be back soon.</p>
  </main>
</body>
</html>`;

export function proxy() {
  if (!SITE_OFFLINE) return NextResponse.next();
  return new NextResponse(PAGE, {
    status: 503,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Retry-After': '86400',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
}

export const config = {
  // Everything except API routes and Next's static files.
  matcher: ['/((?!api/|_next/static|_next/image|favicon.ico).*)'],
};
