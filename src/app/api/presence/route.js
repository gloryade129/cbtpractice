import { NextResponse } from 'next/server';
import {
  getVerifiedSessionUser,
  readAdminSessionFromCookies,
  readSessionFromCookies,
  upsertLivePresence,
} from '@/lib/serverStore';

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const sessionId = String(body.sessionId || '').trim();
    if (!sessionId) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const admin = await readAdminSessionFromCookies().catch(() => null);
    const session = await readSessionFromCookies().catch(() => null);

    let category = 'guest';
    let userUid = null;
    let userEmail = null;
    let userName = null;

    if (admin && String(body.pathname || '').startsWith('/admin')) {
      category = 'admin';
      userUid = admin.id;
      userEmail = admin.email;
      userName = admin.fullName;
    } else if (session?.uid) {
      const verified = await getVerifiedSessionUser().catch(() => null);
      userUid = session.uid;
      userEmail = session.email;
      userName = session.fullName;
      category = verified ? 'verified' : 'unverified';
    }

    await upsertLivePresence({
      sessionId,
      userUid,
      userEmail,
      userName,
      category,
      courseId: body.courseId || 'home',
      activity: body.activity || 'browsing',
      deviceType: body.deviceType === 'mobile' ? 'mobile' : 'desktop',
      pathname: body.pathname || '/',
    });

    return NextResponse.json({ ok: true, category });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
