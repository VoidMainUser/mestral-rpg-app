import { z } from 'zod'
import { createFixedWindowLimiter } from '../ratelimit.js'
import {
  isOriginAllowed,
  requireAuth,
  setSessionCookie,
} from '../auth.js'
import { authorizeCampaignMember, requireGm } from '../access.js'
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '../passwords.js'
import {
  PASSWORD_RESET_MAX_MINUTES,
  PASSWORD_RESET_MIN_MINUTES,
  PASSWORD_RESET_TTL_MINUTES,
  RESET_INVALID,
  createPasswordReset,
  resetPassword,
} from '../password-reset.js'

const MINUTE_MS = 60000

const createResetSchema = z.object({
  expiresInMinutes: z
    .number()
    .int()
    .min(PASSWORD_RESET_MIN_MINUTES)
    .max(PASSWORD_RESET_MAX_MINUTES)
    .optional(),
})

const consumeResetSchema = z.object({
  token: z.string().min(1).max(200),
  password: z.string().min(PASSWORD_MIN_LENGTH).max(PASSWORD_MAX_LENGTH),
})

function parseBody(schema, body) {
  const result = schema.safeParse(body ?? {})
  return result.success ? result.data : null
}

export default async function passwordResetRoutes(app, { ctx }) {
  const { db, config } = ctx
  // Limite próprio do endpoint público de troca de senha (sem sessão): 10
  // tentativas/min por IP, mesmo contrato do login (429 + Retry-After). A
  // camada por IP do MEL-24 (`write-limit.js` no onRequest) continua valendo
  // porque `/api/auth/password-reset` não está em AUTH_EXEMPT.
  const resetLimiter = createFixedWindowLimiter({ windowMs: MINUTE_MS, max: 10 })

  // ARQ-09: o GM de uma mesa gera um código de uso único para um jogador
  // membro da própria campanha definir uma nova senha (não há e-mail no app).
  app.post(
    '/api/campaigns/:campaignId/members/:userId/password-reset',
    { preHandler: [requireAuth(db), requireGm(db)], bodyLimit: 65536 },
    async (request, reply) => {
      const { campaignId, userId } = request.params
      const data = parseBody(createResetSchema, request.body)
      if (!data) return reply.code(400).send({ error: 'invalid_input' })
      const target = authorizeCampaignMember(db, campaignId, userId, { missing: 'not_found' })
      if (!target.allowed) return reply.code(404).send({ error: 'not_found' })
      // Só jogador: um GM não redefine a senha de outro GM (nem a própria
      // por aqui — sessão atual do GM troca senha por fluxo autenticado).
      if (target.membership.role !== 'player') return reply.code(400).send({ error: 'invalid_input' })
      const ttlMinutes = data.expiresInMinutes ?? PASSWORD_RESET_TTL_MINUTES
      const reset = createPasswordReset(db, {
        campaignId,
        userId,
        createdBy: request.user.id,
        ttlMs: ttlMinutes * MINUTE_MS,
      })
      return reply.code(201).send({
        passwordReset: {
          token: reset.token,
          expiresAt: reset.expiresAt,
          createdAt: reset.createdAt,
        },
      })
    },
  )

  app.post('/api/auth/password-reset', async (request, reply) => {
    if (!isOriginAllowed(request)) return reply.code(403).send({ error: 'forbidden' })
    const data = parseBody(consumeResetSchema, request.body)
    if (!data) return reply.code(400).send({ error: 'invalid_input' })
    const verdict = resetLimiter.consume(`${request.ip}:password-reset`)
    if (!verdict.allowed) {
      reply.header('retry-after', String(Math.max(1, Math.ceil(verdict.retryAfterMs / 1000))))
      return reply.code(429).send({ error: 'too_many_requests' })
    }
    let result
    try {
      result = await resetPassword(db, {
        token: data.token,
        password: data.password,
        sessionTtlDays: config.sessionTtlDays,
      })
    } catch (error) {
      if (error?.code === RESET_INVALID) {
        return reply.code(404).send({ error: 'reset_invalid' })
      }
      throw error
    }
    setSessionCookie(reply, config, result.session.token)
    return reply.code(200).send({ user: result.user })
  })
}
