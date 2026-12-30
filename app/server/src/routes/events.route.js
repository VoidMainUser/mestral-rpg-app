import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { requireAuth } from '../auth.js'
import { getMembership, requireMember } from '../access.js'
import { appendEvent, getEventById, listEvents } from '../events.js'
import { requestIdSchema, resolveRequestId } from '../request-id.js'

const messageSchema = z.strictObject({
  body: z.string().trim().min(1).max(2000),
  // MEL-19/FE-11: retry idempotente da MESMA tentativa de envio.
  requestId: requestIdSchema.optional(),
})

// AR-8/B2 (parecer UX #7): sussurro de texto — UM destinatário nomeado
// (nunca "GM Only" ambíguo). Permissão mínima aprovada: GM → jogador e
// resposta do jogador → GM (um GM da mesa). Jogador↔jogador e GM↔GM não
// são sussurro: segredo entre jogadores segue fora do escopo.
const whisperSchema = z.strictObject({
  body: z.string().trim().min(1).max(2000),
  recipientUserId: z.uuid(),
  requestId: requestIdSchema.optional(),
})

function parseBody(schema, body) {
  const result = schema.safeParse(body ?? {})
  return result.success ? result.data : null
}

function parseIntegerQuery(value) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return null
  const parsed = Number(value)
  return Number.isSafeInteger(parsed) ? parsed : null
}

export default async function eventRoutes(app, { ctx }) {
  const { db } = ctx

  app.get(
    '/api/campaigns/:campaignId/events',
    { preHandler: [requireAuth(db), requireMember(db)] },
    async (request, reply) => {
      const { campaignId } = request.params
      const membership = request.membership

      const query = request.query ?? {}
      let after = 0
      if (query.after !== undefined) {
        const parsed = parseIntegerQuery(query.after)
        if (parsed === null) return reply.code(400).send({ error: 'invalid_input' })
        after = parsed
      }
      let limit = 100
      if (query.limit !== undefined) {
        const parsed = parseIntegerQuery(query.limit)
        if (parsed === null || parsed < 1 || parsed > 200) {
          return reply.code(400).send({ error: 'invalid_input' })
        }
        limit = parsed
      }
      // BE-03/ARQ-01: `tail=1` pede os N mais recentes (sem `after`, que é
      // cursor do modo histórico). `tail=0` equivale a omitir; qualquer
      // outro valor ou `tail` combinado com `after` é 400 (contrato claro).
      let tail = false
      if (query.tail !== undefined && query.tail !== '0') {
        if (query.tail !== '1') return reply.code(400).send({ error: 'invalid_input' })
        if (query.after !== undefined) return reply.code(400).send({ error: 'invalid_input' })
        tail = true
      }

      return listEvents(db, {
        campaignId,
        after,
        limit,
        tail,
        role: membership.role,
        userId: request.user.id,
      })
    },
  )

  app.post(
    '/api/campaigns/:campaignId/messages',
    { preHandler: [requireAuth(db), requireMember(db)] },
    async (request, reply) => {
      const { campaignId } = request.params
      const data = parseBody(messageSchema, request.body)
      if (!data) return reply.code(400).send({ error: 'invalid_input' })

      // MEL-19/FE-11 + MEL-21 (BE-14): retry da mesma tentativa devolve a
      // mensagem existente sem duplicar evento. A fonte única é `events`
      // (o corpo vive no payload); desde a MEL-21 não se grava a cópia
      // morta em `messages` — o dedupe usa a coluna indexada
      // `events.request_id` (migração 011, backfilled das linhas legadas).
      const requestId = resolveRequestId(request)
      if (requestId) {
        const existing = db
          .prepare(
            `SELECT id, payload_json AS payloadJson, created_at AS createdAt
             FROM events
             WHERE campaign_id = ? AND actor_user_id = ? AND type = 'message'
               AND request_id = ?
             ORDER BY id ASC
             LIMIT 1`,
          )
          .get(campaignId, request.user.id, requestId)
        if (existing) {
          let payload = {}
          try {
            payload = JSON.parse(existing.payloadJson)
          } catch {
            // payload ilegível: DTO cai no corpo enviado
          }
          return reply.code(200).send({
            message: {
              id: payload.messageId ?? null,
              campaignId,
              userId: request.user.id,
              body: payload.body ?? data.body,
              createdAt: existing.createdAt,
            },
            event: getEventById(db, existing.id),
          })
        }
      }

      const messageId = randomUUID()
      const now = new Date()
      const createdAt = now.toISOString()
      const create = db.transaction(() => {
        const event = appendEvent(db, {
          campaignId,
          type: 'message',
          visibility: 'public',
          actorUserId: request.user.id,
          payload: {
            messageId,
            body: data.body,
            ...(requestId ? { requestId } : {}),
          },
          requestId,
          now,
        })
        return event
      })
      const event = create()
      app.hub.publish(event)
      return reply.code(201).send({
        message: {
          id: messageId,
          campaignId,
          userId: request.user.id,
          body: data.body,
          createdAt,
        },
        event,
      })
    },
  )

  app.post(
    '/api/campaigns/:campaignId/whispers',
    { preHandler: [requireAuth(db), requireMember(db)] },
    async (request, reply) => {
      const { campaignId } = request.params
      const sender = request.membership
      const data = parseBody(whisperSchema, request.body)
      if (!data) return reply.code(400).send({ error: 'invalid_input' })
      if (data.recipientUserId === request.user.id) {
        return reply.code(400).send({ error: 'invalid_input' })
      }
      const recipient = getMembership(db, campaignId, data.recipientUserId)
      if (!recipient) {
        return reply.code(400).send({ error: 'invalid_input' })
      }
      // Permissão mínima (UX #7): só o par GM↔jogador. Jogador↔jogador e
      // GM↔GM são recusados sem gravar nada.
      const allowed =
        (sender.role === 'gm' && recipient.role === 'player') ||
        (sender.role === 'player' && recipient.role === 'gm')
      if (!allowed) {
        return reply.code(403).send({ error: 'forbidden' })
      }

      // MEL-19/FE-11: o sussurro não tem tabela própria (REV B11) — o id
      // da tentativa vive no payload do evento `whisper` e, desde a MEL-21,
      // na coluna indexada `events.request_id` (migração 011) usada aqui.
      const requestId = resolveRequestId(request)
      if (requestId) {
        const existing = db
          .prepare(
            `SELECT id, payload_json AS payloadJson, created_at AS createdAt
             FROM events
             WHERE campaign_id = ? AND actor_user_id = ? AND type = 'whisper'
               AND request_id = ?
             ORDER BY id ASC
             LIMIT 1`,
          )
          .get(campaignId, request.user.id, requestId)
        if (existing) {
          const event = getEventById(db, existing.id)
          const payload = event?.payload ?? {}
          return reply.code(200).send({
            message: {
              id: payload.messageId ?? null,
              campaignId,
              userId: request.user.id,
              body: payload.body ?? data.body,
              recipientUserId: payload.recipientUserId ?? data.recipientUserId,
              createdAt: existing.createdAt,
            },
            event,
          })
        }
      }

      const messageId = randomUUID()
      const now = new Date()
      const createdAt = now.toISOString()
      const create = db.transaction(() => {
        const event = appendEvent(db, {
          campaignId,
          type: 'whisper',
          visibility: 'whisper',
          actorUserId: request.user.id,
          payload: {
            messageId,
            body: data.body,
            recipientUserId: data.recipientUserId,
            direction: sender.role === 'gm' ? 'gm_to_player' : 'player_to_gm',
            // MEL-19/FE-11: id da tentativa (dedupe sem tabela própria).
            ...(requestId ? { requestId } : {}),
          },
          requestId,
          now,
        })
        // AR-19/REV B11: o sussurro NÃO grava cópia em `messages` (tabela
        // sem leitor hoje — vetor latente se um dia surgir GET sem join
        // em `events` com o filtro do par). A única fonte do corpo é o
        // payload do evento `whisper`, filtrado por participante em
        // `listEvents`/WS. O `messageId` segue no payload/resposta.
        return event
      })
      const event = create()
      app.hub.publish(event)
      return reply.code(201).send({
        message: {
          id: messageId,
          campaignId,
          userId: request.user.id,
          body: data.body,
          recipientUserId: data.recipientUserId,
          createdAt,
        },
        event,
      })
    },
  )
}
