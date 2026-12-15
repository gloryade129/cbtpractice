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
} from 'lucide-react';
import styles from './PdfStudyViewer.module.css';

function PdfPageCanvas({ pdfDoc, pageNum, targetWidth, scaleFactor, showLabel }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    let cancelled = false;
    let renderTask = null;

    (async () => {
      try {
        const page = await pdfDoc.getPage(pageNum);
        if (cancelled || !canvasRef.current) return;

        const baseVp = page.getViewport({ scale: 1 });
        const avail = Math.max(260, targetWidth || 680);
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
  }, [pdfDoc, pageNum, targetWidth, scaleFactor]);

  return (
    <div className={styles.canvasSheet}>
      <canvas ref={canvasRef} className={styles.canvasEl} />
      {showLabel && <span className={styles.sheetLabel}>Page {pageNum}</span>}
    </div>
  );
}

export default function PdfStudyViewer({ material, compact = false }) {
  const stageRef = useRef(null);
  const touchStartRef = useRef(null);

  const [pdfDoc, setPdfDoc] = useState(null);
  const [numPages, setNumPages] = useState(material?.pages || 0);
  const [pageNum, setPageNum] = useState(1);
  const [pageInput, setPageInput] = useState('1');
  const [viewMode, setViewMode] = useState('single'); // 'single' | 'all'
  const [zoom, setZoom] = useState(1);
  const [stageWidth, setStageWidth] = useState(680);
  const [loading, setLoading] = useState(material?.kind === 'pdf');
  const [errMsg, setErrMsg] = useState('');
  const [fullscreen, setFullscreen] = useState(false);

  // Measure container width so PDFs fit phones and desktop split-pane automatically
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const w = Math.max(260, el.clientWidth - 28);
      setStageWidth(Math.min(920, w));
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

    if (!material || material.kind !== 'pdf' || !material.localUrl) {
      setLoading(false);
      return;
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
      } catch (err) {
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

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreen]);

  const goPage = useCallback(
    (next) => {
      const clamped = Math.max(1, Math.min(numPages || 1, next));
      setPageNum(clamped);
      if (stageRef.current && viewMode === 'single') {
        stageRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [numPages, viewMode]
  );

  const handleJump = (e) => {
    e.preventDefault();
    const val = parseInt(pageInput, 10);
    if (!Number.isNaN(val)) goPage(val);
    else setPageInput(String(pageNum));
  };

  const onTouchStart = (e) => {
    if (viewMode !== 'single' || material?.kind !== 'pdf' || zoom > 1.15) return;
    const t = e.touches?.[0];
    if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e) => {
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

  if (!material) {
    return (
      <div className={styles.statusBox}>
        <p>No material selected.</p>
      </div>
    );
  }

  const downloadHref = material.localUrl || material.downloadUrl || material.driveUrl;
  const pageNumbers = viewMode === 'all' && numPages ? Array.from({ length: numPages }, (_, i) => i + 1) : [pageNum];

  return (
    <div
      className={`${styles.viewerShell} ${fullscreen ? styles.viewerFullscreen : ''} ${
        compact ? styles.viewerCompact : ''
      }`}
    >
      <div className={styles.toolbar}>
        <div className={styles.toolbarGroup}>
          <FileText size={14} aria-hidden="true" />
          <strong style={{ fontSize: '12.5px' }}>{material.title}</strong>
        </div>

        <div className={styles.toolbarGroup}>
          {material.kind === 'pdf' && (
            <>
              <button
                type="button"
                className={styles.toolBtn}
                disabled={viewMode !== 'single' || pageNum <= 1}
                onClick={() => goPage(pageNum - 1)}
                aria-label="Previous PDF page"
              >
                <ChevronLeft size={14} />
              </button>

              <form onSubmit={handleJump} className={styles.pageForm}>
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
                className={styles.toolBtn}
                disabled={viewMode !== 'single' || pageNum >= numPages}
                onClick={() => goPage(pageNum + 1)}
                aria-label="Next PDF page"
              >
                <ChevronRight size={14} />
              </button>

              <button
                type="button"
                onClick={() => setViewMode((v) => (v === 'single' ? 'all' : 'single'))}
                className={`${styles.toolBtn} ${viewMode === 'all' ? styles.toolBtnActive : ''}`}
                title="Toggle single page or continuous scroll"
              >
                {viewMode === 'all' ? 'Single Page' : 'All Pages'}
              </button>
            </>
          )}

          {(material.kind === 'pdf' || material.kind === 'image') && (
            <>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.15).toFixed(2))))}
                className={styles.toolBtn}
                aria-label="Zoom out"
              >
                <ZoomOut size={13} />
              </button>
              <span className={styles.zoomTag}>{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
                className={styles.toolBtn}
                aria-label="Zoom in"
              >
                <ZoomIn size={13} />
              </button>
              {zoom !== 1 && (
                <button type="button" onClick={() => setZoom(1)} className={styles.toolBtn}>
                  Fit
                </button>
              )}
            </>
          )}

          {downloadHref && (
            <a
              href={downloadHref}
              download={material.localUrl ? true : undefined}
              target={material.localUrl ? undefined : '_blank'}
              rel="noopener noreferrer"
              className={styles.toolBtn}
            >
              <Download size={13} />
              <span>Save</span>
            </a>
          )}

          {material.driveUrl && (
            <a
              href={material.driveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.toolBtn}
            >
              <ExternalLink size={13} />
              <span>Drive</span>
            </a>
          )}

          <button
            type="button"
            onClick={() => setFullscreen((f) => !f)}
            className={styles.toolBtn}
            aria-label={fullscreen ? 'Exit fullscreen' : 'Fullscreen viewer'}
          >
            {fullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        className={styles.stage}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {material.kind === 'pdf' && (
          <>
            {loading && <div className={styles.statusBox}>Loading PDF viewer...</div>}
            {errMsg && (
              <div className={styles.statusBox}>
                <p style={{ margin: '0 0 12px' }}>{errMsg}</p>
                {material.driveUrl && (
                  <a
                    href={material.driveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary btn-sm"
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
                />
              ))}
            {!loading && !errMsg && pdfDoc && viewMode === 'single' && numPages > 1 && (
              <span className={styles.swipeHint}>Tip: Swipe left/right on phone or use arrows to turn pages</span>
            )}
          </>
        )}

        {material.kind === 'image' && (
          <img
            src={material.localUrl}
            alt={material.title}
            className={styles.imgSheet}
            style={{ width: `${Math.round(zoom * 100)}%`, maxWidth: zoom <= 1 ? '760px' : 'none' }}
          />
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
    </div>
  );
}
