import { NextResponse } from 'next/server';
import { getUserByEmail, normalizeEmail } from '@/lib/serverStore';

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = normalizeEmail(body?.email);
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const existing = await getUserByEmail(email);
    return NextResponse.json({ exists: Boolean(existing) });
  } catch (err) {
    console.error('[auth/check-email] error:', err);
    return NextResponse.json({ error: 'Unable to check email right now.' }, { status: 500 });
  }
}
