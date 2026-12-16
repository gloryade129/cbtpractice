import { NextResponse } from 'next/server';
import {
  getVerifiedSessionUser,
  hasUserCompletedPricingSurvey,
  getPricingSurveyEnabled,
  publicUserShape,
  sanitizeProgress,
} from '@/lib/serverStore';

export async function GET() {
  try {
    const { record } = await getVerifiedSessionUser();
    if (!record) {
      return NextResponse.json(
        { user: null, progress: null, pricingSurveyCompleted: false, pricingSurveyEnabled: false },
        { headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const [pricingSurveyCompleted, pricingSurveyEnabled] = await Promise.all([
      record.emailVerified ? hasUserCompletedPricingSurvey(record.uid).catch(() => false) : Promise.resolve(false),
      getPricingSurveyEnabled().catch(() => true),
    ]);

    return NextResponse.json(
      {
        user: publicUserShape(record),
        progress: sanitizeProgress(record.progress),
        pricingSurveyCompleted: Boolean(pricingSurveyCompleted),
        pricingSurveyEnabled: Boolean(pricingSurveyEnabled),
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('[auth/me] error:', err);
    return NextResponse.json(
      { user: null, progress: null, pricingSurveyCompleted: false, pricingSurveyEnabled: false },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
