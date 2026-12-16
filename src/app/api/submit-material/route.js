import { NextResponse } from 'next/server';
import {
  COURSE_LIST,
  getCourseQuestions,
  getCourseTheoryQuestions,
} from '@/data/courses';
import {
  getExistingSubmissionCatalog,
  readSessionFromCookies,
  saveMaterialSubmission,
} from '@/lib/serverStore';
import { sendMaterialSubmissionEmail } from '@/lib/emailClient';
import { reportBackendFailure } from '@/lib/systemAlerts';

export function normalizeCourseCode(raw) {
  return String(raw || '')
    .toUpperCase()
    .replace(/^UIL[-_\s]*/i, '')
    .replace(/[^A-Z0-9]/g, '');
}

function getLiveCourseCatalog() {
  return COURSE_LIST.map((c) => {
    const setA = getCourseQuestions(c, 'a').length;
    const setB = getCourseQuestions(c, 'b').length;
    const setC = getCourseQuestions(c, 'c').length;
    const totalCbt = setA + setB + setC;
    const theoryCount = getCourseTheoryQuestions(c).length;
    const materialsCount = Array.isArray(c.materials) ? c.materials.length : 0;
    const existingLinks = new Set();
    if (c.driveUrl) existingLinks.add(String(c.driveUrl).trim().toLowerCase());
    for (const d of c.driveLinks || []) {
      if (d?.url) existingLinks.add(String(d.url).trim().toLowerCase());
    }
    for (const m of c.materials || []) {
      if (m?.driveUrl) existingLinks.add(String(m.driveUrl).trim().toLowerCase());
      if (m?.localUrl) existingLinks.add(String(m.localUrl).trim().toLowerCase());
    }
    return {
      id: c.id,
      code: c.code,
      normalizedCode: normalizeCourseCode(c.code),
      title: c.title,
      department: c.department,
      totalCbt,
      theoryCount,
      materialsCount,
      url: `/${c.id}`,
      existingLinks: Array.from(existingLinks),
    };
  });
}

export async function GET() {
  try {
    const liveCourses = getLiveCourseCatalog();
    const liveCodes = new Set(liveCourses.map((c) => c.normalizedCode));

    const subs = await getExistingSubmissionCatalog().catch(() => []);
    const inReviewMap = new Map();
    for (const s of subs) {
      const norm = normalizeCourseCode(s.course_code);
      if (!norm || liveCodes.has(norm)) continue;
      if (!inReviewMap.has(norm)) {
        inReviewMap.set(norm, {
          normalizedCode: norm,
          code: String(s.course_code || '').trim().toUpperCase(),
          title: s.course_title || '',
          status: s.status || 'pending',
        });
      }
    }

    return NextResponse.json(
      {
        liveCourses: liveCourses.map(({ existingLinks: _omit, ...rest }) => rest),
        inReviewCourses: Array.from(inReviewMap.values()),
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    return NextResponse.json(
      { liveCourses: getLiveCourseCatalog().map(({ existingLinks: _omit, ...rest }) => rest), inReviewCourses: [] },
      { status: 200 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const courseCode = String(body.courseCode || '').trim().toUpperCase().slice(0, 32);
    const courseTitle = String(body.courseTitle || '').trim().slice(0, 140);
    const rawFormat = String(body.examFormat || 'cbt').toLowerCase();
    const examFormat = ['cbt', 'written', 'hybrid'].includes(rawFormat) ? rawFormat : 'cbt';
    const department = String(body.department || '').trim().slice(0, 100);
    const submitterRole = body.submitterRole === 'class_rep' ? 'class_rep' : 'student';
    const isUpdateForExisting = Boolean(body.isUpdateForExisting);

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

    // Check against live courses + existing submissions
    const normCode = normalizeCourseCode(courseCode);
    const liveCourses = getLiveCourseCatalog();
    const liveMatch = liveCourses.find((c) => c.normalizedCode === normCode);
    const pastSubs = await getExistingSubmissionCatalog().catch(() => []);
    const matchingSubs = pastSubs.filter((s) => normalizeCourseCode(s.course_code) === normCode);

    if (liveMatch || matchingSubs.length > 0) {
      if (!isUpdateForExisting) {
        const msg = liveMatch
          ? `${liveMatch.code} is already live on the portal (${liveMatch.totalCbt} CBT Qs, ${liveMatch.materialsCount} PDFs). Open it directly instead of re-uploading, OR tick "Adding a missing handout / past question" if you have something new.`
          : `${courseCode} has already been submitted and is currently in review. Tick "Adding a missing handout / past question" only if you are adding something different.`;
        return NextResponse.json(
          {
            error: msg,
            code: 'COURSE_ALREADY_EXISTS',
            existingCourse: liveMatch
              ? {
                  code: liveMatch.code,
                  title: liveMatch.title,
                  url: liveMatch.url,
                  totalCbt: liveMatch.totalCbt,
                  theoryCount: liveMatch.theoryCount,
                  materialsCount: liveMatch.materialsCount,
                }
              : {
                  code: courseCode,
                  title: matchingSubs[0]?.course_title || '',
                  status: matchingSubs[0]?.status || 'pending',
                },
          },
          { status: 409 }
        );
      }

      if (notes.length < 12) {
        return NextResponse.json(
          {
            error:
              'Please describe which NEW missing handout, lecture slide, or past question you are adding (at least 12 characters).',
            code: 'UPDATE_NOTE_REQUIRED',
          },
          { status: 400 }
        );
      }

      // Reject if every submitted Drive link / filename already exists for this course
      const knownUrls = new Set(liveMatch?.existingLinks || []);
      const knownNames = new Set();
      for (const s of matchingSubs) {
        for (const u of s.drive_links || []) {
          if (u) knownUrls.add(String(u).trim().toLowerCase());
        }
        for (const f of s.uploaded_files || []) {
          if (f?.name) knownNames.add(String(f.name).trim().toLowerCase());
        }
      }

      const allLinksDup =
        driveLinks.length > 0 && driveLinks.every((u) => knownUrls.has(u.trim().toLowerCase()));
      const allFilesDup =
        uploadedFiles.length > 0 &&
        uploadedFiles.every((f) => knownNames.has(f.name.trim().toLowerCase()));

      if ((driveLinks.length === 0 || allLinksDup) && (uploadedFiles.length === 0 || allFilesDup)) {
        return NextResponse.json(
          {
            error:
              'Those exact Google Drive link(s) or filename(s) have already been uploaded for this course.',
            code: 'DUPLICATE_MATERIAL',
          },
          { status: 409 }
        );
      }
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
