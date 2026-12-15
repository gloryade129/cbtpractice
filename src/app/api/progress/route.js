import { NextResponse } from 'next/server';
import {
  getVerifiedSessionUser,
  sanitizeProgress,
  saveUserRecord,
  syncLeaderboardForUser,
} from '@/lib/serverStore';
import { reportBackendFailure } from '@/lib/systemAlerts';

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
    reportBackendFailure({
      dedupeKey: 'api:500:/api/progress',
      severity: 'critical',
      subsystem: 'database',
      title: 'Progress sync failed (500)',
      details: err?.stack || err?.message || 'Unknown progress sync error',
      route: '/api/progress',
    }).catch(() => {});
    return NextResponse.json({ error: 'Failed to save progress.' }, { status: 500 });
  }
}
