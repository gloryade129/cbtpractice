'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  Clock,
  Copy,
  FileText,
  Layers,
  ListChecks,
  PenTool,
  RotateCcw,
  Share2,
  Shuffle,
  Target,
  Trophy,
  UserCheck,
} from 'lucide-react';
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

  const ringRadius = 27;
  const ringCirc = Number((2 * Math.PI * ringRadius).toFixed(2));
  const ringOffset = Number(
    (ringCirc * (1 - Math.min(100, Math.max(0, readiness)) / 100)).toFixed(2)
  );
  const unitLabel = course.id === 'ift211' || course.id === 'ent211' ? 'Chapter' : 'Module';

  const continueAction = allModsPassed
    ? {
        label: mockPassed
          ? `Retake ${course.mockCount}-Q Timed Mock`
          : `Step 3: Take ${course.mockCount}-Q Timed Mock`,
        href: `/course/${course.id}/mock?set=${activeSet === 'mix' ? 'a' : activeSet}`,
        routeLabel: 'Timed CBT Mock',
      }
    : {
        label: `Continue Step ${nextMod.number}: Read ${unitLabel} ${nextMod.number} Notes`,
        href: `/course/${course.id}/notes?mod=${nextMod.id}`,
        routeLabel: 'Study Notes',
      };

  const setLabelShort =
    activeSet === 'c' && hasSetC
      ? course.questionSets?.c?.shortLabel || 'Set C'
      : activeSet === 'b'
      ? course.questionSets?.b?.shortLabel || 'Set B'
      : activeSet === 'mix'
      ? hasSetC
        ? 'Mix A+B+C'
        : 'Mix A+B'
      : course.questionSets?.a?.shortLabel || 'Set A';

  const isWrittenFirst = course.examFormat === 'written';

  const heroTintClass =
    course.id === 'ift211'
      ? styles.heroBannerPeach
      : course.id === 'mcm201'
      ? styles.heroBannerSky
      : '';

  return (
    <AuthGate course={course}>
      <div className={styles.page}>
        <div className={styles.wrap}>
          {/* Top Navigation Bar */}
          <div className={styles.topBar}>
            <Link href="/courses" className={styles.backPill}>
              <ArrowLeft size={15} />
              <span>All Courses</span>
            </Link>

            <div className={styles.topActions}>
              <button
                type="button"
                onClick={() => togglePinCourse(course.id)}
                className={`${styles.pillBtn} ${pinned ? styles.pillBtnActive : ''}`}
                aria-pressed={pinned}
              >
                <Bookmark size={14} />
                <span>{pinned ? 'Pinned' : 'Pin Course'}</span>
              </button>

              <button type="button" onClick={copyCourseLink} className={styles.pillBtn}>
                {copied ? <Check size={14} /> : <Share2 size={14} />}
                <span>{copied ? `${course.code} Link Copied` : 'Share Link'}</span>
              </button>
            </div>
          </div>

          {/* Prototype Screen #2 Pastel Course Hero */}
          <section className={`${styles.heroBanner} ${heroTintClass}`}>
            <div className={styles.heroAbstractShape} aria-hidden="true" />
            <div className={styles.heroTopRow}>
              <div>
                <span className={styles.courseEyebrow}>
                  {course.department} · {course.level} · {formatExamFormatLabel(course.examFormat)}
                </span>
                <h1 className={styles.courseTitle}>
                  {course.code}: {course.title}
                </h1>

                <div className={styles.readinessMetaRow}>
                  <span className={styles.readinessLine}>
                    <Trophy size={15} />
                    <span>
                      Quiz readiness: {readiness}% out of 100% ({passedMods}/{course.modules.length}{' '}
                      {unitLabel.toLowerCase()}s mastered)
                    </span>
                  </span>
                </div>

                <div className={styles.lecturerLine}>
                  <UserCheck size={15} />
                  <span>{course.lecturers}</span>
                </div>

                {course.summary && <p className={styles.courseSummary}>{course.summary}</p>}
              </div>

              <div className={styles.ringCard}>
                <div className={styles.ringBox}>
                  <svg className={styles.ringSvg} viewBox="0 0 68 68" aria-hidden="true">
                    <circle className={styles.ringTrack} cx="34" cy="34" r={ringRadius} />
                    <circle
                      className={styles.ringFill}
                      cx="34"
                      cy="34"
                      r={ringRadius}
                      strokeDasharray={ringCirc}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>
                  <div className={styles.ringNum}>{readiness}%</div>
                </div>
                <div className={styles.ringTextCol}>
                  <span className={styles.ringLabel}>Mastery Target {threshold}%</span>
                  <span className={styles.ringScoreNote}>
                    {allModsPassed ? 'Exam Ready' : `${course.modules.length - passedMods} left`}
                  </span>
                  <span className={styles.ringSubNote}>
                    {bestMock !== null ? `Best mock: ${bestMock}%` : 'No mock yet'}
                  </span>
                </div>
              </div>
            </div>

            <div style={{ marginTop: 18, position: 'relative', zIndex: 1 }}>
              <StepBar
                courseId={course.id}
                moduleId={nextMod.id}
                activeStep={allModsPassed ? 3 : 1}
              />
            </div>
          </section>

          {/* 3 Pastel Stat Tiles (Prototype Screen #2) */}
          <section className={styles.statsRow} aria-label="Course overview stats">
            <div className={`${styles.statTile} ${styles.statTileSky}`}>
              <BookOpen size={17} className={styles.statIcon} />
              <div className={styles.statVal}>{course.modules.length}</div>
              <div className={styles.statName}>{unitLabel}s</div>
              <div className={styles.statHint}>{passedMods} mastered</div>
            </div>

            <div className={`${styles.statTile} ${styles.statTileLav}`}>
              <ListChecks size={17} className={styles.statIcon} />
              <div className={styles.statVal}>{activeQuestions.length}</div>
              <div className={styles.statName}>CBT Questions</div>
              <div className={styles.statHint}>{setLabelShort} active</div>
            </div>

            <div className={`${styles.statTile} ${styles.statTilePeach}`}>
              <Clock size={17} className={styles.statIcon} />
              <div className={styles.statVal}>
                {course.theoryQuestions?.length || course.materials?.length || 0}
              </div>
              <div className={styles.statName}>
                {course.theoryQuestions?.length ? 'Theory + PDFs' : 'Study PDFs'}
              </div>
              <div className={styles.statHint}>{course.materials?.length || 0} original files</div>
            </div>
          </section>

          {/* Exam Spotlight Cards */}
          <section className={styles.spotlightGrid}>
            {isWrittenFirst && course.theoryQuestions?.length > 0 ? (
              <>
                <Link
                  href={`/course/${course.id}/theory`}
                  data-route-label="Written Exam"
                  className={styles.examCardPrimary}
                >
                  <div>
                    <div className={styles.examCardTop}>
                      <span className={styles.examTagDark}>Written, German &amp; Essay Mode</span>
                      <PenTool size={16} />
                    </div>
                    <h2 className={styles.examCardTitle} style={{ marginTop: 10 }}>
                      Written &amp; German Exam Practice ({course.theoryQuestions.length} Qs)
                    </h2>
                    <p className={styles.examCardSub}>
                      Interactive German short-answer recall + full essay prompts with marking guides.
                    </p>
                  </div>
                  <span className={styles.examCtaRow}>
                    Open Written &amp; German Practice <ArrowRight size={15} />
                  </span>
                </Link>

                <Link
                  href={`/course/${course.id}/mock?set=${activeSet === 'mix' ? 'a' : activeSet}`}
                  data-route-label="Timed CBT Mock"
                  className={styles.examCardTheory}
                >
                  <div>
                    <div className={styles.examCardTop}>
                      <span className={styles.examTagLight}>Objective Timed Practice</span>
                      <Clock size={16} />
                    </div>
                    <h2 className={styles.examCardTitle} style={{ marginTop: 10 }}>
                      Timed Objective Mock ({setLabelShort.startsWith('Mix') ? (course.questionSets?.a?.shortLabel || 'Set A') : setLabelShort})
                    </h2>
                    <p className={styles.examCardSub}>
                      {course.mockCount} questions · {course.mockMinutes || 25} mins countdown · Instant explanations
                    </p>
                  </div>
                  <span className={styles.examCtaRow}>
                    Launch Timed Simulation <ArrowRight size={15} />
                  </span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  href={`/course/${course.id}/mock?set=${activeSet === 'mix' ? 'a' : activeSet}`}
                  data-route-label="Timed CBT Mock"
                  className={styles.examCardPrimary}
                >
                  <div>
                    <div className={styles.examCardTop}>
                      <span className={styles.examTagDark}>Timed CBT Mock</span>
                      <Clock size={16} />
                    </div>
                    <h2 className={styles.examCardTitle} style={{ marginTop: 10 }}>
                      Start Timed CBT Mock ({setLabelShort.startsWith('Mix') ? 'Set A' : setLabelShort})
                    </h2>
                    <p className={styles.examCardSub}>
                      {course.mockCount} exam questions · {course.mockMinutes || 25} mins countdown · Full score breakdown
                    </p>
                  </div>
                  <span className={styles.examCtaRow}>
                    Launch Timed Simulation <ArrowRight size={15} />
                  </span>
                </Link>

                {course.theoryQuestions?.length > 0 ? (
                  <Link
                    href={`/course/${course.id}/theory`}
                    data-route-label="Written Exam"
                    className={styles.examCardTheory}
                  >
                    <div>
                      <div className={styles.examCardTop}>
                        <span className={styles.examTagLight}>Essay &amp; Theory Mode</span>
                        <PenTool size={16} />
                      </div>
                      <h2 className={styles.examCardTitle} style={{ marginTop: 10 }}>
                        Written / Theory Exam ({course.theoryQuestions.length} Qs)
                      </h2>
                      <p className={styles.examCardSub}>
                        Structured essay prompts with marking guides and model exam answers.
                      </p>
                    </div>
                    <span className={styles.examCtaRow}>
                      Open Written Guide <ArrowRight size={15} />
                    </span>
                  </Link>
                ) : (
                  <Link href={continueAction.href} className={styles.examCardTheory}>
                    <div>
                      <div className={styles.examCardTop}>
                        <span className={styles.examTagLight}>Recommended Next Step</span>
                        <BookOpen size={16} />
                      </div>
                      <h2 className={styles.examCardTitle} style={{ marginTop: 10 }}>
                        {continueAction.label}
                      </h2>
                      <p className={styles.examCardSub}>
                        Jump straight to the next {unitLabel.toLowerCase()} waiting for your attention.
                      </p>
                    </div>
                    <span className={styles.examCtaRow}>
                      Continue Studying <ArrowRight size={15} />
                    </span>
                  </Link>
                )}
              </>
            )}
          </section>

          {/* Quick Utility Actions */}
          <div className={styles.quickRow}>
            <Link
              href={`/course/${course.id}/materials`}
              data-route-label="Course Materials"
              className={styles.quickActionBtn}
            >
              <FileText size={15} />
              <span>Original PDFs ({course.materials?.length || 0})</span>
            </Link>

            <Link
              href={`/course/${course.id}/drill?mod=all&set=${activeSet}`}
              data-route-label="Mixed Shuffled Drill"
              className={styles.quickActionBtn}
            >
              <Shuffle size={15} />
              <span>Mixed Shuffled Drill (20 Qs)</span>
            </Link>

            <Link
              href={`/course/${course.id}/drill?mode=weak`}
              data-route-label="Weak-Spot Drill"
              className={styles.quickActionBtn}
            >
              <Target size={15} />
              <span>Weak Spots ({weakCount})</span>
            </Link>

            <Link
              href={continueAction.href}
              data-route-label={continueAction.routeLabel}
              className={styles.quickActionBtn}
            >
              <Layers size={15} />
              <span>{continueAction.label}</span>
            </Link>
          </div>

          {/* Question Bank Variant Bar */}
          <section className={styles.variantBar} aria-label="Question Set Selector">
            <div>
              <h2 className={styles.variantTitle}>Question Bank Variant</h2>
              <p className={styles.variantNote}>
                Leaderboard scores merge across Set A, Set B{hasSetC ? ', and Set C' : ''}.
              </p>
            </div>

            <div className={styles.setToggleGroup} role="group" aria-label="Select question variant">
              <button
                type="button"
                onClick={() => switchSet('a')}
                className={`${styles.setToggleBtn} ${activeSet === 'a' ? styles.setToggleBtnActive : ''}`}
              >
                {course.questionSets?.a?.shortLabel || 'Set A'} ({setAQuestions.length})
              </button>
              <button
                type="button"
                onClick={() => switchSet('b')}
                className={`${styles.setToggleBtn} ${activeSet === 'b' ? styles.setToggleBtnActive : ''}`}
              >
                {course.questionSets?.b?.shortLabel || 'Set B'} ({setBQuestions.length})
              </button>
              {hasSetC && (
                <button
                  type="button"
                  onClick={() => switchSet('c')}
                  className={`${styles.setToggleBtn} ${activeSet === 'c' ? styles.setToggleBtnActive : ''}`}
                >
                  {course.questionSets?.c?.shortLabel || 'Set C'} ({setCQuestions.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => switchSet('mix')}
                className={`${styles.setToggleBtn} ${activeSet === 'mix' ? styles.setToggleBtnActive : ''}`}
              >
                Mix All ({mixQuestions.length})
              </button>
            </div>
          </section>

          {/* Modules / Chapters Checklist */}
          <FadeInSection>
            <div className={styles.sectionHeaderRow}>
              <h2 className={styles.sectionTitle}>
                {unitLabel}s ({passedMods}/{course.modules.length} done)
              </h2>
              <span className={styles.passBadge}>Pass threshold: {threshold}%</span>
            </div>

            <div className={styles.modList}>
              {course.modules.map((mod, idx) => {
                const modQs = activeQuestions.filter((q) => q.moduleId === mod.id);
                const key = getScoreKey(mod.id);
                const best = cs.moduleBest?.[key] || 0;
                const attempts = cs.moduleAttempts?.[key] || 0;
                const passed = best >= threshold;
                const thumbClass =
                  idx % 3 === 0 ? styles.modThumb0 : idx % 3 === 1 ? styles.modThumb1 : styles.modThumb2;

                return (
                  <div key={mod.id} className={styles.modRow}>
                    <div className={`${styles.modThumb} ${thumbClass}`}>
                      {unitLabel === 'Chapter' ? 'CH' : 'M'}
                      {mod.number}
                    </div>

                    <div className={styles.modMain}>
                      <h3 className={styles.modTitle}>{mod.title}</h3>
                      <div className={styles.modMeta}>
                        <span>{modQs.length} Qs</span>
                        <span>·</span>
                        <span>
                          {passed
                            ? `Mastered at ${best}%`
                            : attempts > 0
                            ? `Best ${best}% (${attempts} ${attempts === 1 ? 'try' : 'tries'})`
                            : 'Not started yet'}
                        </span>
                      </div>
                    </div>

                    <div className={styles.modRight}>
                      <Link
                        href={`/course/${course.id}/notes?mod=${mod.id}`}
                        data-route-label="Study Notes"
                        className={styles.readPdfBtn}
                      >
                        Notes
                      </Link>
                      <Link
                        href={`/course/${course.id}/drill?mod=${mod.id}&set=${activeSet}`}
                        data-route-label="Module Drill"
                        className={styles.practiceBtn}
                      >
                        Practice
                      </Link>
                      <span
                        className={passed ? styles.checkCircleDone : styles.checkCirclePending}
                        aria-label={passed ? 'Mastered' : 'Incomplete'}
                      >
                        <Check size={14} strokeWidth={3} />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </FadeInSection>

          {/* Mock History */}
          <section className={styles.historyCard}>
            <div className={styles.historyHeader}>
              <div>
                <h2 className={styles.sectionTitle} style={{ fontSize: '1.1rem' }}>
                  Recent Timed Mock History
                </h2>
                <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--muted)' }}>
                  Your best mock runs and pass status for {course.code}
                </p>
              </div>
              <button
                type="button"
                className={styles.dangerPillBtn}
                onClick={() => {
                  if (window.confirm(`Reset saved scores and history for ${course.code}?`)) {
                    resetCourseProgress(course.id);
                  }
                }}
              >
                <RotateCcw size={13} />
                <span>Reset Progress</span>
              </button>
            </div>

            {!cs.mockHistory?.length ? (
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)' }}>
                No timed mock attempts recorded yet. Study the {unitLabel.toLowerCase()}s above, then try your{' '}
                {course.mockCount}-question timed mock.
              </p>
            ) : (
              <div className={styles.historyRows}>
                {cs.mockHistory.slice(0, 10).map((h, i) => (
                  <div key={h.id || `${h.date}-${i}`} className={styles.historyRow}>
                    <div>
                      <strong>
                        {h.setId === 'c'
                          ? 'Set C (Master)'
                          : h.setId === 'b'
                          ? 'Set B (Simple)'
                          : 'Set A'}
                      </strong>{' '}
                      <span style={{ color: 'var(--muted)' }}>· {formatAttemptDate(h.date)}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <span>
                        {h.score} / {h.total}
                      </span>
                      <span className={h.pct >= threshold ? styles.historyScoreGood : styles.historyScoreLow}>
                        {h.pct}%
                      </span>
                      <span style={{ color: 'var(--muted)' }}>{formatTime(h.timeUsedSec || 0)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </AuthGate>
  );
}
