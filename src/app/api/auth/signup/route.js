import crypto from 'crypto';
import { NextResponse } from 'next/server';
import {
  createSessionToken,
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

export async function POST(request) {
  try {
    const body = await request.json();
    const fullName = String(body?.fullName || '').trim();
    const email = normalizeEmail(body?.email);
    const password = String(body?.password || '');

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
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await saveUserRecord(record);
    await syncLeaderboardForUser(record);

    const token = createSessionToken({ uid, email, fullName });
    const res = NextResponse.json({
      user: publicUserShape(record),
      progress: record.progress,
    });
    res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
    return res;
  } catch (err) {
    console.error('[auth/signup] error:', err);
    return NextResponse.json({ error: 'Unable to create account right now.' }, { status: 500 });
  }
}
