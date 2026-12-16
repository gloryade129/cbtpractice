'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Upload,
  Link2,
  Plus,
  Trash2,
  FileText,
  CheckCircle2,
  Share2,
  Check,
  Send,
  AlertTriangle,
  ExternalLink,
} from 'lucide-react';
import { COURSE_LIST, getCourseQuestions, getCourseTheoryQuestions } from '@/data/courses';
import { useCbt } from '@/context/CbtProvider';
import { CONTACT_EMAIL, CONTACT_WHATSAPP_DISPLAY } from '@/lib/contactConfig';
import styles from './SubmitMaterialClient.module.css';

function normalizeCode(raw) {
  return String(raw || '')
    .toUpperCase()
    .replace(/^UIL[-_\s]*/i, '')
    .replace(/[^A-Z0-9]/g, '');
}

const DEFAULT_LIVE_COURSES = COURSE_LIST.map((c) => ({
  id: c.id,
  code: c.code,
  normalizedCode: normalizeCode(c.code),
  title: c.title,
  totalCbt:
    getCourseQuestions(c, 'a').length +
    getCourseQuestions(c, 'b').length +
    getCourseQuestions(c, 'c').length,
  theoryCount: getCourseTheoryQuestions(c).length,
  materialsCount: Array.isArray(c.materials) ? c.materials.length : 0,
  url: `/${c.id}`,
}));

const FORMAT_OPTIONS = [
  {
    id: 'cbt',
    title: 'CBT Exam',
    desc: 'Multiple-choice / objective prep',
  },
  {
    id: 'written',
    title: 'Written / Theory Exam',
    desc: 'Essay, calculations & marking guide',
  },
  {
    id: 'hybrid',
    title: 'Both (CBT + Written)',
    desc: 'CA CBT + Written Theory final',
  },
];

function formatBytes(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function SubmitMaterialClient() {
  const { user } = useCbt();
  const fileInputRef = useRef(null);

  const [courseCode, setCourseCode] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [department, setDepartment] = useState('');
  const [examFormat, setExamFormat] = useState('cbt');
  const [submitterRole, setSubmitterRole] = useState('class_rep');
  const [submitterName, setSubmitterName] = useState('');
  const [submitterContact, setSubmitterContact] = useState('');
  const [driveLinks, setDriveLinks] = useState(['']);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [errMsg, setErrMsg] = useState('');
  const [submittedData, setSubmittedData] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [liveCourses, setLiveCourses] = useState(DEFAULT_LIVE_COURSES);
  const [inReviewCourses, setInReviewCourses] = useState([]);
  const [isUpdateForExisting, setIsUpdateForExisting] = useState(false);

  useEffect(() => {
    fetch('/api/submit-material', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.liveCourses?.length) setLiveCourses(data.liveCourses);
        if (Array.isArray(data?.inReviewCourses)) setInReviewCourses(data.inReviewCourses);
      })
      .catch(() => {});
  }, []);

  const normEntered = normalizeCode(courseCode);
  const matchedLive = normEntered.length >= 4
    ? liveCourses.find((c) => c.normalizedCode === normEntered)
    : null;
  const matchedReview = !matchedLive && normEntered.length >= 4
    ? inReviewCourses.find((c) => c.normalizedCode === normEntered)
    : null;
  const existingCourseMatch = matchedLive || matchedReview || null;

  useEffect(() => {
    if (user) {
      setSubmitterName((prev) => prev || user.fullName || '');
      setSubmitterContact((prev) => prev || user.email || '');
    }
  }, [user]);

  const copyShareUrl = async () => {
    if (typeof window === 'undefined') return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/submit`);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      setCopiedLink(false);
    }
  };

  const maybeCompressImage = async (file) => {
    if (!file || !file.type?.startsWith('image/') || file.size <= 900 * 1024) {
      return file;
    }
    try {
      const bitmap = await createImageBitmap(file);
      const maxEdge = 1800;
      const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext('2d');
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
      if (!blob || blob.size >= file.size) return file;
      const cleanName = file.name.replace(/\.[^.]+$/, '') + '.jpg';
      return new File([blob], cleanName, { type: 'image/jpeg' });
    } catch {
      return file;
    }
  };

  const handleFilesSelected = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    setErrMsg('');
    setUploadingCount((c) => c + files.length);

    for (const rawFile of files) {
      try {
        const file = await maybeCompressImage(rawFile);
        const fd = new FormData();
        fd.append('file', file);
        const res = await fetch('/api/upload-material', {
          method: 'POST',
          body: fd,
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          setErrMsg(json.error || `Failed to upload ${rawFile.name}.`);
        } else {
          setUploadedFiles((prev) => [
            ...prev,
            {
              url: json.url,
              name: json.name,
              size: json.size,
              contentType: json.contentType,
            },
          ]);
        }
      } catch {
        setErrMsg(`Upload error on ${rawFile.name}. You can also paste a Google Drive link.`);
      } finally {
        setUploadingCount((c) => Math.max(0, c - 1));
      }
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrMsg('');
    const validLinks = driveLinks.map((x) => x.trim()).filter((x) => /^https?:\/\//i.test(x));
    if (!courseCode.trim() || courseCode.trim().length < 3) {
      setErrMsg('Please enter the course code (e.g. GNS 211 or COS 201).');
      return;
    }
    if (existingCourseMatch && !isUpdateForExisting) {
      setErrMsg(
        matchedLive
          ? `${matchedLive.code} is already live on the portal. Open it above instead, or check the missing-handout box to add something new.`
          : `${courseCode.trim().toUpperCase()} has already been submitted and is currently under review.`
      );
      return;
    }
    if (existingCourseMatch && isUpdateForExisting && notes.trim().length < 12) {
      setErrMsg(
        'Please describe which NEW missing handout or past question you are adding (at least 12 characters).'
      );
      return;
    }
    if (uploadingCount > 0) {
      setErrMsg('Please wait for current file uploads to finish.');
      return;
    }
    if (uploadedFiles.length === 0 && validLinks.length === 0) {
      setErrMsg('Please upload at least one image/document OR paste a Google Drive link.');
      return;
    }

    setBusy(true);
    try {
      const res = await fetch('/api/submit-material', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseCode: courseCode.trim(),
          courseTitle: courseTitle.trim(),
          examFormat,
          department: department.trim(),
          submitterRole,
          submitterName: submitterName.trim(),
          submitterContact: submitterContact.trim(),
          driveLinks: validLinks,
          uploadedFiles,
          notes: notes.trim(),
          isUpdateForExisting: Boolean(existingCourseMatch && isUpdateForExisting),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrMsg(json.error || 'Could not submit materials right now.');
        setBusy(false);
        return;
      }
      setBusy(false);
      setSubmittedData({
        courseCode: courseCode.trim().toUpperCase(),
        examFormat,
        filesCount: uploadedFiles.length,
        linksCount: validLinks.length,
      });
    } catch {
      setErrMsg('Network error while submitting materials.');
      setBusy(false);
    }
  };

  const resetForm = () => {
    setCourseCode('');
    setCourseTitle('');
    setDepartment('');
    setDriveLinks(['']);
    setUploadedFiles([]);
    setNotes('');
    setIsUpdateForExisting(false);
    setErrMsg('');
    setSubmittedData(null);
  };

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.headRow}>
          <div>
            <Link href="/" className="sr-meta" style={{ textDecoration: 'none' }}>
              &larr; Back to Portal Home
            </Link>
            <h1 className={styles.title}>Upload Course Materials</h1>
            <p className={styles.sub}>
              For <strong>Class Reps &amp; Students</strong> — share lecture PDFs, handwritten note
              pictures, Word/PowerPoint slides, or Google Drive links for both{' '}
              <strong>CBT</strong> and <strong>Written / Theory</strong> courses. No account
              required.
            </p>
          </div>
          <button type="button" onClick={copyShareUrl} className="btn-secondary btn-sm">
            {copiedLink ? <Check size={14} /> : <Share2 size={14} />}
            <span>{copiedLink ? 'Upload Link Copied!' : 'Copy Class Rep Link'}</span>
          </button>
        </div>

        {submittedData ? (
          <div className={styles.successBox}>
            <CheckCircle2 size={38} style={{ color: 'var(--success)', marginBottom: '10px' }} />
            <h2 style={{ margin: '0 0 8px' }}>
              {submittedData.courseCode} Materials Submitted!
            </h2>
            <p style={{ margin: '0 0 18px', fontSize: '14px', color: 'var(--text-secondary)' }}>
              Received {submittedData.filesCount} file(s) and {submittedData.linksCount} link(s) for{' '}
              <strong>{submittedData.examFormat.toUpperCase()}</strong> prep. Glory has been
              emailed at <strong>{CONTACT_EMAIL}</strong> and will review &amp; publish it soon.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button type="button" onClick={resetForm} className="btn-primary">
                Submit Another Course
              </button>
              <button type="button" onClick={copyShareUrl} className="btn-secondary">
                {copiedLink ? 'Link Copied ✓' : 'Copy Link for Class Rep'}
              </button>
              <Link href="/" className="btn-secondary">
                Return Home
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className={styles.catalogNotice}>
              <div className={styles.catalogHeading}>
                Courses already ready on the portal (check before uploading to avoid duplicates):
              </div>
              <div className={styles.coursePills}>
                {liveCourses.map((c) => (
                  <Link key={c.id} href={c.url} className={styles.liveCoursePill}>
                    <span>{c.code}</span>
                    <span style={{ color: 'var(--success)' }}>Live ({c.totalCbt} Qs)</span>
                    <ExternalLink size={11} />
                  </Link>
                ))}
                {inReviewCourses.map((c) => (
                  <span key={c.normalizedCode} className={styles.inReviewPill}>
                    {c.code} · {c.status === 'reviewed' ? 'Reviewed' : 'In Review'}
                  </span>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className={styles.card}>
            <span className={styles.sectionLabel}>1. Exam Format</span>
            <div className={styles.grid3} role="radiogroup" aria-label="Exam Format">
              {FORMAT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={examFormat === opt.id}
                  onClick={() => setExamFormat(opt.id)}
                  className={`${styles.formatTile} ${
                    examFormat === opt.id ? styles.formatTileActive : ''
                  }`}
                >
                  <strong>{opt.title}</strong>
                  <span>{opt.desc}</span>
                </button>
              ))}
            </div>

            <div className={styles.grid2}>
              <label className={styles.field}>
                <span className={styles.sectionLabel}>Course Code *</span>
                <input
                  type="text"
                  required
                  value={courseCode}
                  onChange={(e) => {
                    setCourseCode(e.target.value);
                    setIsUpdateForExisting(false);
                  }}
                  placeholder="e.g. GNS 211 or CSC 201"
                  className={styles.input}
                />
              </label>

              <label className={styles.field}>
                <span className={styles.sectionLabel}>Course Title</span>
                <input
                  type="text"
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  placeholder="e.g. Data Structures & Algorithms"
                  className={styles.input}
                />
              </label>
            </div>

            {existingCourseMatch && (
              <div className={styles.dupCallout} role="alert">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <AlertTriangle size={17} style={{ color: '#d97706', flexShrink: 0 }} />
                    <div>
                      {matchedLive ? (
                        <>
                          <strong>{matchedLive.code} is already live!</strong> ({matchedLive.totalCbt} CBT Qs ·{' '}
                          {matchedLive.theoryCount} Written · {matchedLive.materialsCount} PDFs)
                        </>
                      ) : (
                        <>
                          <strong>{matchedReview.code} has already been submitted</strong> (currently under review)
                        </>
                      )}
                    </div>
                  </div>
                  {matchedLive && (
                    <Link href={matchedLive.url} className="btn-primary btn-sm">
                      <span>Open {matchedLive.code} Study Hub &rarr;</span>
                    </Link>
                  )}
                </div>

                <label className={styles.dupCheckLabel}>
                  <input
                    type="checkbox"
                    checked={isUpdateForExisting}
                    onChange={(e) => setIsUpdateForExisting(e.target.checked)}
                    style={{ marginTop: 2 }}
                  />
                  <span>
                    I have a <strong>NEW missing handout / past question</strong> that is not already on the portal
                  </span>
                </label>
              </div>
            )}

            <div className={styles.grid2}>
              <label className={styles.field}>
                <span className={styles.sectionLabel}>Department / Level</span>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="e.g. Computer Science • 200L"
                  className={styles.input}
                />
              </label>

              <div>
                <span className={styles.sectionLabel}>You Are Submitting As</span>
                <div className={styles.roleRow}>
                  <button
                    type="button"
                    onClick={() => setSubmitterRole('class_rep')}
                    className={`${styles.roleBtn} ${
                      submitterRole === 'class_rep' ? styles.roleBtnActive : ''
                    }`}
                  >
                    Class Rep
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmitterRole('student')}
                    className={`${styles.roleBtn} ${
                      submitterRole === 'student' ? styles.roleBtnActive : ''
                    }`}
                  >
                    Student
                  </button>
                </div>
              </div>
            </div>

            <span className={styles.sectionLabel}>
              2. Upload Pictures, PDFs, Word or Slides (Max 4 MB per file • large photos auto-compressed)
            </span>
            <div className={styles.dropzone}>
              <Upload size={22} aria-hidden="true" />
              <div style={{ fontSize: '13.5px', fontWeight: 600 }}>
                Snap handwritten notes or select PDFs / DOCX / PPTX
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx,.ppt,.pptx,.txt"
                onChange={(e) => handleFilesSelected(e.target.files)}
                aria-label="Choose pictures or documents to upload"
                style={{ maxWidth: '100%', fontSize: '12.5px' }}
              />
              {uploadingCount > 0 && (
                <span className="sr-meta" style={{ color: 'var(--accent)' }}>
                  Uploading {uploadingCount} file(s)...
                </span>
              )}
            </div>

            {uploadedFiles.length > 0 && (
              <div className={styles.fileList}>
                {uploadedFiles.map((f, idx) => (
                  <div key={f.url + idx} className={styles.fileRow}>
                    <div className={styles.fileInfo}>
                      {f.contentType?.startsWith('image/') ? (
                        <img src={f.url} alt={f.name} className={styles.thumb} />
                      ) : (
                        <FileText size={20} style={{ flexShrink: 0 }} />
                      )}
                      <div style={{ minWidth: 0 }}>
                        <div className={styles.fileName}>{f.name}</div>
                        <div className={styles.fileMeta}>{formatBytes(f.size)} • Uploaded ✓</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      aria-label={`Remove ${f.name}`}
                      onClick={() =>
                        setUploadedFiles((prev) => prev.filter((_, i) => i !== idx))
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <span className={styles.sectionLabel}>
              3. Or Paste Google Drive / Folder Links
            </span>
            <div className={styles.linkList}>
              {driveLinks.map((lnk, idx) => (
                <div key={idx} className={styles.linkRow}>
                  <Link2 size={15} style={{ flexShrink: 0, color: 'var(--muted)' }} />
                  <input
                    type="url"
                    value={lnk}
                    onChange={(e) =>
                      setDriveLinks((prev) =>
                        prev.map((val, i) => (i === idx ? e.target.value : val))
                      )
                    }
                    placeholder="https://drive.google.com/..."
                    className={styles.input}
                  />
                  {driveLinks.length > 1 && (
                    <button
                      type="button"
                      className={styles.iconBtn}
                      aria-label="Remove link"
                      onClick={() =>
                        setDriveLinks((prev) => prev.filter((_, i) => i !== idx))
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
              {driveLinks.length < 8 && (
                <div>
                  <button
                    type="button"
                    className="btn-secondary btn-sm"
                    onClick={() => setDriveLinks((prev) => [...prev, ''])}
                  >
                    <Plus size={13} />
                    <span>Add Another Link</span>
                  </button>
                </div>
              )}
            </div>

            <div className={styles.grid2}>
              <label className={styles.field}>
                <span className={styles.sectionLabel}>Your Name</span>
                <input
                  type="text"
                  value={submitterName}
                  onChange={(e) => setSubmitterName(e.target.value)}
                  placeholder="e.g. Ibrahim (200L Rep)"
                  className={styles.input}
                />
              </label>

              <label className={styles.field}>
                <span className={styles.sectionLabel}>WhatsApp No. or Email</span>
                <input
                  type="text"
                  value={submitterContact}
                  onChange={(e) => setSubmitterContact(e.target.value)}
                  placeholder="For updates when course goes live"
                  className={styles.input}
                />
              </label>
            </div>

            <label className={styles.field} style={{ marginBottom: '16px' }}>
              <span className={styles.sectionLabel}>
                {existingCourseMatch && isUpdateForExisting
                  ? 'Describe What Is Missing / New in This Upload *'
                  : 'Exam Date, Focus Topics or Lecturer Notes'}
              </span>
              <textarea
                required={Boolean(existingCourseMatch && isUpdateForExisting)}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  existingCourseMatch && isUpdateForExisting
                    ? 'Briefly explain which NEW lecture note, slide, or past question is missing from the portal...'
                    : 'Tell us when the exam is, which chapters are covered, or whether you want CBT drills or Written theory answers generated...'
                }
                className={styles.textarea}
              />
            </label>

            {errMsg && <p className={styles.err}>{errMsg}</p>}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <span className="sr-meta">
                Questions? WhatsApp {CONTACT_WHATSAPP_DISPLAY} • {CONTACT_EMAIL}
              </span>
              <button
                type="submit"
                className="btn-primary"
                disabled={busy || uploadingCount > 0 || Boolean(existingCourseMatch && !isUpdateForExisting)}
              >
                <Send size={14} />
                <span>
                  {busy
                    ? 'Submitting...'
                    : existingCourseMatch && !isUpdateForExisting
                    ? 'Already on Portal (Check Box Above to Add Missing File)'
                    : 'Submit Materials for Prep →'}
                </span>
              </button>
            </div>
          </form>
          </>
        )}
      </div>
    </div>
  );
}
