'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { getAllCourseQuestions, getCourse, getCourseQuestions } from '@/data/courses';
import { useCbt } from '@/context/CbtProvider';
import { buildFreshDrillQuestions, LETTERS } from '@/lib/cbtUtils';
import AuthGate from '@/components/studio/AuthGate';
import StepBar from '@/components/studio/StepBar';
import LogicVisual from '@/components/LogicVisual';
import ReportQuestionBtn from '@/components/studio/ReportQuestionBtn';
import ScoreCardModal from '@/components/studio/ScoreCardModal';
import styles from './QuizEngine.module.css';

export default function DrillClient({ course: initialCourse }) {
  const course = getCourse(initialCourse.id) || initialCourse;
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, progress, recordAnswer, toggleFlag, completeModuleDrill, maybeTriggerRandomFeedback } =
    useCbt();

  const isWeakMode = searchParams.get('mode') === 'weak';
  const hasSetC = Boolean(course.questionSets?.c?.questions?.length);
  const rawSet = searchParams.get('set');
  const activeSet =
    rawSet === 'b' || rawSet === 'mix' || (rawSet === 'c' && hasSetC) ? rawSet : 'a';
  const requestedMod = searchParams.get('mod');
  const activeModId =
    requestedMod === 'all'
      ? 'all'
      : course.modules.find((m) => m.id === requestedMod)?.id || course.modules[0].id;

  const cs = progress[course.id] || {};
  const [session, setSession] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scoreCardOpen, setScoreCardOpen] = useState(false);
  const lastSessionIdsRef = useRef([]);
  const feedbackTimerRef = useRef(null);

  const isAllMode = activeModId === 'all';
  const modIndex = course.modules.findIndex((m) => m.id === activeModId);
  const modObj = course.modules[modIndex] || course.modules[0];
  const nextMod = modIndex >= 0 && modIndex + 1 < course.modules.length ? course.modules[modIndex + 1] : null;
  const unitLabel = course.id === 'ift211' ? 'Chapter' : 'Module';
  const stepModId = isAllMode ? course.modules[0].id : activeModId;

  const startSession = useCallback(
    (modId, weak, setId = 'a') => {
      let pool = [];
      let limit = null;

      if (weak) {
        const weakIds = new Set([...(cs.missedIds || []), ...(cs.flaggedIds || [])]);
        pool = getAllCourseQuestions(course).filter((q) => weakIds.has(q.id));
      } else if (modId === 'all') {
        pool = getCourseQuestions(course, setId);
        limit = 20;
      } else {
        pool = getCourseQuestions(course, setId).filter((q) => q.moduleId === modId);
        if (setId === 'mix') {
          limit = 15;
        }
      }

      const nextQuestions = buildFreshDrillQuestions(pool, {
        seenIds: cs.seenIds || [],
        lastIds: lastSessionIdsRef.current,
        limit,
      });

      lastSessionIdsRef.current = nextQuestions.map((q) => q.id);

      setSession({
        mode: weak ? 'weak' : 'drill',
        moduleId: modId,
        setId,
        questions: nextQuestions,
        index: 0,
        responses: {},
        finished: false,
      });
    },
    [course, cs.flaggedIds, cs.missedIds, cs.seenIds]
  );

  useEffect(() => {
    startSession(activeModId, isWeakMode, activeSet);
  }, [activeModId, isWeakMode, activeSet]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSelectOption = useCallback(
    (optIdx) => {
      if (!session || session.finished) return;
      const q = session.questions[session.index];
      if (!q || session.responses[session.index] !== undefined) return;
      const isCorrect = optIdx === q.answer;
      recordAnswer(course.id, q.id, isCorrect);
      setSession((prev) => ({
        ...prev,
        responses: { ...prev.responses, [prev.index]: optIdx },
      }));
    },
    [session, course.id, recordAnswer]
  );

  const handleNext = useCallback(() => {
    if (!session || session.finished) return;
    if (session.index < session.questions.length - 1) {
      setSession((prev) => ({ ...prev, index: prev.index + 1 }));
    } else {
      const total = session.questions.length;
      let correct = 0;
      session.questions.forEach((q, i) => {
        if (session.responses[i] === q.answer) correct++;
      });
      const pct = total ? Math.round((correct / total) * 100) : 0;
      if (session.mode === 'drill' && session.moduleId !== 'all') {
        const storageModKey =
          session.setId === 'b'
            ? `${session.moduleId}_b`
            : session.setId === 'mix'
            ? `${session.moduleId}_mix`
            : session.moduleId;
        completeModuleDrill(course.id, storageModKey, pct);
      }
      setSession((prev) => ({ ...prev, finished: true }));
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = window.setTimeout(() => {
        maybeTriggerRandomFeedback({
          courseId: course.id,
          courseCode: course.code,
          activityType: isWeakMode ? 'Weak-Spot Drill' : isAllMode ? 'Mixed Drill' : 'Module Drill',
          scorePct: pct,
        });
      }, 1200);
    }
  }, [session, course.id, course.code, isWeakMode, isAllMode, completeModuleDrill, maybeTriggerRandomFeedback]);

  const handlePrev = useCallback(() => {
    if (!session || session.finished || session.index === 0) return;
    setSession((prev) => ({ ...prev, index: prev.index - 1 }));
  }, [session]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (!session || session.finished || !session.questions.length) return;
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      const key = e.key.toLowerCase();
      const idx = ['a', 'b', 'c', 'd'].indexOf(key);
      if (idx !== -1) {
        handleSelectOption(idx);
      } else if (key === 'n' || key === 'arrowright') {
        handleNext();
      } else if (key === 'p' || key === 'arrowleft') {
        handlePrev();
      } else if (key === 'f') {
        const q = session.questions[session.index];
        if (q) toggleFlag(course.id, q.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [session, course.id, handleSelectOption, handleNext, handlePrev, toggleFlag]);

  const renderContent = () => {
    if (!session) return null;

    if (session.questions.length === 0) {
      return (
        <div className={styles.page}>
          <div className={styles.topBar}>
            <Link href={`/${course.id}`} data-route-label={course.code} className={styles.backLink}>
              &larr; {course.code} Hub
            </Link>
            <span className="sr-meta">Weak-Spot Remediation</span>
          </div>
          <div className={styles.summaryBanner}>
            <div>
              <h1 style={{ margin: '0 0 8px', fontSize: '1.8rem' }}>No Weak Spots Queued</h1>
              <p style={{ margin: 0, color: '#475569' }}>
                You currently have 0 missed or flagged questions in {course.code}. Start with{' '}
                {unitLabel} 1 or take a timed mock first.
              </p>
            </div>
            <Link
              href={`/course/${course.id}/notes?mod=${course.modules[0].id}`}
              className="btn-primary"
            >
              Start {unitLabel} 1 Notes
            </Link>
          </div>
        </div>
      );
    }

    if (session.finished) {
      const total = session.questions.length;
      let correct = 0;
      session.questions.forEach((q, i) => {
        if (session.responses[i] === q.answer) correct++;
      });
      const pct = Math.round((correct / total) * 100);
      const passed = pct >= (course.masteryThreshold || 85);

      return (
        <div className={styles.page}>
          <div className={styles.topBar}>
            <Link href={`/${course.id}`} data-route-label={course.code} className={styles.backLink}>
              &larr; {course.code} Hub
            </Link>
            <span className="sr-meta">
              {isWeakMode
                ? 'Weak-Spot Drill Complete'
                : isAllMode
                ? `All ${unitLabel}s — Mixed & Shuffled Complete`
                : modObj.title}
            </span>
          </div>

          <StepBar courseId={course.id} moduleId={stepModId} activeStep={passed ? 3 : 2} />

          <div className={`${styles.summaryBanner} ${passed ? styles.summaryPass : styles.summaryFail}`}>
            <div>
              <span className="sr-meta">
                {passed ? 'Mastered (≥85% Target Reached)' : 'Below 85% — Review & Retry'}
              </span>
              <h1 style={{ margin: '6px 0 4px', fontSize: '2.1rem' }}>
                {correct} / {total} ({pct}%)
              </h1>
              <p style={{ margin: 0, color: '#475569' }}>
                {passed
                  ? isAllMode
                    ? 'Great work! Take another fresh mixed batch or try the 45-question Timed CBT Mock.'
                    : nextMod
                    ? `Great work! Move on to ${unitLabel} ${nextMod.number}: ${nextMod.shortTitle || nextMod.title}.`
                    : `All ${course.modules.length} ${unitLabel.toLowerCase()}s done — you are ready for the 45-question Timed CBT Mock!`
                  : 'Review your missed explanations below, re-read the notes if needed, then retry with a fresh shuffled set.'}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {passed && !isAllMode && nextMod ? (
                <Link
                  href={`/course/${course.id}/notes?mod=${nextMod.id}`}
                  data-route-label="Study Notes"
                  className="btn-primary"
                >
                  Next Step: Read {unitLabel} {nextMod.number} Notes &rarr;
                </Link>
              ) : passed ? (
                <Link
                  href={`/course/${course.id}/mock?set=${activeSet === 'mix' ? 'a' : activeSet}`}
                  data-route-label="Timed CBT Mock"
                  className="btn-primary"
                >
                  Final Step: Take 45-Q Timed Mock &rarr;
                </Link>
              ) : (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => startSession(activeModId, isWeakMode, activeSet)}
                >
                  New Shuffled Set
                </button>
              )}

              {!isWeakMode && !isAllMode && (
                <Link
                  href={`/course/${course.id}/drill?mod=all&set=${activeSet}`}
                  data-route-label="Mixed Shuffled Drill"
                  className="btn-secondary"
                >
                  Mixed All-{unitLabel}s Drill
                </Link>
              )}

              {!isWeakMode && !isAllMode && (
                <Link
                  href={`/course/${course.id}/notes?mod=${activeModId}`}
                  data-route-label="Study Notes"
                  className="btn-secondary"
                >
                  Re-read {unitLabel} Notes
                </Link>
              )}

              <button
                type="button"
                className="btn-secondary"
                onClick={() => setScoreCardOpen(true)}
              >
                Share Score Card
              </button>

              <Link href={`/${course.id}`} className="btn-secondary">
                Back to Hub
              </Link>
            </div>
          </div>

          <ScoreCardModal
            open={scoreCardOpen}
            onClose={() => setScoreCardOpen(false)}
            courseId={course.id}
            courseCode={course.code}
            courseTitle={course.title}
            score={correct}
            total={total}
            pct={pct}
            activityLabel={isAllMode ? 'Mixed CBT Drill' : modObj.shortTitle || modObj.title}
            studentName={user?.fullName || 'Unilorin Student'}
          />

          <h2 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>Question Review</h2>
          {session.questions.map((q, idx) => {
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
                <div style={{ fontSize: '13.5px', color: '#202020' }}>
                  <div>
                    <strong>Your Answer:</strong>{' '}
                    {chosen !== undefined ? `${LETTERS[chosen]}. ${q.options[chosen]}` : 'Unanswered'}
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
          })}
        </div>
      );
    }

    const q = session.questions[session.index];
    const chosen = session.responses[session.index];
    const hasAnswered = chosen !== undefined;
    const isFlagged = (cs.flaggedIds || []).includes(q.id);
    const answeredCount = Object.keys(session.responses).length;
    let liveCorrect = 0;
    Object.keys(session.responses).forEach((k) => {
      if (session.responses[k] === session.questions[k].answer) liveCorrect++;
    });
    const progressPct = session.questions.length
      ? Math.round(((session.index + 1) / session.questions.length) * 100)
      : 0;

    return (
      <div className={styles.page}>
        <div className={styles.topBar}>
          <Link href={`/${course.id}`} data-route-label={course.code} className={styles.backLink}>
            &larr; {course.code} Hub
          </Link>

          <div className={styles.controlsRow}>
            {!isWeakMode && (
              <>
                <div style={{ display: 'inline-flex', border: '1px solid var(--hair-strong)' }}>
                  <button
                    type="button"
                    className={activeSet === 'a' ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
                    style={{ border: 'none' }}
                    onClick={() =>
                      router.replace(`/course/${course.id}/drill?mod=${activeModId}&set=a`)
                    }
                  >
                    Set A
                  </button>
                  <button
                    type="button"
                    className={activeSet === 'b' ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
                    style={{ border: 'none' }}
                    onClick={() =>
                      router.replace(`/course/${course.id}/drill?mod=${activeModId}&set=b`)
                    }
                  >
                    Set B (Simple)
                  </button>
                  {hasSetC && (
                    <button
                      type="button"
                      className={activeSet === 'c' ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
                      style={{ border: 'none' }}
                      onClick={() =>
                        router.replace(`/course/${course.id}/drill?mod=${activeModId}&set=c`)
                      }
                    >
                      Set C (80 Qs)
                    </button>
                  )}
                  <button
                    type="button"
                    className={activeSet === 'mix' ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
                    style={{ border: 'none' }}
                    onClick={() =>
                      router.replace(`/course/${course.id}/drill?mod=${activeModId}&set=mix`)
                    }
                  >
                    {hasSetC ? 'Mix All' : 'Mix A+B'}
                  </button>
                </div>
                <select
                  aria-label="Select module"
                  className={styles.selectInput}
                  value={activeModId}
                  onChange={(e) =>
                    router.replace(`/course/${course.id}/drill?mod=${e.target.value}&set=${activeSet}`)
                  }
                >
                  <option value="all">
                    All {unitLabel}s — Mixed &amp; Shuffled (20 Qs)
                  </option>
                  {course.modules.map((m) => (
                    <option key={m.id} value={m.id}>
                      {unitLabel} {m.number}: {m.title}
                    </option>
                  ))}
                </select>
              </>
            )}
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => startSession(activeModId, isWeakMode, activeSet)}
            >
              New Shuffled Set
            </button>
          </div>
        </div>

        <StepBar courseId={course.id} moduleId={stepModId} activeStep={2} />

        <div className={styles.quizShell}>
          <div className={styles.quizPanel}>
            <div className={styles.progressHairline} aria-hidden="true">
              <div
                className={styles.progressHairlineFill}
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className={styles.quizHeader}>
              <div>
                <strong className="sr-mono">
                  QUESTION {session.index + 1} / {session.questions.length}
                </strong>
                <span className="sr-meta" style={{ marginLeft: '14px' }}>
                  Answered: {answeredCount} • Correct: {liveCorrect}
                </span>
              </div>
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
                  onClick={() => toggleFlag(course.id, q.id)}
                >
                  {isFlagged ? 'Flagged ★' : 'Flag ☆'}
                </button>
              </div>
            </div>

            <div className={styles.metaTags}>
              <span className={styles.tag}>
                {isWeakMode
                  ? 'Weak-Spot Queue'
                  : isAllMode
                  ? course.modules.find((m) => m.id === q.moduleId)?.shortTitle || 'Mixed Topic'
                  : modObj.shortTitle || modObj.title}
              </span>
              {!isWeakMode && (
                <span className={styles.tag}>
                  {activeSet === 'b'
                    ? 'Set B • Simple Notes'
                    : activeSet === 'c'
                    ? 'Set C • Master CBT'
                    : activeSet === 'mix'
                    ? hasSetC
                      ? 'Mix All'
                      : 'Mix A+B'
                    : 'Set A'}
                </span>
              )}
              <span className={styles.tag}>Shuffled</span>
              <span className={styles.tag}>{q.type || 'concept'}</span>
              {q.highYieldHandwritten && (
                <span className={`${styles.tag} ${styles.tagHw}`}>
                  Handwritten Note High-Yield
                </span>
              )}
            </div>

            <p className={styles.qStem}>{q.question}</p>

            {q.diagram && <LogicVisual diagram={q.diagram} />}

            <div className={styles.optionsList}>
              {q.options.map((opt, idx) => {
                let cls = styles.optionBtn;
                if (hasAnswered) {
                  if (idx === q.answer) cls += ` ${styles.optionCorrect}`;
                  else if (idx === chosen) cls += ` ${styles.optionWrong}`;
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    className={cls}
                    disabled={hasAnswered}
                    onClick={() => handleSelectOption(idx)}
                  >
                    <span className={styles.optLetter}>{LETTERS[idx]}</span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {hasAnswered && (
              <div
                className={`${styles.explanationBox} ${
                  chosen === q.answer ? styles.expCorrect : styles.expWrong
                }`}
              >
                <div className={styles.expTitle}>
                  {chosen === q.answer
                    ? 'Correct'
                    : `Incorrect — Correct Answer: ${LETTERS[q.answer]}`}
                </div>
                <p className={styles.expText}>{q.explanation}</p>
                <div className={styles.expSource}>Source: {q.source}</div>
              </div>
            )}

            <div className={`${styles.footerNav} ${styles.footerNavDesktop}`}>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={session.index === 0}
                  onClick={handlePrev}
                >
                  &larr; Prev
                </button>
                <button type="button" className="btn-primary" onClick={handleNext}>
                  {session.index === session.questions.length - 1 ? 'Finish Drill' : 'Next →'}
                </button>
              </div>
              <span className={styles.shortcutHint}>Keys: A–D answer • N/P move • F flag</span>
            </div>
          </div>

          <aside className={styles.palettePanel}>
            <div className={styles.paletteTitle}>Question Navigator</div>
            <div className={styles.paletteGrid}>
              {session.questions.map((item, i) => {
                const resp = session.responses[i];
                const flagged = (cs.flaggedIds || []).includes(item.id);
                const classes = [
                  styles.palBtn,
                  i === session.index ? styles.palCurrent : '',
                  resp !== undefined
                    ? resp === item.answer
                      ? styles.palCorrect
                      : styles.palWrong
                    : '',
                  flagged ? styles.palFlagged : '',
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
              <span>Green = Correct</span>
              <span>Red = Missed</span>
              <span>Orange Border = Flagged</span>
            </div>
          </aside>
        </div>

        <div className={styles.mobileDock} aria-label="Mobile drill controls">
          <button
            type="button"
            className={styles.dockBtn}
            disabled={session.index === 0}
            onClick={handlePrev}
          >
            &larr; Prev
          </button>
          <button
            type="button"
            className={styles.dockBtn}
            onClick={() => setDrawerOpen(true)}
            aria-label="Open question grid"
          >
            Q {session.index + 1}/{session.questions.length}
          </button>
          <button
            type="button"
            className={styles.dockBtn}
            onClick={() => toggleFlag(course.id, q.id)}
            aria-label={isFlagged ? 'Unflag question' : 'Flag question'}
          >
            {isFlagged ? '★' : '☆'}
          </button>
          <button
            type="button"
            className={`${styles.dockBtn} ${styles.dockPrimary}`}
            onClick={handleNext}
          >
            {session.index === session.questions.length - 1 ? 'Finish' : 'Next →'}
          </button>
        </div>

        {drawerOpen && (
          <div
            className={styles.drawerBackdrop}
            role="dialog"
            aria-modal="true"
            aria-label="Question Grid Drawer"
            onClick={(e) => {
              if (e.target === e.currentTarget) setDrawerOpen(false);
            }}
          >
            <div className={styles.drawerSheet}>
              <div className={styles.drawerHead}>
                <span className="sr-meta">
                  Question Navigator ({answeredCount}/{session.questions.length})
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
                  const resp = session.responses[i];
                  const flagged = (cs.flaggedIds || []).includes(item.id);
                  const classes = [
                    styles.palBtn,
                    i === session.index ? styles.palCurrent : '',
                    resp !== undefined
                      ? resp === item.answer
                        ? styles.palCorrect
                        : styles.palWrong
                      : '',
                    flagged ? styles.palFlagged : '',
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
                <span>Green = Correct</span>
                <span>Red = Missed</span>
                <span>Orange Border = Flagged</span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return <AuthGate course={course}>{renderContent()}</AuthGate>;
}
