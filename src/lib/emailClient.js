import { CONTACT_EMAIL, buildTrackedWhatsAppUrl } from './contactConfig';

const BREVO_ENDPOINT = 'https://api.brevo.com/v3/smtp/email';
export const SITE_LOGO_URL = 'https://uilcbtpractice.netlify.app/icon-192.png';
export const WHATSAPP_LOGO_URL = 'https://uilcbtpractice.netlify.app/whatsapp-group-logo.jpg';

export function isBrevoConfigured() {
  return Boolean(process.env.BREVO_API_KEY);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function sendBrevoEmail({ subject, htmlContent, replyTo }) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    return { sent: false, reason: 'BREVO_API_KEY missing' };
  }

  const senderEmail = process.env.BREVO_SENDER_EMAIL || 'globalgraphics129@gmail.com';
  const senderName = process.env.BREVO_SENDER_NAME || 'Unilorin Exam Prep';

  const payload = {
    sender: { name: senderName, email: senderEmail },
    to: [{ email: CONTACT_EMAIL, name: 'Glory Adeniran' }],
    subject,
    htmlContent,
  };

  if (replyTo && String(replyTo).includes('@')) {
    payload.replyTo = { email: String(replyTo).trim() };
  }

  try {
    const res = await fetch(BREVO_ENDPOINT, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      return { sent: false, error: `Brevo ${res.status}: ${errText.slice(0, 200)}` };
    }

    const data = await res.json().catch(() => ({}));
    return { sent: true, messageId: data.messageId || null };
  } catch (err) {
    return { sent: false, error: err?.message || 'Brevo request failed' };
  }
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
