// SES4 · Sessões ativas do próprio usuário — «Onde você está conectado».
//
// - GET    /api/auth/sessions                -> 200 { sessions: [{ id, atual,
//            aparelho, navegador, sistema, rotulo, criadaEm, ultimoUsoEm }], total }
// - DELETE /api/auth/sessions/:id            -> 204 (idempotente) | 400 | 404 | 409 current_session
// - POST   /api/auth/sessions/revoke-others  -> 200 { revogadas } | 400 (corpo estrito)
//
// Todas autenticadas (`requireAuth`), escopo ESTRITO do próprio usuário:
// id inexistente e id de outro usuário respondem o mesmo `404 not_found`
// (sem oráculo / IDOR); `revoke-others` filtra por `user_id` e nunca toca a
// sessão atual. CSRF (Origin) é o hook global de app.js; o limitador de
// escrita é o balde geral de `requireAuth` (300/min/usuário, sem família
// sensível — não é credencial). `GET` não passa por `checkWrite`.
// NÃO confundir com `routes/sessions.route.js` (sessões de campanha).
import { z } from 'zod'
import {
  listUserSessions,
  requireAuth,
  revokeOtherUserSessions,
  revokeUserSession,
} from '../auth.js'
import { parseBody } from '../validation.js'

const sessionIdSchema = z.uuid()

// Corpo do revoke-others: objeto VAZIO e estrito (campo extra → 400). Corpo
// ausente é tratado como {} (o cliente manda `{}`; o contrato proíbe chaves).
const revokeOthersSchema = z.strictObject({})

export default async function sessionsAuthRoutes(app, { ctx }) {
  const { db } = ctx

  app.get('/api/auth/sessions', { preHandler: requireAuth(db) }, async (request) => {
    return listUserSessions(db, request.user.id, request.user.sessionId)
  })

  // Estática registrada antes da paramétrica (mesmo motivo do push: deixa
  // claro que `revoke-others` nunca é lido como `:id`).
  app.post(
    '/api/auth/sessions/revoke-others',
    { preHandler: requireAuth(db) },
    async (request, reply) => {
      const data = parseBody(revokeOthersSchema, request.body ?? {})
      if (!data) return reply.code(400).send({ error: 'invalid_input' })
      const revogadas = revokeOtherUserSessions(db, request.user.id, request.user.sessionId)
      return { revogadas }
    },
  )

  app.delete(
    '/api/auth/sessions/:id',
    { preHandler: requireAuth(db) },
    async (request, reply) => {
      const parsed = sessionIdSchema.safeParse(request.params?.id)
      if (!parsed.success) return reply.code(400).send({ error: 'invalid_input' })
      const id = parsed.data
      // Defesa contra aba velha: a sessão atual só sai por `POST /api/auth/logout`.
      if (id === request.user.sessionId) {
        return reply.code(409).send({ error: 'current_session' })
      }
      const outcome = revokeUserSession(db, request.user.id, id)
      if (outcome === 'not_found') return reply.code(404).send({ error: 'not_found' })
      return reply.code(204).send()
    },
  )
}
