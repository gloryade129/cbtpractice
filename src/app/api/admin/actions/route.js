import { NextResponse } from 'next/server';
import { ADMIN_EMAIL } from '@/lib/contactConfig';
import {
  renderBrandedEmailFrame,
  sendBrevoEmail,
  sendVerificationCodeEmail,
} from '@/lib/emailClient';
import {
  adminVerifyStudentUser,
  createEmailOtp,
  createVerifyLinkToken,
  findUserByUid,
  logAdminAction,
  logAdminEmail,
  readAdminSessionFromCookies,
  resolveAllSystemAlerts,
  saveAlertSettings,
  setPricingSurveyEnabled,
} from '@/lib/serverStore';
import { runSystemHealthCheck, sendTestSystemAlert } from '@/lib/systemAlerts';

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function POST(request) {
  const admin = await readAdminSessionFromCookies().catch(() => null);
  if (!admin) {
    return NextResponse.json(
      { error: 'Admin authentication required.', code: 'ADMIN_AUTH_REQUIRED' },
      { status: 401 }
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    const action = String(body.action || '').trim();

    if (action === 'verify_user') {
      const uid = String(body.uid || '').trim();
      if (!uid) {
        return NextResponse.json({ error: 'Missing student uid.' }, { status: 400 });
      }
      const updated = await adminVerifyStudentUser(uid);
      if (!updated) {
        return NextResponse.json({ error: 'Student account not found.' }, { status: 404 });
      }
      await logAdminAction({
        adminEmail: admin.email,
        action: 'verify_user',
        target: updated.email,
        details: `Verified student ${updated.full_name} manually from dashboard.`,
      }).catch(() => {});
      return NextResponse.json({ ok: true, user: updated });
    }

    if (action === 'send_reverify') {
      const uid = String(body.uid || '').trim();
      const target = await findUserByUid(uid);
      if (!target) {
        return NextResponse.json({ error: 'Student account not found.' }, { status: 404 });
      }
      if (target.emailVerified) {
        return NextResponse.json({
          ok: true,
          alreadyVerified: true,
          message: `${target.email} is already verified — skipped sending.`,
        });
      }

      const otpRes = await createEmailOtp({
        userUid: target.uid,
        targetEmail: target.email,
        purpose: 'verify_email',
        cooldownSec: 0,
        ttlMinutes: 60 * 24,
      });

      if (!otpRes.ok) {
        return NextResponse.json(
          { error: otpRes.error || 'Could not generate OTP code.' },
          { status: 400 }
        );
      }

      const origin = new URL(request.url).origin || 'https://uilcbtpractice.netlify.app';
      const linkTok = createVerifyLinkToken({
        uid: target.uid,
        email: target.email,
        purpose: 'verify_email',
        ttlHours: 48,
      });
      const verifyLinkUrl = `${origin}/api/auth/verify-link?token=${encodeURIComponent(linkTok)}`;

      const mailRes = await sendVerificationCodeEmail({
        toEmail: target.email,
        fullName: target.fullName,
        code: otpRes.code,
        purpose: 'verify_email',
        verifyLinkUrl,
      });

      if (!mailRes.sent) {
        return NextResponse.json(
          { error: mailRes.error || 'Email delivery failed.' },
          { status: 502 }
        );
      }

      await Promise.all([
        logAdminEmail({
          adminEmail: admin.email,
          toEmail: target.email,
          toName: target.fullName,
          subject: `Your Verification Code: ${otpRes.code} — Unilorin Exam Prep`,
          bodyPreview: 'Admin-triggered 6-digit OTP & 1-Click Verify link.',
          contextType: 'reverify',
          contextId: target.uid,
          senderUsed: mailRes.senderUsed || '',
          messageId: mailRes.messageId || '',
        }),
        logAdminAction({
          adminEmail: admin.email,
          action: 'send_reverify',
          target: target.email,
          details: `Sent 1-Click Verify & code via ${mailRes.senderUsed || 'Brevo'}`,
        }),
      ]).catch(() => {});

      return NextResponse.json({ ok: true, senderUsed: mailRes.senderUsed });
    }

    if (action === 'reply_email') {
      const toEmail = String(body.toEmail || '').trim().toLowerCase();
      const toName = String(body.toName || '').trim();
      const subject = String(body.subject || '').trim();
      const message = String(body.message || '').trim();
      const contextType = String(body.contextType || 'direct').trim();
      const contextId = String(body.contextId || '').trim();

      if (!toEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(toEmail)) {
        return NextResponse.json({ error: 'Valid recipient email is required.' }, { status: 400 });
      }
      if (subject.length < 3 || message.length < 3) {
        return NextResponse.json(
          { error: 'Please include both an email subject and message.' },
          { status: 400 }
        );
      }

      const firstName = toName.split(/\s+/)[0] || 'Scholar';
      const paragraphs = message
        .split(/\r?\n\r?\n/)
        .map((p) => `<p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#272725;">${escapeHtml(p).replace(/\r?\n/g, '<br />')}</p>`)
        .join('');

      const htmlContent = renderBrandedEmailFrame({
        kicker: 'Unilorin Exam Prep • Official Reply',
        heading: subject,
        bodyHtml: `
          <p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#272725;">Hi <strong>${escapeHtml(firstName)}</strong>,</p>
          ${paragraphs}
          <div style="margin:18px 0 8px;">
            <a href="https://uilcbtpractice.netlify.app/courses" style="display:inline-block;padding:11px 18px;background:#171717;color:#f2f2f0;font-family:monospace;font-size:12px;font-weight:700;text-decoration:none;text-transform:uppercase;">
              Open UIL Prep Portal &rarr;
            </a>
          </div>
          <p style="margin:16px 0 0;font-size:13px;color:#555550;">
            Best regards,<br /><strong>${escapeHtml(admin.fullName || 'Glory Adeniran')}</strong> &bull; Unilorin Exam Prep
          </p>
        `,
        footerNote: `Reply directly to this email (${ADMIN_EMAIL}) if you need further help.`,
      });

      const mailRes = await sendBrevoEmail({
        to: toEmail,
        toName: toName || firstName,
        subject,
        htmlContent,
        textContent: `Hi ${firstName},\n\n${message}\n\nBest regards,\n${admin.fullName || 'Glory Adeniran'}`,
        replyTo: ADMIN_EMAIL,
      });

      if (!mailRes.sent) {
        return NextResponse.json(
          { error: mailRes.error || 'Email delivery failed.' },
          { status: 502 }
        );
      }

      await Promise.all([
        logAdminEmail({
          adminEmail: admin.email,
          toEmail,
          toName,
          subject,
          bodyPreview: message.slice(0, 480),
          contextType,
          contextId,
          senderUsed: mailRes.senderUsed || '',
          messageId: mailRes.messageId || '',
        }),
        logAdminAction({
          adminEmail: admin.email,
          action: 'reply_email',
          target: toEmail,
          details: `[${contextType}] ${subject}`,
        }),
      ]).catch(() => {});

      return NextResponse.json({
        ok: true,
        senderUsed: mailRes.senderUsed,
        messageId: mailRes.messageId,
      });
    }

    if (action === 'run_health_check') {
      const health = await runSystemHealthCheck({ notify: true });
      await logAdminAction({
        adminEmail: admin.email,
        action: 'run_health_check',
        target: health.status,
        details: `DB: ${health.checks?.database?.ok ? 'OK' : 'DOWN'} (${health.checks?.database?.latencyMs}ms), Brevo credits: ${health.checks?.brevo?.totalActiveCredits}`,
      }).catch(() => {});
      return NextResponse.json({ ok: true, health });
    }

    if (action === 'send_test_alert') {
      const res = await sendTestSystemAlert(admin.email);
      await logAdminAction({
        adminEmail: admin.email,
        action: 'send_test_alert',
        target: admin.email,
        details: res.ok
          ? `Sent via ${res.senderUsed || 'Brevo'}${res.whatsappSent ? ' + WhatsApp' : ''}`
          : res.error || 'Failed',
      }).catch(() => {});
      if (!res.ok) {
        return NextResponse.json(
          { error: res.error || 'Could not send test alert.' },
          { status: 502 }
        );
      }
      return NextResponse.json({ ok: true, ...res });
    }

    if (action === 'update_alert_settings') {
      const next = await saveAlertSettings(body.settings || {});
      await logAdminAction({
        adminEmail: admin.email,
        action: 'update_alert_settings',
        target: 'system_alert_prefs',
        details: `Emails: ${next.emailAlertsEnabled ? 'ON' : 'OFF'}, Banner: ${
          next.dashboardBannerEnabled ? 'ON' : 'OFF'
        }, CriticalOnly: ${next.criticalOnly ? 'ON' : 'OFF'}`,
      }).catch(() => {});
      return NextResponse.json({ ok: true, alertSettings: next });
    }

    if (action === 'resolve_all_alerts') {
      const resolvedCount = await resolveAllSystemAlerts();
      await logAdminAction({
        adminEmail: admin.email,
        action: 'resolve_all_alerts',
        target: `${resolvedCount} alerts`,
        details: 'Resolved all open backend system alerts from dashboard.',
      }).catch(() => {});
      return NextResponse.json({ ok: true, resolvedCount });
    }

    if (action === 'toggle_pricing_survey') {
      const enabled = await setPricingSurveyEnabled(Boolean(body.enabled));
      await logAdminAction({
        adminEmail: admin.email,
        action: 'toggle_pricing_survey',
        target: enabled ? 'ON' : 'OFF',
        details: `Pricing survey popup switched ${enabled ? 'ON' : 'OFF'}.`,
      }).catch(() => {});
      return NextResponse.json({ ok: true, pricingSurveyEnabled: enabled });
    }

    return NextResponse.json({ error: 'Unknown admin action.' }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Admin action failed.' },
      { status: 500 }
    );
  }
}
