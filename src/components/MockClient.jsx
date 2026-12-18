'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { getCourse, getCourseQuestions } from '@/data/courses';
import { useCbt } from '@/context/CbtProvider';
import { buildStratifiedMockQuestions, formatTime, LETTERS } from '@/lib/cbtUtils';
import AuthGate from '@/components/studio/AuthGate';
import StepBar from '@/components/studio/StepBar';
import LogicVisual from '@/components/LogicVisual';
import ReportQuestionBtn from '@/components/studio/ReportQuestionBtn';
import ScoreCardModal from '@/components/studio/ScoreCardModal';
import styles from './QuizEngine.module.css';

export default function MockClient({ course: initialCourse }) {
  const course = getCourse(initialCourse.id) || initialCourse;
  const searchParams = useSearchParams();
  const hasSetC = Boolean(course.questionSets?.c?.questions?.length);
  const rawSet = searchParams.get('set');
  const paramSet = rawSet === 'b' || (rawSet === 'c' && hasSetC) ? rawSet : 'a';
  const { user, recordMockAttempt, maybeTriggerRandomFeedback } = useCbt();

  const [selectedSet, setSelectedSet] = useState(paramSet);
  const [session, setSession] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scoreCardOpen, setScoreCardOpen] = useState(false);
  const [reviewFilter, setReviewFilter] = useState('all');
  const feedbackTimerRef = useRef(null);

  useEffect(() => {
    setSelectedSet(paramSet);
  }, [paramSet]);

  const startMock = useCallback(
    (overrideSet) => {
      const useSet = typeof overrideSet === 'string' ? overrideSet : selectedSet;
      const totalSec = (course.mockMinutes || 25) * 60;
      setSession({
        setId: useSet,
        questions: buildStratifiedMockQuestions(course, useSet),
        index: 0,
        responses: {},
        flaggedLocal: new Set(),
        totalSec,
        remainingSec: totalSec,
        submitted: false,
        result: null,
      });
      setConfirmOpen(false);
      setReviewFilter('all');
    },
    [course, selectedSet]
  );

  const submitMock = useCallback(() => {
    if (!session || session.submitted) return;

    const total = session.questions.length;
    let score = 0;
    const breakdown = {};
    course.modules.forEach((m) => {
      breakdown[m.id] = { title: m.title, correct: 0, total: 0 };
    });

    const outcomes = session.questions.map((q, idx) => {
      const isCorrect = session.responses[idx] === q.answer;
      if (!breakdown[q.moduleId]) breakdown[q.moduleId] = { title: q.moduleId, correct: 0, total: 0 };
      breakdown[q.moduleId].total++;
      if (isCorrect) {
        score++;
        breakdown[q.moduleId].correct++;
      }
      return {
        qId: q.id,
        isCorrect,
        isFlagged: session.flaggedLocal.has(q.id),
      };
    });

    const pct = Math.round((score / total) * 100);
    const durationSec = session.totalSec - Math.max(0, session.remainingSec);
    const result = {
      setId: session.setId || 'a',
      score,
      total,
      pct,
      durationSec,
      breakdown,
    };

    recordMockAttempt(course.id, result, outcomes);
    setConfirmOpen(false);
    setSession((prev) => ({ ...prev, submitted: true, result }));
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => {
      maybeTriggerRandomFeedback({
        courseId: course.id,
        courseCode: course.code,
        activityType: 'Timed CBT Mock',
        scorePct: pct,
      });
    }, 1200);
  }, [session, course, recordMockAttempt, maybeTriggerRandomFeedback]);

  useEffect(() => {
    if (!session || session.submitted) return;
    const id = window.setInterval(() => {
      setSession((prev) => {
        if (!prev || prev.submitted) return prev;
        if (prev.remainingSec <= 1) {
          return { ...prev, remainingSec: 0 };
        }
        return { ...prev, remainingSec: prev.remainingSec - 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [session?.submitted, session !== null]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (session && !session.submitted && session.remainingSec === 0) {
      submitMock();
    }
  }, [session, submitMock]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (!session || session.submitted || confirmOpen) return;
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      const key = e.key.toLowerCase();
      const idx = ['a', 'b', 'c', 'd'].indexOf(key);
      if (idx !== -1) {
        setSession((prev) => ({
          ...prev,
          responses: { ...prev.responses, [prev.index]: idx },
        }));
      } else if (key === 'n' || key === 'arrowright') {
        setSession((prev) =>
          prev.index < prev.questions.length - 1 ? { ...prev, index: prev.index + 1 } : prev
        );
      } else if (key === 'p' || key === 'arrowleft') {
        setSession((prev) => (prev.index > 0 ? { ...prev, index: prev.index - 1 } : prev));
      } else if (key === 'f') {
        const q = session.questions[session.index];
        if (!q) return;
        setSession((prev) => {
          const next = new Set(prev.flaggedLocal);
          if (next.has(q.id)) next.delete(q.id);
          else next.add(q.id);
          return { ...prev, flaggedLocal: next };
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [session, confirmOpen]);

  const renderContent = () => {
    if (!session) {
      return (
        <div className={styles.page}>
          <div className={styles.topBar}>
            <Link href={`/${course.id}`} data-route-label={course.code} className={styles.backLink}>
              &larr; {course.code} Hub
            </Link>
            <span className="sr-meta">Step 3 of 3 • Timed CBT Mock</span>
          </div>

          <StepBar courseId={course.id} moduleId={course.modules[0].id} activeStep={3} />

          <div style={{ maxWidth: '720px' }}>
            <h1 style={{ margin: '0 0 12px', fontSize: 'clamp(2rem, 4vw, 3.2rem)' }}>
              {course.code}: Timed CBT Mock
            </h1>
            <p style={{ fontSize: '16px', lineHeight: 1.6, color: '#202020' }}>
              Simulates real Unilorin CBT exam hall conditions with stratified questions across all{' '}
              {course.modules.length} {course.id === 'ift211' || course.id === 'ent211' ? 'chapters' : 'modules'} and
              shuffled A–D choices. Your score automatically updates the Coursemate Leaderboard.
            </p>

            <div style={{ margin: '18px 0 22px' }}>
              <div className="sr-meta" style={{ marginBottom: '8px' }}>
                Choose Question Variant
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setSelectedSet('a')}
                  className={selectedSet === 'a' ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
                >
                  {course.questionSets?.a?.shortLabel || 'Set A — Original'} ({getCourseQuestions(course, 'a').length} Qs)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedSet('b')}
                  className={selectedSet === 'b' ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
                >
                  {course.questionSets?.b?.shortLabel || 'Set B — Simple Notes'} ({getCourseQuestions(course, 'b').length} Qs)
                </button>
                {hasSetC && (
                  <button
                    type="button"
                    onClick={() => setSelectedSet('c')}
                    className={selectedSet === 'c' ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
                  >
                    {course.questionSets?.c?.shortLabel || 'Set C'} ({getCourseQuestions(course, 'c').length} Qs)
                  </button>
                )}
              </div>
            </div>

            <ul style={{ lineHeight: 1.85, fontSize: '15px', margin: '0 0 26px' }}>
              <li>
                <strong>Questions:</strong> {course.mockCount} multiple-choice questions (
                {selectedSet === 'c'
                  ? course.questionSets?.c?.label || 'Set C'
                  : selectedSet === 'b'
                  ? course.questionSets?.b?.label || 'Set B'
                  : course.questionSets?.a?.label || 'Set A'}
                )
              </li>
              <li>
                <strong>Duration:</strong> {course.mockMinutes} minutes (auto-submits at 00:00)
              </li>
              <li>
                <strong>Mastery Target:</strong> &ge;{course.masteryThreshold}%
              </li>
              <li>
                <strong>Shortcuts:</strong> <code>A</code>–<code>D</code> select • <code>N</code>/
                <code>P</code> navigate • <code>F</code> flag
              </li>
            </ul>

            <button type="button" className="btn-primary" onClick={() => startMock(selectedSet)}>
              Begin{' '}
              {selectedSet === 'c'
                ? 'Set C (Master)'
                : selectedSet === 'b'
                ? 'Set B (Simple)'
                : 'Set A'}{' '}
              Timed Mock ({course.mockCount} Qs / {course.mockMinutes} min)
            </button>
          </div>
        </div>
      );
    }

    if (session.submitted && session.result) {
      const { score, total, pct, durationSec, breakdown } = session.result;
      const passed = pct >= (course.masteryThreshold || 85);

      const reviewItems = session.questions
        .map((q, idx) => ({ q, idx }))
        .filter(({ q, idx }) => {
          if (reviewFilter === 'missed') return session.responses[idx] !== q.answer;
          if (reviewFilter === 'flagged') return session.flaggedLocal.has(q.id);
          return true;
        });

      return (
        <div className={styles.page}>
          <div className={styles.topBar}>
            <Link href={`/${course.id}`} data-route-label={course.code} className={styles.backLink}>
              &larr; {course.code} Hub
            </Link>
            <span className="sr-meta">CBT Mock Report</span>
          </div>

          <div className={`${styles.summaryBanner} ${passed ? styles.summaryPass : styles.summaryFail}`}>
            <div>
              <span className="sr-meta">
                {passed ? 'PASSED MASTERY GATE (≥85%)' : 'BELOW 85% TARGET — REVIEW NEEDED'}
              </span>
              <h1 style={{ margin: '6px 0 4px', fontSize: '2.2rem' }}>
                {score} / {total} ({pct}%)
              </h1>
              <p className="sr-mono" style={{ margin: 0, fontSize: '12px', color: '#475569' }}>
                TIME USED: {formatTime(durationSec)} OF {course.mockMinutes}:00
              </p>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => startMock(session.setId || selectedSet)}
              >
                Take New Shuffled Mock
              </button>
              <Link
                href={`/course/${course.id}/drill?mode=weak`}
                data-route-label="Weak-Spot Drill"
                className="btn-secondary"
              >
                Drill Missed Questions
              </Link>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setScoreCardOpen(true)}
              >
                Share Score Card
              </button>
              <Link
                href={`/leaderboard?course=${course.id}`}
                data-route-label="Leaderboard"
                className="btn-secondary"
              >
                View {course.code} Leaderboard
              </Link>
            </div>
          </div>

          <ScoreCardModal
            open={scoreCardOpen}
            onClose={() => setScoreCardOpen(false)}
            courseId={course.id}
            courseCode={course.code}
            courseTitle={course.title}
            score={score}
            total={total}
            pct={pct}
            activityLabel={`${course.mockCount}-Q Timed CBT Mock`}
            studentName={user?.fullName || 'Unilorin Student'}
          />

          <h2 style={{ fontSize: '1.25rem', marginBottom: '10px' }}>Per-Module Breakdown</h2>
          <table className="study-table">
            <thead>
              <tr>
                <th>Module / Chapter</th>
                <th>Score</th>
                <th>Accuracy</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {Object.keys(breakdown).map((mid) => {
                const b = breakdown[mid];
                const mpct = b.total ? Math.round((b.correct / b.total) * 100) : 0;
                return (
                  <tr key={mid}>
                    <td>{b.title}</td>
                    <td className="sr-mono">
                      {b.correct} / {b.total}
                    </td>
                    <td className="sr-mono">
                      <strong>{mpct}%</strong>
                    </td>
                    <td className="sr-mono">
                      {mpct >= (course.masteryThreshold || 85) ? 'STRONG' : 'DRILL THIS'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <h2 style={{ fontSize: '1.25rem', marginTop: '28px' }}>Detailed Question Review</h2>
          <div className={styles.reviewFilters}>
            <button
              type="button"
              className={reviewFilter === 'all' ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
              onClick={() => setReviewFilter('all')}
            >
              All ({session.questions.length})
            </button>
            <button
              type="button"
              className={reviewFilter === 'missed' ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
              onClick={() => setReviewFilter('missed')}
            >
              Missed ({total - score})
            </button>
            <button
              type="button"
              className={reviewFilter === 'flagged' ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
              onClick={() => setReviewFilter('flagged')}
            >
              Flagged ({session.flaggedLocal.size})
            </button>
          </div>

          {reviewItems.length === 0 ? (
            <p style={{ color: '#858585' }}>No questions match this filter.</p>
          ) : (
            reviewItems.map(({ q, idx }) => {
              const chosen = session.responses[idx];
              const ok = chosen === q.answer;
              return (
                <div key={q.id} className={styles.reviewItem}>
                  <div className={styles.metaTags}>
                    <span className="sr-mono" style={{ fontWeight: 600 }}>
                      Q{idx + 1}
                    </span>
                    <span className={styles.tag}>{ok ? '✓ Correct' : '✕ Missed'}</span>
                    {q.highYieldHandwritten && (
                      <span className={`${styles.tag} ${styles.tagHw}`}>
                        Handwritten Note High-Yield
                      </span>
                    )}
                    <ReportQuestionBtn
                      courseId={course.id}
                      questionId={q.id}
                      setId={session.setId}
                      questionText={q.question}
                    />
                  </div>
                  <p style={{ margin: '0 0 8px', fontWeight: 500 }}>{q.question}</p>
                  {q.diagram && <LogicVisual diagram={q.diagram} />}
                  <div style={{ fontSize: '13.5px' }}>
                    <div>
                      <strong>Your Answer:</strong>{' '}
                      {chosen !== undefined
                        ? `${LETTERS[chosen]}. ${q.options[chosen]}`
                        : 'Not answered'}
                    </div>
                    {!ok && (
                      <div style={{ color: '#15803d', fontWeight: 600 }}>
                        <strong>Correct Answer:</strong> {LETTERS[q.answer]}. {q.options[q.answer]}
                      </div>
                    )}
                    <p style={{ margin: '6px 0 0', color: '#475569' }}>
                      {q.explanation} <em>({q.source})</em>
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      );
    }

    const q = session.questions[session.index];
    const chosen = session.responses[session.index];
    const answeredCount = Object.keys(session.responses).length;
    const isFlagged = session.flaggedLocal.has(q.id);
    const progressPct = session.questions.length
      ? Math.round(((session.index + 1) / session.questions.length) * 100)
      : 0;

    return (
      <div className={styles.page}>
        <div className={`${styles.topBar} ${styles.stickyQuizBar}`}>
          <div>
            <strong className="sr-mono">
              {course.code} MOCK (
              {session.setId === 'c' ? 'SET C' : session.setId === 'b' ? 'SET B' : 'SET A'}) • Q
              {session.index + 1} / {session.questions.length}
            </strong>
            <span className="sr-meta" style={{ marginLeft: '14px' }}>
              Answered: {answeredCount}/{session.questions.length}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              className={`${styles.timerBadge} ${
                session.remainingSec <= 180 ? styles.timerUrgent : ''
              }`}
            >
              {formatTime(session.remainingSec)}
            </div>
            <button
              type="button"
              className="btn-primary btn-sm"
              onClick={() => setConfirmOpen(true)}
            >
              Submit Exam
            </button>
          </div>
        </div>

        <div className={styles.quizShell}>
          <div className={styles.quizPanel}>
            <div className={styles.progressHairline} aria-hidden="true">
              <div
                className={styles.progressHairlineFill}
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className={styles.quizHeader}>
              <span className={styles.tag}>Exam Mode (Feedback Shown After Submit)</span>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <ReportQuestionBtn
                  courseId={course.id}
                  questionId={q.id}
                  setId={session.setId}
                  questionText={q.question}
                />
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => {
                    setSession((prev) => {
                      const next = new Set(prev.flaggedLocal);
                      if (next.has(q.id)) next.delete(q.id);
                      else next.add(q.id);
                      return { ...prev, flaggedLocal: next };
                    });
                  }}
                >
                  {isFlagged ? 'Flagged ★' : 'Flag ☆'}
                </button>
              </div>
            </div>

            <p className={styles.qStem}>{q.question}</p>

            {q.diagram && <LogicVisual diagram={q.diagram} />}

            <div className={styles.optionsList}>
              {q.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`${styles.optionBtn} ${chosen === idx ? styles.optionSelected : ''}`}
                  onClick={() =>
                    setSession((prev) => ({
                      ...prev,
                      responses: { ...prev.responses, [prev.index]: idx },
                    }))
                  }
                >
                  <span className={styles.optLetter}>{LETTERS[idx]}</span>
                  <span>{opt}</span>
                </button>
              ))}
            </div>

            <div className={`${styles.footerNav} ${styles.footerNavDesktop}`}>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={session.index === 0}
                  onClick={() => setSession((prev) => ({ ...prev, index: prev.index - 1 }))}
                >
                  &larr; Prev
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  disabled={session.index === session.questions.length - 1}
                  onClick={() => setSession((prev) => ({ ...prev, index: prev.index + 1 }))}
                >
                  Next &rarr;
                </button>
              </div>
              <span className={styles.shortcutHint}>Keys: A–D select • N/P move • F flag</span>
            </div>
          </div>

          <aside className={styles.palettePanel}>
            <div className={styles.paletteTitle}>Exam Palette (1–{session.questions.length})</div>
            <div className={styles.paletteGrid}>
              {session.questions.map((item, i) => {
                const classes = [
                  styles.palBtn,
                  i === session.index ? styles.palCurrent : '',
                  session.responses[i] !== undefined ? styles.palAnswered : '',
                  session.flaggedLocal.has(item.id) ? styles.palFlagged : '',
                ]
                  .filter(Boolean)
                  .join(' ');
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={classes}
                    onClick={() => setSession((prev) => ({ ...prev, index: i }))}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
            <div className={styles.legend}>
              <span>Black = Answered</span>
              <span>Orange Border = Flagged</span>
            </div>
          </aside>
        </div>

        <div className={styles.mobileDock} aria-label="Mobile exam controls">
          <button
            type="button"
            className={styles.dockBtn}
            disabled={session.index === 0}
            onClick={() => setSession((prev) => ({ ...prev, index: prev.index - 1 }))}
          >
            &larr; Prev
          </button>
          <button
            type="button"
            className={styles.dockBtn}
            onClick={() => setDrawerOpen(true)}
            aria-label="Open exam question palette"
          >
            Q {session.index + 1}/{session.questions.length}
          </button>
          <button
            type="button"
            className={styles.dockBtn}
            onClick={() => {
              setSession((prev) => {
                const next = new Set(prev.flaggedLocal);
                if (next.has(q.id)) next.delete(q.id);
                else next.add(q.id);
                return { ...prev, flaggedLocal: next };
              });
            }}
            aria-label={isFlagged ? 'Unflag question' : 'Flag question'}
          >
            {isFlagged ? '★' : '☆'}
          </button>
          <button
            type="button"
            className={`${styles.dockBtn} ${styles.dockPrimary}`}
            onClick={() => {
              if (session.index === session.questions.length - 1) {
                setConfirmOpen(true);
              } else {
                setSession((prev) => ({ ...prev, index: prev.index + 1 }));
              }
            }}
          >
            {session.index === session.questions.length - 1 ? 'Submit' : 'Next →'}
          </button>
        </div>

        {drawerOpen && (
          <div
            className={styles.drawerBackdrop}
            role="dialog"
            aria-modal="true"
            aria-label="Exam Palette Drawer"
            onClick={(e) => {
              if (e.target === e.currentTarget) setDrawerOpen(false);
            }}
          >
            <div className={styles.drawerSheet}>
              <div className={styles.drawerHead}>
                <span className="sr-meta">
                  Exam Palette ({answeredCount}/{session.questions.length} answered)
                </span>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => setDrawerOpen(false)}
                >
                  Close
                </button>
              </div>
              <div className={styles.paletteGrid}>
                {session.questions.map((item, i) => {
                  const classes = [
                    styles.palBtn,
                    i === session.index ? styles.palCurrent : '',
                    session.responses[i] !== undefined ? styles.palAnswered : '',
                    session.flaggedLocal.has(item.id) ? styles.palFlagged : '',
                  ]
                    .filter(Boolean)
                    .join(' ');
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={classes}
                      onClick={() => {
                        setSession((prev) => ({ ...prev, index: i }));
                        setDrawerOpen(false);
                      }}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
              <div className={styles.legend}>
                <span>Black = Answered</span>
                <span>Orange Border = Flagged</span>
              </div>
            </div>
          </div>
        )}

        {confirmOpen && (
          <div className={styles.modalBackdrop} role="dialog" aria-modal="true">
            <div className={styles.modalCard}>
              <span className="sr-meta">Confirm Submission</span>
              <h2 style={{ margin: '6px 0 10px' }}>Submit CBT Mock Exam?</h2>
              <p style={{ margin: '0 0 18px', fontSize: '14px', lineHeight: 1.55 }}>
                You have answered {answeredCount} of {session.questions.length} questions (
                {session.questions.length - answeredCount} unanswered).
              </p>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setConfirmOpen(false)}
                >
                  Return to Exam
                </button>
                <button type="button" className="btn-primary" onClick={submitMock}>
                  Yes, Submit Now
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return <AuthGate course={course}>{renderContent()}</AuthGate>;
}
