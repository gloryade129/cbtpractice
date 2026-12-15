import { NextResponse } from 'next/server';
import { ADMIN_EMAIL } from '@/lib/contactConfig';
import { isBrevoConfigured } from '@/lib/emailClient';
import { isGreenApiConfigured } from '@/lib/greenApi';
import {
  getAdminOverview,
  readSessionFromCookies,
  updateQuestionReportStatus,
} from '@/lib/serverStore';

async function requireCreatorAdmin() {
  const session = await readSessionFromCookies().catch(() => null);
  if (!session?.email || session.email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    return null;
  }
  return session;
}

export async function GET() {
  const admin = await requireCreatorAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Creator access required.' }, { status: 403 });
  }

  try {
    const overview = await getAdminOverview();
    return NextResponse.json({
      ...overview,
      adminEmail: admin.email,
      integrations: {
        brevo: isBrevoConfigured(),
        greenApi: isGreenApiConfigured(),
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Failed to load creator overview.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  const admin = await requireCreatorAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Creator access required.' }, { status: 403 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const reportId = Number(body.reportId);
    const status = body.status === 'resolved' ? 'resolved' : 'open';
    if (!Number.isInteger(reportId) || reportId <= 0) {
      return NextResponse.json({ error: 'Invalid reportId.' }, { status: 400 });
    }
    const updated = await updateQuestionReportStatus(reportId, status);
    return NextResponse.json({ ok: true, report: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Unable to update report status.' },
      { status: 500 }
    );
  }
}
