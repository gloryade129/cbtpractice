import { NextResponse } from 'next/server';
import {
  getUserByEmail,
  readSessionFromCookies,
  sanitizeProgress,
  saveUserRecord,
  syncLeaderboardForUser,
} from '@/lib/serverStore';

export async function PUT(request) {
  try {
    const session = await readSessionFromCookies();
    if (!session) {
      return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
    }

    const record = await getUserByEmail(session.email);
    if (!record) {
      return NextResponse.json({ error: 'Account not found.' }, { status: 404 });
    }

    const body = await request.json();
    record.progress = sanitizeProgress(body?.progress);
    record.updatedAt = new Date().toISOString();

    await saveUserRecord(record);
    await syncLeaderboardForUser(record);

    return NextResponse.json({ ok: true, progress: record.progress });
  } catch (err) {
    console.error('[progress] error:', err);
    return NextResponse.json({ error: 'Failed to save progress.' }, { status: 500 });
  }
}
