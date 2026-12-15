import { NextResponse } from 'next/server';
import {
  createSessionToken,
  getUserByUid,
  markUserEmailVerified,
  normalizeEmail,
  SESSION_COOKIE,
  sessionCookieOptions,
  verifyLinkToken,
} from '@/lib/serverStore';

export async function GET(request) {
  const url = new URL(request.url);
  const token = url.searchParams.get('token') || '';
  const origin = url.origin || 'https://uilcbtpractice.netlify.app';

  const parsed = verifyLinkToken(token);
  if (!parsed) {
    return NextResponse.redirect(`${origin}/?verify_error=expired`);
  }

  try {
    const record = await getUserByUid(parsed.uid);
    if (!record) {
      return NextResponse.redirect(`${origin}/?verify_error=not_found`);
    }

    const isChanging =
      normalizeEmail(parsed.email) && normalizeEmail(parsed.email) !== normalizeEmail(record.email);

    const updatedRes = await markUserEmailVerified({
      uid: record.uid,
      currentEmail: record.email,
      newEmail: isChanging ? parsed.email : undefined,
    });

    if (!updatedRes.ok || !updatedRes.user) {
      return NextResponse.redirect(`${origin}/?verify_error=conflict`);
    }

    const updated = updatedRes.user;
    const sessionToken = createSessionToken({
      uid: updated.uid,
      email: updated.email,
      fullName: updated.fullName,
    });

    const res = NextResponse.redirect(`${origin}/?verified=1`);
    res.cookies.set(SESSION_COOKIE, sessionToken, sessionCookieOptions());
    return res;
  } catch (err) {
    console.error('[auth/verify-link] error:', err);
    return NextResponse.redirect(`${origin}/?verify_error=failed`);
  }
}
