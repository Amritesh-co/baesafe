import { products, bundles } from '@/data/products';
import { categories } from '@/data/categories';
import { LEGAL_PAGES } from '@/lib/legal';
import { getCatalogue } from '@/lib/shopify/catalogue';
import { getBlogPosts } from '@/lib/shopify/content';

const SITE = 'https://baesafe.in';

/**
 * When this server build started: the last-modified date for pages whose
 * content lives in the code (changes only ship with a deploy).
 */
const DEPLOYED_AT = new Date();

const latest = (dates) =>
  dates.filter(Boolean).map((d) => new Date(d)).filter((d) => !isNaN(d)).sort((a, b) => b - a)[0];

/**
 * /sitemap.xml — every public page with a <lastmod>: products use their
 * Shopify updatedAt, blog posts their publish date, listing pages the
 * newest product change, and code-only pages the deploy time. Cached and
 * refreshed with the catalogue (5 min), so changes appear without a deploy.
 */
export default async function sitemap() {
  let items;
  try {
    const cat = await getCatalogue();
    items = [...cat.products, ...cat.bundles];
  } catch {
    items = [...products, ...bundles];
  }

  let posts = [];
  try {
    posts = await getBlogPosts();
  } catch {
    posts = [];
  }

  const catalogueChanged = latest(items.map((i) => i.updatedAt)) ?? DEPLOYED_AT;
  const page = (path, priority, changeFrequency, lastModified) => ({
    url: `${SITE}${path}`,
    lastModified: lastModified ?? DEPLOYED_AT,
    changeFrequency,
    priority,
  });

  return [
    page('/', 1, 'daily', latest([catalogueChanged, DEPLOYED_AT])),
    page('/shop', 0.9, 'daily', catalogueChanged),
    ...items.map((i) => page(`/shop/${i.handle}`, 0.8, 'weekly', i.updatedAt ? new Date(i.updatedAt) : DEPLOYED_AT)),
    ...categories.map((c) => page(`/category/${c.slug}`, 0.7, 'weekly', catalogueChanged)),
    page('/blogs', 0.6, 'weekly', latest(posts.map((p) => p.publishedAt)) ?? DEPLOYED_AT),
    ...posts
      .filter((p) => p?.handle)
      .map((p) => page(`/blogs/${p.handle}`, 0.5, 'monthly', p.publishedAt ? new Date(p.publishedAt) : undefined)),
    page('/about', 0.5, 'monthly'),
    page('/faqs', 0.5, 'monthly'),
    page('/discreet-shipping', 0.5, 'monthly'),
    page('/contact', 0.4, 'monthly'),
    page('/quiz', 0.4, 'monthly'),
    ...LEGAL_PAGES.map((l) => page(`/legal/${l.slug}`, 0.2, 'yearly')),
  ];
}
