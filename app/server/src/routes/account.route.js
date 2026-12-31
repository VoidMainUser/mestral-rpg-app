// Fase B / Auth v2 (ADR-0019) · "Minha conta": impacto da exclusão e a
// própria exclusão (contrato-auth.md §3.14–§3.15). A lógica transacional vive
// em account-delete.js; aqui ficam HTTP/credencial/rate limit/e-mail.
import { z } from 'zod'
import { createFixedWindowLimiter } from '../ratelimit.js'
import { verifyPassword } from '../passwords.js'
import {
  clearSessionCookie,
  isOriginAllowed,
  normalizeEmail,
  requireAuth,
} from '../auth.js'
import { buildAccountImpact, deleteAccount } from '../account-delete.js'
import { renderAccountDeleted } from '../mail-templates.js'
import { deleteUploadFile } from '../uploads.js'
import { parseBody } from '../validation.js'
import { verifyReauth } from '../reauth.js'

const UNBOUNDED_IP = Number.MAX_SAFE_INTEGER

const deleteSchema = z.strictObject({
  confirm: z.literal('EXCLUIR'),
  password: z.string().min(1).max(200).optional(),
  email: z.string().trim().max(254).pipe(z.email()).optional(),
  // FIX-S/SA2-01: reautenticação da conta só-Google (ID token Google fresco
  // ou token de confirmação por e-mail) — ver `src/reauth.js`.
  credential: z.string().min(100).max(8192).optional(),
  token: z.string().min(20).max(200).optional(),
  transfers: z
    .record(z.uuid(), z.uuid())
    .refine((value) => Object.keys(value).length <= 50, { message: 'too_many_transfers' })
    .optional(),
})

function safeAudit(logger, fields, event) {
  try {
    logger?.info?.({ ...fields, event }, event)
  } catch {
    // auditoria nunca derruba a requisição
  }
}

export default async function accountRoutes(app, { ctx }) {
  const { db, config, logger = null, mailer, googleVerifier } = ctx
  const googleReplayGuard = ctx.googleReplayGuard ?? null
  const impactLimiter = createFixedWindowLimiter({
    windowMs: 60000,
    max: 60,
    ipWindowMs: 60000,
    ipMax: UNBOUNDED_IP,
  })
  const deleteLimiter = createFixedWindowLimiter({
    windowMs: 60000,
    max: 5,
    ipWindowMs: 60000,
    ipMax: UNBOUNDED_IP,
  })

  // REV10-05: chave só pelo usuário (contrato-auth §1.1 — 60/min e 5/min
  // **por usuário**); o teto por IP global segue no onRequest do app.
  function limitByUser(limiter, request, reply, suffix) {
    const verdict = limiter.consume(`${request.user.id}:${suffix}`)
    if (verdict.allowed) return null
    reply.header('retry-after', String(Math.max(1, Math.ceil(verdict.retryAfterMs / 1000))))
    return reply.code(429).send({ error: 'too_many_requests' })
  }

  app.get('/api/auth/account/impact', { preHandler: requireAuth(db) }, async (request, reply) => {
    const limited = limitByUser(impactLimiter, request, reply, 'impact')
    if (limited) return limited
    const impact = buildAccountImpact(db, request.user.id)
    if (!impact) return reply.code(401).send({ error: 'unauthorized' })
    return impact
  })

  app.post('/api/auth/account/delete', { preHandler: requireAuth(db) }, async (request, reply) => {
    if (!isOriginAllowed(request, config)) return reply.code(403).send({ error: 'forbidden' })
    const limited = limitByUser(deleteLimiter, request, reply, 'delete')
    if (limited) return limited
    const data = parseBody(deleteSchema, request.body)
    if (!data) return reply.code(400).send({ error: 'invalid_input' })

    const row = db
      .prepare(
        'SELECT id, email, name, password_hash AS passwordHash, email_verified_at AS emailVerifiedAt FROM users WHERE id = ?',
      )
      .get(request.user.id)
    if (!row) return reply.code(401).send({ error: 'unauthorized' })

    // Confirmação forte (fora da transação): senha atual p/ conta com senha;
    // conta só-Google exige REAUTENTICAÇÃO (FIX-S/SA2-01: ID token Google
    // fresco ou confirmação por e-mail — digitar o e-mail visível na tela
    // não prova posse da conta).
    if (row.passwordHash != null) {
      if (typeof data.password !== 'string' || data.password === '') {
        return reply.code(401).send({ error: 'invalid_credentials' })
      }
      const valid = await verifyPassword(row.passwordHash, data.password)
      if (!valid) return reply.code(401).send({ error: 'invalid_credentials' })
    } else {
      const reauth = await verifyReauth({
        db,
        config,
        googleVerifier,
        googleReplayGuard,
        userId: request.user.id,
        credential: data.credential,
        token: data.token,
      })
      if (!reauth.ok) return reply.code(reauth.status).send({ error: reauth.error })
      if (
        data.email !== undefined &&
        normalizeEmail(data.email) !== String(row.email).toLowerCase()
      ) {
        return reply.code(401).send({ error: 'email_mismatch' })
      }
    }

    let result
    try {
      result = deleteAccount(db, {
        userId: request.user.id,
        transfers: data.transfers ?? {},
      })
    } catch (error) {
      if (error?.code === 'TRANSFER_REQUIRED') {
        return reply.code(409).send({ error: 'transfer_required' })
      }
      if (error?.code === 'TRANSFER_INVALID') {
        return reply.code(409).send({ error: 'transfer_invalid' })
      }
      if (error?.code === 'MEMBERSHIP_CHANGED') {
        return reply.code(409).send({ error: 'membership_changed' })
      }
      if (error?.code === 'ACCOUNT_NOT_FOUND') {
        return reply.code(401).send({ error: 'unauthorized' })
      }
      throw error
    }

    for (const storagePath of result.uploadPaths) {
      deleteUploadFile(config, storagePath)
    }

    let emailSent = false
    if (mailer?.enabled) {
      try {
        const rendered = renderAccountDeleted({
          base: config.mailLinkBase,
          name: result.user.name,
          email: result.user.email,
          deletedAt: result.deletedAt,
        })
        const sent = await mailer.send({
          to: result.user.email,
          template: 'account_deleted',
          ...rendered,
        })
        emailSent = sent?.ok === true
      } catch {
        emailSent = false
      }
    }

    safeAudit(
      logger,
      { outcome: emailSent ? 'deleted' : 'deleted_mail_failed', user_id: row.id, request_id: request.id },
      'auth.account_delete',
    )
    clearSessionCookie(reply, config)
    return reply.code(200).send({ deletedAt: result.deletedAt, emailSent })
  })
}
