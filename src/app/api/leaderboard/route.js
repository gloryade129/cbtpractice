import { NextResponse } from 'next/server';
import { fetchLeaderboard } from '@/lib/serverStore';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get('course') === 'ift211' ? 'ift211' : 'mcm201';
    const rows = await fetchLeaderboard(courseId);
    return NextResponse.json({ rows }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('[leaderboard] error:', err);
    return NextResponse.json({ rows: [] }, { headers: { 'Cache-Control': 'no-store' } });
  }
}
