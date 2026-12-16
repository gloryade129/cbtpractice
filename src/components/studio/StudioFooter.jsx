'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  COURSE_LIST,
  detectCourseFromPathname,
  getCatalogDepartments,
} from '@/data/courses';
import { useCbt } from '@/context/CbtProvider';
import {
  CONTACT_EMAIL,
  CONTACT_WHATSAPP_DISPLAY,
  buildTrackedWhatsAppUrl,
  getWhatsAppGroupUrl,
} from '@/lib/contactConfig';
import FadeInSection from './FadeInSection';
import styles from './StudioFooter.module.css';

export default function StudioFooter() {
  const pathname = usePathname();
  const { openFeedbackModal, openWelcomeGuide } = useCbt();
  const arrowWrapRef = useRef(null);
  const [copiedKey, setCopiedKey] = useState(null);

  const scopedCourse = detectCourseFromPathname(pathname);
  const departments = getCatalogDepartments();

  useEffect(() => {
    const el = arrowWrapRef.current;
    if (!el || typeof window === 'undefined') return;
    if (
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let active = false;
    let rafId = 0;

    const tick = () => {
      curX += (targetX - curX) * 0.16;
      curY += (targetY - curY) * 0.16;
      if (Math.abs(curX) < 0.05 && Math.abs(curY) < 0.05 && !active) {
        el.style.transform = '';
        rafId = 0;
        return;
      }
      el.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      const half = 0.5 * Math.max(rect.width, rect.height) || 1;
      const dx = Math.max(-1, Math.min(1, (e.clientX - (rect.left + rect.width / 2)) / half));
      const dy = Math.max(-1, Math.min(1, (e.clientY - (rect.top + rect.height / 2)) / half));
      targetX = dx * 20;
      targetY = dy * 20;
      active = true;
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onLeave = () => {
      active = false;
      targetX = 0;
      targetY = 0;
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const copyUrl = async (key, path) => {
    if (typeof window === 'undefined') return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2400);
    } catch {
      setCopiedKey(null);
    }
  };

  if (pathname?.startsWith('/admin')) return null;

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <Link
          href={scopedCourse ? `/course/${scopedCourse.id}/mock` : '/'}
          data-route-label={scopedCourse ? 'Timed CBT Mock' : 'Home'}
          className={styles.ctaLink}
        >
          <FadeInSection y={20} className={styles.ctaCopy}>
            <h2 className={styles.ctaHeading}>
              {scopedCourse ? (
                <>
                  Step-by-step prep for
                  <br />
                  {scopedCourse.code}
                </>
              ) : (
                <>
                  Step-by-step prep for
                  <br />
                  your next exam
                </>
              )}
            </h2>
            <p className={styles.ctaSub}>
              Create your account, study detailed lecture guides, practice objective, German, or
              written theory questions, and test yourself under exam conditions.
            </p>
          </FadeInSection>
          <span ref={arrowWrapRef} className={styles.ctaArrowWrap}>
            <svg
              className={styles.ctaArrow}
              viewBox="0 0 120 120"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M24 96L96 24M96 24H36M96 24V84" />
            </svg>
          </span>
        </Link>

        {scopedCourse ? (
          <div className={styles.contactsGrid}>
            <div className={styles.contactCell}>
              <span className={styles.cellLabel}>Course Hub</span>
              <Link
                href={`/${scopedCourse.id}`}
                data-route-label={scopedCourse.code}
                className={styles.cellValue}
              >
                {scopedCourse.code}: {scopedCourse.title}
              </Link>
            </div>
            <div className={styles.contactCell}>
              <span className={styles.cellLabel}>Course Materials</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <Link
                  href={`/course/${scopedCourse.id}/materials`}
                  data-route-label="Course Materials"
                  className={styles.cellValue}
                >
                  Open Built-in PDF Reader →
                </Link>
                {scopedCourse.driveLinks?.length ? (
                  scopedCourse.driveLinks.map((d) => (
                    <a
                      key={d.url}
                      href={d.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.cellValue}
                    >
                      {d.label} ↗
                    </a>
                  ))
                ) : (
                  <a
                    href={scopedCourse.driveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.cellValue}
                  >
                    Original Material (Drive) ↗
                  </a>
                )}
              </div>
            </div>
            <div className={styles.contactCell}>
              <span className={styles.cellLabel}>Coursemates</span>
              <Link
                href={`/leaderboard?course=${scopedCourse.id}`}
                data-route-label="Leaderboard"
                className={styles.cellValue}
              >
                {scopedCourse.code} Leaderboard
              </Link>
            </div>
            <div className={`${styles.contactCell} ${styles.contactCellLast}`}>
              <span className={styles.cellLabel}>Share Course Link</span>
              <button
                type="button"
                onClick={() => copyUrl(scopedCourse.id, `/${scopedCourse.id}`)}
                className={styles.copyBtn}
              >
                {copiedKey === scopedCourse.id
                  ? `${scopedCourse.code} Link Copied ✓`
                  : `Copy ${scopedCourse.code} Link`}
              </button>
            </div>
          </div>
        ) : (
          <div className={styles.contactsGrid}>
            <div className={styles.contactCell}>
              <span className={styles.cellLabel}>Course Directory</span>
              <Link href="/courses" data-route-label="Course Directory" className={styles.cellValue}>
                Browse All Courses ({COURSE_LIST.length}) &rarr;
              </Link>
              <Link
                href="/courses?format=written"
                data-route-label="Written Courses"
                className={styles.cellValue}
                style={{ fontSize: '12px', marginTop: '4px' }}
              >
                Written / Theory Prep &rarr;
              </Link>
              <button
                type="button"
                onClick={() => copyUrl('directory', '/courses')}
                className={styles.copyBtn}
                style={{ marginTop: '6px' }}
              >
                {copiedKey === 'directory' ? 'Directory Link Copied ✓' : 'Copy Course Directory Link'}
              </button>
            </div>

            <div className={styles.contactCell}>
              <span className={styles.cellLabel}>Active Departments</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {departments.map((d) => (
                  <Link
                    key={d.id}
                    href={`/courses?dept=${d.id}`}
                    data-route-label={d.name}
                    className={styles.cellValue}
                    style={{ fontSize: '13px' }}
                  >
                    {d.name} ({d.count}) &rarr;
                  </Link>
                ))}
              </div>
            </div>

            <div className={styles.contactCell}>
              <span className={styles.cellLabel}>Class Reps &amp; Uploads</span>
              <Link
                href="/submit"
                data-route-label="Upload Materials"
                className={styles.cellValue}
              >
                Upload CBT / Written Course &rarr;
              </Link>
              <span style={{ display: 'block', fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Supports PDFs, Photos, Word, Slides &amp; Drive
              </span>
              <button
                type="button"
                onClick={() => copyUrl('submit', '/submit')}
                className={styles.copyBtn}
                style={{ marginTop: '6px' }}
              >
                {copiedKey === 'submit' ? 'Upload Link Copied ✓' : 'Copy Class Rep Link'}
              </button>
            </div>

            <div className={`${styles.contactCell} ${styles.contactCellLast}`}>
              <span className={styles.cellLabel}>Community &amp; Ranks</span>
              <Link
                href="/leaderboard"
                data-route-label="Leaderboard"
                className={styles.cellValue}
              >
                Coursemate Leaderboards &rarr;
              </Link>
              <a
                href={getWhatsAppGroupUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.cellValue}
                style={{ fontSize: '12px', marginTop: '6px', color: '#128c7e' }}
              >
                UIL PREP WhatsApp Group ↗
              </a>
              <button
                type="button"
                onClick={openWelcomeGuide}
                className={styles.copyBtn}
                style={{ marginTop: '6px' }}
              >
                Open Site Guide
              </button>
            </div>
          </div>
        )}

        <div className={styles.bottomBar}>
          <span>
            {scopedCourse
              ? `Unilorin Exam Prep • ${scopedCourse.code}`
              : 'Unilorin Exam Prep Portal • Categorized CBT & Written Courses'}
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
            <a href={`mailto:${CONTACT_EMAIL}`} style={{ color: 'inherit', textDecoration: 'underline' }}>
              {CONTACT_EMAIL}
            </a>
            <a
              href={buildTrackedWhatsAppUrl({
                courseCode: scopedCourse?.code || '',
                message: 'Hi Glory, I am reaching out from Unilorin Exam Prep.',
              })}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'inherit', textDecoration: 'underline' }}
            >
              WhatsApp: {CONTACT_WHATSAPP_DISPLAY}
            </a>
            <a
              href={getWhatsAppGroupUrl()}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#128c7e', fontWeight: 700, textDecoration: 'underline' }}
            >
              Join WhatsApp Support Group ↗
            </a>
            <button
              type="button"
              onClick={openWelcomeGuide}
              style={{
                border: '1px solid var(--hair-strong)',
                background: 'transparent',
                color: 'inherit',
                padding: '4px 10px',
                fontSize: '11px',
                fontFamily: 'var(--font-mono)',
                cursor: 'pointer',
              }}
            >
              Site Guide
            </button>
            <button
              type="button"
              onClick={() =>
                openFeedbackModal({
                  courseId: scopedCourse?.id || null,
                  courseCode: scopedCourse?.code || 'Portal',
                  activityType: 'Footer Feedback',
                })
              }
              style={{
                border: '1px solid var(--hair-strong)',
                background: 'transparent',
                color: 'inherit',
                padding: '4px 10px',
                fontSize: '11px',
                fontFamily: 'var(--font-mono)',
                cursor: 'pointer',
              }}
            >
              Give Feedback
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
