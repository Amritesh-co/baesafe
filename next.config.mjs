/** @type {import('next').NextConfig} */
const nextConfig = {
  // Hosted on Hostinger's managed Node.js runtime, which runs `npm run build`
  // then `npm start` (= `next start`). Leave `output` unset: no static export
  // (server actions, cookies, the webhook route and the server-only Shopify
  // token all need a live Node server) and no 'standalone' (the preset runs
  // `next start`, not `node server.js`).
  images: {
    formats: ['image/webp'],
    // Shopify-hosted product and content media.
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.shopify.com' }],
  },
  // gzip responses from Next itself (the default, kept explicit so nobody
  // turns it off assuming the host compresses).
  compress: true,
  poweredByHeader: false,
  async headers() {
    return [
      { source: '/:path*', headers: SECURITY_HEADERS },
      {
        // 129 MB of home-page reels. Without a cache header the CDN fetches
        // every view from the server; with it the CDN edge serves them.
        // To replace a video, upload it under a new file name.
        source: '/videos/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, immutable' }],
      },
      {
        // RFC 8288: point agents at the site summary and the Markdown version.
        source: '/',
        headers: [
          {
            key: 'Link',
            value:
              '</llms.txt>; rel="describedby"; type="text/markdown", ' +
              '</>; rel="alternate"; type="text/markdown", ' +
              '</.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json", ' +
              '</sitemap.xml>; rel="sitemap"; type="application/xml"',
          },
          { key: 'Vary', value: 'Accept' },
        ],
      },
    ];
  },
};

/**
 * Baseline security headers on every response.
 * - HSTS: browsers only honour it over HTTPS. No includeSubDomains or
 *   preload, so a subdomain without SSL can't be locked out.
 * - frame-ancestors / X-Frame-Options: no framing by other sites
 *   (clickjacking on Add to Cart / the age gate).
 * A full script CSP is left out on purpose: the site uses inline JSON-LD
 * and Next's inline bootstrap, which need nonces to lock down safely.
 */
const SECURITY_HEADERS = [
  { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=()',
  },
];
export default nextConfig;
