import { NextResponse } from 'next/server';
import {
  SESSION_COOKIE,
  SITE_ORIGIN,
  decodeSession,
  encodeSession,
  refreshSession,
  sessionCookieOptions,
} from '@/lib/customerAccount';

export const dynamic = 'force-dynamic';

/**
 * The account page sends people here when their access token has expired
 * (pages can't set cookies). Swap the refresh token for a new one and go
 * back; if that fails, sign them out so they can sign in again.
 */
export async function GET(request) {
  const session = decodeSession(request.cookies.get(SESSION_COOKIE)?.value);
  try {
    if (!session?.refreshToken) throw new Error('no refresh token');
    const next = await refreshSession(session.refreshToken);
    const res = NextResponse.redirect(`${SITE_ORIGIN}/account`, 302);
    res.cookies.set(
      SESSION_COOKIE,
      encodeSession({
        ...next,
        refreshToken: next.refreshToken ?? session.refreshToken,
        idToken: next.idToken ?? session.idToken,
      }),
      sessionCookieOptions(30 * 86400)
    );
    res.headers.set('Cache-Control', 'no-store');
    return res;
  } catch (err) {
    console.warn('[account] REFRESH_FAILED', err?.message);
    const res = NextResponse.redirect(`${SITE_ORIGIN}/account?error=expired`, 302);
    res.cookies.delete(SESSION_COOKIE);
    res.headers.set('Cache-Control', 'no-store');
    return res;
  }
}
