import { NextResponse } from 'next/server';
import {
  createSessionToken,
  getUserByEmail,
  mergeProgress,
  normalizeEmail,
  publicUserShape,
  saveUserRecord,
  SESSION_COOKIE,
  sessionCookieOptions,
  syncLeaderboardForUser,
  verifyPassword,
} from '@/lib/serverStore';
import { reportBackendFailure } from '@/lib/systemAlerts';

export async function POST(request) {
  try {
    const body = await request.json();
    const email = normalizeEmail(body?.email);
    const password = String(body?.password || '');

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Please enter both your email and password.' },
        { status: 400 }
      );
    }

    const record = await getUserByEmail(email);
    if (!record) {
      return NextResponse.json(
        {
          error:
            "Account not found. If you signed up earlier, switch to 'Create Account' to re-register — your saved progress on this device will be kept.",
        },
        { status: 401 }
      );
    }
    if (!verifyPassword(password, record.passwordSalt, record.passwordHash)) {
      return NextResponse.json(
        { error: 'Incorrect password. Please try again.' },
        { status: 401 }
      );
    }

    if (body?.localProgress) {
      record.progress = mergeProgress(record.progress, body.localProgress);
      record.updatedAt = new Date().toISOString();
      await saveUserRecord(record);
      await syncLeaderboardForUser(record);
    }

    const token = createSessionToken({
      uid: record.uid,
      email: record.email,
      fullName: record.fullName,
    });

    const res = NextResponse.json({
      user: publicUserShape(record),
      progress: record.progress,
    });
    res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
    return res;
  } catch (err) {
    console.error('[auth/login] error:', err);
    reportBackendFailure({
      dedupeKey: 'api:500:/api/auth/login',
      severity: 'critical',
      subsystem: 'auth',
      title: 'Login endpoint failed (500)',
      details: err?.stack || err?.message || 'Unknown login failure',
      route: '/api/auth/login',
    }).catch(() => {});
    return NextResponse.json({ error: 'Unable to sign in right now.' }, { status: 500 });
  }
}
