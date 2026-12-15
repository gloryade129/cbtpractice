import { NextResponse } from 'next/server';
import { readSessionFromCookies, saveQuestionReport } from '@/lib/serverStore';
import { sendQuestionReportEmail } from '@/lib/emailClient';

export async function POST(request) {
  try {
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

    const session = await readSessionFromCookies().catch(() => null);
    const userName = session?.fullName || 'Student';
    const userEmail = session?.email || null;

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
    return NextResponse.json(
      { error: err?.message || 'Unable to submit report right now.' },
      { status: 500 }
    );
  }
}
