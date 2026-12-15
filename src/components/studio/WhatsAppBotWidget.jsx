'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  MessageCircle,
  Send,
  X,
  ExternalLink,
  Upload,
  Check,
  Sparkles,
  BookOpen,
  Users,
} from 'lucide-react';
import { useCbt } from '@/context/CbtProvider';
import {
  CONTACT_EMAIL,
  CONTACT_WHATSAPP_DISPLAY,
  WHATSAPP_GROUP_NAME,
  buildTrackedWhatsAppUrl,
  getWhatsAppGroupUrl,
} from '@/lib/contactConfig';
import styles from './WhatsAppBotWidget.module.css';

function detectCourse(pathname) {
  if (!pathname) return { courseId: '', courseCode: '' };
  if (pathname.includes('mcm201')) return { courseId: 'mcm201', courseCode: 'MCM201' };
  if (pathname.includes('ift211')) return { courseId: 'ift211', courseCode: 'IFT211' };
  if (pathname.includes('cos201')) return { courseId: 'cos201', courseCode: 'COS201' };
  return { courseId: '', courseCode: '' };
}

function resolveLocalBotReply(rawMsg, { courseId, courseCode }) {
  const q = String(rawMsg || '').trim().toLowerCase();

  if (/\b(group|community|whatsapp\s*group|join)\b/.test(q)) {
    return {
      matched: true,
      text: `Join the official ${WHATSAPP_GROUP_NAME} WhatsApp group to get instant exam updates, newly uploaded CBT/Written courses, and help from coursemates.`,
      actions: [
        {
          label: 'Join WhatsApp Support Group ↗',
          href: getWhatsAppGroupUrl(),
          external: true,
          kind: 'whatsapp',
        },
        { label: 'Upload Course Materials', href: '/submit' },
      ],
    };
  }

  if (
    /\b(upload|class\s*rep|rep|submit|drive|document|photo|picture|image|send material|new course|add course)\b/.test(
      q
    )
  ) {
    return {
      matched: true,
      text: 'Class Reps & students can upload pictures, PDFs, Word docs (.doc/.docx), slides, or Google Drive links for BOTH CBT and Written courses — no sign-in needed.',
      actions: [
        { label: 'Open Upload Form →', href: '/submit', kind: 'primary' },
        { label: 'Copy Class Rep Link', actionType: 'copySubmit' },
      ],
    };
  }

  if (/\b(written|theory|essay|long\s*question|marking\s*scheme|past\s*question)\b/.test(q)) {
    const focus = courseId || 'cos201';
    return {
      matched: true,
      text: 'We now support Written / Theory Exams too! Practice structured essay questions with expandable Model Answers & interactive Key-Point Marking Checklists, or submit your own written course materials.',
      actions: [
        {
          label: `Practice ${(courseCode || 'COS201')} Written Theory →`,
          href: `/course/${focus}/theory`,
          kind: 'primary',
        },
        { label: 'Upload Written Course', href: '/submit' },
      ],
    };
  }

  if (/\b(cos\s*201|cos201|java|programming|python|oop)\b/.test(q)) {
    return {
      matched: true,
      text: 'COS 201 (Computer Programming I) includes 5 study modules, Part 1 & Part 2 built-in PDFs, 175 CBT questions (Set A, Set B & Mix A+B), plus Written Theory questions.',
      actions: [
        { label: 'Open COS 201 Hub', href: '/cos201', kind: 'primary' },
        { label: 'Read Notes', href: '/course/cos201/notes' },
        { label: 'Original PDFs', href: '/course/cos201/materials' },
        { label: 'Written Theory', href: '/course/cos201/theory' },
      ],
    };
  }

  if (/\b(ift\s*211|ift211|digital|logic|gate|boolean|k-?map|flip)\b/.test(q)) {
    return {
      matched: true,
      text: 'UIL-IFT 211 (Digital Logic Design) includes 5 chapters, the bundled PDF reader, SVG logic gate & circuit diagrams, 175 CBT questions, plus Written Theory questions.',
      actions: [
        { label: 'Open IFT 211 Hub', href: '/ift211', kind: 'primary' },
        { label: 'Read Notes', href: '/course/ift211/notes' },
        { label: 'Original PDF', href: '/course/ift211/materials' },
        { label: 'Written Theory', href: '/course/ift211/theory' },
      ],
    };
  }

  if (/\b(mcm\s*201|mcm201|group|mass\s*comm|conflict)\b/.test(q)) {
    return {
      matched: true,
      text: 'UIL-MCM 201 (Group Communication) includes handwritten class notes, embedded Drive lecture docs, 210 CBT questions, and Written Theory questions.',
      actions: [
        { label: 'Open MCM 201 Hub', href: '/mcm201', kind: 'primary' },
        { label: 'Read Notes', href: '/course/mcm201/notes' },
        { label: 'Handwritten & Docs', href: '/course/mcm201/materials' },
        { label: 'Written Theory', href: '/course/mcm201/theory' },
      ],
    };
  }

  if (/\b(pdf|notes?|materials?|study|drill|mock|practice)\b/.test(q)) {
    const cid = courseId || 'cos201';
    return {
      matched: true,
      text: 'You can study notes directly with search & Night Mode, read original PDFs right inside the browser without leaving the app, or run CBT drills & Written Theory sessions.',
      actions: [
        { label: `Open ${(courseCode || 'COS201')} PDFs →`, href: `/course/${cid}/materials`, kind: 'primary' },
        { label: 'Read Notes', href: `/course/${cid}/notes` },
        { label: 'Written Theory', href: `/course/${cid}/theory` },
        { label: '45-Q Mock', href: `/course/${cid}/mock` },
      ],
    };
  }

  if (/\b(feedback|rate|rating|review|suggest)\b/.test(q)) {
    return {
      matched: true,
      text: 'We read every rating and suggestion! Open the quick feedback form below — it sends straight to Glory’s email.',
      actions: [{ label: 'Open Feedback Form →', actionType: 'feedback', kind: 'primary' }],
    };
  }

  if (/\b(login|sign\s*in|sign\s*up|account|password|leaderboard|rank|night|dark)\b/.test(q)) {
    return {
      matched: true,
      text: 'Sign in with your name and email to unlock all courses, sync progress across devices, and appear on the Coursemate Leaderboard. Use the Moon button in the top bar anytime for Night Study Mode.',
      actions: [
        { label: 'Sign In / Create Account', actionType: 'auth', kind: 'primary' },
        { label: 'Leaderboard', href: courseId ? `/leaderboard?course=${courseId}` : '/leaderboard' },
      ],
    };
  }

  return {
    matched: false,
    text: 'I can log this directly for Glory (sends an instant email to adeniranglory129@gmail.com + a tracked #UIL-CBT WhatsApp reference), or you can jump straight to WhatsApp below.',
    actions: [
      { label: 'Send to Glory (Email + Tracked ID)', actionType: 'escalate', kind: 'primary' },
      { label: 'Open Upload Form (/submit)', href: '/submit' },
    ],
  };
}

export default function WhatsAppBotWidget() {
  const pathname = usePathname() || '/';
  const { user, openFeedbackModal, setAuthModalOpen } = useCbt();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [phone, setPhone] = useState('');
  const [pendingQuery, setPendingQuery] = useState('');
  const [showEscalate, setShowEscalate] = useState(false);
  const [busy, setBusy] = useState(false);
  const [copiedSubmit, setCopiedSubmit] = useState(false);
  const [trackingCode, setTrackingCode] = useState('');
  const [customWaUrl, setCustomWaUrl] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: 'Hi! Ask me for COS 201 / IFT 211 / MCM 201 notes, PDFs, Written Theory practice, or tap below to upload materials as a Class Rep.',
      actions: [
        { label: 'Upload Course Materials', href: '/submit', kind: 'primary' },
        { label: 'COS 201 Hub', href: '/cos201' },
        { label: 'Written Theory Practice', href: '/course/cos201/theory' },
      ],
    },
  ]);

  const threadEndRef = useRef(null);

  const isHiddenRoute = pathname.endsWith('/mock') || pathname.startsWith('/admin');

  // Lock background scroll on mobile bottom sheet & close on Escape
  useEffect(() => {
    if (!open || isHiddenRoute || typeof window === 'undefined') return undefined;
    const isNarrow = window.innerWidth <= 680;
    const savedY = window.scrollY;
    if (isNarrow) {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.top = `-${savedY}px`;
      document.body.style.left = '0';
      document.body.style.right = '0';
      document.body.style.width = '100%';
      document.body.style.overflow = 'hidden';
      window.__lenis?.stop();
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      if (isNarrow) {
        document.documentElement.style.overflow = '';
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.left = '';
        document.body.style.right = '';
        document.body.style.width = '';
        document.body.style.overflow = '';
        window.scrollTo(0, savedY);
        window.__lenis?.start();
      }
      window.removeEventListener('keydown', onKey);
    };
  }, [open, isHiddenRoute]);

  // Smooth auto-scroll to newest chat bubble
  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    });
    return () => cancelAnimationFrame(raf);
  }, [messages, showEscalate, open]);

  if (isHiddenRoute) {
    return null;
  }

  const { courseId, courseCode } = detectCourse(pathname);
  const waHref =
    customWaUrl ||
    buildTrackedWhatsAppUrl({
      courseCode,
      trackingCode,
      message: pendingQuery || undefined,
    });

  const copyClassRepLink = async () => {
    if (typeof window === 'undefined') return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/submit`);
      setCopiedSubmit(true);
      setTimeout(() => setCopiedSubmit(false), 2400);
    } catch {
      setCopiedSubmit(false);
    }
  };

  const handleUserQuery = (rawMsg) => {
    const clean = String(rawMsg || '').trim();
    if (!clean) return;
    setPendingQuery(clean);
    setText('');

    const reply = resolveLocalBotReply(clean, { courseId, courseCode, user });
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: clean },
      { role: 'bot', text: reply.text, actions: reply.actions },
    ]);
    if (!reply.matched) {
      setShowEscalate(true);
    }
  };

  const handleSendToGlory = async (e) => {
    e?.preventDefault();
    if (busy) return;
    const finalMsg = (pendingQuery || text || 'Need assistance on Unilorin CBT & Exam Prep').trim();
    setBusy(true);

    try {
      const res = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: finalMsg,
          phone: phone.trim(),
          name: user?.fullName || '',
          email: user?.email || '',
          courseId: courseId || null,
          courseCode,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (data?.trackingCode) setTrackingCode(data.trackingCode);
      if (data?.waDeepLink) setCustomWaUrl(data.waDeepLink);
      setShowEscalate(false);

      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: data?.greenApiSent
            ? `Sent to Glory & replied on your WhatsApp (+${phone.replace(/\D/g, '')}) with Ref #${
                data.trackingCode
              }.`
            : `Logged & emailed to Glory (${CONTACT_EMAIL}) with Tracking Ref #${
                data?.trackingCode || 'UIL-CBT'
              }. You can also tap below to open WhatsApp directly with your tracking tag.`,
          actions: [
            {
              label: `Continue on WhatsApp (${CONTACT_WHATSAPP_DISPLAY}) →`,
              href: data?.waDeepLink || waHref,
              external: true,
              kind: 'whatsapp',
            },
          ],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: `Tap below to message Glory directly on WhatsApp (${CONTACT_WHATSAPP_DISPLAY}) with your tracked tag.`,
          actions: [
            {
              label: `Open WhatsApp (${CONTACT_WHATSAPP_DISPLAY}) →`,
              href: waHref,
              external: true,
              kind: 'whatsapp',
            },
          ],
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.wrap} data-no-overflow>
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={styles.fab}
          aria-label="Open WhatsApp support chatbot"
        >
          <span className={styles.waDot} aria-hidden="true" />
          <MessageCircle size={17} aria-hidden="true" />
          <span className={styles.fabLabel}>Study Bot &amp; Help</span>
        </button>
      ) : (
        <div
          className={styles.mobileBackdrop}
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <section
            className={styles.drawer}
            aria-label="WhatsApp Support Chatbot"
            data-lenis-prevent
          >
            <div className={styles.drawerHead}>
              <div className={styles.headLeft}>
                <span className={styles.waDot} aria-hidden="true" />
                <div>
                  <h2 className={styles.headTitle}>Study &amp; WhatsApp Assistant</h2>
                  <p className={styles.headSub}>
                    {trackingCode
                      ? `Tracked Session: #${trackingCode}`
                      : `WhatsApp: ${CONTACT_WHATSAPP_DISPLAY}`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className={styles.iconBtn}
                aria-label="Close support bot"
              >
                <X size={15} />
              </button>
            </div>

            <div className={styles.groupBanner}>
              <div className={styles.groupBannerInfo}>
                <img
                  src="/whatsapp-group-logo.jpg"
                  alt="UIL PREP Support"
                  className={styles.groupBannerLogo}
                />
                <span>{WHATSAPP_GROUP_NAME}</span>
              </div>
              <a
                href={getWhatsAppGroupUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.groupBannerLink}
              >
                <span>Join Group</span>
                <ExternalLink size={11} />
              </a>
            </div>

            <div
              className={styles.thread}
              data-lenis-prevent
              onWheel={(e) => e.stopPropagation()}
            >
              {messages.map((m, idx) =>
                m.role === 'user' ? (
                  <div key={idx} className={styles.bubbleUser}>
                    {m.text}
                  </div>
                ) : (
                  <div key={idx} className={styles.msgBot}>
                    <div className={styles.bubbleBot}>{m.text}</div>
                    {m.actions?.length > 0 && (
                      <div className={styles.msgActions}>
                        {m.actions.map((act, aIdx) => {
                          const cls = [
                            styles.actionBtn,
                            act.kind === 'primary' ? styles.actionPrimary : '',
                            act.kind === 'whatsapp' ? styles.actionWhatsApp : '',
                          ]
                            .filter(Boolean)
                            .join(' ');

                          if (act.href && act.external) {
                            return (
                              <a
                                key={aIdx}
                                href={act.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={cls}
                              >
                                <span>{act.label}</span>
                                <ExternalLink size={11} />
                              </a>
                            );
                          }
                          if (act.href) {
                            return (
                              <Link
                                key={aIdx}
                                href={act.href}
                                onClick={() => setOpen(false)}
                                className={cls}
                              >
                                <span>{act.label}</span>
                              </Link>
                            );
                          }
                          return (
                            <button
                              key={aIdx}
                              type="button"
                              className={cls}
                              onClick={() => {
                                if (act.actionType === 'copySubmit') copyClassRepLink();
                                if (act.actionType === 'feedback') {
                                  setOpen(false);
                                  openFeedbackModal({
                                    courseId: courseId || null,
                                    courseCode: courseCode || 'Portal',
                                    activityType: 'Assistant',
                                  });
                                }
                                if (act.actionType === 'auth') {
                                  setOpen(false);
                                  setAuthModalOpen(true);
                                }
                                if (act.actionType === 'escalate') {
                                  setShowEscalate(true);
                                }
                              }}
                            >
                              {act.actionType === 'copySubmit' && copiedSubmit ? (
                                <>
                                  <Check size={11} />
                                  <span>Copied /submit Link!</span>
                                </>
                              ) : (
                                <span>{act.label}</span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )
              )}
              <div ref={threadEndRef} />
            </div>

            <div className={styles.quickRow} aria-label="Quick help prompts">
              <button
                type="button"
                onClick={() => handleUserQuery('Join WhatsApp Support Group')}
                className={styles.quickChip}
              >
                <Users size={10} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                WhatsApp Group
              </button>
              <button
                type="button"
                onClick={() => handleUserQuery('Upload course materials as Class Rep')}
                className={styles.quickChip}
              >
                <Upload size={10} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                Upload Material
              </button>
              <button
                type="button"
                onClick={() => handleUserQuery('Written and theory exam practice')}
                className={styles.quickChip}
              >
                <BookOpen size={10} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                Written Exams
              </button>
              <button
                type="button"
                onClick={() => handleUserQuery('Study PDFs and notes')}
                className={styles.quickChip}
              >
                Study PDFs
              </button>
              <button
                type="button"
                onClick={() => handleUserQuery('Ask Glory directly on WhatsApp')}
                className={styles.quickChip}
              >
                Ask Glory
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openFeedbackModal({
                    courseId: courseId || null,
                    courseCode: courseCode || 'Portal',
                    activityType: 'Support Bot',
                  });
                }}
                className={styles.quickChip}
              >
                <Sparkles size={10} style={{ verticalAlign: 'middle', marginRight: '3px' }} />
                Feedback
              </button>
            </div>

            {showEscalate && (
              <form onSubmit={handleSendToGlory} className={styles.escalateBox}>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Optional: Your WhatsApp No. (e.g. 0916...)"
                  aria-label="Your WhatsApp number (optional)"
                  className={styles.input}
                />
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="submit"
                    disabled={busy}
                    className="btn-primary btn-sm"
                    style={{ flex: 1, justifyContent: 'center' }}
                  >
                    {busy ? 'Sending...' : 'Send Tracked Alert to Glory →'}
                  </button>
                  <button
                    type="button"
                    className="btn-secondary btn-sm"
                    onClick={() => setShowEscalate(false)}
                  >
                    Hide
                  </button>
                </div>
              </form>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleUserQuery(text);
              }}
              className={styles.form}
            >
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Ask anything (PDFs, Written, Upload)..."
                aria-label="Ask the study assistant"
                className={styles.input}
              />
              <button type="submit" disabled={!text.trim()} className={styles.sendBtn}>
                <Send size={13} />
                <span>Send</span>
              </button>
            </form>

            <div className={styles.contactFoot}>
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              <a href={waHref} target="_blank" rel="noopener noreferrer">
                WhatsApp {CONTACT_WHATSAPP_DISPLAY} ↗
              </a>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
