'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Lenis from '@studio-freight/lenis';
import styles from './MotionEngine.module.css';

function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function buildOrganicWavePath(cx, cy, radius, phase, amp) {
  const segments = 64;
  if (radius <= 0.5) {
    return `M ${cx} ${cy} L ${cx + 0.1} ${cy} Z`;
  }
  const pts = [];
  for (let i = 0; i < segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const r =
      radius +
      amp * Math.sin(5 * theta + phase) +
      0.5 * amp * Math.sin(9 * theta - 1.4 * phase);
    const rr = Math.max(0, r);
    const x = (cx + rr * Math.cos(theta)).toFixed(1);
    const y = (cy + rr * Math.sin(theta)).toFixed(1);
    pts.push(`${i === 0 ? 'M' : 'L'} ${x} ${y}`);
  }
  pts.push('Z');
  return pts.join(' ');
}

function getMaxRadius(cx, cy, w, h) {
  const d1 = Math.hypot(cx, cy);
  const d2 = Math.hypot(w - cx, cy);
  const d3 = Math.hypot(cx, h - cy);
  const d4 = Math.hypot(w - cx, h - cy);
  return Math.max(d1, d2, d3, d4) + 0.06 * Math.min(w, h);
}

function resolveRouteLabel(urlObj, anchorEl) {
  const customLabel = anchorEl?.getAttribute('data-route-label');
  if (customLabel) return customLabel;
  const cleanPath = urlObj.pathname.replace(/\/+$/, '') || '/';
  if (cleanPath === '/') return 'Index';
  if (cleanPath === '/submit') return 'Upload Course';
  if (cleanPath === '/admin') return 'Creator Desk';
  if (cleanPath === '/leaderboard') return 'Leaderboard';
  if (cleanPath === '/mcm201' || cleanPath === '/course/mcm201') return 'UIL-MCM 201';
  if (cleanPath === '/ift211' || cleanPath === '/course/ift211') return 'UIL-IFT 211';
  if (cleanPath === '/cos201' || cleanPath === '/course/cos201') return 'COS 201';
  if (cleanPath === '/cyb101' || cleanPath === '/course/cyb101') return 'CYB 101';
  if (cleanPath === '/ent211' || cleanPath === '/course/ent211') return 'ENT 211';
  if (cleanPath.endsWith('/materials')) return 'Course PDFs';
  if (cleanPath.endsWith('/theory')) return 'Written Theory';
  if (cleanPath.endsWith('/notes')) return 'Study Notes';
  if (cleanPath.endsWith('/drill')) {
    return urlObj.search.includes('mode=weak') ? 'Weak-Spot Drill' : 'Module Drill';
  }
  if (cleanPath.endsWith('/mock')) return 'Timed CBT Mock';
  return 'Prep';
}

export function PageTransitionCurtain() {
  const router = useRouter();
  const pathname = usePathname();
  const pathRef = useRef(null);
  const svgRef = useRef(null);
  const labelRef = useRef(null);
  const animStateRef = useRef({
    phase: 'idle',
    cx: 0,
    cy: 0,
    rafId: 0,
    fallbackTimer: 0,
  });

  const [active, setActive] = useState(false);
  const [labelText, setLabelText] = useState('');

  // Lenis Smooth Scroll (desktop fine-pointer only; mobile uses native inertia)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    const lenis = new Lenis({
      duration: 1.1,
      lerp: 0.1,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    });

    window.__lenis = lenis;
    document.documentElement.classList.add('lenis', 'lenis-smooth');

    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      document.documentElement.classList.remove('lenis', 'lenis-smooth', 'lenis-stopped');
      lenis.destroy();
      if (window.__lenis === lenis) delete window.__lenis;
    };
  }, []);

  // Scroll to top + trigger Curtain Exit when pathname updates
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (window.__lenis) {
      window.__lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }

    const st = animStateRef.current;
    if (st.phase !== 'entering' && st.phase !== 'holding') return;

    clearTimeout(st.fallbackTimer);
    cancelAnimationFrame(st.rafId);

    const doubleRaf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const cx = st.cx || w / 2;
        const cy = st.cy || h / 2;
        const amp = 0.04 * Math.min(w, h);
        const rMax = getMaxRadius(cx, cy, w, h);
        const outerRect = `M -40 -40 L ${w + 40} -40 L ${w + 40} ${h + 40} L -40 ${h + 40} Z `;

        st.phase = 'exiting';
        if (pathRef.current) {
          pathRef.current.setAttribute('fill-rule', 'evenodd');
        }
        if (svgRef.current) {
          svgRef.current.setAttribute('viewBox', `0 0 ${w} ${h}`);
        }

        const startTime = performance.now();
        const duration = 560;

        const stepExit = (now) => {
          const raw = Math.min(1, (now - startTime) / duration);

          if (labelRef.current) {
            const labelP = Math.min(1, raw / 0.45);
            labelRef.current.style.opacity = String(1 - labelP);
            labelRef.current.style.transform = `translate3d(0, ${(-18 * labelP).toFixed(1)}px, 0)`;
          }

          if (pathRef.current) {
            const holeP = Math.max(0, (raw - 0.08) / 0.92);
            const easedHole = easeInOutQuad(holeP);
            const hole = buildOrganicWavePath(cx, cy, rMax * easedHole, 6 + 9 * easedHole, amp);
            pathRef.current.setAttribute('d', outerRect + hole);
          }

          if (raw < 1 && st.phase === 'exiting') {
            st.rafId = requestAnimationFrame(stepExit);
          } else {
            st.phase = 'idle';
            setActive(false);
            if (pathRef.current) {
              pathRef.current.setAttribute('d', '');
            }
          }
        };

        st.rafId = requestAnimationFrame(stepExit);
      });
    });

    return () => cancelAnimationFrame(doubleRaf);
  }, [pathname]);

  // Capture-phase click interceptor matching gloryadeniran.cv
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const runEnterCurtain = (targetHref, cx, cy, nextLabel) => {
      const st = animStateRef.current;
      cancelAnimationFrame(st.rafId);
      clearTimeout(st.fallbackTimer);

      const w = window.innerWidth;
      const h = window.innerHeight;
      const amp = 0.04 * Math.min(w, h);
      const rMax = getMaxRadius(cx, cy, w, h);

      st.phase = 'entering';
      st.cx = cx;
      st.cy = cy;
      setLabelText(nextLabel);
      setActive(true);

      requestAnimationFrame(() => {
        if (svgRef.current) {
          svgRef.current.setAttribute('viewBox', `0 0 ${w} ${h}`);
        }
        if (pathRef.current) {
          pathRef.current.setAttribute('fill-rule', 'nonzero');
        }
        if (labelRef.current) {
          labelRef.current.style.opacity = '0';
          labelRef.current.style.transform = 'translate3d(0, 18px, 0)';
        }

        const startTime = performance.now();
        const duration = 480;
        let navigated = false;

        const stepEnter = (now) => {
          const raw = Math.min(1, (now - startTime) / duration);
          const p = easeInOutQuad(raw);

          if (pathRef.current) {
            const wave = buildOrganicWavePath(
              cx,
              cy,
              rMax * p,
              9 * p,
              amp * (1 - 0.4 * p)
            );
            pathRef.current.setAttribute('d', wave);
          }

          if (labelRef.current) {
            const labelP = Math.max(0, Math.min(1, (raw - 0.28) / 0.72));
            const labelEased = easeInOutQuad(labelP);
            labelRef.current.style.opacity = String(labelEased);
            labelRef.current.style.transform = `translate3d(0, ${(18 * (1 - labelEased)).toFixed(1)}px, 0)`;
          }

          if (raw < 1 && st.phase === 'entering') {
            st.rafId = requestAnimationFrame(stepEnter);
          } else if (!navigated) {
            navigated = true;
            st.phase = 'holding';
            router.push(targetHref);
            st.fallbackTimer = window.setTimeout(() => {
              if (animStateRef.current.phase !== 'idle') {
                animStateRef.current.phase = 'idle';
                setActive(false);
              }
            }, 1300);
          }
        };

        st.rafId = requestAnimationFrame(stepEnter);
      });
    };

    const onClickCapture = (e) => {
      if (e.defaultPrevented) return;
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = e.target instanceof Element ? e.target.closest('a[href]') : null;
      if (!anchor) return;
      if (anchor.hasAttribute('download') || anchor.getAttribute('target') === '_blank') return;

      const rawHref = anchor.getAttribute('href');
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
        return;
      }

      let urlObj;
      try {
        urlObj = new URL(rawHref, window.location.origin);
      } catch {
        return;
      }

      if (urlObj.origin !== window.location.origin) return;
      if (urlObj.pathname.startsWith('/auth') || urlObj.pathname.startsWith('/api')) return;
      if (urlObj.pathname === window.location.pathname && urlObj.search === window.location.search) {
        return;
      }

      if (animStateRef.current.phase !== 'idle') {
        e.preventDefault();
        return;
      }

      e.preventDefault();
      const cx = e.clientX > 0 ? e.clientX : window.innerWidth / 2;
      const cy = e.clientY > 0 ? e.clientY : window.innerHeight / 2;
      const destLabel = resolveRouteLabel(urlObj, anchor);
      runEnterCurtain(`${urlObj.pathname}${urlObj.search}${urlObj.hash}`, cx, cy, destLabel);
    };

    document.addEventListener('click', onClickCapture, true);
    return () => {
      document.removeEventListener('click', onClickCapture, true);
      cancelAnimationFrame(animStateRef.current.rafId);
      clearTimeout(animStateRef.current.fallbackTimer);
    };
  }, [router]);

  return (
    <div
      className={`${styles.curtain} ${active ? styles.curtainActive : ''}`}
      aria-hidden="true"
    >
      <svg ref={svgRef} className={styles.sheet} preserveAspectRatio="none">
        <path ref={pathRef} className={styles.fill} fillRule="nonzero" d="" />
      </svg>
      <div ref={labelRef} className={styles.label}>
        <span>{labelText}</span>
        <span className={styles.dot} />
      </div>
    </div>
  );
}

export function RouteContentWrapper({ children }) {
  const pathname = usePathname();
  return (
    <main key={pathname} id="main-content" className="sr-page-enter" style={{ minHeight: '76vh' }}>
      {children}
    </main>
  );
}
