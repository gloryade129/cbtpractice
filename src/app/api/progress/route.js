import { NextResponse } from 'next/server';
import {
  getVerifiedSessionUser,
  sanitizeProgress,
  saveUserRecord,
  syncLeaderboardForUser,
} from '@/lib/serverStore';

export async function PUT(request) {
  try {
    const { record } = await getVerifiedSessionUser();
    if (!record) {
      return NextResponse.json({ error: 'Not signed in.', code: 'AUTH_REQUIRED' }, { status: 401 });
    }
    if (!record.emailVerified) {
      return NextResponse.json(
        { error: 'Please verify your email address to sync progress.', code: 'EMAIL_NOT_VERIFIED' },
        { status: 403 }
      );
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
