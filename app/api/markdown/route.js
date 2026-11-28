import { markdownFor } from '@/lib/agentDocs';
import { isClosedFor, closedResponse } from '@/lib/siteStatus';

/**
 * Markdown versions of pages. proxy.js rewrites a page request here when
 * the client sends `Accept: text/markdown`, so agents get the same URL in
 * a fraction of the tokens. Not cached at the CDN (the HTML at the same
 * URL is), so browsers never receive Markdown.
 */
export async function GET(request) {
  if (isClosedFor(request)) return closedResponse('text/markdown; charset=utf-8');
  const path =
    request.headers.get('x-markdown-path') ||
    new URL(request.url).searchParams.get('path') ||
    '/';
  const md = await markdownFor(path);
  if (!md) {
    return new Response('# Not found\n\nNo Markdown version of this page. See https://baesafe.in/llms.txt\n', {
      status: 404,
      headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }
  return new Response(md, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'private, no-store',
      Vary: 'Accept',
      Link: `<https://baesafe.in${path === '/' ? '' : path}>; rel="canonical"`,
    },
  });
}
