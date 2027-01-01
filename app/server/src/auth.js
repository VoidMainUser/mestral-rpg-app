import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { hashPassword, verifyPassword } from './passwords.js'
import { pathnameOf } from './write-limit.js'
import { rotuloDeSessao, sanitizeUserAgent } from './session-label.js'

export const SESSION_COOKIE = 'mestral_sid'

export function sha256Hex(value) {
  return createHash('sha256').update(value).digest('hex')
}

// FIX-S/SA-06: alinhado ao `checkMutationOrigin` de app.js — em produção,
// `Origin` ausente é rejeitado também nas rotas que repetem a checagem
// (defesa em profundidade; o hook global já cobre toda escrita `/api/*`).
export function isOriginAllowed(request, config = null) {
  const origin = request.headers.origin
  if (origin === undefined || origin === '') {
    return config?.nodeEnv === 'production' ? false : true
  }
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

export async function createUser(db, { email, name, password, emailVerifiedAt }) {
  const normalizedEmail = String(email).trim().toLowerCase()
  const id = randomUUID()
  const createdAt = new Date().toISOString()
  const passwordHash = password === null || password === undefined ? null : await hashPassword(password)
  // Auth v2 (ADR-0018): por padrão a conta nasce verificada (setup, aceite de
  // convite, testes); o cadastro aberto passa `emailVerifiedAt: null`.
  const verifiedAt = emailVerifiedAt === undefined ? createdAt : emailVerifiedAt
  try {
    db.prepare(
      `INSERT INTO users (id, email, name, password_hash, email_verified_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(id, normalizedEmail, name, passwordHash, verifiedAt, createdAt)
  } catch (error) {
    if (typeof error.code === 'string' && error.code.startsWith('SQLITE_CONSTRAINT')) {
      throw Object.assign(new Error('email_taken'), { code: 'EMAIL_TAKEN' })
    }
    throw error
  }
  return { id, email: normalizedEmail, name, createdAt, emailVerifiedAt: verifiedAt }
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
        `INSERT INTO users (id, email, name, password_hash, email_verified_at, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
      ).run(id, normalizedEmail, name, passwordHash, createdAt, createdAt)
      created = true
    } catch (error) {
      if (typeof error.code === 'string' && error.code.startsWith('SQLITE_CONSTRAINT')) return
      throw error
    }
  }).immediate()
  if (!created) return null
  return { id, email: normalizedEmail, name, createdAt, emailVerifiedAt: createdAt }
}

let dummyPasswordHashPromise = null

function getDummyPasswordHash() {
  if (!dummyPasswordHashPromise) {
    dummyPasswordHashPromise = hashPassword(randomBytes(32).toString('hex'))
  }
  return dummyPasswordHashPromise
}

// Trabalho computacional equivalente ao login (Argon2id) para rotas que não
// podem revelar existência de conta (login inexistente/só-Google, forgot).
export async function equalizeAuthTiming(password = 'dummy-password') {
  await verifyPassword(await getDummyPasswordHash(), password)
}

export function normalizeEmail(email) {
  return String(email).trim().toLowerCase()
}

// Auth v2 (ADR-0018 §3): devolve o desfecho em vez de null/objeto:
// - `{ outcome: 'invalid' }` para inexistente, só-Google (hash nulo) e senha
//   errada (mesmo trabalho e mesma resposta 401);
// - `{ outcome: 'unverified', user }` só DEPOIS da senha conferir;
// - `{ outcome: 'ok', user }`.
export async function authenticate(db, { email, password }) {
  const normalizedEmail = normalizeEmail(email)
  const row = db
    .prepare(
      `SELECT id, email, name, password_hash AS passwordHash, email_verified_at AS emailVerifiedAt
       FROM users WHERE email = ? COLLATE NOCASE`,
    )
    .get(normalizedEmail)
  if (!row || row.passwordHash == null) {
    await equalizeAuthTiming(password)
    return { outcome: 'invalid' }
  }
  const valid = await verifyPassword(row.passwordHash, password)
  if (!valid) return { outcome: 'invalid' }
  const user = { id: row.id, email: row.email, name: row.name }
  if (row.emailVerifiedAt == null) return { outcome: 'unverified', user }
  return { outcome: 'ok', user }
}

// DTO público da conta (ADR-0018/0022): { id, email, name, hasPassword, hasGoogle }
// — nunca role, password_hash ou email_verified_at.
export function publicUser(db, userId) {
  const row = db
    .prepare(
      `SELECT u.id, u.email, u.name,
              (u.password_hash IS NOT NULL) AS hasPassword,
              EXISTS(
                SELECT 1 FROM user_identities i
                 WHERE i.user_id = u.id AND i.provider = 'google'
              ) AS hasGoogle
       FROM users u WHERE u.id = ?`,
    )
    .get(userId)
  if (!row) return null
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    hasPassword: row.hasPassword === 1 || row.hasPassword === true,
    hasGoogle: row.hasGoogle === 1 || row.hasGoogle === true,
  }
}

export function revokeAllSessions(db, userId, nowIso = new Date().toISOString()) {
  db.prepare(
    'UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL',
  ).run(nowIso, userId)
}

// SES4 (DS-01): o UA da requisicao que criou a sessao e guardado truncado em
// ate 256 chars e sem caracteres de controle; ausente/invalido -> NULL (a
// linha continua valida e a API responde «Aparelho desconhecido»). O UA
// bruto nunca sai da API nem vai para log.
export function uaDaRequisicao(request) {
  return sanitizeUserAgent(request?.headers?.['user-agent'])
}

export function createSession(db, userId, { ttlDays = 30, now = new Date(), ua = null } = {}) {
  const id = randomUUID()
  const token = randomBytes(32).toString('base64url')
  const createdAt = now.toISOString()
  const expiresAt = new Date(now.getTime() + ttlDays * 86400000).toISOString()
  db.prepare(
    `INSERT INTO sessions (id, user_id, token_hash, created_at, expires_at, last_seen_at, revoked_at, user_agent)
     VALUES (?, ?, ?, ?, ?, ?, NULL, ?)`,
  ).run(id, userId, sha256Hex(token), createdAt, expiresAt, createdAt, sanitizeUserAgent(ua))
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
  // SES4: `sessionId` viaja em `request.user` para as rotas marcarem a sessao
  // atual (`atual:true`) e recusarem `DELETE` dela (409 current_session).
  // Nunca vai para `publicUser`/respostas.
  return { id: row.id, email: row.email, name: row.name, sessionId: row.sessionId }
}

// ------------------------------------------------- sessões ativas (SES4)

// Sessões ATIVAS do próprio usuário (revoked_at IS NULL AND expires_at > now),
// ordenadas com a atual primeiro e depois por último uso decrescente. O rótulo
// é derivado do UA gravado na linha (nunca sai o UA bruto). NÃO toca
// `last_seen_at` (REV26-03: leitura não escreve; histerese de 5 min segue em
// getSessionUser).
export function listUserSessions(db, userId, currentSessionId, { now = new Date() } = {}) {
  const nowIso = (now instanceof Date ? now : new Date(now)).toISOString()
  const rows = db
    .prepare(
      `SELECT id, created_at AS createdAt, last_seen_at AS lastSeenAt, user_agent AS userAgent
         FROM sessions
        WHERE user_id = ? AND revoked_at IS NULL AND expires_at > ?
        ORDER BY (id = ?) DESC, last_seen_at DESC, created_at DESC, id ASC`,
    )
    .all(userId, nowIso, currentSessionId ?? '')
  const sessions = rows.map((row) => ({
    id: row.id,
    atual: row.id === currentSessionId,
    ...rotuloDeSessao(row.userAgent),
    criadaEm: row.createdAt,
    ultimoUsoEm: row.lastSeenAt,
  }))
  return { sessions, total: sessions.length }
}

// Revoga UMA sessão do próprio usuário. Devolve:
//  - 'revoked'   → linha do usuário estava ativa e foi marcada agora (204);
//  - 'already'   → linha do usuário já estava revogada (204 idempotente);
//  - 'not_found' → id inexistente OU de outro usuário (mesmo 404, sem oráculo).
export function revokeUserSession(db, userId, sessionId, nowIso = new Date().toISOString()) {
  if (typeof sessionId !== 'string' || sessionId === '') return 'not_found'
  const result = db
    .prepare(
      `UPDATE sessions SET revoked_at = ?
        WHERE id = ? AND user_id = ? AND revoked_at IS NULL`,
    )
    .run(nowIso, sessionId, userId)
  if (result.changes > 0) return 'revoked'
  const row = db.prepare('SELECT user_id AS userId FROM sessions WHERE id = ?').get(sessionId)
  if (!row || row.userId !== userId) return 'not_found'
  return 'already'
}

// Revoga TODAS as sessões ativas do usuário EXCETO a atual (id != atual).
// NÃO usa `revokeAllSessions`, que derruba também a sessão que pediu.
// Devolve o número de linhas efetivamente revogadas.
export function revokeOtherUserSessions(
  db,
  userId,
  currentSessionId,
  nowIso = new Date().toISOString(),
) {
  const result = db
    .prepare(
      `UPDATE sessions SET revoked_at = ?
        WHERE user_id = ? AND revoked_at IS NULL AND expires_at > ? AND id != ?`,
    )
    .run(nowIso, userId, nowIso, currentSessionId ?? '')
  return result.changes
}

// S-01/BF: troca de senha autenticada do próprio usuário (senha atual +
// nova). Substitui o reset delegado ao GM, que permitia tomada de conta
// global entre campanhas. Revoga TODAS as sessões antigas do usuário (inclui
// a sessão que pediu a troca) e abre uma sessão nova no cookie da resposta.
export async function changePassword(
  db,
  { userId, currentPassword, newPassword, sessionTtlDays = 30, now = new Date(), ua = null },
) {
  const row = db
    .prepare('SELECT id, email, name, password_hash AS passwordHash FROM users WHERE id = ?')
    .get(userId)
  if (!row) return { error: 'unauthorized' }
  // Conta só-Google: não há senha atual para conferir (contrato-auth §3.6).
  if (row.passwordHash == null) return { error: 'password_not_set' }
  const valid = await verifyPassword(row.passwordHash, currentPassword)
  if (!valid) return { error: 'invalid_credentials' }
  const passwordHash = await hashPassword(newPassword)
  const nowDate = now instanceof Date ? now : new Date(now)
  const nowIso = nowDate.toISOString()
  let token = null
  const apply = db.transaction(() => {
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(passwordHash, userId)
    revokeAllSessions(db, userId, nowIso)
    token = createSession(db, userId, { ttlDays: sessionTtlDays, now: nowDate, ua })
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
