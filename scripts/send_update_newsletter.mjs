import fs from 'fs';
import path from 'path';
import { neon } from '@neondatabase/serverless';
import {
  CONTACT_EMAIL,
  CONTACT_WHATSAPP_DISPLAY,
  WHATSAPP_GROUP_NAME,
  WHATSAPP_GROUP_URL,
  buildTrackedWhatsAppUrl,
} from '../src/lib/contactConfig.js';

const BREVO_EMAIL_URL = 'https://api.brevo.com/v3/smtp/email';
const BREVO_ACCOUNT_URL = 'https://api.brevo.com/v3/account';
const PRIMARY_SITE_URL = 'https://uilcbtpractice.netlify.app';
const MIRROR_SITE_URL = 'https://uilcbtpractice.vercel.app';
const SITE_LOGO_URL = `${PRIMARY_SITE_URL}/icon-192.png`;
const WHATSAPP_LOGO_URL = `${PRIMARY_SITE_URL}/whatsapp-group-logo.jpg`;

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  const out = { ...process.env };
  if (!fs.existsSync(envPath)) return out;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    if (!line || line.startsWith('#') || !line.includes('=')) continue;
    const idx = line.indexOf('=');
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim().replace(/^"|"$/g, '');
    if (key && !(key in out && out[key])) {
      out[key] = val;
    } else if (key) {
      out[key] = out[key] || val;
    }
  }
  return out;
}

function parseArgs(argv) {
  const args = {
    dryRun: false,
    testEmail: '',
    limit: Infinity,
    campaign: '2026-12-update-v1',
    reserve: 15,
    delayMs: 220,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--dry-run') args.dryRun = true;
    else if (a === '--test-email' && argv[i + 1]) args.testEmail = argv[++i].trim();
    else if (a === '--limit' && argv[i + 1]) args.limit = Math.max(0, Number(argv[++i]) || 0);
    else if (a === '--campaign' && argv[i + 1]) args.campaign = argv[++i].trim();
    else if (a === '--reserve' && argv[i + 1]) args.reserve = Math.max(0, Number(argv[++i]) || 0);
    else if (a === '--delay-ms' && argv[i + 1]) args.delayMs = Math.max(50, Number(argv[++i]) || 220);
  }
  return args;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function inspectBrevoKey(label, apiKey, overrideSenderEmail, overrideSenderName, reserve = 0) {
  if (!apiKey) return null;
  try {
    const res = await fetch(BREVO_ACCOUNT_URL, {
      headers: { accept: 'application/json', 'api-key': apiKey },
    });
    if (!res.ok) {
      return { label, ok: false, status: res.status, credits: 0, usable: 0 };
    }
    const data = await res.json();
    const planCredits = Array.isArray(data?.plan)
      ? data.plan.reduce((acc, p) => acc + (typeof p.credits === 'number' ? p.credits : 0), 0)
      : 0;
    const usable = Math.max(0, planCredits - reserve);
    return {
      label,
      ok: true,
      apiKey,
      accountEmail: data.email || overrideSenderEmail || 'unknown',
      senderEmail: overrideSenderEmail || data.email,
      senderName: overrideSenderName || 'Unilorin Exam Prep',
      credits: planCredits,
      usable,
    };
  } catch (err) {
    return { label, ok: false, error: err?.message || 'account lookup failed', credits: 0, usable: 0 };
  }
}

function buildNewsletterPayload({ toEmail, toName, groupUrl }) {
  const firstName = String(toName || '').trim().split(/\s+/)[0] || 'Scholar';
  const subject = 'New on Unilorin Exam Prep: Drive PDF Reader, Written Theory & Support Group';

  const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="margin:0;padding:0;background:#f2f2f0;color:#171717;font-family:Inter,Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f2f2f0;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#ffffff;border:1.5px solid #171717;">
          <tr>
            <td style="padding:20px 24px;background:#171717;color:#f2f2f0;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td width="56" valign="middle" style="padding-right:14px;">
                    <img src="${SITE_LOGO_URL}" width="46" height="46" alt="Unilorin Exam Prep Logo" style="display:block;border-radius:10px;border:1px solid rgba(242,242,240,0.22);" />
                  </td>
                  <td valign="middle">
                    <div style="font-family:monospace;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#db5a06;font-weight:700;">
                      UNILORIN EXAM PREP &bull; PLATFORM UPDATE
                    </div>
                    <h1 style="margin:6px 0 0;font-size:21px;line-height:1.25;font-weight:700;color:#f2f2f0;">
                      Categorized Course Directory, Drive Reader &amp; Support Group
                    </h1>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:22px 24px 14px;font-size:15px;line-height:1.6;color:#272725;">
              <p style="margin:0 0 14px;">Hi <strong>${escapeHtml(firstName)}</strong>,</p>
              <p style="margin:0 0 16px;">
                We just rolled out a big update to <strong>Unilorin Exam Prep</strong> to make studying for both <strong>CBT</strong> and <strong>Written / Essay</strong> courses faster and smoother on any network (including Airtel):
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:16px;border:1px solid #d8d8d2;background:#fafaf8;">
                <tr>
                  <td style="padding:14px 16px;border-bottom:1px solid #e5e5df;">
                    <strong style="display:block;font-size:14px;color:#171717;margin-bottom:3px;">1. New Google Drive&ndash;Style PDF &amp; Handout Preview</strong>
                    <span style="font-size:13.5px;color:#4a4a46;">Open original PDFs &amp; handwritten notes inside a dark reader with continuous vertical scroll, floating page/zoom pill, file switcher, and 1-tap Fullscreen Lightbox.</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:14px 16px;border-bottom:1px solid #e5e5df;">
                    <strong style="display:block;font-size:14px;color:#171717;margin-bottom:3px;">2. Written / Theory Exam Studio Added</strong>
                    <span style="font-size:13.5px;color:#4a4a46;">Practice structured essay questions with expandable Model Answers and interactive Self-Check Marking Points for COS 201, IFT 211, and MCM 201.</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:14px 16px;border-bottom:1px solid #e5e5df;">
                    <strong style="display:block;font-size:14px;color:#171717;margin-bottom:3px;">3. Class Rep &amp; Student Upload Portal (/submit)</strong>
                    <span style="font-size:13.5px;color:#4a4a46;">Class Reps &amp; coursemates can now upload PDFs, photos, slides, or Google Drive links for <em>both CBT and Written courses</em> at <a href="${PRIMARY_SITE_URL}/submit" style="color:#db5a06;font-weight:700;">uilcbtpractice.netlify.app/submit</a>.</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:14px 16px;">
                    <strong style="display:block;font-size:14px;color:#171717;margin-bottom:3px;">4. Categorized Course Directory (/courses) &amp; Pin Courses</strong>
                    <span style="font-size:13.5px;color:#4a4a46;">Browse courses by Department, Level, and CBT/Written format, pin your own courses to Home, or use the Quick Site Guide &amp; Study Assistant anytime.</span>
                  </td>
                </tr>
              </table>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:18px;border:1.5px solid #128c7e;background:#f2fbf8;">
                <tr>
                  <td style="padding:16px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td width="64" valign="top" style="padding-right:12px;">
                          <img src="${WHATSAPP_LOGO_URL}" width="52" height="52" alt="UIL PREP Support Group Logo" style="display:block;border-radius:50%;border:1.5px solid #25d366;background:#171717;" />
                        </td>
                        <td valign="top">
                          <div style="font-family:monospace;font-size:11px;font-weight:700;color:#128c7e;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:6px;">
                            OFFICIAL STUDENT COMMUNITY &bull; ${escapeHtml(WHATSAPP_GROUP_NAME)}
                          </div>
                          <p style="margin:0 0 12px;font-size:13.5px;color:#171717;line-height:1.5;">
                            Join our new WhatsApp Support Group to get instant alerts whenever new courses, Set B questions, or written guides drop &mdash; plus quick help before exams.
                          </p>
                          <a href="${escapeHtml(groupUrl)}" style="display:inline-block;padding:11px 18px;background:#128c7e;color:#ffffff;font-family:monospace;font-size:12px;font-weight:700;text-decoration:none;text-transform:uppercase;letter-spacing:0.04em;">
                            Join WhatsApp Support Group &rarr;
                          </a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 18px;">
                <a href="${PRIMARY_SITE_URL}" style="display:inline-block;padding:11px 18px;background:#171717;color:#f2f2f0;font-family:monospace;font-size:12px;font-weight:700;text-decoration:none;text-transform:uppercase;letter-spacing:0.04em;margin-right:8px;">
                  Open Exam Prep (Airtel-Friendly) &rarr;
                </a>
                <a href="${MIRROR_SITE_URL}" style="display:inline-block;padding:11px 16px;border:1px solid #171717;color:#171717;font-family:monospace;font-size:12px;font-weight:700;text-decoration:none;text-transform:uppercase;letter-spacing:0.04em;">
                  Vercel Mirror
                </a>
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:14px 24px;border-top:1px solid #d8d8d2;background:#fafaf8;font-family:monospace;font-size:11px;color:#666660;line-height:1.5;">
              Questions or want your course added? Reply to <a href="mailto:${escapeHtml(CONTACT_EMAIL)}" style="color:#171717;">${escapeHtml(CONTACT_EMAIL)}</a> or WhatsApp ${escapeHtml(CONTACT_WHATSAPP_DISPLAY)}.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();

  const textContent = [
    `Hi ${firstName},`,
    '',
    'Here is what is new on Unilorin Exam Prep:',
    '1. Google Drive-Style Document Preview for course PDFs & handwritten handouts (continuous scroll, floating page/zoom pill, fullscreen lightbox).',
    '2. Written / Theory Exam Practice Studio (/course/cos201/theory, /ift211/theory, /mcm201/theory) with Model Answers & Marking Points.',
    `3. Class Rep & Student Upload Portal (/submit): ${PRIMARY_SITE_URL}/submit`,
    `4. Join our official ${WHATSAPP_GROUP_NAME} WhatsApp Support Group: ${groupUrl}`,
    '',
    `Study Now (Airtel-Friendly): ${PRIMARY_SITE_URL}`,
    `Vercel Mirror: ${MIRROR_SITE_URL}`,
    `Support: ${CONTACT_EMAIL} | WhatsApp ${CONTACT_WHATSAPP_DISPLAY}`,
  ].join('\n');

  return { subject, htmlContent, textContent };
}

async function sendSingleEmail({ sender, toEmail, toName, groupUrl }) {
  const { subject, htmlContent, textContent } = buildNewsletterPayload({ toEmail, toName, groupUrl });
  const res = await fetch(BREVO_EMAIL_URL, {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'api-key': sender.apiKey,
    },
    body: JSON.stringify({
      sender: { name: sender.senderName, email: sender.senderEmail },
      to: [{ email: toEmail, name: toName || toEmail.split('@')[0] }],
      replyTo: { email: CONTACT_EMAIL, name: 'Glory Adeniran' },
      subject,
      htmlContent,
      textContent,
    }),
  });
  const text = await res.text().catch(() => '');
  let parsed = {};
  try {
    parsed = JSON.parse(text);
  } catch {
    // ignore
  }
  if (!res.ok) {
    return {
      ok: false,
      status: res.status,
      error: parsed?.message || text.slice(0, 180) || `HTTP ${res.status}`,
    };
  }
  return { ok: true, messageId: parsed?.messageId || null };
}

async function main() {
  const env = loadEnvLocal();
  const args = parseArgs(process.argv.slice(2));
  const dbUrl = env.DATABASE_URL || env.POSTGRES_URL;
  if (!dbUrl) throw new Error('DATABASE_URL missing');

  const groupUrl =
    String(env.NEXT_PUBLIC_WHATSAPP_GROUP_URL || WHATSAPP_GROUP_URL || '').trim() ||
    buildTrackedWhatsAppUrl({
      message: 'Hi Glory, please add me to the UIL PREP Support WhatsApp Group.',
    });

  const sql = neon(dbUrl);
  await sql`
    CREATE TABLE IF NOT EXISTS cbt_newsletter_sends (
      campaign_id TEXT NOT NULL,
      email TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'sent',
      message_id TEXT,
      sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (campaign_id, email)
    )
  `;

  const senders = [];
  const k1 = await inspectBrevoKey(
    'key1',
    env.BREVO_API_KEY,
    env.BREVO_SENDER_EMAIL,
    env.BREVO_SENDER_NAME,
    args.reserve
  );
  if (k1?.ok) senders.push(k1);
  if (env.BREVO_API_KEY_2) {
    const k2 = await inspectBrevoKey(
      'key2',
      env.BREVO_API_KEY_2,
      env.BREVO_SENDER_EMAIL_2,
      env.BREVO_SENDER_NAME_2 || env.BREVO_SENDER_NAME,
      0
    );
    if (k2?.ok) senders.push(k2);
  }

  console.log(
    'Senders available:',
    senders.map((s) => ({
      label: s.label,
      senderEmail: s.senderEmail,
      credits: s.credits,
      usableBudget: s.usable,
    }))
  );
  console.log('WhatsApp Group URL in newsletter:', groupUrl);

  if (args.testEmail) {
    const primary = senders.find((s) => s.credits > 0);
    if (!primary) throw new Error('No Brevo sender with remaining credits for test email');
    const r = await sendSingleEmail({
      sender: primary,
      toEmail: args.testEmail,
      toName: 'Glory (Test)',
      groupUrl,
    });
    console.log('Test email result:', { sender: primary.label, ...r });
    if (!r.ok) process.exit(1);
    return;
  }

  const users = await sql`
    SELECT DISTINCT ON (LOWER(TRIM(email)))
      LOWER(TRIM(email)) AS email,
      full_name
    FROM cbt_users
    WHERE email IS NOT NULL
      AND TRIM(email) LIKE '%@%.%'
    ORDER BY LOWER(TRIM(email)), created_at ASC
  `;

  const already = await sql`
    SELECT LOWER(TRIM(email)) AS email
    FROM cbt_newsletter_sends
    WHERE campaign_id = ${args.campaign}
      AND status = 'sent'
  `;
  const sentSet = new Set(already.map((r) => r.email));
  const pending = users.filter((u) => !sentSet.has(u.email));

  const totalBudget = senders.reduce((sum, s) => sum + s.usable, 0);
  const targetCount = Math.min(pending.length, args.limit, totalBudget);

  console.log(
    JSON.stringify({
      campaign: args.campaign,
      dryRun: args.dryRun,
      totalRegisteredUsers: users.length,
      alreadySent: sentSet.size,
      pending: pending.length,
      totalUsableCredits: totalBudget,
      plannedSendCount: targetCount,
      remainingAfterRun: Math.max(0, pending.length - targetCount),
    })
  );

  if (args.dryRun || targetCount === 0) return;

  let senderIdx = 0;
  let sentNow = 0;
  let failedNow = 0;
  const senderUsed = new Map(senders.map((s) => [s.label, 0]));

  for (let i = 0; i < pending.length && sentNow < targetCount; i += 1) {
    while (
      senderIdx < senders.length &&
      senderUsed.get(senders[senderIdx].label) >= senders[senderIdx].usable
    ) {
      senderIdx += 1;
    }
    if (senderIdx >= senders.length) break;

    const sender = senders[senderIdx];
    const target = pending[i];
    const result = await sendSingleEmail({
      sender,
      toEmail: target.email,
      toName: target.full_name,
      groupUrl,
    });

    if (result.ok) {
      senderUsed.set(sender.label, (senderUsed.get(sender.label) || 0) + 1);
      sentNow += 1;
      await sql`
        INSERT INTO cbt_newsletter_sends (campaign_id, email, status, message_id, sent_at)
        VALUES (${args.campaign}, ${target.email}, 'sent', ${result.messageId}, NOW())
        ON CONFLICT (campaign_id, email) DO UPDATE SET
          status = 'sent',
          message_id = EXCLUDED.message_id,
          sent_at = NOW()
      `;
    } else {
      failedNow += 1;
      console.error(`Failed for ${target.email} via ${sender.label}:`, result.error);
      if (result.status === 402 || result.status === 403 || /limit|credit|disabled|quota/i.test(result.error)) {
        senderUsed.set(sender.label, sender.usable);
        senderIdx += 1;
        i -= 1; // retry this recipient with next sender if available
        continue;
      }
    }

    if (sentNow % 25 === 0) {
      console.log(`Progress: sent=${sentNow}/${targetCount}, failed=${failedNow}`);
    }
    await sleep(args.delayMs);
  }

  console.log(
    JSON.stringify({
      done: true,
      campaign: args.campaign,
      sentNow,
      failedNow,
      totalSentNowForCampaign: sentSet.size + sentNow,
      remainingPending: Math.max(0, pending.length - sentNow),
      perSenderUsed: Object.fromEntries(senderUsed.entries()),
    })
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
