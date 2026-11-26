import { company } from '@/data/products';
import { LEGAL_PAGES } from '@/lib/legal';
import {
  SITE,
  liveCatalogue,
  allItems,
  productMarkdown,
  faqMarkdown,
  legalMarkdown,
} from '@/lib/agentDocs';

import 'server-only';
/**
 * Baesafe MCP server tools — served at POST /api/mcp (MCP Streamable HTTP, JSON responses,
 * stateless, no auth). Read-only: product catalogue with live INR prices,
 * FAQs and store policies. It never places orders or touches carts;
 * buying happens on the website.
 *
 * Described for discovery at /.well-known/mcp/server-card.json.
 */
export const SERVER_INFO = { name: 'baesafe', title: 'Baesafe store', version: '1.0.0' };
export const PROTOCOL_VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'];

const POLICY_SLUGS = LEGAL_PAGES.map((p) => p.slug);

export const TOOLS = [
  {
    name: 'search_products',
    title: 'Search products',
    description:
      'List Baesafe products (condoms, kits, combos) with packs and live prices in INR (MRP inclusive of all taxes). Optional text filter on name and description.',
    inputSchema: {
      type: 'object',
      properties: { query: { type: 'string', description: 'Words to match, e.g. "chocolate" or "ultra thin". Omit for all products.' } },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'get_product',
    title: 'Get product',
    description: 'Full details for one product: packs, prices, features, specifications and buying link.',
    inputSchema: {
      type: 'object',
      properties: { handle: { type: 'string', description: 'Product handle from search_products, e.g. "bubblebae".' } },
      required: ['handle'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'get_faqs',
    title: 'Get FAQs',
    description: 'Frequently asked questions about Baesafe products and delivery.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'get_policy',
    title: 'Get store policy',
    description: 'Store policy text: terms, privacy, refunds/returns, shipping and more.',
    inputSchema: {
      type: 'object',
      properties: { topic: { type: 'string', enum: POLICY_SLUGS, description: 'Which policy.' } },
      required: ['topic'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
];

const text = (t) => ({ content: [{ type: 'text', text: t }] });
export const toolError = (t) => ({ content: [{ type: 'text', text: t }], isError: true });

function summary(item) {
  return {
    handle: item.handle,
    name: item.name,
    description: item.subtitle || item.hero || null,
    url: `${SITE}/shop/${item.handle}`,
    currency: 'INR',
    packs: item.variants?.length
      ? item.variants.map((v) => ({
          pack: v.count ? `Pack of ${v.count}` : v.label || 'Standard',
          sku: v.sku,
          price: v.price,
          mrp: v.mrp ?? v.price,
          available: v.available !== false,
        }))
      : [{ pack: 'Kit', sku: item.sku, price: item.price, mrp: item.mrp ?? item.price, available: item.available !== false }],
  };
}

export async function callTool(name, args = {}) {
  switch (name) {
    case 'search_products': {
      const q = typeof args.query === 'string' ? args.query.trim().toLowerCase().slice(0, 100) : '';
      const items = allItems(await liveCatalogue()).filter((i) =>
        !q || [i.name, i.subtitle, i.hero, i.tagline, ...(i.features ?? [])].filter(Boolean).join(' ').toLowerCase().includes(q)
      );
      const products = items.map(summary);
      return {
        ...text(products.length ? JSON.stringify(products, null, 2) : `No products match "${q}".`),
        structuredContent: { products },
      };
    }
    case 'get_product': {
      const handle = typeof args.handle === 'string' ? args.handle.trim().toLowerCase() : '';
      const item = allItems(await liveCatalogue()).find((i) => i.handle === handle);
      return item ? text(productMarkdown(item)) : toolError(`No product "${handle}". Use search_products for handles.`);
    }
    case 'get_faqs':
      return text(await faqMarkdown());
    case 'get_policy': {
      const page = LEGAL_PAGES.find((p) => p.slug === args.topic);
      return page ? text(legalMarkdown(page)) : toolError(`Unknown topic. One of: ${POLICY_SLUGS.join(', ')}.`);
    }
    default:
      return null;
  }
}

