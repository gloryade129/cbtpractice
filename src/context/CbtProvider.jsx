'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { COURSE_IDS, detectCourseFromPathname } from '@/data/courses';

const STORAGE_KEY = 'uil_cbt_web_state_v1';
const WELCOME_GUIDE_STORAGE_KEY = 'uil_prep_welcome_guide_v1';
const PINNED_COURSES_STORAGE_KEY = 'uil_prep_pinned_courses_v1';

const emptyCourseProgress = () => ({
  moduleBest: {},
  moduleAttempts: {},
  missedIds: [],
  flaggedIds: [],
  seenIds: [],
  mockHistory: [],
  theoryCount: 0,
});

const defaultState = () => {
  const base = {};
  for (const cid of COURSE_IDS) {
    base[cid] = emptyCourseProgress();
  }
  return base;
};

function loadLocalProgress() {
  if (typeof window === 'undefined') return defaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const merged = defaultState();
    for (const key of Object.keys(parsed || {})) {
      merged[key] = { ...emptyCourseProgress(), ...(parsed[key] || {}) };
    }
    return merged;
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
  const pathname = usePathname() || '/';
  const [progress, setProgress] = useState(defaultState);
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [feedbackModal, setFeedbackModal] = useState({ open: false, context: null });
  const [welcomeGuideOpen, setWelcomeGuideOpen] = useState(false);
  const [pinnedCourses, setPinnedCourses] = useState([]);
  const [verifiedCelebrationOpen, setVerifiedCelebrationOpen] = useState(false);
  const [pricingSurveyEnabled, setPricingSurveyEnabled] = useState(true);
  const [pricingSurveyCompleted, setPricingSurveyCompleted] = useState(null); // null | boolean
  const [verificationState, setVerificationState] = useState({
    forced: false,
    justSignedUp: false,
    lastSentAt: 0,
    lastSentOk: true,
    lastError: '',
  });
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
    try {
      const rawPins = window.localStorage.getItem(PINNED_COURSES_STORAGE_KEY);
      if (rawPins) {
        const parsedPins = JSON.parse(rawPins);
        if (Array.isArray(parsedPins)) {
          setPinnedCourses(parsedPins.filter((x) => typeof x === 'string'));
        }
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
    try {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get('verified') === '1') {
        setVerifiedCelebrationOpen(true);
        sp.delete('verified');
        const cleanSearch = sp.toString();
        const cleanUrl = cleanSearch
          ? `${window.location.pathname}?${cleanSearch}`
          : window.location.pathname;
        window.history.replaceState(null, '', cleanUrl);
      }
    } catch {
      // ignore URL parsing issues
    }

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
          setPricingSurveyEnabled(
            typeof data.pricingSurveyEnabled === 'boolean' ? data.pricingSurveyEnabled : true
          );
          let localDone = false;
          try {
            localDone =
              window.localStorage.getItem(`uil_prep_pricing_survey_v1:${data.user.uid}`) === '1';
          } catch {
            // ignore
          }
          setPricingSurveyCompleted(Boolean(data.pricingSurveyCompleted || localDone));
        } else {
          setPricingSurveyCompleted(null);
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
    if (!userRef.current || !userRef.current.emailVerified || !payload) return;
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
    if (!userRef.current || !userRef.current.emailVerified) return;
    dirtyRef.current = true;
    if (syncTimerRef.current) {
      clearTimeout(syncTimerRef.current);
    }
    syncTimerRef.current = setTimeout(() => {
      syncTimerRef.current = null;
      if (!userRef.current || !userRef.current.emailVerified) return;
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

  const recordTheoryPractice = useCallback(
    (courseId) => {
      setProgress((prev) => {
        const cs = prev[courseId] || emptyCourseProgress();
        const next = {
          ...prev,
          [courseId]: {
            ...cs,
            theoryCount: (Number(cs.theoryCount) || 0) + 1,
          },
        };
        scheduleProgressSync(next);
        return next;
      });
    },
    [scheduleProgressSync]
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
    async ({ fullName, email, password, confirmPassword }) => {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          password,
          confirmPassword,
          localProgress: progress,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { error: data?.error || 'Unable to create account.' };
      }
      setUser(data.user);
      if (data.progress) setProgress(data.progress);
      setVerificationState({
        forced: true,
        justSignedUp: true,
        lastSentAt: data.verificationSent ? Date.now() : 0,
        lastSentOk: Boolean(data.verificationSent),
        lastError: data.verificationError || '',
      });
      return {
        error: null,
        user: data.user,
        verificationSent: Boolean(data.verificationSent),
      };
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
      setVerificationState((prev) => ({
        ...prev,
        justSignedUp: false,
        forced: false,
      }));
      fetch('/api/auth/me', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((me) => {
          if (!me?.user) return;
          setPricingSurveyEnabled(
            typeof me.pricingSurveyEnabled === 'boolean' ? me.pricingSurveyEnabled : true
          );
          let localDone = false;
          try {
            localDone =
              window.localStorage.getItem(`uil_prep_pricing_survey_v1:${me.user.uid}`) === '1';
          } catch {
            // ignore
          }
          setPricingSurveyCompleted(Boolean(me.pricingSurveyCompleted || localDone));
        })
        .catch(() => {});
      return { error: null, user: data.user };
    },
    [progress]
  );

  const signOut = useCallback(async () => {
    if (dirtyRef.current && userRef.current?.emailVerified) {
      flushProgressToServer(latestProgressRef.current, true);
    }
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
    setPricingSurveyCompleted(null);
    setVerificationState({
      forced: false,
      justSignedUp: false,
      lastSentAt: 0,
      lastSentOk: true,
      lastError: '',
    });
  }, [flushProgressToServer]);

  const sendVerificationCode = useCallback(async ({ newEmail = '' } = {}) => {
    const res = await fetch('/api/auth/send-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newEmail ? { newEmail } : {}),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        error: data?.error || 'Could not send verification code.',
        retryAfterSec: data?.retryAfterSec || 0,
      };
    }
    setVerificationState((prev) => ({
      ...prev,
      lastSentAt: Date.now(),
      lastSentOk: Boolean(data?.sent ?? true),
      lastError: '',
    }));
    return {
      ok: true,
      alreadyVerified: Boolean(data?.alreadyVerified),
      targetEmail: data?.targetEmail || '',
      resendAfterSec: data?.resendAfterSec || 60,
    };
  }, []);

  const verifyEmailCode = useCallback(
    async ({ code, newEmail = '' }) => {
      const res = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          ...(newEmail ? { newEmail } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, error: data?.error || 'Verification failed.' };
      }
      if (data?.user) {
        userRef.current = data.user;
        setUser(data.user);
      }
      setVerificationState({
        forced: false,
        justSignedUp: false,
        lastSentAt: 0,
        lastSentOk: true,
        lastError: '',
      });
      setVerifiedCelebrationOpen(true);
      // Immediately sync any progress gathered on this device once verified
      queueMicrotask(() => {
        flushProgressToServer(latestProgressRef.current, false);
      });
      return { ok: true, user: data.user };
    },
    [flushProgressToServer]
  );

  const openVerificationModal = useCallback(() => {
    setVerificationState((prev) => ({ ...prev, forced: true }));
  }, []);

  const closeVerifiedCelebration = useCallback(() => {
    setVerifiedCelebrationOpen(false);
  }, []);

  const applyAuthenticatedReset = useCallback((nextUser, nextProgress) => {
    if (nextUser) {
      userRef.current = nextUser;
      setUser(nextUser);
    }
    if (nextProgress) setProgress(nextProgress);
    setVerificationState({
      forced: false,
      justSignedUp: false,
      lastSentAt: 0,
      lastSentOk: true,
      lastError: '',
    });
  }, []);

  // Auto-open Welcome Guide once for first-time visitors (after ~0.9s), never on /mock, /admin, while unverified, or during celebration
  useEffect(() => {
    if (!hydrated || authLoading || typeof window === 'undefined') return undefined;
    if ((user && !user.emailVerified) || verifiedCelebrationOpen) return undefined;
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
        !feedbackOpenRef.current &&
        !(userRef.current && !userRef.current.emailVerified)
      ) {
        setWelcomeGuideOpen(true);
      }
    }, 900);

    return () => window.clearTimeout(timer);
  }, [hydrated, authLoading, user, verifiedCelebrationOpen]);

  const togglePinCourse = useCallback((courseId) => {
    if (!courseId) return;
    setPinnedCourses((prev) => {
      const exists = prev.includes(courseId);
      const next = exists ? prev.filter((id) => id !== courseId) : [...prev, courseId];
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(PINNED_COURSES_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore storage errors
        }
      }
      return next;
    });
  }, []);

  const isCoursePinned = useCallback(
    (courseId) => pinnedCourses.includes(courseId),
    [pinnedCourses]
  );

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
    if (!userRef.current || !userRef.current.emailVerified) return;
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

  const markPricingSurveyCompleted = useCallback(() => {
    setPricingSurveyCompleted(true);
    try {
      if (userRef.current?.uid) {
        window.localStorage.setItem(`uil_prep_pricing_survey_v1:${userRef.current.uid}`, '1');
      }
    } catch {
      // ignore
    }
  }, []);

  const isSurveyHiddenRoute =
    pathname.startsWith('/admin') ||
    pathname.endsWith('/drill') ||
    pathname.endsWith('/mock') ||
    pathname.startsWith('/submit');

  const createdAtMs = user?.createdAt ? Date.parse(user.createdAt) : NaN;
  const accountAgeOk = !Number.isNaN(createdAtMs) && Date.now() - createdAtMs >= 15 * 60 * 1000;
  let totalModuleAttempts = 0;
  let totalMockAttempts = 0;
  let totalTheorySessions = 0;
  Object.values(progress || {}).forEach((cs) => {
    if (!cs || typeof cs !== 'object') return;
    Object.values(cs.moduleAttempts || {}).forEach((n) => {
      totalModuleAttempts += Number(n) || 0;
    });
    totalMockAttempts += Array.isArray(cs.mockHistory) ? cs.mockHistory.length : 0;
    totalTheorySessions += Number(cs.theoryCount) || 0;
  });
  const realUsageOk =
    totalModuleAttempts >= 2 || totalMockAttempts >= 1 || totalTheorySessions >= 2;
  const hasEarnedSurveyPrompt = accountAgeOk && realUsageOk;

  const pricingSurveyOpen = Boolean(
    hydrated &&
      !authLoading &&
      user?.emailVerified &&
      pricingSurveyEnabled &&
      pricingSurveyCompleted === false &&
      hasEarnedSurveyPrompt &&
      !isSurveyHiddenRoute &&
      !welcomeGuideOpen &&
      !authModalOpen &&
      !feedbackModal?.open &&
      !verifiedCelebrationOpen
  );

  // Route-aware live presence heartbeat (tracks active online categories in real time)
  useEffect(() => {
    if (typeof window === 'undefined' || !hydrated || authLoading) return undefined;
    let sid = '';
    try {
      sid = window.sessionStorage.getItem('uil_presence_sid') || '';
      if (!sid) {
        sid =
          (typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `s-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`);
        window.sessionStorage.setItem('uil_presence_sid', sid);
      }
    } catch {
      sid = `s-${Date.now()}`;
    }

    const detectActivity = (p) => {
      if (p.startsWith('/admin')) return 'admin';
      if (p.endsWith('/mock')) return 'mock';
      if (p.endsWith('/drill')) return 'drill';
      if (p.endsWith('/theory')) return 'theory';
      if (p.endsWith('/notes')) return 'notes';
      if (p.endsWith('/materials')) return 'materials';
      return 'browsing';
    };

    const matchedCourse = detectCourseFromPathname(pathname);
    const payloadBase = {
      sessionId: sid,
      pathname,
      courseId: matchedCourse?.id || (pathname.startsWith('/courses') ? 'courses' : 'home'),
      activity: detectActivity(pathname),
      deviceType: window.innerWidth <= 768 ? 'mobile' : 'desktop',
    };

    const sendBeat = () => {
      if (document.visibilityState === 'hidden') return;
      fetch('/api/presence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payloadBase,
          deviceType: window.innerWidth <= 768 ? 'mobile' : 'desktop',
        }),
        keepalive: true,
      }).catch(() => {});
    };

    sendBeat();
    const timer = window.setInterval(sendBeat, 35000);
    return () => window.clearInterval(timer);
  }, [pathname, hydrated, authLoading, user?.uid, user?.emailVerified]);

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
        pinnedCourses,
        togglePinCourse,
        isCoursePinned,
        feedbackModal,
        openFeedbackModal,
        closeFeedbackModal,
        maybeTriggerRandomFeedback,
        pricingSurveyOpen,
        markPricingSurveyCompleted,
        signUp,
        signIn,
        signOut,
        verificationState,
        verifiedCelebrationOpen,
        closeVerifiedCelebration,
        sendVerificationCode,
        verifyEmailCode,
        openVerificationModal,
        applyAuthenticatedReset,
        recordAnswer,
        toggleFlag,
        completeModuleDrill,
        recordTheoryPractice,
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
