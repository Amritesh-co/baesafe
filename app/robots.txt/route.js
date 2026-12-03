/**
 * /robots.txt — crawl policy, AI-use policy and sitemap pointer.
 *
 * Content-Signal (contentsignals.org) states how the content may be used:
 *   search   = yes  → index and show in search results
 *   ai-input = yes  → AI assistants may read pages to answer questions
 *                     (e.g. "how much is Bubblebae?") with a link back
 *   ai-train = no   → not to be used to train AI models
 * Change the line below if the brand's policy changes.
 */
const SITE = 'https://baesafe.in';

const BODY = `# Baesafe — https://baesafe.in
User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=no
Allow: /
Disallow: /api/
Disallow: /account
Allow: /api/mcp

Sitemap: ${SITE}/sitemap.xml
`;

const PREVIEW_BODY = `# Preview copy of https://baesafe.in — not for indexing.
User-agent: *
Disallow: /
`;

/** robots.txt depends on the host: the preview URL blocks all crawling. */
export function GET(request) {
  const host = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '')
    .split(',')[0]
    .trim()
    .toLowerCase()
    .replace(/:\d+$/, '');
  const isPublic = host === 'baesafe.in' || host === 'www.baesafe.in';
  return new Response(isPublic ? BODY : PREVIEW_BODY, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
