import { NextResponse } from 'next/server';
import { PKCE_COOKIE, authorizeUrl, newAuthRequest, sessionCookieOptions } from '@/lib/customerAccount';

export const dynamic = 'force-dynamic';

/** Start sign-in: remember PKCE + state for 10 minutes, then go to Shopify. */
export async function GET() {
  const req = newAuthRequest();
  const res = NextResponse.redirect(authorizeUrl(req), 302);
  res.cookies.set(
    PKCE_COOKIE,
    Buffer.from(JSON.stringify({ v: req.verifier, s: req.state })).toString('base64url'),
    { ...sessionCookieOptions(600), path: '/account' }
  );
  res.headers.set('Cache-Control', 'no-store');
  return res;
}
