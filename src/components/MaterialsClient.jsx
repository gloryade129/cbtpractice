'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { getCourse } from '@/data/courses';
import AuthGate from '@/components/studio/AuthGate';
import PdfStudyViewer from '@/components/PdfStudyViewer';
import styles from './MaterialsClient.module.css';

export default function MaterialsClient({ course: initialCourse }) {
  const course = getCourse(initialCourse.id) || initialCourse;
  const materials = course.materials || [];
  const searchParams = useSearchParams();
  const reqFile = searchParams.get('file');

  const initialMat =
    materials.find((m) => m.id === reqFile) || materials[0] || null;
  const [selectedId, setSelectedId] = useState(initialMat?.id || '');

  useEffect(() => {
    if (reqFile && materials.some((m) => m.id === reqFile)) {
      setSelectedId(reqFile);
    }
  }, [reqFile, materials]);

  const activeMaterial =
    materials.find((m) => m.id === selectedId) || materials[0] || null;

  const chooseMaterial = (id) => {
    setSelectedId(id);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `/course/${course.id}/materials?file=${id}`);
    }
  };

  return (
    <AuthGate course={course}>
      <div className={styles.page}>
        <div className={styles.topBand}>
          <div className={styles.breadcrumb}>
            <Link href={`/${course.id}`} data-route-label={course.code} className={styles.back}>
              &larr; {course.code} Hub
            </Link>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              <Link
                href={`/course/${course.id}/notes`}
                data-route-label="Study Notes"
                className="btn-secondary btn-sm"
              >
                Open Simplified Notes
              </Link>
              <span className="sr-meta">{materials.length} Source Materials</span>
            </div>
          </div>

          <h1 className={styles.title}>{course.code} Original Course Materials</h1>
          <p className={styles.sub}>
            Read directly in our Google Drive–style dark viewer — scroll all pages, zoom, switch files, or save offline.
          </p>

          {materials.length > 1 && (
            <div className={styles.fileTabs} role="tablist" aria-label="Course Material Files">
              {materials.map((m) => {
                const isActive = m.id === activeMaterial?.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => chooseMaterial(m.id)}
                    className={`${styles.fileTab} ${isActive ? styles.fileTabActive : ''}`}
                  >
                    <span>{m.badge || m.kind}</span>
                    <span className={styles.badge}>
                      {m.pages ? `${m.pages}p` : m.kind === 'image' ? 'IMG' : 'DOC'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <PdfStudyViewer
          material={activeMaterial}
          materials={materials}
          onSelectMaterial={chooseMaterial}
        />

        <div className={styles.bottomActions}>
          <span className="sr-meta">Ready to test yourself on what you just read?</span>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Link
              href={`/course/${course.id}/notes`}
              data-route-label="Study Notes"
              className="btn-secondary btn-sm"
            >
              Read Simplified Notes
            </Link>
            <Link
              href={`/course/${course.id}/drill`}
              data-route-label="Module Drill"
              className="btn-primary btn-sm"
            >
              Practice CBT Drill &rarr;
            </Link>
          </div>
        </div>
      </div>
    </AuthGate>
  );
}
