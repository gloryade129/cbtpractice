'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  X,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  FileText,
  Sparkles,
  Upload,
  CheckCircle2,
  ExternalLink,
  Users,
  Send,
} from 'lucide-react';
import { useCbt } from '@/context/CbtProvider';
import { WHATSAPP_GROUP_NAME, getWhatsAppGroupUrl } from '@/lib/contactConfig';
import styles from './WelcomeGuideModal.module.css';

const STEPS = [
  { id: 0, num: '01', label: 'Mission' },
  { id: 1, num: '02', label: 'Features' },
  { id: 2, num: '03', label: 'Community' },
];

export default function WelcomeGuideModal() {
  const pathname = usePathname() || '/';
  const {
    welcomeGuideOpen,
    closeWelcomeGuide,
    user,
    setAuthModalOpen,
    openVerificationModal,
  } = useCbt();
  const [step, setStep] = useState(0);
  const [courseRequest, setCourseRequest] = useState('');
  const [reqBusy, setReqBusy] = useState(false);
  const [reqDone, setReqDone] = useState(false);
  const [reqErr, setReqErr] = useState('');

  // Reset step cleanly whenever opened & lock background scroll on mobile
  useEffect(() => {
    if (!welcomeGuideOpen || typeof window === 'undefined') return undefined;
    setStep(0);
    setReqDone(false);
    setReqErr('');

    const savedY = window.scrollY;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${savedY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';
    window.__lenis?.stop();

    const onKey = (e) => {
      if (e.key === 'Escape') closeWelcomeGuide();
    };
    window.addEventListener('keydown', onKey);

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
      window.removeEventListener('keydown', onKey);
    };
  }, [welcomeGuideOpen, closeWelcomeGuide]);

  if (!welcomeGuideOpen || pathname.startsWith('/admin')) return null;

  const groupUrl = getWhatsAppGroupUrl();

  const handleCourseRequest = async (e) => {
    e.preventDefault();
    const cleaned = courseRequest.trim();
    if (cleaned.length < 2) {
      setReqErr('Enter a course code like GST 211 or CSC 201.');
      return;
    }

    setReqBusy(true);
    setReqErr('');
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating: 5,
          category: 'Course Request (Welcome Guide)',
          message: `Welcome Guide course request: ${cleaned}`,
          name: user?.fullName || '',
          email: user?.email || '',
          courseId: null,
          activityType: 'Welcome Guide',
          pageUrl: typeof window !== 'undefined' ? window.location.pathname : '/',
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setReqErr(d.error || 'Could not send request right now.');
        setReqBusy(false);
        return;
      }
      setReqBusy(false);
      setReqDone(true);
      setCourseRequest('');
    } catch {
      setReqErr('Network error — please try again.');
      setReqBusy(false);
    }
  };

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcomeGuideTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeWelcomeGuide();
      }}
    >
      <div className={styles.modal} data-lenis-prevent onWheel={(e) => e.stopPropagation()}>
        <div className={styles.head}>
          <div>
            <span className={styles.kicker}>UNILORIN EXAM PREP GUIDE</span>
            <h2 id="welcomeGuideTitle" className={styles.title}>
              {step === 0 && 'Built for Stress-Free Unilorin Prep'}
              {step === 1 && 'Everything Inside This Platform'}
              {step === 2 && 'Join the Student Support Group'}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeWelcomeGuide}
            className={styles.closeBtn}
            aria-label="Close site guide"
          >
            <X size={17} />
          </button>
        </div>

        {/* 3-Step Tab Navigation */}
        <div className={styles.stepTabs} role="tablist" aria-label="Welcome guide steps">
          {STEPS.map((item) => {
            const active = step === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStep(item.id)}
                className={`${styles.stepTab} ${active ? styles.stepTabActive : ''}`}
              >
                <span className={styles.stepNum}>{item.num}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Step Body */}
        <div className={styles.body} data-lenis-prevent>
          {step === 0 && (
            <div className={styles.stepPanel}>
              <p className={styles.leadCopy}>
                We built <strong>Unilorin Exam Prep</strong>{' '}
                so students don&apos;t have to hunt across scattered WhatsApp PDFs, heavy Google
                Drive folders, or guesswork right before tests and exams.
              </p>

              <div className={styles.trustPill}>
                <span className={styles.trustDot} aria-hidden="true" />
                <span>376+ Unilorin Students • 560+ Verified CBT Qs • Written Theory Studio</span>
              </div>

              <div className={styles.missionPoints}>
                <div className={styles.missionCard}>
                  <strong>100% Free &amp; Airtel-Friendly</strong>
                  <p>
                    Hosted on fast mirror servers so handouts, notes, and drills open smoothly on
                    any campus network without subscription paywalls.
                  </p>
                </div>
                <div className={styles.missionCard}>
                  <strong>Covers Both CBT &amp; Written Exams</strong>
                  <p>
                    Not just multiple-choice tests — study original PDFs, handwritten class notes,
                    circuit diagrams, and structured Written/Essay marking points in one place.
                  </p>
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className={styles.stepPanel}>
              <p className={styles.leadCopy}>
                Whether you&apos;re revising 20 minutes before a test or doing deep topic prep,
                here&apos;s what you can do inside every course:
              </p>

              <div className={styles.featureGrid}>
                <div className={styles.featureCard}>
                  <FileText size={16} className={styles.featureIcon} />
                  <strong>Google Drive–Style Reader</strong>
                  <p>
                    Open original course PDFs &amp; handwritten handouts inline with continuous
                    scroll, page jump, zoom, and fullscreen lightbox.
                  </p>
                </div>

                <div className={styles.featureCard}>
                  <Sparkles size={16} className={styles.featureIcon} />
                  <strong>Notes &amp; Shuffled Drills</strong>
                  <p>
                    Read simplified topic summaries, practice Set A &amp; Set B (straight from
                    notes), and drill Weak Spots until you hit 85%+.
                  </p>
                </div>

                <div className={styles.featureCard}>
                  <BookOpen size={16} className={styles.featureIcon} />
                  <strong>Timed Mocks &amp; Written Theory</strong>
                  <p>
                    Take 45-Q timed CBT mocks with shareable Score Cards, plus essay scratchpads
                    with Model Answers &amp; Self-Check Marking Points.
                  </p>
                </div>

                <div className={styles.featureCard}>
                  <Upload size={16} className={styles.featureIcon} />
                  <strong>Class Rep Material Uploads</strong>
                  <p>
                    Rep or student with new past questions or handouts? Send PDFs, photos, slides,
                    or Drive links anytime at{' '}
                    <Link href="/submit" onClick={closeWelcomeGuide} className={styles.inlineLink}>
                      /submit
                    </Link>
                    .
                  </p>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className={styles.stepPanel}>
              <div className={styles.groupHeroCard}>
                <img
                  src="/whatsapp-group-logo.jpg"
                  alt="UIL PREP Support WhatsApp Group Logo"
                  className={styles.groupLogo}
                />
                <div className={styles.groupHeroCopy}>
                  <span className={styles.groupBadge}>
                    <Users size={11} />
                    <span>OFFICIAL WHATSAPP COMMUNITY</span>
                  </span>
                  <h3 className={styles.groupTitle}>{WHATSAPP_GROUP_NAME}</h3>
                  <p className={styles.groupDesc}>
                    Get instant alerts whenever new courses, Set B questions, handwritten handouts,
                    or Written Theory guides drop — plus fast help from Glory and coursemates.
                  </p>
                </div>
              </div>

              <ul className={styles.perksList}>
                <li>
                  <CheckCircle2 size={14} className={styles.perkIcon} />
                  <span>Instant exam timetable &amp; new course release alerts</span>
                </li>
                <li>
                  <CheckCircle2 size={14} className={styles.perkIcon} />
                  <span>Request your department&apos;s CBT or Written courses faster</span>
                </li>
                <li>
                  <CheckCircle2 size={14} className={styles.perkIcon} />
                  <span>Share past questions, corrections &amp; quick study explanations</span>
                </li>
              </ul>

              <a
                href={groupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.joinGroupBtn}
              >
                <span>Join WhatsApp Support Group</span>
                <ExternalLink size={15} />
              </a>

              <form onSubmit={handleCourseRequest} className={styles.requestBox}>
                <label htmlFor="guide-course-request" className={styles.requestLabel}>
                  Optional: Want another course added next?
                </label>
                {!user ? (
                  <button
                    type="button"
                    onClick={() => {
                      closeWelcomeGuide();
                      setAuthModalOpen(true);
                    }}
                    className="btn-secondary btn-sm"
                    style={{ alignSelf: 'flex-start' }}
                  >
                    Sign In with Verified Account to Request a Course &rarr;
                  </button>
                ) : !user.emailVerified ? (
                  <button
                    type="button"
                    onClick={() => {
                      closeWelcomeGuide();
                      openVerificationModal();
                    }}
                    className="btn-secondary btn-sm"
                    style={{ alignSelf: 'flex-start' }}
                  >
                    Verify Email ({user.email}) to Request a Course &rarr;
                  </button>
                ) : (
                  <div className={styles.requestRow}>
                    <input
                      id="guide-course-request"
                      type="text"
                      value={courseRequest}
                      onChange={(e) => setCourseRequest(e.target.value)}
                      placeholder="e.g., GST 211 or CSC 201 (CBT / Written)"
                      className={styles.requestInput}
                    />
                    <button type="submit" disabled={reqBusy} className={styles.requestBtn}>
                      <Send size={13} />
                      <span>{reqBusy ? 'Sending...' : 'Send'}</span>
                    </button>
                  </div>
                )}
                {reqErr && <p className={styles.reqErr}>{reqErr}</p>}
                {reqDone && (
                  <p className={styles.reqOk}>
                    Request sent from {user?.email}! Join the WhatsApp group above for launch updates.
                  </p>
                )}
              </form>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className={styles.footer}>
          {step > 0 ? (
            <button type="button" onClick={() => setStep((s) => s - 1)} className="btn-secondary btn-sm">
              <ArrowLeft size={14} />
              <span>Back</span>
            </button>
          ) : (
            <button type="button" onClick={closeWelcomeGuide} className={styles.skipBtn}>
              Skip Guide
            </button>
          )}

          <div className={styles.dots} aria-hidden="true">
            {STEPS.map((item) => (
              <span
                key={item.id}
                className={`${styles.dot} ${step === item.id ? styles.dotActive : ''}`}
              />
            ))}
          </div>

          {step < STEPS.length - 1 ? (
            <button type="button" onClick={() => setStep((s) => s + 1)} className="btn-primary btn-sm">
              <span>Next</span>
              <ArrowRight size={14} />
            </button>
          ) : (
            <button type="button" onClick={closeWelcomeGuide} className="btn-primary btn-sm">
              <span>Start Studying</span>
              <ArrowRight size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
