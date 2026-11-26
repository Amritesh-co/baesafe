import { siteMarkdown } from '@/lib/agentDocs';

/** /llms.txt — site summary and key links for AI agents (llmstxt.org). */
export const revalidate = 300;

export async function GET() {
  return new Response(await siteMarkdown(), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
}
