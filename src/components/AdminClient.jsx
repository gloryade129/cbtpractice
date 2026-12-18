'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  FileUp,
  Flag,
  LayoutGrid,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  MessageSquare,
  Monitor,
  Moon,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { ADMIN_EMAIL } from '@/lib/contactConfig';
import styles from './AdminClient.module.css';

const COURSE_LABELS = {
  cos201: 'COS 201',
  ift211: 'IFT 211',
  mcm201: 'MCM 201',
  courses: 'Directory',
  home: 'Home',
};

const ACTIVITY_LABELS = {
  mock: 'Timed Mock',
  drill: 'CBT Drill',
  theory: 'Written Exam',
  notes: 'Study Notes',
  materials: 'PDF Reader',
  admin: 'Admin Desk',
  browsing: 'Browsing',
};

const AVATAR_TONES = ['#fde8ef', '#f4f4f5', '#e5edfd', '#e6f7ef', '#fef3e2'];

function getInitials(name, email) {
  const clean = String(name || '').trim();
  if (clean) {
    const parts = clean.split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return clean.slice(0, 2).toUpperCase();
  }
  return String(email || 'ST').slice(0, 2).toUpperCase();
}

function getAvatarTone(seed) {
  const s = String(seed || 'u');
  let h = 0;
  for (let i = 0; i < s.length; i += 1) {
    h = (h * 31 + s.charCodeAt(i)) % AVATAR_TONES.length;
  }
  return AVATAR_TONES[Math.abs(h)];
}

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

function formatRelative(iso, mounted) {
  if (!iso || !mounted) return 'Live';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const m = Math.floor(diffSec / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  return `${h}h ago`;
}

function ProgressRing({ pct = 0, tone = 'indigo', size = 26 }) {
  const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
  const stroke = 3.2;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;
  const color =
    tone === 'berry'
      ? '#3f3f46'
      : tone === 'green'
      ? '#18181b'
      : tone === 'amber'
      ? '#52525b'
      : '#27272a';

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" style={{ flexShrink: 0 }}>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.12"
        strokeWidth={stroke}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </svg>
  );
}

function AdminClientInner() {
  const searchParams = useSearchParams();
  const setupToken = searchParams.get('setup') || '';

  const [mounted, setMounted] = useState(false);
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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [navGroupsOpen, setNavGroupsOpen] = useState({ inbox: true, ops: true });
  const [chartMode, setChartMode] = useState('signups');
  const [trackerMode, setTrackerMode] = useState('students');
  const [trackerSearch, setTrackerSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [userFilter, setUserFilter] = useState('all');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [liveRefresh, setLiveRefresh] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [toast, setToast] = useState({ msg: '', error: false });
  const [actionBusyId, setActionBusyId] = useState('');
  const [healthBusy, setHealthBusy] = useState('');
  const [healthResult, setHealthResult] = useState(null);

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
    setMounted(true);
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
              ? 'Account verified cleanly.'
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

  const runHealthCheckAction = async () => {
    setHealthBusy('check');
    try {
      const res = await fetch('/api/admin/actions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'run_health_check' }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(json.error || 'Health check failed.', true);
        return;
      }
      setHealthResult(json.health || null);
      showToast(
        `Backend health: ${String(json.health?.status || 'checked').toUpperCase()} (${json.health?.checks?.database?.latencyMs ?? '?'}ms DB, ${json.health?.checks?.brevo?.totalActiveCredits ?? 0} Brevo credits)`
      );
      loadOverview(true);
    } catch {
      showToast('Network error running health check.', true);
    } finally {
      setHealthBusy('');
    }
  };

  const sendTestAlertAction = async () => {
    setHealthBusy('test');
    try {
      const res = await fetch('/api/admin/actions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send_test_alert' }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(json.error || 'Could not send test alert.', true);
        return;
      }
      showToast(
        `Test alert sent to ${authState.admin?.email || ADMIN_EMAIL} via ${json.senderUsed || 'Brevo'}${
          json.whatsappSent ? ' + WhatsApp' : ''
        }.`
      );
      loadOverview(true);
    } catch {
      showToast('Network error sending test alert.', true);
    } finally {
      setHealthBusy('');
    }
  };

  const toggleAlertSetting = async (key) => {
    const current = data?.alertSettings || {
      emailAlertsEnabled: true,
      dashboardBannerEnabled: true,
      criticalOnly: true,
      cooldownMinutes: 240,
    };
    const nextVal = !current[key];
    setHealthBusy(`pref-${key}`);
    try {
      const res = await fetch('/api/admin/actions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update_alert_settings',
          settings: { [key]: nextVal },
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(json.error || 'Could not save alert preference.', true);
        return;
      }
      setData((prev) => (prev ? { ...prev, alertSettings: json.alertSettings } : prev));
      showToast('Alert setting saved.');
    } catch {
      showToast('Network error saving setting.', true);
    } finally {
      setHealthBusy('');
    }
  };

  const resolveAllAlertsAction = async () => {
    setHealthBusy('resolve-all');
    try {
      const res = await fetch('/api/admin/actions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'resolve_all_alerts' }),
      });
      if (res.ok) {
        showToast('All open alerts marked resolved.');
        loadOverview(true);
      }
    } catch {
      showToast('Unable to resolve alerts.', true);
    } finally {
      setHealthBusy('');
    }
  };

  const togglePricingSurveyAction = async (nextEnabled) => {
    setHealthBusy('pricing_survey');
    try {
      const res = await fetch('/api/admin/actions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'toggle_pricing_survey', enabled: nextEnabled }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        setData((prev) =>
          prev ? { ...prev, pricingSurveyEnabled: Boolean(json.pricingSurveyEnabled) } : prev
        );
        showToast(
          json.pricingSurveyEnabled
            ? 'Pricing Survey popup turned ON for verified students.'
            : 'Pricing Survey popup paused (OFF).'
        );
      } else {
        showToast(json.error || 'Unable to update Pricing Survey toggle.', true);
      }
    } catch {
      showToast('Network error updating Pricing Survey toggle.', true);
    } finally {
      setHealthBusy('');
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

  const trackerStudents = useMemo(() => {
    const list = data?.users || [];
    const q = trackerSearch.trim().toLowerCase();
    const filtered = q
      ? list.filter(
          (u) =>
            String(u.full_name || '').toLowerCase().includes(q) ||
            String(u.email || '').toLowerCase().includes(q)
        )
      : list;
    return filtered.slice(0, 6);
  }, [data?.users, trackerSearch]);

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
            <p style={{ margin: 0, fontSize: '13.5px', opacity: 0.72, lineHeight: 1.5 }}>
              {showSetup
                ? `Set your dedicated Admin Password for ${authState.inviteEmail}.`
                : 'Sign in with your dedicated Admin credentials to manage live students, Brevo relays, feedback, and uploads.'}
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
              <button
                type="submit"
                disabled={setupForm.busy}
                className={styles.darkCtaBtn}
                style={{ justifyContent: 'center', height: '42px' }}
              >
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
              <button
                type="submit"
                disabled={loginForm.busy}
                className={styles.darkCtaBtn}
                style={{ justifyContent: 'center', height: '42px' }}
              >
                <span>{loginForm.busy ? 'Signing In…' : 'Sign In to Command Center'}</span>
              </button>
              <Link
                href="/"
                className={styles.outlinePillBtn}
                style={{ height: '40px', textDecoration: 'none' }}
              >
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

  const brevoAccounts = data?.brevoAccounts || [];
  const activeRelaysCount = brevoAccounts.filter((b) => b.relayEnabled && b.credits > 0).length;
  const totalActiveCredits = brevoAccounts.reduce(
    (sum, b) => sum + (b.relayEnabled ? b.credits || 0 : 0),
    0
  );
  const totalRelayPoolMax = Math.max(300, brevoAccounts.length * 300);
  const openAlertsCount = stats.openAlertsCount || 0;
  const alertSettings = data?.alertSettings || {
    emailAlertsEnabled: true,
    dashboardBannerEnabled: true,
    criticalOnly: true,
    cooldownMinutes: 240,
  };
  const showDashboardAlertUi = alertSettings.dashboardBannerEnabled !== false && openAlertsCount > 0;
  const pendingQueueCount =
    (stats.pendingSubmissionsCount || 0) +
    (stats.openReportsCount || 0) +
    (showDashboardAlertUi ? openAlertsCount : 0);
  const latestOpenAlert = showDashboardAlertUi
    ? (data?.systemAlerts || []).find((a) => a.status === 'open') || null
    : null;

  const firstName =
    String(authState.admin?.fullName || 'Glory').trim().split(/\s+/)[0] || 'Glory';
  const adminInitials = getInitials(authState.admin?.fullName, authState.admin?.email);

  const primaryNav = [
    { id: 'overview', label: 'Dashboard', Icon: LayoutGrid, badge: null },
    { id: 'live', label: 'Live Activity', Icon: Activity, badge: presence.onlineNow2m || 0 },
    { id: 'users', label: 'Students', Icon: Users, badge: stats.studentsCount || 0 },
    { id: 'emails', label: 'Messages', Icon: MessageSquare, badge: stats.feedbackCount || 0 },
  ];

  const secondaryNav = [
    {
      id: 'submissions-uploads',
      tab: 'submissions',
      sub: 'submissions',
      label: 'Course Uploads',
      Icon: FileUp,
      badge: stats.pendingSubmissionsCount || null,
    },
    {
      id: 'submissions-reports',
      tab: 'submissions',
      sub: 'reports',
      label: 'Question Reports',
      Icon: Flag,
      badge: stats.openReportsCount || null,
    },
    {
      id: 'submissions-wa',
      tab: 'submissions',
      sub: 'whatsapp',
      label: 'WhatsApp Chats',
      Icon: MessageCircle,
      badge: null,
    },
    {
      id: 'relays',
      tab: 'relays',
      sub: null,
      label: 'Email Relays',
      Icon: Server,
      badge: `${activeRelaysCount}/${brevoAccounts.length || 4}`,
    },
    {
      id: 'survey',
      tab: 'survey',
      sub: null,
      label: 'Pricing Survey',
      Icon: BarChart3,
      badge: data?.pricingSurvey?.totalResponses || null,
    },
    {
      id: 'alerts',
      tab: 'alerts',
      sub: null,
      label: 'System Alerts',
      Icon: AlertTriangle,
      badge: openAlertsCount || null,
    },
    {
      id: 'system',
      tab: 'system',
      sub: null,
      label: 'System & Logs',
      Icon: SlidersHorizontal,
      badge: null,
    },
  ];

  const selectView = (nextTab, nextSub = null) => {
    setTab(nextTab);
    if (nextSub) setSubFilter(nextSub);
    setDrawerOpen(false);
  };

  const isSecondaryActive = (item) => {
    if (item.tab === 'submissions') {
      return tab === 'submissions' && subFilter === item.sub;
    }
    return tab === item.tab;
  };

  // Build Chart Series for the Dashboard column chart
  let chartTitle = 'Student activity';
  let chartHeadline = '0';
  let chartUnit = 'signups / 7d';
  let chartBars = [];

  if (chartMode === 'signups') {
    const raw = data?.dailySignups || [];
    const days = raw.length
      ? raw
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => ({ dayLabel: d, count: 0 }));
    const total7d = days.reduce((sum, d) => sum + (d.count || 0), 0);
    chartTitle = 'Student signups';
    chartHeadline = String(total7d);
    chartUnit = 'last 7 days';
    chartBars = days.map((d) => ({ label: d.dayLabel, value: d.count || 0 }));
  } else if (chartMode === 'categories') {
    chartTitle = 'Live categories';
    const cats = [
      { label: 'Verified', value: presence.byCategory2m?.verified || 0 },
      { label: 'Unverified', value: presence.byCategory2m?.unverified || 0 },
      { label: 'Guests', value: presence.byCategory2m?.guest || 0 },
      { label: 'Admins', value: presence.byCategory2m?.admin || 0 },
    ];
    chartHeadline = String(presence.onlineNow2m || 0);
    chartUnit = 'online right now';
    chartBars = cats;
  } else if (chartMode === 'courses') {
    chartTitle = 'Active courses';
    const courseEntries = Object.entries(presence.byCourse || {});
    chartBars = courseEntries.length
      ? courseEntries.slice(0, 7).map(([k, v]) => ({ label: COURSE_LABELS[k] || k, value: v }))
      : [
          { label: 'COS 201', value: 0 },
          { label: 'IFT 211', value: 0 },
          { label: 'MCM 201', value: 0 },
          { label: 'Home', value: 0 },
        ];
    chartHeadline = String(presence.active15m || 0);
    chartUnit = 'sessions (15m)';
  } else {
    chartTitle = 'Brevo credits';
    chartBars = brevoAccounts.length
      ? brevoAccounts.map((b) => ({
          label: b.label.toUpperCase(),
          value: b.relayEnabled ? b.credits || 0 : 0,
        }))
      : [
          { label: 'KEY1', value: 0 },
          { label: 'KEY2', value: 0 },
          { label: 'KEY3', value: 0 },
          { label: 'KEY4', value: 0 },
        ];
    chartHeadline = String(totalActiveCredits);
    chartUnit = 'credits ready';
  }

  const maxChartVal = Math.max(1, ...chartBars.map((b) => b.value));
  const peakIndex = chartBars.reduce(
    (bestIdx, item, i, arr) => (item.value > arr[bestIdx].value ? i : bestIdx),
    0
  );
  const yAxisTicks = [
    maxChartVal,
    Math.round(maxChartVal * 0.75),
    Math.round(maxChartVal * 0.5),
    Math.round(maxChartVal * 0.25),
    0,
  ];

  // Right-rail People list: show live sessions first, otherwise recent students
  const livePeopleList =
    presence.liveSessions && presence.liveSessions.length > 0
      ? presence.liveSessions.slice(0, 4).map((s) => ({
          id: s.sessionId,
          name: s.userName || 'Guest Visitor',
          subtitle: s.userEmail
            ? `${s.userEmail} · ${COURSE_LABELS[s.courseId] || s.courseId}`
            : `${COURSE_LABELS[s.courseId] || s.courseId} · ${ACTIVITY_LABELS[s.activity] || s.activity}`,
          email: s.userEmail || '',
          online: true,
        }))
      : (data?.users || []).slice(0, 4).map((u) => ({
          id: u.uid,
          name: u.full_name || 'Student',
          subtitle: `${u.email} · ${u.email_verified ? 'Verified' : 'Pending'}`,
          email: u.email,
          online: Boolean(u.is_online_now),
        }));

  const renderCategoryBars = (entries, labelMap = {}, tone = 'indigo') => {
    const pairs = Object.entries(entries || {}).sort((a, b) => b[1] - a[1]);
    const max = Math.max(1, ...pairs.map(([, v]) => v));
    if (!pairs.length) {
      return <p style={{ margin: 0, fontSize: '13px', color: 'var(--ad-muted)' }}>No active sessions recorded yet.</p>;
    }
    return (
      <div className={styles.barList}>
        {pairs.map(([k, count]) => (
          <div key={k} className={styles.barRow}>
            <div className={styles.barLabels}>
              <span>{labelMap[k] || k}</span>
              <span>{count}</span>
            </div>
            <div className={styles.barTrack}>
              <div
                className={`${styles.barFill} ${
                  tone === 'berry' ? styles.barFillBerry : tone === 'green' ? styles.barFillGreen : ''
                }`}
                style={{ width: `${Math.max(8, Math.round((count / max) * 100))}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderNavContent = (collapsed = false) => (
    <>
      <div className={styles.sideTop}>
        <div className={styles.brandRow}>
          <div className={styles.brandLeft}>
            <span className={styles.brandMark}>U</span>
            {!collapsed && <span className={styles.brandName}>uil prep</span>}
          </div>
          {!drawerOpen && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed((v) => !v)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className={styles.collapseBtn}
            >
              {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
            </button>
          )}
        </div>

        <nav className={styles.navGroup} aria-label="Primary Admin Views">
          {primaryNav.map(({ id, label, Icon, badge }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                title={collapsed ? label : undefined}
                onClick={() => selectView(id)}
                className={`${styles.navBtn} ${active ? styles.navBtnActive : ''}`}
              >
                <span className={styles.navLeft}>
                  <Icon size={17} />
                  {!collapsed && <span>{label}</span>}
                </span>
                {!collapsed && badge !== null && <span className={styles.navCount}>{badge}</span>}
              </button>
            );
          })}
        </nav>

        <div className={styles.navDivider} />

        {collapsed ? (
          <nav className={styles.navGroup} aria-label="Operations & Relays">
            {secondaryNav.map((item) => {
              const active = isSecondaryActive(item);
              const Icon = item.Icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.label}
                  onClick={() => selectView(item.tab, item.sub)}
                  className={`${styles.navBtn} ${active ? styles.navBtnActive : ''}`}
                >
                  <span className={styles.navLeft}>
                    <Icon size={16} />
                  </span>
                </button>
              );
            })}
          </nav>
        ) : (
          <nav className={styles.navGroup} aria-label="Operations & Relays">
            <button
              type="button"
              onClick={() => setNavGroupsOpen((p) => ({ ...p, inbox: !p.inbox }))}
              className={styles.navDropdownBtn}
              aria-expanded={navGroupsOpen.inbox}
            >
              <span>Submissions &amp; Inbox</span>
              {navGroupsOpen.inbox ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>
            {navGroupsOpen.inbox && (
              <div className={styles.navDropdownMenu}>
                {secondaryNav
                  .filter((i) => i.tab === 'submissions')
                  .map((item) => {
                    const active = isSecondaryActive(item);
                    const Icon = item.Icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => selectView(item.tab, item.sub)}
                        className={`${styles.navBtn} ${active ? styles.navBtnActive : ''}`}
                      >
                        <span className={styles.navLeft}>
                          <Icon size={16} />
                          <span>{item.label}</span>
                        </span>
                        {item.badge !== null && <span className={styles.navCount}>{item.badge}</span>}
                      </button>
                    );
                  })}
              </div>
            )}

            <button
              type="button"
              onClick={() => setNavGroupsOpen((p) => ({ ...p, ops: !p.ops }))}
              className={styles.navDropdownBtn}
              aria-expanded={navGroupsOpen.ops}
              style={{ marginTop: 6 }}
            >
              <span>Platform &amp; Controls</span>
              {navGroupsOpen.ops ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>
            {navGroupsOpen.ops && (
              <div className={styles.navDropdownMenu}>
                {secondaryNav
                  .filter((i) => i.tab !== 'submissions')
                  .map((item) => {
                    const active = isSecondaryActive(item);
                    const Icon = item.Icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => selectView(item.tab, item.sub)}
                        className={`${styles.navBtn} ${active ? styles.navBtnActive : ''}`}
                      >
                        <span className={styles.navLeft}>
                          <Icon size={16} />
                          <span>{item.label}</span>
                        </span>
                        {item.badge !== null && <span className={styles.navCount}>{item.badge}</span>}
                      </button>
                    );
                  })}
              </div>
            )}
          </nav>
        )}
      </div>

      <div className={styles.sideFooter}>
        <div className={styles.profileRow}>
          <div className={styles.avatarWrap}>
            <span>{adminInitials}</span>
            <span className={styles.avatarOnlineDot} />
          </div>
          {!collapsed && (
            <div className={styles.profileMeta}>
              <div className={styles.profileName}>{authState.admin?.fullName || 'Glory Adeniran'}</div>
              <div className={styles.profileEmail}>{authState.admin?.email}</div>
            </div>
          )}
        </div>

        {!collapsed && (
          <div className={styles.sideMiniActions}>
            <button type="button" onClick={toggleTheme} className={styles.iconPillBtn}>
              {isDark ? <Sun size={13} /> : <Moon size={13} />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
            <Link href="/courses" className={styles.iconPillBtn}>
              <ExternalLink size={13} />
              <span>Portal</span>
            </Link>
            <button type="button" onClick={handleLogout} aria-label="Sign out" className={styles.iconPillBtn}>
              <LogOut size={13} />
            </button>
          </div>
        )}
      </div>
    </>
  );

  return (
    <div className={`${styles.shell} ${sidebarCollapsed ? styles.shellCollapsed : ''}`}>
      {/* Desktop Sidebar */}
      <aside className={styles.sidebar} aria-label="Admin Navigation">
        {renderNavContent(sidebarCollapsed)}
      </aside>

      {/* Mobile Compact Header */}
      <header className={styles.mobileTopBar}>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open menu"
          className={styles.mobileBrandBtn}
        >
          <span className={styles.mobileIconBtn}>
            <Menu size={16} />
          </span>
          <span className={styles.brandMark} style={{ width: 28, height: 28, borderRadius: 8, fontSize: 12 }}>
            U
          </span>
          <span>uil prep</span>
        </button>

        <div className={styles.mobileTopRight}>
          <button
            type="button"
            onClick={() =>
              showDashboardAlertUi
                ? selectView('alerts')
                : selectView('submissions', (stats.pendingSubmissionsCount || 0) > 0 ? 'submissions' : 'reports')
            }
            aria-label="Notifications"
            className={`${styles.mobileIconBtn} ${showDashboardAlertUi ? styles.alertBellActive : ''}`}
          >
            <Bell size={15} />
            {pendingQueueCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: 4,
                  right: 5,
                  width: 7,
                  height: 7,
                  borderRadius: '999px',
                  background: '#c84b7a',
                }}
              />
            )}
          </button>
          <button type="button" onClick={toggleTheme} aria-label="Toggle theme" className={styles.mobileIconBtn}>
            {isDark ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          <button
            type="button"
            onClick={() => openEmailComposer({ contextType: 'direct' })}
            className={styles.mobileComposeBtn}
          >
            <Plus size={14} />
            <span>Email</span>
          </button>
        </div>
      </header>

      {/* Mobile Slide-Out Drawer */}
      {drawerOpen && (
        <div
          className={styles.drawerBackdrop}
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className={styles.drawerPanel}>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 6 }}>
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setDrawerOpen(false)}
                className={styles.collapseBtn}
              >
                <X size={15} />
              </button>
            </div>
            {renderNavContent(false)}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className={styles.main}>
        <div className={styles.topBar}>
          <div className={styles.topBarLeft}>
            <h1 className={styles.greeting}>Welcome, {firstName}!</h1>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (userSearch.trim()) {
                  selectView('users');
                }
              }}
              className={styles.topSearchWrap}
            >
              <Search size={15} className={styles.topSearchIcon} />
              <input
                type="search"
                value={userSearch}
                onChange={(e) => {
                  setUserSearch(e.target.value);
                  setTrackerSearch(e.target.value);
                }}
                placeholder="Search students, emails…"
                className={styles.topSearchInput}
              />
            </form>
          </div>

          <div className={styles.topBarRight}>
            <button
              type="button"
              onClick={() =>
                showDashboardAlertUi
                  ? selectView('alerts')
                  : selectView('submissions', 'submissions')
              }
              className={`${styles.topPillBtn} ${showDashboardAlertUi ? styles.alertBellActive : ''}`}
            >
              {showDashboardAlertUi ? <AlertTriangle size={15} /> : <Bell size={15} />}
              <span>
                {showDashboardAlertUi
                  ? `${openAlertsCount} system alert${openAlertsCount > 1 ? 's' : ''}`
                  : pendingQueueCount > 0
                  ? `+${pendingQueueCount} pending`
                  : 'Inbox clear'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setLiveRefresh((v) => !v)}
              className={styles.topPillBtn}
              title="Toggle 15s auto-refresh"
            >
              <span className={`${styles.liveDot} ${!liveRefresh ? styles.liveDotPaused : ''}`} />
              <span>{presence.onlineNow2m} live</span>
            </button>

            <button
              type="button"
              onClick={() => loadOverview(false)}
              disabled={loading}
              aria-label="Sync now"
              className={styles.mobileIconBtn}
            >
              <RefreshCw size={15} />
            </button>

            <button
              type="button"
              onClick={() => openEmailComposer({ contextType: 'direct' })}
              className={styles.darkCtaBtn}
            >
              <Mail size={15} />
              <span>Compose Email</span>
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
              <X size={15} />
            </button>
          </div>
        )}

        <div key={`${tab}-${subFilter}`} className={styles.tabStage}>

        {latestOpenAlert && (
          <div className={styles.alertBanner} role="alert">
            <div className={styles.alertBannerLeft}>
              <AlertTriangle size={18} style={{ color: 'var(--ad-red)', flexShrink: 0 }} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                  Backend Alert ({latestOpenAlert.subsystem}): {latestOpenAlert.title}
                </div>
                <div style={{ fontSize: 12, color: 'var(--ad-muted)' }}>
                  Seen {latestOpenAlert.occurrences}x &bull; Last {formatDateTime(latestOpenAlert.last_seen_at)}
                </div>
              </div>
            </div>
            <div className={styles.alertBannerActions}>
              <button
                type="button"
                onClick={() => selectView('alerts')}
                className={styles.softPrimaryBtn}
              >
                Inspect Alerts
              </button>
              <button
                type="button"
                onClick={() => patchStatus({ alertId: latestOpenAlert.id, status: 'resolved' })}
                className={styles.softActionBtn}
              >
                Resolve
              </button>
            </div>
          </div>
        )}

        {/* ==================== OVERVIEW DASHBOARD ==================== */}
        {tab === 'overview' && (
          <>
            {/* Row 1: 3 Soft Pastel KPI Cards */}
            <section className={styles.kpiGrid} aria-label="Key Metrics">
              <div className={`${styles.kpiCard} ${styles.kpiRose}`}>
                <div className={styles.kpiIconCircle}>
                  <Activity size={20} />
                </div>
                <div className={styles.kpiBody}>
                  <span className={styles.kpiLabel}>Online right now</span>
                  <div className={styles.kpiMetricRow}>
                    <span className={styles.kpiNumber}>{presence.onlineNow2m}</span>
                    <span className={styles.kpiUnit}>live ({presence.active15m} in 15m)</span>
                  </div>
                  <span className={styles.kpiSub}>
                    {presence.byCategory2m?.verified || 0} verified ·{' '}
                    {presence.byCategory2m?.unverified || 0} pending ·{' '}
                    {presence.byCategory2m?.guest || 0} guests
                  </span>
                </div>
              </div>

              <div className={`${styles.kpiCard} ${styles.kpiLavender}`}>
                <div className={styles.kpiIconCircle}>
                  <ShieldCheck size={20} />
                </div>
                <div className={styles.kpiBody}>
                  <span className={styles.kpiLabel}>Verified students</span>
                  <div className={styles.kpiMetricRow}>
                    <span className={styles.kpiNumber}>
                      {stats.verifiedUsersCount || 0} / {stats.studentsCount || 0}
                    </span>
                    <span className={styles.kpiUnit}>{stats.verifiedPct || 0}%</span>
                  </div>
                  <span className={styles.kpiSub}>
                    {stats.totalMockAttempts || 0} mocks saved · {stats.leaderboardCount || 0} ranked
                  </span>
                </div>
              </div>

              <div className={`${styles.kpiCard} ${styles.kpiBlue}`}>
                <div className={styles.kpiIconCircle}>
                  <Mail size={20} />
                </div>
                <div className={styles.kpiBody}>
                  <span className={styles.kpiLabel}>Email relay pool</span>
                  <div className={styles.kpiMetricRow}>
                    <span className={styles.kpiNumber}>{totalActiveCredits}</span>
                    <span className={styles.kpiUnit}>/ {totalRelayPoolMax} credits</span>
                  </div>
                  <span className={styles.kpiSub}>
                    {activeRelaysCount} of {brevoAccounts.length || 4} Brevo relays active ·{' '}
                    {stats.avgRating ? `${stats.avgRating}★ avg` : 'no rating'}
                  </span>
                </div>
              </div>
            </section>

            {/* Row 2: Vertical Column Chart + Live Users Card */}
            <section className={styles.mainGrid}>
              <div className={styles.card}>
                <div className={styles.cardHeader}>
                  <div className={styles.cardTitleGroup}>
                    <h2 className={styles.cardTitle}>{chartTitle}</h2>
                    <select
                      aria-label="Select chart metric"
                      value={chartMode}
                      onChange={(e) => setChartMode(e.target.value)}
                      className={styles.softSelect}
                    >
                      <option value="signups">7-Day Signups</option>
                      <option value="categories">Live Categories</option>
                      <option value="courses">Active Courses</option>
                      <option value="relays">Brevo Credits</option>
                    </select>
                  </div>

                  <div className={styles.chartHeadline}>
                    <div>
                      <span className={styles.chartAvgNum}>{chartHeadline}</span>
                      <span className={styles.chartAvgUnit}>{chartUnit}</span>
                    </div>
                    <svg width="46" height="22" viewBox="0 0 46 22" fill="none" aria-hidden="true">
                      <path
                        d="M1 12H10L14 5L19 18L24 3L29 14L33 9L37 12H45"
                        stroke="#9aa5da"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </div>

                <div className={styles.chartArea}>
                  <div className={styles.chartCanvas}>
                    <div className={styles.yAxis}>
                      {yAxisTicks.map((tick, idx) => (
                        <span key={`${tick}-${idx}`}>{tick}</span>
                      ))}
                    </div>

                    <div className={styles.barsStage}>
                      <div className={styles.maxGuideLine} style={{ top: '12%' }}>
                        <span className={styles.maxGuidePill}>max</span>
                      </div>

                      {chartBars.map((bar, idx) => {
                        const isPeak = idx === peakIndex && bar.value > 0;
                        const pct = Math.max(20, Math.round((bar.value / maxChartVal) * 92));
                        return (
                          <div key={bar.label} className={styles.barCol}>
                            <div className={styles.barColumnSlot}>
                              <div
                                className={`${styles.barColumnFill} ${isPeak ? styles.barColumnPeak : ''}`}
                                style={{ height: `${pct}%` }}
                              >
                                <span className={styles.barValuePill}>{bar.value}</span>
                              </div>
                            </div>
                            <span className={`${styles.barXLabel} ${isPeak ? styles.barXLabelPeak : ''}`}>
                              {bar.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className={styles.card}>
                <div className={styles.cardHeader}>
                  <h2 className={styles.cardTitle}>
                    {presence.liveSessions?.length ? 'Live right now' : 'Recent students'}
                  </h2>
                  <button type="button" onClick={() => selectView('users')} className={styles.textLinkBtn}>
                    See all
                  </button>
                </div>

                <div className={styles.peopleList}>
                  {livePeopleList.length === 0 ? (
                    <p style={{ margin: 0, fontSize: '13px', color: 'var(--ad-muted)' }}>
                      No recent activity recorded yet.
                    </p>
                  ) : (
                    livePeopleList.map((person) => (
                      <div key={person.id} className={styles.personRow}>
                        <div className={styles.personLeft}>
                          <div
                            className={styles.personAvatar}
                            style={{ background: getAvatarTone(person.name + person.id) }}
                          >
                            <span>{getInitials(person.name, person.email)}</span>
                            {person.online && <span className={styles.avatarOnlineDot} />}
                          </div>
                          <div className={styles.personInfo}>
                            <div className={styles.personName}>{person.name}</div>
                            <div className={styles.personSub}>{person.subtitle}</div>
                          </div>
                        </div>

                        {person.email && (
                          <button
                            type="button"
                            aria-label={`Email ${person.name}`}
                            onClick={() =>
                              openEmailComposer({
                                toEmail: person.email,
                                toName: person.name,
                                subject: 'Update from Unilorin Exam Prep',
                                contextType: 'user',
                                contextId: person.id,
                              })
                            }
                            className={styles.personActionBtn}
                          >
                            <Mail size={16} />
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => openEmailComposer({ contextType: 'direct' })}
                  className={styles.outlinePillBtn}
                >
                  <Plus size={15} />
                  <span>Compose Email</span>
                </button>
              </div>
            </section>

            {/* Row 3: Tracker Table Card with Circular Progress Rings */}
            <section className={styles.card}>
              <div className={styles.cardHeader}>
                <div className={styles.cardTitleGroup}>
                  <h2 className={styles.cardTitle}>Platform tracker</h2>
                  <span className={styles.countPill}>
                    {trackerMode === 'students'
                      ? `${stats.studentsCount || 0} students`
                      : trackerMode === 'relays'
                      ? `${activeRelaysCount} active relays`
                      : `${data?.catalogSummary?.length || 0} courses`}
                  </span>
                </div>

                <div className={styles.cardTitleGroup}>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <Search size={14} className={styles.topSearchIcon} style={{ left: 10 }} />
                    <input
                      type="search"
                      value={trackerSearch}
                      onChange={(e) => setTrackerSearch(e.target.value)}
                      placeholder="Filter rows…"
                      className={styles.inlineSearch}
                    />
                  </div>
                  <select
                    aria-label="Tracker dataset"
                    value={trackerMode}
                    onChange={(e) => setTrackerMode(e.target.value)}
                    className={styles.softSelect}
                  >
                    <option value="students">Students</option>
                    <option value="relays">Email Relays</option>
                    <option value="courses">Courses</option>
                  </select>
                </div>
              </div>

              {trackerMode === 'students' && (
                <>
                  <div className={`${styles.trackerTableWrap} ${styles.desktopTable}`}>
                    <table className={styles.trackerTable}>
                      <thead>
                        <tr>
                          <th>Student</th>
                          <th>Readiness</th>
                          <th>Joined</th>
                          <th>Activity</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {trackerStudents.map((u) => {
                          const readiness = u.email_verified
                            ? Math.min(100, 45 + (u.mock_count || 0) * 15)
                            : 25;
                          return (
                            <tr key={u.uid}>
                              <td>
                                <strong>{u.full_name}</strong>
                                <div style={{ fontSize: 12, color: 'var(--ad-muted)' }}>{u.email}</div>
                              </td>
                              <td>
                                <div className={styles.ringCell}>
                                  <ProgressRing
                                    pct={readiness}
                                    tone={u.email_verified ? 'indigo' : 'berry'}
                                  />
                                  <span>{readiness}%</span>
                                </div>
                              </td>
                              <td style={{ color: 'var(--ad-muted)' }}>{formatDateTime(u.created_at)}</td>
                              <td>{u.mock_count || 0} mocks</td>
                              <td>
                                <span
                                  className={`${styles.statusPill} ${
                                    u.email_verified ? styles.pillGreen : styles.pillAmber
                                  }`}
                                >
                                  {u.email_verified ? 'Verified' : 'Pending'}
                                </span>
                              </td>
                              <td>
                                {!u.email_verified ? (
                                  <button
                                    type="button"
                                    disabled={actionBusyId === `send_reverify-${u.uid}`}
                                    onClick={() => handleUserAction('send_reverify', u.uid, 'send re-verify email')}
                                    className={styles.softActionBtn}
                                  >
                                    <span>1-Click Verify</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openEmailComposer({
                                        toEmail: u.email,
                                        toName: u.full_name,
                                        subject: 'Message from Unilorin Exam Prep',
                                        contextType: 'user',
                                        contextId: u.uid,
                                      })
                                    }
                                    className={styles.personActionBtn}
                                    aria-label={`Message ${u.full_name}`}
                                  >
                                    <MoreHorizontal size={16} />
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className={styles.mobileStackList}>
                    {trackerStudents.map((u) => {
                      const readiness = u.email_verified
                        ? Math.min(100, 45 + (u.mock_count || 0) * 15)
                        : 25;
                      return (
                        <div key={u.uid} className={styles.mobileStackCard}>
                          <div className={styles.itemTop}>
                            <div className={styles.ringCell}>
                              <ProgressRing pct={readiness} tone={u.email_verified ? 'indigo' : 'berry'} />
                              <div>
                                <div style={{ fontWeight: 700, fontSize: 13.5 }}>{u.full_name}</div>
                                <div style={{ fontSize: 11.5, color: 'var(--ad-muted)' }}>{u.email}</div>
                              </div>
                            </div>
                            <span
                              className={`${styles.statusPill} ${
                                u.email_verified ? styles.pillGreen : styles.pillAmber
                              }`}
                            >
                              {u.email_verified ? 'Verified' : 'Pending'}
                            </span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: 'var(--ad-muted)' }}>
                            <span>{u.mock_count || 0} mocks · {formatDateTime(u.created_at)}</span>
                            {!u.email_verified ? (
                              <button
                                type="button"
                                disabled={actionBusyId === `send_reverify-${u.uid}`}
                                onClick={() => handleUserAction('send_reverify', u.uid, 'send re-verify email')}
                                className={styles.softActionBtn}
                              >
                                1-Click
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  openEmailComposer({
                                    toEmail: u.email,
                                    toName: u.full_name,
                                    subject: 'Message from Unilorin Exam Prep',
                                    contextType: 'user',
                                    contextId: u.uid,
                                  })
                                }
                                className={styles.softActionBtn}
                              >
                                Email
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {trackerMode === 'relays' && (
                <div className={styles.cardGrid}>
                  {brevoAccounts.map((b) => {
                    const pct = b.relayEnabled ? Math.min(100, Math.round(((b.credits || 0) / 300) * 100)) : 0;
                    return (
                      <div key={b.label} className={styles.softItemCard}>
                        <div className={styles.itemTop}>
                          <div className={styles.ringCell}>
                            <ProgressRing
                              pct={pct}
                              tone={!b.relayEnabled ? 'berry' : b.credits > 0 ? 'green' : 'amber'}
                              size={30}
                            />
                            <div>
                              <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                                {b.label.toUpperCase()} · {b.senderName || 'Brevo'}
                              </div>
                              <div style={{ fontSize: 12, color: 'var(--ad-muted)' }}>{b.senderEmail}</div>
                            </div>
                          </div>
                          <span
                            className={`${styles.statusPill} ${
                              !b.relayEnabled
                                ? styles.pillRed
                                : b.credits > 0
                                ? styles.pillGreen
                                : styles.pillAmber
                            }`}
                          >
                            {!b.relayEnabled ? 'Inactive' : b.credits > 0 ? 'Active' : 'Quota 0'}
                          </span>
                        </div>
                        <div style={{ fontSize: 12.5, color: 'var(--ad-muted)' }}>
                          {b.credits} / 300 daily credits remaining
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {trackerMode === 'courses' && (
                <div className={styles.cardGrid}>
                  {(data?.catalogSummary || []).map((c) => (
                    <div key={c.id} className={styles.softItemCard}>
                      <div className={styles.itemTop}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 14 }}>{c.code}</div>
                          <div style={{ fontSize: 12, color: 'var(--ad-muted)' }}>{c.department}</div>
                        </div>
                        <span className={`${styles.statusPill} ${styles.pillIndigo}`}>
                          {c.totalCbt} CBT Qs
                        </span>
                      </div>
                      <div style={{ fontSize: 12.5, color: 'var(--ad-ink-soft)' }}>
                        Sets {c.setA}/{c.setB}/{c.setC || 0} · {c.theory} Written Theory · {c.materials} PDFs
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {/* ==================== LIVE ACTIVITY TAB ==================== */}
        {tab === 'live' && (
          <div className={styles.twoCol}>
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h2 className={styles.cardTitle}>Live Categories &amp; Courses (2m)</h2>
                <span className={styles.countPill}>{presence.onlineNow2m} live</span>
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ad-muted)', marginBottom: 8 }}>
                  Account Category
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
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ad-muted)', marginBottom: 8 }}>
                  Active Courses &amp; Pages
                </div>
                {renderCategoryBars(presence.byCourse, COURSE_LABELS, 'indigo')}
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ad-muted)', marginBottom: 8 }}>
                  Activity Type
                </div>
                {renderCategoryBars(presence.byActivity, ACTIVITY_LABELS, 'berry')}
              </div>
            </div>

            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h2 className={styles.cardTitle}>Live Sessions (15 Mins)</h2>
                <span className={styles.countPill}>
                  Mobile {presence.byDevice?.mobile || 0} · Desktop {presence.byDevice?.desktop || 0}
                </span>
              </div>
              <div className={styles.peopleList}>
                {!presence.liveSessions?.length ? (
                  <p style={{ margin: 0, fontSize: '13px', color: 'var(--ad-muted)' }}>
                    No active student sessions in the last 15 minutes yet.
                  </p>
                ) : (
                  presence.liveSessions.map((s) => (
                    <div key={s.sessionId} className={styles.softItemCard} style={{ padding: '12px 14px' }}>
                      <div className={styles.itemTop}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                            {s.userName || 'Guest Visitor'}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--ad-muted)' }}>
                            {s.userEmail || 'Anonymous browser'} · {COURSE_LABELS[s.courseId] || s.courseId} ·{' '}
                            {ACTIVITY_LABELS[s.activity] || s.activity}
                          </div>
                        </div>
                        <span
                          className={`${styles.statusPill} ${
                            s.category === 'verified'
                              ? styles.pillGreen
                              : s.category === 'unverified'
                              ? styles.pillAmber
                              : styles.pillNeutral
                          }`}
                        >
                          {s.category}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--ad-muted)' }}>
                        {s.deviceType === 'mobile' ? <Smartphone size={13} /> : <Monitor size={13} />}
                        <span>{formatRelative(s.lastSeenAt, mounted)}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== STUDENTS & VERIFICATION TAB ==================== */}
        {tab === 'users' && (
          <div className={styles.card}>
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

            <div className={`${styles.trackerTableWrap} ${styles.desktopTable}`}>
              <table className={styles.trackerTable}>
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
                        <div style={{ fontSize: 12, color: 'var(--ad-muted)' }}>{u.email}</div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <span
                            className={`${styles.statusPill} ${
                              u.email_verified ? styles.pillGreen : styles.pillAmber
                            }`}
                          >
                            {u.email_verified ? 'Verified' : 'Unverified'}
                          </span>
                          {u.is_online_now && (
                            <span className={`${styles.statusPill} ${styles.pillIndigo}`}>Online</span>
                          )}
                        </div>
                      </td>
                      <td>{u.mock_count || 0}</td>
                      <td style={{ color: 'var(--ad-muted)' }}>{formatDateTime(u.created_at)}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {!u.email_verified && (
                            <>
                              <button
                                type="button"
                                disabled={actionBusyId === `verify_user-${u.uid}`}
                                onClick={() => handleUserAction('verify_user', u.uid, 'verify account')}
                                className={styles.softActionBtn}
                              >
                                Verify
                              </button>
                              <button
                                type="button"
                                disabled={actionBusyId === `send_reverify-${u.uid}`}
                                onClick={() => handleUserAction('send_reverify', u.uid, 'send re-verify email')}
                                className={styles.softActionBtn}
                              >
                                Send 1-Click
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              openEmailComposer({
                                toEmail: u.email,
                                toName: u.full_name,
                                subject: 'Message from Unilorin Exam Prep',
                                contextType: 'user',
                                contextId: u.uid,
                              })
                            }
                            className={styles.softActionBtn}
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

            <div className={styles.mobileStackList}>
              {filteredUsers.map((u) => (
                <div key={u.uid} className={styles.mobileStackCard}>
                  <div className={styles.itemTop}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13.5 }}>{u.full_name}</div>
                      <div style={{ fontSize: 12, color: 'var(--ad-muted)' }}>{u.email}</div>
                    </div>
                    <span
                      className={`${styles.statusPill} ${
                        u.email_verified ? styles.pillGreen : styles.pillAmber
                      }`}
                    >
                      {u.email_verified ? 'Verified' : 'Unverified'}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--ad-muted)' }}>
                    {u.mock_count || 0} mocks · Joined {formatDateTime(u.created_at)}
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {!u.email_verified && (
                      <>
                        <button
                          type="button"
                          disabled={actionBusyId === `verify_user-${u.uid}`}
                          onClick={() => handleUserAction('verify_user', u.uid, 'verify account')}
                          className={styles.softActionBtn}
                        >
                          Verify
                        </button>
                        <button
                          type="button"
                          disabled={actionBusyId === `send_reverify-${u.uid}`}
                          onClick={() => handleUserAction('send_reverify', u.uid, 'send re-verify email')}
                          className={styles.softActionBtn}
                        >
                          1-Click
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        openEmailComposer({
                          toEmail: u.email,
                          toName: u.full_name,
                          subject: 'Message from Unilorin Exam Prep',
                          contextType: 'user',
                          contextId: u.uid,
                        })
                      }
                      className={styles.softActionBtn}
                    >
                      <Mail size={12} />
                      <span>Email</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== SUBMISSIONS, REPORTS & WHATSAPP ==================== */}
        {tab === 'submissions' && (
          <div className={styles.card}>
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
                  <div key={s.id} className={styles.softItemCard}>
                    <div className={styles.itemTop}>
                      <div>
                        <strong>
                          {s.course_code}
                          {s.course_title ? ` — ${s.course_title}` : ''}
                        </strong>
                        <div style={{ fontSize: 12, color: 'var(--ad-muted)' }}>
                          {s.department || 'No dept'} · {String(s.exam_format || 'cbt').toUpperCase()} ·{' '}
                          {formatDateTime(s.created_at)}
                        </div>
                      </div>
                      <span
                        className={`${styles.statusPill} ${
                          s.status === 'published'
                            ? styles.pillGreen
                            : s.status === 'reviewed'
                            ? styles.pillIndigo
                            : styles.pillAmber
                        }`}
                      >
                        {String(s.status || 'pending')}
                      </span>
                    </div>
                    <div style={{ fontSize: 13 }}>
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
                          className={styles.softPrimaryBtn}
                        >
                          <CheckCircle2 size={12} />
                          <span>Mark Published</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => patchStatus({ submissionId: s.id, status: 'pending' })}
                          className={styles.softActionBtn}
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
                          className={styles.softActionBtn}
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
                  <div key={r.id} className={styles.softItemCard}>
                    <div className={styles.itemTop}>
                      <div>
                        <strong>
                          {r.course_id.toUpperCase()} · {r.question_id}
                        </strong>
                        <div style={{ fontSize: 12, color: 'var(--ad-muted)' }}>
                          {r.reason} · {formatDateTime(r.created_at)}
                        </div>
                      </div>
                      <span
                        className={`${styles.statusPill} ${
                          r.status === 'resolved' ? styles.pillGreen : styles.pillAmber
                        }`}
                      >
                        {r.status}
                      </span>
                    </div>
                    {r.question_excerpt && (
                      <p className={styles.itemMsg} style={{ fontStyle: 'italic' }}>
                        &ldquo;{r.question_excerpt}&rdquo;
                      </p>
                    )}
                    {r.details && <p className={styles.itemMsg}>{r.details}</p>}
                    <div style={{ fontSize: 12.5, color: 'var(--ad-muted)' }}>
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
                        className={styles.softActionBtn}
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
                          className={styles.softActionBtn}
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
              <div className={styles.cardGrid}>
                {(data?.whatsappSessions || []).map((w) => (
                  <div key={w.id} className={styles.softItemCard}>
                    <div className={styles.itemTop}>
                      <strong>{w.tracking_code}</strong>
                      <span className={`${styles.statusPill} ${w.handoff ? styles.pillAmber : styles.pillGreen}`}>
                        {w.handoff ? 'Handoff' : 'Bot Auto'}
                      </span>
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--ad-muted)' }}>
                      {w.user_name || w.user_email || w.phone_digits || 'Visitor'} ·{' '}
                      {(w.course_id || 'GENERAL').toUpperCase()}
                    </div>
                    <p className={styles.itemMsg}>{w.last_message || '—'}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================== MESSAGES: FEEDBACK & SENT EMAILS ==================== */}
        {tab === 'emails' && (
          <div className={styles.twoCol}>
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h2 className={styles.cardTitle}>Student Feedback ({data?.feedback?.length || 0})</h2>
                <span className={styles.countPill}>Avg {stats.avgRating || '—'}★</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {(data?.feedback || []).map((f) => (
                  <div key={f.id} className={styles.softItemCard}>
                    <div className={styles.itemTop}>
                      <div>
                        <strong>{f.user_name || 'Student'}</strong> ({f.user_email || 'Verified'})
                        <div style={{ fontSize: 12, color: 'var(--ad-muted)' }}>
                          {f.category} · {(f.course_id || 'general').toUpperCase()} · {formatDateTime(f.created_at)}
                        </div>
                      </div>
                      <span className={`${styles.statusPill} ${styles.pillAmber}`}>{'★'.repeat(f.rating)}</span>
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
                              subject: 'Re: Your feedback on Unilorin Exam Prep',
                              message: 'Thanks for sharing your feedback with us!\n\n',
                              contextType: 'feedback',
                              contextId: f.id,
                            })
                          }
                          className={styles.softActionBtn}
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

            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h2 className={styles.cardTitle}>Sent Emails &amp; Campaigns</h2>
                <button
                  type="button"
                  onClick={() => openEmailComposer({ contextType: 'direct' })}
                  className={styles.softPrimaryBtn}
                >
                  <Mail size={12} />
                  <span>New Email</span>
                </button>
              </div>
              {Array.isArray(data?.campaignSummary) && data.campaignSummary.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {data.campaignSummary.map((c) => (
                    <span key={c.campaign_id} className={`${styles.statusPill} ${styles.pillGreen}`}>
                      {c.campaign_id}: {c.total_sent} sent
                    </span>
                  ))}
                </div>
              )}
              {!data?.emailLogs?.length ? (
                <p style={{ margin: 0, fontSize: 13, color: 'var(--ad-muted)' }}>
                  Direct admin replies sent from this dashboard will appear here with sender telemetry.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {data.emailLogs.map((l) => (
                    <div key={l.id} className={styles.softItemCard}>
                      <div className={styles.itemTop}>
                        <strong>{l.subject}</strong>
                        <span className={`${styles.statusPill} ${styles.pillGreen}`}>
                          {l.sender_used || 'Brevo'}
                        </span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--ad-muted)' }}>
                        To: <strong>{l.to_email}</strong> · {l.context_type} · {formatDateTime(l.sent_at)}
                      </div>
                      {l.body_preview && <p className={styles.itemMsg}>{l.body_preview}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== EMAIL RELAYS & INFRASTRUCTURE TAB ==================== */}
        {tab === 'relays' && (
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <h2 className={styles.cardTitle}>Brevo Multi-Key Relays &amp; Infrastructure</h2>
                <div style={{ fontSize: 12.5, color: 'var(--ad-muted)', marginTop: 2 }}>
                  Real-time relay health and daily credit balance across configured Brevo accounts
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <span className={`${styles.statusPill} ${styles.pillGreen}`}>Neon Postgres: Live</span>
                <span
                  className={`${styles.statusPill} ${
                    data?.integrations?.vercelBlob ? styles.pillGreen : styles.pillAmber
                  }`}
                >
                  Vercel Blob: {data?.integrations?.vercelBlob ? 'Live' : 'Off'}
                </span>
                <span
                  className={`${styles.statusPill} ${
                    data?.integrations?.greenApi ? styles.pillGreen : styles.pillNeutral
                  }`}
                >
                  Green API: {data?.integrations?.greenApi ? 'Live' : 'Standby'}
                </span>
              </div>
            </div>

            <div className={styles.cardGrid}>
              {brevoAccounts.map((b) => {
                const pct = b.relayEnabled ? Math.min(100, Math.round(((b.credits || 0) / 300) * 100)) : 0;
                return (
                  <div key={b.label} className={styles.softItemCard}>
                    <div className={styles.itemTop}>
                      <div className={styles.ringCell}>
                        <ProgressRing
                          pct={pct}
                          tone={!b.relayEnabled ? 'berry' : b.credits > 0 ? 'green' : 'amber'}
                          size={34}
                        />
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 14 }}>
                            {b.label.toUpperCase()} · {b.senderName || 'Brevo Relay'}
                          </div>
                          <div style={{ fontSize: 12.5, color: 'var(--ad-muted)' }}>{b.senderEmail}</div>
                        </div>
                      </div>
                      <span
                        className={`${styles.statusPill} ${
                          !b.relayEnabled
                            ? styles.pillRed
                            : b.credits > 0
                            ? styles.pillGreen
                            : styles.pillAmber
                        }`}
                      >
                        {!b.relayEnabled ? 'SMTP Inactive' : b.credits > 0 ? 'Active' : 'Quota 0'}
                      </span>
                    </div>
                    <div className={styles.barLabels}>
                      <span style={{ fontSize: 12, color: 'var(--ad-muted)' }}>Daily Credits Left</span>
                      <span>{b.credits} / 300</span>
                    </div>
                    <div className={styles.barTrack}>
                      <div
                        className={`${styles.barFill} ${b.relayEnabled && b.credits > 0 ? styles.barFillGreen : ''}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== SYSTEM ALERTS & PROACTIVE MONITOR ==================== */}
        {tab === 'alerts' && (
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <h2 className={styles.cardTitle}>Proactive Backend Failure Monitor</h2>
                <div style={{ fontSize: 12.5, color: 'var(--ad-muted)', marginTop: 2 }}>
                  Automatically detects Neon Postgres errors, API 500 crashes, upload failures, and Brevo blocks before students complain
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {openAlertsCount > 0 && (
                  <button
                    type="button"
                    disabled={healthBusy === 'resolve-all'}
                    onClick={resolveAllAlertsAction}
                    className={styles.softActionBtn}
                  >
                    <CheckCircle2 size={12} />
                    <span>{healthBusy === 'resolve-all' ? 'Resolving…' : `Resolve All (${openAlertsCount})`}</span>
                  </button>
                )}
                <button
                  type="button"
                  disabled={healthBusy === 'check'}
                  onClick={runHealthCheckAction}
                  className={styles.softPrimaryBtn}
                >
                  <RefreshCw size={12} />
                  <span>{healthBusy === 'check' ? 'Checking…' : 'Run Live Health Check'}</span>
                </button>
                <button
                  type="button"
                  disabled={healthBusy === 'test'}
                  onClick={sendTestAlertAction}
                  className={styles.softActionBtn}
                >
                  <Send size={12} />
                  <span>{healthBusy === 'test' ? 'Sending…' : 'Send Test Alert Email'}</span>
                </button>
              </div>
            </div>

            {/* Alert Preference Toggles */}
            <div className={styles.toggleGrid}>
              <div className={styles.toggleCard}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13.5 }}>Alert Emails</div>
                  <div style={{ fontSize: 12, color: 'var(--ad-muted)' }}>
                    Send emails to {ADMIN_EMAIL}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={healthBusy === 'pref-emailAlertsEnabled'}
                  onClick={() => toggleAlertSetting('emailAlertsEnabled')}
                  className={`${styles.toggleSwitch} ${
                    alertSettings.emailAlertsEnabled ? styles.toggleSwitchOn : styles.toggleSwitchOff
                  }`}
                >
                  {alertSettings.emailAlertsEnabled ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className={styles.toggleCard}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13.5 }}>Dashboard Banner</div>
                  <div style={{ fontSize: 12, color: 'var(--ad-muted)' }}>
                    Show red alert bar &amp; badge in /admin
                  </div>
                </div>
                <button
                  type="button"
                  disabled={healthBusy === 'pref-dashboardBannerEnabled'}
                  onClick={() => toggleAlertSetting('dashboardBannerEnabled')}
                  className={`${styles.toggleSwitch} ${
                    alertSettings.dashboardBannerEnabled ? styles.toggleSwitchOn : styles.toggleSwitchOff
                  }`}
                >
                  {alertSettings.dashboardBannerEnabled ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className={styles.toggleCard}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13.5 }}>Serious Outages Only</div>
                  <div style={{ fontSize: 12, color: 'var(--ad-muted)' }}>
                    Skip minor warnings · 4h email cooldown
                  </div>
                </div>
                <button
                  type="button"
                  disabled={healthBusy === 'pref-criticalOnly'}
                  onClick={() => toggleAlertSetting('criticalOnly')}
                  className={`${styles.toggleSwitch} ${
                    alertSettings.criticalOnly ? styles.toggleSwitchOn : styles.toggleSwitchOff
                  }`}
                >
                  {alertSettings.criticalOnly ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className={`${styles.statusPill} ${styles.pillGreen}`}>
                Passive 15m Watchdog: Active
              </span>
              <span
                className={`${styles.statusPill} ${
                  activeRelaysCount > 0 ? styles.pillGreen : styles.pillRed
                }`}
              >
                Brevo Pool: {totalActiveCredits} / {totalRelayPoolMax} credits
              </span>
              {healthResult && (
                <span
                  className={`${styles.statusPill} ${
                    healthResult.status === 'healthy'
                      ? styles.pillGreen
                      : healthResult.status === 'degraded'
                      ? styles.pillAmber
                      : styles.pillRed
                  }`}
                >
                  Live Probe: {healthResult.status.toUpperCase()} ({healthResult.checks?.database?.latencyMs ?? '?'}ms DB)
                </span>
              )}
              <a
                href="/api/health"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.fileChip}
              >
                <span>Health Endpoint: /api/health</span>
                <ExternalLink size={11} />
              </a>
            </div>

            {!(data?.systemAlerts || []).length ? (
              <div className={styles.softItemCard}>
                <div className={styles.itemTop}>
                  <strong>Zero backend incidents recorded</strong>
                  <span className={`${styles.statusPill} ${styles.pillGreen}`}>All Systems Healthy</span>
                </div>
                <p className={styles.itemMsg}>
                  Every API route, upload endpoint, database connection, and Brevo relay is monitored automatically. Whenever anything fails or drops below 50 total email credits, an alert logs here and emails{' '}
                  <strong>{ADMIN_EMAIL}</strong> immediately.
                </p>
              </div>
            ) : (
              <div className={styles.cardGrid}>
                {(data?.systemAlerts || []).map((a) => (
                  <div key={a.id} className={styles.softItemCard}>
                    <div className={styles.itemTop}>
                      <div>
                        <strong>{a.title}</strong>
                        <div style={{ fontSize: 12, color: 'var(--ad-muted)' }}>
                          {a.subsystem} {a.route ? `· ${a.route}` : ''} · Seen {a.occurrences}x
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                        <span
                          className={`${styles.statusPill} ${
                            a.severity === 'critical' ? styles.pillRed : styles.pillAmber
                          }`}
                        >
                          {a.severity}
                        </span>
                        <span
                          className={`${styles.statusPill} ${
                            a.status === 'resolved' ? styles.pillGreen : styles.pillAmber
                          }`}
                        >
                          {a.status}
                        </span>
                      </div>
                    </div>
                    {a.details && (
                      <p className={styles.itemMsg} style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                        {a.details}
                      </p>
                    )}
                    <div style={{ fontSize: 12, color: 'var(--ad-muted)' }}>
                      First: {formatDateTime(a.first_seen_at)} · Last: {formatDateTime(a.last_seen_at)}
                      {a.alert_emailed_at ? ` · Emailed: ${formatDateTime(a.alert_emailed_at)}` : ''}
                    </div>
                    <div className={styles.itemActions}>
                      <button
                        type="button"
                        onClick={() =>
                          patchStatus({
                            alertId: a.id,
                            status: a.status === 'resolved' ? 'open' : 'resolved',
                          })
                        }
                        className={styles.softActionBtn}
                      >
                        {a.status === 'resolved' ? 'Reopen' : 'Mark Resolved'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================== PRICING SURVEY & MONETIZATION POLL ==================== */}
        {tab === 'survey' && (() => {
          const survey = data?.pricingSurvey || {
            totalResponses: 0,
            willingCount: 0,
            willingPct: 0,
            byTier: { yes_300: 0, yes_200: 0, semester_500: 0, no_free: 0 },
            featureCounts: {},
            estimatedMonthlyNgn: 0,
            projectedMonthlyNgn: 0,
            recentResponses: [],
          };
          const surveyOn = data?.pricingSurveyEnabled !== false;
          const tierRows = [
            { id: 'yes_300', label: 'Yes — ₦300 / month', count: survey.byTier?.yes_300 || 0, accent: '#18181b' },
            { id: 'yes_200', label: 'Yes — ₦200 / month', count: survey.byTier?.yes_200 || 0, accent: '#3f3f46' },
            { id: 'semester_500', label: 'Prefer ₦500 / Semester', count: survey.byTier?.semester_500 || 0, accent: '#52525b' },
            { id: 'no_free', label: 'No — Keep it free only', count: survey.byTier?.no_free || 0, accent: '#64748b' },
          ];
          const featureMeta = [
            { id: 'more_courses', label: 'More Courses & Departments' },
            { id: 'written_guides', label: 'Written Exam Model Answers' },
            { id: 'offline_pdfs', label: 'Offline PDF Handout Packs' },
            { id: 'ai_tutor', label: 'Step-by-Step Answer Explanations' },
            { id: 'exam_drops', label: 'Past Questions & Verified Notes' },
          ].map((f) => ({
            ...f,
            count: survey.featureCounts?.[f.id] || 0,
          })).sort((a, b) => b.count - a.count);
          const maxFeat = Math.max(1, ...featureMeta.map((f) => f.count));
          const tierLabelMap = {
            yes_300: '₦300/mo',
            yes_200: '₦200/mo',
            semester_500: '₦500/sem',
            no_free: 'Free only',
          };

          return (
            <>
              <div className={styles.card}>
                <div className={styles.cardHeader}>
                  <div>
                    <h2 className={styles.cardTitle}>₦200–₦300/Month Monetization Survey Popup</h2>
                    <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--ad-muted)' }}>
                      Prompts verified students once on the Study Portal before practicing. Responses never repeat once submitted.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={healthBusy === 'pricing_survey'}
                    onClick={() => togglePricingSurveyAction(!surveyOn)}
                    className={surveyOn ? styles.darkCtaBtn : styles.softActionBtn}
                    style={{
                      minHeight: 38,
                      padding: '0 16px',
                      borderRadius: 999,
                      background: surveyOn ? '#18181b' : undefined,
                      borderColor: surveyOn ? '#18181b' : undefined,
                      color: surveyOn ? '#ffffff' : undefined,
                    }}
                  >
                    {healthBusy === 'pricing_survey'
                      ? 'Saving…'
                      : surveyOn
                      ? 'Popup Status: ON (Click to Pause)'
                      : 'Popup Status: OFF (Click to Turn ON)'}
                  </button>
                </div>

                <div className={styles.kpiGrid}>
                  <div className={styles.kpiCard}>
                    <span className={styles.kpiLabel}>Total Responses</span>
                    <div className={styles.kpiValue}>{survey.totalResponses}</div>
                    <span className={styles.kpiSub}>
                      Verified student votes recorded
                    </span>
                  </div>

                  <div className={styles.kpiCard}>
                    <span className={styles.kpiLabel}>Willing to Pay</span>
                    <div className={styles.kpiValue}>{survey.willingPct}%</div>
                    <span className={styles.kpiSub}>
                      {survey.willingCount} of {survey.totalResponses} respondents open to paying
                    </span>
                  </div>

                  <div className={styles.kpiCard}>
                    <span className={styles.kpiLabel}>Projected Monthly Revenue</span>
                    <div className={styles.kpiValue}>
                      ₦{(survey.projectedMonthlyNgn || 0).toLocaleString()}
                    </div>
                    <span className={styles.kpiSub}>
                      Sample sum: ₦{(survey.estimatedMonthlyNgn || 0).toLocaleString()}/mo · {stats.studentsCount || 0} students
                    </span>
                  </div>
                </div>
              </div>

              <div className={styles.twoCol}>
                <div className={styles.card}>
                  <div className={styles.cardHeader}>
                    <h2 className={styles.cardTitle}>Pricing Preference Breakdown</h2>
                    <span className={styles.countPill}>{survey.totalResponses} votes</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {tierRows.map((row) => {
                      const pct = survey.totalResponses
                        ? Math.round((row.count / survey.totalResponses) * 100)
                        : 0;
                      return (
                        <div key={row.id} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                            <strong>{row.label}</strong>
                            <span style={{ color: 'var(--ad-muted)' }}>
                              {row.count} ({pct}%)
                            </span>
                          </div>
                          <div
                            style={{
                              height: 9,
                              borderRadius: 999,
                              background: 'rgba(148, 163, 184, 0.2)',
                              overflow: 'hidden',
                            }}
                          >
                            <div
                              style={{
                                height: '100%',
                                width: `${pct}%`,
                                background: row.accent,
                                borderRadius: 999,
                                transition: 'width 260ms ease',
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className={styles.card}>
                  <div className={styles.cardHeader}>
                    <h2 className={styles.cardTitle}>Most Requested Value Features</h2>
                    <span className={styles.countPill}>Top 2 Picks</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {featureMeta.map((f) => {
                      const pct = Math.round((f.count / maxFeat) * 100);
                      return (
                        <div key={f.id} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                            <strong>{f.label}</strong>
                            <span style={{ color: 'var(--ad-muted)' }}>{f.count} votes</span>
                          </div>
                          <div
                            style={{
                              height: 9,
                              borderRadius: 999,
                              background: 'rgba(148, 163, 184, 0.2)',
                              overflow: 'hidden',
                            }}
                          >
                            <div
                              style={{
                                height: '100%',
                                width: `${pct}%`,
                                background: '#18181b',
                                borderRadius: 999,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className={styles.card}>
                <div className={styles.cardHeader}>
                  <h2 className={styles.cardTitle}>Recent Student Survey Responses &amp; Notes</h2>
                  <span className={styles.countPill}>
                    {survey.recentResponses?.length || 0} shown
                  </span>
                </div>
                {!survey.recentResponses?.length ? (
                  <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ad-muted)' }}>
                    No pricing survey responses yet. Verified students will see the 15-second popup automatically.
                  </p>
                ) : (
                  <div className={styles.peopleList}>
                    {survey.recentResponses.map((r) => (
                      <div key={r.id} className={styles.softItemCard} style={{ padding: '12px 15px' }}>
                        <div className={styles.itemTop}>
                          <div>
                            <strong>{r.user_name || r.user_email}</strong>{' '}
                            <span style={{ fontSize: 12, color: 'var(--ad-muted)' }}>
                              ({r.user_email})
                            </span>
                          </div>
                          <span className={styles.countPill}>
                            {tierLabelMap[r.willingness] || r.willingness}
                          </span>
                        </div>
                        {Array.isArray(r.desired_features) && r.desired_features.length > 0 && (
                          <div style={{ fontSize: 12, color: 'var(--ad-muted)', marginTop: 4 }}>
                            Features wanted: {r.desired_features.join(', ')}
                          </div>
                        )}
                        {r.suggestion && (
                          <p style={{ margin: '6px 0 0', fontSize: 13, lineHeight: 1.5 }}>
                            “{r.suggestion}”
                          </p>
                        )}
                        <div style={{ fontSize: 11.5, color: 'var(--ad-muted)', marginTop: 6 }}>
                          {formatDateTime(r.created_at)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          );
        })()}

        {/* ==================== SYSTEM, COURSE MATRIX & CHANGELOG ==================== */}
        {tab === 'system' && (
          <>
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h2 className={styles.cardTitle}>Live Course &amp; Question Bank Inventory</h2>
                <span className={styles.countPill}>{data?.catalogSummary?.length || 0} courses</span>
              </div>
              <div className={styles.trackerTableWrap}>
                <table className={styles.trackerTable}>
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
                        <td>
                          {c.setA} / {c.setB} / {c.setC || 0}
                        </td>
                        <td>
                          <strong>{c.totalCbt}</strong>
                        </td>
                        <td>{c.theory}</td>
                        <td>{c.materials}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className={styles.twoCol}>
              <div className={styles.card}>
                <div className={styles.cardHeader}>
                  <h2 className={styles.cardTitle}>What We Have Built &amp; Shipped</h2>
                  <span className={styles.countPill}>Release Log</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {(data?.changelog || []).map((item) => (
                    <div key={item.version} className={styles.changelogCard}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
                        <strong>
                          {item.version} · {item.title}
                        </strong>
                        <span style={{ fontSize: 12, color: 'var(--ad-muted)' }}>{item.date}</span>
                      </div>
                      <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.55 }}>
                        {item.highlights.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div className={styles.card}>
                <div className={styles.cardHeader}>
                  <h2 className={styles.cardTitle}>Admin Audit Activity</h2>
                  <span className={styles.countPill}>{data?.auditLogs?.length || 0} events</span>
                </div>
                {!data?.auditLogs?.length ? (
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--ad-muted)' }}>
                    Admin actions will log here automatically.
                  </p>
                ) : (
                  <div className={styles.peopleList}>
                    {data.auditLogs.map((a) => (
                      <div key={a.id} className={styles.softItemCard} style={{ padding: '11px 14px' }}>
                        <div className={styles.itemTop}>
                          <strong>
                            {a.action} {a.target ? `· ${a.target}` : ''}
                          </strong>
                          <span style={{ fontSize: 11.5, color: 'var(--ad-muted)' }}>
                            {formatDateTime(a.created_at)}
                          </span>
                        </div>
                        {a.details && <div style={{ fontSize: 12.5, color: 'var(--ad-muted)' }}>{a.details}</div>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
        </div>
      </main>

      {/* Mobile Fixed 5-Tab Bottom Bar */}
      <nav className={styles.mobileBottomBar} aria-label="Mobile Admin Navigation">
        {[
          { id: 'overview', label: 'Dashboard', Icon: LayoutGrid },
          { id: 'live', label: 'Live', Icon: Activity },
          { id: 'users', label: 'Students', Icon: Users },
          { id: 'submissions', label: 'Uploads', Icon: FileUp },
        ].map(({ id, label, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => selectView(id, id === 'submissions' ? 'submissions' : null)}
              className={`${styles.bottomTabBtn} ${active ? styles.bottomTabBtnActive : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className={`${styles.bottomTabBtn} ${
            tab === 'emails' || tab === 'relays' || tab === 'survey' || tab === 'alerts' || tab === 'system'
              ? styles.bottomTabBtnActive
              : ''
          }`}
        >
          <MoreHorizontal size={18} />
          <span>More</span>
        </button>
      </nav>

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
                className={styles.collapseBtn}
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={submitEmailComposer} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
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
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button
                  type="button"
                  disabled={emailModal.busy}
                  onClick={() => setEmailModal((p) => ({ ...p, open: false }))}
                  className={styles.softActionBtn}
                  style={{ height: 38, padding: '0 16px' }}
                >
                  Cancel
                </button>
                <button type="submit" disabled={emailModal.busy} className={styles.darkCtaBtn}>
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
