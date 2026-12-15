'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  X,
  Bookmark,
  Share2,
  Check,
  ArrowRight,
  Upload,
  Lock,
  Filter,
  Timer,
  PenTool,
} from 'lucide-react';
import {
  COURSE_LIST,
  getCatalogDepartments,
  getCatalogFaculties,
  getCatalogLevels,
  getCourseQuestions,
  getCourseTheoryQuestions,
  formatExamFormatLabel,
} from '@/data/courses';
import { useCbt } from '@/context/CbtProvider';
import { computeReadiness } from '@/lib/cbtUtils';
import styles from './CoursesCatalogClient.module.css';

export default function CoursesCatalogClient() {
  const searchParams = useSearchParams();
  const { user, progress, pinnedCourses, togglePinCourse, isCoursePinned, setAuthModalOpen } = useCbt();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [faculty, setFaculty] = useState(searchParams.get('faculty') || 'all');
  const [dept, setDept] = useState(searchParams.get('dept') || 'all');
  const [level, setLevel] = useState(searchParams.get('level') || 'all');
  const [format, setFormat] = useState(searchParams.get('format') || 'all');
  const [pinnedOnly, setPinnedOnly] = useState(searchParams.get('pinned') === '1');
  const [copiedKey, setCopiedKey] = useState(null);

  const faculties = useMemo(() => getCatalogFaculties(), []);
  const departments = useMemo(
    () => getCatalogDepartments(faculty === 'all' ? '' : faculty),
    [faculty]
  );
  const levels = useMemo(() => getCatalogLevels(), []);

  // Keep filter state shareable via URL query params without extra Next navigation flashes
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (faculty !== 'all') params.set('faculty', faculty);
    if (dept !== 'all') params.set('dept', dept);
    if (level !== 'all') params.set('level', level);
    if (format !== 'all') params.set('format', format);
    if (pinnedOnly) params.set('pinned', '1');
    const qs = params.toString();
    const target = qs ? `/courses?${qs}` : '/courses';
    window.history.replaceState(null, '', target);
  }, [query, faculty, dept, level, format, pinnedOnly]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COURSE_LIST.filter((c) => {
      if (faculty !== 'all' && c.facultyId !== faculty) return false;
      if (dept !== 'all' && c.departmentId !== dept) return false;
      if (level !== 'all' && c.level !== level) return false;
      if (format !== 'all') {
        if (format === 'cbt' && c.examFormat !== 'cbt' && c.examFormat !== 'hybrid') return false;
        if (format === 'written' && c.examFormat !== 'written' && c.examFormat !== 'hybrid') return false;
        if (format === 'hybrid' && c.examFormat !== 'hybrid') return false;
      }
      if (pinnedOnly && !pinnedCourses.includes(c.id)) return false;

      if (q) {
        const hay = [
          c.code,
          c.id,
          c.title,
          c.department,
          c.faculty,
          c.level,
          c.lecturers,
          ...(c.tags || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, faculty, dept, level, format, pinnedOnly, pinnedCourses]);

  const copyShareUrl = async (key, path) => {
    if (typeof window === 'undefined') return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2300);
    } catch {
      setCopiedKey(null);
    }
  };

  const copyCurrentFilterLink = () => {
    if (typeof window === 'undefined') return;
    copyShareUrl('filtered', `${window.location.pathname}${window.location.search}`);
  };

  const resetFilters = () => {
    setQuery('');
    setFaculty('all');
    setDept('all');
    setLevel('all');
    setFormat('all');
    setPinnedOnly(false);
  };

  const hasActiveFilter =
    Boolean(query.trim()) ||
    faculty !== 'all' ||
    dept !== 'all' ||
    level !== 'all' ||
    format !== 'all' ||
    pinnedOnly;

  return (
    <div className={styles.page}>
      <section className={styles.heroBand}>
        <div className={styles.topMetaRow}>
          <span className="sr-meta">Unilorin Categorized Directory • CBT &amp; Written Courses</span>
          <div className={styles.topActions}>
            <button type="button" onClick={copyCurrentFilterLink} className="btn-secondary btn-sm">
              {copiedKey === 'filtered' ? <Check size={13} /> : <Share2 size={13} />}
              <span>{copiedKey === 'filtered' ? 'Directory Link Copied' : 'Copy Filtered Link'}</span>
            </button>
            <Link href="/submit" data-route-label="Upload Course" className="btn-primary btn-sm">
              <Upload size={13} />
              <span>Add / Upload Course</span>
            </Link>
          </div>
        </div>

        <h1 className={styles.title}>Browse Course Directory</h1>
        <p className={styles.sub}>
          Find courses by <span className="sr-serif">faculty, department, level, or exam format</span> — pin your semester courses so your Home dashboard stays clean.
        </p>

        {/* Search & Filter Panel */}
        <div className={styles.filterPanel}>
          <div className={styles.searchRow}>
            <div className={styles.searchWrap}>
              <Search size={15} className={styles.searchIcon} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search COS 201, IFT 211, title, or dept..."
                aria-label="Search course directory"
                className={styles.searchInput}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear course search"
                  className={styles.clearBtn}
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {faculties.length > 1 && (
              <select
                aria-label="Filter by faculty"
                value={faculty}
                onChange={(e) => {
                  setFaculty(e.target.value);
                  setDept('all');
                }}
                className={styles.selectBox}
              >
                <option value="all">All Faculties ({COURSE_LIST.length})</option>
                {faculties.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.count})
                  </option>
                ))}
              </select>
            )}

            {hasActiveFilter && (
              <button type="button" onClick={resetFilters} className={styles.resetBtn}>
                Reset Filters
              </button>
            )}
          </div>

          {/* Department Chips */}
          <div className={styles.chipSection}>
            <span className={styles.filterLabel}>
              <Filter size={11} />
              <span>Department</span>
            </span>
            <div className={styles.chipRowScroll}>
              <button
                type="button"
                onClick={() => setDept('all')}
                className={`${styles.chip} ${dept === 'all' ? styles.chipActive : ''}`}
              >
                All Departments ({COURSE_LIST.length})
              </button>
              {departments.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDept(d.id)}
                  className={`${styles.chip} ${dept === d.id ? styles.chipActive : ''}`}
                >
                  {d.name} ({d.count})
                </button>
              ))}
            </div>
          </div>

          {/* Level, Exam Format & Pinned */}
          <div className={styles.metaFilterGrid}>
            <div className={styles.chipSection}>
              <span className={styles.filterLabel}>Level &amp; Saved</span>
              <div className={styles.chipRow}>
                <button
                  type="button"
                  onClick={() => setLevel('all')}
                  className={`${styles.chip} ${level === 'all' ? styles.chipActive : ''}`}
                >
                  All Levels
                </button>
                {levels.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevel(lvl)}
                    className={`${styles.chip} ${level === lvl ? styles.chipActive : ''}`}
                  >
                    {lvl}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPinnedOnly((v) => !v)}
                  className={`${styles.chip} ${pinnedOnly ? styles.chipPinActive : ''}`}
                >
                  <Bookmark size={11} fill={pinnedOnly ? 'currentColor' : 'none'} />
                  <span>Pinned ({pinnedCourses.length})</span>
                </button>
              </div>
            </div>

            <div className={styles.chipSection}>
              <span className={styles.filterLabel}>Exam Format</span>
              <div className={styles.chipRow}>
                {[
                  { id: 'all', label: 'Any Format' },
                  { id: 'cbt', label: 'CBT' },
                  { id: 'written', label: 'Written / Theory' },
                ].map((fmt) => (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => setFormat(fmt.id)}
                    className={`${styles.chip} ${format === fmt.id ? styles.chipActive : ''}`}
                  >
                    {fmt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Results Grid */}
      <section className={styles.resultsBand}>
        <div className={styles.resultsHead}>
          <span className="sr-meta">
            Showing {filtered.length} of {COURSE_LIST.length} Active Courses
          </span>
          {pinnedCourses.length > 0 && (
            <span className="sr-meta" style={{ color: 'var(--accent)' }}>
              {pinnedCourses.length} Course{pinnedCourses.length === 1 ? '' : 's'} Pinned to Home
            </span>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className={styles.emptyBox}>
            <h2>No matching courses found</h2>
            <p>
              Try clearing your filters or upload your department&apos;s notes/past questions so we can add it for everyone.
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button type="button" onClick={resetFilters} className="btn-secondary">
                Show All Courses
              </button>
              <Link href="/submit" className="btn-primary">
                Upload Course Materials &rarr;
              </Link>
            </div>
          </div>
        ) : (
          <div className={styles.grid}>
            {filtered.map((course) => {
              const pinned = isCoursePinned(course.id);
              const cs = progress?.[course.id] || {};
              const readiness = user ? computeReadiness(course, cs) : 0;
              const setA = getCourseQuestions(course, 'a').length;
              const setB = getCourseQuestions(course, 'b').length;
              const setC = course.questionSets?.c?.questions?.length || 0;
              const theoryCount = getCourseTheoryQuestions(course).length;

              return (
                <div
                  key={course.id}
                  className={styles.card}
                  style={{ '--card-accent': course.accent || '#171717' }}
                >
                  <div className={styles.cardTop}>
                    <div className={styles.badges}>
                      <span className={styles.deptBadge}>{course.department}</span>
                      <span className={styles.metaBadge}>{course.level}</span>
                      <span className={styles.metaBadge}>
                        {formatExamFormatLabel(course.examFormat)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => togglePinCourse(course.id)}
                      aria-pressed={pinned}
                      aria-label={pinned ? `Unpin ${course.code}` : `Pin ${course.code} to Home`}
                      className={`${styles.pinBtn} ${pinned ? styles.pinBtnActive : ''}`}
                    >
                      <Bookmark size={13} fill={pinned ? 'currentColor' : 'none'} />
                      <span>{pinned ? 'Pinned' : 'Pin'}</span>
                    </button>
                  </div>

                  <h2 className={styles.cardTitle}>
                    {course.code} — {course.title}
                  </h2>
                  <p className={styles.cardFaculty}>{course.faculty}</p>
                  <p className={styles.cardSummary}>{course.summary}</p>

                  <div className={styles.countsRow}>
                    <span>{course.modules.length} Topics</span>
                    <span>•</span>
                    <span>{setA + setB + setC} CBT Qs</span>
                    <span>•</span>
                    <span>{theoryCount} Written Theory Qs</span>
                    {user && (
                      <>
                        <span>•</span>
                        <strong>{readiness}% Ready</strong>
                      </>
                    )}
                  </div>

                  {user && (
                    <div className={styles.progressTrack}>
                      <div className={styles.progressFill} style={{ width: `${readiness}%` }} />
                    </div>
                  )}

                  <div className={styles.cardActions}>
                    {user ? (
                      <>
                        <Link
                          href={`/${course.id}`}
                          data-route-label={course.code}
                          className="btn-primary btn-sm"
                        >
                          <span>Open {course.code}</span>
                          <ArrowRight size={13} />
                        </Link>
                        <Link
                          href={`/course/${course.id}/mock`}
                          data-route-label="CBT Mock"
                          className="btn-secondary btn-sm"
                        >
                          <Timer size={12} />
                          <span>CBT Mock</span>
                        </Link>
                        {theoryCount > 0 && (
                          <Link
                            href={`/course/${course.id}/theory`}
                            data-route-label="Written Exam"
                            className="btn-secondary btn-sm"
                          >
                            <PenTool size={12} />
                            <span>Written</span>
                          </Link>
                        )}
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setAuthModalOpen(true)}
                        className="btn-primary btn-sm"
                      >
                        <Lock size={12} />
                        <span>Sign In to Open</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => copyShareUrl(course.id, `/${course.id}`)}
                      className="btn-secondary btn-sm"
                    >
                      {copiedKey === course.id ? <Check size={13} /> : <Share2 size={13} />}
                      <span>{copiedKey === course.id ? 'Copied' : 'Copy Link'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Request / Upload New Department Callout */}
        <div className={styles.expandBanner}>
          <div>
            <span className="sr-meta" style={{ color: 'var(--accent)' }}>
              Expanding Across Unilorin Departments
            </span>
            <h3 className={styles.expandTitle}>
              Don&apos;t see your department or CBT / Written course yet?
            </h3>
            <p className={styles.expandSub}>
              Send us your PDF handouts, lecture photos, Word slides, or Google Drive links and we&apos;ll organize it cleanly inside its department category.
            </p>
          </div>
          <Link href="/submit" data-route-label="Upload Course" className="btn-primary">
            <Upload size={14} />
            <span>Upload Department Materials &rarr;</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
