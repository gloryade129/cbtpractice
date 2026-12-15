import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  adminSessionCookieOptions,
  createAdminSessionToken,
  createOrResetAdminAccount,
  logAdminAction,
  verifyAdminInviteToken,
} from '@/lib/serverStore';

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const token = String(body.token || '').trim();
    const fullName = String(body.fullName || 'Glory Adeniran').trim();
    const password = String(body.password || '');
    const confirmPassword = String(body.confirmPassword || '');

    const invite = verifyAdminInviteToken(token);
    if (!invite?.email) {
      return NextResponse.json(
        { error: 'This Admin Setup link is invalid or has expired.' },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Admin password must be at least 8 characters.' },
        { status: 400 }
      );
    }
    if (password !== confirmPassword) {
      return NextResponse.json({ error: 'Passwords do not match.' }, { status: 400 });
    }

    const admin = await createOrResetAdminAccount({
      email: invite.email,
      fullName,
      password,
      role: 'owner',
    });

    await logAdminAction({
      adminEmail: admin.email,
      action: 'admin_setup',
      target: admin.email,
      details: 'Created/updated owner admin account via secure setup invite.',
    }).catch(() => {});

    const sessionTok = createAdminSessionToken({
      id: admin.id,
      email: admin.email,
      fullName: admin.full_name,
      role: admin.role,
    });

    const res = NextResponse.json({
      ok: true,
      admin: {
        id: admin.id,
        email: admin.email,
        fullName: admin.full_name,
        role: admin.role,
      },
    });
    res.cookies.set(ADMIN_COOKIE_NAME, sessionTok, adminSessionCookieOptions());
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Unable to complete admin setup.' },
      { status: 500 }
    );
  }
}
