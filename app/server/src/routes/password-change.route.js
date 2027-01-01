import { z } from 'zod'
import { createFixedWindowLimiter } from '../ratelimit.js'
import {
  changePassword,
  isOriginAllowed,
  publicUser,
  requireAuth,
  setSessionCookie,
  uaDaRequisicao,
} from '../auth.js'
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '../passwords.js'

// S-01/BF (correção do reset delegado): o fluxo antigo em que o GM gerava um
// código para um jogador da própria mesa permitia que o próprio GM o
// consumisse e assumisse a conta global da vítima (papel é por campanha, a
// conta é global). A troca de senha passa a ser somente autenticada, do
// próprio usuário, exigindo a senha atual. Não existe mais geração por
// terceiro nem rota pública de reset.
const changePasswordSchema = z.strictObject({
  currentPassword: z.string().min(1).max(PASSWORD_MAX_LENGTH),
  newPassword: z.string().min(PASSWORD_MIN_LENGTH).max(PASSWORD_MAX_LENGTH),
})

const UNBOUNDED_IP = Number.MAX_SAFE_INTEGER

function parseBody(schema, body) {
  const result = schema.safeParse(body ?? {})
  return result.success ? result.data : null
}

export default async function passwordChangeRoutes(app, { ctx }) {
  const { db, config, logger = null } = ctx
  // FIX-S/SA-03: bucket próprio de 5/min por usuário para a tentativa da
  // senha atual (antes só a família sensível limitava o total a 120/min, o
  // que permitia testar ~7200 senhas/h com uma sessão roubada).
  const changeLimiter = createFixedWindowLimiter({
    windowMs: 60000,
    max: 5,
    ipWindowMs: 60000,
    ipMax: UNBOUNDED_IP,
  })

  app.post(
    '/api/auth/change-password',
    { preHandler: requireAuth(db), bodyLimit: 65536 },
    async (request, reply) => {
      if (!isOriginAllowed(request, config)) return reply.code(403).send({ error: 'forbidden' })
      const verdict = changeLimiter.consume(`${request.user.id}:change-password`)
      if (!verdict.allowed) {
        reply.header('retry-after', String(Math.max(1, Math.ceil(verdict.retryAfterMs / 1000))))
        return reply.code(429).send({ error: 'too_many_requests' })
      }
      const data = parseBody(changePasswordSchema, request.body)
      if (!data) return reply.code(400).send({ error: 'invalid_input' })
      const result = await changePassword(db, {
        userId: request.user.id,
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
        sessionTtlDays: config.sessionTtlDays,
        ua: uaDaRequisicao(request),
      })
      if (result.error === 'password_not_set') {
        return reply.code(409).send({ error: 'password_not_set' })
      }
      if (result.error) {
        safeAudit(logger, { outcome: 'invalid', user_id: request.user.id, request_id: request.id })
        return reply.code(401).send({ error: result.error })
      }
      setSessionCookie(reply, config, result.session.token)
      return reply
        .code(200)
        .send({ user: publicUser(db, request.user.id) ?? result.user })
    },
  )
}

function safeAudit(logger, fields) {
  try {
    logger?.info?.({ ...fields, event: 'auth.change_password' }, 'auth.change_password')
  } catch {
    // auditoria nunca derruba a requisição
  }
}
