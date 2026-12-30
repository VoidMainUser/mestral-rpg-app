import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { hashPassword, verifyPassword } from './passwords.js'
import { pathnameOf } from './write-limit.js'

export const SESSION_COOKIE = 'mestral_sid'

export function sha256Hex(value) {
  return createHash('sha256').update(value).digest('hex')
}

export function isOriginAllowed(request) {
  const origin = request.headers.origin
  if (origin === undefined) return true
  const host = request.headers.host
  if (typeof origin !== 'string' || typeof host !== 'string') return false
  let originHost
  try {
    originHost = new URL(origin).host
  } catch {
    return false
  }
  return originHost !== '' && originHost.toLowerCase() === host.toLowerCase()
}

export async function createUser(db, { email, name, password }) {
  const normalizedEmail = String(email).trim().toLowerCase()
  const id = randomUUID()
  const createdAt = new Date().toISOString()
  const passwordHash = await hashPassword(password)
  try {
    db.prepare(
      'INSERT INTO users (id, email, name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)',
    ).run(id, normalizedEmail, name, passwordHash, createdAt)
  } catch (error) {
    if (typeof error.code === 'string' && error.code.startsWith('SQLITE_CONSTRAINT')) {
      throw Object.assign(new Error('email_taken'), { code: 'EMAIL_TAKEN' })
    }
    throw error
  }
  return { id, email: normalizedEmail, name, createdAt }
}

export async function createFirstUser(db, { email, name, password }) {
  const normalizedEmail = String(email).trim().toLowerCase()
  const id = randomUUID()
  const createdAt = new Date().toISOString()
  const passwordHash = await hashPassword(password)
  let created = false
  db.transaction(() => {
    const { total } = db.prepare('SELECT COUNT(*) AS total FROM users').get()
    if (total > 0) return
    try {
      db.prepare(
        'INSERT INTO users (id, email, name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)',
      ).run(id, normalizedEmail, name, passwordHash, createdAt)
      created = true
    } catch (error) {
      if (typeof error.code === 'string' && error.code.startsWith('SQLITE_CONSTRAINT')) return
      throw error
    }
  }).immediate()
  if (!created) return null
  return { id, email: normalizedEmail, name, createdAt }
}

let dummyPasswordHashPromise = null

function getDummyPasswordHash() {
  if (!dummyPasswordHashPromise) {
    dummyPasswordHashPromise = hashPassword(randomBytes(32).toString('hex'))
  }
  return dummyPasswordHashPromise
}

export async function authenticate(db, { email, password }) {
  const normalizedEmail = String(email).trim().toLowerCase()
  const row = db
    .prepare('SELECT id, email, name, password_hash FROM users WHERE email = ? COLLATE NOCASE')
    .get(normalizedEmail)
  if (!row) {
    await verifyPassword(await getDummyPasswordHash(), password)
    return null
  }
  const valid = await verifyPassword(row.password_hash, password)
  if (!valid) return null
  return { id: row.id, email: row.email, name: row.name }
}

export function createSession(db, userId, { ttlDays = 30, now = new Date() } = {}) {
  const id = randomUUID()
  const token = randomBytes(32).toString('base64url')
  const createdAt = now.toISOString()
  const expiresAt = new Date(now.getTime() + ttlDays * 86400000).toISOString()
  db.prepare(
    `INSERT INTO sessions (id, user_id, token_hash, created_at, expires_at, last_seen_at, revoked_at)
     VALUES (?, ?, ?, ?, ?, ?, NULL)`,
  ).run(id, userId, sha256Hex(token), createdAt, expiresAt, createdAt)
  return { token, expiresAt }
}

// BE-06 (MEL-21): `last_seen_at` é atualizado no uso da sessão, mas com
// histerese (TOUCH_INTERVAL) para não virar uma escrita por requisição em
// rota quente. Só toca quando o valor está velho o bastante — a sessão
// recém-criada já nasce com last_seen_at = created_at.
export const LAST_SEEN_TOUCH_INTERVAL_MS = 5 * 60 * 1000

export function getSessionUser(db, token, { now = new Date() } = {}) {
  if (typeof token !== 'string' || token === '') return null
  const nowIso = (now instanceof Date ? now : new Date(now)).toISOString()
  const row = db
    .prepare(
      `SELECT s.id AS sessionId, s.last_seen_at AS lastSeenAt,
              u.id, u.email, u.name
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.revoked_at IS NULL AND s.expires_at > ?`,
    )
    .get(sha256Hex(token), nowIso)
  if (!row) return null

  const lastSeenMs = Date.parse(row.lastSeenAt)
  const nowMs = Date.parse(nowIso)
  if (!Number.isFinite(lastSeenMs) || !Number.isFinite(nowMs) || nowMs - lastSeenMs >= LAST_SEEN_TOUCH_INTERVAL_MS) {
    db.prepare('UPDATE sessions SET last_seen_at = ? WHERE id = ?').run(nowIso, row.sessionId)
  }
  return { id: row.id, email: row.email, name: row.name }
}

// S-01/BF: troca de senha autenticada do próprio usuário (senha atual +
// nova). Substitui o reset delegado ao GM, que permitia tomada de conta
// global entre campanhas. Revoga TODAS as sessões antigas do usuário (inclui
// a sessão que pediu a troca) e abre uma sessão nova no cookie da resposta.
export async function changePassword(
  db,
  { userId, currentPassword, newPassword, sessionTtlDays = 30, now = new Date() },
) {
  const row = db
    .prepare('SELECT id, email, name, password_hash AS passwordHash FROM users WHERE id = ?')
    .get(userId)
  if (!row) return null
  const valid = await verifyPassword(row.passwordHash, currentPassword)
  if (!valid) return null
  const passwordHash = await hashPassword(newPassword)
  const nowDate = now instanceof Date ? now : new Date(now)
  const nowIso = nowDate.toISOString()
  let token = null
  const apply = db.transaction(() => {
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(passwordHash, userId)
    db.prepare(
      'UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL',
    ).run(nowIso, userId)
    token = createSession(db, userId, { ttlDays: sessionTtlDays, now: nowDate })
  })
  apply.immediate()
  return {
    user: { id: row.id, email: row.email, name: row.name },
    session: token,
  }
}

export function revokeSession(db, token) {
  if (typeof token !== 'string' || token === '') return false
  const result = db
    .prepare('UPDATE sessions SET revoked_at = ? WHERE token_hash = ? AND revoked_at IS NULL')
    .run(new Date().toISOString(), sha256Hex(token))
  return result.changes > 0
}

export function requireAuth(db) {
  return async function requireAuthHandler(request, reply) {
    const token = request.cookies?.[SESSION_COOKIE]
    const user = token ? getSessionUser(db, token) : null
    if (!user) {
      return reply.code(401).send({ error: 'unauthorized' })
    }
    request.user = user
    // MEL-24/SEC B-04: cota por sessão/usuário (+ família sensível) nas
    // escritas HTTP. Roda depois da sessão válida (user.id real) e antes de
    // qualquer validação/gravação da rota. Leitura e rotas sem auth não
    // passam por aqui (o teto por IP é no onRequest do app).
    const limiter = request.server?.writeLimiter
    if (limiter) {
      const verdict = limiter.checkWrite({
        method: request.method,
        pathname: pathnameOf(request.url),
        ip: request.ip,
        userId: user.id,
      })
      if (!verdict.allowed) {
        reply.header('retry-after', String(verdict.retryAfterSec))
        return reply.code(429).send({ error: 'too_many_requests' })
      }
    }
  }
}

export function setSessionCookie(reply, config, token) {
  reply.setCookie(SESSION_COOKIE, token, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: config.secureCookies,
    maxAge: config.sessionTtlDays * 86400,
  })
}

export function clearSessionCookie(reply, config) {
  reply.clearCookie(SESSION_COOKIE, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: config.secureCookies,
  })
}
