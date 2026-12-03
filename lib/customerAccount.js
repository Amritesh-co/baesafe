import 'server-only';
import { createHash, randomBytes } from 'node:crypto';

/**
 * Shopify Customer Account API (headless, public client). Shoppers sign in
 * on Shopify's hosted page (email code or Google) and come back to
 * /account/callback; the tokens then live in an httpOnly cookie and the
 * /account page reads their orders server-side.
 *
 * Set up in Shopify admin → Headless → My Store Headless → Customer
 * Account API: client type Public, callback https://baesafe.in/account/callback,
 * JavaScript origin https://baesafe.in, logout URI https://baesafe.in.
 * The client ID of a public client is not a secret.
 */

const SHOP_ID = process.env.SHOPIFY_CUSTOMER_SHOP_ID || '79216083084';
export const CLIENT_ID =
  process.env.SHOPIFY_CUSTOMER_CLIENT_ID || '422747d4-16f9-4759-8a50-ce9f48cc4794';
const API_VERSION = process.env.SHOPIFY_CUSTOMER_API_VERSION || '2026-10';

const AUTH_BASE = `https://shopify.com/authentication/${SHOP_ID}`;
const AUTHORIZE_URL = `${AUTH_BASE}/oauth/authorize`;
const TOKEN_URL = `${AUTH_BASE}/oauth/token`;
const LOGOUT_URL = `${AUTH_BASE}/logout`;
const GRAPHQL_URL = `https://shopify.com/${SHOP_ID}/account/customer/api/${API_VERSION}/graphql`;

/** Public site origin: the only callback registered with Shopify. */
export const SITE_ORIGIN = process.env.SITE_ORIGIN || 'https://baesafe.in';
export const CALLBACK_URL = `${SITE_ORIGIN}/account/callback`;

export const SESSION_COOKIE = 'bs_account';
export const PKCE_COOKIE = 'bs_account_pkce';

const SCOPE = 'openid email customer-account-api:full';
const UA = 'Baesafe storefront (+https://baesafe.in)';
const TIMEOUT_MS = 8000;

const b64url = (buf) => buf.toString('base64url');

/** A fresh PKCE verifier/challenge, state and nonce for one sign-in. */
export function newAuthRequest() {
  const verifier = b64url(randomBytes(32));
  const challenge = b64url(createHash('sha256').update(verifier).digest());
  return { verifier, challenge, state: b64url(randomBytes(16)), nonce: b64url(randomBytes(16)) };
}

export function authorizeUrl({ challenge, state, nonce }) {
  const url = new URL(AUTHORIZE_URL);
  url.search = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: 'code',
    redirect_uri: CALLBACK_URL,
    scope: SCOPE,
    state,
    nonce,
    code_challenge: challenge,
    code_challenge_method: 'S256',
    locale: 'en',
  }).toString();
  return url.toString();
}

async function tokenRequest(params) {
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': UA,
      Origin: SITE_ORIGIN,
    },
    body: new URLSearchParams({ client_id: CLIENT_ID, ...params }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: 'no-store',
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`token ${res.status}: ${text.slice(0, 200)}`);
  }
  const t = await res.json();
  return {
    accessToken: t.access_token,
    refreshToken: t.refresh_token ?? null,
    idToken: t.id_token ?? null,
    // Refresh a minute early so a request never goes out with a dead token.
    expiresAt: Date.now() + (Number(t.expires_in) || 3600) * 1000 - 60_000,
  };
}

export function exchangeCode(code, verifier) {
  return tokenRequest({
    grant_type: 'authorization_code',
    redirect_uri: CALLBACK_URL,
    code,
    code_verifier: verifier,
  });
}

export function refreshSession(refreshToken) {
  return tokenRequest({ grant_type: 'refresh_token', refresh_token: refreshToken });
}

export function logoutUrl(idToken) {
  const url = new URL(LOGOUT_URL);
  if (idToken) url.searchParams.set('id_token_hint', idToken);
  url.searchParams.set('post_logout_redirect_uri', SITE_ORIGIN);
  return url.toString();
}

/** Cookie value <-> session object. Unreadable cookies count as signed out. */
export function encodeSession(session) {
  return Buffer.from(JSON.stringify(session)).toString('base64url');
}
export function decodeSession(value) {
  if (!value) return null;
  try {
    const s = JSON.parse(Buffer.from(value, 'base64url').toString('utf8'));
    return s && typeof s.accessToken === 'string' ? s : null;
  } catch {
    return null;
  }
}

export const sessionCookieOptions = (maxAgeSeconds) => ({
  httpOnly: true,
  secure: true,
  sameSite: 'lax',
  path: '/',
  maxAge: maxAgeSeconds,
});

const ORDERS_QUERY = /* GraphQL */ `
  query AccountOrders {
    customer {
      firstName
      lastName
      displayName
      emailAddress { emailAddress }
      orders(first: 25, sortKey: PROCESSED_AT, reverse: true) {
        nodes {
          id
          name
          processedAt
          cancelledAt
          financialStatus
          fulfillmentStatus
          totalPrice { amount currencyCode }
          statusPageUrl
          lineItems(first: 20) {
            nodes { name quantity variantTitle image { url } }
          }
          fulfillments(first: 5, reverse: true) {
            nodes {
              status
              latestShipmentStatus
              estimatedDeliveryAt
              trackingInformation { company number url }
            }
          }
        }
      }
    }
  }
`;

export class SessionExpiredError extends Error {}

/** The signed-in customer and their recent orders. */
export async function fetchCustomerOrders(accessToken) {
  const res = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: accessToken,
      'User-Agent': UA,
      Origin: SITE_ORIGIN,
    },
    body: JSON.stringify({ query: ORDERS_QUERY }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: 'no-store',
  });
  if (res.status === 401) throw new SessionExpiredError('unauthorized');
  if (!res.ok) throw new Error(`customer api ${res.status}`);
  const json = await res.json();
  if (json.errors?.length) {
    const msg = json.errors.map((e) => e.message).join('; ');
    if (/unauthor|token/i.test(msg)) throw new SessionExpiredError(msg);
    throw new Error(`customer api: ${msg}`);
  }
  const c = json.data?.customer;
  if (!c) throw new SessionExpiredError('no customer');
  return {
    name: c.firstName || c.displayName || '',
    email: c.emailAddress?.emailAddress ?? '',
    orders: (c.orders?.nodes ?? []).map((o) => ({
      id: o.id,
      name: o.name,
      processedAt: o.processedAt,
      cancelled: Boolean(o.cancelledAt),
      financialStatus: o.financialStatus,
      fulfillmentStatus: o.fulfillmentStatus,
      total: Number(o.totalPrice?.amount ?? 0),
      statusPageUrl: o.statusPageUrl,
      items: (o.lineItems?.nodes ?? []).map((l) => ({
        name: l.name,
        quantity: l.quantity,
        // Shopify's line name is often "Product - Variant" already.
        variant:
          l.variantTitle && l.variantTitle !== 'Default Title' && !l.name?.includes(l.variantTitle)
            ? l.variantTitle
            : null,
        image: l.image?.url ?? null,
      })),
      tracking: (o.fulfillments?.nodes ?? [])
        .flatMap((f) =>
          (f.trackingInformation ?? []).map((t) => ({
            company: t.company,
            number: t.number,
            url: t.url,
            shipmentStatus: f.latestShipmentStatus,
            eta: f.estimatedDeliveryAt,
          }))
        ),
      shipmentStatus: o.fulfillments?.nodes?.[0]?.latestShipmentStatus ?? null,
    })),
  };
}
