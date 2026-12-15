'use client';

import { Suspense, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { LayoutGrid, BookOpen, FileText, Timer, Trophy } from 'lucide-react';
import { COURSE_IDS, detectCourseFromPathname } from '@/data/courses';
import { useCbt } from '@/context/CbtProvider';
import styles from './MobileBottomBar.module.css';

function MobileBottomBarInner() {
  const pathname = usePathname() || '/';
  const searchParams = useSearchParams();
  const { user } = useCbt();

  const matchedCourse = detectCourseFromPathname(pathname);
  let scopedCourseId = matchedCourse?.id || null;
  if (!scopedCourseId && pathname === '/leaderboard') {
    const q = searchParams?.get('course');
    if (q && COURSE_IDS.includes(q)) {
      scopedCourseId = q;
    }
  }

  const isQuizView = pathname.endsWith('/drill') || pathname.endsWith('/mock') || pathname.startsWith('/admin');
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
