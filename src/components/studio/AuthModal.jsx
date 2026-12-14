'use client';

import { X, LogOut, CheckCircle2 } from 'lucide-react';
import { useCbt } from '@/context/CbtProvider';
import AuthForm from './AuthForm';
import styles from './AuthModal.module.css';

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, user, signOut } = useCbt();

  if (!authModalOpen) return null;

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="authModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) setAuthModalOpen(false);
      }}
    >
      <div className={styles.modal}>
        <div className={styles.head}>
          <span className="sr-meta">Student Account</span>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={() => setAuthModalOpen(false)}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {user ? (
          <div className={styles.body}>
            <h2 id="authModalTitle" className={styles.title}>
              Your Study Account
            </h2>
            <div className={styles.userCard}>
              <CheckCircle2 size={20} />
              <div>
                <div className={styles.userName}>{user.fullName}</div>
                <div className={styles.userEmail}>{user.email}</div>
              </div>
            </div>
            <p className={styles.note}>
              Your module mastery, flagged questions, and timed mock scores are saved to your
              account and displayed on the Coursemate Leaderboard.
            </p>
            <div className={styles.actions}>
              <button
                type="button"
                className="btn-secondary"
                onClick={async () => {
                  await signOut();
                  setAuthModalOpen(false);
                }}
              >
                <LogOut size={14} />
                <span>Sign Out</span>
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setAuthModalOpen(false)}
              >
                Continue Studying
              </button>
            </div>
          </div>
        ) : (
          <AuthForm
            defaultTab="signin"
            heading="Sign In or Create Account"
            subheading="Sign in to unlock course notes, CBT drills, and timed mocks."
            onSuccess={() => setAuthModalOpen(false)}
          />
        )}
      </div>
    </div>
  );
}
