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
