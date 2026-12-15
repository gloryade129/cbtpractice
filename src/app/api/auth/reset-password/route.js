import { NextResponse } from 'next/server';
import {
  createSessionToken,
  getUserByEmail,
  normalizeEmail,
  publicUserShape,
  SESSION_COOKIE,
  sessionCookieOptions,
  updateUserPasswordAndVerify,
  verifyAndConsumeEmailOtp,
} from '@/lib/serverStore';

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = normalizeEmail(body?.email);
    const code = String(body?.code || '').trim();
    const newPassword = String(body?.newPassword || '');
    const confirmPassword = String(body?.confirmPassword || '');

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: 'New password must be at least 6 characters long.' },
        { status: 400 }
      );
    }
    if (newPassword !== confirmPassword) {
      return NextResponse.json({ error: 'Passwords do not match.' }, { status: 400 });
    }

    const record = await getUserByEmail(email);
    if (!record) {
      return NextResponse.json({ error: 'Account not found.' }, { status: 404 });
    }

    const check = await verifyAndConsumeEmailOtp({
      userUid: record.uid,
      targetEmail: record.email,
      purpose: 'reset_password',
      code,
    });

    if (!check.ok) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }

    const updated = await updateUserPasswordAndVerify({ uid: record.uid, newPassword });
    const token = createSessionToken({
      uid: updated.uid,
      email: updated.email,
      fullName: updated.fullName,
    });

    const res = NextResponse.json({
      ok: true,
      user: publicUserShape(updated),
      progress: updated.progress,
    });
    res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
    return res;
  } catch (err) {
    console.error('[auth/reset-password] error:', err);
    return NextResponse.json(
      { error: 'Unable to reset password right now.' },
      { status: 500 }
    );
  }
}
