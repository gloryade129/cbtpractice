'use client';

import { Suspense, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { LayoutGrid, BookOpen, FileText, Timer, Trophy } from 'lucide-react';
import { useCbt } from '@/context/CbtProvider';
import styles from './MobileBottomBar.module.css';

const VALID_COURSES = ['mcm201', 'ift211', 'cos201'];

function MobileBottomBarInner() {
  const pathname = usePathname() || '/';
  const searchParams = useSearchParams();
  const { user } = useCbt();

  let scopedCourseId = null;
  if (pathname === '/mcm201' || pathname.startsWith('/course/mcm201')) {
    scopedCourseId = 'mcm201';
  } else if (pathname === '/ift211' || pathname.startsWith('/course/ift211')) {
    scopedCourseId = 'ift211';
  } else if (pathname === '/cos201' || pathname.startsWith('/course/cos201')) {
    scopedCourseId = 'cos201';
  } else if (pathname === '/leaderboard') {
    const q = searchParams?.get('course');
    if (q && VALID_COURSES.includes(q)) {
      scopedCourseId = q;
    }
  }

  const isQuizView = pathname.endsWith('/drill') || pathname.endsWith('/mock');
  const shouldShow = Boolean(user && scopedCourseId && !isQuizView);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    document.body.classList.toggle('has-bottom-bar', shouldShow);
    return () => {
      document.body.classList.remove('has-bottom-bar');
    };
  }, [shouldShow]);

  if (!shouldShow) return null;

  const tabs = [
    {
      key: 'hub',
      label: 'Hub',
      href: `/${scopedCourseId}`,
      routeLabel: `${scopedCourseId.toUpperCase()} Hub`,
      active: pathname === `/${scopedCourseId}`,
      Icon: LayoutGrid,
    },
    {
      key: 'notes',
      label: 'Notes',
      href: `/course/${scopedCourseId}/notes`,
      routeLabel: 'Study Notes',
      active: pathname.endsWith('/notes'),
      Icon: BookOpen,
    },
    {
      key: 'materials',
      label: 'PDFs',
      href: `/course/${scopedCourseId}/materials`,
      routeLabel: 'Course Materials',
      active: pathname.endsWith('/materials'),
      Icon: FileText,
    },
    {
      key: 'mock',
      label: 'Mock',
      href: `/course/${scopedCourseId}/mock`,
      routeLabel: 'Timed Mock',
      active: pathname.endsWith('/mock'),
      Icon: Timer,
    },
    {
      key: 'leaderboard',
      label: 'Rank',
      href: `/leaderboard?course=${scopedCourseId}`,
      routeLabel: 'Leaderboard',
      active: pathname === '/leaderboard',
      Icon: Trophy,
    },
  ];

  return (
    <nav className={styles.bar} aria-label="Mobile course navigation">
      {tabs.map(({ key, label, href, routeLabel, active, Icon }) => (
        <Link
          key={key}
          href={href}
          data-route-label={routeLabel}
          className={`${styles.tab} ${active ? styles.tabActive : ''}`}
          aria-current={active ? 'page' : undefined}
        >
          <Icon className={styles.icon} aria-hidden="true" />
          <span>{label}</span>
          <span className={styles.dot} aria-hidden="true" />
        </Link>
      ))}
    </nav>
  );
}

export default function MobileBottomBar() {
  return (
    <Suspense fallback={null}>
      <MobileBottomBarInner />
    </Suspense>
  );
}
