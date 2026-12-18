'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Moon, Sun } from 'lucide-react';
import { COURSE_LIST, detectCourseFromPathname } from '@/data/courses';
import { useCbt } from '@/context/CbtProvider';
import styles from './StudioHeader.module.css';

const GLOBAL_NAV_ITEMS = [
  { key: 'index', num: '01', href: '/', label: 'Home' },
  { key: 'courses', num: '02', href: '/courses', label: 'Courses' },
  { key: 'submit', num: '03', href: '/submit', label: 'Upload Course' },
  { key: 'leaderboard', num: '04', href: '/leaderboard', label: 'Leaderboard' },
];

export default function StudioHeader() {
  const pathname = usePathname();
  const { user, setAuthModalOpen } = useCbt();
  const navRef = useRef(null);
  const linkRefs = useRef({});
  const [scrolled, setScrolled] = useState(false);
  const [compact, setCompact] = useState(false);
  const [drawerPath, setDrawerPath] = useState(null);
  const [clockText, setClockText] = useState('--:--:--');
  const [dotPos, setDotPos] = useState({ left: 0, visible: false });
  const [isDark, setIsDark] = useState(false);
  const [coursesMenuOpen, setCoursesMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  const matchedCourse = detectCourseFromPathname(pathname);
  const navItems = useMemo(
    () =>
      GLOBAL_NAV_ITEMS.map((item) =>
        item.key === 'leaderboard' && matchedCourse
          ? { ...item, href: `/leaderboard?course=${matchedCourse.id}` }
          : item
      ),
    [matchedCourse]
  );

  useEffect(() => {
    setCoursesMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!coursesMenuOpen) return undefined;
    const onDocClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setCoursesMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [coursesMenuOpen]);

  const isItemActive = useCallback(
    (item) => {
      if (item.key === 'index') return pathname === '/';
      if (item.key === 'courses') {
        return Boolean(
          pathname === '/courses' ||
            pathname?.startsWith('/courses/') ||
            detectCourseFromPathname(pathname)
        );
      }
      return Boolean(pathname?.startsWith(item.href));
    },
    [pathname]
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

  if (pathname?.startsWith('/admin')) return null;

  const brandHref = '/';
  const brandMark = 'UIL';
  const brandMask = 'UNILORIN EXAM PREP';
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
                if (item.key === 'courses') {
                  return (
                    <div
                      key={item.key}
                      ref={dropdownRef}
                      className={styles.dropdownWrap}
                    >
                      <button
                        type="button"
                        ref={(el) => {
                          linkRefs.current[item.key] = el;
                        }}
                        onClick={() => setCoursesMenuOpen((v) => !v)}
                        aria-expanded={coursesMenuOpen}
                        className={`${styles.navLink} ${styles.dropdownTrigger} ${
                          active ? styles.navLinkActive : ''
                        }`}
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          size={13}
                          style={{
                            transform: coursesMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                            transition: 'transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                          }}
                        />
                      </button>

                      {coursesMenuOpen && (
                        <div className={styles.dropdownMenu} role="menu" aria-label="Course shortcuts">
                          <Link
                            href="/courses"
                            onClick={() => setCoursesMenuOpen(false)}
                            className={styles.dropdownItem}
                          >
                            <span>All Courses Directory</span>
                            <span className={styles.dropdownMeta}>{COURSE_LIST.length} active</span>
                          </Link>
                          <div className={styles.dropdownDivider} />
                          {COURSE_LIST.map((c) => (
                            <Link
                              key={c.id}
                              href={`/${c.id}`}
                              onClick={() => setCoursesMenuOpen(false)}
                              className={styles.dropdownItem}
                            >
                              <span>{c.code}</span>
                              <span className={styles.dropdownMeta}>{c.level}</span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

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
              <span>{displayName}</span>
            </button>
          </div>

          <div className={styles.mobileActions}>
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
            UNILORIN • EXAM PREP PORTAL (CBT &amp; WRITTEN)
          </span>
        </div>
      </div>
    </>
  );
}
