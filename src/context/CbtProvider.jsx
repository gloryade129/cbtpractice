'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'uil_cbt_web_state_v1';
const WELCOME_GUIDE_STORAGE_KEY = 'uil_prep_welcome_guide_v1';

const emptyCourseProgress = () => ({
  moduleBest: {},
  moduleAttempts: {},
  missedIds: [],
  flaggedIds: [],
  seenIds: [],
  mockHistory: [],
});

const defaultState = () => ({
  mcm201: emptyCourseProgress(),
  ift211: emptyCourseProgress(),
  cos201: emptyCourseProgress(),
});

function loadLocalProgress() {
  if (typeof window === 'undefined') return defaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return {
      mcm201: { ...emptyCourseProgress(), ...(parsed.mcm201 || {}) },
      ift211: { ...emptyCourseProgress(), ...(parsed.ift211 || {}) },
      cos201: { ...emptyCourseProgress(), ...(parsed.cos201 || {}) },
    };
  } catch {
    return defaultState();
  }
}

function saveLocalProgress(next) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
}

function uniq(arr) {
  return Array.from(new Set(arr || []));
}

const CbtContext = createContext(null);

export function CbtProvider({ children }) {
  const [progress, setProgress] = useState(defaultState);
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [feedbackModal, setFeedbackModal] = useState({ open: false, context: null });
  const [welcomeGuideOpen, setWelcomeGuideOpen] = useState(false);
  const userRef = useRef(null);
  const latestProgressRef = useRef(progress);
  const syncTimerRef = useRef(null);
  const dirtyRef = useRef(false);
  const authModalOpenRef = useRef(false);
  const feedbackOpenRef = useRef(false);

  useEffect(() => {
    authModalOpenRef.current = authModalOpen;
  }, [authModalOpen]);

  useEffect(() => {
    feedbackOpenRef.current = Boolean(feedbackModal?.open);
  }, [feedbackModal]);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    latestProgressRef.current = progress;
  }, [progress]);

  // Hydrate localStorage and check active email session
  useEffect(() => {
    const local = loadLocalProgress();
    setProgress(local);
    setHydrated(true);

    let active = true;
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : { user: null, progress: null }))
      .then((data) => {
        if (!active) return;
        if (data?.user) {
          setUser(data.user);
          if (data.progress) {
            setProgress(data.progress);
          }
        }
        setAuthLoading(false);
      })
      .catch(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Persist localStorage whenever progress updates
  useEffect(() => {
    if (!hydrated) return;
    saveLocalProgress(progress);
  }, [progress, hydrated]);

  const flushProgressToServer = useCallback((overrideProgress, keepalive = false) => {
    if (syncTimerRef.current) {
      clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
    const payload = overrideProgress || latestProgressRef.current;
    if (!userRef.current || !payload) return;
    dirtyRef.current = false;
    fetch('/api/progress', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ progress: payload }),
      keepalive,
    }).catch(() => {});
  }, []);

  const scheduleProgressSync = useCallback((nextProgress) => {
    latestProgressRef.current = nextProgress;
    if (!userRef.current) return;
    dirtyRef.current = true;
    if (syncTimerRef.current) {
      clearTimeout(syncTimerRef.current);
    }
    syncTimerRef.current = setTimeout(() => {
      syncTimerRef.current = null;
      if (!userRef.current) return;
      dirtyRef.current = false;
      fetch('/api/progress', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ progress: latestProgressRef.current }),
      }).catch(() => {});
    }, 10000);
  }, []);

  useEffect(() => {
    const flushDirty = () => {
      if (dirtyRef.current && userRef.current) {
        flushProgressToServer(latestProgressRef.current, true);
      }
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') flushDirty();
    };
    window.addEventListener('pagehide', flushDirty);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('pagehide', flushDirty);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    };
  }, [flushProgressToServer]);

  const recordAnswer = useCallback(
    (courseId, qId, isCorrect) => {
      setProgress((prev) => {
        const cs = prev[courseId] || emptyCourseProgress();
        const seenIds = uniq([...cs.seenIds, qId]);
        const missedIds = isCorrect
          ? cs.missedIds.filter((id) => id !== qId)
          : uniq([...cs.missedIds, qId]);

        const next = {
          ...prev,
          [courseId]: { ...cs, seenIds, missedIds },
        };
        scheduleProgressSync(next);
        return next;
      });
    },
    [scheduleProgressSync]
  );

  const toggleFlag = useCallback(
    (courseId, qId) => {
      setProgress((prev) => {
        const cs = prev[courseId] || emptyCourseProgress();
        const exists = cs.flaggedIds.includes(qId);
        const flaggedIds = exists
          ? cs.flaggedIds.filter((id) => id !== qId)
          : uniq([...cs.flaggedIds, qId]);

        const next = {
          ...prev,
          [courseId]: { ...cs, flaggedIds },
        };
        scheduleProgressSync(next);
        return next;
      });
    },
    [scheduleProgressSync]
  );

  const completeModuleDrill = useCallback(
    (courseId, moduleId, pct) => {
      setProgress((prev) => {
        const cs = prev[courseId] || emptyCourseProgress();
        const updatedBest = Math.max(cs.moduleBest?.[moduleId] || 0, pct);
        const updatedAttempts = (cs.moduleAttempts?.[moduleId] || 0) + 1;

        const next = {
          ...prev,
          [courseId]: {
            ...cs,
            moduleBest: { ...cs.moduleBest, [moduleId]: updatedBest },
            moduleAttempts: { ...cs.moduleAttempts, [moduleId]: updatedAttempts },
          },
        };
        latestProgressRef.current = next;
        queueMicrotask(() => flushProgressToServer(next, false));
        return next;
      });
    },
    [flushProgressToServer]
  );

  const recordMockAttempt = useCallback(
    (courseId, attempt, outcomes) => {
      const entry = {
        date: new Date().toISOString(),
        setId: attempt.setId || 'a',
        score: attempt.score,
        total: attempt.total,
        pct: attempt.pct,
        durationSec: attempt.durationSec,
        breakdown: attempt.breakdown || {},
      };

      setProgress((prev) => {
        const cs = prev[courseId] || emptyCourseProgress();
        const missed = new Set(cs.missedIds || []);
        const flagged = new Set(cs.flaggedIds || []);
        const seen = new Set(cs.seenIds || []);

        (outcomes || []).forEach(({ qId, isCorrect, isFlagged }) => {
          seen.add(qId);
          if (isCorrect) missed.delete(qId);
          else missed.add(qId);
          if (isFlagged) flagged.add(qId);
        });

        const next = {
          ...prev,
          [courseId]: {
            ...cs,
            seenIds: Array.from(seen),
            missedIds: Array.from(missed),
            flaggedIds: Array.from(flagged),
            mockHistory: [entry, ...(cs.mockHistory || [])].slice(0, 20),
          },
        };
        latestProgressRef.current = next;
        queueMicrotask(() => flushProgressToServer(next, false));
        return next;
      });
    },
    [flushProgressToServer]
  );

  const resetCourseProgress = useCallback(
    (courseId) => {
      setProgress((prev) => {
        const next = {
          ...prev,
          [courseId]: emptyCourseProgress(),
        };
        latestProgressRef.current = next;
        queueMicrotask(() => flushProgressToServer(next, false));
        return next;
      });
    },
    [flushProgressToServer]
  );

  const signUp = useCallback(
    async ({ fullName, email, password }) => {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          password,
          localProgress: progress,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { error: data?.error || 'Unable to create account.' };
      }
      setUser(data.user);
      if (data.progress) setProgress(data.progress);
      return { error: null };
    },
    [progress]
  );

  const signIn = useCallback(
    async ({ email, password }) => {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          localProgress: progress,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { error: data?.error || 'Invalid email or password.' };
      }
      setUser(data.user);
      if (data.progress) setProgress(data.progress);
      return { error: null };
    },
    [progress]
  );

  const signOut = useCallback(async () => {
    if (dirtyRef.current && userRef.current) {
      flushProgressToServer(latestProgressRef.current, true);
    }
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
  }, [flushProgressToServer]);

  // Auto-open Welcome Guide once for first-time visitors (after ~0.9s), never on /mock or /admin
  useEffect(() => {
    if (!hydrated || typeof window === 'undefined') return undefined;
    try {
      if (window.localStorage.getItem(WELCOME_GUIDE_STORAGE_KEY) === 'seen') {
        return undefined;
      }
    } catch {
      return undefined;
    }

    const path = window.location.pathname || '/';
    if (path.includes('/mock') || path.startsWith('/admin')) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      const curPath = window.location.pathname || '/';
      if (
        !curPath.includes('/mock') &&
        !curPath.startsWith('/admin') &&
        !authModalOpenRef.current &&
        !feedbackOpenRef.current
      ) {
        setWelcomeGuideOpen(true);
      }
    }, 900);

    return () => window.clearTimeout(timer);
  }, [hydrated]);

  const openFeedbackModal = useCallback((context = null) => {
    setFeedbackModal({ open: true, context });
  }, []);

  const openWelcomeGuide = useCallback(() => {
    setWelcomeGuideOpen(true);
  }, []);

  const closeWelcomeGuide = useCallback(() => {
    setWelcomeGuideOpen(false);
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(WELCOME_GUIDE_STORAGE_KEY, 'seen');
    } catch {
      // ignore storage errors
    }
  }, []);

  const closeFeedbackModal = useCallback((reason = 'dismiss') => {
    setFeedbackModal({ open: false, context: null });
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem('uil_cbt_feedback_meta');
      const prev = raw ? JSON.parse(raw) : {};
      if (reason === 'submitted') {
        window.localStorage.setItem(
          'uil_cbt_feedback_meta',
          JSON.stringify({ ...prev, submittedAt: Date.now(), dismissedSessionsLeft: 0 })
        );
      } else {
        window.localStorage.setItem(
          'uil_cbt_feedback_meta',
          JSON.stringify({ ...prev, dismissedSessionsLeft: 2 })
        );
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const maybeTriggerRandomFeedback = useCallback((context = {}) => {
    if (typeof window === 'undefined' || welcomeGuideOpen) return;
    try {
      const raw = window.localStorage.getItem('uil_cbt_feedback_meta');
      const meta = raw ? JSON.parse(raw) : {};
      const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
      if (meta.submittedAt && Date.now() - meta.submittedAt < sevenDaysMs) {
        return;
      }
      if ((meta.dismissedSessionsLeft || 0) > 0) {
        window.localStorage.setItem(
          'uil_cbt_feedback_meta',
          JSON.stringify({ ...meta, dismissedSessionsLeft: meta.dismissedSessionsLeft - 1 })
        );
        return;
      }
      if (Math.random() < 0.45) {
        setFeedbackModal({ open: true, context });
      }
    } catch {
      if (Math.random() < 0.45) {
        setFeedbackModal({ open: true, context });
      }
    }
  }, [welcomeGuideOpen]);

  return (
    <CbtContext.Provider
      value={{
        progress,
        hydrated,
        user,
        authLoading,
        authModalOpen,
        setAuthModalOpen,
        welcomeGuideOpen,
        openWelcomeGuide,
        closeWelcomeGuide,
        feedbackModal,
        openFeedbackModal,
        closeFeedbackModal,
        maybeTriggerRandomFeedback,
        signUp,
        signIn,
        signOut,
        recordAnswer,
        toggleFlag,
        completeModuleDrill,
        recordMockAttempt,
        resetCourseProgress,
      }}
    >
      {children}
    </CbtContext.Provider>
  );
}

export function useCbt() {
  const ctx = useContext(CbtContext);
  if (!ctx) throw new Error('useCbt must be used inside CbtProvider');
  return ctx;
}
