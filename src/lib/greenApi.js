import { CONTACT_EMAIL } from './contactConfig';

export function isGreenApiConfigured() {
  return Boolean(process.env.GREEN_API_INSTANCE_ID && process.env.GREEN_API_TOKEN);
}

export function normalizePhoneToDigits(rawPhone) {
  let digits = String(rawPhone || '').replace(/\D/g, '');
  if (!digits) return null;
  if (digits.startsWith('0') && digits.length === 11) {
    digits = `234${digits.slice(1)}`;
  } else if (digits.length === 10 && !digits.startsWith('234')) {
    digits = `234${digits}`;
  }
  if (digits.length < 10 || digits.length > 15) return null;
  return digits;
}

export function normalizePhoneToChatId(rawPhone) {
  const digits = normalizePhoneToDigits(rawPhone);
  return digits ? `${digits}@c.us` : null;
}

export function hasSiteTrackingTag(text) {
  return /\[UIL-CBT\b|#?UIL-[A-Z0-9]{4,8}\b/i.test(String(text || ''));
}

export function extractTrackingCode(text) {
  const m = String(text || '').match(/\b(UIL-[A-Z0-9]{4,8})\b/i);
  return m ? m[1].toUpperCase() : null;
}

export function buildWhatsAppAutoReply(incomingText, { trackingCode = 'UIL-CBT', courseId = '', isFirstMessage = true } = {}) {
  const raw = String(incomingText || '').trim();
  const clean = raw
    .replace(/\[UIL-CBT[^\]]*\]/gi, '')
    .trim()
    .toLowerCase();

  if (clean === '4' || /\b(human|glory|admin|person|agent|speak|talk to)\b/i.test(clean)) {
    return {
      handoff: true,
      text: [
        `Got it! Your chat (${trackingCode}) has been forwarded directly to Glory Adeniran.`,
        'Automated bot replies are now paused for this chat so Glory can reply to you personally.',
        `For urgent issues, you can also email ${CONTACT_EMAIL}.`,
      ].join('\n\n'),
    };
  }

  if (
    clean === '1' ||
    /\b(pdf|note|notes|material|study|link|cos\s*201|ift\s*211|mcm\s*201)\b/i.test(clean)
  ) {
    const focus = courseId ? `https://uilcbtpractice.netlify.app/${courseId.toLowerCase()}` : null;
    return {
      handoff: false,
      text: [
        `Study Links & Built-in PDFs (${trackingCode}):`,
        focus ? `• Your Course: ${focus}` : null,
        '• COS 201: https://uilcbtpractice.netlify.app/cos201',
        '• UIL-IFT 211: https://uilcbtpractice.netlify.app/ift211',
        '• UIL-MCM 201: https://uilcbtpractice.netlify.app/mcm201',
        'Tip: Inside any course, tap "Original PDFs" to read PDFs cleanly right in your browser.',
        'Reply 4 anytime to speak directly with Glory.',
      ]
        .filter(Boolean)
        .join('\n'),
    };
  }

  if (clean === '2' || /\b(request|add course|new course|another course|upload)\b/i.test(clean)) {
    return {
      handoff: false,
      text: [
        `Course Request Logged (${trackingCode}):`,
        'Reply here with the Course Code (e.g. CSC 201) + Google Drive link to your lecture PDFs/notes, and Glory will review adding it to Unilorin CBT Practice.',
        'Reply 4 if you want Glory to chat with you directly.',
      ].join('\n\n'),
    };
  }

  if (clean === '3' || /\b(bug|error|wrong|typo|issue|report|problem|login|password)\b/i.test(clean)) {
    return {
      handoff: false,
      text: [
        `Issue / Question Report (${trackingCode}):`,
        'You can tap the "Report" button right inside any Drill or Mock question, OR reply here with the course + question text so we can fix it fast.',
        'Reply 4 to notify Glory directly.',
      ].join('\n\n'),
    };
  }

  const intro = isFirstMessage
    ? `Hi! Thanks for reaching out from Unilorin CBT Practice (Ref: #${trackingCode}).`
    : `Thanks for your message (Ref: #${trackingCode}).`;

  return {
    handoff: false,
    text: [
      intro,
      'Quick Auto-Menu — reply with a number:',
      '1 — Study Links & Built-in PDFs',
      '2 — Request a New Course / Material',
      '3 — Report a Wrong Answer or Bug',
      '4 — Speak Directly with Glory',
    ].join('\n'),
  };
}

export async function sendGreenApiMessage(chatId, message) {
  const instanceId = process.env.GREEN_API_INSTANCE_ID;
  const apiToken = process.env.GREEN_API_TOKEN;

  if (!instanceId || !apiToken) {
    return { sent: false, reason: 'Green API credentials not configured' };
  }
  if (!chatId || !message) {
    return { sent: false, reason: 'chatId and message required' };
  }

  const host = (process.env.GREEN_API_HOST || 'https://api.green-api.com').replace(/\/+$/, '');
  const endpoint = `${host}/waInstance${encodeURIComponent(instanceId)}/sendMessage/${encodeURIComponent(
    apiToken
  )}`;

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chatId, message }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      return { sent: false, error: `Green API ${res.status}: ${errText.slice(0, 200)}` };
    }
    const data = await res.json().catch(() => ({}));
    return { sent: true, idMessage: data.idMessage || null };
  } catch (err) {
    return { sent: false, error: err?.message || 'Green API request failed' };
  }
}
