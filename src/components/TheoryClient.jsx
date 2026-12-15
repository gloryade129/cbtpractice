'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, CheckSquare, Square, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { getCourse, getCourseTheoryQuestions } from '@/data/courses';
import { useCbt } from '@/context/CbtProvider';
import AuthGate from '@/components/studio/AuthGate';
import styles from './TheoryClient.module.css';

export default function TheoryClient({ course: initialCourse }) {
  const course = getCourse(initialCourse.id) || initialCourse;
  const { openFeedbackModal } = useCbt();
  const allQuestions = useMemo(() => getCourseTheoryQuestions(course), [course]);

  const [modFilter, setModFilter] = useState('all');
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [drafts, setDrafts] = useState({});
  const [checkedPoints, setCheckedPoints] = useState({});
  const [masteredIds, setMasteredIds] = useState({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`uil_theory_${course.id}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.masteredIds) setMasteredIds(parsed.masteredIds);
      }
    } catch {
      // ignore storage errors
    }
  }, [course.id]);

  const filtered = useMemo(() => {
    if (modFilter === 'all') return allQuestions;
    return allQuestions.filter((q) => q.moduleId === modFilter);
  }, [allQuestions, modFilter]);

  const current = filtered[index] || filtered[0] || null;
  const unitLabel = course.id === 'ift211' ? 'Chapter' : 'Module';

  const togglePoint = (qId, pIdx) => {
    const key = `${qId}:${pIdx}`;
    setCheckedPoints((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleMastered = (qId) => {
    setMasteredIds((prev) => {
      const next = { ...prev, [qId]: !prev[qId] };
      try {
        localStorage.setItem(`uil_theory_${course.id}`, JSON.stringify({ masteredIds: next }));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const masteredCount = allQuestions.filter((q) => masteredIds[q.id]).length;

  return (
    <AuthGate course={course}>
      <div className={styles.page}>
        <div className={styles.topBar}>
          <Link href={`/${course.id}`} data-route-label={course.code} className={styles.backLink}>
            &larr; {course.code} Hub
          </Link>
          <span className="sr-meta">
            Written / Essay Practice • {masteredCount}/{allQuestions.length} Mastered
          </span>
        </div>

        <div className={styles.headerBlock}>
          <span className="sr-meta" style={{ color: 'var(--accent)' }}>
            Written Exam Mode • Active Recall + Marking Guide
          </span>
          <h1 className={styles.title}>{course.code} Theory &amp; Essay Practice</h1>
          <p className={styles.sub}>
            Outline your answer in the scratchpad (or on paper), then reveal the model answer and
            grade yourself against the lecturer’s key marking points.
          </p>
        </div>

        <div className={styles.filterRow} role="tablist" aria-label="Filter by topic">
          <button
            type="button"
            onClick={() => {
              setModFilter('all');
              setIndex(0);
              setRevealed(false);
            }}
            className={`${styles.pill} ${modFilter === 'all' ? styles.pillActive : ''}`}
          >
            All Topics ({allQuestions.length})
          </button>
          {course.modules.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setModFilter(m.id);
                setIndex(0);
                setRevealed(false);
              }}
              className={`${styles.pill} ${modFilter === m.id ? styles.pillActive : ''}`}
            >
              {unitLabel} {m.number}
            </button>
          ))}
        </div>

        {!current ? (
          <div className={styles.card}>
            <p style={{ margin: '0 0 12px' }}>No written theory questions added for this topic yet.</p>
            <Link href="/submit" className="btn-primary btn-sm">
              Upload Past Questions (/submit) &rarr;
            </Link>
          </div>
        ) : (
          <div className={styles.card}>
            <div className={styles.cardMeta}>
              <strong className="sr-mono">
                THEORY Q{index + 1} / {filtered.length}
              </strong>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <span className={styles.marksTag}>{current.marks} MARKS</span>
                <button
                  type="button"
                  onClick={() => toggleMastered(current.id)}
                  className={masteredIds[current.id] ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
                >
                  {masteredIds[current.id] ? 'Mastered ✓' : 'Mark Mastered'}
                </button>
              </div>
            </div>

            <p className={styles.qText}>{current.question}</p>

            <label htmlFor={`draft-${current.id}`} className="sr-meta" style={{ display: 'block', marginBottom: '6px' }}>
              Your Practice Outline / Draft (Optional)
            </label>
            <textarea
              id={`draft-${current.id}`}
              value={drafts[current.id] || ''}
              onChange={(e) =>
                setDrafts((prev) => ({ ...prev, [current.id]: e.target.value }))
              }
              placeholder="Write down the key definitions, points, or equations before checking the model answer..."
              className={styles.draftArea}
            />

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setRevealed((r) => !r)}
              >
                {revealed ? <EyeOff size={15} /> : <Eye size={15} />}
                <span>
                  {revealed ? 'Hide Model Answer' : 'Reveal Model Answer & Marking Points'}
                </span>
              </button>
              <Link
                href={`/course/${course.id}/materials`}
                data-route-label="Course Materials"
                className="btn-secondary"
              >
                Open Source PDFs
              </Link>
            </div>

            {revealed && (
              <div className={styles.answerPanel}>
                <span className="sr-meta" style={{ color: 'var(--accent)' }}>
                  Suggested Full-Credit Model Answer
                </span>
                <div className={styles.modelBody}>{current.modelAnswer}</div>

                <span className="sr-meta" style={{ display: 'block', marginBottom: '8px' }}>
                  Self-Check Marking Points (
                  {
                    (current.keyPoints || []).filter((_, pIdx) => checkedPoints[`${current.id}:${pIdx}`])
                      .length
                  }{' '}
                  / {(current.keyPoints || []).length} hit)
                </span>
                <div className={styles.checkList}>
                  {(current.keyPoints || []).map((pt, pIdx) => {
                    const hit = Boolean(checkedPoints[`${current.id}:${pIdx}`]);
                    return (
                      <button
                        key={pIdx}
                        type="button"
                        onClick={() => togglePoint(current.id, pIdx)}
                        className={`${styles.checkItem} ${hit ? styles.checkItemDone : ''}`}
                      >
                        {hit ? (
                          <CheckSquare size={16} style={{ color: 'var(--success)', flexShrink: 0 }} />
                        ) : (
                          <Square size={16} style={{ color: 'var(--muted)', flexShrink: 0 }} />
                        )}
                        <span>{pt}</span>
                      </button>
                    );
                  })}
                </div>

                {current.examTip && (
                  <div className={styles.tipBox}>
                    <strong>Exam Tip:</strong> {current.examTip}
                  </div>
                )}
              </div>
            )}

            <div className={styles.navFoot}>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  disabled={index === 0}
                  onClick={() => {
                    setIndex((i) => Math.max(0, i - 1));
                    setRevealed(false);
                  }}
                >
                  <ChevronLeft size={14} />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  disabled={index >= filtered.length - 1}
                  onClick={() => {
                    setIndex((i) => Math.min(filtered.length - 1, i + 1));
                    setRevealed(false);
                  }}
                >
                  <span>Next Question</span>
                  <ChevronRight size={14} />
                </button>
              </div>
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() =>
                  openFeedbackModal({
                    courseId: course.id,
                    courseCode: course.code,
                    activityType: 'Written Theory',
                  })
                }
              >
                <Sparkles size={13} />
                <span>Suggest a Question</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </AuthGate>
  );
}
