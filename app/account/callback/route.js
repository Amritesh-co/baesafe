import { NextResponse } from 'next/server';
import {
  PKCE_COOKIE,
  SESSION_COOKIE,
  SITE_ORIGIN,
  encodeSession,
  exchangeCode,
  sessionCookieOptions,
} from '@/lib/customerAccount';

export const dynamic = 'force-dynamic';

const SESSION_DAYS = 30;

/** Shopify sends the shopper back here with ?code&state after sign-in. */
export async function GET(request) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const fail = (reason) => {
    const res = NextResponse.redirect(`${SITE_ORIGIN}/account?error=${reason}`, 302);
    res.cookies.delete({ name: PKCE_COOKIE, path: '/account' });
    res.headers.set('Cache-Control', 'no-store');
    return res;
  };

  if (searchParams.get('error')) return fail('cancelled');
  let pkce = null;
  try {
    pkce = JSON.parse(
      Buffer.from(request.cookies.get(PKCE_COOKIE)?.value ?? '', 'base64url').toString('utf8')
    );
  } catch {
    pkce = null;
  }
  if (!code || !state || !pkce?.v || pkce.s !== state) return fail('expired');

  try {
    const session = await exchangeCode(code, pkce.v);
    const res = NextResponse.redirect(`${SITE_ORIGIN}/account`, 302);
    res.cookies.set(SESSION_COOKIE, encodeSession(session), sessionCookieOptions(SESSION_DAYS * 86400));
    res.cookies.delete({ name: PKCE_COOKIE, path: '/account' });
    res.headers.set('Cache-Control', 'no-store');
    return res;
  } catch (err) {
    console.error('[account] SIGNIN_FAILED', err);
    return fail('signin');
  }
}
