import { NextResponse } from 'next/server';
import {
  createEmailOtp,
  createVerifyLinkToken,
  getUserByEmail,
  getVerifiedSessionUser,
  normalizeEmail,
} from '@/lib/serverStore';
import { sendVerificationCodeEmail } from '@/lib/emailClient';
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
    const rawNewEmail = body?.newEmail ? normalizeEmail(body.newEmail) : '';
    const isChanging = Boolean(rawNewEmail && rawNewEmail !== normalizeEmail(record.email));
    const targetEmail = isChanging ? rawNewEmail : normalizeEmail(record.email);
    const purpose = isChanging ? 'change_email' : 'verify_email';

    if (!targetEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    if (record.emailVerified && !isChanging) {
      return NextResponse.json({ ok: true, alreadyVerified: true, targetEmail });
    }

    if (isChanging) {
      const taken = await getUserByEmail(targetEmail);
      if (taken && taken.uid !== record.uid) {
        return NextResponse.json(
          { error: 'That email address is already linked to another account.' },
          { status: 409 }
        );
      }
    }

    const otpRes = await createEmailOtp({
      userUid: record.uid,
      targetEmail,
      purpose,
      cooldownSec: 60,
      ttlMinutes: 15,
    });

    if (otpRes.cooldown) {
      return NextResponse.json(
        {
          error: `Please wait ${otpRes.retryAfterSec}s before requesting another code.`,
          retryAfterSec: otpRes.retryAfterSec,
        },
        { status: 429 }
      );
    }

    if (!otpRes.ok) {
      return NextResponse.json({ error: otpRes.error || 'Could not generate code.' }, { status: 400 });
    }

    const origin = new URL(request.url).origin || 'https://uilcbtpractice.netlify.app';
    const linkTok = createVerifyLinkToken({
      uid: record.uid,
      email: targetEmail,
      purpose,
      ttlHours: 48,
    });
    const verifyLinkUrl = `${origin}/api/auth/verify-link?token=${encodeURIComponent(linkTok)}`;

    const mailRes = await sendVerificationCodeEmail({
      toEmail: targetEmail,
      fullName: record.fullName,
      code: otpRes.code,
      purpose,
      verifyLinkUrl,
    });

    if (!mailRes?.sent) {
      reportBackendFailure({
        dedupeKey: 'auth:send_code_delivery_failed',
        severity: 'critical',
        subsystem: 'email',
        title: 'OTP verification email delivery failed (502)',
        details: `Target: ${targetEmail} (${purpose})\nError: ${mailRes?.error || 'Unknown error'}`,
        route: '/api/auth/send-code',
      }).catch(() => {});
      return NextResponse.json(
        {
          error:
            mailRes?.error ||
            'Unable to send the verification email right now. Please check your email address or try again shortly.',
          sent: false,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      sent: true,
      targetEmail,
      purpose,
      resendAfterSec: 60,
    });
  } catch (err) {
    console.error('[auth/send-code] error:', err);
    reportBackendFailure({
      dedupeKey: 'api:500:/api/auth/send-code',
      severity: 'critical',
      subsystem: 'auth',
      title: 'OTP send-code endpoint failed (500)',
      details: err?.stack || err?.message || 'Unknown send-code error',
      route: '/api/auth/send-code',
    }).catch(() => {});
    return NextResponse.json(
      { error: 'Unable to send verification code right now.' },
      { status: 500 }
    );
  }
}
