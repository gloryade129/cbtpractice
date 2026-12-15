import { NextResponse } from 'next/server';
import {
  hasAnyAdminAccount,
  readAdminSessionFromCookies,
  verifyAdminInviteToken,
} from '@/lib/serverStore';

export async function GET(request) {
  try {
    const admin = await readAdminSessionFromCookies().catch(() => null);
    const hasAdmin = await hasAnyAdminAccount().catch(() => false);
    const url = new URL(request.url);
    const setupToken = url.searchParams.get('setup') || '';
    const invite = setupToken ? verifyAdminInviteToken(setupToken) : null;

    return NextResponse.json({
      authenticated: Boolean(admin),
      admin: admin
        ? {
            id: admin.id,
            email: admin.email,
            fullName: admin.fullName,
            role: admin.role,
          }
        : null,
      hasAdminAccount: hasAdmin,
      inviteValid: Boolean(invite),
      inviteEmail: invite?.email || null,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Unable to verify admin session.' },
      { status: 500 }
    );
  }
}
