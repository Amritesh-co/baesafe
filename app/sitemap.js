import { products, bundles } from '@/data/products';
import { categories } from '@/data/categories';
import { LEGAL_PAGES } from '@/lib/legal';
import { getLiveHandles } from '@/lib/shopify/catalogue';
import { getBlogPosts } from '@/lib/shopify/content';

const SITE = 'https://baesafe.in';

/**
 * /sitemap.xml — every public page: home, shop, products (live from
 * Shopify, including Shopify-only ones), categories, blog posts and the
 * info / legal pages. Cached and refreshed with the catalogue (5 min),
 * so new Shopify products appear without a deploy.
 */
export default async function sitemap() {
  let handles;
  try {
    handles = await getLiveHandles();
  } catch {
    handles = [...products, ...bundles].map((i) => i.handle);
  }

  let posts = [];
  try {
    posts = await getBlogPosts();
  } catch {
    posts = [];
  }

  const page = (path, priority, changeFrequency = 'weekly') => ({
    url: `${SITE}${path}`,
    changeFrequency,
    priority,
  });

  return [
    page('/', 1, 'daily'),
    page('/shop', 0.9, 'daily'),
    ...handles.map((h) => page(`/shop/${h}`, 0.8)),
    ...categories.map((c) => page(`/category/${c.slug}`, 0.7)),
    page('/blogs', 0.6),
    ...posts
      .filter((p) => p?.handle)
      .map((p) => ({
        ...page(`/blogs/${p.handle}`, 0.5, 'monthly'),
        ...(p.publishedAt ? { lastModified: new Date(p.publishedAt) } : {}),
      })),
    page('/about', 0.5, 'monthly'),
    page('/faqs', 0.5, 'monthly'),
    page('/discreet-shipping', 0.5, 'monthly'),
    page('/contact', 0.4, 'monthly'),
    page('/quiz', 0.4, 'monthly'),
    ...LEGAL_PAGES.map((l) => page(`/legal/${l.slug}`, 0.2, 'yearly')),
  ];
}
