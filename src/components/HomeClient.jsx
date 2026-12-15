'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Share2, Check, Lock, ArrowRight, ExternalLink, HelpCircle } from 'lucide-react';
import { COURSE_LIST } from '@/data/courses';
import { useCbt } from '@/context/CbtProvider';
import { computeReadiness } from '@/lib/cbtUtils';
import { WHATSAPP_GROUP_NAME, getWhatsAppGroupUrl } from '@/lib/contactConfig';
import AuthForm from '@/components/studio/AuthForm';
import FadeInSection from '@/components/studio/FadeInSection';
import styles from './HomeClient.module.css';

function computeNextStep(progress) {
  for (const course of COURSE_LIST) {
    const cs = progress?.[course.id] || {};
    const unitLabel = course.id === 'ift211' ? 'Chapter' : 'Module';
    const nextMod = course.modules.find((m) => (cs.moduleBest?.[m.id] || 0) < course.masteryThreshold);
    if (nextMod) {
      return {
        stepTag: `${course.code} • ${unitLabel} ${nextMod.number} of ${course.modules.length}`,
        title: `Read "${nextMod.shortTitle || nextMod.title}" & score ${course.masteryThreshold}%+ on the drill`,
        ctaLabel: `Open ${unitLabel} ${nextMod.number} Notes →`,
        href: `/course/${course.id}/notes?mod=${nextMod.id}`,
        routeLabel: 'Study Notes',
      };
    }

    const bestMock = cs.mockHistory?.length ? Math.max(...cs.mockHistory.map((h) => h.pct)) : 0;
    if (bestMock < course.masteryThreshold) {
      return {
        stepTag: `${course.code} • Final Step`,
        title: `All ${course.modules.length} ${unitLabel.toLowerCase()}s mastered! Take the 45-question ${course.code} Timed Mock.`,
        ctaLabel: `Start ${course.code.replace('UIL-', '')} Timed Mock →`,
        href: `/course/${course.id}/mock`,
        routeLabel: 'Timed CBT Mock',
      };
    }
  }

  return {
    stepTag: `All ${COURSE_LIST.length} Courses Mastered (85%+)`,
    title: 'You cleared all mastery gates! Review weak spots or check the Coursemate Leaderboard.',
    ctaLabel: 'View Coursemate Leaderboard →',
    href: '/leaderboard',
    routeLabel: 'Leaderboard',
  };
}

export default function HomeClient() {
  const { progress, user, authLoading, openWelcomeGuide } = useCbt();
  const [copiedKey, setCopiedKey] = useState(null);
  const [campusStats, setCampusStats] = useState(null);

  useEffect(() => {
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
    ? `${campusStats.studentsCount}+ Unilorin Students`
    : '360+ Unilorin Students';
  const questionsStatLabel = `${campusStats?.totalQuestions || 560} Verified CBT Qs`;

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

  // Logged-in Guided Dashboard View
  if (!authLoading && user) {
    const firstName = (user.fullName || user.email || 'Scholar').split(' ')[0];
    const nextStep = computeNextStep(progress);

    return (
      <div className={styles.page}>
        <section className={styles.hero}>
          <div className={styles.signedTopRow}>
            <div>
              <span className="sr-meta">Welcome back, {firstName} • Guided Exam Prep</span>
              <h1 className={styles.signedHeadline}>Your CBT Study Roadmap</h1>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => copyCourseLink('mcm201', '/mcm201')}
                className="btn-secondary"
              >
                {copiedKey === 'mcm201' ? <Check size={14} /> : <Share2 size={14} />}
                <span>{copiedKey === 'mcm201' ? 'MCM 201 Link Copied' : 'Copy MCM 201 Link'}</span>
              </button>
              <button
                type="button"
                onClick={() => copyCourseLink('ift211', '/ift211')}
                className="btn-secondary"
              >
                {copiedKey === 'ift211' ? <Check size={14} /> : <Share2 size={14} />}
                <span>{copiedKey === 'ift211' ? 'IFT 211 Link Copied' : 'Copy IFT 211 Link'}</span>
              </button>
              <button
                type="button"
                onClick={() => copyCourseLink('cos201', '/cos201')}
                className="btn-secondary"
              >
                {copiedKey === 'cos201' ? <Check size={14} /> : <Share2 size={14} />}
                <span>{copiedKey === 'cos201' ? 'COS 201 Link Copied' : 'Copy COS 201 Link'}</span>
              </button>
              <Link href="/leaderboard" data-route-label="Leaderboard" className="btn-secondary">
                Leaderboard
              </Link>
            </div>
          </div>

          <div className={styles.nextStepBanner}>
            <div>
              <span className={styles.nextStepTag}>Recommended Next Step • {nextStep.stepTag}</span>
              <h2 className={styles.nextStepTitle}>{nextStep.title}</h2>
            </div>
            <Link href={nextStep.href} data-route-label={nextStep.routeLabel} className="btn-primary">
              <span>{nextStep.ctaLabel}</span>
            </Link>
          </div>

          <div className={styles.campusStrip} aria-label="Campus Study Pulse">
            <span className={styles.campusDot} aria-hidden="true" />
            <span>{studentsStatLabel}</span>
            <span aria-hidden="true">•</span>
            <span>{questionsStatLabel} + Written Theory</span>
            <span aria-hidden="true">•</span>
            <Link href="/submit" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>
              Class Rep? Upload Notes/PDFs &rarr;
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
                  Join coursemates for course drops, past questions &amp; quick exam updates.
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
                <span>Join WhatsApp Group</span>
                <ExternalLink size={12} />
              </a>
              <button
                type="button"
                onClick={openWelcomeGuide}
                className="btn-secondary btn-sm"
              >
                <HelpCircle size={13} />
                <span>Site Guide</span>
              </button>
            </div>
          </div>
        </section>

        <section className={styles.coursesSection}>
          <div className={styles.sectionHead}>
            <span className="sr-meta">Your {COURSE_LIST.length} Exam Courses</span>
            <span className="sr-meta">Goal: 85%+ Per Module &amp; Timed Mock</span>
          </div>

          <div className={styles.courseGrid}>
            {COURSE_LIST.map((course, idx) => {
              const cs = progress[course.id] || {};
              const readiness = computeReadiness(course, cs);
              const passedMods = course.modules.filter(
                (m) => (cs.moduleBest?.[m.id] || 0) >= course.masteryThreshold
              ).length;
              const bestMock = cs.mockHistory?.length
                ? Math.max(...cs.mockHistory.map((h) => h.pct))
                : null;

              return (
                <div
                  key={course.id}
                  className={styles.courseCard}
                  style={{ '--card-accent': course.accent }}
                >
                  <div className={styles.cardTopRow}>
                    <span className="sr-mono" style={{ fontSize: '11px', color: '#858585' }}>
                      COURSE 0{idx + 1} • {idx === 0 ? 'START HERE' : 'NEXT COURSE'}
                    </span>
                    <span className="sr-mono" style={{ fontSize: '12px', fontWeight: 700 }}>
                      {readiness}% READY
                    </span>
                  </div>

                  <h2 className={styles.cardTitle}>
                    {course.code} — {course.title}
                  </h2>
                  <p className={styles.cardLecturers}>{course.lecturers}</p>
                  <p className={styles.cardSummary}>{course.summary}</p>

                  <div className={styles.progressTrack}>
                    <div className={styles.progressFill} style={{ width: `${readiness}%` }} />
                  </div>

                  <div className={styles.cardStats}>
                    <span>
                      Modules Mastered:{' '}
                      <strong>
                        {passedMods}/{course.modules.length}
                      </strong>
                    </span>
                    <span>
                      Best Timed Mock: <strong>{bestMock !== null ? `${bestMock}%` : 'Not taken'}</strong>
                    </span>
                  </div>

                  <div className={styles.cardActions}>
                    <Link
                      href={`/${course.id}`}
                      data-route-label={course.code}
                      className="btn-primary"
                    >
                      <span>Open Step-by-Step Guide</span>
                      <ArrowRight size={14} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => copyCourseLink(course.id, `/${course.id}`)}
                      className="btn-secondary"
                    >
                      {copiedKey === course.id ? <Check size={14} /> : <Share2 size={14} />}
                      <span>
                        {copiedKey === course.id
                          ? 'Link Copied'
                          : `Copy ${course.code} Link`}
                      </span>
                    </button>
                    {course.driveLinks?.length ? (
                      course.driveLinks.map((d) => (
                        <a
                          key={d.url}
                          href={d.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.driveInlineLink}
                        >
                          {d.label} ↗
                        </a>
                      ))
                    ) : (
                      course.driveUrl && (
                        <a
                          href={course.driveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.driveInlineLink}
                        >
                          Original Material (Drive) ↗
                        </a>
                      )
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // Logged-Out Student Landing View (Clear Purpose + Step 1 Sign Up Right in the Hero)
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.landingGrid}>
          <div>
            <span className="sr-meta" style={{ display: 'block', marginBottom: '14px' }}>
              University of Ilorin • CBT Exam Study &amp; Practice Platform
            </span>
            <h1 className={styles.headline}>
              <span className="line-mask">
                <span className="line-reveal" style={{ animationDelay: '30ms' }}>
                  {'ACE YOUR MCM\u00A0201,'}
                </span>
              </span>
              <span className="line-mask">
                <span className="line-reveal" style={{ animationDelay: '120ms' }}>
                  {'IFT\u00A0211 & COS\u00A0201 CBTS'}
                </span>
              </span>
            </h1>

            <p className={styles.landingSub}>
              Everything you need to read, understand, and practice for your CBT exams —{' '}
              <span className="sr-serif">simplified lecture notes</span>, module-by-module CBT
              drills with instant explanations, and 45-question timed mocks.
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
              <span className={styles.campusDot} aria-hidden="true" />
              <span>{studentsStatLabel}</span>
              <span aria-hidden="true">•</span>
              <span>{questionsStatLabel} + Written Theory</span>
              <span aria-hidden="true">•</span>
              <Link href="/submit" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>
                Class Rep? Upload CBT &amp; Written Courses &rarr;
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
                  <span>Join WhatsApp Group</span>
                  <ExternalLink size={12} />
                </a>
                <button
                  type="button"
                  onClick={openWelcomeGuide}
                  className="btn-secondary btn-sm"
                >
                  <HelpCircle size={13} />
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
              <button
                type="button"
                onClick={() => copyCourseLink('mcm201', '/mcm201')}
                className="btn-secondary btn-sm"
              >
                {copiedKey === 'mcm201' ? <Check size={14} /> : <Share2 size={14} />}
                <span>{copiedKey === 'mcm201' ? 'MCM 201 Link Copied' : 'Copy MCM 201 Link'}</span>
              </button>
              <button
                type="button"
                onClick={() => copyCourseLink('ift211', '/ift211')}
                className="btn-secondary btn-sm"
              >
                {copiedKey === 'ift211' ? <Check size={14} /> : <Share2 size={14} />}
                <span>{copiedKey === 'ift211' ? 'IFT 211 Link Copied' : 'Copy IFT 211 Link'}</span>
              </button>
              <button
                type="button"
                onClick={() => copyCourseLink('cos201', '/cos201')}
                className="btn-secondary btn-sm"
              >
                {copiedKey === 'cos201' ? <Check size={14} /> : <Share2 size={14} />}
                <span>{copiedKey === 'cos201' ? 'COS 201 Link Copied' : 'Copy COS 201 Link'}</span>
              </button>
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
            What&apos;s Inside After Sign-Up (
            {COURSE_LIST.reduce(
              (sum, c) =>
                sum + (c.questions?.length || 0) + (c.questionSets?.b?.questions?.length || 0),
              0
            )}{' '}
            Verified Questions)
          </span>
          <span className="sr-meta">Sign up above to unlock</span>
        </div>

        <div className={styles.courseGrid}>
          {COURSE_LIST.map((course, idx) => (
            <div
              key={course.id}
              className={styles.courseCard}
              style={{ '--card-accent': course.accent }}
            >
              <div className={styles.cardTopRow}>
                <span className="sr-mono" style={{ fontSize: '11px', color: '#858585' }}>
                  COURSE 0{idx + 1} • {course.subcategory}
                </span>
                <span className={styles.lockTag}>
                  <Lock size={11} />
                  <span>Account Required</span>
                </span>
              </div>

              <h2 className={styles.cardTitle}>
                {course.code} — {course.title}
              </h2>
              <p className={styles.cardLecturers}>{course.lecturers}</p>
              <p className={styles.cardSummary}>{course.summary}</p>

              <div className={styles.cardActions}>
                <button type="button" onClick={scrollToAuth} className="btn-primary btn-sm">
                  Sign Up to Unlock {course.code} ↑
                </button>
                <button
                  type="button"
                  onClick={() => copyCourseLink(course.id, `/${course.id}`)}
                  className="btn-secondary btn-sm"
                >
                  {copiedKey === course.id ? <Check size={13} /> : <Share2 size={13} />}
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
