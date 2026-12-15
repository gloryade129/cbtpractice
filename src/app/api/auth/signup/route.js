import crypto from 'crypto';
import { NextResponse } from 'next/server';
import {
  createEmailOtp,
  createSessionToken,
  createVerifyLinkToken,
  getUserByEmail,
  hashPassword,
  normalizeEmail,
  publicUserShape,
  sanitizeProgress,
  saveUserRecord,
  SESSION_COOKIE,
  sessionCookieOptions,
  syncLeaderboardForUser,
} from '@/lib/serverStore';
import { sendVerificationCodeEmail } from '@/lib/emailClient';
import { reportBackendFailure } from '@/lib/systemAlerts';

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const fullName = String(body?.fullName || '').trim();
    const email = normalizeEmail(body?.email);
    const password = String(body?.password || '');
    const hasConfirm = body?.confirmPassword !== undefined;
    const confirmPassword = String(body?.confirmPassword || '');

    if (fullName.length < 2) {
      return NextResponse.json({ error: 'Please enter your full name.' }, { status: 400 });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long.' },
        { status: 400 }
      );
    }
    if (hasConfirm && password !== confirmPassword) {
      return NextResponse.json(
        { error: 'Passwords do not match. Please confirm your password.' },
        { status: 400 }
      );
    }

    const existing = await getUserByEmail(email);
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists. Try signing in instead.' },
        { status: 409 }
      );
    }

    const { salt, hash } = hashPassword(password);
    const uid = crypto.randomUUID();
    const progress = sanitizeProgress(body?.localProgress);

    const record = {
      uid,
      email,
      fullName,
      passwordSalt: salt,
      passwordHash: hash,
      progress,
      emailVerified: false,
      emailVerifiedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await saveUserRecord(record);
    await syncLeaderboardForUser(record);

    let verificationSent = false;
    let verificationError = null;
    const otpRes = await createEmailOtp({
      userUid: uid,
      targetEmail: email,
      purpose: 'verify_email',
      cooldownSec: 60,
      ttlMinutes: 15,
    });
    if (otpRes.ok) {
      const origin = new URL(request.url).origin || 'https://uilcbtpractice.netlify.app';
      const linkTok = createVerifyLinkToken({ uid, email, purpose: 'verify_email', ttlHours: 48 });
      const verifyLinkUrl = `${origin}/api/auth/verify-link?token=${encodeURIComponent(linkTok)}`;
      const mailRes = await sendVerificationCodeEmail({
        toEmail: email,
        fullName,
        code: otpRes.code,
        purpose: 'verify_email',
        verifyLinkUrl,
      });
      verificationSent = Boolean(mailRes?.sent);
      if (!verificationSent) {
        verificationError = mailRes?.error || 'Could not deliver verification email right now.';
        reportBackendFailure({
          dedupeKey: 'auth:signup_verification_failed',
          severity: 'critical',
          subsystem: 'email',
          title: 'Signup verification email failed to deliver',
          details: `Student: ${email}\nError: ${verificationError}`,
          route: '/api/auth/signup',
        }).catch(() => {});
      }
    }

    const token = createSessionToken({ uid, email, fullName });
    const res = NextResponse.json({
      user: publicUserShape(record),
      progress: record.progress,
      verificationSent,
      verificationError,
      resendAfterSec: 60,
    });
    res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
    return res;
  } catch (err) {
    console.error('[auth/signup] error:', err);
    reportBackendFailure({
      dedupeKey: 'api:500:/api/auth/signup',
      severity: 'critical',
      subsystem: 'auth',
      title: 'Signup endpoint failed (500)',
      details: err?.stack || err?.message || 'Unknown signup failure',
      route: '/api/auth/signup',
    }).catch(() => {});
    return NextResponse.json({ error: 'Unable to create account right now.' }, { status: 500 });
  }
}
