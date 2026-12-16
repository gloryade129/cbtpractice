'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Check, CheckCircle2, Sparkles } from 'lucide-react';
import { detectCourseFromPathname } from '@/data/courses';
import { useCbt } from '@/context/CbtProvider';
import styles from './MonetizationSurveyModal.module.css';

const TIER_OPTIONS = [
  { id: 'yes_300', label: 'Yes — ₦300 / month', hint: 'Supports servers & rapid new courses' },
  { id: 'yes_200', label: 'Yes — ₦200 / month', hint: 'Affordable monthly study pass' },
  { id: 'semester_500', label: 'Prefer ₦500 / Semester', hint: 'One-time pass per exam semester' },
  { id: 'no_free', label: 'No — Keep it free only', hint: 'Prefer free access with zero charge' },
];

const FEATURE_OPTIONS = [
  { id: 'more_courses', label: 'More Dept Courses (CBT + Written)' },
  { id: 'written_guides', label: 'Written Exam Marking Guides' },
  { id: 'offline_pdfs', label: 'Offline PDFs & Fast Reader' },
  { id: 'ai_tutor', label: 'AI Weak-Spot Explanations' },
  { id: 'exam_drops', label: 'Exam-Week Past Question Drops' },
];

export default function MonetizationSurveyModal() {
  const pathname = usePathname() || '/';
  const { user, pricingSurveyOpen, markPricingSurveyCompleted } = useCbt();

  const [willingness, setWillingness] = useState('');
  const [features, setFeatures] = useState([]);
  const [suggestion, setSuggestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [justSubmitted, setJustSubmitted] = useState(false);

  const shouldRender = Boolean(pricingSurveyOpen || justSubmitted);

  useEffect(() => {
    if (!shouldRender || typeof window === 'undefined') return undefined;
    const savedY = window.scrollY;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${savedY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';
    window.__lenis?.stop();

    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.left = '';
      document.body.style.right = '';
      document.body.style.width = '';
      document.body.style.overflow = '';
      window.scrollTo(0, savedY);
      window.__lenis?.start();
    };
  }, [shouldRender]);

  if (!shouldRender) return null;

  const firstName = String(user?.fullName || 'Scholar').trim().split(/\s+/)[0] || 'Scholar';
  const matchedCourse = detectCourseFromPathname(pathname);

  const toggleFeature = (id) => {
    setFeatures((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!willingness) {
      setError('Please select one pricing option above (takes 10 seconds).');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/pricing-survey', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          willingness,
          desiredFeatures: features,
          suggestion: suggestion.trim(),
          courseContext: matchedCourse?.id || pathname,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error || 'Could not save your answer — please try again.');
        setBusy(false);
        return;
      }
      setBusy(false);
      setJustSubmitted(true);
      markPricingSurveyCompleted();
      window.setTimeout(() => {
        setJustSubmitted(false);
      }, 1400);
    } catch {
      setError('Network error — please try once more.');
      setBusy(false);
    }
  };

  return (
    <div className={styles.backdrop} role="dialog" aria-modal="true" aria-labelledby="pricing-survey-title">
      <div className={styles.modal}>
        {justSubmitted ? (
          <div className={styles.doneBox}>
            <CheckCircle2 size={42} style={{ color: '#16a34a' }} />
            <h2 style={{ margin: 0, fontSize: '1.3rem' }}>Thank you, {firstName}!</h2>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Your feedback helps us maintain the servers &amp; add more Unilorin courses. Unlocking your study space…
            </p>
          </div>
        ) : (
          <>
            <div className={styles.heroHeader}>
              <span className={styles.kickerPill}>
                <Sparkles size={12} />
                <span>Quick 15-Second Student Poll · Helps Keep UIL Prep Running</span>
              </span>
              <h2 id="pricing-survey-title" className={styles.title}>
                Hi {firstName}, quick question before you study
              </h2>
              <p className={styles.sub}>
                Everything is <strong>free right now</strong>. Running fast servers, email relays, PDF hosting, and adding more courses costs money monthly — would you support a tiny{' '}
                <strong>₦200–₦300/month</strong> pass to maintain &amp; grow the platform?
              </p>
            </div>

            <form onSubmit={handleSubmit} className={styles.body}>
              <div>
                <div className={styles.sectionTitle}>
                  <span>1. Would you pay ₦200–₦300/month for maintenance &amp; full access?</span>
                </div>
                <div className={styles.tierGrid} role="radiogroup" aria-label="Willingness to pay">
                  {TIER_OPTIONS.map((opt) => {
                    const active = willingness === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => {
                          setWillingness(opt.id);
                          setError('');
                        }}
                        className={`${styles.tierBtn} ${active ? styles.tierBtnActive : ''}`}
                      >
                        <span className={styles.tierMain}>{opt.label}</span>
                        <span className={styles.tierHint}>{opt.hint}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className={styles.sectionTitle}>
                  <span>2. What 1–2 features matter most to you?</span>
                  <span style={{ fontSize: 11.5, color: 'var(--muted)', fontWeight: 500 }}>
                    {features.length}/2 picked
                  </span>
                </div>
                <div className={styles.featRow}>
                  {FEATURE_OPTIONS.map((f) => {
                    const active = features.includes(f.id);
                    return (
                      <button
                        key={f.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleFeature(f.id)}
                        className={`${styles.featChip} ${active ? styles.featChipActive : ''}`}
                      >
                        {active && <Check size={12} />}
                        <span>{f.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className={styles.sectionTitle}>
                  <span>3. Any course request or suggestion? (Optional)</span>
                </div>
                <textarea
                  value={suggestion}
                  onChange={(e) => setSuggestion(e.target.value)}
                  maxLength={600}
                  placeholder="e.g. Add CSC 201, CHM 101, or let us transfer via OPay..."
                  className={styles.textarea}
                />
              </div>

              {error && <p className={styles.err}>{error}</p>}

              <button type="submit" disabled={busy || !willingness} className={styles.submitBtn}>
                <span>{busy ? 'Saving Your Vote…' : 'Submit & Continue Studying →'}</span>
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
