'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import styles from './FilmGrainAndCursor.module.css';

const READING_SELECTOR =
  'h1, h2, h3, h4, p, li, dt, dd, blockquote, figcaption, img, label';

export default function FilmGrainAndCursor() {
  const pathname = usePathname();
  const cursorRef = useRef(null);
  const lensRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState('default');
  const [accent, setAccent] = useState('#171717');
  const [badgeText, setBadgeText] = useState('Open');
  const [pressed, setPressed] = useState(false);
  const [clicks, setClicks] = useState([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    let mouseX = -120;
    let mouseY = -120;
    let curX = -120;
    let curY = -120;
    let lensX = -120;
    let lensY = -120;
    let prevNow = performance.now();
    let rafId = 0;
    let hasMoved = false;

    const tick = (now) => {
      const dt = Math.min(64, Math.max(1, now - prevNow)) / 16.667;
      prevNow = now;
      const fastLerp = 1 - Math.pow(0.76, dt);
      const slowLerp = 1 - Math.pow(0.9, dt);

      curX += (mouseX - curX) * fastLerp;
      curY += (mouseY - curY) * fastLerp;
      lensX += (mouseX - lensX) * slowLerp;
      lensY += (mouseY - lensY) * slowLerp;

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
      }
      if (lensRef.current) {
        lensRef.current.style.transform = `translate3d(${lensX}px, ${lensY}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    const inspectTarget = (target) => {
      if (!target || !(target instanceof Element)) return;
      const proj = target.closest('[data-cursor="project"]');
      if (proj) {
        setMode('project');
        setAccent(proj.getAttribute('data-cursor-accent') || '#171717');
        setBadgeText(proj.getAttribute('data-cursor-label') || 'Open Course');
      } else if (target.closest('a, button, input, select, textarea, [role="button"], [role="tab"]')) {
        setMode('hover');
        setAccent('#171717');
      } else if (target.closest(READING_SELECTOR) && !target.closest('[data-cursor-plain]')) {
        setMode('text');
        setAccent('#171717');
      } else {
        setMode('default');
        setAccent('#171717');
      }
    };

    const onMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!hasMoved) {
        curX = mouseX;
        curY = mouseY;
        lensX = mouseX;
        lensY = mouseY;
        hasMoved = true;
        setVisible(true);
      }
      inspectTarget(e.target);
    };

    const onDown = (e) => {
      setPressed(true);
      const id = Date.now() + Math.random();
      setClicks((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => setPressed(false), 150);
      window.setTimeout(() => {
        setClicks((prev) => prev.filter((c) => c.id !== id));
      }, 480);
    };

    const onLeave = () => {
      setVisible(false);
      hasMoved = false;
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [pathname]);

  const lensGrown = visible && (mode === 'text' || mode === 'project' || mode === 'hover');
  const discClass = [
    styles.disc,
    mode === 'text' ? styles.discHidden : '',
    mode === 'hover' ? styles.discHover : '',
    mode === 'project' ? styles.discProject : '',
    pressed ? styles.discPressed : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <div className={styles.grain} aria-hidden="true" />
      <div
        ref={lensRef}
        className={`${styles.lens} ${lensGrown ? styles.lensGrown : ''}`}
        style={{ '--cursor-accent': accent }}
        aria-hidden="true"
      />
      <div
        ref={cursorRef}
        className={`${styles.cursor} ${visible ? styles.cursorVisible : ''}`}
        style={{ '--cursor-accent': accent }}
        aria-hidden="true"
      >
        <div className={discClass}>
          {mode === 'project' && (
            <>
              <svg
                className={styles.projectArrow}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M7 17L17 7M17 7H8M17 7V16" />
              </svg>
              <span className={styles.projectLabel}>{badgeText}</span>
            </>
          )}
        </div>
      </div>
      {clicks.map((c) => (
        <span
          key={c.id}
          className={styles.clickRing}
          style={{ left: `${c.x}px`, top: `${c.y}px` }}
          aria-hidden="true"
        />
      ))}
    </>
  );
}
