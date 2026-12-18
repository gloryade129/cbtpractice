'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { BookOpen, ChevronDown, ChevronUp, Clock, Search, X } from 'lucide-react';
import { getCourse } from '@/data/courses';
import AuthGate from '@/components/studio/AuthGate';
import StepBar from '@/components/studio/StepBar';
import PdfStudyViewer from '@/components/PdfStudyViewer';
import styles from './NotesClient.module.css';

const FONT_STEPS = [0.92, 1.0, 1.12, 1.22];

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function splitNotesIntoSections(html) {
  if (!html) return { overviewHtml: '', sections: [] };
  const parts = html.split(/(<h3\b[^>]*>[\s\S]*?<\/h3>)/gi);
  const overviewHtml = (parts[0] || '').trim();
  const sections = [];
  for (let i = 1; i < parts.length; i += 2) {
    const headingTag = parts[i] || '';
    const bodyHtml = (parts[i + 1] || '').trim();
    const title = headingTag
      .replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&rarr;/g, '→')
      .replace(/&nbsp;/g, ' ')
      .trim();
    if (title || bodyHtml) {
      sections.push({ id: `s-${sections.length}`, title: title || `Topic ${sections.length + 1}`, bodyHtml });
    }
  }
  return { overviewHtml, sections };
}

function estimateReadMins(html) {
  const plain = String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const words = plain ? plain.split(' ').length : 0;
  return Math.max(1, Math.round(words / 180));
}

function highlightSafeHtml(html, rawQuery) {
  const q = (rawQuery || '').trim();
  if (!html || q.length < 2) {
    return { html, count: 0 };
  }
  const re = new RegExp(escapeRegExp(q), 'gi');
  let count = 0;
  // Split out entire <svg>...</svg> blocks and HTML tags so diagrams/attributes are never mutated
  const chunks = html.split(/(<svg[\s\S]*?<\/svg>|<[^>]+>)/gi);
  const out = chunks
    .map((chunk) => {
      if (!chunk) return chunk;
      if (chunk.startsWith('<')) return chunk;
      // Preserve HTML entities like &amp; or &rarr;
      return chunk
        .split(/(&[a-z0-9#]+;)/gi)
        .map((sub) => {
          if (!sub || (sub.startsWith('&') && sub.endsWith(';'))) return sub;
          return sub.replace(re, (m) => {
            count += 1;
            return `<mark>${m}</mark>`;
          });
        })
        .join('');
    })
    .join('');
  return { html: out, count };
}

export default function NotesClient({ course: initialCourse }) {
  const course = getCourse(initialCourse.id) || initialCourse;
  const searchParams = useSearchParams();
  const router = useRouter();
  const pageRef = useRef(null);

  const requestedMod = searchParams.get('mod');
  const currentMod =
    course.modules.find((m) => m.id === requestedMod) || course.modules[0];

  const materials = useMemo(() => course.materials || [], [course.materials]);
  const [studyMode, setStudyMode] = useState('notes'); // 'notes' | 'split' | 'pdf'
  const [activeMatId, setActiveMatId] = useState(materials[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [fontIdx, setFontIdx] = useState(1);
  const [readPct, setReadPct] = useState(0);
  const [openTopicIds, setOpenTopicIds] = useState({ 's-0': true });

  const activeMat =
    materials.find((m) => m.id === activeMatId) || materials[0] || null;

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem('uil_cbt_notes_font'));
      if (!Number.isNaN(saved) && saved >= 0 && saved < FONT_STEPS.length) {
        setFontIdx(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    const onScroll = () => {
      if (typeof window === 'undefined' || typeof document === 'undefined') return;
      const docEl = document.documentElement;
      const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100)));
      setReadPct(pct);
    };
    const raf = requestAnimationFrame(onScroll);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [currentMod.id, studyMode]);

  const setFontStep = (nextIdx) => {
    const clamped = Math.max(0, Math.min(FONT_STEPS.length - 1, nextIdx));
    setFontIdx(clamped);
    try {
      localStorage.setItem('uil_cbt_notes_font', String(clamped));
    } catch {
      // Ignore storage errors
    }
  };

  const { html: highlightedHtml, count: matchCount } = useMemo(
    () => highlightSafeHtml(currentMod.summaryHtml, searchQuery),
    [currentMod.summaryHtml, searchQuery]
  );

  const { overviewHtml, sections } = useMemo(
    () => splitNotesIntoSections(highlightedHtml),
    [highlightedHtml]
  );

  const readMins = useMemo(
    () => estimateReadMins(currentMod.summaryHtml),
    [currentMod.summaryHtml]
  );

  useEffect(() => {
    setOpenTopicIds({ 's-0': true });
  }, [currentMod.id]);

  const unitLabel = course.id === 'ift211' || course.id === 'ent211' ? 'Chapter' : 'Module';

  const allExpanded = sections.length > 0 && sections.every((s) => Boolean(openTopicIds[s.id]));
  const toggleAllTopics = () => {
    if (allExpanded) {
      setOpenTopicIds({});
    } else {
      const next = {};
      sections.forEach((s) => {
        next[s.id] = true;
      });
      setOpenTopicIds(next);
    }
  };
  const toggleTopic = (id) => {
    setOpenTopicIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const selectMod = (modId) => {
    router.replace(`/course/${course.id}/notes?mod=${modId}`, { scroll: false });
  };

  return (
    <AuthGate course={course}>
      <div ref={pageRef} className={styles.page}>
        <div className={styles.readingBarTrack} aria-hidden="true">
          <div className={styles.readingBarFill} style={{ width: `${readPct}%` }} />
        </div>

        <div className={styles.topBand}>
          <div className={styles.breadcrumb}>
            <Link href={`/${course.id}`} data-route-label={course.code} className={styles.back}>
              &larr; {course.code} Hub
            </Link>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <Link
                href={`/course/${course.id}/materials`}
                data-route-label="Course Materials"
                className="btn-secondary btn-sm"
              >
                Full Materials Reader &rarr;
              </Link>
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
                {course.id === 'ift211' || course.id === 'ent211' ? `Ch. ${m.number}` : `Mod. ${m.number}`}:{' '}
                {m.shortTitle || m.title}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.studyToolbar}>
          <div className={styles.modeTabs} role="group" aria-label="Study View Mode">
            <button
              type="button"
              onClick={() => setStudyMode('notes')}
              className={`${styles.modeBtn} ${studyMode === 'notes' ? styles.modeBtnActive : ''}`}
            >
              Notes
            </button>
            {activeMat && (
              <button
                type="button"
                onClick={() => setStudyMode('split')}
                className={`${styles.modeBtn} ${styles.splitOnlyDesktop} ${
                  studyMode === 'split' ? styles.modeBtnActive : ''
                }`}
              >
                Split View
              </button>
            )}
            {activeMat && (
              <button
                type="button"
                onClick={() => setStudyMode('pdf')}
                className={`${styles.modeBtn} ${studyMode === 'pdf' ? styles.modeBtnActive : ''}`}
              >
                Original PDF
              </button>
            )}
          </div>

          <div className={styles.toolControls}>
            {studyMode !== 'pdf' && (
              <div className={styles.searchWrap}>
                <Search size={13} className={styles.searchIcon} aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Find in notes..."
                  aria-label="Search inside current module notes"
                  className={styles.searchInput}
                />
                {searchQuery.trim().length >= 2 && (
                  <span className={styles.searchCount}>{matchCount}</span>
                )}
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className={styles.clearBtn}
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            )}

            <div className={styles.fontBtns} role="group" aria-label="Note text size">
              <button
                type="button"
                onClick={() => setFontStep(fontIdx - 1)}
                disabled={fontIdx === 0}
                className={styles.fontBtn}
                aria-label="Decrease note font size"
              >
                A&minus;
              </button>
              <button
                type="button"
                onClick={() => setFontStep(fontIdx + 1)}
                disabled={fontIdx === FONT_STEPS.length - 1}
                className={styles.fontBtn}
                aria-label="Increase note font size"
              >
                A+
              </button>
            </div>
          </div>
        </div>

        <div className={`${styles.workspace} ${studyMode === 'split' ? styles.workspaceSplit : ''}`}>
          {studyMode !== 'pdf' && (
            <article className={styles.articleWrap}>
              {sections.length > 0 && (
                <div className={styles.notesMetaBar}>
                  <span className={styles.notesMetaInfo}>
                    <Clock size={14} />
                    <span>
                      ~{readMins} min quick study · {sections.length} focused topic cards
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={toggleAllTopics}
                    className={styles.expandAllBtn}
                  >
                    <BookOpen size={13} />
                    <span>{allExpanded ? 'Collapse All Topics' : 'Expand All Topics'}</span>
                  </button>
                </div>
              )}

              {sections.length === 0 ? (
                <div
                  className="notes-body"
                  style={{ '--notes-font-size': `${FONT_STEPS[fontIdx]}rem` }}
                  dangerouslySetInnerHTML={{ __html: highlightedHtml }}
                />
              ) : (
                <>
                  {overviewHtml && (
                    <div
                      className={`${styles.overviewCard} notes-body`}
                      style={{ '--notes-font-size': `${FONT_STEPS[fontIdx]}rem` }}
                      dangerouslySetInnerHTML={{ __html: overviewHtml }}
                    />
                  )}

                  <div className={styles.topicStack}>
                    {sections.map((sec, idx) => {
                      const hasSearchHit =
                        searchQuery.trim().length >= 2 &&
                        (sec.bodyHtml.includes('<mark>') || sec.title.toLowerCase().includes(searchQuery.trim().toLowerCase()));
                      const isOpen = Boolean(openTopicIds[sec.id]) || hasSearchHit;

                      return (
                        <section
                          key={sec.id}
                          className={`${styles.topicCard} ${isOpen ? styles.topicCardOpen : ''}`}
                        >
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => toggleTopic(sec.id)}
                            className={styles.topicHeaderBtn}
                          >
                            <span className={styles.topicHeaderLeft}>
                              <span className={styles.topicNumBadge}>
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <span className={styles.topicTitleText}>{sec.title}</span>
                            </span>
                            {isOpen ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                          </button>

                          {isOpen && (
                            <div
                              className={`${styles.topicBody} notes-body`}
                              style={{ '--notes-font-size': `${FONT_STEPS[fontIdx]}rem` }}
                              dangerouslySetInnerHTML={{ __html: sec.bodyHtml }}
                            />
                          )}
                        </section>
                      );
                    })}
                  </div>
                </>
              )}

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
                  <span>
                    Step 2: Practice {unitLabel} {currentMod.number} Drill &rarr;
                  </span>
                </Link>
              </div>
            </article>
          )}

          {(studyMode === 'pdf' || studyMode === 'split') && activeMat && (
            <div className={`${styles.pdfCol} ${studyMode === 'split' ? styles.splitSticky : ''}`}>
              {materials.length > 1 && (
                <div className={styles.matPickerRow} role="tablist" aria-label="Select course document">
                  {materials.map((mat) => (
                    <button
                      key={mat.id}
                      type="button"
                      role="tab"
                      aria-selected={mat.id === activeMat.id}
                      onClick={() => setActiveMatId(mat.id)}
                      className={`${styles.pill} ${mat.id === activeMat.id ? styles.pillActive : ''}`}
                    >
                      {mat.title}
                    </button>
                  ))}
                </div>
              )}
              <PdfStudyViewer
                material={activeMat}
                compact={studyMode === 'split'}
                materials={materials}
                onSelectMaterial={setActiveMatId}
              />
            </div>
          )}
        </div>
      </div>
    </AuthGate>
  );
}
