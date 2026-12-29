import { z } from 'zod'
import { requireAuth } from '../auth.js'
import { requireGm } from '../access.js'
import { appendEvent, getEventById } from '../events.js'
import { parseBody } from '../validation.js'
import { requestIdSchema, resolveRequestId } from '../request-id.js'
import { getNote } from '../notes.js'
import { buildHandoutPayload } from '../handout.js'

// AR-9/B3 (parecer UX #9): publicar uma Nota como handout no feed da
// Mesa. Só o GM publica (a nota já é registro dele); o evento é público
// mas carrega só o snapshot (título + trecho) — o corpo completo de uma
// nota `gm_only` nunca trafega. A leitura completa segue filtrada em
// GET /notes/:id.
const handoutSchema = z.strictObject({
  noteId: z.string().trim().min(1).max(64),
  // MEL-19/FE-11: retry idempotente da publicação.
  requestId: requestIdSchema.optional(),
})

export default async function handoutRoutes(app, { ctx }) {
  const { db } = ctx

  app.post(
    '/api/campaigns/:campaignId/handouts',
    { preHandler: [requireAuth(db), requireGm(db)] },
    async (request, reply) => {
      const { campaignId } = request.params
      const data = parseBody(handoutSchema, request.body)
      if (!data) return reply.code(400).send({ error: 'invalid_input' })

      const note = getNote(db, campaignId, data.noteId, { includePrivate: true })
      if (!note) return reply.code(404).send({ error: 'not_found' })

      // MEL-19/FE-11: o handout é só um evento (sem tabela) — o id da
      // tentativa vive no payload; retry devolve o evento existente.
      const requestId = resolveRequestId(request)
      if (requestId) {
        const existing = db
          .prepare(
            `SELECT id FROM events
             WHERE campaign_id = ? AND actor_user_id = ? AND type = 'handout'
               AND json_extract(payload_json, '$.requestId') = ?
             ORDER BY id ASC
             LIMIT 1`,
          )
          .get(campaignId, request.user.id, requestId)
        if (existing) {
          return reply.code(200).send({ event: getEventById(db, existing.id), noteId: note.id })
        }
      }

      const create = db.transaction(() =>
        appendEvent(db, {
          campaignId,
          type: 'handout',
          visibility: 'public',
          actorUserId: request.user.id,
          payload: {
            ...buildHandoutPayload(note),
            ...(requestId ? { requestId } : {}),
          },
        }),
      )
      const event = create.immediate()
      app.hub.publish(event)
      return reply.code(201).send({ event, noteId: note.id })
    },
  )
}
