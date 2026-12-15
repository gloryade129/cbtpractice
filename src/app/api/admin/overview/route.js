import { NextResponse } from 'next/server';
import { COURSE_LIST } from '@/data/courses';
import { getBrevoAccountsHealth, isBrevoConfigured } from '@/lib/emailClient';
import { isGreenApiConfigured } from '@/lib/greenApi';
import {
  getAdminOverview,
  readAdminSessionFromCookies,
  updateMaterialSubmissionStatus,
  updateQuestionReportStatus,
  updateSystemAlertStatus,
  logAdminAction,
} from '@/lib/serverStore';

export async function GET() {
  const admin = await readAdminSessionFromCookies().catch(() => null);
  if (!admin) {
    return NextResponse.json(
      { error: 'Admin authentication required.', code: 'ADMIN_AUTH_REQUIRED' },
      { status: 401 }
    );
  }

  try {
    const [overview, brevoAccounts] = await Promise.all([
      getAdminOverview(),
      getBrevoAccountsHealth().catch(() => []),
    ]);

    const catalogSummary = COURSE_LIST.map((c) => {
      const setA = c.questions?.length || 0;
      const setB = c.questionSets?.b?.questions?.length || 0;
      const setC = c.questionSets?.c?.questions?.length || 0;
      const theory = c.theoryQuestions?.length || 0;
      const materials = c.materials?.length || 0;
      return {
        id: c.id,
        code: c.code,
        title: c.title,
        department: c.department,
        level: c.level,
        examFormat: c.examFormat,
        setA,
        setB,
        setC,
        totalCbt: setA + setB + setC,
        theory,
        materials,
      };
    });

    return NextResponse.json({
      ...overview,
      admin,
      catalogSummary,
      brevoAccounts,
      integrations: {
        brevo: isBrevoConfigured(),
        greenApi: isGreenApiConfigured(),
        postgres: true,
        vercelBlob: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Failed to load admin overview.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  const admin = await readAdminSessionFromCookies().catch(() => null);
  if (!admin) {
    return NextResponse.json(
      { error: 'Admin authentication required.', code: 'ADMIN_AUTH_REQUIRED' },
      { status: 401 }
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    if (body.submissionId) {
      const submissionId = Number(body.submissionId);
      if (!Number.isInteger(submissionId) || submissionId <= 0) {
        return NextResponse.json({ error: 'Invalid submissionId.' }, { status: 400 });
      }
      const allowed = ['pending', 'reviewed', 'published'];
      const status = allowed.includes(body.status) ? body.status : 'published';
      const updated = await updateMaterialSubmissionStatus(submissionId, status);
      await logAdminAction({
        adminEmail: admin.email,
        action: 'update_submission',
        target: `#${submissionId}`,
        details: `Set status to ${status}`,
      }).catch(() => {});
      return NextResponse.json({ ok: true, submission: updated });
    }

    if (body.alertId) {
      const alertId = Number(body.alertId);
      const status = body.status === 'resolved' ? 'resolved' : 'open';
      if (!Number.isInteger(alertId) || alertId <= 0) {
        return NextResponse.json({ error: 'Invalid alertId.' }, { status: 400 });
      }
      const updated = await updateSystemAlertStatus(alertId, status);
      await logAdminAction({
        adminEmail: admin.email,
        action: 'update_system_alert',
        target: `#${alertId}`,
        details: `Set alert status to ${status}`,
      }).catch(() => {});
      return NextResponse.json({ ok: true, alert: updated });
    }

    const reportId = Number(body.reportId);
    const status = body.status === 'resolved' ? 'resolved' : 'open';
    if (!Number.isInteger(reportId) || reportId <= 0) {
      return NextResponse.json({ error: 'Invalid reportId.' }, { status: 400 });
    }
    const updated = await updateQuestionReportStatus(reportId, status);
    await logAdminAction({
      adminEmail: admin.email,
      action: 'update_report',
      target: `#${reportId}`,
      details: `Set status to ${status}`,
    }).catch(() => {});
    return NextResponse.json({ ok: true, report: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Unable to update status.' },
      { status: 500 }
    );
  }
}
