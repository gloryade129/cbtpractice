import { NextResponse } from 'next/server';
import { fetchLeaderboard } from '@/lib/serverStore';

const VALID_COURSES = ['mcm201', 'ift211', 'cos201'];

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const raw = searchParams.get('course') || searchParams.get('courseId');
    const courseId = VALID_COURSES.includes(raw) ? raw : 'mcm201';
    const rows = await fetchLeaderboard(courseId);
    return NextResponse.json({ rows }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('[leaderboard] error:', err);
    return NextResponse.json({ rows: [] }, { headers: { 'Cache-Control': 'no-store' } });
  }
}
