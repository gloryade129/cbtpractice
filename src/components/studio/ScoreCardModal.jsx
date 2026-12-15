'use client';

import { useEffect, useState } from 'react';
import { Download, Share2, X } from 'lucide-react';
import styles from './ScoreCardModal.module.css';

function renderScoreCardPng({
  courseCode,
  courseTitle,
  score,
  total,
  pct,
  activityLabel,
  studentName,
}) {
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f2f2f0';
  ctx.fillRect(0, 0, 1080, 1350);

  ctx.strokeStyle = '#171717';
  ctx.lineWidth = 6;
  ctx.strokeRect(48, 48, 984, 1254);

  ctx.fillStyle = '#ff4d00';
  ctx.fillRect(48, 48, 984, 18);

  ctx.fillStyle = '#6f6f6d';
  ctx.font = '600 24px monospace';
  ctx.fillText('UNIVERSITY OF ILORIN • CBT PRACTICE', 96, 136);

  ctx.fillStyle = '#171717';
  ctx.font = '700 68px Inter, Arial, sans-serif';
  ctx.fillText(courseCode || 'CBT', 96, 232);

  ctx.fillStyle = '#4a4a48';
  ctx.font = '400 32px Georgia, serif';
  ctx.fillText(String(courseTitle || '').slice(0, 44), 96, 286);

  ctx.strokeStyle = '#c8c8c4';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(96, 336);
  ctx.lineTo(984, 336);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(96, 390, 888, 430);
  ctx.strokeStyle = '#171717';
  ctx.lineWidth = 4;
  ctx.strokeRect(96, 390, 888, 430);

  ctx.fillStyle = '#ff4d00';
  ctx.font = '700 24px monospace';
  ctx.fillText(String(activityLabel || 'TIMED CBT MOCK').toUpperCase(), 144, 462);

  ctx.fillStyle = '#171717';
  ctx.font = '700 180px monospace';
  ctx.fillText(`${pct}%`, 144, 650);

  ctx.fillStyle = '#4a4a48';
  ctx.font = '600 42px monospace';
  ctx.fillText(`${score} / ${total} CORRECT`, 144, 738);

  const passed = pct >= 85;
  ctx.fillStyle = passed ? '#0f8a48' : '#171717';
  ctx.fillRect(144, 876, 480, 74);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 26px monospace';
  ctx.fillText(passed ? '✓ MASTERY GATE PASSED' : 'KEEP PUSHING TO 85%+', 174, 922);

  ctx.fillStyle = '#171717';
  ctx.font = '600 34px Inter, Arial, sans-serif';
  ctx.fillText(`Scholar: ${studentName || 'Unilorin Student'}`, 96, 1052);

  ctx.strokeStyle = '#c8c8c4';
  ctx.beginPath();
  ctx.moveTo(96, 1140);
  ctx.lineTo(984, 1140);
  ctx.stroke();

  ctx.fillStyle = '#171717';
  ctx.font = '700 26px monospace';
  ctx.fillText('uilcbtpractice.netlify.app', 96, 1210);
  ctx.fillStyle = '#6f6f6d';
  ctx.font = '500 24px monospace';
  ctx.fillText('Read Notes • Drill • Pass', 96, 1252);

  return canvas.toDataURL('image/png');
}

export default function ScoreCardModal({
  open,
  onClose,
  courseId,
  courseCode,
  courseTitle,
  score,
  total,
  pct,
  activityLabel,
  studentName,
}) {
  const [dataUrl, setDataUrl] = useState('');

  useEffect(() => {
    if (!open) return;
    const url = renderScoreCardPng({
      courseCode,
      courseTitle,
      score,
      total,
      pct,
      activityLabel,
      studentName,
    });
    setDataUrl(url);
  }, [open, courseCode, courseTitle, score, total, pct, activityLabel, studentName]);

  if (!open) return null;

  const shareToWhatsApp = async () => {
    const shareText = `I just scored ${pct}% (${score}/${total}) on ${courseCode} (${activityLabel}) on Unilorin CBT Practice! Try it here: https://uilcbtpractice.netlify.app/${courseId}`;
    if (typeof navigator !== 'undefined' && navigator.share && dataUrl) {
      try {
        const blob = await (await fetch(dataUrl)).blob();
        const file = new File([blob], `${courseId}-score-${pct}pct.png`, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `${courseCode} CBT Score: ${pct}%`,
            text: shareText,
            files: [file],
          });
          return;
        }
      } catch {
        // Fallback to WhatsApp link
      }
    }
    window.open(
      `https://wa.me/?text=${encodeURIComponent(shareText)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-label="Shareable Score Card"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.modal}>
        <div className={styles.head}>
          <div>
            <span className="sr-meta">Status &amp; Group Share Card</span>
            <h3 style={{ margin: '4px 0 0', fontSize: '1.2rem' }}>{courseCode} Score Card</h3>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close score card"
          >
            <X size={16} />
          </button>
        </div>

        {dataUrl && (
          <div className={styles.previewWrap}>
            <img
              src={dataUrl}
              alt={`${courseCode} ${pct}% score card`}
              className={styles.previewImg}
            />
          </div>
        )}

        <div className={styles.actions}>
          {dataUrl && (
            <a
              href={dataUrl}
              download={`${courseId}-cbt-${pct}pct.png`}
              className="btn-secondary btn-sm"
            >
              <Download size={14} />
              <span>Download PNG</span>
            </a>
          )}
          <button type="button" onClick={shareToWhatsApp} className="btn-primary btn-sm">
            <Share2 size={14} />
            <span>Share on WhatsApp</span>
          </button>
        </div>
      </div>
    </div>
  );
}
