import { NextResponse } from 'next/server';
import { getVerifiedSessionUser, savePricingSurveyResponse } from '@/lib/serverStore';
import { reportBackendFailure } from '@/lib/systemAlerts';

const ALLOWED_TIERS = new Set(['yes_300', 'yes_200', 'semester_500', 'no_free']);
const ALLOWED_FEATURES = new Set([
  'more_courses',
  'written_guides',
  'offline_pdfs',
  'ai_tutor',
  'exam_drops',
]);

export async function POST(request) {
  try {
    const { record } = await getVerifiedSessionUser();
    if (!record) {
      return NextResponse.json(
        { error: 'Please sign in first to submit feedback.', code: 'AUTH_REQUIRED' },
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
    const willingness = String(body.willingness || '').trim();
    if (!ALLOWED_TIERS.has(willingness)) {
      return NextResponse.json(
        { error: 'Please choose one pricing option before submitting.' },
        { status: 400 }
      );
    }

    const desiredFeatures = Array.isArray(body.desiredFeatures)
      ? Array.from(
          new Set(
            body.desiredFeatures
              .map((x) => String(x || '').trim())
              .filter((x) => ALLOWED_FEATURES.has(x))
          )
        ).slice(0, 2)
      : [];

    const suggestion = String(body.suggestion || '').trim().slice(0, 600);
    const courseContext = String(body.courseContext || '').trim().slice(0, 60);

    await savePricingSurveyResponse({
      userUid: record.uid,
      userEmail: record.email,
      userName: record.fullName,
      willingness,
      desiredFeatures,
      suggestion,
      courseContext,
    });

    return NextResponse.json({ ok: true, completed: true });
  } catch (err) {
    reportBackendFailure({
      dedupeKey: 'api:500:/api/pricing-survey',
      severity: 'critical',
      subsystem: 'api',
      title: 'Pricing survey endpoint failed (500)',
      details: err?.stack || err?.message || 'Unknown pricing-survey error',
      route: '/api/pricing-survey',
    }).catch(() => {});
    return NextResponse.json(
      { error: err?.message || 'Unable to save response right now.' },
      { status: 500 }
    );
  }
}
