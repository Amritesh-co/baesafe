#!/usr/bin/env node
/**
 * Content backup — `npm run backup:content`
 *
 * Saves everything the site reads from Shopify to JSON files in
 * backups/content-YYYY-MM-DD/: products with variants and prices, the
 * content metaobjects (banners, FAQs, reviews, home videos, founders note)
 * and blog posts with their full HTML. Media files stay on Shopify's CDN;
 * their URLs are saved so they can be re-downloaded.
 *
 * Read-only (Storefront API). Shopify's own product CSV export
 * (Products → Export) is still the format Shopify can re-import; this
 * covers the content that export doesn't include.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const domain = process.env.SHOPIFY_STORE_DOMAIN;
const apiVersion = process.env.SHOPIFY_API_VERSION || '2026-07';
const token = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
if (!domain || !token) {
  console.error('Missing SHOPIFY_STORE_DOMAIN or SHOPIFY_STOREFRONT_PRIVATE_TOKEN (.env.local).');
  process.exit(2);
}

const METAOBJECT_TYPES = ['hero_banner', 'faq', 'review', 'home_video', 'founders_note'];
const BLOG_HANDLE = 'blogs';

async function gql(query, variables) {
  const res = await fetch(`https://${domain}/api/${apiVersion}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Shopify-Storefront-Private-Token': token },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`Storefront API ${res.status}`);
  const json = await res.json();
  if (json.errors?.length) throw new Error(json.errors[0].message);
  return json.data;
}

const PRODUCTS = `query($after: String) {
  products(first: 100, after: $after) {
    pageInfo { hasNextPage endCursor }
    nodes {
      id handle title description descriptionHtml productType tags vendor publishedAt
      images(first: 20) { nodes { url altText width height } }
      options { name values }
      variants(first: 100) { nodes {
        id sku title availableForSale
        price { amount currencyCode } compareAtPrice { amount currencyCode }
        selectedOptions { name value } image { url altText }
      } }
    }
  }
}`;

const METAOBJECTS = `query($type: String!, $after: String) {
  metaobjects(type: $type, first: 100, after: $after) {
    pageInfo { hasNextPage endCursor }
    nodes {
      id handle type updatedAt
      fields {
        key type value
        reference {
          ... on MediaImage { image { url altText width height } }
          ... on Video { sources { url mimeType } }
          ... on GenericFile { url mimeType }
        }
      }
    }
  }
}`;

const ARTICLES = `query($blog: String!, $after: String) {
  blog(handle: $blog) {
    title
    articles(first: 100, after: $after) {
      pageInfo { hasNextPage endCursor }
      nodes {
        id handle title excerpt contentHtml publishedAt tags
        authorV2 { name }
        image { url altText }
        seo { title description }
      }
    }
  }
}`;

async function paged(query, vars, pick) {
  const out = [];
  let after = null;
  for (let i = 0; i < 20; i++) {
    const conn = pick(await gql(query, { ...vars, after }));
    if (!conn) break;
    out.push(...conn.nodes);
    if (!conn.pageInfo.hasNextPage) break;
    after = conn.pageInfo.endCursor;
  }
  return out;
}

const date = new Date().toISOString().slice(0, 10);
const dir = join('backups', `content-${date}`);
await mkdir(dir, { recursive: true });

const save = async (name, data) => {
  await writeFile(join(dir, name), JSON.stringify(data, null, 2) + '\n');
  return data.length ?? Object.keys(data).length;
};

const summary = {};
summary.products = await save('products.json', await paged(PRODUCTS, {}, (d) => d.products));

const metaobjects = {};
for (const type of METAOBJECT_TYPES) {
  try {
    metaobjects[type] = await paged(METAOBJECTS, { type }, (d) => d.metaobjects);
  } catch (err) {
    metaobjects[type] = { error: err.message };
  }
}
await save('metaobjects.json', metaobjects);
for (const [type, list] of Object.entries(metaobjects)) summary[type] = Array.isArray(list) ? list.length : list.error;

summary.blog_posts = await save('blog-posts.json', await paged(ARTICLES, { blog: BLOG_HANDLE }, (d) => d.blog?.articles));

await writeFile(
  join(dir, 'README.txt'),
  `Baesafe content backup, ${date}\nSource: ${domain} (Storefront API ${apiVersion})\n` +
    Object.entries(summary).map(([k, v]) => `${k}: ${v}`).join('\n') +
    '\n\nRestore: recreate entries in Shopify admin (Content → Metaobjects, Online Store → Blog posts) from these files; media URLs point to Shopify\'s CDN.\n'
);

console.table(summary);
console.log(`\nSaved to ${dir}/`);
