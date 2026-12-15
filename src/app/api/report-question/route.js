import { NextResponse } from 'next/server';
import { getVerifiedSessionUser, saveQuestionReport } from '@/lib/serverStore';
import { sendQuestionReportEmail } from '@/lib/emailClient';
import { reportBackendFailure } from '@/lib/systemAlerts';

export async function POST(request) {
  try {
    const { record } = await getVerifiedSessionUser();
    if (!record) {
      return NextResponse.json(
        { error: 'Please sign in first to report a question.', code: 'AUTH_REQUIRED' },
        { status: 401 }
      );
    }
    if (!record.emailVerified) {
      return NextResponse.json(
        { error: 'Please verify your email address first.', code: 'EMAIL_NOT_VERIFIED' },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const courseId = String(body.courseId || '').trim().slice(0, 40);
    const questionId = String(body.questionId || '').trim().slice(0, 80);
    const setId = String(body.setId || 'a').trim().slice(0, 16);
    const reason = String(body.reason || '').trim().slice(0, 120);
    const details = String(body.details || '').trim().slice(0, 1200);
    const questionExcerpt = String(body.questionExcerpt || '').trim().slice(0, 260);

    if (!courseId || !questionId || !reason) {
      return NextResponse.json(
        { error: 'Course ID, Question ID, and reason are required.' },
        { status: 400 }
      );
    }

    const userName = record.fullName;
    const userEmail = record.email;

    const saved = await saveQuestionReport({
      userEmail,
      userName,
      courseId,
      questionId,
      setId,
      questionExcerpt,
      reason,
      details,
    });

    const emailRes = await sendQuestionReportEmail({
      courseId,
      questionId,
      setId,
      questionExcerpt,
      reason,
      details,
      userName,
      userEmail,
    });

    return NextResponse.json({
      ok: true,
      id: saved?.id || null,
      emailSent: Boolean(emailRes?.sent),
    });
  } catch (err) {
    reportBackendFailure({
      dedupeKey: 'api:500:/api/report-question',
      severity: 'critical',
      subsystem: 'api',
      title: 'Question report endpoint failed (500)',
      details: err?.stack || err?.message || 'Unknown report-question error',
      route: '/api/report-question',
    }).catch(() => {});
    return NextResponse.json(
      { error: err?.message || 'Unable to submit report right now.' },
      { status: 500 }
    );
  }
}
