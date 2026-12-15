'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Moon, Sun, HelpCircle } from 'lucide-react';
import { useCbt } from '@/context/CbtProvider';
import styles from './StudioHeader.module.css';

function detectScopedCourse(pathname) {
  if (!pathname) return null;
  if (pathname.startsWith('/mcm201') || pathname.startsWith('/course/mcm201')) return 'mcm201';
  if (pathname.startsWith('/ift211') || pathname.startsWith('/course/ift211')) return 'ift211';
  if (pathname.startsWith('/cos201') || pathname.startsWith('/course/cos201')) return 'cos201';
  return null;
}

export default function StudioHeader() {
  const pathname = usePathname();
  const { user, setAuthModalOpen, openWelcomeGuide } = useCbt();
  const navRef = useRef(null);
  const linkRefs = useRef({});
  const [scrolled, setScrolled] = useState(false);
  const [compact, setCompact] = useState(false);
  const [drawerPath, setDrawerPath] = useState(null);
  const [clockText, setClockText] = useState('--:--:--');
  const [dotPos, setDotPos] = useState({ left: 0, visible: false });
  const [isDark, setIsDark] = useState(false);

  const scopedCourseId = detectScopedCourse(pathname);

  const navItems = useMemo(() => {
    if (scopedCourseId === 'mcm201') {
      return [
        { key: 'hub', num: '01', href: '/mcm201', label: 'Course Hub' },
        { key: 'notes', num: '02', href: '/course/mcm201/notes', label: 'Study Notes' },
        { key: 'materials', num: '03', href: '/course/mcm201/materials', label: 'Materials (PDF)' },
        { key: 'mock', num: '04', href: '/course/mcm201/mock', label: 'Timed Mock' },
        { key: 'leaderboard', num: '05', href: '/leaderboard?course=mcm201', label: 'Leaderboard' },
      ];
    }
    if (scopedCourseId === 'ift211') {
      return [
        { key: 'hub', num: '01', href: '/ift211', label: 'Course Hub' },
        { key: 'notes', num: '02', href: '/course/ift211/notes', label: 'Study Notes' },
        { key: 'materials', num: '03', href: '/course/ift211/materials', label: 'Materials (PDF)' },
        { key: 'mock', num: '04', href: '/course/ift211/mock', label: 'Timed Mock' },
        { key: 'leaderboard', num: '05', href: '/leaderboard?course=ift211', label: 'Leaderboard' },
      ];
    }
    if (scopedCourseId === 'cos201') {
      return [
        { key: 'hub', num: '01', href: '/cos201', label: 'Course Hub' },
        { key: 'notes', num: '02', href: '/course/cos201/notes', label: 'Study Notes' },
        { key: 'materials', num: '03', href: '/course/cos201/materials', label: 'Materials (PDF)' },
        { key: 'mock', num: '04', href: '/course/cos201/mock', label: 'Timed Mock' },
        { key: 'leaderboard', num: '05', href: '/leaderboard?course=cos201', label: 'Leaderboard' },
      ];
    }
    return [
      { key: 'index', num: '01', href: '/', label: 'Home' },
      { key: 'mcm201', num: '02', href: '/mcm201', label: 'MCM 201' },
      { key: 'ift211', num: '03', href: '/ift211', label: 'IFT 211' },
      { key: 'cos201', num: '04', href: '/cos201', label: 'COS 201' },
      { key: 'submit', num: '05', href: '/submit', label: 'Upload Course' },
      { key: 'leaderboard', num: '06', href: '/leaderboard', label: 'Leaderboard' },
    ];
  }, [scopedCourseId]);

  const isItemActive = useCallback(
    (item) => {
      if (scopedCourseId) {
        if (item.key === 'hub') {
          return (
            pathname === `/${scopedCourseId}` ||
            pathname === `/course/${scopedCourseId}`
          );
        }
        return Boolean(pathname?.startsWith(item.href.split('?')[0]));
      }
      if (item.key === 'index') return pathname === '/';
      if (item.key === 'mcm201') {
        return Boolean(pathname?.startsWith('/mcm201') || pathname?.startsWith('/course/mcm201'));
      }
      if (item.key === 'ift211') {
        return Boolean(pathname?.startsWith('/ift211') || pathname?.startsWith('/course/ift211'));
      }
      if (item.key === 'cos201') {
        return Boolean(pathname?.startsWith('/cos201') || pathname?.startsWith('/course/cos201'));
      }
      return Boolean(pathname?.startsWith(item.href));
    },
    [pathname, scopedCourseId]
  );

  const mobileOpen = drawerPath === pathname;
  const setMobileOpen = (open) => setDrawerPath(open ? pathname : null);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 16);
      if (y > 80 && y > lastY + 4 && !mobileOpen) {
        setCompact(true);
      } else if (y < lastY - 4 || y <= 80) {
        setCompact(false);
      }
      lastY = y;
    };

    const onPointerTop = (e) => {
      if (e.clientY < 72) setCompact(false);
    };

    const raf = requestAnimationFrame(onScroll);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', onPointerTop, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onPointerTop);
    };
  }, [mobileOpen]);

  useEffect(() => {
    const updateDot = () => {
      const activeItem = navItems.find((item) => isItemActive(item));
      if (!activeItem) {
        setDotPos((prev) => ({ ...prev, visible: false }));
        return;
      }
      const el = linkRefs.current[activeItem.key];
      if (!el) return;
      setDotPos({
        left: el.offsetLeft + el.offsetWidth / 2,
        visible: true,
      });
    };

    const raf = requestAnimationFrame(updateDot);
    window.addEventListener('resize', updateDot);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', updateDot);
    };
  }, [pathname, isItemActive, navItems]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (mobileOpen) {
      window.__lenis?.stop();
    } else {
      window.__lenis?.start();
    }
  }, [mobileOpen]);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Lagos',
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const updateClock = () => setClockText(fmt.format(new Date()));
    const raf = requestAnimationFrame(updateClock);
    const id = setInterval(updateClock, 1000);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(id);
    };
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    setIsDark(document.documentElement.getAttribute('data-theme') === 'dark');
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    if (typeof document !== 'undefined') {
      if (next) {
        document.documentElement.setAttribute('data-theme', 'dark');
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
    }
    try {
      localStorage.setItem('uil_cbt_theme', next ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setDrawerPath(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const brandHref = scopedCourseId ? `/${scopedCourseId}` : '/';
  const brandMark =
    scopedCourseId === 'mcm201'
      ? 'MCM 201'
      : scopedCourseId === 'ift211'
      ? 'IFT 211'
      : scopedCourseId === 'cos201'
      ? 'COS 201'
      : 'UIL';
  const brandMask =
    scopedCourseId === 'mcm201'
      ? 'GROUP COMMUNICATION'
      : scopedCourseId === 'ift211'
      ? 'DIGITAL LOGIC DESIGN'
      : scopedCourseId === 'cos201'
      ? 'COMPUTER PROGRAMMING I'
      : 'UNILORIN CBT PREP';
  const displayName = user ? (user.fullName || user.email || 'Account').split(' ')[0] : 'Sign In';

  return (
    <>
      <header
        className={`${styles.header} ${scrolled ? styles.headerScrolled : ''} ${
          compact ? styles.headerCompact : ''
        }`}
      >
        <div className={styles.inner}>
          <Link href={brandHref} className={styles.brand} data-route-label={brandMark}>
            <span className={styles.brandMark}>{brandMark}</span>
            <span className={styles.brandMask}>{brandMask}</span>
          </Link>

          <div className={styles.rightCluster}>
            <nav ref={navRef} className={styles.nav} aria-label="Primary">
              {navItems.map((item) => {
                const active = isItemActive(item);
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    ref={(el) => {
                      linkRefs.current[item.key] = el;
                    }}
                    data-route-label={item.label}
                    className={`${styles.navLink} ${active ? styles.navLinkActive : ''}`}
                    aria-current={active ? 'page' : undefined}
                  >
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <span
                className={styles.navSlidingDot}
                style={{
                  left: `${dotPos.left}px`,
                  opacity: dotPos.visible ? 1 : 0,
                }}
                aria-hidden="true"
              />
            </nav>

            <div className={styles.clock} aria-label="Local time in Ilorin, Nigeria">
              <span className={styles.clockPlace}>ILORIN, NG</span>
              <span aria-hidden="true">/</span>
              <span className={styles.clockTime}>{clockText}</span>
            </div>

            <button
              type="button"
              onClick={openWelcomeGuide}
              aria-label="Open site guide and WhatsApp group"
              title="Site Guide & Group"
              className={styles.themeBtn}
            >
              <HelpCircle size={15} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light paper mode' : 'Switch to night study mode'}
              title={isDark ? 'Light paper mode' : 'Night study mode'}
              className={styles.themeBtn}
            >
              {isDark ? <Sun size={15} aria-hidden="true" /> : <Moon size={15} aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className={styles.authPill}
            >
              <span className={`${styles.authDot} ${user ? styles.authDotOn : ''}`} />
              <span>{displayName}</span>
            </button>
          </div>

          <div className={styles.mobileActions}>
            <button
              type="button"
              onClick={openWelcomeGuide}
              aria-label="Open site guide and WhatsApp group"
              title="Site Guide & Group"
              className={styles.themeBtn}
            >
              <HelpCircle size={15} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light paper mode' : 'Switch to night study mode'}
              title={isDark ? 'Light paper mode' : 'Night study mode'}
              className={styles.themeBtn}
            >
              {isDark ? <Sun size={15} aria-hidden="true" /> : <Moon size={15} aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-overlay"
              className={styles.menuTrigger}
            >
              <span>{mobileOpen ? 'Close' : 'Menu'}</span>
              <span className={`${styles.burger} ${mobileOpen ? styles.burgerOpen : ''}`} aria-hidden="true">
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-nav-overlay"
        className={`${styles.overlay} ${mobileOpen ? styles.overlayOpen : ''}`}
        aria-hidden={!mobileOpen}
      >
        <div className={styles.overlayHead}>
          <Link href={brandHref} onClick={() => setMobileOpen(false)} className={styles.brand}>
            <span className={styles.brandMark}>{brandMark}</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className={styles.overlayClose}
          >
            <span>Close</span>
            <span className={`${styles.burger} ${styles.burgerOpen}`} aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>

        <nav className={styles.overlayNav} aria-label="Mobile Navigation">
          {navItems.map((item, idx) => (
            <Link
              key={item.key}
              href={item.href}
              data-route-label={item.label}
              onClick={() => setMobileOpen(false)}
              className={styles.overlayItem}
              style={{ transitionDelay: mobileOpen ? `${70 + idx * 55}ms` : '0ms' }}
            >
              <span className={styles.overlayLabel}>{item.label}</span>
              <span className={styles.overlayNum}>{item.num}</span>
            </Link>
          ))}
        </nav>

        <div className={styles.overlayFooter}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setAuthModalOpen(true);
              }}
              className={styles.overlayAuthBtn}
            >
              {user ? `Signed in: ${displayName}` : 'Sign In / Create Account'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openWelcomeGuide();
              }}
              className={styles.overlayAuthBtn}
            >
              Site Guide &amp; Group
            </button>
          </div>
          <span className={styles.overlayLocation}>
            {scopedCourseId === 'mcm201'
              ? 'UNILORIN • UIL-MCM 201 GROUP COMMUNICATION'
              : scopedCourseId === 'ift211'
              ? 'UNILORIN • UIL-IFT 211 DIGITAL LOGIC DESIGN'
              : scopedCourseId === 'cos201'
              ? 'UNILORIN • COS 201 COMPUTER PROGRAMMING I'
              : 'UNILORIN • CBT EXAM PREP'}
          </span>
        </div>
      </div>
    </>
  );
}
