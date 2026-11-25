/**
 * Server start-up and error hooks (Next.js instrumentation).
 *
 * Logs go to Hostinger's Node.js runtime logs (hPanel → the site → Logs).
 * Every line starts with a searchable marker so an error tracker or log
 * alert can match on it:
 *   [shopify] CONFIG     — Shopify settings missing or rejected at start-up
 *   [server]  REQUEST_ERROR — an uncaught error while rendering or in a route
 *
 * To send errors to Sentry or similar later, forward them from
 * onRequestError; nothing else needs to change.
 */

export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  // A build has its own fallback; only check a running server.
  if (process.env.NEXT_PHASE === 'phase-production-build') return;

  const enabled = process.env.SHOPIFY_ENABLED === 'true';
  const domain = process.env.SHOPIFY_STORE_DOMAIN;
  const token = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;

  if (!enabled) {
    console.warn('[shopify] CONFIG Shopify is disabled (SHOPIFY_ENABLED is not "true")');
    return;
  }
  if (!domain || !token) {
    console.error('[shopify] CONFIG SHOPIFY_STORE_DOMAIN or SHOPIFY_STOREFRONT_PRIVATE_TOKEN is missing');
    return;
  }
  if (!process.env.SHOPIFY_WEBHOOK_SECRET) {
    console.error('[shopify] CONFIG SHOPIFY_WEBHOOK_SECRET is missing — webhooks will return 503');
  }

  // One cheap query, so a wrong token or domain is loud at start-up
  // instead of showing up later as failed carts.
  const version = process.env.SHOPIFY_API_VERSION || '2026-07';
  try {
    const res = await fetch(`https://${domain}/api/${version}/graphql.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Shopify-Storefront-Private-Token': token,
      },
      body: JSON.stringify({ query: '{ shop { name } }' }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error(`[shopify] CONFIG Storefront API rejected the credentials (HTTP ${res.status})`);
    }
  } catch (err) {
    console.error('[shopify] CONFIG Storefront API unreachable at start-up:', err?.message);
  }
}

export async function onRequestError(err, request, context) {
  const message = err instanceof Error ? err.message : String(err);
  const digest =
    typeof err === 'object' && err !== null && 'digest' in err
      ? String(err.digest)
      : undefined;
  // Path and route only: no headers or cookies, which hold the cart id.
  console.error(
    '[server] REQUEST_ERROR',
    JSON.stringify({
      message,
      digest,
      method: request?.method,
      path: request?.path,
      route: context?.routePath,
      kind: context?.routeType,
    })
  );
}
