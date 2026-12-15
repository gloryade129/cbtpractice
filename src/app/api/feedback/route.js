import { NextResponse } from 'next/server';
import { getVerifiedSessionUser, saveFeedback } from '@/lib/serverStore';
import { sendFeedbackEmail } from '@/lib/emailClient';
import { reportBackendFailure } from '@/lib/systemAlerts';

export async function POST(request) {
  try {
    const { record } = await getVerifiedSessionUser();
    if (!record) {
      return NextResponse.json(
        {
          error: 'Please sign in with a verified account to submit feedback.',
          code: 'AUTH_REQUIRED',
        },
        { status: 401 }
      );
    }
    if (!record.emailVerified) {
      return NextResponse.json(
        {
          error: 'Please verify your email address before submitting feedback.',
          code: 'EMAIL_NOT_VERIFIED',
        },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const rating = Number(body.rating);
    const message = String(body.message || '').trim().slice(0, 2000);
    const category = String(body.category || 'General').trim().slice(0, 80);
    const courseId = body.courseId ? String(body.courseId).trim().slice(0, 40) : null;
    const activityType = body.activityType ? String(body.activityType).trim().slice(0, 60) : null;
    const scorePct =
      body.scorePct !== null && body.scorePct !== undefined && !Number.isNaN(Number(body.scorePct))
        ? Math.max(0, Math.min(100, Math.round(Number(body.scorePct))))
        : null;
    const pageUrl = body.pageUrl ? String(body.pageUrl).trim().slice(0, 300) : null;

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'Please select a star rating between 1 and 5.' },
        { status: 400 }
      );
    }
    if (message.length < 3) {
      return NextResponse.json(
        { error: 'Please write a short comment or suggestion.' },
        { status: 400 }
      );
    }

    // Strictly lock email and name to the verified account in Postgres
    const userName = record.fullName;
    const userEmail = record.email;

    const saved = await saveFeedback({
      userEmail,
      userName,
      courseId,
      activityType,
      scorePct,
      rating,
      category,
      message,
      pageUrl,
    });

    const emailRes = await sendFeedbackEmail({
      rating,
      category,
      message,
      courseId,
      activityType,
      scorePct,
      userName,
      userEmail,
      pageUrl,
    });

    return NextResponse.json({
      ok: true,
      id: saved?.id || null,
      userEmail,
      emailSent: Boolean(emailRes?.sent),
    });
  } catch (err) {
    reportBackendFailure({
      dedupeKey: 'api:500:/api/feedback',
      severity: 'critical',
      subsystem: 'api',
      title: 'Feedback submission failed (500)',
      details: err?.stack || err?.message || 'Unknown feedback error',
      route: '/api/feedback',
    }).catch(() => {});
    return NextResponse.json(
      { error: err?.message || 'Unable to save feedback right now.' },
      { status: 500 }
    );
  }
}
