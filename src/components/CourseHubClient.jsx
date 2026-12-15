'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Share2, Check, FileText, Shuffle, Timer, Target, PenTool, Bookmark } from 'lucide-react';
import { getCourse, getCourseQuestions, formatExamFormatLabel } from '@/data/courses';
import { useCbt } from '@/context/CbtProvider';
import { computeReadiness, formatTime } from '@/lib/cbtUtils';
import AuthGate from '@/components/studio/AuthGate';
import StepBar from '@/components/studio/StepBar';
import FadeInSection from '@/components/studio/FadeInSection';
import styles from './CourseHubClient.module.css';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatAttemptDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  // Shift to Africa/Lagos (UTC+1) deterministically so SSR and client match byte-for-byte.
  const wat = new Date(d.getTime() + 3600 * 1000);
  const dd = String(wat.getUTCDate()).padStart(2, '0');
  const mon = MONTHS[wat.getUTCMonth()];
  const yyyy = wat.getUTCFullYear();
  const hh = String(wat.getUTCHours()).padStart(2, '0');
  const mm = String(wat.getUTCMinutes()).padStart(2, '0');
  return `${dd} ${mon} ${yyyy}, ${hh}:${mm}`;
}

export default function CourseHubClient({ course: initialCourse }) {
  const course = getCourse(initialCourse.id) || initialCourse;
  const searchParams = useSearchParams();
  const hasSetC = Boolean(course.questionSets?.c?.questions?.length);
  const rawSet = searchParams.get('set');
  const paramSet =
    rawSet === 'b' || rawSet === 'mix' || (rawSet === 'c' && hasSetC) ? rawSet : 'a';
  const [activeSet, setActiveSet] = useState(paramSet);

  const { progress, resetCourseProgress, isCoursePinned, togglePinCourse } = useCbt();
  const pinned = isCoursePinned(course.id);
  const [hoveredMod, setHoveredMod] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setActiveSet(paramSet);
  }, [paramSet]);

  const switchSet = (nextSet) => {
    setActiveSet(nextSet);
    if (typeof window !== 'undefined') {
      const target = nextSet === 'a' ? `/${course.id}` : `/${course.id}?set=${nextSet}`;
      window.history.replaceState(null, '', target);
    }
  };

  const copyCourseLink = async () => {
    if (typeof window === 'undefined') return;
    try {
      const suffix = activeSet === 'a' ? '' : `?set=${activeSet}`;
      await navigator.clipboard.writeText(`${window.location.origin}/${course.id}${suffix}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const cs = progress[course.id] || {};
  const threshold = course.masteryThreshold || 85;
  const setAQuestions = getCourseQuestions(course, 'a');
  const setBQuestions = getCourseQuestions(course, 'b');
  const setCQuestions = hasSetC ? getCourseQuestions(course, 'c') : [];
  const mixQuestions = getCourseQuestions(course, 'mix');
  const activeQuestions =
    activeSet === 'c' && hasSetC
      ? setCQuestions
      : activeSet === 'b'
      ? setBQuestions
      : activeSet === 'mix'
      ? mixQuestions
      : setAQuestions;

  const getScoreKey = (modId) =>
    activeSet === 'c' && hasSetC
      ? `${modId}_c`
      : activeSet === 'b'
      ? `${modId}_b`
      : activeSet === 'mix'
      ? `${modId}_mix`
      : modId;

  const readiness = computeReadiness(course, cs);
  const passedMods = course.modules.filter(
    (m) => (cs.moduleBest?.[getScoreKey(m.id)] || 0) >= threshold
  ).length;
  const bestMock = cs.mockHistory?.length ? Math.max(...cs.mockHistory.map((h) => h.pct)) : null;
  const weakCount = new Set([...(cs.missedIds || []), ...(cs.flaggedIds || [])]).size;

  const allModsPassed = passedMods === course.modules.length;
  const mockPassed = bestMock !== null && bestMock >= threshold;

  const nextMod =
    course.modules.find((m) => (cs.moduleBest?.[getScoreKey(m.id)] || 0) < threshold) ||
    course.modules[0];
  const unpassedMods = course.modules.filter(
    (m) => (cs.moduleBest?.[getScoreKey(m.id)] || 0) < threshold
  );
  const weakestMod = unpassedMods.length
    ? [...unpassedMods].sort(
        (a, b) =>
          (cs.moduleBest?.[getScoreKey(a.id)] || 0) -
          (cs.moduleBest?.[getScoreKey(b.id)] || 0)
      )[0]
    : null;
  const ringRadius = 27;
  const ringCirc = Number((2 * Math.PI * ringRadius).toFixed(2));
  const ringOffset = Number(
    (ringCirc * (1 - Math.min(100, Math.max(0, readiness)) / 100)).toFixed(2)
  );
  const unitLabel = course.id === 'ift211' ? 'Chapter' : 'Module';

  const continueAction = allModsPassed
    ? {
        label: mockPassed
          ? `Retake ${course.mockCount}-Q Timed Mock`
          : `Step 3: Take ${course.mockCount}-Q Timed Mock →`,
        href: `/course/${course.id}/mock?set=${activeSet === 'mix' ? 'a' : activeSet}`,
        routeLabel: 'Timed CBT Mock',
      }
    : {
        label: `Continue Step ${nextMod.number}: Read ${unitLabel} ${nextMod.number} Notes →`,
        href: `/course/${course.id}/notes?mod=${nextMod.id}`,
        routeLabel: 'Study Notes',
      };

  const setLabelTag =
    activeSet === 'c' && hasSetC
      ? `Set C (Master ${setCQuestions.length} Qs)`
      : activeSet === 'b'
      ? 'Set B (Simple Notes)'
      : activeSet === 'mix'
      ? hasSetC
        ? 'Mix A+B+C (Shuffled)'
        : 'Mix A+B (Shuffled)'
      : 'Set A (Original)';

  return (
    <AuthGate course={course}>
      <div className={styles.page}>
        <section className={styles.hero}>
          <div className={styles.breadcrumbRow}>
            <span className="sr-meta">
              {course.department} • {course.level} • {formatExamFormatLabel(course.examFormat)} • {setLabelTag}
            </span>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => togglePinCourse(course.id)}
                className="btn-secondary btn-sm"
                aria-pressed={pinned}
              >
                <Bookmark size={13} fill={pinned ? 'currentColor' : 'none'} />
                <span>{pinned ? 'Pinned to Home' : 'Pin to Home'}</span>
              </button>
              <button type="button" onClick={copyCourseLink} className="btn-secondary btn-sm">
                {copied ? <Check size={13} /> : <Share2 size={13} />}
                <span>{copied ? `${course.code} Link Copied` : `Copy ${course.code} Link`}</span>
              </button>
            </div>
          </div>

          <div className={styles.heroGrid}>
            <div>
              <h1 className={styles.title}>
                <span className="line-mask">
                  <span className="line-reveal">{course.code}:</span>
                </span>
                <span className="line-mask">
                  <span className="line-reveal" style={{ animationDelay: '100ms' }}>
                    {course.title}
                  </span>
                </span>
              </h1>
              <p className={styles.lecturers}>{course.lecturers}</p>

              <StepBar
                courseId={course.id}
                moduleId={nextMod.id}
                activeStep={allModsPassed ? 3 : 1}
              />

              <div className={styles.actionsWrap}>
                <Link
                  href={continueAction.href}
                  data-route-label={continueAction.routeLabel}
                  className={`btn-primary ${styles.primaryCta}`}
                >
                  <span>{continueAction.label}</span>
                </Link>

                <div className={styles.examSpotlightGrid}>
                  <Link
                    href={`/course/${course.id}/mock?set=${activeSet === 'mix' ? 'a' : activeSet}`}
                    data-route-label="Timed CBT Mock"
                    className={`${styles.examCard} ${styles.examCardPrimary}`}
                  >
                    <div className={styles.examCardTop}>
                      <span className={styles.examKicker}>Timed Exam Mode</span>
                      <Timer size={16} aria-hidden="true" />
                    </div>
                    <strong className={styles.examCardTitle}>
                      Timed CBT Mock (
                      {activeSet === 'c' && hasSetC
                        ? 'Set C'
                        : activeSet === 'b'
                        ? 'Set B'
                        : 'Set A'}
                      )
                    </strong>
                    <span className={styles.examCardSub}>
                      {course.mockCount} Qs &bull; {course.mockMinutes || 25} Min &bull; Hall Simulation &rarr;
                    </span>
                  </Link>

                  {course.theoryQuestions?.length > 0 && (
                    <Link
                      href={`/course/${course.id}/theory`}
                      data-route-label="Written Exam"
                      className={`${styles.examCard} ${styles.examCardSecondary}`}
                    >
                      <div className={styles.examCardTop}>
                        <span className={styles.examKicker}>Essay &amp; Theory Mode</span>
                        <PenTool size={16} aria-hidden="true" />
                      </div>
                      <strong className={styles.examCardTitle}>
                        Written / Theory Exam ({course.theoryQuestions.length} Qs)
                      </strong>
                      <span className={styles.examCardSub}>
                        Model Answers &amp; Marking Guide &rarr;
                      </span>
                    </Link>
                  )}
                </div>

                <div className={styles.actionGrid}>
                  <Link
                    href={`/course/${course.id}/materials`}
                    data-route-label="Course Materials"
                    className={styles.actionTile}
                  >
                    <div className={styles.actionTileTop}>
                      <FileText size={15} className={styles.actionTileIcon} aria-hidden="true" />
                      <span className={styles.actionTileTitle}>Original PDFs</span>
                    </div>
                    <span className={styles.actionTileSub}>Built-in Reader &amp; Drive</span>
                  </Link>

                  <Link
                    href={`/course/${course.id}/drill?mod=all&set=${activeSet}`}
                    data-route-label="Mixed Shuffled Drill"
                    className={styles.actionTile}
                  >
                    <div className={styles.actionTileTop}>
                      <Shuffle size={15} className={styles.actionTileIcon} aria-hidden="true" />
                      <span className={styles.actionTileTitle}>Mixed Drill</span>
                    </div>
                    <span className={styles.actionTileSub}>20 Shuffled Questions</span>
                  </Link>

                  <Link
                    href={`/course/${course.id}/drill?mode=weak`}
                    data-route-label="Weak-Spot Drill"
                    className={styles.actionTile}
                  >
                    <div className={styles.actionTileTop}>
                      <Target size={15} className={styles.actionTileIcon} aria-hidden="true" />
                      <span className={styles.actionTileTitle}>Weak Spots ({weakCount})</span>
                    </div>
                    <span className={styles.actionTileSub}>Missed &amp; Flagged Qs</span>
                  </Link>
                </div>
              </div>
            </div>

            <FadeInSection delay={120} className={styles.gatePanel}>
              <div className={styles.gateTop}>
                <div className={styles.ringWrap}>
                  <svg className={styles.ringSvg} viewBox="0 0 64 64" aria-hidden="true">
                    <circle className={styles.ringTrack} cx="32" cy="32" r={ringRadius} />
                    <circle
                      className={styles.ringFill}
                      cx="32"
                      cy="32"
                      r={ringRadius}
                      strokeDasharray={ringCirc}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>
                  <div>
                    <span className="sr-meta">Course Readiness</span>
                    <div className={styles.readinessNum}>{readiness}%</div>
                  </div>
                </div>
                <div className={styles.kpiCol}>
                  <div>
                    <span className="sr-meta">
                      {unitLabel}s &ge;{threshold}%
                    </span>
                    <div className="sr-mono" style={{ fontSize: '1.15rem', fontWeight: 600 }}>
                      {passedMods} / {course.modules.length}
                    </div>
                  </div>
                  <div>
                    <span className="sr-meta">Best Mock</span>
                    <div className="sr-mono" style={{ fontSize: '1.15rem', fontWeight: 600 }}>
                      {bestMock !== null ? `${bestMock}%` : '—'}
                    </div>
                  </div>
                </div>
              </div>

              <div className={styles.gateList}>
                <div className={`${styles.gateItem} ${allModsPassed ? styles.gatePassed : ''}`}>
                  <span>{allModsPassed ? '✓' : '1.'}</span>
                  <span>
                    Read notes &amp; pass all {course.modules.length} {unitLabel.toLowerCase()} drills
                    at &ge;{threshold}% ({passedMods}/{course.modules.length})
                  </span>
                </div>
                <div className={`${styles.gateItem} ${mockPassed ? styles.gatePassed : ''}`}>
                  <span>{mockPassed ? '✓' : '2.'}</span>
                  <span>
                    Pass full {course.mockCount}-Q timed mock at &ge;{threshold}% (
                    {bestMock !== null ? `Best ${bestMock}%` : 'Pending'})
                  </span>
                </div>
              </div>

              {(weakCount > 0 || weakestMod) && (
                <div className={styles.spotlightBox}>
                  <div>
                    <span className={styles.spotlightTitle}>
                      {weakCount > 0
                        ? `Focus Spotlight: ${weakCount} Missed/Flagged Qs`
                        : `Focus Spotlight: ${unitLabel} ${weakestMod.number} (${
                            cs.moduleBest?.[getScoreKey(weakestMod.id)] || 0
                          }% / ${threshold}%)`}
                    </span>
                    <p className={styles.spotlightDesc}>
                      {weakCount > 0
                        ? 'Clear your missed or flagged questions right away.'
                        : weakestMod.title}
                    </p>
                  </div>
                  <Link
                    href={
                      weakCount > 0
                        ? `/course/${course.id}/drill?mode=weak`
                        : `/course/${course.id}/drill?mod=${weakestMod.id}&set=${activeSet}`
                    }
                    data-route-label="Focus Drill"
                    className="btn-primary btn-sm"
                  >
                    <span>{weakCount > 0 ? 'Drill Weak Spots →' : 'Drill Topic →'}</span>
                  </Link>
                </div>
              )}
            </FadeInSection>
          </div>
        </section>

        {/* Question Variant Selector Banner */}
        <section className={styles.setSection}>
          <div className={styles.setBanner}>
            <div>
              <span className="sr-meta" style={{ color: 'var(--accent)' }}>
                Question Bank Variant • Separate Progress
              </span>
              <h2 className={styles.setBannerTitle}>
                {activeSet === 'c' && hasSetC
                  ? 'Set C Active — Master CBT Pack (80 Qs, Classes 1–4)'
                  : activeSet === 'b'
                  ? 'Set B Active — Simple Notes Edition (Direct from Your Notes)'
                  : activeSet === 'mix'
                  ? `Mix ${hasSetC ? 'A+B+C' : 'A+B'} Active — Fresh Shuffled 15-Q Batches Every Try`
                  : hasSetC
                  ? 'New: Set C (80 Master Qs), Set B & Mixed Shuffled Drills Available'
                  : 'New: Set B (Simple Notes) & Mix A+B Shuffled Drills Available'}
              </h2>
              <p className={styles.setBannerSub}>
                Every drill shuffles question order &amp; A–D choices. Choose{' '}
                <strong>{hasSetC ? 'Mix All (A+B+C)' : 'Mix A+B'}</strong> for a fresh randomized
                15-question batch on every attempt.
              </p>
            </div>

            <div className={styles.setToggleGroup} role="group" aria-label="Question Set Variant">
              <button
                type="button"
                onClick={() => switchSet('a')}
                className={`${styles.setBtn} ${activeSet === 'a' ? styles.setBtnActive : ''}`}
              >
                <span>Set A — Original ({setAQuestions.length} Qs)</span>
              </button>
              <button
                type="button"
                onClick={() => switchSet('b')}
                className={`${styles.setBtn} ${activeSet === 'b' ? styles.setBtnActive : ''}`}
              >
                <span className={styles.setBadge}>SIMPLE</span>
                <span>Set B — Simple Notes ({setBQuestions.length} Qs)</span>
              </button>
              {hasSetC && (
                <button
                  type="button"
                  onClick={() => switchSet('c')}
                  className={`${styles.setBtn} ${activeSet === 'c' ? styles.setBtnActive : ''}`}
                >
                  <span className={styles.setBadge}>NEW</span>
                  <span>Set C — Master CBT ({setCQuestions.length} Qs)</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => switchSet('mix')}
                className={`${styles.setBtn} ${activeSet === 'mix' ? styles.setBtnActive : ''}`}
              >
                <span>
                  {hasSetC ? `Mix All (${mixQuestions.length} Qs)` : `Mix A+B (${mixQuestions.length} Qs)`}
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* Step-by-Step Module Index List */}
        <section className={styles.modulesSection}>
          <div className={styles.sectionHead}>
            <span className="sr-meta">
              Step-by-Step {unitLabel}s ({course.modules.length}) — {setLabelTag}
            </span>
            <span className="sr-meta">{activeQuestions.length} Total Questions</span>
          </div>

          <div
            className={`${styles.modList} ${hoveredMod ? styles.modListHover : ''}`}
            onMouseLeave={() => setHoveredMod(null)}
          >
            {course.modules.map((mod, idx) => {
              const scoreKey = getScoreKey(mod.id);
              const best = cs.moduleBest?.[scoreKey] || 0;
              const attempts = cs.moduleAttempts?.[scoreKey] || 0;
              const passed = best >= threshold;
              const rawCount = activeQuestions.filter((q) => q.moduleId === mod.id).length;
              const qLabel = activeSet === 'mix' ? '15 SHUFFLED QS' : `${rawCount} QS`;

              return (
                <div
                  key={mod.id}
                  className={styles.modRow}
                  style={{ '--project-accent': course.accent }}
                  onMouseEnter={() => setHoveredMod(mod.id)}
                >
                  <span className={styles.num}>STEP {String(idx + 1).padStart(2, '0')}</span>

                  <svg
                    className={styles.arc}
                    viewBox="0 0 14 44"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                    aria-hidden="true"
                  >
                    <path d="M1 1C7 1 7 15 13 22C7 29 7 43 1 43" />
                  </svg>

                  <div className={styles.modMain}>
                    <h2 className={styles.modTitle}>{mod.title}</h2>
                    <p className={styles.modSub}>{mod.subtitle}</p>
                  </div>

                  <div className={styles.modStats}>
                    <span className={`sr-mono ${styles.modPct}`}>{best}%</span>
                    <span className={styles.modStatus}>
                      {passed
                        ? 'MASTERED ✓'
                        : attempts > 0
                        ? `BEST ${best}% • RETRY TO 85%`
                        : `${qLabel} • NOT STARTED`}
                    </span>
                  </div>

                  <div className={styles.modBtns}>
                    <Link
                      href={`/course/${course.id}/notes?mod=${mod.id}`}
                      data-route-label="Study Notes"
                      className="btn-secondary btn-sm"
                    >
                      1. Read Notes
                    </Link>
                    <Link
                      href={`/course/${course.id}/drill?mod=${mod.id}&set=${activeSet}`}
                      data-route-label="Module Drill"
                      className="btn-primary btn-sm"
                    >
                      2. Practice Drill (
                      {activeSet === 'c' && hasSetC
                        ? 'Set C'
                        : activeSet === 'b'
                        ? 'Set B'
                        : activeSet === 'mix'
                        ? hasSetC
                          ? 'Mix All'
                          : 'Mix A+B'
                        : 'Set A'}
                      )
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Mock History */}
        <section className={styles.historySection}>
          <div className={styles.sectionHead}>
            <span className="sr-meta">Recent Timed Mock History</span>
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => {
                if (window.confirm(`Reset saved scores and history for ${course.code}?`)) {
                  resetCourseProgress(course.id);
                }
              }}
            >
              Reset Course Progress
            </button>
          </div>

          {!cs.mockHistory?.length ? (
            <p className={styles.emptyNote}>
              No timed mock attempts recorded yet. Finish the {unitLabel.toLowerCase()} notes &amp;
              drills above, then take your 45-question timed mock.
            </p>
          ) : (
            <table className="study-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Variant</th>
                  <th>Score</th>
                  <th>Accuracy</th>
                  <th>Time Used</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {cs.mockHistory.slice(0, 10).map((h, i) => (
                  <tr key={h.id || h.date + i}>
                    <td>{formatAttemptDate(h.date)}</td>
                    <td className="sr-mono">
                      {h.setId === 'c' ? 'Set C (Master)' : h.setId === 'b' ? 'Set B (Simple)' : 'Set A'}
                    </td>
                    <td className="sr-mono">
                      {h.score} / {h.total}
                    </td>
                    <td className="sr-mono">
                      <strong>{h.pct}%</strong>
                    </td>
                    <td className="sr-mono">{formatTime(h.durationSec)}</td>
                    <td className="sr-mono">
                      {h.pct >= threshold ? 'PASSED (≥85%)' : 'REVIEW NEEDED'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </AuthGate>
  );
}
