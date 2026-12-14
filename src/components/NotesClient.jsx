'use client';

import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { getCourse } from '@/data/courses';
import AuthGate from '@/components/studio/AuthGate';
import StepBar from '@/components/studio/StepBar';
import styles from './NotesClient.module.css';

export default function NotesClient({ course: initialCourse }) {
  const course = getCourse(initialCourse.id) || initialCourse;
  const searchParams = useSearchParams();
  const router = useRouter();

  const requestedMod = searchParams.get('mod');
  const currentMod =
    course.modules.find((m) => m.id === requestedMod) || course.modules[0];

  const unitLabel = course.id === 'ift211' ? 'Chapter' : 'Module';

  const selectMod = (modId) => {
    router.replace(`/course/${course.id}/notes?mod=${modId}`, { scroll: false });
  };

  return (
    <AuthGate course={course}>
      <div className={styles.page}>
        <div className={styles.topBand}>
          <div className={styles.breadcrumb}>
            <Link href={`/${course.id}`} data-route-label={course.code} className={styles.back}>
              &larr; {course.code} Hub
            </Link>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              {course.driveLinks?.length ? (
                course.driveLinks.map((d) => (
                  <a
                    key={d.url}
                    href={d.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary btn-sm"
                  >
                    {d.label} ↗
                  </a>
                ))
              ) : (
                course.driveUrl && (
                  <a
                    href={course.driveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary btn-sm"
                  >
                    Original Material (Drive) ↗
                  </a>
                )
              )}
              <span className="sr-meta">Step 1 of 3 • Study Notes</span>
            </div>
          </div>

          <h1 className={styles.title}>{currentMod.title}</h1>
          <p className={styles.subtitle}>{currentMod.subtitle}</p>

          <StepBar courseId={course.id} moduleId={currentMod.id} activeStep={1} />

          <div className={styles.pillBar} role="tablist" aria-label="Module Selector">
            {course.modules.map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={m.id === currentMod.id}
                onClick={() => selectMod(m.id)}
                className={`${styles.pill} ${m.id === currentMod.id ? styles.pillActive : ''}`}
              >
                {course.id === 'ift211' ? `Ch. ${m.number}` : `Mod. ${m.number}`}:{' '}
                {m.shortTitle || m.title}
              </button>
            ))}
          </div>
        </div>

        <article className={styles.articleWrap}>
          <div
            className="notes-body"
            dangerouslySetInnerHTML={{ __html: currentMod.summaryHtml }}
          />

          <div className={styles.bottomCta}>
            <div>
              <span className="sr-meta">Done Reading? Next Step</span>
              <p className={styles.ctaNote}>
                Step 2: Practice {unitLabel} {currentMod.number} CBT questions and aim for 85%+.
              </p>
            </div>
            <Link
              href={`/course/${course.id}/drill?mod=${currentMod.id}`}
              data-route-label="Module Drill"
              className="btn-primary"
            >
              Step 2: Practice {unitLabel} {currentMod.number} Drill &rarr;
            </Link>
          </div>
        </article>
      </div>
    </AuthGate>
  );
}
