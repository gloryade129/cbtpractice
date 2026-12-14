import { NextResponse } from 'next/server';
import {
  getUserByEmail,
  publicUserShape,
  readSessionFromCookies,
  sanitizeProgress,
} from '@/lib/serverStore';

export async function GET() {
  try {
    const session = await readSessionFromCookies();
    if (!session) {
      return NextResponse.json({ user: null, progress: null }, { headers: { 'Cache-Control': 'no-store' } });
    }

    const record = await getUserByEmail(session.email);
    if (!record) {
      return NextResponse.json({ user: null, progress: null }, { headers: { 'Cache-Control': 'no-store' } });
    }

    return NextResponse.json(
      {
        user: publicUserShape(record),
        progress: sanitizeProgress(record.progress),
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('[auth/me] error:', err);
    return NextResponse.json({ user: null, progress: null }, { headers: { 'Cache-Control': 'no-store' } });
  }
}
