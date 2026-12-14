'use client';

import { useState } from 'react';
import { LogIn, UserPlus } from 'lucide-react';
import { useCbt } from '@/context/CbtProvider';
import styles from './AuthForm.module.css';

export default function AuthForm({
  defaultTab = 'signup',
  heading,
  subheading,
  onSuccess,
}) {
  const { signIn, signUp } = useCbt();
  const [tab, setTab] = useState(defaultTab);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [errMsg, setErrMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrMsg('');
    const res =
      tab === 'signup'
        ? await signUp({ fullName, email, password })
        : await signIn({ email, password });

    setBusy(false);
    if (res?.error) {
      setErrMsg(res.error);
      return;
    }
    setPassword('');
    if (onSuccess) onSuccess();
  };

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
          onClick={() => {
            setTab('signup');
            setErrMsg('');
          }}
        >
          Create Account
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'signin'}
          className={`${styles.tabBtn} ${tab === 'signin' ? styles.tabActive : ''}`}
          onClick={() => {
            setTab('signin');
            setErrMsg('');
          }}
        >
          Sign In
        </button>
      </div>

      <form onSubmit={handleSubmit} className={styles.form}>
        {tab === 'signup' && (
          <label className={styles.field}>
            <span className={styles.fieldLabel}>Full Name</span>
            <input
              type="text"
              required
              minLength={2}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Aisha Bello"
              className={styles.input}
            />
          </label>
        )}

        <label className={styles.field}>
          <span className={styles.fieldLabel}>Email Address</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={styles.input}
          />
        </label>

        <label className={styles.field}>
          <span className={styles.fieldLabel}>Password</span>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            className={styles.input}
          />
        </label>

        {errMsg && <p className={styles.error}>{errMsg}</p>}

        <button type="submit" className={`btn-primary ${styles.submitBtn}`} disabled={busy}>
          {tab === 'signup' ? <UserPlus size={15} /> : <LogIn size={15} />}
          <span>
            {busy
              ? 'Please wait...'
              : tab === 'signup'
              ? 'Create Account & Start Studying'
              : 'Sign In & Continue'}
          </span>
        </button>
      </form>
    </div>
  );
}
