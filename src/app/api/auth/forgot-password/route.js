import { NextResponse } from 'next/server';
import { createEmailOtp, getUserByEmail, normalizeEmail } from '@/lib/serverStore';
import { sendVerificationCodeEmail } from '@/lib/emailClient';
import { reportBackendFailure } from '@/lib/systemAlerts';

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = normalizeEmail(body?.email);

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const record = await getUserByEmail(email);
    if (!record) {
      return NextResponse.json(
        { error: 'No account found for that email address. Switch to Create Account instead.' },
        { status: 404 }
      );
    }

    const otpRes = await createEmailOtp({
      userUid: record.uid,
      targetEmail: record.email,
      purpose: 'reset_password',
      cooldownSec: 60,
      ttlMinutes: 15,
    });

    if (otpRes.cooldown) {
      return NextResponse.json(
        {
          error: `Please wait ${otpRes.retryAfterSec}s before requesting another reset code.`,
          retryAfterSec: otpRes.retryAfterSec,
        },
        { status: 429 }
      );
    }

    const mailRes = await sendVerificationCodeEmail({
      toEmail: record.email,
      fullName: record.fullName,
      code: otpRes.code,
      purpose: 'reset_password',
    });

    if (!mailRes?.sent) {
      reportBackendFailure({
        dedupeKey: 'auth:forgot_password_delivery_failed',
        severity: 'critical',
        subsystem: 'email',
        title: 'Password reset email failed to deliver (502)',
        details: `Target: ${record.email}\nError: ${mailRes?.error || 'Unknown error'}`,
        route: '/api/auth/forgot-password',
      }).catch(() => {});
      return NextResponse.json(
        { error: mailRes?.error || 'Could not send password reset email right now.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true, sent: true, resendAfterSec: 60 });
  } catch (err) {
    console.error('[auth/forgot-password] error:', err);
    reportBackendFailure({
      dedupeKey: 'api:500:/api/auth/forgot-password',
      severity: 'critical',
      subsystem: 'auth',
      title: 'Forgot-password endpoint failed (500)',
      details: err?.stack || err?.message || 'Unknown error',
      route: '/api/auth/forgot-password',
    }).catch(() => {});
    return NextResponse.json(
      { error: 'Unable to send reset code right now.' },
      { status: 500 }
    );
  }
}
