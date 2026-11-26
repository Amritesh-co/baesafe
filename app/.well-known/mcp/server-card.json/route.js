import { SERVER_INFO, TOOLS } from '@/lib/mcp';

/**
 * MCP Server Card (SEP-1649) — lets agents discover the store's MCP server
 * without connecting first.
 */
export function GET() {
  return Response.json(
    {
      $schema: 'https://static.modelcontextprotocol.io/schemas/mcp-server-card/v1.json',
      version: '1.0',
      protocolVersion: '2025-06-18',
      serverInfo: SERVER_INFO,
      description:
        'Read-only Baesafe store data: condoms, kits and combos with live INR prices, FAQs and store policies.',
      iconUrl: 'https://baesafe.in/logos/logo-blue.webp',
      documentationUrl: 'https://baesafe.in/llms.txt',
      transport: { type: 'streamable-http', endpoint: 'https://baesafe.in/api/mcp' },
      capabilities: { tools: { listChanged: false } },
      authentication: { required: false },
      tools: TOOLS.map(({ name, title, description, inputSchema, annotations }) => ({
        name,
        title,
        description,
        inputSchema,
        annotations,
      })),
    },
    { headers: { 'Cache-Control': 'public, max-age=3600' } }
  );
}
