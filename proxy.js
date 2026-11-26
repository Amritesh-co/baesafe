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
 *
 * Only the public domain is closed. The Hostinger preview URL keeps the
 * full site for testing (payments, checkout) and is marked noindex so
 * search engines never list it.
 */
const SITE_OFFLINE = false;

/** The public domain the maintenance switch closes. */
const PUBLIC_HOSTS = new Set(['baesafe.in', 'www.baesafe.in']);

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

/** Pages with a Markdown version (see lib/agentDocs.js markdownFor). */
const MARKDOWN_PATHS = /^\/(shop(\/[a-z0-9-]+)?|faqs|legal\/[a-z0-9-]+)?\/?$/;

function hostOf(request) {
  return (request.headers.get('x-forwarded-host') || request.headers.get('host') || '')
    .split(',')[0]
    .trim()
    .toLowerCase()
    .replace(/:\d+$/, '');
}

export function proxy(request) {
  const host = hostOf(request);
  const isPublic = PUBLIC_HOSTS.has(host);

  if (!SITE_OFFLINE || !isPublic) {
    // Agents asking for Markdown get it at the same URL; browsers (which
    // never list text/markdown) get HTML as usual.
    const accept = request.headers.get('accept') ?? '';
    const { pathname } = request.nextUrl;
    if (accept.includes('text/markdown') && MARKDOWN_PATHS.test(pathname)) {
      // The handler sees the original URL, so the page path travels in a
      // request header.
      const headers = new Headers(request.headers);
      headers.set('x-markdown-path', pathname);
      return NextResponse.rewrite(new URL('/api/markdown', request.url), {
        request: { headers },
      });
    }
    const res = NextResponse.next();
    // Preview / non-production hosts: never indexed.
    if (!isPublic) res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return res;
  }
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
