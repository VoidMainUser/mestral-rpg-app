import { z } from 'zod'
import { isOriginAllowed, publicUser, requireAuth, setSessionCookie, changePassword } from '../auth.js'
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

function parseBody(schema, body) {
  const result = schema.safeParse(body ?? {})
  return result.success ? result.data : null
}

export default async function passwordChangeRoutes(app, { ctx }) {
  const { db, config } = ctx

  app.post(
    '/api/auth/change-password',
    { preHandler: requireAuth(db), bodyLimit: 65536 },
    async (request, reply) => {
      if (!isOriginAllowed(request)) return reply.code(403).send({ error: 'forbidden' })
      const data = parseBody(changePasswordSchema, request.body)
      if (!data) return reply.code(400).send({ error: 'invalid_input' })
      const result = await changePassword(db, {
        userId: request.user.id,
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
        sessionTtlDays: config.sessionTtlDays,
      })
      if (result.error === 'password_not_set') {
        return reply.code(409).send({ error: 'password_not_set' })
      }
      if (result.error) return reply.code(401).send({ error: result.error })
      setSessionCookie(reply, config, result.session.token)
      return reply
        .code(200)
        .send({ user: publicUser(db, request.user.id) ?? result.user })
    },
  )
}
