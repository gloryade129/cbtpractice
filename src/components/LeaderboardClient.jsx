'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { COURSE_LIST } from '@/data/courses';
import { useCbt } from '@/context/CbtProvider';
import { formatTime } from '@/lib/cbtUtils';
import styles from './LeaderboardClient.module.css';

export default function LeaderboardClient() {
  const { user, progress, setAuthModalOpen } = useCbt();
  const searchParams = useSearchParams();
  const paramCourse = searchParams.get('course');
  const isValidCourse = COURSE_LIST.some((c) => c.id === paramCourse);
  const isScoped = isValidCourse;

  const [courseId, setCourseId] = useState(isScoped ? paramCourse : 'mcm201');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (COURSE_LIST.some((c) => c.id === paramCourse)) {
      setCourseId(paramCourse);
    }
  }, [paramCourse]);

  const selectCourse = (nextId) => {
    setCourseId(nextId);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `/leaderboard?course=${nextId}`);
    }
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/leaderboard?course=${courseId}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : { rows: [] }))
      .then((data) => {
        if (!active) return;
        setRows(Array.isArray(data?.rows) ? data.rows : []);
        setLoading(false);
      })
      .catch(() => {
        if (active) {
          setRows([]);
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [courseId, user]);

  const activeCourse = COURSE_LIST.find((c) => c.id === courseId) || COURSE_LIST[0];
  const localBestMock = progress[courseId]?.mockHistory?.length
    ? progress[courseId].mockHistory.reduce((best, cur) =>
        cur.pct > best.pct ? cur : best
      )
    : null;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <Link
            href={isScoped ? `/${courseId}` : '/'}
            data-route-label={isScoped ? activeCourse.code : 'Index'}
            style={{
              display: 'inline-block',
              marginBottom: '10px',
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              fontWeight: 600,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              color: 'var(--muted)',
            }}
          >
            &larr; Back to {isScoped ? activeCourse.code : 'Home'}
          </Link>
          <span className="sr-meta" style={{ display: 'block' }}>
            {activeCourse.code} Coursemate Standings
          </span>
          <h1 className={styles.title}>{activeCourse.code} Leaderboard</h1>
          <p className={styles.sub}>
            Ranked by highest {activeCourse.mockCount || 45}-question timed mock score, then fastest completion time.
          </p>
        </div>

        <div className={styles.switcher}>
          {COURSE_LIST.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => selectCourse(c.id)}
              className={courseId === c.id ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
            >
              {c.code}
            </button>
          ))}
        </div>
      </div>

      {!user && (
        <div className={styles.noticeBox}>
          <div>
            Sign in with your email so your {activeCourse.code} mock scores appear on the shared
            leaderboard.
          </div>
          <button
            type="button"
            className="btn-primary btn-sm"
            onClick={() => setAuthModalOpen(true)}
          >
            Sign In / Create Account
          </button>
        </div>
      )}

      {loading ? (
        <p className="sr-meta">Loading leaderboard...</p>
      ) : rows.length > 0 ? (
        <table className="study-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Student</th>
              <th>Best Mock</th>
              <th>Time</th>
              <th>Modules &ge;85%</th>
              <th>Attempts</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr key={r.userId || idx}>
                <td className="sr-mono">#{String(idx + 1).padStart(2, '0')}</td>
                <td>
                  <strong>{r.fullName}</strong>
                </td>
                <td className="sr-mono">
                  <strong>{r.bestPct}%</strong> ({r.bestScore}/{r.bestTotal})
                </td>
                <td className="sr-mono">{formatTime(r.bestDurationSec)}</td>
                <td className="sr-mono">
                  {r.modulesMastered} / {activeCourse.modules.length}
                </td>
                <td className="sr-mono">{r.attemptCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className={styles.emptyBox}>
          <h2 style={{ margin: '0 0 8px', fontSize: '1.35rem' }}>
            {localBestMock
              ? `Your Score on ${activeCourse.code}: ${localBestMock.pct}% (${localBestMock.score}/${localBestMock.total})`
              : `No Mock Attempts Posted Yet for ${activeCourse.code}`}
          </h2>
          <p style={{ margin: '0 0 18px', color: 'var(--text-secondary)' }}>
            Be the first coursemate to sign in and complete a 45-question timed mock!
          </p>
          <Link
            href={`/course/${courseId}/mock`}
            data-route-label="Timed CBT Mock"
            className="btn-primary"
          >
            <span>Start {activeCourse.code} Timed Mock &rarr;</span>
          </Link>
        </div>
      )}
    </div>
  );
}
