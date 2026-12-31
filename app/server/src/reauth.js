// FIX-S (U8) · Reautenticação para ações sensíveis da conta (SM-01/SA2-01).
//
// `POST /api/auth/set-password` e a exclusão de conta só-Google deixam de
// aceitar apenas o cookie de sessão: exigem prova recente de posse da conta
// num dos dois formatos:
// - `credential`: ID token fresco do Google (GIS), validado pelo mesmo
//   verificador da rota `/api/auth/google`, com `email_verified === true`,
//   `provider_sub` vinculado a ESTE usuário e consumo único na guarda de
//   replay (a mesma credencial não serve duas vezes);
// - `token`: token de confirmação por e-mail (purpose `password_reset`,
//   30 min, single-use) emitido por `forgot-password` para a caixa da
//   própria conta.
//
// Sem nenhum dos dois → `401 { error: 'reauth_required' }` (a UI deve pedir
// reautenticação: prompt Google ou o link de confirmação por e-mail).
import { hashToken } from './auth-tokens.js'

// Confere a prova sem consumir o token de e-mail (a rota consome dentro da
// própria transação, junto com a mudança que ele autoriza).
export async function verifyReauth({
  db,
  config,
  googleVerifier,
  googleReplayGuard = null,
  userId,
  credential,
  token,
  now = new Date(),
}) {
  if (typeof credential === 'string' && credential !== '') {
    if (!config?.googleEnabled || !googleVerifier) {
      return { ok: false, status: 503, error: 'google_unavailable' }
    }
    let verified
    try {
      verified = await googleVerifier.verify(credential)
    } catch {
      return { ok: false, status: 401, error: 'google_token_invalid' }
    }
    if (!verified?.ok) {
      if (verified?.error === 'google_unavailable') {
        return { ok: false, status: 503, error: 'google_unavailable' }
      }
      return { ok: false, status: 401, error: 'google_token_invalid' }
    }
    const payload = verified.payload
    if (payload?.email_verified !== true) {
      return { ok: false, status: 401, error: 'google_token_invalid' }
    }
    const identity = db
      .prepare(
        `SELECT 1 AS ok FROM user_identities
          WHERE user_id = ? AND provider = 'google' AND provider_sub = ?`,
      )
      .get(userId, String(payload.sub ?? ''))
    if (!identity) return { ok: false, status: 401, error: 'google_token_invalid' }
    if (googleReplayGuard && !googleReplayGuard.consume({ payload, credential })) {
      return { ok: false, status: 401, error: 'google_token_invalid' }
    }
    return { ok: true, method: 'google' }
  }

  if (typeof token === 'string' && token !== '') {
    const nowIso = (now instanceof Date ? now : new Date(now)).toISOString()
    const row = db
      .prepare(
        `SELECT id, user_id AS userId, expires_at AS expiresAt,
                used_at AS usedAt, revoked_at AS revokedAt
           FROM auth_tokens
          WHERE token_hash = ? AND purpose = 'password_reset'`,
      )
      .get(hashToken(token))
    if (
      !row ||
      row.userId !== userId ||
      row.usedAt != null ||
      row.revokedAt != null ||
      row.expiresAt <= nowIso
    ) {
      return { ok: false, status: 401, error: 'reauth_required' }
    }
    return { ok: true, method: 'email', tokenId: row.id }
  }

  return { ok: false, status: 401, error: 'reauth_required' }
}

// Consome o token de confirmação por e-mail (chamar dentro da transação).
export function consumeReauthToken(db, tokenId, nowIso) {
  const result = db
    .prepare(
      `UPDATE auth_tokens SET used_at = ?
        WHERE id = ? AND used_at IS NULL AND revoked_at IS NULL AND expires_at > ?`,
    )
    .run(nowIso, tokenId, nowIso)
  return result.changes > 0
}
