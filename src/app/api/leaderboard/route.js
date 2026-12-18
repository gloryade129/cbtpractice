import { NextResponse } from 'next/server';
import { COURSE_IDS } from '@/data/courses';
import { fetchLeaderboard } from '@/lib/serverStore';
import { reportBackendFailure } from '@/lib/systemAlerts';

const VALID_COURSES = COURSE_IDS;

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const raw = searchParams.get('course') || searchParams.get('courseId');
    const courseId = VALID_COURSES.includes(raw) ? raw : 'mcm201';
    const rows = await fetchLeaderboard(courseId);
    return NextResponse.json({ rows }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('[leaderboard] error:', err);
    reportBackendFailure({
      dedupeKey: 'api:500:/api/leaderboard',
      severity: 'critical',
      subsystem: 'database',
      title: 'Leaderboard query failed',
      details: err?.stack || err?.message || 'Unknown leaderboard query error',
      route: '/api/leaderboard',
    }).catch(() => {});
    return NextResponse.json({ rows: [] }, { headers: { 'Cache-Control': 'no-store' } });
  }
}
