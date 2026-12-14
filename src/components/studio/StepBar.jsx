'use client';

import Link from 'next/link';
import styles from './StepBar.module.css';

export default function StepBar({ courseId, moduleId, activeStep = 1 }) {
  const steps = [
    {
      num: 1,
      label: 'Read Notes',
      href: `/course/${courseId}/notes${moduleId ? `?mod=${moduleId}` : ''}`,
      routeLabel: 'Study Notes',
    },
    {
      num: 2,
      label: 'Module Drill (≥85%)',
      href: `/course/${courseId}/drill${moduleId ? `?mod=${moduleId}` : ''}`,
      routeLabel: 'Module Drill',
    },
    {
      num: 3,
      label: '45-Q Timed Mock',
      href: `/course/${courseId}/mock`,
      routeLabel: 'Timed CBT Mock',
    },
  ];

  return (
    <div className={styles.bar} aria-label="Study Process Steps">
      {steps.map((s) => {
        const isCurrent = s.num === activeStep;
        const isDone = s.num < activeStep;
        return (
          <Link
            key={s.num}
            href={s.href}
            data-route-label={s.routeLabel}
            className={`${styles.step} ${isCurrent ? styles.current : ''} ${
              isDone ? styles.done : ''
            }`}
          >
            <span className={styles.num}>
              {isDone ? '✓' : `0${s.num}`}
            </span>
            <span className={styles.label}>{s.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
