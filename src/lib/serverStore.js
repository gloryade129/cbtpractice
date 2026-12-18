import crypto from 'crypto';
import { cookies } from 'next/headers';
import { neon } from '@neondatabase/serverless';

export const SESSION_COOKIE = 'uil_cbt_session';
export const ADMIN_COOKIE_NAME = 'uil_cbt_admin_session';
const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 30; // 30 days
const ADMIN_SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 14; // 14 days

let _sql = null;
let _schemaReady = null;

function getSql() {
  if (!_sql) {
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!url) {
      throw new Error('DATABASE_URL not configured');
    }
    _sql = neon(url);
  }
  return _sql;
}

async function ensureSchema() {
  if (!_schemaReady) {
    _schemaReady = (async () => {
      const sql = getSql();
      await sql`
        CREATE TABLE IF NOT EXISTS cbt_users (
          email TEXT PRIMARY KEY,
          uid TEXT UNIQUE NOT NULL,
          full_name TEXT NOT NULL,
          password_salt TEXT NOT NULL,
          password_hash TEXT NOT NULL,
          progress JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS cbt_leaderboard (
          course_id TEXT NOT NULL,
          user_id TEXT NOT NULL,
          full_name TEXT NOT NULL,
          best_pct INTEGER NOT NULL DEFAULT 0,
          best_score INTEGER NOT NULL DEFAULT 0,
          best_total INTEGER NOT NULL DEFAULT 45,
          best_duration_sec INTEGER NOT NULL DEFAULT 0,
          attempt_count INTEGER NOT NULL DEFAULT 0,
          modules_mastered INTEGER NOT NULL DEFAULT 0,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (course_id, user_id)
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_cbt_leaderboard_rank
        ON cbt_leaderboard (course_id, best_pct DESC, best_duration_sec ASC, modules_mastered DESC)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS cbt_feedback (
          id SERIAL PRIMARY KEY,
          user_email TEXT,
          user_name TEXT,
          course_id TEXT,
          activity_type TEXT,
          score_pct INTEGER,
          rating INTEGER NOT NULL,
          category TEXT,
          message TEXT NOT NULL,
          page_url TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS cbt_question_reports (
          id SERIAL PRIMARY KEY,
          user_email TEXT,
          user_name TEXT,
          course_id TEXT NOT NULL,
          question_id TEXT NOT NULL,
          set_id TEXT,
          question_excerpt TEXT,
          reason TEXT NOT NULL,
          details TEXT,
          status TEXT NOT NULL DEFAULT 'open',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS cbt_whatsapp_sessions (
          id SERIAL PRIMARY KEY,
          tracking_code TEXT UNIQUE NOT NULL,
          phone_digits TEXT,
          chat_id TEXT,
          user_name TEXT,
          user_email TEXT,
          course_id TEXT,
          last_message TEXT,
          source TEXT NOT NULL DEFAULT 'widget',
          handoff BOOLEAN NOT NULL DEFAULT FALSE,
          last_bot_reply_at TIMESTAMPTZ,
          active_until TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '24 hours'),
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_cbt_wa_chat_active
        ON cbt_whatsapp_sessions (chat_id, active_until DESC)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS cbt_material_submissions (
          id SERIAL PRIMARY KEY,
          course_code TEXT NOT NULL,
          course_title TEXT,
          exam_format TEXT NOT NULL DEFAULT 'cbt',
          department TEXT,
          submitter_role TEXT DEFAULT 'student',
          submitter_name TEXT,
          submitter_contact TEXT,
          drive_links JSONB NOT NULL DEFAULT '[]'::jsonb,
          uploaded_files JSONB NOT NULL DEFAULT '[]'::jsonb,
          notes TEXT,
          status TEXT NOT NULL DEFAULT 'pending',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS cbt_uploaded_files (
          id TEXT PRIMARY KEY,
          file_name TEXT NOT NULL,
          content_type TEXT NOT NULL,
          file_size INTEGER NOT NULL,
          data_base64 TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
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
      await sql`
        ALTER TABLE cbt_users
        ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT FALSE
      `;
      await sql`
        ALTER TABLE cbt_users
        ADD COLUMN IF NOT EXISTS email_verified_at TIMESTAMPTZ
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS cbt_email_otps (
          id SERIAL PRIMARY KEY,
          user_uid TEXT NOT NULL,
          target_email TEXT NOT NULL,
          purpose TEXT NOT NULL,
          code_hash TEXT NOT NULL,
          attempts INTEGER NOT NULL DEFAULT 0,
          expires_at TIMESTAMPTZ NOT NULL,
          consumed_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_cbt_email_otps_lookup
        ON cbt_email_otps (user_uid, target_email, purpose, created_at DESC)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS cbt_admins (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          full_name TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'owner',
          password_salt TEXT NOT NULL,
          password_hash TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          last_login_at TIMESTAMPTZ
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS cbt_live_presence (
          session_id TEXT PRIMARY KEY,
          user_uid TEXT,
          user_email TEXT,
          user_name TEXT,
          category TEXT NOT NULL DEFAULT 'guest',
          course_id TEXT,
          activity TEXT,
          device_type TEXT,
          pathname TEXT,
          last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_cbt_live_presence_seen
        ON cbt_live_presence (last_seen_at DESC)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS cbt_admin_email_logs (
          id SERIAL PRIMARY KEY,
          admin_email TEXT NOT NULL,
          to_email TEXT NOT NULL,
          to_name TEXT,
          subject TEXT NOT NULL,
          body_preview TEXT,
          context_type TEXT,
          context_id TEXT,
          sender_used TEXT,
          message_id TEXT,
          sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS cbt_admin_audit_logs (
          id SERIAL PRIMARY KEY,
          admin_email TEXT NOT NULL,
          action TEXT NOT NULL,
          target TEXT,
          details TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS cbt_system_alerts (
          id SERIAL PRIMARY KEY,
          dedupe_key TEXT NOT NULL,
          severity TEXT NOT NULL DEFAULT 'critical',
          subsystem TEXT NOT NULL,
          title TEXT NOT NULL,
          details TEXT,
          route TEXT,
          status TEXT NOT NULL DEFAULT 'open',
          occurrences INTEGER NOT NULL DEFAULT 1,
          alert_emailed_at TIMESTAMPTZ,
          alert_whatsapp_at TIMESTAMPTZ,
          first_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          resolved_at TIMESTAMPTZ
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_cbt_system_alerts_open
        ON cbt_system_alerts (dedupe_key, status, last_seen_at DESC)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS cbt_admin_settings (
          key TEXT PRIMARY KEY,
          value JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS cbt_pricing_surveys (
          user_uid TEXT PRIMARY KEY,
          user_email TEXT NOT NULL,
          user_name TEXT,
          willingness TEXT NOT NULL,
          desired_features JSONB NOT NULL DEFAULT '[]'::jsonb,
          suggestion TEXT,
          course_context TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
    })().catch((err) => {
      _schemaReady = null;
      throw err;
    });
  }
  await _schemaReady;
}

function getSecret() {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  const seed =
    process.env.DATABASE_URL ||
    process.env.BLOB_READ_WRITE_TOKEN ||
    'uil-cbt-local-dev-secret';
  return crypto.createHash('sha256').update(seed).digest('hex');
}

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export function hashEmail(email) {
  return crypto.createHash('sha256').update(normalizeEmail(email)).digest('hex');
}

export function hashPassword(password, saltHex) {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return { salt, hash: derived };
}

export function verifyPassword(password, salt, expectedHash) {
  if (!salt || !expectedHash) return false;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function createSessionToken(payload) {
  const data = {
    uid: payload.uid,
    email: payload.email,
    fullName: payload.fullName,
    exp: Date.now() + SESSION_MAX_AGE_SEC * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(data)).toString('base64url');
  const sig = crypto.createHmac('sha256', getSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', getSecret()).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!parsed || !parsed.uid || !parsed.email || (parsed.exp && parsed.exp < Date.now())) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function createVerifyLinkToken({ uid, email, purpose = 'verify_email', ttlHours = 48 }) {
  const data = {
    t: 'vlink',
    uid: String(uid || '').trim(),
    email: normalizeEmail(email),
    purpose,
    exp: Date.now() + ttlHours * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(data)).toString('base64url');
  const sig = crypto.createHmac('sha256', getSecret()).update(`vlink:${encoded}`).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyLinkToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', getSecret()).update(`vlink:${encoded}`).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (
      !parsed ||
      parsed.t !== 'vlink' ||
      !parsed.uid ||
      !parsed.email ||
      (parsed.exp && parsed.exp < Date.now())
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function readSessionFromCookies() {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;
  return verifySessionToken(raw);
}

export function sessionCookieOptions(maxAge = SESSION_MAX_AGE_SEC) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: process.env.NODE_ENV === 'production',
    maxAge,
  };
}

const COURSE_IDS = ['mcm201', 'ift211', 'cos201', 'cyb101', 'ent211'];

export function emptyCourseProgress() {
  return {
    moduleBest: {},
    moduleAttempts: {},
    missedIds: [],
    flaggedIds: [],
    seenIds: [],
    mockHistory: [],
    theoryCount: 0,
  };
}

export function emptyProgress() {
  const obj = {};
  COURSE_IDS.forEach((cid) => {
    obj[cid] = emptyCourseProgress();
  });
  return obj;
}

function uniq(arr) {
  return Array.from(new Set(Array.isArray(arr) ? arr : []));
}

export function sanitizeProgress(input) {
  const base = emptyProgress();
  if (!input || typeof input !== 'object') return base;

  COURSE_IDS.forEach((cid) => {
    const src = input[cid];
    if (!src || typeof src !== 'object') return;
    const modBest = {};
    if (src.moduleBest && typeof src.moduleBest === 'object') {
      Object.keys(src.moduleBest).forEach((k) => {
        modBest[k] = Math.min(100, Math.max(0, Number(src.moduleBest[k]) || 0));
      });
    }
    const modAtt = {};
    if (src.moduleAttempts && typeof src.moduleAttempts === 'object') {
      Object.keys(src.moduleAttempts).forEach((k) => {
        modAtt[k] = Math.max(0, Number(src.moduleAttempts[k]) || 0);
      });
    }
    const hist = Array.isArray(src.mockHistory) ? src.mockHistory.slice(0, 20) : [];
    base[cid] = {
      moduleBest: modBest,
      moduleAttempts: modAtt,
      missedIds: uniq(src.missedIds),
      flaggedIds: uniq(src.flaggedIds),
      seenIds: uniq(src.seenIds),
      mockHistory: hist,
      theoryCount: Math.max(0, Number(src.theoryCount) || 0),
    };
  });

  return base;
}

export function mergeProgress(remoteInput, localInput) {
  const remote = sanitizeProgress(remoteInput);
  const local = sanitizeProgress(localInput);
  const merged = emptyProgress();

  COURSE_IDS.forEach((cid) => {
    const r = remote[cid];
    const l = local[cid];
    const modBest = { ...r.moduleBest };
    Object.keys(l.moduleBest).forEach((k) => {
      modBest[k] = Math.max(modBest[k] || 0, l.moduleBest[k] || 0);
    });
    const modAtt = { ...r.moduleAttempts };
    Object.keys(l.moduleAttempts).forEach((k) => {
      modAtt[k] = Math.max(modAtt[k] || 0, l.moduleAttempts[k] || 0);
    });

    const seenDates = new Set(r.mockHistory.map((h) => h.date));
    const mockHistory = [
      ...r.mockHistory,
      ...l.mockHistory.filter((h) => h.date && !seenDates.has(h.date)),
    ]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 20);

    merged[cid] = {
      moduleBest: modBest,
      moduleAttempts: modAtt,
      missedIds: r.missedIds.length ? r.missedIds : l.missedIds,
      flaggedIds: uniq([...r.flaggedIds, ...l.flaggedIds]),
      seenIds: uniq([...r.seenIds, ...l.seenIds]),
      mockHistory,
      theoryCount: Math.max(r.theoryCount || 0, l.theoryCount || 0),
    };
  });

  return merged;
}

function rowToUserRecord(row) {
  if (!row) return null;
  return {
    uid: row.uid,
    email: row.email,
    fullName: row.full_name,
    passwordSalt: row.password_salt,
    passwordHash: row.password_hash,
    progress: sanitizeProgress(row.progress),
    emailVerified: Boolean(row.email_verified),
    emailVerifiedAt:
      row.email_verified_at instanceof Date
        ? row.email_verified_at.toISOString()
        : row.email_verified_at
        ? String(row.email_verified_at)
        : null,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at || ''),
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at || ''),
  };
}

export async function getUserByEmail(email) {
  const norm = normalizeEmail(email);
  if (!norm) return null;
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT uid, email, full_name, password_salt, password_hash, progress,
           email_verified, email_verified_at, created_at, updated_at
    FROM cbt_users
    WHERE email = ${norm}
    LIMIT 1
  `;
  return rowToUserRecord(rows[0]);
}

export async function getUserByUid(uid) {
  const clean = String(uid || '').trim();
  if (!clean) return null;
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT uid, email, full_name, password_salt, password_hash, progress,
           email_verified, email_verified_at, created_at, updated_at
    FROM cbt_users
    WHERE uid = ${clean}
    LIMIT 1
  `;
  return rowToUserRecord(rows[0]);
}

export async function getVerifiedSessionUser() {
  const session = await readSessionFromCookies().catch(() => null);
  if (!session) return { session: null, record: null };
  let record = null;
  if (session.uid) {
    record = await getUserByUid(session.uid);
  }
  if (!record && session.email) {
    record = await getUserByEmail(session.email);
  }
  if (!record) return { session, record: null };
  return { session, record };
}

export async function saveUserRecord(record) {
  await ensureSchema();
  const sql = getSql();
  const normEmail = normalizeEmail(record.email);
  const progressJson = JSON.stringify(sanitizeProgress(record.progress));
  const verified = Boolean(record.emailVerified);
  await sql`
    INSERT INTO cbt_users (
      email, uid, full_name, password_salt, password_hash, progress,
      email_verified, email_verified_at, created_at, updated_at
    )
    VALUES (
      ${normEmail},
      ${record.uid},
      ${record.fullName},
      ${record.passwordSalt},
      ${record.passwordHash},
      ${progressJson}::jsonb,
      ${verified},
      ${verified ? new Date() : null},
      NOW(),
      NOW()
    )
    ON CONFLICT (email) DO UPDATE SET
      full_name = EXCLUDED.full_name,
      password_salt = EXCLUDED.password_salt,
      password_hash = EXCLUDED.password_hash,
      progress = EXCLUDED.progress,
      email_verified = cbt_users.email_verified OR EXCLUDED.email_verified,
      email_verified_at = COALESCE(cbt_users.email_verified_at, EXCLUDED.email_verified_at),
      updated_at = NOW()
  `;
}

function hashOtpCode(purpose, targetEmail, code) {
  const norm = normalizeEmail(targetEmail);
  const cleanCode = String(code || '').trim();
  return crypto
    .createHmac('sha256', getSecret())
    .update(`${purpose}:${norm}:${cleanCode}`)
    .digest('hex');
}

export async function createEmailOtp({
  userUid,
  targetEmail,
  purpose = 'verify_email',
  cooldownSec = 60,
  ttlMinutes = 15,
}) {
  const uid = String(userUid || '').trim();
  const email = normalizeEmail(targetEmail);
  if (!uid || !email) {
    return { ok: false, error: 'Missing account or email.' };
  }
  await ensureSchema();
  const sql = getSql();

  const recentRows = await sql`
    SELECT created_at
    FROM cbt_email_otps
    WHERE user_uid = ${uid}
      AND target_email = ${email}
      AND purpose = ${purpose}
      AND created_at > NOW() - (${cooldownSec} * INTERVAL '1 second')
    ORDER BY created_at DESC
    LIMIT 1
  `;

  if (recentRows[0]?.created_at) {
    const elapsedMs = Date.now() - new Date(recentRows[0].created_at).getTime();
    const retryAfterSec = Math.max(1, Math.ceil((cooldownSec * 1000 - elapsedMs) / 1000));
    return { ok: false, cooldown: true, retryAfterSec };
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const codeHash = hashOtpCode(purpose, email, code);
  await sql`
    INSERT INTO cbt_email_otps (user_uid, target_email, purpose, code_hash, expires_at, created_at)
    VALUES (
      ${uid},
      ${email},
      ${purpose},
      ${codeHash},
      NOW() + (${ttlMinutes} * INTERVAL '1 minute'),
      NOW()
    )
  `;

  return { ok: true, code, expiresInMinutes: ttlMinutes };
}

export async function verifyAndConsumeEmailOtp({
  userUid,
  targetEmail,
  purpose = 'verify_email',
  code,
}) {
  const uid = String(userUid || '').trim();
  const email = normalizeEmail(targetEmail);
  const cleanCode = String(code || '').replace(/\s+/g, '');
  if (!uid || !email || !/^\d{6}$/.test(cleanCode)) {
    return { ok: false, error: 'Please enter the 6-digit verification code sent to your email.' };
  }

  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT id, code_hash, attempts, expires_at
    FROM cbt_email_otps
    WHERE user_uid = ${uid}
      AND target_email = ${email}
      AND purpose = ${purpose}
      AND consumed_at IS NULL
    ORDER BY created_at DESC
    LIMIT 1
  `;

  const row = rows[0];
  if (!row) {
    return { ok: false, error: 'No active verification code found. Please request a new code.' };
  }
  if (new Date(row.expires_at).getTime() < Date.now()) {
    return { ok: false, error: 'This verification code has expired. Please request a new code.' };
  }
  if (Number(row.attempts) >= 5) {
    return { ok: false, error: 'Too many wrong attempts. Please request a fresh verification code.' };
  }

  const expectedHash = hashOtpCode(purpose, email, cleanCode);
  const actualBuf = Buffer.from(row.code_hash, 'hex');
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  const matches =
    actualBuf.length === expectedBuf.length && crypto.timingSafeEqual(actualBuf, expectedBuf);

  if (!matches) {
    await sql`
      UPDATE cbt_email_otps
      SET attempts = attempts + 1
      WHERE id = ${row.id}
    `;
    const left = Math.max(0, 4 - Number(row.attempts));
    return {
      ok: false,
      error:
        left > 0
          ? `Incorrect code. ${left} ${left === 1 ? 'attempt' : 'attempts'} remaining.`
          : 'Too many incorrect attempts. Please request a new verification code.',
    };
  }

  await sql`
    UPDATE cbt_email_otps
    SET consumed_at = NOW()
    WHERE id = ${row.id}
  `;
  return { ok: true };
}

export async function markUserEmailVerified({ uid, currentEmail, newEmail }) {
  await ensureSchema();
  const sql = getSql();
  const target = normalizeEmail(newEmail || currentEmail);
  const existingEmail = normalizeEmail(currentEmail);

  if (target && target !== existingEmail) {
    const taken = await getUserByEmail(target);
    if (taken && taken.uid !== uid) {
      return { ok: false, status: 409, error: 'That email address is already registered to another account.' };
    }
    await sql`
      UPDATE cbt_users
      SET email = ${target},
          email_verified = TRUE,
          email_verified_at = COALESCE(email_verified_at, NOW()),
          updated_at = NOW()
      WHERE uid = ${uid}
    `;
  } else {
    await sql`
      UPDATE cbt_users
      SET email_verified = TRUE,
          email_verified_at = COALESCE(email_verified_at, NOW()),
          updated_at = NOW()
      WHERE uid = ${uid}
    `;
  }

  const updated = await getUserByUid(uid);
  return { ok: true, user: updated };
}

export async function updateUserPasswordAndVerify({ uid, newPassword }) {
  await ensureSchema();
  const sql = getSql();
  const { salt, hash } = hashPassword(newPassword);
  await sql`
    UPDATE cbt_users
    SET password_salt = ${salt},
        password_hash = ${hash},
        email_verified = TRUE,
        email_verified_at = COALESCE(email_verified_at, NOW()),
        updated_at = NOW()
    WHERE uid = ${uid}
  `;
  return getUserByUid(uid);
}

export async function syncLeaderboardForUser(userRecord) {
  if (!userRecord || !userRecord.uid) return;
  await ensureSchema();
  const sql = getSql();
  const progress = sanitizeProgress(userRecord.progress);

  await Promise.all(
    COURSE_IDS.map(async (courseId) => {
      const cp = progress[courseId];
      if (!cp.mockHistory || cp.mockHistory.length === 0) {
        await sql`
          DELETE FROM cbt_leaderboard
          WHERE course_id = ${courseId} AND user_id = ${userRecord.uid}
        `;
        return;
      }

      let best = cp.mockHistory[0];
      cp.mockHistory.forEach((m) => {
        if (
          m.pct > best.pct ||
          (m.pct === best.pct && (m.durationSec || 99999) < (best.durationSec || 99999))
        ) {
          best = m;
        }
      });

      const modulesMastered = new Set(
        Object.entries(cp.moduleBest || {})
          .filter(([, v]) => v >= 85)
          .map(([k]) => k.replace(/_(b|c|mix)$/, ''))
      ).size;

      await sql`
        INSERT INTO cbt_leaderboard (
          course_id, user_id, full_name, best_pct, best_score, best_total,
          best_duration_sec, attempt_count, modules_mastered, updated_at
        )
        VALUES (
          ${courseId},
          ${userRecord.uid},
          ${userRecord.fullName},
          ${Number(best.pct) || 0},
          ${Number(best.score) || 0},
          ${Number(best.total) || 45},
          ${Number(best.durationSec) || 0},
          ${cp.mockHistory.length},
          ${modulesMastered},
          NOW()
        )
        ON CONFLICT (course_id, user_id) DO UPDATE SET
          full_name = EXCLUDED.full_name,
          best_pct = EXCLUDED.best_pct,
          best_score = EXCLUDED.best_score,
          best_total = EXCLUDED.best_total,
          best_duration_sec = EXCLUDED.best_duration_sec,
          attempt_count = EXCLUDED.attempt_count,
          modules_mastered = EXCLUDED.modules_mastered,
          updated_at = NOW()
      `;
    })
  );
}

export async function fetchLeaderboard(courseId) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT
      user_id, full_name, course_id, best_pct, best_score, best_total,
      best_duration_sec, attempt_count, modules_mastered, updated_at
    FROM cbt_leaderboard
    WHERE course_id = ${courseId}
    ORDER BY best_pct DESC, best_duration_sec ASC, modules_mastered DESC
    LIMIT 50
  `;

  return rows.map((row) => ({
    userId: row.user_id,
    fullName: row.full_name,
    courseId: row.course_id,
    bestPct: row.best_pct,
    bestScore: row.best_score,
    bestTotal: row.best_total,
    bestDurationSec: row.best_duration_sec,
    attemptCount: row.attempt_count,
    modulesMastered: row.modules_mastered,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at || ''),
  }));
}

export function publicUserShape(record) {
  return {
    uid: record.uid,
    email: record.email,
    fullName: record.fullName,
    emailVerified: Boolean(record.emailVerified),
    emailVerifiedAt: record.emailVerifiedAt || null,
    createdAt: record.createdAt || null,
  };
}

export async function saveFeedback({
  userEmail,
  userName,
  courseId,
  activityType,
  scorePct,
  rating,
  category,
  message,
  pageUrl,
}) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    INSERT INTO cbt_feedback (
      user_email, user_name, course_id, activity_type, score_pct,
      rating, category, message, page_url
    )
    VALUES (
      ${userEmail || null},
      ${userName || null},
      ${courseId || null},
      ${activityType || null},
      ${scorePct !== null && scorePct !== undefined ? Number(scorePct) : null},
      ${Number(rating)},
      ${category || 'General'},
      ${message},
      ${pageUrl || null}
    )
    RETURNING id, created_at
  `;
  return rows[0];
}

export async function saveQuestionReport({
  userEmail,
  userName,
  courseId,
  questionId,
  setId,
  questionExcerpt,
  reason,
  details,
}) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    INSERT INTO cbt_question_reports (
      user_email, user_name, course_id, question_id, set_id,
      question_excerpt, reason, details
    )
    VALUES (
      ${userEmail || null},
      ${userName || null},
      ${courseId},
      ${questionId},
      ${setId || 'a'},
      ${questionExcerpt || null},
      ${reason},
      ${details || null}
    )
    RETURNING id, created_at
  `;
  return rows[0];
}

export async function getPublicCampusStats() {
  await ensureSchema();
  const sql = getSql();
  const [usersRes, lbRes] = await Promise.all([
    sql`SELECT COUNT(*)::int AS c FROM cbt_users`,
    sql`SELECT COUNT(*)::int AS c FROM cbt_leaderboard`,
  ]);
  return {
    studentsCount: usersRes[0]?.c || 0,
    leaderboardCount: lbRes[0]?.c || 0,
  };
}

export async function createOrUpdateWhatsAppSession({
  trackingCode,
  phoneDigits,
  chatId,
  userName,
  userEmail,
  courseId,
  lastMessage,
  source = 'widget',
  handoff = false,
  botReplied = false,
}) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    INSERT INTO cbt_whatsapp_sessions (
      tracking_code, phone_digits, chat_id, user_name, user_email, course_id,
      last_message, source, handoff, last_bot_reply_at, active_until, updated_at
    )
    VALUES (
      ${trackingCode},
      ${phoneDigits || null},
      ${chatId || null},
      ${userName || null},
      ${userEmail || null},
      ${courseId || null},
      ${lastMessage || null},
      ${source},
      ${Boolean(handoff)},
      ${botReplied ? new Date() : null},
      NOW() + INTERVAL '24 hours',
      NOW()
    )
    ON CONFLICT (tracking_code) DO UPDATE SET
      phone_digits = COALESCE(EXCLUDED.phone_digits, cbt_whatsapp_sessions.phone_digits),
      chat_id = COALESCE(EXCLUDED.chat_id, cbt_whatsapp_sessions.chat_id),
      user_name = COALESCE(EXCLUDED.user_name, cbt_whatsapp_sessions.user_name),
      user_email = COALESCE(EXCLUDED.user_email, cbt_whatsapp_sessions.user_email),
      course_id = COALESCE(EXCLUDED.course_id, cbt_whatsapp_sessions.course_id),
      last_message = COALESCE(EXCLUDED.last_message, cbt_whatsapp_sessions.last_message),
      handoff = cbt_whatsapp_sessions.handoff OR EXCLUDED.handoff,
      last_bot_reply_at = COALESCE(EXCLUDED.last_bot_reply_at, cbt_whatsapp_sessions.last_bot_reply_at),
      active_until = NOW() + INTERVAL '24 hours',
      updated_at = NOW()
    RETURNING id, tracking_code, chat_id, phone_digits, course_id, handoff, last_bot_reply_at, active_until
  `;
  return rows[0];
}

export async function findActiveWhatsAppSessionByChatId(chatId) {
  if (!chatId) return null;
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT id, tracking_code, chat_id, phone_digits, user_name, user_email, course_id,
           handoff, last_bot_reply_at, active_until
    FROM cbt_whatsapp_sessions
    WHERE chat_id = ${chatId} AND active_until > NOW()
    ORDER BY updated_at DESC
    LIMIT 1
  `;
  return rows[0] || null;
}

export async function findWhatsAppSessionByCode(trackingCode) {
  if (!trackingCode) return null;
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT id, tracking_code, chat_id, phone_digits, user_name, user_email, course_id,
           handoff, last_bot_reply_at, active_until
    FROM cbt_whatsapp_sessions
    WHERE tracking_code = ${trackingCode}
    LIMIT 1
  `;
  return rows[0] || null;
}

export async function touchWhatsAppSession({ id, chatId, phoneDigits, lastMessage, handoff, botReplied }) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    UPDATE cbt_whatsapp_sessions
    SET
      chat_id = COALESCE(${chatId || null}, chat_id),
      phone_digits = COALESCE(${phoneDigits || null}, phone_digits),
      last_message = COALESCE(${lastMessage || null}, last_message),
      handoff = COALESCE(${typeof handoff === 'boolean' ? handoff : null}, handoff),
      last_bot_reply_at = CASE WHEN ${Boolean(botReplied)} THEN NOW() ELSE last_bot_reply_at END,
      active_until = NOW() + INTERVAL '24 hours',
      updated_at = NOW()
    WHERE id = ${Number(id)}
    RETURNING id, tracking_code, handoff
  `;
  return rows[0] || null;
}

export async function getAdminOverview() {
  await ensureSchema();
  const sql = getSql();
  const [
    userStatsRes,
    userRows,
    lbRes,
    avgRes,
    feedbackRows,
    reportRows,
    waRows,
    submissionRows,
    presence,
    emailLogRows,
    campaignRows,
    auditLogRows,
    dailySignupRows,
    systemAlertRows,
    alertSettings,
    pricingSurvey,
    pricingSurveyEnabled,
  ] = await Promise.all([
    sql`
      SELECT
        COUNT(*)::int AS total_users,
        COUNT(*) FILTER (WHERE email_verified = true)::int AS verified_users,
        COUNT(*) FILTER (WHERE email_verified = false OR email_verified IS NULL)::int AS unverified_users,
        COALESCE(SUM(jsonb_array_length(COALESCE(progress->'mcm201'->'mockHistory', '[]'::jsonb)) + jsonb_array_length(COALESCE(progress->'ift211'->'mockHistory', '[]'::jsonb)) + jsonb_array_length(COALESCE(progress->'cos201'->'mockHistory', '[]'::jsonb))), 0)::int AS total_mocks
      FROM cbt_users
    `,
    sql`
      SELECT
        u.uid,
        u.email,
        u.full_name,
        u.email_verified,
        u.email_verified_at,
        u.created_at,
        u.updated_at,
        (
          jsonb_array_length(COALESCE(u.progress->'mcm201'->'mockHistory', '[]'::jsonb)) +
          jsonb_array_length(COALESCE(u.progress->'ift211'->'mockHistory', '[]'::jsonb)) +
          jsonb_array_length(COALESCE(u.progress->'cos201'->'mockHistory', '[]'::jsonb))
        )::int AS mock_count,
        EXISTS (
          SELECT 1 FROM cbt_live_presence p
          WHERE (p.user_uid = u.uid OR LOWER(TRIM(p.user_email)) = LOWER(TRIM(u.email)))
            AND p.last_seen_at > NOW() - INTERVAL '2 minutes'
        ) AS is_online_now
      FROM cbt_users u
      ORDER BY is_online_now DESC, u.created_at DESC
      LIMIT 250
    `,
    sql`SELECT COUNT(*)::int AS c FROM cbt_leaderboard`,
    sql`SELECT COUNT(*)::int AS total, ROUND(AVG(rating)::numeric, 2) AS avg_rating FROM cbt_feedback`,
    sql`
      SELECT id, user_email, user_name, course_id, activity_type, score_pct,
             rating, category, message, page_url, created_at
      FROM cbt_feedback
      ORDER BY created_at DESC
      LIMIT 60
    `,
    sql`
      SELECT id, user_email, user_name, course_id, question_id, set_id,
             question_excerpt, reason, details, status, created_at
      FROM cbt_question_reports
      ORDER BY CASE WHEN status = 'open' THEN 0 ELSE 1 END, created_at DESC
      LIMIT 60
    `,
    sql`
      SELECT id, tracking_code, phone_digits, chat_id, user_name, user_email,
             course_id, last_message, source, handoff, active_until, created_at, updated_at
      FROM cbt_whatsapp_sessions
      ORDER BY updated_at DESC
      LIMIT 60
    `,
    sql`
      SELECT id, course_code, course_title, exam_format, department,
             submitter_role, submitter_name, submitter_contact,
             drive_links, uploaded_files, notes, status, created_at
      FROM cbt_material_submissions
      ORDER BY CASE WHEN status = 'pending' THEN 0 ELSE 1 END, created_at DESC
      LIMIT 60
    `,
    getLivePresenceSnapshot(),
    sql`
      SELECT id, admin_email, to_email, to_name, subject, body_preview,
             context_type, context_id, sender_used, message_id, sent_at
      FROM cbt_admin_email_logs
      ORDER BY sent_at DESC
      LIMIT 80
    `,
    sql`
      SELECT campaign_id, COUNT(*)::int AS total_sent, MAX(sent_at) AS last_sent_at
      FROM cbt_newsletter_sends
      WHERE status = 'sent'
      GROUP BY campaign_id
      ORDER BY MAX(sent_at) DESC
    `,
    sql`
      SELECT id, admin_email, action, target, details, created_at
      FROM cbt_admin_audit_logs
      ORDER BY created_at DESC
      LIMIT 60
    `,
    sql`
      WITH days AS (
        SELECT generate_series(
          (NOW() AT TIME ZONE 'Africa/Lagos')::date - INTERVAL '6 days',
          (NOW() AT TIME ZONE 'Africa/Lagos')::date,
          INTERVAL '1 day'
        )::date AS day_date
      )
      SELECT
        TO_CHAR(d.day_date, 'Dy') AS day_label,
        TO_CHAR(d.day_date, 'YYYY-MM-DD') AS date_str,
        COALESCE(COUNT(u.uid), 0)::int AS count
      FROM days d
      LEFT JOIN cbt_users u
        ON (u.created_at AT TIME ZONE 'Africa/Lagos')::date = d.day_date
      GROUP BY d.day_date
      ORDER BY d.day_date ASC
    `,
    getSystemAlerts(50),
    getAlertSettings(),
    getPricingSurveySummary(),
    getPricingSurveyEnabled(),
  ]);

  const totalUsers = userStatsRes[0]?.total_users || 0;
  const verifiedUsers = userStatsRes[0]?.verified_users || 0;
  const unverifiedUsers = userStatsRes[0]?.unverified_users || 0;
  const verifiedPct = totalUsers ? Math.round((verifiedUsers / totalUsers) * 100) : 0;
  const campaignSentTotal = campaignRows.reduce((acc, c) => acc + (c.total_sent || 0), 0);

  return {
    stats: {
      studentsCount: totalUsers,
      verifiedUsersCount: verifiedUsers,
      unverifiedUsersCount: unverifiedUsers,
      verifiedPct,
      leaderboardCount: lbRes[0]?.c || 0,
      totalMockAttempts: userStatsRes[0]?.total_mocks || 0,
      feedbackCount: avgRes[0]?.total || 0,
      avgRating: Number(avgRes[0]?.avg_rating || 0),
      openReportsCount: reportRows.filter((r) => r.status === 'open').length,
      whatsappCount: waRows.length,
      pendingSubmissionsCount: submissionRows.filter((s) => s.status === 'pending').length,
      emailsSentTotal: emailLogRows.length + campaignSentTotal,
      openAlertsCount: (systemAlertRows || []).filter((a) => a.status === 'open').length,
    },
    presence,
    users: userRows,
    feedback: feedbackRows,
    reports: reportRows,
    whatsappSessions: waRows,
    submissions: submissionRows,
    emailLogs: emailLogRows,
    campaignSummary: campaignRows,
    auditLogs: auditLogRows,
    systemAlerts: systemAlertRows || [],
    alertSettings,
    pricingSurvey: {
      ...pricingSurvey,
      projectedMonthlyNgn:
        pricingSurvey.totalResponses > 0
          ? Math.round((pricingSurvey.estimatedMonthlyNgn / pricingSurvey.totalResponses) * totalUsers)
          : 0,
    },
    pricingSurveyEnabled,
    dailySignups: (dailySignupRows || []).map((r) => ({
      dayLabel: String(r.day_label || '').trim(),
      dateStr: String(r.date_str || ''),
      count: Number(r.count || 0),
    })),
    changelog: [
      {
        version: 'v5.0',
        date: '16 Dec 2026',
        title: 'Pastel Student UX Upgrade, 1-Time Pricing Survey & /submit Duplicate Guard',
        highlights: [
          'Redesigned student Home, Course Hub, Catalog & Mobile Bottom Dock with soft-pastel learning cards, 3-tile stats, checkmark module rows & a sleek dark dock.',
          'Added 1-time ₦200–₦300/month Monetization Survey popup for verified students + Pricing Survey Analytics & ON/OFF control in /admin.',
          'Added smart duplicate-course & duplicate-file detection on /submit so students only upload genuinely missing handouts.',
        ],
      },
      {
        version: 'v4.7',
        date: '15 Dec 2026',
        title: 'Proactive Backend Failure Detection & Alerting',
        highlights: [
          'Added persistent cbt_system_alerts tracking with cooldown deduplication across API routes, Postgres health checks, and Brevo 4-key relays.',
          'Wired automatic admin email & WhatsApp incident notifications, 15-minute passive health watchdog, public /api/health endpoint, and System Alerts dashboard controls.',
        ],
      },
      {
        version: 'v4.6',
        date: '15 Dec 2026',
        title: 'Soft-SaaS Admin Redesign & Brevo Relay Slot #3 Rotation',
        highlights: [
          'Redesigned /admin into an airy soft-SaaS dashboard with collapsible desktop sidebar, responsive mobile bottom navigation, pastel KPI cards, vertical column activity charts, and circular SVG progress rings.',
          'Replaced closed Brevo slot #3 with active relay Prep New <globalreachsales03@gmail.com> (+300 daily credits) across local, Vercel, and Netlify.',
        ],
      },
      {
        version: 'v4.5',
        date: '15 Dec 2026',
        title: 'Admin Command Center, Live Presence & Plus Jakarta Sans Redesign',
        highlights: [
          'Launched dedicated cbt_admins authentication & Admin Command Center (/admin) with live 15s user radar across Verified, Unverified & Guest categories.',
          'Added inline Email Reply workflows for Student Feedback, Material Uploads & Question Reports.',
          'Upgraded typography to Plus Jakarta Sans + Newsreader and placed direct Timed CBT Mock & Written Exam launch cards at the top of every Course Hub.',
        ],
      },
      {
        version: 'v4.4',
        date: '15 Dec 2026',
        title: 'COS 201 Set C (80 Master CBT Qs), 8 Uploaded PDFs & New Netlify Host',
        highlights: [
          'Published 8 student-contributed COS 201 PDFs (Part 3 Java Notes, Classes 1–4, 80-Q Master Bank, Student Study Note & Comprehensive Lecture Guide).',
          'Added Set C (80 Master CBT Qs) alongside Set A (100 Qs) & Set B (75 Qs) cleanly with contributor confirmations sent.',
          'Migrated uilcbtpractice.netlify.app zero-downtime to globalgraphics129@gmail.com and wired Brevo Key #4 (+300 active credits).',
        ],
      },
      {
        version: 'v4.3',
        date: '15 Dec 2026',
        title: 'Strict Verified Auth, Multi-Key Brevo Failover & Re-Verification Wave 1–2',
        highlights: [
          'Implemented 3-step Sign-Up with password preview/confirmation, Forgot Password, blocking verification overlay, and 1-Click Verify email links.',
          'Fixed silent Brevo 201 zero-credit drops via 30s live /v3/account + relay.enabled credit probing across keys 1–4.',
          'Dispatched Wave 1 + Wave 2 apology & 1-Click Verify emails to all unverified students while reserving live OTP credits.',
        ],
      },
      {
        version: 'v4.2',
        date: '14–15 Dec 2026',
        title: 'Categorized Course Directory, Written Theory Mode & WhatsApp Community',
        highlights: [
          'Structured courses by Faculty/Department/Level/Exam Format (MCM 201, IFT 211, COS 201) with Written Theory mode, Class Rep /submit uploads, and Drive PDF viewer.',
        ],
      },
    ],
  };
}

export async function updateQuestionReportStatus(reportId, status) {
  await ensureSchema();
  const sql = getSql();
  const normalized = status === 'resolved' ? 'resolved' : 'open';
  const rows = await sql`
    UPDATE cbt_question_reports
    SET status = ${normalized}
    WHERE id = ${Number(reportId)}
    RETURNING id, status
  `;
  return rows[0] || null;
}

export async function saveMaterialSubmission({
  courseCode,
  courseTitle,
  examFormat,
  department,
  submitterRole,
  submitterName,
  submitterContact,
  driveLinks,
  uploadedFiles,
  notes,
}) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    INSERT INTO cbt_material_submissions (
      course_code, course_title, exam_format, department,
      submitter_role, submitter_name, submitter_contact,
      drive_links, uploaded_files, notes
    )
    VALUES (
      ${courseCode},
      ${courseTitle || null},
      ${examFormat || 'cbt'},
      ${department || null},
      ${submitterRole || 'student'},
      ${submitterName || null},
      ${submitterContact || null},
      ${JSON.stringify(driveLinks || [])}::jsonb,
      ${JSON.stringify(uploadedFiles || [])}::jsonb,
      ${notes || null}
    )
    RETURNING id, created_at
  `;
  return rows[0];
}

export async function updateMaterialSubmissionStatus(submissionId, status) {
  await ensureSchema();
  const sql = getSql();
  const allowed = ['pending', 'reviewed', 'published'];
  const normalized = allowed.includes(status) ? status : 'pending';
  const rows = await sql`
    UPDATE cbt_material_submissions
    SET status = ${normalized}
    WHERE id = ${Number(submissionId)}
    RETURNING id, status
  `;
  return rows[0] || null;
}

export async function saveUploadedFile({ id, fileName, contentType, fileSize, dataBase64 }) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    INSERT INTO cbt_uploaded_files (id, file_name, content_type, file_size, data_base64)
    VALUES (${id}, ${fileName}, ${contentType}, ${Number(fileSize) || 0}, ${dataBase64})
    RETURNING id, file_name, content_type, file_size
  `;
  return rows[0];
}

export async function getUploadedFileById(id) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT id, file_name, content_type, file_size, data_base64
    FROM cbt_uploaded_files
    WHERE id = ${String(id || '')}
    LIMIT 1
  `;
  return rows[0] || null;
}

// ==================== DEDICATED ADMIN AUTH ====================

export function createAdminInviteToken({ email, ttlHours = 72 }) {
  const data = {
    t: 'admin_setup',
    email: normalizeEmail(email),
    exp: Date.now() + ttlHours * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(data)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSecret())
    .update(`admin_setup:${encoded}`)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAdminInviteToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSecret())
    .update(`admin_setup:${encoded}`)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!parsed || parsed.t !== 'admin_setup' || !parsed.email || (parsed.exp && parsed.exp < Date.now())) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function createAdminSessionToken(admin) {
  const data = {
    t: 'admin',
    id: admin.id,
    email: normalizeEmail(admin.email),
    fullName: admin.fullName || admin.full_name || 'Glory Adeniran',
    role: admin.role || 'owner',
    exp: Date.now() + ADMIN_SESSION_MAX_AGE_SEC * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(data)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSecret())
    .update(`admin:${encoded}`)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAdminSessionToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSecret())
    .update(`admin:${encoded}`)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (
      !parsed ||
      parsed.t !== 'admin' ||
      !parsed.id ||
      !parsed.email ||
      (parsed.exp && parsed.exp < Date.now())
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function readAdminSessionFromCookies() {
  const cookieStore = await cookies();
  const raw = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(raw);
}

export function adminSessionCookieOptions(maxAge = ADMIN_SESSION_MAX_AGE_SEC) {
  return sessionCookieOptions(maxAge);
}

export async function hasAnyAdminAccount() {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`SELECT COUNT(*)::int AS c FROM cbt_admins`;
  return (rows[0]?.c || 0) > 0;
}

export async function getAdminByEmail(email) {
  await ensureSchema();
  const sql = getSql();
  const norm = normalizeEmail(email);
  const rows = await sql`
    SELECT id, email, full_name, role, created_at, last_login_at
    FROM cbt_admins
    WHERE LOWER(TRIM(email)) = ${norm}
    LIMIT 1
  `;
  return rows[0] || null;
}

export async function createOrResetAdminAccount({ email, fullName, password, role = 'owner' }) {
  await ensureSchema();
  const sql = getSql();
  const norm = normalizeEmail(email);
  const cleanName = String(fullName || 'Glory Adeniran').trim() || 'Glory Adeniran';
  const { salt, hash } = hashPassword(password);
  const id = `adm-${crypto.randomUUID()}`;
  const rows = await sql`
    INSERT INTO cbt_admins (id, email, full_name, role, password_salt, password_hash, last_login_at)
    VALUES (${id}, ${norm}, ${cleanName}, ${role}, ${salt}, ${hash}, NOW())
    ON CONFLICT (email) DO UPDATE SET
      full_name = EXCLUDED.full_name,
      password_salt = EXCLUDED.password_salt,
      password_hash = EXCLUDED.password_hash,
      last_login_at = NOW()
    RETURNING id, email, full_name, role, created_at
  `;
  return rows[0];
}

export async function authenticateAdmin({ email, password }) {
  await ensureSchema();
  const sql = getSql();
  const norm = normalizeEmail(email);
  const rows = await sql`
    SELECT id, email, full_name, role, password_salt, password_hash
    FROM cbt_admins
    WHERE LOWER(TRIM(email)) = ${norm}
    LIMIT 1
  `;
  const admin = rows[0];
  if (!admin || !verifyPassword(password, admin.password_salt, admin.password_hash)) {
    return null;
  }
  await sql`UPDATE cbt_admins SET last_login_at = NOW() WHERE id = ${admin.id}`;
  return {
    id: admin.id,
    email: admin.email,
    fullName: admin.full_name,
    role: admin.role,
  };
}

// ==================== LIVE PRESENCE TRACKING ====================

export async function upsertLivePresence({
  sessionId,
  userUid = null,
  userEmail = null,
  userName = null,
  category = 'guest',
  courseId = 'home',
  activity = 'browsing',
  deviceType = 'desktop',
  pathname = '/',
}) {
  await ensureSchema();
  const sql = getSql();
  const sid = String(sessionId || '').trim().slice(0, 96);
  if (!sid) return null;

  const allowedCats = new Set(['verified', 'unverified', 'guest', 'admin']);
  const safeCat = allowedCats.has(category) ? category : 'guest';

  await sql`
    INSERT INTO cbt_live_presence (
      session_id, user_uid, user_email, user_name, category,
      course_id, activity, device_type, pathname, last_seen_at
    )
    VALUES (
      ${sid},
      ${userUid || null},
      ${userEmail || null},
      ${userName || null},
      ${safeCat},
      ${String(courseId || 'home').slice(0, 48)},
      ${String(activity || 'browsing').slice(0, 48)},
      ${deviceType === 'mobile' ? 'mobile' : 'desktop'},
      ${String(pathname || '/').slice(0, 180)},
      NOW()
    )
    ON CONFLICT (session_id) DO UPDATE SET
      user_uid = COALESCE(EXCLUDED.user_uid, cbt_live_presence.user_uid),
      user_email = COALESCE(EXCLUDED.user_email, cbt_live_presence.user_email),
      user_name = COALESCE(EXCLUDED.user_name, cbt_live_presence.user_name),
      category = EXCLUDED.category,
      course_id = EXCLUDED.course_id,
      activity = EXCLUDED.activity,
      device_type = EXCLUDED.device_type,
      pathname = EXCLUDED.pathname,
      last_seen_at = NOW()
  `;

  if (Math.random() < 0.05) {
    sql`DELETE FROM cbt_live_presence WHERE last_seen_at < NOW() - INTERVAL '24 hours'`.catch(() => {});
  }
  return { ok: true };
}

export async function getLivePresenceSnapshot() {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT session_id, user_uid, user_email, user_name, category,
           course_id, activity, device_type, pathname, last_seen_at
    FROM cbt_live_presence
    WHERE last_seen_at > NOW() - INTERVAL '15 minutes'
    ORDER BY last_seen_at DESC
    LIMIT 200
  `;

  const twoMinAgo = Date.now() - 2 * 60 * 1000;
  const byCategory2m = { verified: 0, unverified: 0, guest: 0, admin: 0 };
  const byCategory15m = { verified: 0, unverified: 0, guest: 0, admin: 0 };
  const byCourse = {};
  const byActivity = {};
  const byDevice = { mobile: 0, desktop: 0 };
  let onlineNow2m = 0;

  const liveSessions = rows.map((r) => {
    const seenAt = r.last_seen_at instanceof Date ? r.last_seen_at : new Date(r.last_seen_at);
    const isNow = seenAt.getTime() >= twoMinAgo;
    const cat = r.category || 'guest';
    byCategory15m[cat] = (byCategory15m[cat] || 0) + 1;
    if (isNow) {
      onlineNow2m += 1;
      byCategory2m[cat] = (byCategory2m[cat] || 0) + 1;
      const cid = r.course_id || 'home';
      byCourse[cid] = (byCourse[cid] || 0) + 1;
      const act = r.activity || 'browsing';
      byActivity[act] = (byActivity[act] || 0) + 1;
      const dev = r.device_type === 'mobile' ? 'mobile' : 'desktop';
      byDevice[dev] = (byDevice[dev] || 0) + 1;
    }
    return {
      sessionId: r.session_id,
      userUid: r.user_uid,
      userEmail: r.user_email,
      userName: r.user_name,
      category: cat,
      courseId: r.course_id || 'home',
      activity: r.activity || 'browsing',
      deviceType: r.device_type || 'desktop',
      pathname: r.pathname || '/',
      isOnlineNow: isNow,
      lastSeenAt: seenAt.toISOString(),
    };
  });

  return {
    onlineNow2m,
    active15m: rows.length,
    byCategory2m,
    byCategory15m,
    byCourse,
    byActivity,
    byDevice,
    liveSessions: liveSessions.slice(0, 40),
  };
}

// ==================== ADMIN ACTIONS & AUDIT LOGS ====================

export async function logAdminEmail({
  adminEmail,
  toEmail,
  toName = '',
  subject,
  bodyPreview = '',
  contextType = 'direct',
  contextId = '',
  senderUsed = '',
  messageId = '',
}) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    INSERT INTO cbt_admin_email_logs (
      admin_email, to_email, to_name, subject, body_preview,
      context_type, context_id, sender_used, message_id
    )
    VALUES (
      ${String(adminEmail || '')},
      ${normalizeEmail(toEmail)},
      ${String(toName || '')},
      ${String(subject || '')},
      ${String(bodyPreview || '').slice(0, 500)},
      ${String(contextType || 'direct')},
      ${String(contextId || '')},
      ${String(senderUsed || '')},
      ${String(messageId || '')}
    )
    RETURNING id, sent_at
  `;
  return rows[0];
}

export async function logAdminAction({ adminEmail, action, target = '', details = '' }) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    INSERT INTO cbt_admin_audit_logs (admin_email, action, target, details)
    VALUES (
      ${String(adminEmail || '')},
      ${String(action || '')},
      ${String(target || '')},
      ${String(details || '').slice(0, 500)}
    )
    RETURNING id, created_at
  `;
  return rows[0];
}

export async function adminVerifyStudentUser(uid) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    UPDATE cbt_users
    SET email_verified = TRUE,
        email_verified_at = COALESCE(email_verified_at, NOW()),
        updated_at = NOW()
    WHERE uid = ${String(uid || '')}
    RETURNING uid, email, full_name, email_verified
  `;
  return rows[0] || null;
}

export async function findUserByUid(uid) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT email, uid, full_name, email_verified, email_verified_at
    FROM cbt_users
    WHERE uid = ${String(uid || '')}
    LIMIT 1
  `;
  if (!rows[0]) return null;
  return {
    email: rows[0].email,
    uid: rows[0].uid,
    fullName: rows[0].full_name,
    emailVerified: Boolean(rows[0].email_verified),
  };
}

// ==================== SYSTEM HEALTH & BACKEND ALERTS ====================

export async function pingDatabaseHealth() {
  const started = Date.now();
  try {
    const sql = getSql();
    await sql`SELECT 1 AS ok`;
    return { ok: true, latencyMs: Date.now() - started };
  } catch (err) {
    return {
      ok: false,
      latencyMs: Date.now() - started,
      error: err?.message || 'Database ping failed',
    };
  }
}

export async function getSystemAlerts(limit = 50) {
  await ensureSchema();
  const sql = getSql();
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 50));
  const rows = await sql`
    SELECT id, dedupe_key, severity, subsystem, title, details, route, status,
           occurrences, alert_emailed_at, alert_whatsapp_at,
           first_seen_at, last_seen_at, resolved_at
    FROM cbt_system_alerts
    ORDER BY CASE WHEN status = 'open' THEN 0 ELSE 1 END, last_seen_at DESC
    LIMIT ${safeLimit}
  `;
  return rows;
}

export async function recordSystemAlert({
  dedupeKey,
  severity = 'critical',
  subsystem = 'api',
  title,
  details = '',
  route = '',
  cooldownMinutes = 60,
}) {
  await ensureSchema();
  const sql = getSql();
  const safeKey = String(dedupeKey || 'backend:unknown').slice(0, 140);
  const safeSeverity = severity === 'warning' ? 'warning' : 'critical';
  const safeSubsystem = String(subsystem || 'api').slice(0, 48);
  const safeTitle = String(title || 'Backend failure').slice(0, 220);
  const safeDetails = String(details || '').slice(0, 1500);
  const safeRoute = String(route || '').slice(0, 160);

  const existing = await sql`
    SELECT id, occurrences, alert_emailed_at, alert_whatsapp_at
    FROM cbt_system_alerts
    WHERE dedupe_key = ${safeKey} AND status = 'open'
    ORDER BY last_seen_at DESC
    LIMIT 1
  `;

  if (existing[0]) {
    const row = existing[0];
    const lastEmailedMs = row.alert_emailed_at ? new Date(row.alert_emailed_at).getTime() : 0;
    const cooldownMs = Math.max(5, Number(cooldownMinutes) || 60) * 60 * 1000;
    const shouldNotify = !lastEmailedMs || Date.now() - lastEmailedMs >= cooldownMs;

    const updated = await sql`
      UPDATE cbt_system_alerts
      SET occurrences = occurrences + 1,
          severity = ${safeSeverity},
          title = ${safeTitle},
          details = CASE WHEN ${safeDetails} <> '' THEN ${safeDetails} ELSE details END,
          route = CASE WHEN ${safeRoute} <> '' THEN ${safeRoute} ELSE route END,
          last_seen_at = NOW()
      WHERE id = ${row.id}
      RETURNING *
    `;
    return { alert: updated[0], shouldNotify };
  }

  const inserted = await sql`
    INSERT INTO cbt_system_alerts (
      dedupe_key, severity, subsystem, title, details, route, status, occurrences
    )
    VALUES (
      ${safeKey}, ${safeSeverity}, ${safeSubsystem}, ${safeTitle},
      ${safeDetails}, ${safeRoute}, 'open', 1
    )
    RETURNING *
  `;
  return { alert: inserted[0], shouldNotify: true };
}

export async function markSystemAlertNotified(id, { emailed = false, whatsapped = false } = {}) {
  if (!id) return null;
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    UPDATE cbt_system_alerts
    SET alert_emailed_at = CASE WHEN ${Boolean(emailed)} THEN NOW() ELSE alert_emailed_at END,
        alert_whatsapp_at = CASE WHEN ${Boolean(whatsapped)} THEN NOW() ELSE alert_whatsapp_at END
    WHERE id = ${Number(id)}
    RETURNING id, alert_emailed_at, alert_whatsapp_at
  `;
  return rows[0] || null;
}

export async function resolveSystemAlertsByKey(dedupeKey) {
  await ensureSchema();
  const sql = getSql();
  const safeKey = String(dedupeKey || '').trim();
  if (!safeKey) return 0;
  const rows = await sql`
    UPDATE cbt_system_alerts
    SET status = 'resolved', resolved_at = NOW()
    WHERE dedupe_key = ${safeKey} AND status = 'open'
    RETURNING id
  `;
  return rows.length;
}

export async function updateSystemAlertStatus(id, status) {
  await ensureSchema();
  const sql = getSql();
  const normalized = status === 'resolved' ? 'resolved' : 'open';
  const rows = await sql`
    UPDATE cbt_system_alerts
    SET status = ${normalized},
        resolved_at = CASE WHEN ${normalized === 'resolved'} THEN NOW() ELSE NULL END
    WHERE id = ${Number(id)}
    RETURNING id, status, resolved_at
  `;
  return rows[0] || null;
}

export async function resolveAllSystemAlerts() {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    UPDATE cbt_system_alerts
    SET status = 'resolved', resolved_at = NOW()
    WHERE status = 'open'
    RETURNING id
  `;
  return rows.length;
}

export const DEFAULT_ALERT_SETTINGS = {
  emailAlertsEnabled: true,
  dashboardBannerEnabled: true,
  criticalOnly: true,
  cooldownMinutes: 240,
};

export async function getAlertSettings() {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT value FROM cbt_admin_settings
    WHERE key = 'system_alert_prefs'
    LIMIT 1
  `;
  const stored = rows[0]?.value || {};
  return {
    emailAlertsEnabled:
      typeof stored.emailAlertsEnabled === 'boolean'
        ? stored.emailAlertsEnabled
        : DEFAULT_ALERT_SETTINGS.emailAlertsEnabled,
    dashboardBannerEnabled:
      typeof stored.dashboardBannerEnabled === 'boolean'
        ? stored.dashboardBannerEnabled
        : DEFAULT_ALERT_SETTINGS.dashboardBannerEnabled,
    criticalOnly:
      typeof stored.criticalOnly === 'boolean'
        ? stored.criticalOnly
        : DEFAULT_ALERT_SETTINGS.criticalOnly,
    cooldownMinutes:
      Number(stored.cooldownMinutes) >= 60
        ? Math.min(1440, Math.round(Number(stored.cooldownMinutes)))
        : DEFAULT_ALERT_SETTINGS.cooldownMinutes,
  };
}

export async function saveAlertSettings(patch = {}) {
  await ensureSchema();
  const sql = getSql();
  const current = await getAlertSettings();
  const next = {
    emailAlertsEnabled:
      typeof patch.emailAlertsEnabled === 'boolean'
        ? patch.emailAlertsEnabled
        : current.emailAlertsEnabled,
    dashboardBannerEnabled:
      typeof patch.dashboardBannerEnabled === 'boolean'
        ? patch.dashboardBannerEnabled
        : current.dashboardBannerEnabled,
    criticalOnly:
      typeof patch.criticalOnly === 'boolean' ? patch.criticalOnly : current.criticalOnly,
    cooldownMinutes:
      patch.cooldownMinutes !== undefined && Number(patch.cooldownMinutes) >= 60
        ? Math.min(1440, Math.round(Number(patch.cooldownMinutes)))
        : current.cooldownMinutes,
  };
  await sql`
    INSERT INTO cbt_admin_settings (key, value, updated_at)
    VALUES ('system_alert_prefs', ${JSON.stringify(next)}::jsonb, NOW())
    ON CONFLICT (key) DO UPDATE SET
      value = EXCLUDED.value,
      updated_at = NOW()
  `;
  return next;
}

// ==================== PRICING SURVEY & SUBMISSION CATALOG ====================

export async function getPricingSurveyEnabled() {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT value FROM cbt_admin_settings
    WHERE key = 'pricing_survey_enabled'
    LIMIT 1
  `;
  if (!rows[0] || typeof rows[0].value?.enabled !== 'boolean') {
    return true;
  }
  return rows[0].value.enabled;
}

export async function setPricingSurveyEnabled(enabled) {
  await ensureSchema();
  const sql = getSql();
  const flag = Boolean(enabled);
  await sql`
    INSERT INTO cbt_admin_settings (key, value, updated_at)
    VALUES ('pricing_survey_enabled', ${JSON.stringify({ enabled: flag })}::jsonb, NOW())
    ON CONFLICT (key) DO UPDATE SET
      value = EXCLUDED.value,
      updated_at = NOW()
  `;
  return flag;
}

export async function hasUserCompletedPricingSurvey(userUid) {
  if (!userUid) return false;
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT 1 FROM cbt_pricing_surveys
    WHERE user_uid = ${String(userUid)}
    LIMIT 1
  `;
  return Boolean(rows[0]);
}

export async function savePricingSurveyResponse({
  userUid,
  userEmail,
  userName = '',
  willingness,
  desiredFeatures = [],
  suggestion = '',
  courseContext = '',
}) {
  await ensureSchema();
  const sql = getSql();
  const features = Array.isArray(desiredFeatures) ? desiredFeatures.slice(0, 2) : [];
  const rows = await sql`
    INSERT INTO cbt_pricing_surveys (
      user_uid, user_email, user_name, willingness, desired_features, suggestion, course_context
    )
    VALUES (
      ${String(userUid)},
      ${normalizeEmail(userEmail)},
      ${String(userName || '').slice(0, 120)},
      ${String(willingness)},
      ${JSON.stringify(features)}::jsonb,
      ${String(suggestion || '').slice(0, 600)},
      ${String(courseContext || '').slice(0, 60)}
    )
    ON CONFLICT (user_uid) DO UPDATE SET
      willingness = EXCLUDED.willingness,
      desired_features = EXCLUDED.desired_features,
      suggestion = EXCLUDED.suggestion,
      course_context = EXCLUDED.course_context,
      updated_at = NOW()
    RETURNING user_uid, willingness, desired_features, created_at
  `;
  return rows[0];
}

export async function getPricingSurveySummary() {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT user_uid, user_email, user_name, willingness, desired_features, suggestion, course_context, created_at
    FROM cbt_pricing_surveys
    ORDER BY created_at DESC
    LIMIT 250
  `;
  const byTier = { yes_300: 0, yes_200: 0, semester_500: 0, no_free: 0 };
  const featureCounts = {};
  let estimatedMonthlyNgn = 0;

  for (const r of rows) {
    const t = r.willingness;
    if (Object.prototype.hasOwnProperty.call(byTier, t)) {
      byTier[t] += 1;
    }
    if (t === 'yes_300') estimatedMonthlyNgn += 300;
    else if (t === 'yes_200') estimatedMonthlyNgn += 200;
    else if (t === 'semester_500') estimatedMonthlyNgn += 125;

    const feats = Array.isArray(r.desired_features) ? r.desired_features : [];
    for (const f of feats) {
      featureCounts[f] = (featureCounts[f] || 0) + 1;
    }
  }

  const totalResponses = rows.length;
  const willingCount = byTier.yes_300 + byTier.yes_200 + byTier.semester_500;
  const willingPct = totalResponses ? Math.round((willingCount / totalResponses) * 100) : 0;

  return {
    totalResponses,
    willingCount,
    willingPct,
    byTier,
    featureCounts,
    estimatedMonthlyNgn,
    recentResponses: rows.slice(0, 60),
  };
}

export async function getExistingSubmissionCatalog() {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT id, course_code, course_title, status, drive_links, uploaded_files, created_at
    FROM cbt_material_submissions
    ORDER BY created_at DESC
    LIMIT 200
  `;
  return rows;
}
