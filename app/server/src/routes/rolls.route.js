import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { requireAuth } from '../auth.js'
import { requireMember } from '../access.js'
import { appendEvent, getEventById } from '../events.js'
import { DiceError, rollExpression } from '../dice.js'
import { resolveRequestId } from '../request-id.js'

// RL1: rótulo opcional da rolagem (`label`) — cosmético no feed (ex.:
// «Furtividade · 17»), NÃO participa do resultado/ADR-0014. Regras: string
// (não-string → 400 `invalid_input`); remove controles invisíveis — C0
// \u0000-\u001f, DEL \u007f, U+0085, U+2028/U+2029, zero-width
// \u200b-\u200f e bidi (\u202a-\u202e, \u2066-\u2069) — depois `trim`;
// vazio → `null`; > 60 após sanitizar → 400. Ausente/`null` = igual a hoje.
export const ROLL_LABEL_MAX = 60
const rollLabelSchema = z
  .string()
  .transform((raw) => raw.replace(/[\u0000-\u001f\u007f\u0085\u2028\u2029\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim())
  .refine((value) => value.length <= ROLL_LABEL_MAX)
  .transform((value) => (value === '' ? null : value))
  .nullish()

// AR-19/SEC B-01: corpo ESTRITO — chave extra é 400 `invalid_input`,
// como nos schemas novos (handout/fromSheets/condições). Antes, campo
// extra era descartado em silêncio e a rolagem seguia 201 (divergia do
// contrato "rejeição de extras"). O cliente oficial manda as 4 chaves de
// sempre + `label` opcional (RL1).
const rollSchema = z.strictObject({
  expression: z.string().min(1).max(200),
  // B1 (Fase B): CD opcional — inteiro em faixa de mesa (0–100). Ausente ou
  // `null` = rolagem neutra (comportamento atual); presente, o veredito
  // `Passou · CD N`/`Falhou · CD N` do `roll-audit.js` lê o payload do
  // evento. `z.coerce` não é usado: string/decimal/fora de faixa é
  // `invalid_input` (400), nunca coerção silenciosa.
  dc: z.number().int().min(0).max(100).nullish(),
  label: rollLabelSchema,
  visibility: z.enum(['public', 'gm']).optional(),
  requestId: z.string().min(1).max(64).optional(),
})

const ROLL_SELECT = `
  SELECT r.id, r.campaign_id AS campaignId, r.user_id AS userId, r.expression,
         r.result_json AS resultJson, r.visibility, r.label AS label,
         r.request_id AS requestId, r.event_id AS eventId, r.created_at AS createdAt,
         e.payload_json AS eventPayloadJson
  FROM rolls r
  LEFT JOIN events e ON e.id = r.event_id
`

function toRollDto(row) {
  // B1: o `dc` não tem coluna — vem do payload do evento vinculado (a mesma
  // fonte do feed/WS); rolagem sem evento (event_id NULL pós-CASCADE) ou
  // evento antigo sem `dc` segue sem a chave (backward-compatible).
  let dc
  if (row.eventPayloadJson != null) {
    try {
      const payload = JSON.parse(row.eventPayloadJson)
      if (payload && typeof payload === 'object' && 'dc' in payload) dc = payload.dc
    } catch {
      // Payload ilegível: o DTO segue sem `dc` (nunca quebra a idempotência).
    }
  }
  return {
    id: row.id,
    campaignId: row.campaignId,
    userId: row.userId,
    expression: row.expression,
    result: JSON.parse(row.resultJson),
    ...(dc !== undefined ? { dc } : {}),
    // RL1: rótulo é coluna (`015-roll-label.sql`); rolagem legada (label
    // NULL) e rolagem sem rótulo seguem SEM a chave — DTO idêntico ao de
    // antes. O retry idempotente devolve o rótulo persistido.
    ...(row.label != null ? { label: row.label } : {}),
    visibility: row.visibility,
    eventId: row.eventId === null ? null : Number(row.eventId),
    createdAt: row.createdAt,
  }
}

function findRollByRequest(db, campaignId, userId, requestId) {
  const row = db
    .prepare(`${ROLL_SELECT} WHERE r.campaign_id = ? AND r.user_id = ? AND r.request_id = ?`)
    .get(campaignId, userId, requestId)
  return row ? toRollDto(row) : null
}

export default async function rollRoutes(app, { ctx }) {
  const { db, rng } = ctx

  app.post(
    '/api/campaigns/:campaignId/rolls',
    { preHandler: [requireAuth(db), requireMember(db)] },
    async (request, reply) => {
      const { campaignId } = request.params
      const membership = request.membership

      const parsed = rollSchema.safeParse(request.body ?? {})
      if (!parsed.success) {
        return reply.code(400).send({ error: 'invalid_input' })
      }
      const visibility = parsed.data.visibility ?? 'public'
      // Fase B (contrato §1): requestId no corpo OU no header x-request-id.
      const requestId = resolveRequestId(request)
      const dc = parsed.data.dc ?? null
      const label = parsed.data.label ?? null

      if (visibility === 'gm' && membership.role !== 'gm') {
        return reply.code(403).send({ error: 'forbidden' })
      }

      if (requestId !== null) {
        const existing = findRollByRequest(db, campaignId, request.user.id, requestId)
        if (existing) {
          const existingEvent = getEventById(db, existing.eventId)
          return reply.code(200).send({ roll: existing, event: existingEvent })
        }
      }

      let result
      try {
        result = rollExpression(parsed.data.expression, { rng })
      } catch (error) {
        if (error instanceof DiceError) {
          return reply.code(400).send({ error: 'invalid_notation' })
        }
        throw error
      }

      const rollId = randomUUID()
      const now = new Date()
      const createdAt = now.toISOString()
      const create = db.transaction(() => {
        // B1: o `dc` mora só no payload do evento (persistência/WS/Timeline);
        // sem `dc`, a chave é omitida — evento antigo-equivalente, e a tabela
        // `rolls` (result_json/expression) não muda: zero migração.
        // RL1: já o `label` tem coluna própria (migração 015) — vai no payload
        // (fonte do feed/WS) E em `rolls.label` (DTO/idempotência).
        const payload = { rollId, expression: result.expression, result, visibility }
        if (dc !== null) payload.dc = dc
        // RL1: `label` só entra no payload quando presente (= dc); evento sem
        // rótulo continua com as MESMAS chaves de antes.
        if (label !== null) payload.label = label
        const event = appendEvent(db, {
          campaignId,
          type: 'roll',
          visibility,
          actorUserId: request.user.id,
          payload,
          now,
        })
        db.prepare(
          `INSERT INTO rolls (id, campaign_id, user_id, expression, result_json, visibility, request_id, event_id, created_at, label)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ).run(
          rollId,
          campaignId,
          request.user.id,
          result.expression,
          JSON.stringify(result),
          visibility,
          requestId,
          event.id,
          createdAt,
          label,
        )
        return event
      })
      const event = create()
      app.hub.publish(event)

      return reply.code(201).send({
        roll: {
          id: rollId,
          campaignId,
          userId: request.user.id,
          expression: result.expression,
          result,
          ...(dc !== null ? { dc } : {}),
          ...(label !== null ? { label } : {}),
          visibility,
          eventId: event.id,
          createdAt,
        },
        event,
      })
    },
  )
}
