export const CONTACT_EMAIL = 'adeniranglory129@gmail.com';
export const ADMIN_EMAIL = 'adeniranglory129@gmail.com';
export const CONTACT_WHATSAPP_DISPLAY = '+234 916 804 7236';
export const CONTACT_WHATSAPP_E164 = '2349168047236';

const TRACK_CHARS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export function generateTrackingCode() {
  let code = '';
  for (let i = 0; i < 4; i += 1) {
    code += TRACK_CHARS[Math.floor(Math.random() * TRACK_CHARS.length)];
  }
  return `UIL-${code}`;
}

export function buildTrackedWhatsAppUrl({ courseCode = '', trackingCode = '', message = '' } = {}) {
  const parts = ['UIL-CBT'];
  if (courseCode) parts.push(String(courseCode).toUpperCase());
  if (trackingCode) parts.push(`#${trackingCode}`);
  const header = `[${parts.join(' • ')}]`;
  const body = (message || 'Hi Glory, I have a question from Unilorin CBT Practice.').trim();
  const fullText = `${header} ${body}`;
  return `https://wa.me/${CONTACT_WHATSAPP_E164}?text=${encodeURIComponent(fullText)}`;
}
