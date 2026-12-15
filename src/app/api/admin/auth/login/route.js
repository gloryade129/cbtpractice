import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  adminSessionCookieOptions,
  authenticateAdmin,
  createAdminSessionToken,
  logAdminAction,
} from '@/lib/serverStore';

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Admin email and password are required.' },
        { status: 400 }
      );
    }

    const admin = await authenticateAdmin({ email, password });
    if (!admin) {
      return NextResponse.json(
        { error: 'Invalid admin credentials. Please check your email and password.' },
        { status: 401 }
      );
    }

    await logAdminAction({
      adminEmail: admin.email,
      action: 'admin_login',
      target: admin.email,
      details: 'Signed into Admin Command Center.',
    }).catch(() => {});

    const token = createAdminSessionToken(admin);
    const res = NextResponse.json({ ok: true, admin });
    res.cookies.set(ADMIN_COOKIE_NAME, token, adminSessionCookieOptions());
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Unable to sign in.' },
      { status: 500 }
    );
  }
}
