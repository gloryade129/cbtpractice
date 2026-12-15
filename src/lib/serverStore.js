import crypto from 'crypto';
import { cookies } from 'next/headers';
import { neon } from '@neondatabase/serverless';

export const SESSION_COOKIE = 'uil_cbt_session';
const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 30; // 30 days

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

const COURSE_IDS = ['mcm201', 'ift211', 'cos201'];

export function emptyCourseProgress() {
  return {
    moduleBest: {},
    moduleAttempts: {},
    missedIds: [],
    flaggedIds: [],
    seenIds: [],
    mockHistory: [],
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
    };
  });

  return merged;
}

export async function getUserByEmail(email) {
  const norm = normalizeEmail(email);
  if (!norm) return null;
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT uid, email, full_name, password_salt, password_hash, progress, created_at, updated_at
    FROM cbt_users
    WHERE email = ${norm}
    LIMIT 1
  `;
  const row = rows[0];
  if (!row) return null;
  return {
    uid: row.uid,
    email: row.email,
    fullName: row.full_name,
    passwordSalt: row.password_salt,
    passwordHash: row.password_hash,
    progress: sanitizeProgress(row.progress),
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at || ''),
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at || ''),
  };
}

export async function saveUserRecord(record) {
  await ensureSchema();
  const sql = getSql();
  const normEmail = normalizeEmail(record.email);
  const progressJson = JSON.stringify(sanitizeProgress(record.progress));
  await sql`
    INSERT INTO cbt_users (
      email, uid, full_name, password_salt, password_hash, progress, created_at, updated_at
    )
    VALUES (
      ${normEmail},
      ${record.uid},
      ${record.fullName},
      ${record.passwordSalt},
      ${record.passwordHash},
      ${progressJson}::jsonb,
      NOW(),
      NOW()
    )
    ON CONFLICT (email) DO UPDATE SET
      full_name = EXCLUDED.full_name,
      password_salt = EXCLUDED.password_salt,
      password_hash = EXCLUDED.password_hash,
      progress = EXCLUDED.progress,
      updated_at = NOW()
  `;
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
          .map(([k]) => k.replace(/_(b|mix)$/, ''))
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
  const [usersRes, lbRes, avgRes, feedbackRows, reportRows, waRows, submissionRows] =
    await Promise.all([
      sql`SELECT COUNT(*)::int AS c FROM cbt_users`,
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
    ]);

  return {
    stats: {
      studentsCount: usersRes[0]?.c || 0,
      leaderboardCount: lbRes[0]?.c || 0,
      feedbackCount: avgRes[0]?.total || 0,
      avgRating: Number(avgRes[0]?.avg_rating || 0),
      openReportsCount: reportRows.filter((r) => r.status === 'open').length,
      whatsappCount: waRows.length,
      pendingSubmissionsCount: submissionRows.filter((s) => s.status === 'pending').length,
    },
    feedback: feedbackRows,
    reports: reportRows,
    whatsappSessions: waRows,
    submissions: submissionRows,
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
