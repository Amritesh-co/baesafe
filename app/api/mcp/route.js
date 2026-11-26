import { company } from '@/data/products';
import { SERVER_INFO, PROTOCOL_VERSIONS, TOOLS, callTool, toolError } from '@/lib/mcp';

/**
 * POST /api/mcp — MCP Streamable HTTP endpoint (JSON responses, stateless,
 * no auth, read-only). Tools live in lib/mcp.js.
 */
const MAX_BODY = 64 * 1024;

const rpc = (id, result) => Response.json({ jsonrpc: '2.0', id, result });
const rpcError = (id, code, message, status = 200) =>
  Response.json({ jsonrpc: '2.0', id: id ?? null, error: { code, message } }, { status });

export async function POST(request) {
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY) {
    return rpcError(null, -32600, 'Request too large', 413);
  }
  let msg;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return rpcError(null, -32600, 'Request too large', 413);
    msg = JSON.parse(raw);
  } catch {
    return rpcError(null, -32700, 'Parse error', 400);
  }
  if (!msg || typeof msg !== 'object' || Array.isArray(msg) || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
    return rpcError(msg?.id, -32600, 'Invalid request', 400);
  }

  const { id, method, params = {} } = msg;
  // Notifications (no id) get no body.
  if (id === undefined) return new Response(null, { status: 202 });

  switch (method) {
    case 'initialize': {
      const asked = params.protocolVersion;
      return rpc(id, {
        protocolVersion: PROTOCOL_VERSIONS.includes(asked) ? asked : PROTOCOL_VERSIONS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions: `Read-only Baesafe store data: products with INR prices (MRP inclusive of all taxes), FAQs and policies. To buy, send the shopper to the product URL. Adults (18+) only. Contact: ${company.email}.`,
      });
    }
    case 'ping':
      return rpc(id, {});
    case 'tools/list':
      return rpc(id, { tools: TOOLS });
    case 'tools/call': {
      try {
        const result = await callTool(params.name, params.arguments);
        return result ? rpc(id, result) : rpcError(id, -32602, `Unknown tool: ${params.name}`);
      } catch (err) {
        console.error('[mcp] tool failed:', err);
        return rpc(id, toolError('The store is temporarily unavailable. Try again shortly.'));
      }
    }
    default:
      return rpcError(id, -32601, `Method not found: ${method}`);
  }
}

/** No server-to-client stream: this server only answers requests. */
export function GET() {
  return new Response('Method not allowed. POST JSON-RPC to this endpoint.', {
    status: 405,
    headers: { Allow: 'POST' },
  });
}
