// ARQ-09 (MEL-25) · Recuperação de senha sem e-mail.
//
// O app não envia e-mail: o GM de uma mesa gera um código de uso único
// (256 bits, só o SHA-256 fica no banco) para um jogador da própria
// campanha definir uma nova senha. Regras de negócio isoladas da rota:
// - geração revoga códigos pendentes anteriores do mesmo usuário (só o
//   mais recente vale) e expira em `PASSWORD_RESET_TTL_MINUTES` (padrão 30,
//   ajustável por 5–1440 na geração);
// - consumo é atômico (`immediate`): revalida dentro da transação, grava o
//   novo hash argon2id, marca `used_at`, revoga outros códigos pendentes,
//   revoga TODAS as sessões antigas do usuário e abre uma sessão nova;
// - token desconhecido, expirado, revogado ou já usado produz o MESMO erro
//   `RESET_INVALID` (a rota responde 404 `reset_invalid` sem distinguir).
import { randomBytes, randomUUID } from 'node:crypto'
import { createSession, sha256Hex } from './auth.js'
import { hashPassword } from './passwords.js'

export const PASSWORD_RESET_TTL_MINUTES = 30
export const PASSWORD_RESET_MIN_MINUTES = 5
export const PASSWORD_RESET_MAX_MINUTES = 1440

export const RESET_INVALID = 'RESET_INVALID'

const MINUTE_MS = 60000

export function resetInvalidError() {
  return Object.assign(new Error('reset_invalid'), { code: RESET_INVALID })
}

export function createPasswordReset(
  db,
  { campaignId, userId, createdBy, ttlMs = PASSWORD_RESET_TTL_MINUTES * MINUTE_MS, now = new Date() },
) {
  const nowDate = now instanceof Date ? now : new Date(now)
  const createdAt = nowDate.toISOString()
  const expiresAt = new Date(nowDate.getTime() + ttlMs).toISOString()
  const id = randomUUID()
  const token = randomBytes(32).toString('base64url')
  const tokenHash = sha256Hex(token)
  const create = db.transaction(() => {
    db.prepare(
      `UPDATE password_resets SET revoked_at = ?
       WHERE user_id = ? AND used_at IS NULL AND revoked_at IS NULL`,
    ).run(createdAt, userId)
    db.prepare(
      `INSERT INTO password_resets
         (id, user_id, campaign_id, created_by, token_hash, expires_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ).run(id, userId, campaignId, createdBy, tokenHash, expiresAt, createdAt)
  })
  create.immediate()
  return { id, token, expiresAt, createdAt }
}

export function findValidPasswordReset(db, token, now = new Date()) {
  if (typeof token !== 'string' || token === '') return null
  const nowDate = now instanceof Date ? now : new Date(now)
  const row = db
    .prepare(
      `SELECT pr.id, pr.user_id AS userId, pr.campaign_id AS campaignId,
              pr.expires_at AS expiresAt, pr.created_at AS createdAt,
              u.email, u.name, c.name AS campaignName
       FROM password_resets pr
       JOIN users u ON u.id = pr.user_id
       JOIN campaigns c ON c.id = pr.campaign_id
       WHERE pr.token_hash = ?
         AND pr.used_at IS NULL
         AND pr.revoked_at IS NULL
         AND pr.expires_at > ?`,
    )
    .get(sha256Hex(token), nowDate.toISOString())
  return row ?? null
}

// Consome o código e troca a senha. Retorna `{ user, session: { token, expiresAt } }`.
// Lança erro com `code: 'RESET_INVALID'` para qualquer código inválido.
export async function resetPassword(
  db,
  { token, password, now = new Date(), sessionTtlDays = 30 },
) {
  const nowDate = now instanceof Date ? now : new Date(now)
  const nowIso = nowDate.toISOString()
  const row = findValidPasswordReset(db, token, nowDate)
  if (!row) throw resetInvalidError()
  // Hash fora da transação (argon2 é assíncrono e caro; não segura o lock).
  const passwordHash = await hashPassword(password)
  let token2 = null
  const apply = db.transaction(() => {
    const stillValid = db
      .prepare(
        `SELECT id FROM password_resets
         WHERE id = ? AND used_at IS NULL AND revoked_at IS NULL AND expires_at > ?`,
      )
      .get(row.id, nowIso)
    if (!stillValid) throw resetInvalidError()
    db.prepare('UPDATE password_resets SET used_at = ? WHERE id = ?').run(nowIso, row.id)
    db.prepare(
      `UPDATE password_resets SET revoked_at = ?
       WHERE user_id = ? AND id <> ? AND used_at IS NULL AND revoked_at IS NULL`,
    ).run(nowIso, row.userId, row.id)
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(passwordHash, row.userId)
    // Troca de senha invalida sessões antigas (o dono legítimo não fica
    // preso a um cookie eventualmente roubado antes da recuperação).
    db.prepare(
      'UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL',
    ).run(nowIso, row.userId)
    token2 = createSession(db, row.userId, { ttlDays: sessionTtlDays, now: nowDate })
  })
  apply.immediate()
  return {
    user: { id: row.userId, email: row.email, name: row.name },
    session: token2,
  }
}
