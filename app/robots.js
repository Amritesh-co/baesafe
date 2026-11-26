const SITE = 'https://baesafe.in';

/**
 * /robots.txt — everything public may be crawled. API routes (cart
 * webhooks, health) are not pages, so they're excluded. Points crawlers
 * and agents at the sitemap.
 */
export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: '/api/',
    },
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
