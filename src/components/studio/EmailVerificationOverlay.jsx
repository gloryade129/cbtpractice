'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  MailCheck,
  Send,
  ShieldAlert,
  LogOut,
  Edit3,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
  Users,
  ArrowRight,
  X,
} from 'lucide-react';
import { useCbt } from '@/context/CbtProvider';
import { WHATSAPP_GROUP_NAME, getWhatsAppGroupUrl } from '@/lib/contactConfig';
import styles from './EmailVerificationOverlay.module.css';

export default function EmailVerificationOverlay() {
  const pathname = usePathname() || '/';
  const {
    user,
    authLoading,
    verificationState,
    verifiedCelebrationOpen,
    closeVerifiedCelebration,
    sendVerificationCode,
    verifyEmailCode,
    signOut,
  } = useCbt();

  const [code, setCode] = useState('');
  const [editingEmail, setEditingEmail] = useState(false);
  const [newEmailInput, setNewEmailInput] = useState('');
  const [pendingTargetEmail, setPendingTargetEmail] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [busySend, setBusySend] = useState(false);
  const [busyVerify, setBusyVerify] = useState(false);
  const [errMsg, setErrMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const showCelebration =
    !authLoading &&
    Boolean(user) &&
    Boolean(user.emailVerified) &&
    Boolean(verifiedCelebrationOpen);

  const isBlocked =
    !authLoading &&
    Boolean(user) &&
    !user.emailVerified &&
    (verificationState?.forced || !pathname.endsWith('/mock'));

  const modalVisible = isBlocked || showCelebration;

  // Sync cooldown ticker cleanly
  useEffect(() => {
    if (verificationState?.lastSentAt) {
      const elapsed = Math.floor((Date.now() - verificationState.lastSentAt) / 1000);
      if (elapsed < 60) {
        setCooldown(60 - elapsed);
      }
      if (verificationState.justSignedUp && verificationState.lastSentOk) {
        setInfoMsg(`Check your email (${user?.email || ''}) — we just sent your 6-digit code.`);
      } else if (verificationState.justSignedUp && !verificationState.lastSentOk) {
        setErrMsg(
          verificationState.lastError ||
            'Account created, but we could not send the code yet. Click Send Code below or fix your email.'
        );
      }
    }
  }, [
    verificationState?.lastSentAt,
    verificationState?.justSignedUp,
    verificationState?.lastSentOk,
    verificationState?.lastError,
    user?.email,
  ]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = window.setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  // Lock background scroll completely when verification overlay or celebration modal is active
  useEffect(() => {
    if (!modalVisible || typeof window === 'undefined') return undefined;
    const savedY = window.scrollY;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${savedY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';
    window.__lenis?.stop();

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
    };
  }, [modalVisible]);

  if (pathname.startsWith('/admin')) return null;

  if (showCelebration && user) {
    const groupUrl = getWhatsAppGroupUrl();
    return (
      <div
        className={styles.backdrop}
        role="dialog"
        aria-modal="true"
        aria-labelledby="verifiedCommunityTitle"
        data-lenis-prevent
        onClick={(e) => {
          if (e.target === e.currentTarget) closeVerifiedCelebration();
        }}
      >
        <div className={styles.modal} data-lenis-prevent onWheel={(e) => e.stopPropagation()}>
          <div className={styles.celebrationTop}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
              <span className={styles.verifiedBadge}>
                <CheckCircle2 size={13} aria-hidden="true" />
                <span>EMAIL VERIFIED &bull; {user.email}</span>
              </span>
              <button
                type="button"
                onClick={closeVerifiedCelebration}
                aria-label="Close community prompt"
                className={styles.closeBtn}
              >
                <X size={16} />
              </button>
            </div>
            <h2 id="verifiedCommunityTitle" className={styles.title}>
              You&apos;re Verified &mdash; Join Our Support Community!
            </h2>
            <p className={styles.sub}>
              Thanks for confirming your email (and apologies if your code took a while earlier).
              Join our official WhatsApp community for course alerts, past questions, and quick exam
              support.
            </p>
          </div>

          <div className={styles.body}>
            <div className={styles.groupCard}>
              <img
                src="/whatsapp-group-logo.jpg"
                alt="UIL PREP Support Group Logo"
                className={styles.groupLogo}
              />
              <div>
                <div className={styles.groupKicker}>
                  <Users size={11} />
                  <span>{WHATSAPP_GROUP_NAME}</span>
                </div>
                <strong style={{ display: 'block', fontSize: '15px', marginBottom: '3px' }}>
                  Unilorin Student Exam Support Group
                </strong>
                <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                  Get notified first when new CBT &amp; Written courses, handouts, or Set B drops go live.
                </p>
              </div>
            </div>

            <a
              href={groupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.joinGroupBtn}
            >
              <span>Join WhatsApp Support Group</span>
              <ExternalLink size={15} />
            </a>

            <button
              type="button"
              onClick={closeVerifiedCelebration}
              className="btn-secondary"
              style={{ width: '100%', justifyContent: 'center' }}
            >
              <span>Start Studying Now</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isBlocked || !user) return null;

  const activeEmail = pendingTargetEmail || user.email;

  const handleSendCode = async (overrideEmail = '') => {
    if (busySend) return;
    setErrMsg('');
    setInfoMsg('');
    setBusySend(true);
    const res = await sendVerificationCode({ newEmail: overrideEmail });
    setBusySend(false);
    if (!res.ok) {
      setErrMsg(res.error || 'Could not send code right now.');
      if (res.retryAfterSec) setCooldown(res.retryAfterSec);
      return;
    }
    if (res.alreadyVerified) {
      window.location.reload();
      return;
    }
    if (overrideEmail) {
      setPendingTargetEmail(res.targetEmail || overrideEmail);
      setEditingEmail(false);
    }
    setCooldown(res.resendAfterSec || 60);
    setInfoMsg(`Verification code sent to ${res.targetEmail || activeEmail}. Check your inbox or spam folder.`);
  };

  const handleChangeEmailSubmit = async (e) => {
    e.preventDefault();
    const cleaned = newEmailInput.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setErrMsg('Please enter a valid email address.');
      return;
    }
    await handleSendCode(cleaned);
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    if (busyVerify) return;
    const digits = code.replace(/\D/g, '');
    if (digits.length !== 6) {
      setErrMsg('Please enter all 6 digits from your email.');
      return;
    }
    setErrMsg('');
    setBusyVerify(true);
    const res = await verifyEmailCode({
      code: digits,
      newEmail: pendingTargetEmail || '',
    });
    setBusyVerify(false);
    if (!res.ok) {
      setErrMsg(res.error || 'Verification failed.');
      return;
    }
    setCode('');
    setPendingTargetEmail('');
  };

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="verifyEmailBlockingTitle"
      data-lenis-prevent
    >
      <div className={styles.modal} data-lenis-prevent onWheel={(e) => e.stopPropagation()}>
        <div className={styles.topBand}>
          <span className={styles.badge}>
            <ShieldAlert size={13} aria-hidden="true" />
            <span>
              {verificationState?.justSignedUp
                ? 'STEP 3 OF 3 • VERIFY YOUR EMAIL'
                : 'EMAIL VERIFICATION REQUIRED'}
            </span>
          </span>
          <h2 id="verifyEmailBlockingTitle" className={styles.title}>
            {verificationState?.justSignedUp
              ? 'Check Your Email for Your Code'
              : 'Verify Your Account Email to Continue'}
          </h2>
          <p className={styles.sub}>
            {verificationState?.justSignedUp
              ? 'Enter the 6-digit code we sent to finish activating your account.'
              : 'We are confirming all student emails so leaderboard updates, feedback replies, and password recovery actually reach you. Your saved study progress & scores stay 100% intact.'}
          </p>
        </div>

        <div className={styles.body}>
          <div className={styles.emailBox}>
            <div>
              <span className={styles.emailLabel}>
                {pendingTargetEmail ? 'Verifying New Email Address' : 'Registered Account Email'}
              </span>
              <div className={styles.emailValue}>{activeEmail}</div>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingEmail((v) => !v);
                setNewEmailInput(activeEmail);
                setErrMsg('');
              }}
              className={styles.editEmailBtn}
            >
              <Edit3 size={12} />
              <span>{editingEmail ? 'Cancel' : 'Wrong Email?'}</span>
            </button>
          </div>

          {editingEmail && (
            <form onSubmit={handleChangeEmailSubmit} className={styles.fixForm}>
              <label htmlFor="fix-email-input" className={styles.fieldLabel}>
                Enter Your Real Email (Preserves Your Progress)
              </label>
              <div className={styles.fixRow}>
                <input
                  id="fix-email-input"
                  type="email"
                  required
                  value={newEmailInput}
                  onChange={(e) => setNewEmailInput(e.target.value)}
                  placeholder="your.real.email@gmail.com"
                  className={styles.input}
                />
                <button type="submit" disabled={busySend} className="btn-primary btn-sm">
                  <Send size={13} />
                  <span>{busySend ? 'Sending...' : 'Send Code'}</span>
                </button>
              </div>
            </form>
          )}

          <div className={styles.sendRow}>
            <button
              type="button"
              disabled={busySend || cooldown > 0}
              onClick={() => handleSendCode(pendingTargetEmail || '')}
              className="btn-secondary btn-sm"
            >
              <RefreshCw size={13} />
              <span>
                {busySend
                  ? 'Sending Code...'
                  : cooldown > 0
                  ? `Resend Code in ${cooldown}s`
                  : verificationState?.lastSentAt || pendingTargetEmail
                  ? 'Resend 6-Digit Code'
                  : 'Send 6-Digit Code to Email'}
              </span>
            </button>
            <span className={styles.expiryHint}>Valid for 15 minutes</span>
          </div>

          {infoMsg && (
            <div className={styles.infoBox}>
              <MailCheck size={15} />
              <span>{infoMsg}</span>
            </div>
          )}

          {errMsg && <p className={styles.errorBox}>{errMsg}</p>}

          <form onSubmit={handleVerifySubmit} className={styles.otpForm}>
            <label htmlFor="blocking-otp-input" className={styles.fieldLabel}>
              Enter 6-Digit Verification Code
            </label>
            <input
              id="blocking-otp-input"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              required
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              className={styles.otpInput}
            />
            <button type="submit" disabled={busyVerify} className={`btn-primary ${styles.verifyBtn}`}>
              <CheckCircle2 size={15} />
              <span>{busyVerify ? 'Verifying Code...' : 'Verify Email & Continue →'}</span>
            </button>
          </form>
        </div>

        <div className={styles.footer}>
          <span className={styles.signedAs}>Signed in as {user.fullName}</span>
          <button type="button" onClick={signOut} className={styles.signOutBtn}>
            <LogOut size={12} />
            <span>Sign Out / Switch Account</span>
          </button>
        </div>
      </div>
    </div>
  );
}
