'use client';

import { useState } from 'react';
import { Star, X, Send, CheckCircle2, ShieldCheck, Lock } from 'lucide-react';
import { useCbt } from '@/context/CbtProvider';
import { CONTACT_EMAIL } from '@/lib/contactConfig';
import styles from './FeedbackModal.module.css';

const CATEGORIES = [
  'Question Quality',
  'Notes & PDFs',
  'Mobile Experience',
  'Request New Course',
  'Bug / Issue',
];

const RATING_LABELS = ['', 'Needs Work', 'Fair', 'Good', 'Very Good', 'Excellent!'];

export default function FeedbackModal() {
  const {
    feedbackModal,
    closeFeedbackModal,
    user,
    setAuthModalOpen,
    openVerificationModal,
  } = useCbt();
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState('Question Quality');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [errMsg, setErrMsg] = useState('');
  const [done, setDone] = useState(false);

  if (!feedbackModal?.open) return null;

  const ctx = feedbackModal.context || {};
  const isVerifiedUser = Boolean(user && user.emailVerified);

  const resetAndClose = (reason = 'dismiss') => {
    setErrMsg('');
    setDone(false);
    setMessage('');
    closeFeedbackModal(reason);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isVerifiedUser) return;
    if (message.trim().length < 3) {
      setErrMsg('Please add a brief suggestion or comment.');
      return;
    }

    setBusy(true);
    setErrMsg('');
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating,
          category,
          message: message.trim(),
          courseId: ctx.courseId || null,
          activityType: ctx.activityType || null,
          scorePct: ctx.scorePct ?? null,
          pageUrl: typeof window !== 'undefined' ? window.location.pathname : '',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrMsg(data.error || 'Could not send feedback right now.');
        setBusy(false);
        return;
      }
      setBusy(false);
      setDone(true);
      setTimeout(() => {
        resetAndClose('submitted');
      }, 1700);
    } catch {
      setErrMsg('Network error while sending feedback.');
      setBusy(false);
    }
  };

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedbackModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose('dismiss');
      }}
    >
      <div className={styles.modal}>
        <div className={styles.head}>
          <div>
            <span className="sr-meta" style={{ color: 'var(--accent)' }}>
              Verified Student Feedback
            </span>
            <h2 id="feedbackModalTitle" className={styles.title}>
              How Was This Study Session?
            </h2>
            <p className={styles.sub}>
              Rate the notes, questions, or speed. Feedback uses your verified account email and
              goes straight to <strong>{CONTACT_EMAIL}</strong>.
            </p>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={() => resetAndClose('dismiss')}
            aria-label="Close feedback modal"
          >
            <X size={17} />
          </button>
        </div>

        {(ctx.courseCode || ctx.activityType) && (
          <div className={styles.contextPill}>
            <span>{ctx.courseCode || 'CBT'}</span>
            {ctx.activityType && <span>• {ctx.activityType}</span>}
            {ctx.scorePct !== undefined && ctx.scorePct !== null && (
              <span>• Score: {ctx.scorePct}%</span>
            )}
          </div>
        )}

        {done ? (
          <div className={styles.doneBox}>
            <CheckCircle2 size={32} style={{ color: 'var(--success)', marginBottom: '8px' }} />
            <h3 style={{ margin: '0 0 6px' }}>Thank You! Verified Feedback Sent</h3>
            <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--text-secondary)' }}>
              Sent from your verified account ({user?.email}).
            </p>
          </div>
        ) : !user ? (
          <div className={styles.gateBox}>
            <Lock size={24} style={{ color: 'var(--accent)', marginBottom: '8px' }} />
            <h3 className={styles.gateTitle}>Sign In with a Verified Account Required</h3>
            <p className={styles.gateSub}>
              To prevent fake submissions and make sure we can reply to your suggestions, please
              sign in or create a verified account first.
            </p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                resetAndClose('dismiss');
                setAuthModalOpen(true);
              }}
            >
              Sign In / Create Verified Account &rarr;
            </button>
          </div>
        ) : !user.emailVerified ? (
          <div className={styles.gateBox}>
            <Lock size={24} style={{ color: 'var(--accent)', marginBottom: '8px' }} />
            <h3 className={styles.gateTitle}>Verify Your Email First</h3>
            <p className={styles.gateSub}>
              Your account email (<strong>{user.email}</strong>) must be verified before submitting
              feedback.
            </p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                resetAndClose('dismiss');
                openVerificationModal();
              }}
            >
              Enter 6-Digit Verification Code &rarr;
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className={styles.verifiedPill}>
              <ShieldCheck size={15} />
              <span>
                Verified Account: <strong>{user.email}</strong>
              </span>
            </div>

            <span className={styles.label}>Your Rating</span>
            <div className={styles.starsRow} role="group" aria-label="Star rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  aria-label={`Rate ${n} out of 5 stars`}
                  aria-pressed={rating === n}
                  className={`${styles.starBtn} ${n <= rating ? styles.starBtnActive : ''}`}
                >
                  <Star size={18} fill={n <= rating ? 'currentColor' : 'none'} />
                </button>
              ))}
              <span className={styles.starText}>{RATING_LABELS[rating]}</span>
            </div>

            <span className={styles.label}>Topic</span>
            <div className={styles.chips}>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`${styles.chip} ${category === cat ? styles.chipActive : ''}`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <label htmlFor="feedback-textarea" className={styles.label}>
              Suggestions or Issues
            </label>
            <textarea
              id="feedback-textarea"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="What felt easy, too hard, broken, or missing? Want another course added?"
              className={styles.textarea}
              required
            />

            {errMsg && <p className={styles.err}>{errMsg}</p>}

            <div className={styles.actions}>
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() => resetAndClose('dismiss')}
              >
                Maybe Later
              </button>
              <button type="submit" className="btn-primary" disabled={busy}>
                <Send size={14} />
                <span>{busy ? 'Sending...' : 'Send Verified Feedback'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
