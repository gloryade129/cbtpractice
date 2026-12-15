'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { RefreshCw, CheckCircle2, RotateCcw, ExternalLink } from 'lucide-react';
import { useCbt } from '@/context/CbtProvider';
import { ADMIN_EMAIL } from '@/lib/contactConfig';
import styles from './AdminClient.module.css';

export default function AdminClient() {
  const { user, setAuthModalOpen } = useCbt();
  const [tab, setTab] = useState('feedback');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState('');

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setErrMsg('');
    try {
      const res = await fetch('/api/admin/overview', { cache: 'no-store' });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setData(null);
        setErrMsg(json.error || 'Access restricted.');
      } else {
        setData(json);
      }
    } catch {
      setErrMsg('Failed to load creator dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview, user?.email]);

  const toggleReportStatus = async (reportId, nextStatus) => {
    try {
      const res = await fetch('/api/admin/overview', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reportId, status: nextStatus }),
      });
      if (res.ok) {
        loadOverview();
      }
    } catch {
      // ignore
    }
  };

  const toggleSubmissionStatus = async (submissionId, nextStatus) => {
    try {
      const res = await fetch('/api/admin/overview', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ submissionId, status: nextStatus }),
      });
      if (res.ok) {
        loadOverview();
      }
    } catch {
      // ignore
    }
  };

  if (!data && !loading) {
    return (
      <div className={styles.page}>
        <div className={styles.gateBox}>
          <span className="sr-meta" style={{ color: 'var(--accent)' }}>
            Creator Access Only
          </span>
          <h1 style={{ margin: '8px 0 10px', fontSize: '1.7rem' }}>
            Private Creator Dashboard
          </h1>
          <p style={{ margin: '0 0 18px', fontSize: '14px', color: 'var(--text-secondary)' }}>
            {errMsg || `Sign in with ${ADMIN_EMAIL} to view student feedback, reports, and WhatsApp chats.`}
          </p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button type="button" className="btn-primary" onClick={() => setAuthModalOpen(true)}>
              Sign In as Creator
            </button>
            <Link href="/" className="btn-secondary">
              Back Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.head}>
        <div>
          <span className="sr-meta">Private Creator Desk • {ADMIN_EMAIL}</span>
          <h1 className={styles.title}>Student Feedback &amp; Reports</h1>
        </div>
        <div className={styles.badges}>
          <span
            className={`${styles.badge} ${data?.integrations?.brevo ? styles.badgeOn : ''}`}
          >
            Brevo Email: {data?.integrations?.brevo ? 'LIVE' : 'MISSING KEY'}
          </span>
          <span
            className={`${styles.badge} ${data?.integrations?.greenApi ? styles.badgeOn : ''}`}
          >
            Green API Bot: {data?.integrations?.greenApi ? 'LIVE' : 'STANDBY (TRACKING ACTIVE)'}
          </span>
          <button type="button" onClick={loadOverview} className="btn-secondary btn-sm">
            <RefreshCw size={13} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {data && (
        <>
          <div className={styles.kpiGrid}>
            <div className={styles.kpiCard}>
              <span className="sr-meta">Total Students</span>
              <div className={styles.kpiVal}>{data.stats.studentsCount}</div>
            </div>
            <div className={styles.kpiCard}>
              <span className="sr-meta">Avg Rating</span>
              <div className={styles.kpiVal}>
                {data.stats.avgRating ? `${data.stats.avgRating}/5` : '—'}
              </div>
            </div>
            <div className={styles.kpiCard}>
              <span className="sr-meta">Feedback Count</span>
              <div className={styles.kpiVal}>{data.stats.feedbackCount}</div>
            </div>
            <div className={styles.kpiCard}>
              <span className="sr-meta">Open Reports</span>
              <div className={styles.kpiVal}>{data.stats.openReportsCount}</div>
            </div>
            <div className={styles.kpiCard}>
              <span className="sr-meta">WhatsApp Chats</span>
              <div className={styles.kpiVal}>{data.stats.whatsappCount}</div>
            </div>
            <div className={styles.kpiCard}>
              <span className="sr-meta">Pending Uploads</span>
              <div className={styles.kpiVal}>{data.stats.pendingSubmissionsCount || 0}</div>
            </div>
          </div>

          <div className={styles.tabs}>
            <button
              type="button"
              onClick={() => setTab('feedback')}
              className={tab === 'feedback' ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
            >
              Feedback ({data.feedback.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('submissions')}
              className={tab === 'submissions' ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
            >
              Course Uploads ({(data.submissions || []).length})
            </button>
            <button
              type="button"
              onClick={() => setTab('reports')}
              className={tab === 'reports' ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
            >
              Question Reports ({data.reports.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('whatsapp')}
              className={tab === 'whatsapp' ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
            >
              WhatsApp Tracked ({data.whatsappSessions.length})
            </button>
          </div>

          {tab === 'feedback' && (
            <div className={styles.list}>
              {data.feedback.length === 0 ? (
                <p>No feedback submitted yet.</p>
              ) : (
                data.feedback.map((f) => (
                  <div key={f.id} className={styles.card}>
                    <div className={styles.cardTop}>
                      <strong className="sr-mono">
                        {'★'.repeat(f.rating)} ({f.rating}/5) • {f.category || 'General'}
                      </strong>
                      <span className="sr-meta">
                        {f.course_id ? f.course_id.toUpperCase() : 'PORTAL'}{' '}
                        {f.activity_type ? `• ${f.activity_type}` : ''}{' '}
                        {f.score_pct !== null && f.score_pct !== undefined ? `(${f.score_pct}%)` : ''}
                      </span>
                    </div>
                    <p className={styles.cardBody}>{f.message}</p>
                    <div className={styles.cardMeta}>
                      From: {f.user_name || 'Student'} ({f.user_email || 'No email'}) •{' '}
                      {new Date(f.created_at).toLocaleString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'reports' && (
            <div className={styles.list}>
              {data.reports.length === 0 ? (
                <p>No question reports yet.</p>
              ) : (
                data.reports.map((r) => (
                  <div key={r.id} className={styles.card}>
                    <div className={styles.cardTop}>
                      <strong className="sr-mono">
                        {r.course_id.toUpperCase()} • {r.question_id} ({r.reason})
                      </strong>
                      <button
                        type="button"
                        onClick={() =>
                          toggleReportStatus(r.id, r.status === 'resolved' ? 'open' : 'resolved')
                        }
                        className={r.status === 'resolved' ? 'btn-secondary btn-sm' : 'btn-primary btn-sm'}
                      >
                        {r.status === 'resolved' ? (
                          <>
                            <RotateCcw size={12} /> <span>Reopen</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 size={12} /> <span>Mark Resolved</span>
                          </>
                        )}
                      </button>
                    </div>
                    {r.question_excerpt && (
                      <p style={{ margin: '0 0 6px', fontSize: '13px', color: 'var(--muted)' }}>
                        Q: {r.question_excerpt}
                      </p>
                    )}
                    <p className={styles.cardBody}>{r.details || 'No extra note.'}</p>
                    <div className={styles.cardMeta}>
                      Status: {r.status.toUpperCase()} • {r.user_name || 'Student'} (
                      {r.user_email || 'No email'})
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'submissions' && (
            <div className={styles.list}>
              {!(data.submissions || []).length ? (
                <p>No course materials submitted yet. Share /submit with Class Reps!</p>
              ) : (
                data.submissions.map((s) => {
                  const files = Array.isArray(s.uploaded_files) ? s.uploaded_files : [];
                  const links = Array.isArray(s.drive_links) ? s.drive_links : [];
                  return (
                    <div key={s.id} className={styles.card}>
                      <div className={styles.cardTop}>
                        <strong className="sr-mono">
                          {s.course_code} • {String(s.exam_format || 'cbt').toUpperCase()} •{' '}
                          {s.submitter_role === 'class_rep' ? 'CLASS REP' : 'STUDENT'}
                        </strong>
                        <button
                          type="button"
                          onClick={() =>
                            toggleSubmissionStatus(
                              s.id,
                              s.status === 'published' ? 'pending' : 'published'
                            )
                          }
                          className={
                            s.status === 'published' ? 'btn-secondary btn-sm' : 'btn-primary btn-sm'
                          }
                        >
                          {s.status === 'published' ? 'Published ✓ (Reopen)' : 'Mark Published'}
                        </button>
                      </div>
                      {s.course_title && (
                        <p style={{ margin: '0 0 6px', fontWeight: 600 }}>{s.course_title}</p>
                      )}
                      {s.notes && <p className={styles.cardBody}>{s.notes}</p>}
                      {(files.length > 0 || links.length > 0) && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                          {files.map((f, i) => (
                            <a
                              key={i}
                              href={f.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-secondary btn-sm"
                            >
                              <span>{f.name}</span>
                              <ExternalLink size={11} />
                            </a>
                          ))}
                          {links.map((u, i) => (
                            <a
                              key={i}
                              href={u}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-secondary btn-sm"
                            >
                              <span>Drive Link {i + 1}</span>
                              <ExternalLink size={11} />
                            </a>
                          ))}
                        </div>
                      )}
                      <div className={styles.cardMeta}>
                        Status: {String(s.status || 'pending').toUpperCase()} • Dept:{' '}
                        {s.department || 'N/A'} • {s.submitter_name || 'Anon'} (
                        {s.submitter_contact || 'No contact'})
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === 'whatsapp' && (
            <div className={styles.list}>
              {data.whatsappSessions.length === 0 ? (
                <p>No tracked WhatsApp sessions yet.</p>
              ) : (
                data.whatsappSessions.map((w) => (
                  <div key={w.id} className={styles.card}>
                    <div className={styles.cardTop}>
                      <strong className="sr-mono">
                        #{w.tracking_code} • {w.user_name || 'Student'}
                        {w.handoff ? ' (HANDOFF REQUESTED)' : ''}
                      </strong>
                      {w.phone_digits && (
                        <a
                          href={`https://wa.me/${w.phone_digits}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary btn-sm"
                        >
                          <span>Reply +{w.phone_digits}</span>
                          <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                    <p className={styles.cardBody}>{w.last_message || 'Opened tracked session'}</p>
                    <div className={styles.cardMeta}>
                      Source: {w.source} • Course: {w.course_id || 'General'} •{' '}
                      {new Date(w.updated_at).toLocaleString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
