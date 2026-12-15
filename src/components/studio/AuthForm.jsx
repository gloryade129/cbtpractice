'use client';

import { useState } from 'react';
import {
  LogIn,
  UserPlus,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  MailCheck,
} from 'lucide-react';
import { useCbt } from '@/context/CbtProvider';
import styles from './AuthForm.module.css';

function PasswordField({
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
  minLength = 6,
  required = true,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <label className={styles.field}>
      <span className={styles.fieldLabel}>{label}</span>
      <div className={styles.passwordWrap}>
        <input
          type={visible ? 'text' : 'password'}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`${styles.input} ${styles.passwordInput}`}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? `Hide ${label}` : `Show ${label}`}
          aria-pressed={visible}
          className={styles.eyeBtn}
          title={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </label>
  );
}

function getPasswordStrength(pw) {
  if (!pw) return { label: '', level: 0 };
  if (pw.length < 6) return { label: 'Too short (min 6 chars)', level: 1 };
  let score = 1;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  if (score <= 1) return { label: 'Weak', level: 1 };
  if (score === 2) return { label: 'Fair', level: 2 };
  if (score === 3) return { label: 'Good', level: 3 };
  return { label: 'Strong', level: 4 };
}

export default function AuthForm({
  defaultTab = 'signup',
  heading,
  subheading,
  onSuccess,
}) {
  const { signIn, signUp, applyAuthenticatedReset } = useCbt();

  const [tab, setTab] = useState(defaultTab);
  const [signupStep, setSignupStep] = useState(1); // 1 = Details, 2 = Password & Confirm, (3 = EmailVerificationOverlay)
  const [forgotMode, setForgotMode] = useState(false);
  const [resetStep, setResetStep] = useState(1); // 1 = Send Code, 2 = Code & New Password

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetCode, setResetCode] = useState('');

  const [busy, setBusy] = useState(false);
  const [errMsg, setErrMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [suggestSignIn, setSuggestSignIn] = useState(false);

  const resetMessages = () => {
    setErrMsg('');
    setInfoMsg('');
    setSuggestSignIn(false);
  };

  const switchTab = (nextTab) => {
    setTab(nextTab);
    setForgotMode(false);
    setResetStep(1);
    setSignupStep(1);
    resetMessages();
  };

  const handleSignupNext = async (e) => {
    e.preventDefault();
    resetMessages();
    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      setErrMsg('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrMsg('Please enter a valid email address so we can send your verification code.');
      return;
    }

    setBusy(true);
    try {
      const res = await fetch('/api/auth/check-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail }),
      });
      const data = await res.json().catch(() => ({}));
      setBusy(false);

      if (!res.ok) {
        setErrMsg(data?.error || 'Could not validate email.');
        return;
      }
      if (data.exists) {
        setErrMsg('An account already exists with this email.');
        setSuggestSignIn(true);
        return;
      }
      setEmail(cleanEmail);
      setSignupStep(2);
    } catch {
      setBusy(false);
      setErrMsg('Network error checking email. Please try again.');
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    resetMessages();

    if (password.length < 6) {
      setErrMsg('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrMsg('Passwords do not match. Please double-check both fields.');
      return;
    }

    setBusy(true);
    const res = await signUp({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      password,
      confirmPassword,
    });
    setBusy(false);

    if (res?.error) {
      setErrMsg(res.error);
      return;
    }

    setPassword('');
    setConfirmPassword('');
    if (onSuccess) onSuccess();
  };

  const handleSignInSubmit = async (e) => {
    e.preventDefault();
    resetMessages();
    setBusy(true);
    const res = await signIn({
      email: email.trim().toLowerCase(),
      password,
    });
    setBusy(false);

    if (res?.error) {
      setErrMsg(res.error);
      return;
    }
    setPassword('');
    if (onSuccess) onSuccess();
  };

  const handleForgotSendCode = async (e) => {
    e.preventDefault();
    resetMessages();
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrMsg('Please enter the email address on your account.');
      return;
    }

    setBusy(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail }),
      });
      const data = await res.json().catch(() => ({}));
      setBusy(false);

      if (!res.ok) {
        setErrMsg(data?.error || 'Could not send reset code.');
        return;
      }
      setEmail(cleanEmail);
      setResetStep(2);
      setInfoMsg(`6-digit reset code sent to ${cleanEmail}. Check your inbox.`);
    } catch {
      setBusy(false);
      setErrMsg('Network error sending reset code.');
    }
  };

  const handleResetConfirm = async (e) => {
    e.preventDefault();
    resetMessages();
    const cleanCode = resetCode.replace(/\D/g, '');
    if (cleanCode.length !== 6) {
      setErrMsg('Please enter the 6-digit code from your email.');
      return;
    }
    if (password.length < 6) {
      setErrMsg('New password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrMsg('Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          code: cleanCode,
          newPassword: password,
          confirmPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      setBusy(false);

      if (!res.ok) {
        setErrMsg(data?.error || 'Could not reset password.');
        return;
      }
      applyAuthenticatedReset(data.user, data.progress);
      setPassword('');
      setConfirmPassword('');
      setResetCode('');
      if (onSuccess) onSuccess();
    } catch {
      setBusy(false);
      setErrMsg('Network error resetting password.');
    }
  };

  const strength = getPasswordStrength(password);
  const passwordsMatch = Boolean(confirmPassword) && password === confirmPassword;
  const passwordsMismatch = Boolean(confirmPassword) && password !== confirmPassword;

  return (
    <div className={styles.wrap}>
      {heading && <h2 className={styles.heading}>{heading}</h2>}
      {subheading && <p className={styles.sub}>{subheading}</p>}

      <div className={styles.tabRow} role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'signup'}
          className={`${styles.tabBtn} ${tab === 'signup' ? styles.tabActive : ''}`}
          onClick={() => switchTab('signup')}
        >
          Create Account
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'signin'}
          className={`${styles.tabBtn} ${tab === 'signin' ? styles.tabActive : ''}`}
          onClick={() => switchTab('signin')}
        >
          Sign In
        </button>
      </div>

      {tab === 'signup' && (
        <>
          {/* 3-Step Indicator */}
          <div className={styles.stepper} aria-label="Create account steps">
            <div className={`${styles.stepItem} ${signupStep >= 1 ? styles.stepActive : ''}`}>
              <span>01</span>
              <span>Details</span>
            </div>
            <div className={`${styles.stepItem} ${signupStep >= 2 ? styles.stepActive : ''}`}>
              <span>02</span>
              <span>Password</span>
            </div>
            <div className={styles.stepItem}>
              <span>03</span>
              <span>Verify Email</span>
            </div>
          </div>

          {signupStep === 1 ? (
            <form onSubmit={handleSignupNext} className={styles.form}>
              <label className={styles.field}>
                <span className={styles.fieldLabel}>Full Name</span>
                <input
                  type="text"
                  required
                  minLength={2}
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Aisha Bello"
                  className={styles.input}
                />
              </label>

              <label className={styles.field}>
                <span className={styles.fieldLabel}>Email Address (We&apos;ll send a 6-digit code)</span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@gmail.com"
                  className={styles.input}
                />
              </label>

              {errMsg && (
                <div className={styles.errRow}>
                  <p className={styles.error}>{errMsg}</p>
                  {suggestSignIn && (
                    <button
                      type="button"
                      onClick={() => {
                        setTab('signin');
                        resetMessages();
                      }}
                      className={styles.inlineActionBtn}
                    >
                      Switch to Sign In &rarr;
                    </button>
                  )}
                </div>
              )}

              <button type="submit" className={`btn-primary ${styles.submitBtn}`} disabled={busy}>
                <span>{busy ? 'Checking Email...' : 'Continue to Password'}</span>
                <ArrowRight size={15} />
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignupSubmit} className={styles.form}>
              <div className={styles.summaryPill}>
                <span>
                  <strong>{fullName}</strong> • {email}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSignupStep(1);
                    resetMessages();
                  }}
                  className={styles.editLink}
                >
                  Edit
                </button>
              </div>

              <PasswordField
                label="Create Password"
                value={password}
                onChange={setPassword}
                placeholder="At least 6 characters"
                autoComplete="new-password"
              />

              {password && (
                <div className={styles.strengthRow}>
                  <div className={styles.strengthTrack}>
                    <div
                      className={`${styles.strengthFill} ${styles[`strengthLvl${strength.level}`]}`}
                      style={{ width: `${strength.level * 25}%` }}
                    />
                  </div>
                  <span className={styles.strengthText}>{strength.label}</span>
                </div>
              )}

              <PasswordField
                label="Confirm Password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                placeholder="Re-enter your password"
                autoComplete="new-password"
              />

              {passwordsMatch && (
                <p className={styles.matchOk}>
                  <CheckCircle2 size={13} />
                  <span>Passwords match</span>
                </p>
              )}
              {passwordsMismatch && (
                <p className={styles.error}>Passwords do not match yet.</p>
              )}

              {errMsg && <p className={styles.error}>{errMsg}</p>}

              <div className={styles.stepActions}>
                <button
                  type="button"
                  onClick={() => {
                    setSignupStep(1);
                    resetMessages();
                  }}
                  className="btn-secondary btn-sm"
                >
                  <ArrowLeft size={14} />
                  <span>Back</span>
                </button>

                <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={busy}>
                  <UserPlus size={15} />
                  <span>{busy ? 'Creating Account...' : 'Create Account & Send Code'}</span>
                </button>
              </div>
            </form>
          )}
        </>
      )}

      {tab === 'signin' && !forgotMode && (
        <form onSubmit={handleSignInSubmit} className={styles.form}>
          <label className={styles.field}>
            <span className={styles.fieldLabel}>Email Address</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@gmail.com"
              className={styles.input}
            />
          </label>

          <PasswordField
            label="Password"
            value={password}
            onChange={setPassword}
            placeholder="Enter your password"
            autoComplete="current-password"
          />

          <div className={styles.forgotRow}>
            <button
              type="button"
              onClick={() => {
                setForgotMode(true);
                setResetStep(1);
                setPassword('');
                setConfirmPassword('');
                resetMessages();
              }}
              className={styles.editLink}
            >
              Forgot Password? Reset with Email Code
            </button>
          </div>

          {errMsg && <p className={styles.error}>{errMsg}</p>}

          <button type="submit" className={`btn-primary ${styles.submitBtn}`} disabled={busy}>
            <LogIn size={15} />
            <span>{busy ? 'Signing In...' : 'Sign In & Continue'}</span>
          </button>
        </form>
      )}

      {tab === 'signin' && forgotMode && (
        <div className={styles.form}>
          <div className={styles.summaryPill}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <KeyRound size={13} />
              <strong>Reset Password via Email Code</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                setForgotMode(false);
                resetMessages();
              }}
              className={styles.editLink}
            >
              Back to Sign In
            </button>
          </div>

          {infoMsg && (
            <p className={styles.matchOk}>
              <MailCheck size={14} />
              <span>{infoMsg}</span>
            </p>
          )}

          {resetStep === 1 ? (
            <form onSubmit={handleForgotSendCode} className={styles.form}>
              <label className={styles.field}>
                <span className={styles.fieldLabel}>Account Email Address</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@gmail.com"
                  className={styles.input}
                />
              </label>

              {errMsg && <p className={styles.error}>{errMsg}</p>}

              <button type="submit" className={`btn-primary ${styles.submitBtn}`} disabled={busy}>
                <span>{busy ? 'Sending Code...' : 'Send 6-Digit Reset Code →'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetConfirm} className={styles.form}>
              <label className={styles.field}>
                <span className={styles.fieldLabel}>6-Digit Code Sent to {email}</span>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className={styles.input}
                />
              </label>

              <PasswordField
                label="New Password"
                value={password}
                onChange={setPassword}
                placeholder="At least 6 characters"
                autoComplete="new-password"
              />

              <PasswordField
                label="Confirm New Password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                placeholder="Re-enter new password"
                autoComplete="new-password"
              />

              {errMsg && <p className={styles.error}>{errMsg}</p>}

              <button type="submit" className={`btn-primary ${styles.submitBtn}`} disabled={busy}>
                <span>{busy ? 'Updating Password...' : 'Reset Password & Sign In →'}</span>
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
