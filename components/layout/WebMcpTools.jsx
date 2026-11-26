'use client';

import { useEffect } from 'react';
import { addToCart } from '@/lib/shopify/cart';

/**
 * WebMCP: registers tools with an in-browser AI agent (navigator.modelContext)
 * so it can help the visitor shop — search products, read one, add a pack
 * to the bag. Does nothing in browsers without WebMCP. Product data comes
 * from the same read-only tools as the MCP server (/api/mcp).
 */
async function mcpCall(name, args) {
  const res = await fetch('/api/mcp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
  });
  const json = await res.json();
  return json.result ?? { content: [{ type: 'text', text: json.error?.message ?? 'Request failed' }], isError: true };
}

const TOOLS = [
  {
    name: 'search_products',
    description:
      'Search Baesafe products (condoms, kits, combos). Returns handles, packs with SKUs and live INR prices (MRP inclusive of all taxes).',
    inputSchema: {
      type: 'object',
      properties: { query: { type: 'string', description: 'Optional words to match, e.g. "chocolate".' } },
    },
    execute: (args = {}) => mcpCall('search_products', args),
  },
  {
    name: 'get_product',
    description: 'Full details of one Baesafe product: packs, prices, features and specifications.',
    inputSchema: {
      type: 'object',
      properties: { handle: { type: 'string', description: 'Product handle, e.g. "bubblebae".' } },
      required: ['handle'],
    },
    execute: (args) => mcpCall('get_product', args),
  },
  {
    name: 'add_to_cart',
    description:
      "Add a pack to the visitor's Baesafe bag. Use the handle and the pack SKU from search_products. Checkout and payment stay with the visitor.",
    inputSchema: {
      type: 'object',
      properties: {
        handle: { type: 'string', description: 'Product handle.' },
        sku: { type: 'string', description: 'Pack SKU, e.g. "BS-BB-P03".' },
        quantity: { type: 'integer', minimum: 1, maximum: 10, default: 1 },
      },
      required: ['handle', 'sku'],
    },
    execute: async ({ handle, sku, quantity = 1 }) => {
      const result = await addToCart({ handle, sku, quantity });
      if (result.cart) {
        window.dispatchEvent(new CustomEvent('bs:cart', { detail: result.cart }));
      }
      return {
        content: [
          {
            type: 'text',
            text: result.ok
              ? `Added. The bag now has ${result.totalQuantity} item(s). The visitor can open the bag icon to check out.`
              : `Not added: ${result.reason}.`,
          },
        ],
        isError: !result.ok,
      };
    },
  },
];

export default function WebMcpTools() {
  useEffect(() => {
    const mc = navigator.modelContext;
    if (!mc?.registerTool) return;
    const registrations = [];
    for (const tool of TOOLS) {
      try {
        registrations.push(mc.registerTool(tool));
      } catch (err) {
        console.warn('[webmcp] could not register', tool.name, err);
      }
    }
    return () => {
      for (const r of registrations) r?.unregister?.();
      for (const t of TOOLS) mc.unregisterTool?.(t.name);
    };
  }, []);
  return null;
}
