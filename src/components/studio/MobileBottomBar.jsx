'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  ExternalLink,
  Home,
  LogOut,
  MessageSquare,
  Moon,
  Sun,
  Trophy,
  Upload,
  User,
  Users,
  X,
} from 'lucide-react';
import { detectCourseFromPathname } from '@/data/courses';
import { useCbt } from '@/context/CbtProvider';
import { getWhatsAppGroupUrl } from '@/lib/contactConfig';
import styles from './MobileBottomBar.module.css';

function getInitials(name, email) {
  const clean = String(name || '').trim();
  if (clean) {
    const parts = clean.split(/\s+/);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return clean.slice(0, 2).toUpperCase();
  }
  return String(email || 'ST').slice(0, 2).toUpperCase();
}

function MobileBottomBarInner() {
  const pathname = usePathname() || '/';
  const { user, signOut, openFeedbackModal } = useCbt();
  const [profileOpen, setProfileOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  const isQuizOrAdmin =
    pathname.endsWith('/drill') || pathname.endsWith('/mock') || pathname.startsWith('/admin');
  const shouldShow = Boolean(user && !isQuizOrAdmin);
  const matchedCourse = detectCourseFromPathname(pathname);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    setIsDark(document.documentElement.getAttribute('data-theme') === 'dark');
    document.body.classList.toggle('has-bottom-bar', shouldShow);
    return () => {
      document.body.classList.remove('has-bottom-bar');
    };
  }, [shouldShow]);

  useEffect(() => {
    setProfileOpen(false);
  }, [pathname]);

  if (!shouldShow) return null;

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    if (typeof document !== 'undefined') {
      if (next) document.documentElement.setAttribute('data-theme', 'dark');
      else document.documentElement.removeAttribute('data-theme');
    }
    try {
      localStorage.setItem('uil_cbt_theme', next ? 'dark' : 'light');
    } catch {
      // ignore
    }
  };

  const coursesActive =
    pathname === '/courses' ||
    pathname.startsWith('/course/') ||
    Boolean(matchedCourse);

  return (
    <>
      <nav className={styles.bar} aria-label="Mobile app navigation">
        <Link
          href="/"
          data-route-label="Home"
          className={`${styles.tab} ${pathname === '/' && !profileOpen ? styles.tabActive : ''}`}
        >
          <Home className={styles.icon} aria-hidden="true" />
          <span>Home</span>
          <span className={styles.dot} aria-hidden="true" />
        </Link>

        <Link
          href="/courses"
          data-route-label="Courses"
          className={`${styles.tab} ${coursesActive && !profileOpen ? styles.tabActive : ''}`}
        >
          <BookOpen className={styles.icon} aria-hidden="true" />
          <span>Courses</span>
          <span className={styles.dot} aria-hidden="true" />
        </Link>

        <Link
          href={matchedCourse ? `/leaderboard?course=${matchedCourse.id}` : '/leaderboard'}
          data-route-label="Leaderboard"
          className={`${styles.tab} ${pathname === '/leaderboard' && !profileOpen ? styles.tabActive : ''}`}
        >
          <Trophy className={styles.icon} aria-hidden="true" />
          <span>Rank</span>
          <span className={styles.dot} aria-hidden="true" />
        </Link>

        <button
          type="button"
          onClick={() => setProfileOpen((v) => !v)}
          className={`${styles.tab} ${profileOpen ? styles.tabActive : ''}`}
        >
          <User className={styles.icon} aria-hidden="true" />
          <span>Profile</span>
          <span className={styles.dot} aria-hidden="true" />
        </button>
      </nav>

      {profileOpen && (
        <div
          className={styles.sheetBackdrop}
          onClick={(e) => {
            if (e.target === e.currentTarget) setProfileOpen(false);
          }}
        >
          <div className={styles.sheetPanel} role="dialog" aria-modal="true" aria-label="Student Profile Menu">
            <div className={styles.sheetHeader}>
              <div className={styles.profileLeft}>
                <div className={styles.avatarCircle}>
                  {getInitials(user?.fullName, user?.email)}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 15, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user?.fullName || 'Student'}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user?.email}
                  </div>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close profile menu"
                onClick={() => setProfileOpen(false)}
                className={styles.closeBtn}
              >
                <X size={16} />
              </button>
            </div>

            <div className={styles.sheetList}>
              <button type="button" onClick={toggleTheme} className={styles.sheetItem}>
                <span className={styles.sheetItemLeft}>
                  {isDark ? <Sun size={17} /> : <Moon size={17} />}
                  <span>Appearance</span>
                </span>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                  {isDark ? 'Dark Mode' : 'Light Mode'}
                </span>
              </button>

              <Link href="/submit" className={styles.sheetItem} onClick={() => setProfileOpen(false)}>
                <span className={styles.sheetItemLeft}>
                  <Upload size={17} />
                  <span>Upload Course Materials</span>
                </span>
                <ExternalLink size={14} style={{ color: 'var(--muted)' }} />
              </Link>

              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  openFeedbackModal({ courseId: matchedCourse?.id || null });
                }}
                className={styles.sheetItem}
              >
                <span className={styles.sheetItemLeft}>
                  <MessageSquare size={17} />
                  <span>Send Feedback / Rating</span>
                </span>
              </button>

              <a
                href={getWhatsAppGroupUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.sheetItem}
              >
                <span className={styles.sheetItemLeft}>
                  <Users size={17} style={{ color: '#128c7e' }} />
                  <span>Join UIL PREP WhatsApp Group</span>
                </span>
                <ExternalLink size={14} style={{ color: 'var(--muted)' }} />
              </a>

              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  signOut();
                }}
                className={`${styles.sheetItem} ${styles.sheetSignOut}`}
              >
                <span className={styles.sheetItemLeft}>
                  <LogOut size={17} />
                  <span>Sign Out</span>
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function MobileBottomBar() {
  return (
    <Suspense fallback={null}>
      <MobileBottomBarInner />
    </Suspense>
  );
}
