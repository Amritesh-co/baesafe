import { NextResponse } from 'next/server';
import { SESSION_COOKIE, decodeSession, logoutUrl } from '@/lib/customerAccount';

export const dynamic = 'force-dynamic';

/** Clear our cookie and end the Shopify session, then back to baesafe.in. */
export async function GET(request) {
  const session = decodeSession(request.cookies.get(SESSION_COOKIE)?.value);
  const res = NextResponse.redirect(logoutUrl(session?.idToken), 302);
  res.cookies.delete(SESSION_COOKIE);
  res.headers.set('Cache-Control', 'no-store');
  return res;
}
