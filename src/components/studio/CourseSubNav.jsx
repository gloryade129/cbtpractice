'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft, Bookmark, ChevronRight, Repeat } from 'lucide-react';
import {
  detectCourseFromPathname,
  formatExamFormatLabel,
} from '@/data/courses';
import { useCbt } from '@/context/CbtProvider';
import styles from './CourseSubNav.module.css';

export default function CourseSubNav() {
  const pathname = usePathname() || '/';
  const { isCoursePinned, togglePinCourse } = useCbt();

  const course = detectCourseFromPathname(pathname);
  const isMock = pathname.endsWith('/mock');
  const active = Boolean(course && !isMock);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    document.body.classList.toggle('has-course-subnav', active);
    return () => {
      document.body.classList.remove('has-course-subnav');
    };
  }, [active]);

  if (!active || !course) return null;

  const pinned = isCoursePinned(course.id);

  const subTabs = [
    {
      key: 'hub',
      label: 'Hub',
      href: `/${course.id}`,
      routeLabel: course.code,
      isActive: pathname === `/${course.id}` || pathname === `/course/${course.id}`,
    },
    {
      key: 'notes',
      label: 'Notes',
      href: `/course/${course.id}/notes`,
      routeLabel: 'Study Notes',
      isActive: pathname.startsWith(`/course/${course.id}/notes`),
    },
    {
      key: 'materials',
      label: 'PDFs',
      href: `/course/${course.id}/materials`,
      routeLabel: 'Course Materials',
      isActive: pathname.startsWith(`/course/${course.id}/materials`),
    },
    {
      key: 'drill',
      label: 'Drill',
      href: `/course/${course.id}/drill`,
      routeLabel: 'Module Drill',
      isActive: pathname.startsWith(`/course/${course.id}/drill`),
    },
    {
      key: 'theory',
      label: 'Written Exam',
      href: `/course/${course.id}/theory`,
      routeLabel: 'Written Exam',
      isActive: pathname.startsWith(`/course/${course.id}/theory`),
    },
    {
      key: 'mock',
      label: 'CBT Mock',
      href: `/course/${course.id}/mock`,
      routeLabel: 'CBT Mock Exam',
      isActive: pathname.startsWith(`/course/${course.id}/mock`),
    },
    {
      key: 'rank',
      label: 'Rank',
      href: `/leaderboard?course=${course.id}`,
      routeLabel: 'Leaderboard',
      isActive: false,
    },
  ];

  return (
    <div className={styles.wrap} role="navigation" aria-label={`${course.code} course navigation`}>
      <div className={styles.inner}>
        <div className={styles.topRow}>
          <div className={styles.crumbs}>
            <Link href="/courses" data-route-label="Courses" className={styles.allLink}>
              <ArrowLeft size={12} aria-hidden="true" />
              <span>All Courses</span>
            </Link>
            <ChevronRight size={12} className={styles.sep} aria-hidden="true" />
            <Link
              href={`/courses?dept=${course.departmentId}`}
              data-route-label={course.department}
              className={styles.deptLink}
            >
              {course.department}
            </Link>
            <ChevronRight size={12} className={styles.sep} aria-hidden="true" />
            <span className={styles.codePill}>{course.code}</span>
            <span className={styles.metaPill}>
              {course.level} • {formatExamFormatLabel(course.examFormat)}
            </span>
          </div>

          <div className={styles.rightActions}>
            <button
              type="button"
              onClick={() => togglePinCourse(course.id)}
              aria-pressed={pinned}
              className={`${styles.pinBtn} ${pinned ? styles.pinBtnActive : ''}`}
            >
              <Bookmark size={12} fill={pinned ? 'currentColor' : 'none'} aria-hidden="true" />
              <span>{pinned ? 'Pinned' : 'Pin Course'}</span>
            </button>
            <Link href="/courses" data-route-label="Switch Course" className={styles.switchLink}>
              <Repeat size={11} aria-hidden="true" />
              <span>Switch Course</span>
            </Link>
          </div>
        </div>

        <div className={styles.tabsRow}>
          {subTabs.map((t) => (
            <Link
              key={t.key}
              href={t.href}
              data-route-label={t.routeLabel}
              className={`${styles.tabLink} ${t.isActive ? styles.tabLinkActive : ''}`}
              aria-current={t.isActive ? 'page' : undefined}
            >
              {t.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
