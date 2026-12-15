'use client';

import { useState } from 'react';
import { Flag, X, Check } from 'lucide-react';
import styles from './ReportQuestionBtn.module.css';

const REASONS = [
  'Wrong answer key',
  'Typo / unclear text',
  'Diagram issue',
  'Out of syllabus',
];

export default function ReportQuestionBtn({ courseId, questionId, setId = 'a', questionText = '' }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const res = await fetch('/api/report-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId,
          questionId,
          setId,
          reason,
          details: details.trim(),
          questionExcerpt: String(questionText || '').slice(0, 220),
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setErr(d.error || 'Could not send report.');
        setBusy(false);
        return;
      }
      setBusy(false);
      setSent(true);
      setTimeout(() => {
        setOpen(false);
        setSent(false);
        setDetails('');
      }, 1200);
    } catch {
      setErr('Network error.');
      setBusy(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={styles.triggerBtn}
        title="Report an error in this question"
      >
        <Flag size={11} aria-hidden="true" />
        <span>Report</span>
      </button>

      {open && (
        <div
          className={styles.backdrop}
          role="dialog"
          aria-modal="true"
          aria-label="Report question issue"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className={styles.card}>
            <div className={styles.head}>
              <div>
                <span className="sr-meta">
                  {String(courseId || '').toUpperCase()} • {questionId}
                </span>
                <h3 style={{ margin: '4px 0 0', fontSize: '1.1rem' }}>Report Question Issue</h3>
              </div>
              <button
                type="button"
                className={styles.triggerBtn}
                onClick={() => setOpen(false)}
                aria-label="Close report dialog"
              >
                <X size={14} />
              </button>
            </div>

            {sent ? (
              <p style={{ margin: '10px 0', color: 'var(--success)', fontWeight: 600 }}>
                <Check size={15} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
                Reported! We&apos;ll inspect and fix it quickly.
              </p>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className={styles.reasons}>
                  {REASONS.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setReason(r)}
                      className={`${styles.reasonBtn} ${reason === r ? styles.reasonActive : ''}`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
                <textarea
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Optional note (e.g. which option seems right)..."
                  className={styles.textarea}
                />
                {err && (
                  <p style={{ margin: '0 0 8px', color: 'var(--danger)', fontSize: '12.5px' }}>
                    {err}
                  </p>
                )}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn-secondary btn-sm"
                    onClick={() => setOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary btn-sm" disabled={busy}>
                    {busy ? 'Sending...' : 'Submit Report'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
