// Fase B / Auth v2 (ADR-0017/0018) · Tokens de uso único (verificação de
// e-mail e redefinição de senha) guardados APENAS como sha256 hex.
//
// - 32 bytes aleatórios em base64url (43 chars);
// - TTL: password_reset 30 min, email_verify 24 h;
// - no máximo um token aberto por (user_id, purpose): criar revoga os abertos;
// - consumo em UPDATE condicional (used_at IS NULL AND revoked_at IS NULL AND
//   expires_at > agora) — chamado dentro de transação IMMEDIATE pela rota.
import { createHash, randomBytes, randomUUID } from 'node:crypto'

export const RESET_TTL_MS = 30 * 60 * 1000
export const VERIFY_TTL_MS = 24 * 60 * 60 * 1000
export const AUTH_TOKEN_COOLDOWN_MS = 60 * 1000

export const TOKEN_PURPOSES = Object.freeze({
  PASSWORD_RESET: 'password_reset',
  EMAIL_VERIFY: 'email_verify',
})

export function hashToken(token) {
  return createHash('sha256').update(String(token)).digest('hex')
}

// FIX-W1/U7-A1: formato esperado do token de reset/verificação — 32 bytes em
// base64url (43 chars, sem `=`). Lixo é rejeitado antes de tocar o banco.
export const AUTH_TOKEN_FORMAT = /^[A-Za-z0-9_-]{43}$/

export function isWellFormedAuthToken(token) {
  return typeof token === 'string' && AUTH_TOKEN_FORMAT.test(token)
}

// FIX-W1/U7-A1: verificação SEM consumo (só SELECT, nunca marca used_at) usada
// pelo `GET /api/auth/reset-password/:token/verify`. Devolve:
//   'valido' | 'invalido' | 'usado' | 'expirado'
// Ordem: formato → existência (por sha256) → usado → revogado (→ 'invalido') →
// expirado. Nunca distingue conta: o motivo vem só do próprio token.
export function inspectAuthToken(db, { token, purpose, now = new Date() }) {
  if (!isWellFormedAuthToken(token)) return 'invalido'
  const row = db
    .prepare(
      `SELECT used_at AS usedAt, revoked_at AS revokedAt, expires_at AS expiresAt
         FROM auth_tokens WHERE token_hash = ? AND purpose = ?`,
    )
    .get(hashToken(token), purpose)
  if (!row) return 'invalido'
  if (row.usedAt != null) return 'usado'
  if (row.revokedAt != null) return 'invalido'
  const nowMs = (now instanceof Date ? now : new Date(now)).getTime()
  const expiresMs = Date.parse(row.expiresAt)
  if (!Number.isFinite(expiresMs) || expiresMs <= nowMs) return 'expirado'
  return 'valido'
}

export function revokeOpenTokens(db, userId, purpose, nowIso) {
  db.prepare(
    `UPDATE auth_tokens SET revoked_at = ?
     WHERE user_id = ? AND purpose = ? AND used_at IS NULL AND revoked_at IS NULL`,
  ).run(nowIso, userId, purpose)
}

export function revokeAllOpenTokens(db, userId, nowIso) {
  db.prepare(
    `UPDATE auth_tokens SET revoked_at = ?
     WHERE user_id = ? AND used_at IS NULL AND revoked_at IS NULL`,
  ).run(nowIso, userId)
}

// Cria um token aberto para (user, purpose). Revoga os abertos do mesmo
// purpose antes (chamar dentro da transação da rota).
export function mintAuthToken(db, { userId, purpose, ttlMs, now = new Date() }) {
  const nowDate = now instanceof Date ? now : new Date(now)
  const nowIso = nowDate.toISOString()
  const expiresAt = new Date(nowDate.getTime() + ttlMs).toISOString()
  revokeOpenTokens(db, userId, purpose, nowIso)
  const id = randomUUID()
  const token = randomBytes(32).toString('base64url')
  db.prepare(
    `INSERT INTO auth_tokens (id, user_id, purpose, token_hash, expires_at, used_at, revoked_at, created_at)
     VALUES (?, ?, ?, ?, ?, NULL, NULL, ?)`,
  ).run(id, userId, purpose, hashToken(token), expiresAt, nowIso)
  return { id, token, expiresAt }
}

// Consome (marca used_at) um token válido. Devolve { id, userId, purpose } ou
// null (inválido/expirado/usado/revogado — tratados igualmente pela rota).
export function consumeAuthToken(db, { token, purpose, now = new Date() }) {
  if (typeof token !== 'string' || token === '') return null
  const nowIso = (now instanceof Date ? now : new Date(now)).toISOString()
  const row = db
    .prepare(
      `SELECT id, user_id AS userId FROM auth_tokens
       WHERE token_hash = ? AND purpose = ?`,
    )
    .get(hashToken(token), purpose)
  if (!row) return null
  const result = db
    .prepare(
      `UPDATE auth_tokens SET used_at = ?
       WHERE id = ? AND used_at IS NULL AND revoked_at IS NULL AND expires_at > ?`,
    )
    .run(nowIso, row.id, nowIso)
  if (result.changes === 0) return null
  return { id: row.id, userId: row.userId, purpose }
}

// Cooldown de 60 s por e-mail derivado de auth_tokens.created_at (contrato §1.2):
// devolve segundos restantes (0 = liberado).
export function emailCooldownSeconds(db, userId, { now = new Date(), cooldownMs = AUTH_TOKEN_COOLDOWN_MS } = {}) {
  if (!userId) return 0
  const nowMs = (now instanceof Date ? now : new Date(now)).getTime()
  const cutoffIso = new Date(nowMs - cooldownMs).toISOString()
  const row = db
    .prepare(
      `SELECT MAX(created_at) AS lastCreatedAt FROM auth_tokens
       WHERE user_id = ? AND created_at > ?`,
    )
    .get(userId, cutoffIso)
  if (!row?.lastCreatedAt) return 0
  const remainingMs = Date.parse(row.lastCreatedAt) + cooldownMs - nowMs
  if (!Number.isFinite(remainingMs) || remainingMs <= 0) return 0
  return Math.max(1, Math.ceil(remainingMs / 1000))
}

// Higiene (housekeeping.js): remove tokens expirados há mais de `retentionDays`
// e tokens usados/revogados antigos. Nunca toca token aberto dentro da validade.
export function purgeAuthTokens(db, { now = new Date(), retentionDays = 7 } = {}) {
  const days = Number.isFinite(Number(retentionDays)) && Number(retentionDays) >= 0 ? Number(retentionDays) : 7
  const cutoff = new Date(
    (now instanceof Date ? now : new Date(now)).getTime() - days * 86400000,
  ).toISOString()
  return db
    .prepare(
      `DELETE FROM auth_tokens
        WHERE (expires_at <= ?)
           OR (used_at IS NOT NULL AND used_at <= ?)
           OR (revoked_at IS NOT NULL AND revoked_at <= ?)`,
    )
    .run(cutoff, cutoff, cutoff).changes
}
