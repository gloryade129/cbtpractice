'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { getCourse } from '@/data/courses';
import FadeInSection from './FadeInSection';
import styles from './StudioFooter.module.css';

function detectScopedCourse(pathname) {
  if (!pathname) return null;
  if (pathname.startsWith('/mcm201') || pathname.startsWith('/course/mcm201')) return 'mcm201';
  if (pathname.startsWith('/ift211') || pathname.startsWith('/course/ift211')) return 'ift211';
  return null;
}

export default function StudioFooter() {
  const pathname = usePathname();
  const arrowWrapRef = useRef(null);
  const [copiedKey, setCopiedKey] = useState(null);

  const scopedCourseId = detectScopedCourse(pathname);
  const scopedCourse = scopedCourseId ? getCourse(scopedCourseId) : null;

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
                  {scopedCourse.code} CBT
                </>
              ) : (
                <>
                  Step-by-step prep for
                  <br />
                  tomorrow&apos;s CBT exams
                </>
              )}
            </h2>
            <p className={styles.ctaSub}>
              Create your account, read the notes, score 85%+ in each module drill, and pass the
              45-question timed mock.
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
              <span className={styles.cellLabel}>Source Material</span>
              <a
                href={scopedCourse.driveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.cellValue}
              >
                Original Material (Drive) ↗
              </a>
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
              <span className={styles.cellLabel}>Course 01</span>
              <Link href="/mcm201" data-route-label="UIL-MCM 201" className={styles.cellValue}>
                UIL-MCM 201: Group Comm
              </Link>
              <a
                href="https://drive.google.com/drive/folders/1Acgft4nGRCSsdft-DjHkRIwBFmxfG2DI?usp=drive_link"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.cellValue}
                style={{ fontSize: '11.5px', opacity: 0.72 }}
              >
                Source Materials (Drive) ↗
              </a>
            </div>
            <div className={styles.contactCell}>
              <span className={styles.cellLabel}>Course 02</span>
              <Link href="/ift211" data-route-label="UIL-IFT 211" className={styles.cellValue}>
                UIL-IFT 211: Digital Logic
              </Link>
              <a
                href="https://drive.google.com/file/d/1mGraU2Xy_Gb0YKQdot7aD6Wa5AIIhAaa/view?usp=drive_link"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.cellValue}
                style={{ fontSize: '11.5px', opacity: 0.72 }}
              >
                Source Material PDF (Drive) ↗
              </a>
            </div>
            <div className={styles.contactCell}>
              <span className={styles.cellLabel}>Share MCM 201</span>
              <button
                type="button"
                onClick={() => copyUrl('mcm201', '/mcm201')}
                className={styles.copyBtn}
              >
                {copiedKey === 'mcm201' ? 'Copied ✓' : 'Copy MCM 201 Link'}
              </button>
            </div>
            <div className={`${styles.contactCell} ${styles.contactCellLast}`}>
              <span className={styles.cellLabel}>Share IFT 211</span>
              <button
                type="button"
                onClick={() => copyUrl('ift211', '/ift211')}
                className={styles.copyBtn}
              >
                {copiedKey === 'ift211' ? 'Copied ✓' : 'Copy IFT 211 Link'}
              </button>
            </div>
          </div>
        )}

        <div className={styles.bottomBar}>
          <span>
            {scopedCourse
              ? `Unilorin CBT Prep • ${scopedCourse.code}`
              : 'Unilorin CBT Prep Portal • UIL-MCM 201 & UIL-IFT 211'}
          </span>
          <span>Good luck in your exams</span>
        </div>
      </div>
    </footer>
  );
}
