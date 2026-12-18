'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Bell,
  Binary,
  BookOpen,
  Briefcase,
  Calendar,
  Clock,
  Cpu,
  FileText,
  Radio,
  ShieldCheck,
  Sparkles,
  Timer,
  Upload,
  Users,
} from 'lucide-react';
import { COURSE_LIST, formatExamFormatLabel } from '@/data/courses';
import { useCbt } from '@/context/CbtProvider';
import { computeReadiness } from '@/lib/cbtUtils';
import { WHATSAPP_GROUP_NAME, getWhatsAppGroupUrl } from '@/lib/contactConfig';
import AuthForm from '@/components/studio/AuthForm';
import FadeInSection from '@/components/studio/FadeInSection';
import styles from './HomeClient.module.css';

function getInitials(name, email) {
  const clean = String(name || '').trim();
  if (clean) {
    const parts = clean.split(/\s+/);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return clean.slice(0, 2).toUpperCase();
  }
  return String(email || 'ST').slice(0, 2).toUpperCase();
}

function getCourseCardTone(courseId, index) {
  if (courseId === 'cos201') return styles.toneLavender;
  if (courseId === 'ift211') return styles.tonePeach;
  if (courseId === 'mcm201') return styles.toneSky;
  return [styles.toneLavender, styles.tonePeach, styles.toneSky][index % 3];
}

function renderCourseIcon(courseId) {
  if (courseId === 'cos201') return <Cpu size={24} />;
  if (courseId === 'ift211') return <Binary size={24} />;
  if (courseId === 'mcm201') return <Radio size={24} />;
  if (courseId === 'cyb101') return <ShieldCheck size={24} />;
  if (courseId === 'ent211') return <Briefcase size={24} />;
  return <BookOpen size={24} />;
}

function computeNextStep(progress) {
  for (const course of COURSE_LIST) {
    const cs = progress?.[course.id] || {};
    const unitLabel = course.id === 'ift211' || course.id === 'ent211' ? 'Chapter' : 'Module';
    const nextMod = course.modules.find(
      (m) => (cs.moduleBest?.[m.id] || 0) < course.masteryThreshold
    );
    if (nextMod) {
      return {
        course,
        stepTag: `${course.code} · ${unitLabel} ${nextMod.number} of ${course.modules.length}`,
        title: `Read "${nextMod.shortTitle || nextMod.title}" & score ${course.masteryThreshold}%+`,
        ctaLabel: `Open ${unitLabel} ${nextMod.number}`,
        href: `/course/${course.id}/notes?mod=${nextMod.id}`,
        drillHref: `/course/${course.id}/drill?mod=${nextMod.id}&set=a`,
        routeLabel: 'Study Notes',
      };
    }

    const bestMock = cs.mockHistory?.length ? Math.max(...cs.mockHistory.map((h) => h.pct)) : 0;
    if (bestMock < course.masteryThreshold) {
      return {
        course,
        stepTag: `${course.code} · Final Step`,
        title: `Take the ${course.mockCount}-question ${course.code} Timed Mock`,
        ctaLabel: `Start Mock`,
        href: `/course/${course.id}/mock`,
        drillHref: `/course/${course.id}/mock`,
        routeLabel: 'Timed CBT Mock',
      };
    }
  }

  return {
    course: COURSE_LIST[0],
    stepTag: `All ${COURSE_LIST.length} Courses Mastered`,
    title: 'Review weak spots or check your standing on the Coursemate Leaderboard',
    ctaLabel: 'View Leaderboard',
    href: '/leaderboard',
    drillHref: '/leaderboard',
    routeLabel: 'Leaderboard',
  };
}

export default function HomeClient() {
  const {
    progress,
    user,
    authLoading,
    openWelcomeGuide,
    pinnedCourses,
    togglePinCourse,
    isCoursePinned,
  } = useCbt();
  const [copiedKey, setCopiedKey] = useState(null);
  const [campusStats, setCampusStats] = useState(null);
  const [dateLabel, setDateLabel] = useState('Unilorin Exam Prep');

  useEffect(() => {
    try {
      const formatted = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Lagos',
        day: 'numeric',
        month: 'short',
        weekday: 'long',
      }).format(new Date());
      setDateLabel(formatted);
    } catch {
      // keep default
    }

    let active = true;
    fetch('/api/stats')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data) setCampusStats(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const studentsStatLabel = campusStats?.studentsCount
    ? `${campusStats.studentsCount}+ Unilorin students`
    : '420+ Unilorin students';
  const questionsStatLabel = `${campusStats?.totalQuestions || 640}+ CBT & Written Qs`;

  const copyCourseLink = async (key, path) => {
    if (typeof window === 'undefined') return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2400);
    } catch {
      setCopiedKey(null);
    }
  };

  const scrollToAuth = () => {
    const el = document.getElementById('get-started-card');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const input = el.querySelector('input');
      if (input) setTimeout(() => input.focus(), 350);
    }
  };

  // Logged-In Student Prototype Workspace
  if (!authLoading && user) {
    const firstName = (user.fullName || user.email || 'Scholar').split(' ')[0];
    const nextStep = computeNextStep(progress);
    const activeCourses =
      pinnedCourses.length > 0
        ? COURSE_LIST.filter((c) => pinnedCourses.includes(c.id))
        : COURSE_LIST;

    const focusCourse = nextStep.course || COURSE_LIST[0];
    const focusProgress = progress[focusCourse.id] || {};
    const totalWeakCount = COURSE_LIST.reduce((sum, c) => {
      const cs = progress[c.id] || {};
      return sum + new Set([...(cs.missedIds || []), ...(cs.flaggedIds || [])]).size;
    }, 0);

    return (
      <div className={styles.dashPage}>
        <div className={styles.dashInner}>
          {/* 1. Prototype Greeting Header */}
          <header className={styles.greetBar}>
            <div className={styles.greetLeft}>
              <div className={styles.greetAvatar}>
                {getInitials(user.fullName, user.email)}
              </div>
              <div>
                <h1 className={styles.greetTitle}>Hi there, {firstName}</h1>
                <div className={styles.greetDate}>{dateLabel}</div>
              </div>
            </div>

            <div className={styles.greetActions}>
              <Link href="/courses" data-route-label="Course Directory" className="btn-secondary btn-sm">
                <span>All Courses ({COURSE_LIST.length})</span>
              </Link>
              <button
                type="button"
                aria-label="Open Platform Guide"
                onClick={openWelcomeGuide}
                className={styles.bellCircleBtn}
              >
                <Bell size={17} />
              </button>
            </div>
          </header>

          {/* 2. Continue Learning Pastel Cards (Prototype Screen 1) */}
          <section aria-label="Continue learning">
            <div className={styles.protoSectionHead}>
              <h2 className={styles.protoSectionTitle}>
                {pinnedCourses.length > 0 ? 'Continue learning (Pinned)' : 'Continue learning'}
              </h2>
              <Link href="/courses" className={styles.protoTextLink}>
                Check all &rarr;
              </Link>
            </div>

            <div className={styles.pastelCardsGrid}>
              {activeCourses.map((course, idx) => {
                const cs = progress[course.id] || {};
                const readiness = computeReadiness(course, cs);
                const passedMods = course.modules.filter(
                  (m) => (cs.moduleBest?.[m.id] || 0) >= course.masteryThreshold
                ).length;
                const remaining = Math.max(0, course.modules.length - passedMods);
                const nextMod =
                  course.modules.find(
                    (m) => (cs.moduleBest?.[m.id] || 0) < course.masteryThreshold
                  ) || course.modules[0];
                const unitLabel = course.id === 'ift211' || course.id === 'ent211' ? 'Chapter' : 'Module';
                const pinned = isCoursePinned(course.id);

                return (
                  <div key={course.id} className={`${styles.pastelCourseCard} ${getCourseCardTone(course.id, idx)}`}>
                    <div className={styles.pastelCardTop}>
                      <div style={{ minWidth: 0 }}>
                        <h3 className={styles.pastelCourseTitle}>Explore {course.code}</h3>
                        <div className={styles.pastelCourseSub}>
                          {unitLabel} {nextMod?.number || 1} · {course.title}
                        </div>
                      </div>
                      <Link
                        href={`/${course.id}`}
                        data-route-label={course.code}
                        aria-label={`Open ${course.code}`}
                        className={styles.circleArrowBtn}
                      >
                        <ArrowUpRight size={18} />
                      </Link>
                    </div>

                    <div className={styles.pastelMidRow}>
                      <div style={{ minWidth: 0 }}>
                        <div className={styles.pastelMetaLine}>
                          {course.modules.length} {unitLabel}s · {remaining} left · {readiness}% ready
                        </div>
                        <Link
                          href={`/${course.id}`}
                          data-route-label={course.code}
                          className={styles.backToLearning}
                        >
                          Back to Learning
                        </Link>
                      </div>
                      <div className={styles.pastelEmblemBox}>
                        {renderCourseIcon(course.id)}
                      </div>
                    </div>

                    <div className={styles.pastelBarTrack}>
                      <div
                        className={styles.pastelBarFill}
                        style={{ width: `${Math.max(8, readiness)}%` }}
                      />
                    </div>

                    <div className={styles.pastelFooterRow}>
                      <button
                        type="button"
                        onClick={() => togglePinCourse(course.id)}
                        className={styles.pastelChipBtn}
                      >
                        {pinned ? 'Pinned ✓' : 'Pin'}
                      </button>
                      <button
                        type="button"
                        onClick={() => copyCourseLink(course.id, `/${course.id}`)}
                        className={styles.pastelChipBtn}
                      >
                        {copiedKey === course.id ? 'Copied ✓' : 'Copy Link'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 3. Daily Practice & Live Campus (Prototype Screen 3) */}
          <section className={styles.splitGrid} aria-label="Daily Practice and Campus Pulse">
            <div>
              <div className={styles.protoSectionHead}>
                <h2 className={styles.protoSectionTitle}>Daily Practice</h2>
                <Link href={`/${focusCourse.id}`} className={styles.protoTextLink}>
                  Open {focusCourse.code} &rarr;
                </Link>
              </div>

              <div className={styles.taskStack}>
                <Link href={nextStep.href} data-route-label={nextStep.routeLabel} className={styles.taskCard}>
                  <div className={styles.taskLeft}>
                    <span className={styles.taskIconWell}>
                      <BookOpen size={18} />
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div className={styles.taskTitle}>{nextStep.stepTag}</div>
                      <div className={styles.taskSub}>{nextStep.title}</div>
                    </div>
                  </div>
                  <ArrowRight size={17} style={{ color: 'var(--muted)', flexShrink: 0 }} />
                </Link>

                <Link
                  href={`/course/${focusCourse.id}/mock`}
                  data-route-label="Timed CBT Mock"
                  className={styles.taskCard}
                >
                  <div className={styles.taskLeft}>
                    <span className={styles.taskIconWell}>
                      <Timer size={18} />
                    </span>
                    <div>
                      <div className={styles.taskTitle}>{focusCourse.code} Timed CBT Mock</div>
                      <div className={styles.taskSub}>
                        {focusCourse.mockCount} Questions · {focusCourse.mockMinutes || 25} mins hall simulation
                      </div>
                    </div>
                  </div>
                  <ArrowRight size={17} style={{ color: 'var(--muted)', flexShrink: 0 }} />
                </Link>

                <Link
                  href="/course/cos201/theory"
                  data-route-label="Written Exam"
                  className={styles.taskCard}
                >
                  <div className={styles.taskLeft}>
                    <span className={styles.taskIconWell}>
                      <FileText size={18} />
                    </span>
                    <div>
                      <div className={styles.taskTitle}>Written / Theory Prep (COS 201)</div>
                      <div className={styles.taskSub}>
                        Model essay answers, Java syntax &amp; marking guides
                      </div>
                    </div>
                  </div>
                  <ArrowRight size={17} style={{ color: 'var(--muted)', flexShrink: 0 }} />
                </Link>

                <Link
                  href={`/course/${focusCourse.id}/drill?mode=weak`}
                  data-route-label="Weak-Spot Drill"
                  className={styles.taskCard}
                >
                  <div className={styles.taskLeft}>
                    <span className={styles.taskIconWell}>
                      <Award size={18} />
                    </span>
                    <div>
                      <div className={styles.taskTitle}>Fix Weak Spots ({totalWeakCount} Qs)</div>
                      <div className={styles.taskSub}>
                        Re-drill missed &amp; flagged questions until mastered
                      </div>
                    </div>
                  </div>
                  <ArrowRight size={17} style={{ color: 'var(--muted)', flexShrink: 0 }} />
                </Link>
              </div>
            </div>

            <div>
              <div className={styles.liveCampusCard}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <strong style={{ fontSize: '1.1rem' }}>Live Campus Prep</strong>
                  <span className={styles.liveDarkPill}>Live &bull;</span>
                </div>
                <div style={{ fontSize: 13.5, opacity: 0.85, lineHeight: 1.45 }}>
                  {studentsStatLabel} · {questionsStatLabel} across COS 201, IFT 211 &amp; MCM 201.
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 600 }}>
                    Best {focusCourse.code} Mock:{' '}
                    {focusProgress.mockHistory?.length
                      ? `${Math.max(...focusProgress.mockHistory.map((h) => h.pct))}%`
                      : 'Not taken yet'}
                  </span>
                  <Link href="/leaderboard" className={styles.pastelChipBtn} style={{ textDecoration: 'none' }}>
                    Leaderboard &rarr;
                  </Link>
                </div>
              </div>

              <div className={styles.protoSectionHead} style={{ marginBottom: 10 }}>
                <h3 className={styles.protoSectionTitle} style={{ fontSize: '1rem' }}>
                  Quick Exam Hall
                </h3>
                <Link href="/courses" className={styles.protoTextLink}>
                  Browse all
                </Link>
              </div>

              <div className={styles.quickTwoGrid}>
                <div className={`${styles.quickMiniCard} ${styles.toneSky}`}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, opacity: 0.72 }}>{focusCourse.code}</div>
                  <strong style={{ fontSize: 14.5 }}>Timed CBT Mock</strong>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, opacity: 0.8 }}>
                    <Clock size={12} />
                    <span>{focusCourse.mockMinutes || 25} mins</span>
                  </div>
                  <Link href={`/course/${focusCourse.id}/mock`} className={styles.purplePillBtn}>
                    Start Mock
                  </Link>
                </div>

                <div className={`${styles.quickMiniCard} ${styles.tonePeach}`}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, opacity: 0.72 }}>Materials</div>
                  <strong style={{ fontSize: 14.5 }}>Original PDFs</strong>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, opacity: 0.8 }}>
                    <Calendar size={12} />
                    <span>Drive &amp; Reader</span>
                  </div>
                  <Link href={`/course/${focusCourse.id}/materials`} className={styles.purplePillBtn}>
                    Read PDFs
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* 4. Study Group & Class Rep Contributions */}
          <section aria-label="Study group and uploads">
            <div className={styles.protoSectionHead}>
              <h2 className={styles.protoSectionTitle}>Study group</h2>
              <Link href="/submit" className={styles.protoTextLink}>
                Upload course &rarr;
              </Link>
            </div>

            <div className={styles.studyGroupGrid}>
              <div className={`${styles.groupCard} ${styles.toneLavender}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                  <img
                    src="/whatsapp-group-logo.jpg"
                    alt="UIL PREP WhatsApp Community"
                    className={styles.communityLogo}
                  />
                  <div style={{ minWidth: 0 }}>
                    <strong style={{ display: 'block', fontSize: 14 }}>{WHATSAPP_GROUP_NAME}</strong>
                    <span style={{ fontSize: 12.5, opacity: 0.8 }}>
                      Join coursemates for course alerts, past questions &amp; quick exam help.
                    </span>
                  </div>
                </div>
                <a
                  href={getWhatsAppGroupUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.circleArrowBtn}
                  aria-label="Join WhatsApp group"
                >
                  <Users size={16} />
                </a>
              </div>

              <div className={`${styles.groupCard} ${styles.toneSky}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                  <span className={styles.pastelEmblemBox} style={{ width: 42, height: 42, borderRadius: 14 }}>
                    <Sparkles size={18} />
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <strong style={{ display: 'block', fontSize: 14 }}>Class Rep? Add Your Course</strong>
                    <span style={{ fontSize: 12.5, opacity: 0.8 }}>
                      Send missing handouts, PDFs, or Google Drive links for CBT or Written prep.
                    </span>
                  </div>
                </div>
                <Link href="/submit" className={styles.circleArrowBtn} aria-label="Upload course materials">
                  <Upload size={16} />
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    );
  }

  // Logged-Out Student Landing View (Fast Sign Up / Sign In Hero)
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.landingGrid}>
          <div>
            <span className="sr-meta" style={{ display: 'block', marginBottom: '14px' }}>
              University of Ilorin • Written, German &amp; CBT Exam Prep
            </span>
            <h1 className={styles.headline}>
              <span className="line-mask">
                <span className="line-reveal" style={{ animationDelay: '30ms' }}>
                  {'ACE YOUR'}
                </span>
              </span>
              <span className="line-mask">
                <span className="line-reveal" style={{ animationDelay: '120ms' }}>
                  {'UNILORIN EXAMS'}
                </span>
              </span>
            </h1>

            <p className={styles.landingSub}>
              Everything you need to read, understand, and practice for both CBT and written tests —{' '}
              <span className="sr-serif">detailed lecture guides</span>, objective drills, German
              short-answer recall, and written essay marking schemes.
            </p>

            <div className={styles.mobileFirstAuth}>
              <div className={styles.authCard}>
                <div className={styles.authBadge}>Step 1 Required Before Studying</div>
                <AuthForm
                  defaultTab="signup"
                  heading="Start Studying Now"
                  subheading="Create a free account or sign in to unlock all notes, CBT drills, and timed mocks."
                />
              </div>
            </div>

            <div className={styles.campusStrip} aria-label="Campus Study Pulse">
              <span>{studentsStatLabel}</span>
              <span aria-hidden="true">&bull;</span>
              <span>{questionsStatLabel}</span>
              <span aria-hidden="true">&bull;</span>
              <Link href="/submit" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>
                Class rep? Upload notes &rarr;
              </Link>
            </div>

            <div className={styles.communityStrip}>
              <div className={styles.communityLeft}>
                <img
                  src="/whatsapp-group-logo.jpg"
                  alt="UIL PREP Support WhatsApp Group"
                  className={styles.communityLogo}
                />
                <div>
                  <strong className={styles.communityTitle}>{WHATSAPP_GROUP_NAME}</strong>
                  <span className={styles.communitySub}>
                    Join our Unilorin student support group for updates &amp; new courses.
                  </span>
                </div>
              </div>
              <div className={styles.communityActions}>
                <a
                  href={getWhatsAppGroupUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.communityJoinBtn}
                >
                  <span>Join WhatsApp Group &rarr;</span>
                </a>
                <button
                  type="button"
                  onClick={openWelcomeGuide}
                  className="btn-secondary btn-sm"
                >
                  <span>Site Guide</span>
                </button>
              </div>
            </div>

            <div className={styles.howItWorks}>
              <div className="sr-meta" style={{ marginBottom: '12px' }}>
                How It Works — 4 Simple Steps
              </div>
              <div className={styles.stepsGrid}>
                <div className={styles.stepBox}>
                  <span className={styles.stepNum}>STEP 01</span>
                  <strong>Create Free Account</strong>
                  <p>Sign up with your name &amp; email to unlock all courses and save progress.</p>
                </div>
                <div className={styles.stepBox}>
                  <span className={styles.stepNum}>STEP 02</span>
                  <strong>Read Short Notes</strong>
                  <p>Study simplified summaries, handwritten class traps, and circuit diagrams.</p>
                </div>
                <div className={styles.stepBox}>
                  <span className={styles.stepNum}>STEP 03</span>
                  <strong>Drill Each Module</strong>
                  <p>Practice 20 shuffled CBT questions per topic with instant explanations (85%+).</p>
                </div>
                <div className={styles.stepBox}>
                  <span className={styles.stepNum}>STEP 04</span>
                  <strong>Take Timed Mock</strong>
                  <p>Sit 45 questions in 25 minutes and rank on the coursemate leaderboard.</p>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '18px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <Link href="/courses" data-route-label="Course Directory" className="btn-primary btn-sm">
                <span>Browse Categorized Courses ({COURSE_LIST.length}) &rarr;</span>
              </Link>
              <Link href="/submit" data-route-label="Upload Course" className="btn-secondary btn-sm">
                <span>Upload Department Course</span>
              </Link>
            </div>
          </div>

          <div className={styles.desktopAuthCol}>
            <FadeInSection delay={120} y={18}>
              <div id="get-started-card" className={styles.authCard}>
                <div className={styles.authBadge}>Step 1 Required Before Studying</div>
                <AuthForm
                  defaultTab="signup"
                  heading="Start Studying Now"
                  subheading="Create a free account or sign in to unlock all notes, CBT drills, and timed mocks."
                />
              </div>
            </FadeInSection>
          </div>
        </div>
      </section>

      {/* Course Preview Section */}
      <section className={styles.coursesSection} aria-label="Courses Included">
        <div className={styles.sectionHead}>
          <span className="sr-meta">
            Featured Categorized Courses (
            {COURSE_LIST.reduce(
              (sum, c) =>
                sum +
                (c.questions?.length || 0) +
                (c.questionSets?.b?.questions?.length || 0) +
                (c.questionSets?.c?.questions?.length || 0),
              0
            )}{' '}
            Verified Qs + Written Theory)
          </span>
          <Link href="/courses" data-route-label="Course Directory" className={styles.dirLink}>
            Explore All Categories &rarr;
          </Link>
        </div>

        <div className={styles.courseGrid}>
          {COURSE_LIST.map((course) => (
            <div
              key={course.id}
              className={styles.courseCard}
              style={{ '--card-accent': course.accent }}
            >
              <div className={styles.cardTopRow}>
                <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--muted)' }}>
                  {course.department} &bull; {course.level} &bull; {formatExamFormatLabel(course.examFormat)}
                </span>
              </div>

              <h2 className={styles.cardTitle}>
                {course.code} — {course.title}
              </h2>
              <p className={styles.cardLecturers}>{course.lecturers}</p>
              <p className={styles.cardSummary}>{course.summary}</p>

              <div className={styles.cardActions}>
                <button type="button" onClick={scrollToAuth} className="btn-primary btn-sm">
                  Sign Up to Unlock {course.code} &uarr;
                </button>
                <button
                  type="button"
                  onClick={() => copyCourseLink(course.id, `/${course.id}`)}
                  className="btn-secondary btn-sm"
                >
                  <span>{copiedKey === course.id ? 'Copied' : `Copy ${course.code} Link`}</span>
                </button>
                {course.driveUrl && (
                  <a
                    href={course.driveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.driveInlineLink}
                  >
                    Original Material (Drive) ↗
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
