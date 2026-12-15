'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Activity,
  CheckCircle2,
  Eye,
  EyeOff,
  ExternalLink,
  FileUp,
  History,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Monitor,
  Moon,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldCheck,
  Smartphone,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { ADMIN_EMAIL } from '@/lib/contactConfig';
import styles from './AdminClient.module.css';

const NAV_TABS = [
  { id: 'overview', label: 'Overview & Live', Icon: Activity },
  { id: 'users', label: 'Users & Verification', Icon: Users },
  { id: 'submissions', label: 'Uploads & Reports', Icon: FileUp },
  { id: 'emails', label: 'Feedback & Emails', Icon: MessageSquare },
  { id: 'system', label: 'System & Changelog', Icon: History },
];

const COURSE_LABELS = {
  cos201: 'COS 201',
  ift211: 'IFT 211',
  mcm201: 'MCM 201',
  courses: 'Directory',
  home: 'Home Portal',
};

const ACTIVITY_LABELS = {
  mock: 'Timed CBT Mock',
  drill: 'CBT Drill',
  theory: 'Written Exam',
  notes: 'Study Notes',
  materials: 'PDF Reader',
  admin: 'Admin Desk',
  browsing: 'Browsing',
};

function formatDateTime(iso) {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Lagos',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(iso));
  } catch {
    return String(iso).slice(0, 16);
  }
}

function timeAgo(iso) {
  if (!iso) return '—';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const m = Math.floor(diffSec / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  return `${h}h ago`;
}

function AdminClientInner() {
  const searchParams = useSearchParams();
  const setupToken = searchParams.get('setup') || '';

  const [authState, setAuthState] = useState({
    loading: true,
    authenticated: false,
    admin: null,
    hasAdminAccount: true,
    inviteValid: false,
    inviteEmail: '',
  });
  const [setupForm, setSetupForm] = useState({
    fullName: 'Glory Adeniran',
    password: '',
    confirmPassword: '',
    showPwd: false,
    busy: false,
    error: '',
  });
  const [loginForm, setLoginForm] = useState({
    email: ADMIN_EMAIL,
    password: '',
    showPwd: false,
    busy: false,
    error: '',
  });

  const [tab, setTab] = useState('overview');
  const [subFilter, setSubFilter] = useState('submissions');
  const [userSearch, setUserSearch] = useState('');
  const [userFilter, setUserFilter] = useState('all');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [liveRefresh, setLiveRefresh] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [toast, setToast] = useState({ msg: '', error: false });
  const [actionBusyId, setActionBusyId] = useState('');

  const [emailModal, setEmailModal] = useState({
    open: false,
    toEmail: '',
    toName: '',
    subject: '',
    message: '',
    contextType: 'direct',
    contextId: '',
    busy: false,
    error: '',
  });

  useEffect(() => {
    if (typeof document !== 'undefined') {
      setIsDark(document.documentElement.getAttribute('data-theme') === 'dark');
    }
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    if (typeof document !== 'undefined') {
      if (next) document.documentElement.setAttribute('data-theme', 'dark');
      else document.documentElement.removeAttribute('data-theme');
    }
    try {
      localStorage.setItem('uil_cbt_theme', next ? 'dark' : 'light');
    } catch {
      // ignore
    }
  };

  const showToast = useCallback((msg, error = false) => {
    setToast({ msg, error });
    window.setTimeout(() => {
      setToast((prev) => (prev.msg === msg ? { msg: '', error: false } : prev));
    }, 5500);
  }, []);

  const checkAdminSession = useCallback(async () => {
    try {
      const qs = setupToken ? `?setup=${encodeURIComponent(setupToken)}` : '';
      const res = await fetch(`/api/admin/auth/me${qs}`, { cache: 'no-store' });
      const json = await res.json().catch(() => ({}));
      setAuthState({
        loading: false,
        authenticated: Boolean(json.authenticated),
        admin: json.admin || null,
        hasAdminAccount: Boolean(json.hasAdminAccount),
        inviteValid: Boolean(json.inviteValid),
        inviteEmail: json.inviteEmail || '',
      });
    } catch {
      setAuthState((prev) => ({ ...prev, loading: false }));
    }
  }, [setupToken]);

  const loadOverview = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      const res = await fetch('/api/admin/overview', { cache: 'no-store' });
      const json = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setAuthState((prev) => ({ ...prev, authenticated: false, admin: null }));
        setData(null);
      } else if (res.ok) {
        setData(json);
      }
    } catch {
      // ignore transient poll errors
    } finally {
      if (!quiet) setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAdminSession();
  }, [checkAdminSession]);

  useEffect(() => {
    if (authState.authenticated) {
      loadOverview(false);
    }
  }, [authState.authenticated, loadOverview]);

  useEffect(() => {
    if (!authState.authenticated || !liveRefresh) return undefined;
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadOverview(true);
      }
    }, 15000);
    return () => window.clearInterval(id);
  }, [authState.authenticated, liveRefresh, loadOverview]);

  const handleSetupSubmit = async (e) => {
    e.preventDefault();
    setSetupForm((p) => ({ ...p, busy: true, error: '' }));
    try {
      const res = await fetch('/api/admin/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: setupToken,
          fullName: setupForm.fullName,
          password: setupForm.password,
          confirmPassword: setupForm.confirmPassword,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSetupForm((p) => ({
          ...p,
          busy: false,
          error: json.error || 'Could not create Admin account.',
        }));
        return;
      }
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', '/admin');
      }
      setAuthState({
        loading: false,
        authenticated: true,
        admin: json.admin,
        hasAdminAccount: true,
        inviteValid: false,
        inviteEmail: '',
      });
      showToast('Admin account ready! Welcome to the Command Center.');
    } catch {
      setSetupForm((p) => ({ ...p, busy: false, error: 'Network error during setup.' }));
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginForm((p) => ({ ...p, busy: true, error: '' }));
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginForm.email, password: loginForm.password }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setLoginForm((p) => ({ ...p, busy: false, error: json.error || 'Invalid credentials.' }));
        return;
      }
      setAuthState((prev) => ({
        ...prev,
        authenticated: true,
        admin: json.admin,
      }));
      setLoginForm((p) => ({ ...p, busy: false, password: '' }));
    } catch {
      setLoginForm((p) => ({ ...p, busy: false, error: 'Network error signing in.' }));
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/auth/logout', { method: 'POST' }).catch(() => {});
    setData(null);
    setAuthState((prev) => ({ ...prev, authenticated: false, admin: null }));
  };

  const handleUserAction = async (action, uid, label) => {
    setActionBusyId(`${action}-${uid}`);
    try {
      const res = await fetch('/api/admin/actions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, uid }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(json.error || `Failed to ${label}.`, true);
      } else {
        showToast(
          json.message ||
            (action === 'verify_user'
              ? `Account verified cleanly.`
              : `1-Click re-verify email sent via ${json.senderUsed || 'Brevo'}.`)
        );
        loadOverview(true);
      }
    } catch {
      showToast('Action failed — please retry.', true);
    } finally {
      setActionBusyId('');
    }
  };

  const patchStatus = async (payload) => {
    try {
      const res = await fetch('/api/admin/overview', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        showToast('Status updated.');
        loadOverview(true);
      }
    } catch {
      showToast('Unable to update status.', true);
    }
  };

  const openEmailComposer = ({
    toEmail = '',
    toName = '',
    subject = '',
    message = '',
    contextType = 'direct',
    contextId = '',
  }) => {
    setEmailModal({
      open: true,
      toEmail,
      toName,
      subject,
      message,
      contextType,
      contextId: String(contextId || ''),
      busy: false,
      error: '',
    });
  };

  const submitEmailComposer = async (e) => {
    e.preventDefault();
    setEmailModal((p) => ({ ...p, busy: true, error: '' }));
    try {
      const res = await fetch('/api/admin/actions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reply_email',
          toEmail: emailModal.toEmail,
          toName: emailModal.toName,
          subject: emailModal.subject,
          message: emailModal.message,
          contextType: emailModal.contextType,
          contextId: emailModal.contextId,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setEmailModal((p) => ({ ...p, busy: false, error: json.error || 'Failed to send.' }));
        return;
      }
      setEmailModal((p) => ({ ...p, open: false, busy: false }));
      showToast(`Email sent to ${emailModal.toEmail} via ${json.senderUsed || 'Brevo'}.`);
      loadOverview(true);
    } catch {
      setEmailModal((p) => ({ ...p, busy: false, error: 'Network error sending email.' }));
    }
  };

  const filteredUsers = useMemo(() => {
    const list = data?.users || [];
    const q = userSearch.trim().toLowerCase();
    return list.filter((u) => {
      if (userFilter === 'verified' && !u.email_verified) return false;
      if (userFilter === 'unverified' && u.email_verified) return false;
      if (userFilter === 'online' && !u.is_online_now) return false;
      if (!q) return true;
      return (
        String(u.full_name || '').toLowerCase().includes(q) ||
        String(u.email || '').toLowerCase().includes(q)
      );
    });
  }, [data?.users, userSearch, userFilter]);

  if (authState.loading) {
    return (
      <div className={styles.authPage}>
        <div className={styles.authCard}>
          <span className={styles.kicker}>Admin Command Center</span>
          <h1 style={{ margin: 0, fontSize: '1.45rem' }}>Checking Admin Session…</h1>
        </div>
      </div>
    );
  }

  if (!authState.authenticated) {
    const showSetup = Boolean(setupToken && authState.inviteValid);
    return (
      <div className={styles.authPage}>
        <div className={styles.authCard}>
          <div>
            <span className={styles.kicker}>
              {showSetup ? 'One-Time Security Setup' : 'Restricted Creator Access'}
            </span>
            <h1 style={{ margin: '6px 0 6px', fontSize: '1.55rem', letterSpacing: '-0.02em' }}>
              {showSetup ? 'Create Your Admin Account' : 'Admin Command Center'}
            </h1>
            <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              {showSetup
                ? `Set your dedicated Admin Password for ${authState.inviteEmail}.`
                : 'Sign in with your dedicated Admin credentials to track live students, email relays, feedback, and course uploads.'}
            </p>
          </div>

          {setupToken && !authState.inviteValid && (
            <div className={`${styles.toast} ${styles.toastErr}`}>
              <span>Setup link is invalid or expired. Sign in below if already created.</span>
            </div>
          )}

          {showSetup ? (
            <form onSubmit={handleSetupSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Admin Email</label>
                <input
                  type="email"
                  value={authState.inviteEmail}
                  disabled
                  className={styles.textInput}
                  style={{ opacity: 0.78 }}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Display Name</label>
                <input
                  type="text"
                  required
                  value={setupForm.fullName}
                  onChange={(e) => setSetupForm((p) => ({ ...p, fullName: e.target.value }))}
                  className={styles.textInput}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>New Admin Password (min 8 chars)</label>
                <div className={styles.pwdWrap}>
                  <input
                    type={setupForm.showPwd ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={setupForm.password}
                    onChange={(e) => setSetupForm((p) => ({ ...p, password: e.target.value }))}
                    placeholder="Choose a strong password"
                    className={styles.textInput}
                  />
                  <button
                    type="button"
                    aria-label={setupForm.showPwd ? 'Hide password' : 'Show password'}
                    onClick={() => setSetupForm((p) => ({ ...p, showPwd: !p.showPwd }))}
                    className={styles.pwdToggle}
                  >
                    {setupForm.showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Confirm Password</label>
                <input
                  type={setupForm.showPwd ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={setupForm.confirmPassword}
                  onChange={(e) => setSetupForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                  placeholder="Re-enter password"
                  className={styles.textInput}
                />
              </div>
              {setupForm.error && (
                <div className={`${styles.toast} ${styles.toastErr}`}>{setupForm.error}</div>
              )}
              <button type="submit" disabled={setupForm.busy} className="btn-primary">
                <ShieldCheck size={15} />
                <span>{setupForm.busy ? 'Creating Admin Account…' : 'Create Admin Account & Enter'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Admin Email</label>
                <input
                  type="email"
                  required
                  value={loginForm.email}
                  onChange={(e) => setLoginForm((p) => ({ ...p, email: e.target.value }))}
                  className={styles.textInput}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Admin Password</label>
                <div className={styles.pwdWrap}>
                  <input
                    type={loginForm.showPwd ? 'text' : 'password'}
                    required
                    value={loginForm.password}
                    onChange={(e) => setLoginForm((p) => ({ ...p, password: e.target.value }))}
                    placeholder="Enter your Admin password"
                    className={styles.textInput}
                  />
                  <button
                    type="button"
                    aria-label={loginForm.showPwd ? 'Hide password' : 'Show password'}
                    onClick={() => setLoginForm((p) => ({ ...p, showPwd: !p.showPwd }))}
                    className={styles.pwdToggle}
                  >
                    {loginForm.showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              {loginForm.error && (
                <div className={`${styles.toast} ${styles.toastErr}`}>{loginForm.error}</div>
              )}
              <button type="submit" disabled={loginForm.busy} className="btn-primary">
                <span>{loginForm.busy ? 'Signing In…' : 'Sign In to Command Center'}</span>
              </button>
              <Link href="/" className="btn-secondary" style={{ textAlign: 'center' }}>
                Back to Study Portal
              </Link>
            </form>
          )}
        </div>
      </div>
    );
  }

  const stats = data?.stats || {};
  const presence = data?.presence || {
    onlineNow2m: 0,
    active15m: 0,
    byCategory2m: {},
    byCategory15m: {},
    byCourse: {},
    byActivity: {},
    byDevice: { mobile: 0, desktop: 0 },
    liveSessions: [],
  };

  const tabCounts = {
    overview: presence.onlineNow2m || 0,
    users: stats.studentsCount || 0,
    submissions: (stats.pendingSubmissionsCount || 0) + (stats.openReportsCount || 0),
    emails: stats.feedbackCount || 0,
    system: data?.catalogSummary?.length || 3,
  };

  const selectTab = (id) => {
    setTab(id);
    setDrawerOpen(false);
  };

  const renderCategoryBars = (entries, labelMap = {}, variant = 'default') => {
    const pairs = Object.entries(entries || {}).sort((a, b) => b[1] - a[1]);
    const max = Math.max(1, ...pairs.map(([, v]) => v));
    if (!pairs.length) {
      return <p className={styles.panelSub}>No active sessions recorded in this window yet.</p>;
    }
    return (
      <div className={styles.barList}>
        {pairs.map(([k, count]) => (
          <div key={k} className={styles.barRow}>
            <div className={styles.barLabels}>
              <span>{labelMap[k] || k}</span>
              <span className="sr-mono">{count}</span>
            </div>
            <div className={styles.barTrack}>
              <div
                className={`${styles.barFill} ${
                  variant === 'accent'
                    ? styles.barFillAccent
                    : variant === 'green'
                    ? styles.barFillGreen
                    : ''
                }`}
                style={{ width: `${Math.max(8, Math.round((count / max) * 100))}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className={styles.shell}>
      {/* Desktop Sidebar */}
      <aside className={styles.sidebar} aria-label="Admin Navigation">
        <div>
          <div className={styles.brandBox}>
            <span className={styles.brandMark}>UIL</span>
            <div>
              <div className={styles.brandTitle}>Command Center</div>
              <div className={styles.brandSub}>Unilorin Exam Prep</div>
            </div>
          </div>

          <div className={styles.livePill}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
              <span className={styles.liveDot} />
              <span>Online Now</span>
            </span>
            <strong className="sr-mono">{presence.onlineNow2m}</strong>
          </div>

          <nav className={styles.navList}>
            {NAV_TABS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => selectTab(id)}
                className={`${styles.navBtn} ${tab === id ? styles.navBtnActive : ''}`}
              >
                <span className={styles.navLeft}>
                  <Icon size={15} />
                  <span>{label}</span>
                </span>
                <span className={styles.navCount}>{tabCounts[id]}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className={styles.sideFooter}>
          <div className={styles.adminMeta}>
            Signed in as <strong>{authState.admin?.email}</strong>
          </div>
          <div className={styles.sideActionRow}>
            <button type="button" onClick={toggleTheme} className="btn-secondary btn-sm" style={{ flex: 1 }}>
              {isDark ? <Sun size={13} /> : <Moon size={13} />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
            <button type="button" onClick={handleLogout} className="btn-secondary btn-sm" style={{ flex: 1 }}>
              <LogOut size={13} />
              <span>Sign Out</span>
            </button>
          </div>
          <Link href="/courses" className="btn-secondary btn-sm" style={{ width: '100%' }}>
            <ExternalLink size={12} />
            <span>Open Student Portal</span>
          </Link>
        </div>
      </aside>

      {/* Mobile & Tablet Sticky Header */}
      <div className={styles.mobileTopBar}>
        <div className={styles.mobileTopInner}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open admin menu"
              className="btn-secondary btn-sm"
            >
              <Menu size={15} />
            </button>
            <strong style={{ fontSize: '14px' }}>UIL Admin</strong>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className={`${styles.tag} ${styles.tagGreen}`}>
              <span className={styles.liveDot} />
              <span>{presence.onlineNow2m} Live</span>
            </span>
            <button type="button" onClick={toggleTheme} aria-label="Toggle theme" className="btn-secondary btn-sm">
              {isDark ? <Sun size={13} /> : <Moon size={13} />}
            </button>
          </div>
        </div>
        <div className={styles.mobileScrollTabs}>
          {NAV_TABS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => selectTab(id)}
              className={`${styles.mobilePillTab} ${tab === id ? styles.mobilePillTabActive : ''}`}
            >
              <span>{label}</span>
              <span className="sr-mono">({tabCounts[id]})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className={styles.drawerBackdrop}
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className={styles.drawerPanel}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <strong style={{ fontSize: '15px' }}>Admin Navigation</strong>
                <button type="button" onClick={() => setDrawerOpen(false)} className="btn-secondary btn-sm">
                  <X size={15} />
                </button>
              </div>
              <nav className={styles.navList}>
                {NAV_TABS.map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => selectTab(id)}
                    className={`${styles.navBtn} ${tab === id ? styles.navBtnActive : ''}`}
                  >
                    <span className={styles.navLeft}>
                      <Icon size={15} />
                      <span>{label}</span>
                    </span>
                    <span className={styles.navCount}>{tabCounts[id]}</span>
                  </button>
                ))}
              </nav>
            </div>
            <div className={styles.sideFooter}>
              <div className={styles.adminMeta}>{authState.admin?.email}</div>
              <button type="button" onClick={handleLogout} className="btn-secondary btn-sm">
                <LogOut size={13} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className={styles.main}>
        <div className={styles.topBar}>
          <div>
            <span className={styles.kicker}>Creator Operations • Live Telemetry</span>
            <h1 className={styles.pageTitle}>
              {NAV_TABS.find((t) => t.id === tab)?.label || 'Overview'}
            </h1>
            <p className={styles.pageSub}>
              Full visibility across live student sessions, email relays, submissions, feedback &amp; system updates.
            </p>
          </div>
          <div className={styles.topControls}>
            <button
              type="button"
              onClick={() => setLiveRefresh((v) => !v)}
              className="btn-secondary btn-sm"
            >
              {liveRefresh ? <Pause size={13} /> : <Play size={13} />}
              <span>{liveRefresh ? 'Live 15s: ON' : 'Live 15s: PAUSED'}</span>
            </button>
            <button
              type="button"
              onClick={() => openEmailComposer({ contextType: 'direct' })}
              className="btn-primary btn-sm"
            >
              <Mail size={13} />
              <span>Compose Email</span>
            </button>
            <button
              type="button"
              onClick={() => loadOverview(false)}
              disabled={loading}
              className="btn-secondary btn-sm"
            >
              <RefreshCw size={13} />
              <span>{loading ? 'Syncing…' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        {toast.msg && (
          <div className={`${styles.toast} ${toast.error ? styles.toastErr : ''}`}>
            <span>{toast.msg}</span>
            <button
              type="button"
              onClick={() => setToast({ msg: '', error: false })}
              style={{ border: 'none', background: 'transparent', color: 'inherit', cursor: 'pointer' }}
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* VIEW 1: OVERVIEW & LIVE RADAR */}
        {tab === 'overview' && (
          <>
            <div className={styles.kpiGrid}>
              <div className={styles.kpiCard}>
                <div className={styles.kpiHead}>
                  <span>Online Right Now (2m)</span>
                  <span className={styles.liveDot} />
                </div>
                <strong className={styles.kpiNum}>{presence.onlineNow2m}</strong>
                <span className={styles.kpiHint}>
                  {presence.byCategory2m?.verified || 0} Verified &bull;{' '}
                  {presence.byCategory2m?.unverified || 0} Unverified &bull;{' '}
                  {presence.byCategory2m?.guest || 0} Guests
                </span>
              </div>

              <div className={styles.kpiCard}>
                <div className={styles.kpiHead}>
                  <span>Active Last 15 Mins</span>
                  <Activity size={14} />
                </div>
                <strong className={styles.kpiNum}>{presence.active15m}</strong>
                <span className={styles.kpiHint}>
                  Mobile: {presence.byDevice?.mobile || 0} &bull; Desktop: {presence.byDevice?.desktop || 0}
                </span>
              </div>

              <div className={styles.kpiCard}>
                <div className={styles.kpiHead}>
                  <span>Verified Students</span>
                  <ShieldCheck size={14} />
                </div>
                <strong className={styles.kpiNum}>
                  {stats.verifiedUsersCount || 0} / {stats.studentsCount || 0}
                </strong>
                <span className={styles.kpiHint}>
                  {stats.verifiedPct || 0}% verified &bull; {stats.totalMockAttempts || 0} timed mocks saved
                </span>
              </div>

              <div className={styles.kpiCard}>
                <div className={styles.kpiHead}>
                  <span>Queues &amp; Ratings</span>
                  <MessageSquare size={14} />
                </div>
                <strong className={styles.kpiNum}>
                  {stats.pendingSubmissionsCount || 0} / {stats.openReportsCount || 0}
                </strong>
                <span className={styles.kpiHint}>
                  Pending Uploads / Open Reports &bull; Avg {stats.avgRating || '—'}★
                </span>
              </div>
            </div>

            <div className={styles.twoCol}>
              <div className={styles.panel}>
                <div className={styles.panelHead}>
                  <h2 className={styles.panelTitle}>Live Category Breakdown (Last 2m)</h2>
                  <span className={styles.panelSub}>Auto-updates every 15s</span>
                </div>
                <div>
                  <div className={styles.filterLabel} style={{ marginBottom: '6px' }}>
                    User Account Category
                  </div>
                  {renderCategoryBars(
                    presence.byCategory2m,
                    {
                      verified: 'Verified Students',
                      unverified: 'Unverified Students',
                      guest: 'Guests / Visitors',
                      admin: 'Admin Sessions',
                    },
                    'green'
                  )}
                </div>
                <div>
                  <div className={styles.filterLabel} style={{ marginBottom: '6px' }}>
                    Active Courses &amp; Pages
                  </div>
                  {renderCategoryBars(presence.byCourse, COURSE_LABELS, 'accent')}
                </div>
                <div>
                  <div className={styles.filterLabel} style={{ marginBottom: '6px' }}>
                    Live Activity Type
                  </div>
                  {renderCategoryBars(presence.byActivity, ACTIVITY_LABELS)}
                </div>
              </div>

              <div className={styles.panel}>
                <div className={styles.panelHead}>
                  <h2 className={styles.panelTitle}>Live Active Feed (Last 15 Mins)</h2>
                  <span className={styles.panelSub}>{presence.liveSessions?.length || 0} tracked</span>
                </div>
                {!presence.liveSessions?.length ? (
                  <p className={styles.panelSub}>No active sessions in the last 15 minutes yet.</p>
                ) : (
                  <div className={styles.sessionList}>
                    {presence.liveSessions.map((s) => (
                      <div key={s.sessionId} className={styles.sessionItem}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '13.5px' }}>
                            {s.userName || 'Guest Visitor'}{' '}
                            {s.userEmail ? (
                              <span style={{ fontWeight: 500, fontSize: '12px', color: 'var(--muted)' }}>
                                ({s.userEmail})
                              </span>
                            ) : null}
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '4px' }}>
                            <span
                              className={`${styles.tag} ${
                                s.category === 'verified'
                                  ? styles.tagGreen
                                  : s.category === 'unverified'
                                  ? styles.tagWarn
                                  : ''
                              }`}
                            >
                              {s.category}
                            </span>
                            <span className={styles.tag}>{COURSE_LABELS[s.courseId] || s.courseId}</span>
                            <span className={styles.tag}>{ACTIVITY_LABELS[s.activity] || s.activity}</span>
                          </div>
                        </div>
                        <div style={{ textAlign: 'right', fontSize: '12px', color: 'var(--muted)' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            {s.deviceType === 'mobile' ? <Smartphone size={12} /> : <Monitor size={12} />}
                            <span>{timeAgo(s.lastSeenAt)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className={styles.panel}>
              <div className={styles.panelHead}>
                <h2 className={styles.panelTitle}>Backend Infrastructure &amp; Brevo Email Relays</h2>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <span className={`${styles.tag} ${styles.tagGreen}`}>Neon Postgres: LIVE</span>
                  <span
                    className={`${styles.tag} ${
                      data?.integrations?.vercelBlob ? styles.tagGreen : styles.tagWarn
                    }`}
                  >
                    Vercel Blob: {data?.integrations?.vercelBlob ? 'LIVE' : 'OFF'}
                  </span>
                  <span
                    className={`${styles.tag} ${
                      data?.integrations?.greenApi ? styles.tagGreen : styles.tagWarn
                    }`}
                  >
                    Green API: {data?.integrations?.greenApi ? 'LIVE' : 'STANDBY'}
                  </span>
                </div>
              </div>
              <div className={styles.relayGrid}>
                {(data?.brevoAccounts || []).map((b) => (
                  <div key={b.label} className={styles.relayCard}>
                    <div className={styles.itemTop}>
                      <strong>{b.label.toUpperCase()} &bull; {b.senderEmail}</strong>
                      <span
                        className={`${styles.tag} ${
                          !b.relayEnabled
                            ? styles.tagDanger
                            : b.credits > 0
                            ? styles.tagGreen
                            : styles.tagWarn
                        }`}
                      >
                        {!b.relayEnabled ? 'SMTP INACTIVE' : b.credits > 0 ? 'ACTIVE' : 'QUOTA 0'}
                      </span>
                    </div>
                    <div className={styles.barLabels}>
                      <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Daily Credits Left</span>
                      <span className="sr-mono">{b.credits} / 300</span>
                    </div>
                    <div className={styles.barTrack}>
                      <div
                        className={`${styles.barFill} ${b.relayEnabled && b.credits > 0 ? styles.barFillGreen : ''}`}
                        style={{ width: `${Math.min(100, Math.round(((b.credits || 0) / 300) * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* VIEW 2: USERS & VERIFICATION */}
        {tab === 'users' && (
          <div className={styles.panel}>
            <div className={styles.toolbar}>
              <input
                type="search"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search student name or email…"
                className={styles.searchInput}
              />
              <div className={styles.chipGroup}>
                {[
                  { id: 'all', label: `All (${data?.users?.length || 0})` },
                  { id: 'online', label: 'Online Now' },
                  { id: 'verified', label: 'Verified' },
                  { id: 'unverified', label: 'Unverified' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setUserFilter(f.id)}
                    className={`${styles.chipBtn} ${userFilter === f.id ? styles.chipBtnActive : ''}`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.tableWrap}>
              <table className="study-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Status</th>
                    <th>Mocks</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => (
                    <tr key={u.uid}>
                      <td>
                        <strong>{u.full_name}</strong>
                        <div style={{ fontSize: '12px', color: 'var(--muted)' }}>{u.email}</div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                          <span className={`${styles.tag} ${u.email_verified ? styles.tagGreen : styles.tagWarn}`}>
                            {u.email_verified ? 'Verified' : 'Unverified'}
                          </span>
                          {u.is_online_now && (
                            <span className={`${styles.tag} ${styles.tagGreen}`}>Online</span>
                          )}
                        </div>
                      </td>
                      <td className="sr-mono">{u.mock_count || 0}</td>
                      <td className="sr-mono" style={{ fontSize: '12px' }}>
                        {formatDateTime(u.created_at)}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {!u.email_verified && (
                            <>
                              <button
                                type="button"
                                disabled={actionBusyId === `verify_user-${u.uid}`}
                                onClick={() => handleUserAction('verify_user', u.uid, 'verify account')}
                                className="btn-secondary btn-sm"
                              >
                                <CheckCircle2 size={12} />
                                <span>Verify</span>
                              </button>
                              <button
                                type="button"
                                disabled={actionBusyId === `send_reverify-${u.uid}`}
                                onClick={() => handleUserAction('send_reverify', u.uid, 'send re-verify email')}
                                className="btn-secondary btn-sm"
                              >
                                <Send size={12} />
                                <span>Send 1-Click</span>
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              openEmailComposer({
                                toEmail: u.email,
                                toName: u.full_name,
                                subject: `Message from Unilorin Exam Prep`,
                                contextType: 'user',
                                contextId: u.uid,
                              })
                            }
                            className="btn-secondary btn-sm"
                          >
                            <Mail size={12} />
                            <span>Email</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VIEW 3: UPLOADS, REPORTS & WHATSAPP */}
        {tab === 'submissions' && (
          <div className={styles.panel}>
            <div className={styles.chipGroup}>
              {[
                { id: 'submissions', label: `Course Uploads (${data?.submissions?.length || 0})` },
                { id: 'reports', label: `Question Reports (${data?.reports?.length || 0})` },
                { id: 'whatsapp', label: `WhatsApp Bot Chats (${data?.whatsappSessions?.length || 0})` },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSubFilter(s.id)}
                  className={`${styles.chipBtn} ${subFilter === s.id ? styles.chipBtnActive : ''}`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {subFilter === 'submissions' && (
              <div className={styles.cardGrid}>
                {(data?.submissions || []).map((s) => (
                  <div key={s.id} className={styles.itemCard}>
                    <div className={styles.itemTop}>
                      <div>
                        <strong>{s.course_code}{s.course_title ? ` — ${s.course_title}` : ''}</strong>
                        <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                          {s.department || 'No dept'} &bull; {String(s.exam_format || 'cbt').toUpperCase()} &bull; {formatDateTime(s.created_at)}
                        </div>
                      </div>
                      <span
                        className={`${styles.tag} ${
                          s.status === 'published'
                            ? styles.tagGreen
                            : s.status === 'reviewed'
                            ? ''
                            : styles.tagWarn
                        }`}
                      >
                        {String(s.status || 'pending').toUpperCase()}
                      </span>
                    </div>
                    <div style={{ fontSize: '13px' }}>
                      From <strong>{s.submitter_name || 'Anonymous'}</strong> ({s.submitter_contact || 'no contact'})
                    </div>
                    {s.notes && <p className={styles.itemMsg}>{s.notes}</p>}
                    {Array.isArray(s.uploaded_files) && s.uploaded_files.length > 0 && (
                      <div className={styles.fileRow}>
                        {s.uploaded_files.map((f, idx) => (
                          <a
                            key={f.url || idx}
                            href={f.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.fileChip}
                          >
                            <span>{f.name}</span>
                            <ExternalLink size={11} />
                          </a>
                        ))}
                      </div>
                    )}
                    {Array.isArray(s.drive_links) && s.drive_links.length > 0 && (
                      <div className={styles.fileRow}>
                        {s.drive_links.map((url, idx) => (
                          <a
                            key={url + idx}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.fileChip}
                          >
                            <span>Drive Link {idx + 1}</span>
                            <ExternalLink size={11} />
                          </a>
                        ))}
                      </div>
                    )}
                    <div className={styles.itemActions}>
                      {s.status !== 'published' ? (
                        <button
                          type="button"
                          onClick={() => patchStatus({ submissionId: s.id, status: 'published' })}
                          className="btn-primary btn-sm"
                        >
                          <CheckCircle2 size={12} />
                          <span>Mark Published</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => patchStatus({ submissionId: s.id, status: 'pending' })}
                          className="btn-secondary btn-sm"
                        >
                          <RotateCcw size={12} />
                          <span>Reopen</span>
                        </button>
                      )}
                      {String(s.submitter_contact || '').includes('@') && (
                        <button
                          type="button"
                          onClick={() =>
                            openEmailComposer({
                              toEmail: s.submitter_contact,
                              toName: s.submitter_name || '',
                              subject: `Update on your ${s.course_code} submission — UIL Prep`,
                              message: `Thank you for submitting ${s.course_code} materials to Unilorin Exam Prep.\n\nYour uploaded materials have been reviewed and updated cleanly on the portal!`,
                              contextType: 'submission',
                              contextId: s.id,
                            })
                          }
                          className="btn-secondary btn-sm"
                        >
                          <Mail size={12} />
                          <span>Reply Submitter</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {subFilter === 'reports' && (
              <div className={styles.cardGrid}>
                {(data?.reports || []).map((r) => (
                  <div key={r.id} className={styles.itemCard}>
                    <div className={styles.itemTop}>
                      <div>
                        <strong>{r.course_id.toUpperCase()} &bull; {r.question_id}</strong>
                        <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                          {r.reason} &bull; {formatDateTime(r.created_at)}
                        </div>
                      </div>
                      <span className={`${styles.tag} ${r.status === 'resolved' ? styles.tagGreen : styles.tagWarn}`}>
                        {String(r.status).toUpperCase()}
                      </span>
                    </div>
                    {r.question_excerpt && (
                      <p className={styles.itemMsg} style={{ fontStyle: 'italic' }}>
                        &ldquo;{r.question_excerpt}&rdquo;
                      </p>
                    )}
                    {r.details && <p className={styles.itemMsg}>{r.details}</p>}
                    <div style={{ fontSize: '12.5px', color: 'var(--muted)' }}>
                      By {r.user_name || 'Student'} ({r.user_email || '—'})
                    </div>
                    <div className={styles.itemActions}>
                      <button
                        type="button"
                        onClick={() =>
                          patchStatus({
                            reportId: r.id,
                            status: r.status === 'resolved' ? 'open' : 'resolved',
                          })
                        }
                        className="btn-secondary btn-sm"
                      >
                        {r.status === 'resolved' ? 'Reopen' : 'Mark Resolved'}
                      </button>
                      {r.user_email && (
                        <button
                          type="button"
                          onClick={() =>
                            openEmailComposer({
                              toEmail: r.user_email,
                              toName: r.user_name || '',
                              subject: `Re: ${r.course_id.toUpperCase()} Question Report (${r.question_id})`,
                              message: `Thank you for reporting ${r.question_id} in ${r.course_id.toUpperCase()}.\n\nWe have reviewed the question and updated it cleanly.`,
                              contextType: 'report',
                              contextId: r.id,
                            })
                          }
                          className="btn-secondary btn-sm"
                        >
                          <Mail size={12} />
                          <span>Reply via Email</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {subFilter === 'whatsapp' && (
              <div className={styles.tableWrap}>
                <table className="study-table">
                  <thead>
                    <tr>
                      <th>Track Code</th>
                      <th>Student</th>
                      <th>Course</th>
                      <th>Last Message</th>
                      <th>Mode</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.whatsappSessions || []).map((w) => (
                      <tr key={w.id}>
                        <td className="sr-mono">{w.tracking_code}</td>
                        <td>{w.user_name || w.user_email || w.phone_digits || 'Visitor'}</td>
                        <td className="sr-mono">{(w.course_id || 'GENERAL').toUpperCase()}</td>
                        <td>{w.last_message || '—'}</td>
                        <td>{w.handoff ? 'HUMAN HANDOFF' : 'BOT AUTO'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* VIEW 4: FEEDBACK & SENT EMAILS */}
        {tab === 'emails' && (
          <div className={styles.twoCol}>
            <div className={styles.panel}>
              <div className={styles.panelHead}>
                <h2 className={styles.panelTitle}>Student Feedback ({data?.feedback?.length || 0})</h2>
                <span className={styles.panelSub}>Avg {stats.avgRating || '—'}★</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {(data?.feedback || []).map((f) => (
                  <div key={f.id} className={styles.itemCard}>
                    <div className={styles.itemTop}>
                      <div>
                        <strong>{f.user_name || 'Student'}</strong> ({f.user_email || 'Verified'})
                        <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                          {f.category} &bull; {(f.course_id || 'general').toUpperCase()} &bull; {formatDateTime(f.created_at)}
                        </div>
                      </div>
                      <span className={`${styles.tag} ${styles.tagWarn}`}>{'★'.repeat(f.rating)}</span>
                    </div>
                    <p className={styles.itemMsg}>{f.message}</p>
                    {f.user_email && (
                      <div className={styles.itemActions}>
                        <button
                          type="button"
                          onClick={() =>
                            openEmailComposer({
                              toEmail: f.user_email,
                              toName: f.user_name || '',
                              subject: `Re: Your feedback on Unilorin Exam Prep`,
                              message: `Thanks for sharing your feedback with us!\n\n`,
                              contextType: 'feedback',
                              contextId: f.id,
                            })
                          }
                          className="btn-secondary btn-sm"
                        >
                          <Mail size={12} />
                          <span>Reply via Email</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.panel}>
              <div className={styles.panelHead}>
                <h2 className={styles.panelTitle}>Sent Emails &amp; Campaigns</h2>
                <button
                  type="button"
                  onClick={() => openEmailComposer({ contextType: 'direct' })}
                  className="btn-secondary btn-sm"
                >
                  <Mail size={12} />
                  <span>New Email</span>
                </button>
              </div>
              {Array.isArray(data?.campaignSummary) && data.campaignSummary.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {data.campaignSummary.map((c) => (
                    <span key={c.campaign_id} className={`${styles.tag} ${styles.tagGreen}`}>
                      {c.campaign_id}: {c.total_sent} sent
                    </span>
                  ))}
                </div>
              )}
              {!data?.emailLogs?.length ? (
                <p className={styles.panelSub}>
                  Direct admin replies sent from this dashboard will appear here with sender telemetry.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {data.emailLogs.map((l) => (
                    <div key={l.id} className={styles.itemCard}>
                      <div className={styles.itemTop}>
                        <strong>{l.subject}</strong>
                        <span className={`${styles.tag} ${styles.tagGreen}`}>
                          {l.sender_used || 'Brevo'}
                        </span>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                        To: <strong>{l.to_email}</strong> &bull; {l.context_type} &bull; {formatDateTime(l.sent_at)}
                      </div>
                      {l.body_preview && <p className={styles.itemMsg}>{l.body_preview}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW 5: SYSTEM, COURSE MATRIX & CHANGELOG */}
        {tab === 'system' && (
          <>
            <div className={styles.panel}>
              <div className={styles.panelHead}>
                <h2 className={styles.panelTitle}>Live Course &amp; Question Bank Inventory</h2>
                <span className={styles.panelSub}>{data?.catalogSummary?.length || 0} categorized courses</span>
              </div>
              <div className={styles.tableWrap}>
                <table className="study-table">
                  <thead>
                    <tr>
                      <th>Course</th>
                      <th>Department</th>
                      <th>Set A / B / C</th>
                      <th>Total CBT</th>
                      <th>Written Theory</th>
                      <th>PDFs</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.catalogSummary || []).map((c) => (
                      <tr key={c.id}>
                        <td>
                          <strong>{c.code}</strong> — {c.title}
                        </td>
                        <td>{c.department}</td>
                        <td className="sr-mono">
                          {c.setA} / {c.setB} / {c.setC || 0}
                        </td>
                        <td className="sr-mono"><strong>{c.totalCbt}</strong></td>
                        <td className="sr-mono">{c.theory}</td>
                        <td className="sr-mono">{c.materials}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className={styles.twoCol}>
              <div className={styles.panel}>
                <div className={styles.panelHead}>
                  <h2 className={styles.panelTitle}>What We Have Built &amp; Shipped</h2>
                  <span className={styles.panelSub}>Platform Release Log</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {(data?.changelog || []).map((item) => (
                    <div key={item.version} className={styles.changelogCard}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginBottom: '4px' }}>
                        <strong>{item.version} &bull; {item.title}</strong>
                        <span className="sr-mono" style={{ fontSize: '11.5px', color: 'var(--muted)' }}>
                          {item.date}
                        </span>
                      </div>
                      <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', lineHeight: 1.55 }}>
                        {item.highlights.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div className={styles.panel}>
                <div className={styles.panelHead}>
                  <h2 className={styles.panelTitle}>Admin Audit Activity</h2>
                  <span className={styles.panelSub}>{data?.auditLogs?.length || 0} recent events</span>
                </div>
                {!data?.auditLogs?.length ? (
                  <p className={styles.panelSub}>Admin actions will log here automatically.</p>
                ) : (
                  <div className={styles.sessionList}>
                    {data.auditLogs.map((a) => (
                      <div key={a.id} className={styles.sessionItem}>
                        <div>
                          <strong>{a.action}</strong> {a.target ? `• ${a.target}` : ''}
                          {a.details && (
                            <div style={{ fontSize: '12px', color: 'var(--muted)' }}>{a.details}</div>
                          )}
                        </div>
                        <span className="sr-mono" style={{ fontSize: '11.5px', color: 'var(--muted)' }}>
                          {formatDateTime(a.created_at)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>

      {/* INLINE EMAIL COMPOSER MODAL */}
      {emailModal.open && (
        <div
          className={styles.modalBackdrop}
          onClick={(e) => {
            if (e.target === e.currentTarget && !emailModal.busy) {
              setEmailModal((p) => ({ ...p, open: false }));
            }
          }}
        >
          <div className={styles.modalBox} role="dialog" aria-modal="true" aria-label="Compose Admin Email">
            <div className={styles.itemTop}>
              <div>
                <span className={styles.kicker}>Send Branded Reply via Brevo</span>
                <h3 style={{ margin: '4px 0 0', fontSize: '1.25rem' }}>Email Recipient</h3>
              </div>
              <button
                type="button"
                disabled={emailModal.busy}
                onClick={() => setEmailModal((p) => ({ ...p, open: false }))}
                className="btn-secondary btn-sm"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={submitEmailComposer} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Recipient Email</label>
                <input
                  type="email"
                  required
                  value={emailModal.toEmail}
                  onChange={(e) => setEmailModal((p) => ({ ...p, toEmail: e.target.value }))}
                  placeholder="student@example.com"
                  className={styles.textInput}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Recipient Name</label>
                <input
                  type="text"
                  value={emailModal.toName}
                  onChange={(e) => setEmailModal((p) => ({ ...p, toName: e.target.value }))}
                  placeholder="Student name (optional)"
                  className={styles.textInput}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Subject</label>
                <input
                  type="text"
                  required
                  value={emailModal.subject}
                  onChange={(e) => setEmailModal((p) => ({ ...p, subject: e.target.value }))}
                  placeholder="Update from Unilorin Exam Prep"
                  className={styles.textInput}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Message</label>
                <textarea
                  required
                  rows={5}
                  value={emailModal.message}
                  onChange={(e) => setEmailModal((p) => ({ ...p, message: e.target.value }))}
                  placeholder="Write your reply here..."
                  className={styles.textareaInput}
                />
              </div>
              {emailModal.error && (
                <div className={`${styles.toast} ${styles.toastErr}`}>{emailModal.error}</div>
              )}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button
                  type="button"
                  disabled={emailModal.busy}
                  onClick={() => setEmailModal((p) => ({ ...p, open: false }))}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={emailModal.busy} className="btn-primary">
                  <Send size={14} />
                  <span>{emailModal.busy ? 'Sending Email…' : 'Send Branded Email'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminClient() {
  return (
    <Suspense
      fallback={
        <div className={styles.authPage}>
          <div className={styles.authCard}>
            <span className={styles.kicker}>Admin Command Center</span>
            <h1 style={{ margin: 0, fontSize: '1.45rem' }}>Loading…</h1>
          </div>
        </div>
      }
    >
      <AdminClientInner />
    </Suspense>
  );
}
