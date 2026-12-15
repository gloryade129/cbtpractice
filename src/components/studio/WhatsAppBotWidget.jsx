'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle, Send, X, ExternalLink, Sparkles } from 'lucide-react';
import { useCbt } from '@/context/CbtProvider';
import {
  CONTACT_EMAIL,
  CONTACT_WHATSAPP_DISPLAY,
  buildTrackedWhatsAppUrl,
} from '@/lib/contactConfig';
import styles from './WhatsAppBotWidget.module.css';

function detectCourse(pathname) {
  if (!pathname) return { courseId: '', courseCode: '' };
  if (pathname.includes('mcm201')) return { courseId: 'mcm201', courseCode: 'MCM201' };
  if (pathname.includes('ift211')) return { courseId: 'ift211', courseCode: 'IFT211' };
  if (pathname.includes('cos201')) return { courseId: 'cos201', courseCode: 'COS201' };
  return { courseId: '', courseCode: '' };
}

export default function WhatsAppBotWidget() {
  const pathname = usePathname() || '/';
  const { user, openFeedbackModal } = useCbt();
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [trackingCode, setTrackingCode] = useState('');
  const [customWaUrl, setCustomWaUrl] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: 'Hi! I am the Unilorin CBT Assistant. Pick a quick topic below or send a tracked message — every message gets an instant automated reply + logs directly for Glory (+234 916 804 7236).',
    },
  ]);

  // Hide inside timed CBT mock exams so exam focus stays 100% distraction-free
  if (pathname.endsWith('/mock') || pathname.startsWith('/admin')) {
    return null;
  }

  const { courseId, courseCode } = detectCourse(pathname);
  const waHref =
    customWaUrl ||
    buildTrackedWhatsAppUrl({
      courseCode,
      trackingCode,
      message: text.trim() || undefined,
    });

  const sendTrackedMessage = async (rawMsg) => {
    const cleanMsg = String(rawMsg || '').trim();
    if (!cleanMsg || busy) return;

    setMessages((prev) => [...prev, { role: 'user', text: cleanMsg }]);
    setText('');
    setBusy(true);

    try {
      const res = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: cleanMsg,
          phone: phone.trim(),
          name: user?.fullName || '',
          email: user?.email || '',
          courseId: courseId || null,
          courseCode,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (data?.trackingCode) {
        setTrackingCode(data.trackingCode);
      }
      if (data?.waDeepLink) {
        setCustomWaUrl(data.waDeepLink);
      }

      const statusNote = data?.greenApiSent
        ? `Sent automated reply to WhatsApp (+${phone.replace(/\D/g, '')}) & notified Glory.`
        : `Tracked (#${data?.trackingCode || 'UIL-CBT'}) & emailed to Glory (${CONTACT_EMAIL}). Tap green button below to continue in WhatsApp.`;

      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: data?.botPreview || 'Thanks! Your tracked message has been logged.',
          meta: statusNote,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: `Could not reach server, but you can still tap "Continue on WhatsApp (${CONTACT_WHATSAPP_DISPLAY})" below with your tracked site tag.`,
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendTrackedMessage(text);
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
          <span className={styles.fabLabel}>CBT Help Bot</span>
        </button>
      ) : (
        <section className={styles.drawer} aria-label="WhatsApp Support Chatbot">
          <div className={styles.drawerHead}>
            <div className={styles.headLeft}>
              <span className={styles.waDot} aria-hidden="true" />
              <div>
                <h2 className={styles.headTitle}>Unilorin CBT Bot</h2>
                <p className={styles.headSub}>
                  {trackingCode ? `Tracked Session: #${trackingCode}` : `WhatsApp: ${CONTACT_WHATSAPP_DISPLAY}`}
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

          <div className={styles.thread}>
            {messages.map((m, idx) => (
              <div key={idx} className={m.role === 'user' ? styles.bubbleUser : styles.bubbleBot}>
                <div>{m.text}</div>
                {m.meta && <span className={styles.trackTag}>{m.meta}</span>}
              </div>
            ))}
          </div>

          <div className={styles.quickRow} aria-label="Quick help prompts">
            <button
              type="button"
              onClick={() => sendTrackedMessage('1 - Send study links and built-in PDFs')}
              className={styles.quickChip}
            >
              Study PDFs
            </button>
            <button
              type="button"
              onClick={() => sendTrackedMessage('2 - Request a new course or material')}
              className={styles.quickChip}
            >
              Request Course
            </button>
            <button
              type="button"
              onClick={() => sendTrackedMessage('4 - Speak directly with Glory')}
              className={styles.quickChip}
            >
              Ask Glory
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openFeedbackModal({ courseId: courseId || null, courseCode: courseCode || 'Portal', activityType: 'Support Bot' });
              }}
              className={styles.quickChip}
            >
              <Sparkles size={10} style={{ verticalAlign: 'middle', marginRight: '3px' }} />
              Feedback
            </button>
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Your WhatsApp No. (optional, e.g. 0916...)"
              aria-label="Your WhatsApp number (optional)"
              className={styles.input}
            />
            <div className={styles.sendRow}>
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Ask a question or request help..."
                aria-label="Message to CBT support bot"
                className={styles.input}
              />
              <button type="submit" disabled={busy || !text.trim()} className={styles.sendBtn}>
                <Send size={13} />
                <span>{busy ? '...' : 'Send'}</span>
              </button>
            </div>
          </form>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.waContinue}
          >
            <span>Continue on WhatsApp ({CONTACT_WHATSAPP_DISPLAY})</span>
            <ExternalLink size={12} />
          </a>

          <div className={styles.contactFoot}>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            <span>Tag: [UIL-CBT{trackingCode ? ` #${trackingCode}` : ''}]</span>
          </div>
        </section>
      )}
    </div>
  );
}
