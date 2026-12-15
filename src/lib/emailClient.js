import {
  CONTACT_EMAIL,
  WHATSAPP_GROUP_NAME,
  buildTrackedWhatsAppUrl,
  getWhatsAppGroupUrl,
} from './contactConfig';

const BREVO_ENDPOINT = 'https://api.brevo.com/v3/smtp/email';
const BREVO_ACCOUNT_URL = 'https://api.brevo.com/v3/account';
const RESEND_ENDPOINT = 'https://api.resend.com/emails';
export const SITE_LOGO_URL = 'https://uilcbtpractice.netlify.app/icon-192.png';
export const WHATSAPP_LOGO_URL = 'https://uilcbtpractice.netlify.app/whatsapp-group-logo.jpg';

const CREDIT_CACHE_TTL_MS = 30 * 1000;
const _creditCache = new Map();

export function isBrevoConfigured() {
  return Boolean(
    process.env.BREVO_API_KEY ||
      process.env.BREVO_API_KEY_2 ||
      process.env.BREVO_API_KEY_3 ||
      process.env.BREVO_API_KEY_4 ||
      process.env.RESEND_API_KEY
  );
}

function getBrevoSenders() {
  const senders = [];
  const slots = [
    { idx: 1, keyEnv: 'BREVO_API_KEY', emailEnv: 'BREVO_SENDER_EMAIL', nameEnv: 'BREVO_SENDER_NAME', defaultEmail: 'globalgraphics129@gmail.com', defaultName: 'Unilorin Exam Prep' },
    { idx: 2, keyEnv: 'BREVO_API_KEY_2', emailEnv: 'BREVO_SENDER_EMAIL_2', nameEnv: 'BREVO_SENDER_NAME_2', defaultEmail: 'adeniranglory129@gmail.com', defaultName: 'Unilorin Exam Prep' },
    { idx: 3, keyEnv: 'BREVO_API_KEY_3', emailEnv: 'BREVO_SENDER_EMAIL_3', nameEnv: 'BREVO_SENDER_NAME_3', defaultEmail: 'globalreachsales03@gmail.com', defaultName: 'Prep New' },
    { idx: 4, keyEnv: 'BREVO_API_KEY_4', emailEnv: 'BREVO_SENDER_EMAIL_4', nameEnv: 'BREVO_SENDER_NAME_4', defaultEmail: 'globalreach.marketing03@gmail.com', defaultName: 'Unilorin Exam Prep' },
  ];
  for (const s of slots) {
    const apiKey = process.env[s.keyEnv];
    if (!apiKey) continue;
    senders.push({
      label: `key${s.idx}`,
      apiKey,
      email: process.env[s.emailEnv] || s.defaultEmail,
      name: process.env[s.nameEnv] || s.defaultName || process.env.BREVO_SENDER_NAME || 'Unilorin Exam Prep',
    });
  }
  return senders;
}

async function notifyFailureAsync(payload) {
  try {
    const mod = await import('./systemAlerts');
    await mod.reportBackendFailure(payload);
  } catch {
    // Never fail an email attempt because alert dispatch threw
  }
}

async function getLiveBrevoCredits(sender, { skipFailureAlert = false } = {}) {
  const cached = _creditCache.get(sender.apiKey);
  if (cached && Date.now() - cached.checkedAt < CREDIT_CACHE_TTL_MS) {
    return cached.credits;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(BREVO_ACCOUNT_URL, {
      headers: { accept: 'application/json', 'api-key': sender.apiKey },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      if (!skipFailureAlert && (res.status === 401 || res.status === 403)) {
        notifyFailureAsync({
          dedupeKey: `brevo:disabled:${sender.label}`,
          severity: 'critical',
          subsystem: 'brevo',
          title: `Brevo relay ${sender.label.toUpperCase()} (${sender.email}) returned HTTP ${res.status}`,
          details: `GET /v3/account failed with HTTP ${res.status}. Key may be revoked or unauthorized.`,
          route: 'emailClient:getLiveBrevoCredits',
        });
      }
      return null;
    }
    const data = await res.json();
    const relayEnabled = data?.relay?.enabled !== false;
    const rawCredits = Array.isArray(data?.plan)
      ? data.plan.reduce((acc, p) => acc + (typeof p.credits === 'number' ? p.credits : 0), 0)
      : 0;
    const credits = relayEnabled ? rawCredits : 0;
    const senderEmail = sender.email || data?.email;
    if (senderEmail) sender.email = senderEmail;
    _creditCache.set(sender.apiKey, { credits, checkedAt: Date.now() });
    if (!relayEnabled && !skipFailureAlert) {
      notifyFailureAsync({
        dedupeKey: `brevo:disabled:${sender.label}`,
        severity: 'critical',
        subsystem: 'brevo',
        title: `Brevo relay ${sender.label.toUpperCase()} (${sender.email}) is disabled / closed`,
        details: 'Brevo /v3/account returned relay.enabled === false.',
        route: 'emailClient:getLiveBrevoCredits',
      });
    }
    return credits;
  } catch {
    return null;
  }
}

async function sendViaResend({ toEmail, toName, subject, htmlContent, textContent, replyTo }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { sent: false, error: 'RESEND_API_KEY not configured' };
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'Unilorin Exam Prep <onboarding@resend.dev>';
  try {
    const res = await fetch(RESEND_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toName ? `${toName} <${toEmail}>` : toEmail],
        subject,
        html: htmlContent,
        ...(textContent ? { text: textContent } : {}),
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { sent: false, error: data?.message || `Resend ${res.status}` };
    }
    return { sent: true, messageId: data?.id || null, senderUsed: 'resend' };
  } catch (err) {
    return { sent: false, error: err?.message || 'Resend failed' };
  }
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function sendBrevoEmail({
  to,
  toName,
  subject,
  htmlContent,
  textContent,
  replyTo,
  skipFailureAlert = false,
}) {
  const senders = getBrevoSenders();
  const recipientEmail = String(to || CONTACT_EMAIL).trim();
  const recipientName = String(toName || (to ? recipientEmail.split('@')[0] : 'Glory Adeniran')).trim();

  if (!senders.length && !process.env.RESEND_API_KEY) {
    return { sent: false, reason: 'No email provider configured' };
  }

  // Probe live credits in parallel so empty keys (credits <= 0) are skipped before POST returns a silent 201 drop
  const scored = await Promise.all(
    senders.map(async (sender) => {
      const credits = await getLiveBrevoCredits(sender, { skipFailureAlert });
      return { sender, credits };
    })
  );

  const totalLiveCredits = scored.reduce(
    (sum, entry) => sum + (typeof entry.credits === 'number' ? entry.credits : 0),
    0
  );
  if (!skipFailureAlert && scored.length > 0 && totalLiveCredits > 0 && totalLiveCredits <= 20) {
    notifyFailureAsync({
      dedupeKey: 'brevo:low_pool',
      severity: 'warning',
      subsystem: 'brevo',
      title: `Brevo email relay pool is running low (${totalLiveCredits} credits left)`,
      details: scored
        .map((s) => `${s.sender.label.toUpperCase()} (${s.sender.email}): ${s.credits ?? '?'} credits`)
        .join('\n'),
      route: 'emailClient:sendBrevoEmail',
    });
  }

  // Exclude known exhausted keys; sort highest live credits first
  const candidates = scored
    .filter((entry) => entry.credits === null || entry.credits > 0)
    .sort((a, b) => (b.credits ?? 0) - (a.credits ?? 0));

  let lastError = 'Daily email limit reached on all active senders.';
  for (const { sender } of candidates) {
    const payload = {
      sender: { name: sender.name, email: sender.email },
      to: [{ email: recipientEmail, name: recipientName }],
      subject,
      htmlContent,
    };
    if (textContent) {
      payload.textContent = textContent;
    }
    if (replyTo && String(replyTo).includes('@')) {
      payload.replyTo = { email: String(replyTo).trim() };
    }

    try {
      const res = await fetch(BREVO_ENDPOINT, {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'content-type': 'application/json',
          'api-key': sender.apiKey,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        lastError = `Brevo ${res.status} (${sender.label}): ${errText.slice(0, 200)}`;
        if (/credit|limit|quota|not yet activated|disabled|suspended/i.test(errText)) {
          _creditCache.set(sender.apiKey, { credits: 0, checkedAt: Date.now() });
        }
        continue;
      }

      const data = await res.json().catch(() => ({}));
      const prev = _creditCache.get(sender.apiKey);
      if (prev && typeof prev.credits === 'number') {
        _creditCache.set(sender.apiKey, {
          credits: Math.max(0, prev.credits - 1),
          checkedAt: prev.checkedAt,
        });
      }
      return { sent: true, messageId: data.messageId || null, senderUsed: sender.label };
    } catch (err) {
      lastError = err?.message || `Brevo ${sender.label} failed`;
    }
  }

  if (process.env.RESEND_API_KEY) {
    const r = await sendViaResend({
      toEmail: recipientEmail,
      toName: recipientName,
      subject,
      htmlContent,
      textContent,
      replyTo,
    });
    if (r.sent) return r;
    lastError = r.error || lastError;
  }

  const allExhausted = scored.length > 0 && candidates.length === 0;
  if (!skipFailureAlert) {
    notifyFailureAsync({
      dedupeKey: allExhausted ? 'brevo:pool_exhausted' : 'brevo:all_failed',
      severity: 'critical',
      subsystem: 'brevo',
      title: allExhausted
        ? 'All Brevo email relays have 0 credits remaining'
        : 'Email delivery failed across all Brevo relays',
      details: `Subject: ${subject}\nLast error: ${lastError}`,
      route: 'emailClient:sendBrevoEmail',
    });
  }
  return {
    sent: false,
    quotaExhausted: allExhausted,
    error: allExhausted
      ? 'Daily email quota reached across active senders. Please try again after 01:00 WAT reset or contact support on WhatsApp.'
      : lastError,
  };
}

export function renderBrandedEmailFrame({ kicker, heading, bodyHtml, footerNote }) {
  return `
    <div style="font-family:Inter,Arial,sans-serif;background:#f2f2f0;padding:24px 12px;color:#171717;">
      <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;margin:0 auto;background:#ffffff;border:1.5px solid #171717;">
        <tr>
          <td style="padding:18px 24px;background:#171717;color:#f2f2f0;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
              <tr>
                <td width="52" valign="middle" style="padding-right:12px;">
                  <img src="${SITE_LOGO_URL}" width="42" height="42" alt="Unilorin Exam Prep Logo" style="display:block;border-radius:8px;border:1px solid rgba(242,242,240,0.22);" />
                </td>
                <td valign="middle">
                  <div style="font-family:monospace;font-size:10.5px;letter-spacing:0.09em;text-transform:uppercase;color:#db5a06;font-weight:700;">
                    UNILORIN EXAM PREP &bull; ${escapeHtml(kicker || 'UPDATE')}
                  </div>
                  <h2 style="margin:4px 0 0;font-size:20px;line-height:1.25;color:#f2f2f0;">
                    ${escapeHtml(heading)}
                  </h2>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:22px 24px;">
            ${bodyHtml}
          </td>
        </tr>
        <tr>
          <td style="padding:12px 24px;border-top:1px solid #d4d4d0;background:#fafaf8;font-family:monospace;font-size:11px;color:#737370;">
            ${escapeHtml(footerNote || 'Unilorin Exam Prep • Automated notification')}
          </td>
        </tr>
      </table>
    </div>
  `;
}

function renderCardShell(kicker, title, rows, bodyHtml) {
  const rowsHtml = rows
    .filter((r) => r && r.value)
    .map(
      (r) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#666;font-size:12px;text-transform:uppercase;letter-spacing:0.06em;white-space:nowrap;">${escapeHtml(
          r.label
        )}</td><td style="padding:6px 0;color:#171717;font-size:14px;font-weight:600;">${escapeHtml(
          r.value
        )}</td></tr>`
    )
    .join('');

  return renderBrandedEmailFrame({
    kicker,
    heading: title,
    bodyHtml: `
      <table style="width:100%;border-collapse:collapse;border-top:1px solid #d4d4d0;border-bottom:1px solid #d4d4d0;margin-bottom:18px;">
        ${rowsHtml}
      </table>
      ${bodyHtml}
    `,
    footerNote: 'Unilorin Exam Prep • Automated notification',
  });
}

export async function sendFeedbackEmail({
  rating,
  category,
  message,
  courseId,
  activityType,
  scorePct,
  userName,
  userEmail,
  pageUrl,
}) {
  const stars = `${'★'.repeat(rating)}${'☆'.repeat(Math.max(0, 5 - rating))} (${rating}/5)`;
  const htmlContent = renderCardShell(
    'Student Feedback',
    `New ${rating}/5 CBT Rating & Suggestion`,
    [
      { label: 'Rating', value: stars },
      { label: 'Category', value: category || 'General' },
      { label: 'Course', value: courseId ? courseId.toUpperCase() : 'Portal' },
      {
        label: 'Session',
        value:
          activityType && scorePct !== null && scorePct !== undefined
            ? `${activityType} (${scorePct}%)`
            : activityType || 'Manual Feedback',
      },
      { label: 'Student', value: userName || 'Student' },
      { label: 'Email', value: userEmail || 'Not provided' },
      { label: 'Page', value: pageUrl || '' },
    ],
    `<div style="background:#f9f9f7;border:1px solid #d4d4d0;padding:16px;font-size:15px;line-height:1.6;white-space:pre-wrap;">${escapeHtml(
      message
    )}</div>`
  );

  return sendBrevoEmail({
    subject: `[UIL-CBT Feedback] ${rating}/5 ★ — ${category || 'General'} (${
      courseId ? courseId.toUpperCase() : 'Portal'
    })`,
    htmlContent,
    replyTo: userEmail,
  });
}

export async function sendQuestionReportEmail({
  courseId,
  questionId,
  setId,
  questionExcerpt,
  reason,
  details,
  userName,
  userEmail,
}) {
  const htmlContent = renderCardShell(
    'Question Issue Report',
    `${courseId.toUpperCase()} • ${questionId}`,
    [
      { label: 'Course', value: courseId.toUpperCase() },
      { label: 'Question ID', value: `${questionId} (Set ${(setId || 'a').toUpperCase()})` },
      { label: 'Reason', value: reason },
      { label: 'Student', value: userName || 'Student' },
      { label: 'Email', value: userEmail || 'Not provided' },
    ],
    `
      <div style="margin-bottom:12px;font-size:13px;color:#4a4a48;"><strong>Question excerpt:</strong> ${escapeHtml(
        questionExcerpt || 'N/A'
      )}</div>
      <div style="background:#f9f9f7;border:1px solid #d4d4d0;padding:14px;font-size:14px;line-height:1.55;white-space:pre-wrap;">${escapeHtml(
        details || 'No extra comment provided.'
      )}</div>
    `
  );

  return sendBrevoEmail({
    subject: `[UIL-CBT Bug] ${courseId.toUpperCase()} Question ${questionId} — ${reason}`,
    htmlContent,
    replyTo: userEmail,
  });
}

export async function sendWhatsAppAlertEmail({
  trackingCode,
  phoneDigits,
  userName,
  userEmail,
  courseId,
  message,
  source,
  handoff,
}) {
  const waReplyUrl = phoneDigits
    ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(
        `Hi ${userName || 'there'}, following up on your Unilorin CBT Practice request (${trackingCode}): `
      )}`
    : buildTrackedWhatsAppUrl({ courseCode: courseId, trackingCode });

  const htmlContent = renderCardShell(
    handoff ? 'WhatsApp Human Handoff' : 'Tracked WhatsApp Inquiry',
    `${trackingCode} • ${userName || 'Student'}`,
    [
      { label: 'Tracking ID', value: trackingCode },
      { label: 'Source', value: source === 'webhook' ? 'Inbound WhatsApp' : 'Site Chatbot Widget' },
      { label: 'Course', value: courseId ? courseId.toUpperCase() : 'General' },
      { label: 'WhatsApp', value: phoneDigits ? `+${phoneDigits}` : 'Opened wa.me link' },
      { label: 'Email', value: userEmail || 'Not provided' },
      { label: 'Handoff', value: handoff ? 'Requested direct reply from Glory' : 'Bot replied' },
    ],
    `
      <div style="background:#f9f9f7;border:1px solid #d4d4d0;padding:14px;font-size:14px;line-height:1.55;white-space:pre-wrap;margin-bottom:16px;">${escapeHtml(
        message
      )}</div>
      <a href="${escapeHtml(
        waReplyUrl
      )}" style="display:inline-block;background:#171717;color:#ffffff;padding:10px 16px;text-decoration:none;font-size:13px;font-weight:700;">Reply on WhatsApp →</a>
    `
  );

  return sendBrevoEmail({
    subject: `[UIL-CBT WhatsApp ${trackingCode}] ${handoff ? 'HANDOFF: ' : ''}${
      userName || phoneDigits || 'Student'
    }`,
    htmlContent,
    replyTo: userEmail,
  });
}

export async function sendMaterialSubmissionEmail({
  courseCode,
  courseTitle,
  examFormat,
  department,
  submitterRole,
  submitterName,
  submitterContact,
  driveLinks = [],
  uploadedFiles = [],
  notes,
}) {
  const formatLabel =
    examFormat === 'written'
      ? 'Written / Theory Exam'
      : examFormat === 'hybrid'
      ? 'Both (CBT + Written)'
      : 'CBT Exam';

  const filesHtml = uploadedFiles.length
    ? `<div style="margin-bottom:14px;"><strong>Uploaded Files (${uploadedFiles.length}):</strong><ul style="margin:6px 0 0;padding-left:18px;">${uploadedFiles
        .map((f) => {
          const absUrl = String(f.url || '').startsWith('http')
            ? f.url
            : `https://uilcbtpractice.netlify.app${f.url}`;
          return `<li style="margin-bottom:4px;"><a href="${escapeHtml(absUrl)}">${escapeHtml(
            f.name
          )}</a></li>`;
        })
        .join('')}</ul></div>`
    : '';

  const linksHtml = driveLinks.length
    ? `<div style="margin-bottom:14px;"><strong>Drive / External Links (${driveLinks.length}):</strong><ul style="margin:6px 0 0;padding-left:18px;">${driveLinks
        .map(
          (u) =>
            `<li style="margin-bottom:4px;"><a href="${escapeHtml(u)}">${escapeHtml(u)}</a></li>`
        )
        .join('')}</ul></div>`
    : '';

  const notesHtml = notes
    ? `<div style="background:#f9f9f7;border:1px solid #d4d4d0;padding:14px;font-size:14px;line-height:1.55;white-space:pre-wrap;">${escapeHtml(
        notes
      )}</div>`
    : '';

  const htmlContent = renderCardShell(
    'Course Material Submission',
    `${courseCode}${courseTitle ? ` — ${courseTitle}` : ''}`,
    [
      { label: 'Course Code', value: courseCode },
      { label: 'Exam Format', value: formatLabel },
      { label: 'Department', value: department || 'Not specified' },
      { label: 'Role', value: submitterRole === 'class_rep' ? 'Class Rep' : 'Student' },
      { label: 'Submitted By', value: submitterName || 'Anonymous' },
      { label: 'Contact', value: submitterContact || 'Not provided' },
    ],
    `${filesHtml}${linksHtml}${notesHtml}`
  );

  return sendBrevoEmail({
    subject: `[New Course Upload] ${courseCode} (${formatLabel}) — ${submitterName || 'Student'}`,
    htmlContent,
    replyTo: submitterContact && submitterContact.includes('@') ? submitterContact : undefined,
  });
}

export async function sendVerificationCodeEmail({
  toEmail,
  fullName,
  code,
  purpose = 'verify_email',
  verifyLinkUrl = '',
}) {
  const firstName = String(fullName || '').trim().split(/\s+/)[0] || 'Scholar';
  const isReset = purpose === 'reset_password';
  const isChange = purpose === 'change_email';
  const groupUrl = getWhatsAppGroupUrl();

  const kicker = isReset
    ? 'Password Reset Code'
    : isChange
    ? 'Confirm New Email'
    : 'Email Verification';

  const heading = isReset
    ? 'Reset Your Password'
    : isChange
    ? 'Verify Your Updated Email Address'
    : 'Verify Your Unilorin Exam Prep Account';

  const intro = isReset
    ? `Hi ${firstName}, use the 6-digit code below to reset your Unilorin Exam Prep password:`
    : isChange
    ? `Hi ${firstName}, enter this 6-digit code (or tap the instant verify button) to confirm your updated email address — your saved study progress stays safe:`
    : `Hi ${firstName}, enter this 6-digit verification code (or tap the instant verify button) to activate your account:`;

  const verifyBtnHtml =
    verifyLinkUrl && !isReset
      ? `
      <div style="text-align:center;margin:0 0 18px;">
        <a href="${escapeHtml(verifyLinkUrl)}" style="display:inline-block;padding:12px 22px;background:#171717;color:#f2f2f0;font-family:monospace;font-size:12px;font-weight:700;text-decoration:none;text-transform:uppercase;letter-spacing:0.05em;">
          Verify My Email Instantly &rarr;
        </a>
      </div>`
      : '';

  const communityHtml = `
    <div style="margin-top:18px;padding:14px;border:1px solid #128c7e;background:#f2fbf8;">
      <div style="font-family:monospace;font-size:10.5px;font-weight:700;color:#128c7e;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:4px;">
        ${escapeHtml(WHATSAPP_GROUP_NAME)}
      </div>
      <p style="margin:0 0 8px;font-size:12.5px;color:#171717;line-height:1.45;">
        Once verified, join our official WhatsApp community for course alerts, past questions, and quick exam help:
      </p>
      <a href="${escapeHtml(groupUrl)}" style="display:inline-block;padding:8px 14px;background:#128c7e;color:#ffffff;font-family:monospace;font-size:11px;font-weight:700;text-decoration:none;text-transform:uppercase;">
        Join WhatsApp Support Group &rarr;
      </a>
    </div>
  `;

  const htmlContent = renderBrandedEmailFrame({
    kicker,
    heading,
    bodyHtml: `
      <p style="margin:0 0 18px;font-size:15px;line-height:1.55;color:#272725;">
        ${escapeHtml(intro)}
      </p>
      <div style="margin:0 0 18px;padding:18px 16px;background:#fafaf8;border:1.5px solid #171717;text-align:center;">
        <div style="font-family:monospace;font-size:10.5px;letter-spacing:0.12em;text-transform:uppercase;color:#737370;margin-bottom:6px;">
          6-Digit Verification Code
        </div>
        <div style="font-family:monospace;font-size:32px;font-weight:700;letter-spacing:0.24em;color:#171717;">
          ${escapeHtml(code)}
        </div>
      </div>
      ${verifyBtnHtml}
      <p style="margin:0;font-size:13px;line-height:1.5;color:#52524e;">
        This code expires in <strong>15 minutes</strong>. If you did not request this, you can safely ignore this email.
      </p>
      ${communityHtml}
    `,
    footerNote: `Sent to ${toEmail} • Unilorin Exam Prep Security`,
  });

  const textContent = [
    intro,
    '',
    `Verification Code: ${code}`,
    ...(verifyLinkUrl && !isReset ? ['', `Or verify in 1 click: ${verifyLinkUrl}`] : []),
    '',
    `Join WhatsApp Support Group (${WHATSAPP_GROUP_NAME}): ${groupUrl}`,
    '',
    'Code expires in 15 minutes. If you did not request this, please ignore this email.',
  ].join('\n');

  const subject = isReset
    ? `Reset Password Code: ${code} — Unilorin Exam Prep`
    : `Your Verification Code: ${code} — Unilorin Exam Prep`;

  return sendBrevoEmail({
    to: toEmail,
    toName: fullName || firstName,
    subject,
    htmlContent,
    textContent,
  });
}

export async function getBrevoAccountsHealth() {
  const senders = getBrevoSenders();
  const results = await Promise.all(
    senders.map(async (sender) => {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);
        const res = await fetch(BREVO_ACCOUNT_URL, {
          headers: { accept: 'application/json', 'api-key': sender.apiKey },
          signal: controller.signal,
        });
        clearTimeout(timer);
        if (!res.ok) {
          const isAuthFail = res.status === 401 || res.status === 403;
          return {
            label: sender.label,
            senderEmail: sender.email,
            senderName: sender.name,
            relayEnabled: isAuthFail ? false : null,
            networkError: !isAuthFail,
            credits: 0,
            error: `HTTP ${res.status}`,
          };
        }
        const data = await res.json();
        const relayEnabled = data?.relay?.enabled !== false;
        const credits = Array.isArray(data?.plan)
          ? data.plan.reduce((acc, p) => acc + (typeof p.credits === 'number' ? p.credits : 0), 0)
          : 0;
        return {
          label: sender.label,
          accountEmail: data?.email || sender.email,
          senderEmail: sender.email || data?.email || '',
          senderName: sender.name,
          relayEnabled,
          networkError: false,
          credits,
        };
      } catch (err) {
        return {
          label: sender.label,
          senderEmail: sender.email,
          senderName: sender.name,
          relayEnabled: null,
          networkError: true,
          credits: 0,
          error: err?.message || 'Timeout',
        };
      }
    })
  );
  return results;
}

export async function sendAdminSetupInviteEmail({
  toEmail,
  setupUrl,
  mirrorSetupUrl,
}) {
  const htmlContent = renderBrandedEmailFrame({
    kicker: 'Creator Command Center • Security Setup',
    heading: 'Create Your Admin Account',
    bodyHtml: `
      <p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#272725;">
        Hi <strong>Glory</strong>,
      </p>
      <p style="margin:0 0 16px;font-size:14.5px;line-height:1.6;color:#272725;">
        Your upgraded <strong>Unilorin Exam Prep Admin Command Center</strong> is live with real-time active student tracking, live category analytics, Brevo 4-key relay health, verification controls, and direct email replies for feedback &amp; submissions.
      </p>
      <p style="margin:0 0 18px;font-size:14.5px;line-height:1.6;color:#272725;">
        Use the private setup link below to create your dedicated <strong>Admin Password</strong> and access <code>/admin</code>:
      </p>
      <div style="text-align:center;margin:0 0 18px;">
        <a href="${escapeHtml(setupUrl)}" style="display:inline-block;padding:14px 26px;background:#171717;color:#f2f2f0;font-family:monospace;font-size:12.5px;font-weight:700;text-decoration:none;text-transform:uppercase;letter-spacing:0.05em;">
          Create My Admin Account &rarr;
        </a>
      </div>
      ${
        mirrorSetupUrl
          ? `<p style="margin:0 0 14px;font-size:13px;color:#52524e;">
              Mirror link (Vercel): <a href="${escapeHtml(mirrorSetupUrl)}" style="color:#db5a06;word-break:break-all;">${escapeHtml(mirrorSetupUrl)}</a>
            </p>`
          : ''
      }
      <p style="margin:0;font-size:13px;line-height:1.5;color:#52524e;">
        This setup link expires in <strong>72 hours</strong> and can only be used with <strong>${escapeHtml(toEmail)}</strong>.
      </p>
    `,
    footerNote: `Private Admin Invite • Sent to ${toEmail}`,
  });

  const textContent = [
    'Your Unilorin Exam Prep Admin Command Center is ready.',
    '',
    `Create your Admin Password (Primary - Netlify): ${setupUrl}`,
    ...(mirrorSetupUrl ? [`Mirror (Vercel): ${mirrorSetupUrl}`] : []),
    '',
    'Expires in 72 hours.',
  ].join('\n');

  return sendBrevoEmail({
    to: toEmail,
    toName: 'Glory Adeniran',
    subject: 'Create Your Admin Account — UIL Prep Command Center',
    htmlContent,
    textContent,
  });
}
