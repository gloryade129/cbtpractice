'use client';

import { useState } from 'react';
import { Share2, Check } from 'lucide-react';
import { useCbt } from '@/context/CbtProvider';
import AuthForm from './AuthForm';
import styles from './AuthGate.module.css';

export default function AuthGate({ course, courseName, children }) {
  const { user, authLoading } = useCbt();
  const [copied, setCopied] = useState(false);

  if (authLoading) {
    return (
      <div className={styles.loadingWrap}>
        <div className={styles.loadingBox}>
          <span className="sr-meta">Checking your study account...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    if (course) {
      const unitLabel = course.id === 'ift211' ? 'Chapter' : 'Module';

      const copyCourseLink = async () => {
        if (typeof window === 'undefined') return;
        try {
          await navigator.clipboard.writeText(`${window.location.origin}/${course.id}`);
          setCopied(true);
          setTimeout(() => setCopied(false), 2400);
        } catch {
          setCopied(false);
        }
      };

      return (
        <div className={styles.courseLandingPage}>
          <div className={styles.landingGrid}>
            <div>
              <span className="sr-meta" style={{ display: 'block', marginBottom: '12px' }}>
                University of Ilorin • {course.code} {course.examFormat === 'written' ? 'Written & Objective Exam Prep' : 'CBT & Written Exam Prep'}
              </span>
              <h1 className={styles.heroHeadline}>ACE YOUR {course.code} EXAM</h1>
              <p className={styles.courseSubTitle}>
                {course.title} &mdash; <span className="sr-serif">{course.lecturers}</span>
              </p>
              <p className={styles.courseSummary}>{course.summary}</p>

              <div className={styles.mobileFirstAuth}>
                <div className={styles.authCard}>
                  <div className={styles.authBadge}>Step 1 Required Before Studying</div>
                  <AuthForm
                    defaultTab="signup"
                    heading={`Start ${course.code} Prep`}
                    subheading={`Create a free account or sign in to unlock ${course.code} notes, drills, and timed mocks.`}
                  />
                </div>
              </div>

              <div className={styles.howItWorks}>
                <div className="sr-meta" style={{ marginBottom: '12px' }}>
                  Step-by-Step Study Process
                </div>
                <div className={styles.stepsGrid}>
                  <div className={styles.stepBox}>
                    <span className={styles.stepNum}>STEP 01</span>
                    <strong>Create Free Account</strong>
                    <p>Sign up with your name &amp; email to unlock {course.code} and save scores.</p>
                  </div>
                  <div className={styles.stepBox}>
                    <span className={styles.stepNum}>STEP 02</span>
                    <strong>Read {course.modules.length} Short {unitLabel}s</strong>
                    <p>Review clear summaries, class highlights, and exam-focused tables.</p>
                  </div>
                  <div className={styles.stepBox}>
                    <span className={styles.stepNum}>STEP 03</span>
                    <strong>Drill {course.questions.length} CBT Qs</strong>
                    <p>Practice each {unitLabel.toLowerCase()} with instant answers until 85%+.</p>
                  </div>
                  <div className={styles.stepBox}>
                    <span className={styles.stepNum}>STEP 04</span>
                    <strong>Pass {course.mockCount}-Q Timed Mock</strong>
                    <p>Simulate the 25-minute CBT hall &amp; rank on the {course.code} leaderboard.</p>
                  </div>
                </div>
              </div>

              <div className={styles.landingLinks}>
                <button type="button" onClick={copyCourseLink} className="btn-secondary btn-sm">
                  {copied ? <Check size={14} /> : <Share2 size={14} />}
                  <span>{copied ? `${course.code} Link Copied` : `Copy ${course.code} Link`}</span>
                </button>
                {course.driveLinks?.length ? (
                  course.driveLinks.map((d) => (
                    <a
                      key={d.url}
                      href={d.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary btn-sm"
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
                      className="btn-secondary btn-sm"
                    >
                      Original {course.code} Material (Drive) ↗
                    </a>
                  )
                )}
              </div>
            </div>

            <div className={styles.desktopAuthCol}>
              <div className={styles.authCard}>
                <div className={styles.authBadge}>Step 1 Required Before Studying</div>
                <AuthForm
                  defaultTab="signup"
                  heading={`Start ${course.code} Prep`}
                  subheading={`Create a free account or sign in to unlock ${course.code} notes, drills, and timed mocks.`}
                />
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className={styles.gatePage}>
        <div className={styles.gateCard}>
          <div className={styles.topRow}>
            <span className={styles.stepPill}>Step 1 Required — Student Account</span>
          </div>
          <h1 className={styles.title}>Sign up or sign in to start studying</h1>
          <p className={styles.desc}>
            {courseName
              ? `Create a free account or sign in to unlock ${courseName}.`
              : 'Create a free account or sign in to unlock study notes, CBT drills, and timed mocks.'}
          </p>
          <div className={styles.formBox}>
            <AuthForm defaultTab="signup" />
          </div>
        </div>
      </div>
    );
  }

  return children;
}
