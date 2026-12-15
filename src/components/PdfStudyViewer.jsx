'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  FileText,
  Image as ImageIcon,
  Layers,
  X,
} from 'lucide-react';
import styles from './PdfStudyViewer.module.css';

function PdfPageCanvas({
  pdfDoc,
  pageNum,
  targetWidth,
  scaleFactor,
  showLabel,
  eager,
  stageEl,
  registerRef,
  onDoubleTap,
}) {
  const hostRef = useRef(null);
  const canvasRef = useRef(null);
  const [shouldRender, setShouldRender] = useState(Boolean(eager));

  useEffect(() => {
    if (eager) {
      setShouldRender(true);
    }
  }, [eager]);

  useEffect(() => {
    if (typeof registerRef === 'function') {
      registerRef(pageNum, hostRef.current);
    }
    return () => {
      if (typeof registerRef === 'function') {
        registerRef(pageNum, null);
      }
    };
  }, [pageNum, registerRef]);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || shouldRender) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setShouldRender(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldRender(true);
          observer.disconnect();
        }
      },
      {
        root: stageEl || null,
        rootMargin: '700px 0px',
        threshold: 0.01,
      }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldRender, stageEl]);

  useEffect(() => {
    if (!shouldRender || !pdfDoc || !canvasRef.current) return undefined;
    let cancelled = false;
    let renderTask = null;

    (async () => {
      try {
        const page = await pdfDoc.getPage(pageNum);
        if (cancelled || !canvasRef.current) return;

        const baseVp = page.getViewport({ scale: 1 });
        const avail = Math.max(250, targetWidth || 680);
        const fitScale = avail / baseVp.width;
        const cssScale = Math.max(0.45, Math.min(2.6, fitScale * scaleFactor));
        const dpr = Math.min(2, window.devicePixelRatio || 1);

        const viewport = page.getViewport({ scale: cssScale });
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        renderTask = page.render({ canvasContext: ctx, viewport });
        await renderTask.promise;
      } catch (err) {
        if (err?.name !== 'RenderingCancelledException') {
          // ignore cancelled renders on rapid zoom/resize
        }
      }
    })();

    return () => {
      cancelled = true;
      if (renderTask && typeof renderTask.cancel === 'function') {
        try {
          renderTask.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, [shouldRender, pdfDoc, pageNum, targetWidth, scaleFactor]);

  const estWidth = Math.round(Math.max(250, targetWidth || 680) * scaleFactor);
  const estHeight = Math.round(estWidth * 1.29);

  return (
    <div
      ref={hostRef}
      data-page-num={pageNum}
      onDoubleClick={onDoubleTap}
      className={styles.canvasSheet}
      style={!shouldRender ? { width: `${estWidth}px`, minHeight: `${estHeight}px` } : undefined}
    >
      {shouldRender ? (
        <canvas ref={canvasRef} className={styles.canvasEl} />
      ) : (
        <div className={styles.pagePlaceholder}>Page {pageNum}</div>
      )}
      {showLabel && <span className={styles.sheetLabel}>Page {pageNum}</span>}
    </div>
  );
}

export default function PdfStudyViewer({
  material,
  compact = false,
  materials = [],
  onSelectMaterial = null,
}) {
  const shellRef = useRef(null);
  const stageRef = useRef(null);
  const touchStartRef = useRef(null);
  const lastTapRef = useRef(0);
  const pageRefs = useRef({});
  const scrollRafRef = useRef(0);

  const [stageEl, setStageEl] = useState(null);
  const [pdfDoc, setPdfDoc] = useState(null);
  const [numPages, setNumPages] = useState(material?.pages || 0);
  const [pageNum, setPageNum] = useState(1);
  const [pageInput, setPageInput] = useState('1');
  const [viewMode, setViewMode] = useState('all'); // 'all' (Google Drive continuous) | 'single'
  const [zoom, setZoom] = useState(1);
  const [stageWidth, setStageWidth] = useState(720);
  const [loading, setLoading] = useState(material?.kind === 'pdf');
  const [errMsg, setErrMsg] = useState('');
  const [fullscreen, setFullscreen] = useState(false);

  const setStageNode = useCallback((node) => {
    stageRef.current = node;
    setStageEl(node);
  }, []);

  const registerPageRef = useCallback((pn, node) => {
    if (node) pageRefs.current[pn] = node;
    else delete pageRefs.current[pn];
  }, []);

  // Measure container width so documents fit phones and desktop theaters cleanly
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const measure = () => {
      const pad = window.innerWidth <= 680 ? 20 : 48;
      const w = Math.max(250, el.clientWidth - pad);
      setStageWidth(Math.min(fullscreen ? 980 : 860, w));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fullscreen, compact]);

  // Load PDF document in browser via pdfjs-dist
  useEffect(() => {
    setPageNum(1);
    setPageInput('1');
    setZoom(1);
    setErrMsg('');
    setPdfDoc(null);
    pageRefs.current = {};

    if (stageRef.current) {
      stageRef.current.scrollTop = 0;
    }

    if (!material || material.kind !== 'pdf' || !material.localUrl) {
      setNumPages(material?.pages || 0);
      setLoading(false);
      return undefined;
    }

    let cancelled = false;
    let loadedDoc = null;
    setLoading(true);

    (async () => {
      try {
        const pdfjsLib = await import('pdfjs-dist');
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
        const loadingTask = pdfjsLib.getDocument({ url: material.localUrl });
        loadedDoc = await loadingTask.promise;
        if (cancelled) {
          loadedDoc.destroy?.();
          return;
        }
        setPdfDoc(loadedDoc);
        setNumPages(loadedDoc.numPages);
        setLoading(false);
      } catch {
        if (!cancelled) {
          setErrMsg('Could not render PDF inline. You can download or open it on Google Drive below.');
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      if (loadedDoc) {
        try {
          loadedDoc.destroy?.();
        } catch {
          // ignore
        }
      }
    };
  }, [material]);

  useEffect(() => {
    setPageInput(String(pageNum));
  }, [pageNum]);

  // Lock background page scroll in Fullscreen Lightbox & exit cleanly on Escape
  useEffect(() => {
    if (!fullscreen || typeof window === 'undefined') return undefined;
    const savedY = window.scrollY;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${savedY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';
    window.__lenis?.stop();

    const onKey = (e) => {
      if (e.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKey);

    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.left = '';
      document.body.style.right = '';
      document.body.style.width = '';
      document.body.style.overflow = '';
      window.scrollTo(0, savedY);
      window.__lenis?.start();
      window.removeEventListener('keydown', onKey);
    };
  }, [fullscreen]);

  const goPage = useCallback(
    (next) => {
      const clamped = Math.max(1, Math.min(numPages || 1, next));
      setPageNum(clamped);
      if (viewMode === 'single') {
        if (stageRef.current) {
          stageRef.current.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } else {
        const target = pageRefs.current[clamped];
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    },
    [numPages, viewMode]
  );

  // Live current-page tracking while scrolling in continuous Drive mode
  const handleStageScroll = useCallback(() => {
    if (viewMode !== 'all' || !stageRef.current || !numPages) return;
    if (scrollRafRef.current) return;
    scrollRafRef.current = requestAnimationFrame(() => {
      scrollRafRef.current = 0;
      const stage = stageRef.current;
      if (!stage) return;
      const stageRect = stage.getBoundingClientRect();
      const pivotY = stageRect.top + stageRect.height * 0.34;
      let bestPage = pageNum;
      let bestDist = Infinity;

      for (let pn = 1; pn <= numPages; pn += 1) {
        const el = pageRefs.current[pn];
        if (!el) continue;
        const r = el.getBoundingClientRect();
        const mid = r.top + r.height * 0.5;
        const dist = Math.abs(mid - pivotY);
        if (dist < bestDist) {
          bestDist = dist;
          bestPage = pn;
        }
      }
      if (bestPage !== pageNum) {
        setPageNum(bestPage);
      }
    });
  }, [viewMode, numPages, pageNum]);

  useEffect(() => {
    return () => {
      if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
    };
  }, []);

  const handleJump = (e) => {
    e.preventDefault();
    const val = parseInt(pageInput, 10);
    if (!Number.isNaN(val)) goPage(val);
    else setPageInput(String(pageNum));
  };

  const toggleDoubleZoom = useCallback(() => {
    setZoom((z) => (z > 1.12 ? 1 : 1.55));
  }, []);

  const onStageTouchStart = (e) => {
    const t = e.touches?.[0];
    if (!t) return;
    if (viewMode === 'single' && material?.kind === 'pdf' && zoom <= 1.15) {
      touchStartRef.current = { x: t.clientX, y: t.clientY };
    }
  };

  const onStageTouchEnd = (e) => {
    const now = Date.now();
    if (now - lastTapRef.current < 260 && (material?.kind === 'pdf' || material?.kind === 'image')) {
      lastTapRef.current = 0;
      toggleDoubleZoom();
      return;
    }
    lastTapRef.current = now;

    if (!touchStartRef.current || viewMode !== 'single' || zoom > 1.15) return;
    const t = e.changedTouches?.[0];
    if (!t) return;
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.6) {
      if (dx < 0 && pageNum < numPages) goPage(pageNum + 1);
      if (dx > 0 && pageNum > 1) goPage(pageNum - 1);
    }
  };

  // Keyboard shortcuts when viewer is focused or in fullscreen lightbox
  const handleKeyDown = (e) => {
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))));
    } else if (e.key === '-') {
      e.preventDefault();
      setZoom((z) => Math.max(0.65, Number((z - 0.15).toFixed(2))));
    } else if (e.key === '0') {
      e.preventDefault();
      setZoom(1);
    } else if (e.key === 'ArrowRight' && material?.kind === 'pdf') {
      e.preventDefault();
      goPage(pageNum + 1);
    } else if (e.key === 'ArrowLeft' && material?.kind === 'pdf') {
      e.preventDefault();
      goPage(pageNum - 1);
    }
  };

  if (!material) {
    return (
      <div className={styles.viewerShell}>
        <div className={styles.statusBox}>
          <p>No material selected.</p>
        </div>
      </div>
    );
  }

  const downloadHref = material.localUrl || material.downloadUrl || material.driveUrl;
  const pageNumbers =
    viewMode === 'all' && numPages ? Array.from({ length: numPages }, (_, i) => i + 1) : [pageNum];

  const fileList = Array.isArray(materials) ? materials : [];
  const activeIdx = fileList.findIndex((m) => m.id === material.id);
  const hasPrevFile = Boolean(onSelectMaterial && activeIdx > 0);
  const hasNextFile = Boolean(onSelectMaterial && activeIdx >= 0 && activeIdx < fileList.length - 1);

  const kindLabel = material.kind === 'pdf' ? 'PDF' : material.kind === 'image' ? 'IMG' : 'DRIVE';

  return (
    <div
      ref={shellRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={`${styles.viewerShell} ${fullscreen ? styles.viewerFullscreen : ''} ${
        compact ? styles.viewerCompact : ''
      }`}
    >
      {/* Google Drive Dark Top Bar */}
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <span className={styles.kindBadge}>
            {material.kind === 'image' ? <ImageIcon size={12} /> : <FileText size={12} />}
            <span>{kindLabel}</span>
          </span>

          <div className={styles.titleBlock}>
            <strong className={styles.docTitle} title={material.title}>
              {material.title}
            </strong>
            {material.kind === 'pdf' && numPages > 0 && (
              <span className={styles.docMeta}>
                {numPages} {numPages === 1 ? 'page' : 'pages'}
                {fileList.length > 1 && activeIdx >= 0 ? ` • File ${activeIdx + 1}/${fileList.length}` : ''}
              </span>
            )}
          </div>

          {fileList.length > 1 && onSelectMaterial && (
            <select
              aria-label="Switch course file"
              value={material.id}
              onChange={(e) => onSelectMaterial(e.target.value)}
              className={styles.fileSelect}
            >
              {fileList.map((m, idx) => (
                <option key={m.id} value={m.id}>
                  {idx + 1}. {m.badge || m.title}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className={styles.toolbarRight}>
          {material.kind === 'pdf' && (
            <button
              type="button"
              onClick={() => setViewMode((v) => (v === 'all' ? 'single' : 'all'))}
              className={`${styles.toolBtn} ${viewMode === 'all' ? styles.toolBtnActive : ''}`}
              title={viewMode === 'all' ? 'Switch to single page view' : 'Switch to continuous Google Drive scroll'}
            >
              <Layers size={13} />
              <span className={styles.btnText}>{viewMode === 'all' ? 'Continuous' : 'Single Page'}</span>
            </button>
          )}

          {downloadHref && (
            <a
              href={downloadHref}
              download={material.localUrl ? true : undefined}
              target={material.localUrl ? undefined : '_blank'}
              rel="noopener noreferrer"
              className={styles.toolBtn}
              title="Download original file"
            >
              <Download size={13} />
              <span className={styles.btnText}>Download</span>
            </a>
          )}

          {material.driveUrl && (
            <a
              href={material.driveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.toolBtn}
              title="Open directly in Google Drive"
            >
              <ExternalLink size={13} />
              <span className={styles.btnText}>Drive</span>
            </a>
          )}

          <button
            type="button"
            onClick={() => setFullscreen((f) => !f)}
            className={`${styles.toolBtn} ${fullscreen ? styles.toolBtnClose : ''}`}
            aria-label={fullscreen ? 'Close fullscreen document preview' : 'Open fullscreen document preview'}
            title={fullscreen ? 'Close preview (Esc)' : 'Fullscreen preview'}
          >
            {fullscreen ? <X size={14} /> : <Maximize2 size={13} />}
            {!compact && <span className={styles.btnText}>{fullscreen ? 'Close' : 'Fullscreen'}</span>}
          </button>
        </div>
      </div>

      {/* Prev / Next File Side Arrows for multi-file courses */}
      {hasPrevFile && (
        <button
          type="button"
          onClick={() => onSelectMaterial(fileList[activeIdx - 1].id)}
          className={`${styles.sideFileBtn} ${styles.sideFilePrev}`}
          aria-label={`Previous file: ${fileList[activeIdx - 1].badge || fileList[activeIdx - 1].title}`}
          title={`Previous: ${fileList[activeIdx - 1].badge || fileList[activeIdx - 1].title}`}
        >
          <ChevronLeft size={18} />
        </button>
      )}

      {hasNextFile && (
        <button
          type="button"
          onClick={() => onSelectMaterial(fileList[activeIdx + 1].id)}
          className={`${styles.sideFileBtn} ${styles.sideFileNext}`}
          aria-label={`Next file: ${fileList[activeIdx + 1].badge || fileList[activeIdx + 1].title}`}
          title={`Next: ${fileList[activeIdx + 1].badge || fileList[activeIdx + 1].title}`}
        >
          <ChevronRight size={18} />
        </button>
      )}

      {/* Dark Theater Scroll Stage */}
      <div
        ref={setStageNode}
        data-lenis-prevent
        onScroll={handleStageScroll}
        onWheel={(e) => e.stopPropagation()}
        onTouchStart={onStageTouchStart}
        onTouchEnd={onStageTouchEnd}
        className={styles.stage}
      >
        {material.kind === 'pdf' && (
          <>
            {loading && <div className={styles.statusBox}>Opening document preview...</div>}
            {errMsg && (
              <div className={styles.statusBox}>
                <p style={{ margin: '0 0 12px' }}>{errMsg}</p>
                {material.driveUrl && (
                  <a
                    href={material.driveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.driveFallbackBtn}
                  >
                    Open in Google Drive &rarr;
                  </a>
                )}
              </div>
            )}
            {!loading &&
              !errMsg &&
              pdfDoc &&
              pageNumbers.map((pn) => (
                <PdfPageCanvas
                  key={pn}
                  pdfDoc={pdfDoc}
                  pageNum={pn}
                  targetWidth={stageWidth}
                  scaleFactor={zoom}
                  showLabel={viewMode === 'all'}
                  eager={pn <= 3 || pn === pageNum}
                  stageEl={stageEl}
                  registerRef={registerPageRef}
                  onDoubleTap={toggleDoubleZoom}
                />
              ))}
          </>
        )}

        {material.kind === 'image' && (
          <div className={styles.imgFrame} onDoubleClick={toggleDoubleZoom}>
            <img
              src={material.localUrl}
              alt={material.title}
              className={styles.imgSheet}
              style={{
                width: `${Math.round(zoom * 100)}%`,
                maxWidth: zoom <= 1 ? '820px' : 'none',
              }}
            />
          </div>
        )}

        {material.kind === 'drive' && (
          <iframe
            src={material.previewUrl}
            title={material.title}
            className={styles.iframeWrap}
            allow="autoplay"
          />
        )}
      </div>

      {/* Floating Bottom Google Drive Pill HUD */}
      {(material.kind === 'pdf' || material.kind === 'image') && !errMsg && (
        <div className={styles.floatingHudWrap} aria-label="Document navigation and zoom controls">
          <div className={styles.floatingHud}>
            {material.kind === 'pdf' && (
              <>
                <button
                  type="button"
                  className={styles.hudBtn}
                  disabled={pageNum <= 1}
                  onClick={() => goPage(pageNum - 1)}
                  aria-label="Previous PDF page"
                >
                  <ChevronLeft size={14} />
                </button>

                <form onSubmit={handleJump} className={styles.pageForm}>
                  <span className={styles.hudPrefix}>Page</span>
                  <input
                    type="number"
                    min={1}
                    max={numPages || 1}
                    value={pageInput}
                    onChange={(e) => setPageInput(e.target.value)}
                    onBlur={handleJump}
                    aria-label="PDF page number"
                    className={styles.pageInput}
                  />
                  <span>/ {numPages || '—'}</span>
                </form>

                <button
                  type="button"
                  className={styles.hudBtn}
                  disabled={pageNum >= (numPages || 1)}
                  onClick={() => goPage(pageNum + 1)}
                  aria-label="Next PDF page"
                >
                  <ChevronRight size={14} />
                </button>

                <span className={styles.hudDivider} aria-hidden="true" />
              </>
            )}

            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.15).toFixed(2))))}
              className={styles.hudBtn}
              aria-label="Zoom out"
            >
              <ZoomOut size={13} />
            </button>
            <span className={styles.zoomTag}>{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
              className={styles.hudBtn}
              aria-label="Zoom in"
            >
              <ZoomIn size={13} />
            </button>
            {zoom !== 1 && (
              <button
                type="button"
                onClick={() => setZoom(1)}
                className={`${styles.hudBtn} ${styles.hudFitBtn}`}
              >
                Fit
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
