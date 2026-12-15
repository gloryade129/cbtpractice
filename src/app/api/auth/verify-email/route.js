import { NextResponse } from 'next/server';
import {
  createSessionToken,
  getVerifiedSessionUser,
  markUserEmailVerified,
  normalizeEmail,
  publicUserShape,
  SESSION_COOKIE,
  sessionCookieOptions,
  verifyAndConsumeEmailOtp,
} from '@/lib/serverStore';
import { reportBackendFailure } from '@/lib/systemAlerts';

export async function POST(request) {
  try {
    const { record } = await getVerifiedSessionUser();
    if (!record) {
      return NextResponse.json(
        { error: 'Please sign in first to verify your email.', code: 'AUTH_REQUIRED' },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const code = String(body?.code || '').trim();
    const rawNewEmail = body?.newEmail ? normalizeEmail(body.newEmail) : '';
    const isChanging = Boolean(rawNewEmail && rawNewEmail !== normalizeEmail(record.email));
    const targetEmail = isChanging ? rawNewEmail : normalizeEmail(record.email);
    const purpose = isChanging ? 'change_email' : 'verify_email';

    if (isChanging && (!targetEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail))) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const check = await verifyAndConsumeEmailOtp({
      userUid: record.uid,
      targetEmail,
      purpose,
      code,
    });

    if (!check.ok) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }

    const updatedRes = await markUserEmailVerified({
      uid: record.uid,
      currentEmail: record.email,
      newEmail: isChanging ? targetEmail : undefined,
    });

    if (!updatedRes.ok) {
      return NextResponse.json(
        { error: updatedRes.error || 'Could not update verification status.' },
        { status: updatedRes.status || 400 }
      );
    }

    const updated = updatedRes.user;
    const token = createSessionToken({
      uid: updated.uid,
      email: updated.email,
      fullName: updated.fullName,
    });

    const res = NextResponse.json({
      ok: true,
      user: publicUserShape(updated),
    });
    res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
    return res;
  } catch (err) {
    console.error('[auth/verify-email] error:', err);
    reportBackendFailure({
      dedupeKey: 'api:500:/api/auth/verify-email',
      severity: 'critical',
      subsystem: 'auth',
      title: 'Verify-email endpoint failed (500)',
      details: err?.stack || err?.message || 'Unknown error',
      route: '/api/auth/verify-email',
    }).catch(() => {});
    return NextResponse.json({ error: 'Unable to verify email right now.' }, { status: 500 });
  }
}
