import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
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

function getSecret(env) {
  if (env.AUTH_SECRET) return env.AUTH_SECRET;
  const seed = env.DATABASE_URL || env.BLOB_READ_WRITE_TOKEN || 'uil-cbt-local-dev-secret';
  return crypto.createHash('sha256').update(seed).digest('hex');
}

function createVerifyLinkToken(secret, { uid, email, purpose = 'verify_email', ttlHours = 48 }) {
  const data = {
    t: 'vlink',
    uid: String(uid || '').trim(),
    email: String(email || '').trim().toLowerCase(),
    purpose,
    exp: Date.now() + ttlHours * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(data)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(`vlink:${encoded}`).digest('base64url');
  return `${encoded}.${sig}`;
}

function hashOtpCode(secret, purpose, targetEmail, code) {
  const norm = String(targetEmail || '').trim().toLowerCase();
  const cleanCode = String(code || '').trim();
  return crypto
    .createHmac('sha256', secret)
    .update(`${purpose}:${norm}:${cleanCode}`)
    .digest('hex');
}

function parseArgs(argv) {
  const args = {
    dryRun: false,
    testEmail: '',
    limit: Infinity,
    campaign: '2026-12-reverify-apology-v1',
    reserve: 50,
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

async function inspectSenders(env, reserve) {
  const slots = [
    { label: 'key1', apiKey: env.BREVO_API_KEY, email: env.BREVO_SENDER_EMAIL, name: env.BREVO_SENDER_NAME },
    { label: 'key2', apiKey: env.BREVO_API_KEY_2, email: env.BREVO_SENDER_EMAIL_2, name: env.BREVO_SENDER_NAME_2 || env.BREVO_SENDER_NAME },
    { label: 'key3', apiKey: env.BREVO_API_KEY_3, email: env.BREVO_SENDER_EMAIL_3, name: env.BREVO_SENDER_NAME_3 || env.BREVO_SENDER_NAME },
    { label: 'key4', apiKey: env.BREVO_API_KEY_4, email: env.BREVO_SENDER_EMAIL_4, name: env.BREVO_SENDER_NAME_4 || env.BREVO_SENDER_NAME },
  ].filter((s) => Boolean(s.apiKey));

  const ready = [];
  for (const s of slots) {
    try {
      const res = await fetch(BREVO_ACCOUNT_URL, {
        headers: { accept: 'application/json', 'api-key': s.apiKey },
      });
      if (!res.ok) continue;
      const data = await res.json();
      const relayEnabled = data?.relay?.enabled !== false;
      const rawCredits = Array.isArray(data?.plan)
        ? data.plan.reduce((acc, p) => acc + (typeof p.credits === 'number' ? p.credits : 0), 0)
        : 0;
      const credits = relayEnabled ? rawCredits : 0;
      ready.push({
        label: s.label,
        apiKey: s.apiKey,
        senderEmail: s.email || data.email,
        senderName: s.name || 'Unilorin Exam Prep',
        relayEnabled,
        credits,
      });
    } catch {
      // skip unreachable key
    }
  }

  // Filter positive credits & distribute reserve cleanly across remaining total capacity
  const active = ready.filter((s) => s.credits > 0).sort((a, b) => b.credits - a.credits);
  let reserveLeft = Math.max(0, reserve);
  for (let i = active.length - 1; i >= 0; i -= 1) {
    const take = Math.min(active[i].credits, reserveLeft);
    active[i].usableBudget = active[i].credits - take;
    reserveLeft -= take;
  }
  return { all: ready, active };
}

function buildApologyPayload({ toEmail, toName, code, verifyLinkUrl, groupUrl }) {
  const firstName = String(toName || '').trim().split(/\s+/)[0] || 'Scholar';
  const subject = `Sorry for the Delay! Verify Your Email Instantly (Code: ${code}) — Unilorin Exam Prep`;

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
                      UNILORIN EXAM PREP &bull; IMPORTANT NOTICE
                    </div>
                    <h1 style="margin:6px 0 0;font-size:20px;line-height:1.25;font-weight:700;color:#f2f2f0;">
                      Apologies for the Code Delay &mdash; Instant Verification Fixed
                    </h1>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:22px 24px 14px;font-size:15px;line-height:1.6;color:#272725;">
              <p style="margin:0 0 12px;">Hi <strong>${escapeHtml(firstName)}</strong>,</p>
              <p style="margin:0 0 14px;">
                We sincerely apologize if you tried verifying your email earlier tonight and didn&apos;t receive your code &mdash; our primary email relay hit its daily sending cap earlier than expected.
              </p>
              <p style="margin:0 0 18px;">
                That issue has now been <strong>permanently fixed</strong> with automatic backup sending. You can verify your account in <strong>1 click below</strong> or enter your fresh 6-digit code inside the app (valid for 24 hours):
              </p>

              <div style="text-align:center;margin:0 0 18px;">
                <a href="${escapeHtml(verifyLinkUrl)}" style="display:inline-block;padding:14px 26px;background:#171717;color:#f2f2f0;font-family:monospace;font-size:13px;font-weight:700;text-decoration:none;text-transform:uppercase;letter-spacing:0.05em;">
                  Verify My Email Instantly (1 Click) &rarr;
                </a>
              </div>

              <div style="margin:0 0 18px;padding:16px;background:#fafaf8;border:1.5px solid #171717;text-align:center;">
                <div style="font-family:monospace;font-size:10.5px;letter-spacing:0.12em;text-transform:uppercase;color:#737370;margin-bottom:6px;">
                  Or Enter Your 6-Digit Verification Code
                </div>
                <div style="font-family:monospace;font-size:32px;font-weight:700;letter-spacing:0.24em;color:#171717;">
                  ${escapeHtml(code)}
                </div>
              </div>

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
                            JOIN OUR SUPPORT COMMUNITY &bull; ${escapeHtml(WHATSAPP_GROUP_NAME)}
                          </div>
                          <p style="margin:0 0 12px;font-size:13.5px;color:#171717;line-height:1.5;">
                            Once you verify, please join our official WhatsApp support community for instant updates, new course drops (CBT &amp; Written), and direct help if anything ever slows down.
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

              <p style="margin:0 0 12px;font-size:13px;color:#52524e;">
                Study links: <a href="${PRIMARY_SITE_URL}" style="color:#db5a06;font-weight:700;">${PRIMARY_SITE_URL}</a> (Airtel-friendly) | <a href="${MIRROR_SITE_URL}" style="color:#171717;">${MIRROR_SITE_URL}</a>
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:14px 24px;border-top:1px solid #d8d8d2;background:#fafaf8;font-family:monospace;font-size:11px;color:#666660;line-height:1.5;">
              Sent to ${escapeHtml(toEmail)} &bull; Support: <a href="mailto:${escapeHtml(CONTACT_EMAIL)}" style="color:#171717;">${escapeHtml(CONTACT_EMAIL)}</a> | WhatsApp ${escapeHtml(CONTACT_WHATSAPP_DISPLAY)}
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
    'We sincerely apologize for the delay earlier tonight when sending verification codes — our primary email relay hit its daily quota, and we have now fixed it with automatic failover.',
    '',
    `Verify in 1 click (instant): ${verifyLinkUrl}`,
    `Or enter your 6-digit verification code in the app: ${code}`,
    '',
    `Also join our ${WHATSAPP_GROUP_NAME} WhatsApp Support Community for course drops & instant help: ${groupUrl}`,
    '',
    `Study Portal (Airtel-friendly): ${PRIMARY_SITE_URL}`,
  ].join('\n');

  return { subject, htmlContent, textContent };
}

async function sendEmailWithSender({ sender, toEmail, toName, subject, htmlContent, textContent }) {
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
    return { ok: false, status: res.status, error: parsed?.message || text.slice(0, 180) || `HTTP ${res.status}` };
  }
  return { ok: true, messageId: parsed?.messageId || null };
}

async function main() {
  const env = loadEnvLocal();
  const args = parseArgs(process.argv.slice(2));
  const dbUrl = env.DATABASE_URL || env.POSTGRES_URL;
  if (!dbUrl) throw new Error('DATABASE_URL missing');

  const secret = getSecret(env);
  const sql = neon(dbUrl);
  const groupUrl =
    String(env.NEXT_PUBLIC_WHATSAPP_GROUP_URL || WHATSAPP_GROUP_URL || '').trim() ||
    buildTrackedWhatsAppUrl({
      message: 'Hi Glory, please add me to the UIL PREP Support WhatsApp Group.',
    });

  const { all, active } = await inspectSenders(env, args.reserve);
  console.log(
    'Sender inventory:',
    all.map((s) => ({
      label: s.label,
      senderEmail: s.senderEmail,
      relayEnabled: s.relayEnabled,
      credits: s.credits,
      usableBudget: s.usableBudget || 0,
    }))
  );

  if (args.testEmail) {
    const primary = active[0];
    if (!primary) throw new Error('No Brevo sender with remaining credits for test send');
    const code = '654321';
    const verifyLinkUrl = `${PRIMARY_SITE_URL}/`;
    const payload = buildApologyPayload({
      toEmail: args.testEmail,
      toName: 'Glory (Preview)',
      code,
      verifyLinkUrl,
      groupUrl,
    });
    const res = await sendEmailWithSender({
      sender: primary,
      toEmail: args.testEmail,
      toName: 'Glory (Preview)',
      ...payload,
    });
    console.log('Test apology email result:', { sender: primary.label, ...res });
    if (!res.ok) process.exit(1);
    return;
  }

  // Prioritize anyone who already requested an OTP tonight (cbt_email_otps match) FIRST
  const pendingUsers = await sql`
    SELECT
      u.uid,
      LOWER(TRIM(u.email)) AS email,
      u.full_name,
      EXISTS (SELECT 1 FROM cbt_email_otps o WHERE o.user_uid = u.uid) AS stuck_tonight
    FROM cbt_users u
    WHERE u.email_verified = FALSE
      AND u.email IS NOT NULL
      AND TRIM(u.email) LIKE '%@%.%'
      AND LOWER(TRIM(u.email)) NOT LIKE '%@example.com'
      AND NOT EXISTS (
        SELECT 1 FROM cbt_newsletter_sends s
        WHERE s.campaign_id = ${args.campaign}
          AND LOWER(TRIM(s.email)) = LOWER(TRIM(u.email))
          AND s.status = 'sent'
      )
    ORDER BY stuck_tonight DESC, u.created_at DESC
  `;

  const totalUsable = active.reduce((sum, s) => sum + (s.usableBudget || 0), 0);
  const stuckPendingCount = pendingUsers.filter((u) => u.stuck_tonight).length;
  const targetCount = Math.min(pendingUsers.length, args.limit, totalUsable);

  console.log(
    JSON.stringify({
      campaign: args.campaign,
      dryRun: args.dryRun,
      totalUnverifiedPending: pendingUsers.length,
      stuckPriorityPending: stuckPendingCount,
      totalUsableCreditsWithReserve: totalUsable,
      plannedSendCount: targetCount,
      remainingAfterRun: Math.max(0, pendingUsers.length - targetCount),
    })
  );

  if (args.dryRun || targetCount === 0) return;

  let senderIdx = 0;
  let sentNow = 0;
  let stuckSentNow = 0;
  let failedNow = 0;
  const senderUsed = new Map(active.map((s) => [s.label, 0]));

  for (let i = 0; i < pendingUsers.length && sentNow < targetCount; i += 1) {
    while (
      senderIdx < active.length &&
      (senderUsed.get(active[senderIdx].label) || 0) >= (active[senderIdx].usableBudget || 0)
    ) {
      senderIdx += 1;
    }
    if (senderIdx >= active.length) break;

    const sender = active[senderIdx];
    const target = pendingUsers[i];

    // Real-time check right before sending so no user verified mid-run ever receives a re-verify email
    const [freshUser] = await sql`
      SELECT email_verified FROM cbt_users WHERE uid = ${target.uid} LIMIT 1
    `;
    if (freshUser?.email_verified) {
      console.log(`Skipping ${target.email} (verified in real time)`);
      continue;
    }

    const code = String(crypto.randomInt(100000, 1000000));
    const codeHash = hashOtpCode(secret, 'verify_email', target.email, code);

    await sql`
      INSERT INTO cbt_email_otps (user_uid, target_email, purpose, code_hash, expires_at, created_at)
      VALUES (
        ${target.uid},
        ${target.email},
        'verify_email',
        ${codeHash},
        NOW() + INTERVAL '24 hours',
        NOW()
      )
    `;

    const linkTok = createVerifyLinkToken(secret, {
      uid: target.uid,
      email: target.email,
      purpose: 'verify_email',
      ttlHours: 48,
    });
    const verifyLinkUrl = `${PRIMARY_SITE_URL}/api/auth/verify-link?token=${encodeURIComponent(linkTok)}`;
    const payload = buildApologyPayload({
      toEmail: target.email,
      toName: target.full_name,
      code,
      verifyLinkUrl,
      groupUrl,
    });

    const result = await sendEmailWithSender({
      sender,
      toEmail: target.email,
      toName: target.full_name,
      ...payload,
    });

    if (result.ok) {
      senderUsed.set(sender.label, (senderUsed.get(sender.label) || 0) + 1);
      sentNow += 1;
      if (target.stuck_tonight) stuckSentNow += 1;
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
      if (result.status === 402 || result.status === 403 || /limit|credit|disabled|quota|not yet activated|suspended/i.test(result.error)) {
        senderUsed.set(sender.label, active[senderIdx].usableBudget || 0);
        senderIdx += 1;
        i -= 1;
        continue;
      }
    }

    if (sentNow % 25 === 0) {
      console.log(`Progress: sent=${sentNow}/${targetCount} (stuckPriority=${stuckSentNow}), failed=${failedNow}`);
    }
    await sleep(args.delayMs);
  }

  console.log(
    JSON.stringify({
      done: true,
      campaign: args.campaign,
      sentNow,
      stuckPrioritySentNow: stuckSentNow,
      failedNow,
      remainingPending: Math.max(0, pendingUsers.length - sentNow),
      perSenderUsed: Object.fromEntries(senderUsed.entries()),
    })
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
