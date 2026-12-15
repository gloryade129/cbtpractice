import { ADMIN_EMAIL, CONTACT_WHATSAPP_E164 } from './contactConfig';
import {
  getBrevoAccountsHealth,
  renderBrandedEmailFrame,
  sendBrevoEmail,
} from './emailClient';
import { isGreenApiConfigured, sendGreenApiMessage } from './greenApi';
import {
  DEFAULT_ALERT_SETTINGS,
  getAlertSettings,
  getSystemAlerts,
  markSystemAlertNotified,
  pingDatabaseHealth,
  recordSystemAlert,
  resolveSystemAlertsByKey,
} from './serverStore';

const WATCHDOG_INTERVAL_MS = 15 * 60 * 1000;
const FALLBACK_COOLDOWN_MS = 30 * 60 * 1000;

const _memoryAlertCooldown = new Map();
let _lastWatchdogRunAt = 0;

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatLagosTime(dateInput = new Date()) {
  try {
    return `${new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Lagos',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date(dateInput))} WAT`;
  } catch {
    return new Date().toISOString();
  }
}

function buildAlertEmailHtml({ severity, subsystem, route, title, details, occurrences, alertId }) {
  const isCritical = severity === 'critical';
  const badgeBg = isCritical ? '#dc2626' : '#d97706';
  const cleanDetails = details ? String(details).slice(0, 1400) : 'No stack details provided.';

  return renderBrandedEmailFrame({
    kicker: `Backend System Alert • ${severity.toUpperCase()}`,
    heading: title,
    bodyHtml: `
      <div style="margin:0 0 14px;">
        <span style="display:inline-block;padding:4px 10px;border-radius:999px;background:${badgeBg};color:#ffffff;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;">
          ${escapeHtml(severity)} &bull; ${escapeHtml(subsystem)}
        </span>
      </div>
      <table style="width:100%;border-collapse:collapse;border-top:1px solid #d4d4d0;border-bottom:1px solid #d4d4d0;margin-bottom:16px;">
        <tr>
          <td style="padding:7px 12px 7px 0;color:#666;font-size:12px;text-transform:uppercase;white-space:nowrap;">Subsystem</td>
          <td style="padding:7px 0;color:#171717;font-size:14px;font-weight:600;">${escapeHtml(subsystem)}</td>
        </tr>
        ${
          route
            ? `<tr>
                <td style="padding:7px 12px 7px 0;color:#666;font-size:12px;text-transform:uppercase;white-space:nowrap;">Route / Source</td>
                <td style="padding:7px 0;color:#171717;font-size:14px;font-weight:600;">${escapeHtml(route)}</td>
              </tr>`
            : ''
        }
        <tr>
          <td style="padding:7px 12px 7px 0;color:#666;font-size:12px;text-transform:uppercase;white-space:nowrap;">Occurrences</td>
          <td style="padding:7px 0;color:#171717;font-size:14px;font-weight:600;">${escapeHtml(String(occurrences || 1))}</td>
        </tr>
        <tr>
          <td style="padding:7px 12px 7px 0;color:#666;font-size:12px;text-transform:uppercase;white-space:nowrap;">Detected At</td>
          <td style="padding:7px 0;color:#171717;font-size:14px;font-weight:600;">${escapeHtml(formatLagosTime())}</td>
        </tr>
      </table>
      <div style="background:#f9f9f7;border:1px solid #d4d4d0;padding:14px;font-size:13.5px;line-height:1.55;white-space:pre-wrap;margin-bottom:18px;color:#171717;">${escapeHtml(
        cleanDetails
      )}</div>
      <div style="margin:0 0 8px;">
        <a href="https://uilcbtpractice.netlify.app/admin" style="display:inline-block;padding:12px 20px;background:#171717;color:#f2f2f0;font-size:12px;font-weight:700;text-decoration:none;text-transform:uppercase;letter-spacing:0.04em;border-radius:8px;">
          Open Admin Command Center &rarr;
        </a>
      </div>
    `,
    footerNote: `Proactive Backend Monitor${alertId ? ` • Incident #${alertId}` : ''} • UIL Exam Prep`,
  });
}

export async function reportBackendFailure({
  dedupeKey,
  severity = 'critical',
  subsystem = 'api',
  title,
  details = '',
  route = '',
}) {
  const safeKey = String(dedupeKey || `${subsystem}:${route || 'unknown'}`).slice(0, 140);
  const safeSeverity = severity === 'warning' ? 'warning' : 'critical';
  const prefs = await getAlertSettings().catch(() => DEFAULT_ALERT_SETTINGS);
  const cooldownMinutes = Math.max(60, Number(prefs.cooldownMinutes) || 240);

  let alertRow = null;
  let shouldNotify = false;

  try {
    const rec = await recordSystemAlert({
      dedupeKey: safeKey,
      severity: safeSeverity,
      subsystem,
      title,
      details,
      route,
      cooldownMinutes,
    });
    alertRow = rec?.alert || null;
    shouldNotify = Boolean(rec?.shouldNotify);
  } catch (dbErr) {
    // Postgres itself might be unreachable — fallback to in-memory cooldown so admin still gets notified
    const prevAt = _memoryAlertCooldown.get(safeKey) || 0;
    shouldNotify = Date.now() - prevAt >= Math.max(FALLBACK_COOLDOWN_MS, cooldownMinutes * 60 * 1000);
    if (shouldNotify) {
      _memoryAlertCooldown.set(safeKey, Date.now());
    }
    if (!details) {
      details = dbErr?.message || 'Database failure';
    }
  }

  const mutedByPrefs = !prefs.emailAlertsEnabled || (prefs.criticalOnly && safeSeverity !== 'critical');
  if (!shouldNotify || mutedByPrefs) {
    return { recorded: Boolean(alertRow), notified: false, muted: mutedByPrefs, alert: alertRow };
  }

  const occurrences = alertRow?.occurrences || 1;
  const htmlContent = buildAlertEmailHtml({
    severity: safeSeverity,
    subsystem,
    route,
    title,
    details,
    occurrences,
    alertId: alertRow?.id,
  });

  const textSummary = [
    `[${safeSeverity.toUpperCase()}] UIL Prep Backend Alert`,
    `Title: ${title}`,
    `Subsystem: ${subsystem}`,
    route ? `Route: ${route}` : null,
    `Occurrences: ${occurrences}`,
    `Time: ${formatLagosTime()}`,
    details ? `Details: ${String(details).slice(0, 500)}` : null,
    `Admin Desk: https://uilcbtpractice.netlify.app/admin`,
  ]
    .filter(Boolean)
    .join('\n');

  const emailPromise = sendBrevoEmail({
    to: ADMIN_EMAIL,
    toName: 'Glory Adeniran',
    subject: `[UIL-CBT ${safeSeverity.toUpperCase()}] ${title}`,
    htmlContent,
    textContent: textSummary,
    skipFailureAlert: true,
  }).catch((err) => ({ sent: false, error: err?.message }));

  const waPromise = isGreenApiConfigured()
    ? sendGreenApiMessage(`${CONTACT_WHATSAPP_E164}@c.us`, textSummary).catch(() => ({ sent: false }))
    : Promise.resolve({ sent: false });

  const [emailRes, waRes] = await Promise.all([emailPromise, waPromise]);

  if (alertRow?.id && (emailRes?.sent || waRes?.sent)) {
    await markSystemAlertNotified(alertRow.id, {
      emailed: Boolean(emailRes?.sent),
      whatsapped: Boolean(waRes?.sent),
    }).catch(() => {});
  }

  return {
    recorded: Boolean(alertRow),
    notified: Boolean(emailRes?.sent || waRes?.sent),
    emailSent: Boolean(emailRes?.sent),
    whatsappSent: Boolean(waRes?.sent),
    senderUsed: emailRes?.senderUsed || null,
    alert: alertRow,
  };
}

export async function runSystemHealthCheck({ notify = false } = {}) {
  const [database, accounts, recentAlerts] = await Promise.all([
    pingDatabaseHealth(),
    getBrevoAccountsHealth().catch(() => []),
    getSystemAlerts(50).catch(() => []),
  ]);

  const reachableAccounts = accounts.filter((b) => !b.networkError);
  const activeRelaysCount = accounts.filter((b) => b.relayEnabled === true && (b.credits || 0) > 0).length;
  const totalRelaysCount = accounts.length;
  const totalActiveCredits = accounts.reduce(
    (sum, b) => sum + (b.relayEnabled === true ? b.credits || 0 : 0),
    0
  );
  const disabledRelays = reachableAccounts.filter((b) => b.relayEnabled === false);

  const envChecks = {
    databaseUrl: Boolean(process.env.DATABASE_URL || process.env.POSTGRES_URL),
    brevoKeysConfigured: accounts.length,
    vercelBlob: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    greenApi: isGreenApiConfigured(),
  };

  if (notify) {
    if (!database.ok) {
      await reportBackendFailure({
        dedupeKey: 'db:unreachable',
        severity: 'critical',
        subsystem: 'database',
        title: 'Neon Postgres database connection failed',
        details: database.error || 'SELECT 1 health probe failed',
        route: 'health:database',
      }).catch(() => {});
    } else {
      await resolveSystemAlertsByKey('db:unreachable').catch(() => 0);
    }

    for (const relay of reachableAccounts) {
      const key = `brevo:disabled:${relay.label}`;
      if (relay.relayEnabled === false) {
        await reportBackendFailure({
          dedupeKey: key,
          severity: 'critical',
          subsystem: 'brevo',
          title: `Brevo relay ${relay.label.toUpperCase()} (${relay.senderEmail || 'unknown'}) is disabled or unauthorized`,
          details: relay.error || 'SMTP relay.enabled === false on /v3/account',
          route: 'health:brevo',
        }).catch(() => {});
      } else {
        await resolveSystemAlertsByKey(key).catch(() => 0);
      }
    }

    if (reachableAccounts.length > 0 && totalActiveCredits === 0) {
      await reportBackendFailure({
        dedupeKey: 'brevo:pool_exhausted',
        severity: 'critical',
        subsystem: 'brevo',
        title: 'All active Brevo email relays have 0 daily credits remaining',
        details: `Active relays: ${activeRelaysCount}/${totalRelaysCount}, Total credits: 0`,
        route: 'health:brevo',
      }).catch(() => {});
    } else if (reachableAccounts.length > 0 && totalActiveCredits <= 20) {
      await resolveSystemAlertsByKey('brevo:pool_exhausted').catch(() => 0);
      await reportBackendFailure({
        dedupeKey: 'brevo:low_pool',
        severity: 'warning',
        subsystem: 'brevo',
        title: `Brevo email relay pool is running low (${totalActiveCredits} credits left)`,
        details: accounts
          .map((b) => `${b.label.toUpperCase()} (${b.senderEmail}): ${b.credits} credits (${b.relayEnabled ? 'ON' : b.networkError ? 'TIMEOUT' : 'OFF'})`)
          .join('\n'),
        route: 'health:brevo',
      }).catch(() => {});
    } else if (totalActiveCredits > 20) {
      await Promise.all([
        resolveSystemAlertsByKey('brevo:pool_exhausted'),
        resolveSystemAlertsByKey('brevo:low_pool'),
      ]).catch(() => {});
    }
  } else if (database.ok) {
    await resolveSystemAlertsByKey('db:unreachable').catch(() => 0);
  }

  let status = 'healthy';
  if (!database.ok || (reachableAccounts.length > 0 && totalActiveCredits === 0)) {
    status = 'down';
  } else if (disabledRelays.length > 0 || (reachableAccounts.length > 0 && totalActiveCredits <= 20)) {
    status = 'degraded';
  }

  const openAlertsCount = recentAlerts.filter((a) => a.status === 'open').length;

  return {
    ok: status !== 'down',
    status,
    checkedAt: new Date().toISOString(),
    checkedAtLagos: formatLagosTime(),
    openAlertsCount,
    checks: {
      database,
      brevo: {
        totalActiveCredits,
        activeRelaysCount,
        totalRelaysCount,
        accounts: accounts.map((a) => ({
          label: a.label,
          senderEmail: a.senderEmail,
          senderName: a.senderName,
          relayEnabled: a.relayEnabled,
          credits: a.credits,
        })),
      },
      env: envChecks,
    },
  };
}

export function maybeRunPassiveHealthWatchdog() {
  const now = Date.now();
  if (now - _lastWatchdogRunAt < WATCHDOG_INTERVAL_MS) {
    return;
  }
  _lastWatchdogRunAt = now;
  runSystemHealthCheck({ notify: true }).catch(() => {});
}

export async function sendTestSystemAlert(adminEmail = ADMIN_EMAIL) {
  const targetEmail = adminEmail || ADMIN_EMAIL;
  const htmlContent = buildAlertEmailHtml({
    severity: 'warning',
    subsystem: 'monitor',
    route: '/admin -> Test System Alert',
    title: 'Proactive Backend Failure Monitor Active',
    details:
      'This is a live verification alert confirming that database outages, API 500 crashes, upload failures, and Brevo relay blocks/low credits will notify you automatically before students report them.',
    occurrences: 1,
    alertId: null,
  });

  const textContent = [
    '[UIL-CBT TEST ALERT] Proactive Backend Failure Monitor Active',
    `Verified at: ${formatLagosTime()}`,
    'Any Neon Postgres outage, API 500 error, upload failure, or Brevo relay block/low credit will alert you automatically.',
    'Admin Desk: https://uilcbtpractice.netlify.app/admin',
  ].join('\n');

  const emailRes = await sendBrevoEmail({
    to: targetEmail,
    toName: 'Glory Adeniran',
    subject: '[UIL-CBT TEST ALERT] Backend Monitor Active',
    htmlContent,
    textContent,
    skipFailureAlert: true,
  });

  let whatsappSent = false;
  if (isGreenApiConfigured()) {
    const waRes = await sendGreenApiMessage(`${CONTACT_WHATSAPP_E164}@c.us`, textContent).catch(
      () => ({ sent: false })
    );
    whatsappSent = Boolean(waRes?.sent);
  }

  return {
    ok: Boolean(emailRes?.sent),
    emailSent: Boolean(emailRes?.sent),
    senderUsed: emailRes?.senderUsed || null,
    messageId: emailRes?.messageId || null,
    whatsappSent,
    error: emailRes?.sent ? null : emailRes?.error || 'Could not deliver test alert email.',
  };
}
