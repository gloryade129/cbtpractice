import { NextResponse } from 'next/server';
import { readSessionFromCookies, saveMaterialSubmission } from '@/lib/serverStore';
import { sendMaterialSubmissionEmail } from '@/lib/emailClient';
import { reportBackendFailure } from '@/lib/systemAlerts';

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const courseCode = String(body.courseCode || '').trim().toUpperCase().slice(0, 32);
    const courseTitle = String(body.courseTitle || '').trim().slice(0, 140);
    const rawFormat = String(body.examFormat || 'cbt').toLowerCase();
    const examFormat = ['cbt', 'written', 'hybrid'].includes(rawFormat) ? rawFormat : 'cbt';
    const department = String(body.department || '').trim().slice(0, 100);
    const submitterRole = body.submitterRole === 'class_rep' ? 'class_rep' : 'student';

    const session = await readSessionFromCookies().catch(() => null);
    const submitterName =
      String(body.submitterName || '').trim().slice(0, 100) || session?.fullName || 'Anonymous';
    const submitterContact =
      String(body.submitterContact || '').trim().slice(0, 140) || session?.email || '';

    const driveLinks = Array.isArray(body.driveLinks)
      ? body.driveLinks
          .map((x) => String(x || '').trim())
          .filter((x) => /^https?:\/\//i.test(x))
          .slice(0, 12)
      : [];

    const uploadedFiles = Array.isArray(body.uploadedFiles)
      ? body.uploadedFiles
          .filter((f) => f && f.url && f.name)
          .map((f) => ({
            url: String(f.url).slice(0, 500),
            name: String(f.name).slice(0, 120),
            size: Number(f.size) || 0,
            contentType: String(f.contentType || ''),
          }))
          .slice(0, 20)
      : [];

    const notes = String(body.notes || '').trim().slice(0, 2000);

    if (courseCode.length < 3) {
      return NextResponse.json(
        { error: 'Please enter a valid Course Code (e.g. COS 201 or GNS 211).' },
        { status: 400 }
      );
    }

    if (driveLinks.length === 0 && uploadedFiles.length === 0) {
      return NextResponse.json(
        { error: 'Please upload at least one image/document OR paste a Google Drive link.' },
        { status: 400 }
      );
    }

    const saved = await saveMaterialSubmission({
      courseCode,
      courseTitle,
      examFormat,
      department,
      submitterRole,
      submitterName,
      submitterContact,
      driveLinks,
      uploadedFiles,
      notes,
    });

    const emailRes = await sendMaterialSubmissionEmail({
      courseCode,
      courseTitle,
      examFormat,
      department,
      submitterRole,
      submitterName,
      submitterContact,
      driveLinks,
      uploadedFiles,
      notes,
    });

    return NextResponse.json({
      ok: true,
      id: saved?.id || null,
      emailSent: Boolean(emailRes?.sent),
    });
  } catch (err) {
    reportBackendFailure({
      dedupeKey: 'api:500:/api/submit-material',
      severity: 'critical',
      subsystem: 'uploads',
      title: 'Course material submission failed (500)',
      details: err?.stack || err?.message || 'Unknown submit-material error',
      route: '/api/submit-material',
    }).catch(() => {});
    return NextResponse.json(
      { error: err?.message || 'Unable to save submission right now.' },
      { status: 500 }
    );
  }
}
