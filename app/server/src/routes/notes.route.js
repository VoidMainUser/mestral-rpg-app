import { z } from 'zod'
import { requireAuth } from '../auth.js'
import { requireGm, requireMember } from '../access.js'
import { appendEvent } from '../events.js'
import { parseBody } from '../validation.js'
import { requestIdSchema, resolveRequestId } from '../request-id.js'
import {
  applyVersionHeaders,
  preconditionMatches,
  readPrecondition,
  sendConflict,
  sendNotModified,
} from '../concurrency.js'
import {
  createNote,
  deleteNote,
  getNote,
  listNotes,
  updateNote,
} from '../notes.js'

const noteFields = {
  title: z.string().trim().min(1).max(120),
  body: z.string().max(20000),
  visibility: z.enum(['gm_only', 'public']),
  sessionId: z.string().min(1).max(64).nullable(),
  tags: z.array(z.string().trim().min(1).max(30)).max(10),
  position: z.number().int().min(0).max(9999),
}

const noteCreateSchema = z.strictObject({
  title: noteFields.title,
  body: noteFields.body.optional().default(''),
  visibility: noteFields.visibility,
  sessionId: noteFields.sessionId.optional().default(null),
  tags: noteFields.tags.optional().default([]),
  position: noteFields.position.optional().default(0),
  // MEL-19/FE-11: retry idempotente da criação da nota.
  requestId: requestIdSchema.optional(),
})

const notePatchSchema = z
  .strictObject({
    title: noteFields.title.optional(),
    body: noteFields.body.optional(),
    visibility: noteFields.visibility.optional(),
    sessionId: noteFields.sessionId.optional(),
    tags: noteFields.tags.optional(),
    position: noteFields.position.optional(),
    // MEL-23/BE-08/ARQ-06: pré-condição de versão alternativa ao `If-Match`
    // (valor de `note.updatedAt`), mais o `requestId` que o cliente envia em
    // toda escrita (FE-11). Ambos são metadados — não vão ao domínio.
    expectedUpdatedAt: z.string().trim().min(1).max(64).optional(),
    requestId: requestIdSchema.optional(),
  })
  .refine((value) => {
    const fields = Object.keys(value).filter(
      (key) => key !== 'expectedUpdatedAt' && key !== 'requestId',
    )
    return fields.length > 0
  })

const NOTE_CONFLICT_MESSAGE =
  'A nota foi alterada por outra pessoa depois da sua última leitura. Recarregue a versão atual e refaça a alteração.'

function sessionBelongsToCampaign(db, campaignId, sessionId) {
  if (sessionId === null || sessionId === undefined) return true
  return Boolean(
    db
      .prepare('SELECT 1 FROM campaign_sessions WHERE id = ? AND campaign_id = ?')
      .get(sessionId, campaignId),
  )
}

function noteEventAction(before, after) {
  if (before.visibility === 'gm_only' && after.visibility === 'public') return 'published'
  if (before.visibility === 'public' && after.visibility === 'public') return 'updated'
  if (before.visibility === 'public' && after.visibility === 'gm_only') return 'unpublished'
  return null
}

export default async function noteRoutes(app, { ctx }) {
  const { db } = ctx

  app.get(
    '/api/campaigns/:campaignId/notes',
    { preHandler: [requireAuth(db), requireMember(db)] },
    async (request) => {
      const { campaignId } = request.params
      const includePrivate = request.membership.role === 'gm'
      return { notes: listNotes(db, campaignId, { includePrivate }) }
    },
  )

  app.get(
    '/api/campaigns/:campaignId/notes/:noteId',
    { preHandler: [requireAuth(db), requireMember(db)] },
    async (request, reply) => {
      const { campaignId, noteId } = request.params
      const includePrivate = request.membership.role === 'gm'
      const note = getNote(db, campaignId, noteId, { includePrivate })
      if (!note) return reply.code(404).send({ error: 'not_found' })
      // MEL-23/BE-08: ETag/Last-Modified + GET condicional por nota.
      if (sendNotModified(request, reply, note.updatedAt)) return reply
      applyVersionHeaders(reply, note.updatedAt)
      return { note }
    },
  )

  app.post(
    '/api/campaigns/:campaignId/notes',
    { preHandler: [requireAuth(db), requireGm(db)], bodyLimit: 65536 },
    async (request, reply) => {
      const { campaignId } = request.params
      const data = parseBody(noteCreateSchema, request.body)
      if (!data) return reply.code(400).send({ error: 'invalid_input' })
      if (!sessionBelongsToCampaign(db, campaignId, data.sessionId)) {
        return reply.code(400).send({ error: 'invalid_input' })
      }

      // MEL-19/FE-11: retry idempotente — mesma nota, sem evento novo.
      const requestId = resolveRequestId(request)
      if (requestId) {
        const existing = db
          .prepare(
            `SELECT id FROM notes
             WHERE campaign_id = ? AND created_by = ? AND request_id = ?`,
          )
          .get(campaignId, request.user.id, requestId)
        if (existing) {
          return reply.code(200).send({
            note: getNote(db, campaignId, existing.id, { includePrivate: true }),
            event: null,
          })
        }
      }

      const create = db.transaction(() => {
        const note = createNote(db, campaignId, request.user.id, data, { requestId })
        const event =
          note.visibility === 'public'
            ? appendEvent(db, {
                campaignId,
                type: 'note',
                visibility: 'public',
                actorUserId: request.user.id,
                payload: { noteId: note.id, action: 'published', title: note.title },
              })
            : null
        return { note, event }
      })
      const result = create.immediate()
      if (result.event) app.hub.publish(result.event)
      return reply.code(201).send(result)
    },
  )

  app.patch(
    '/api/campaigns/:campaignId/notes/:noteId',
    { preHandler: [requireAuth(db), requireGm(db)], bodyLimit: 65536 },
    async (request, reply) => {
      const { campaignId, noteId } = request.params
      const before = getNote(db, campaignId, noteId, { includePrivate: true })
      if (!before) return reply.code(404).send({ error: 'not_found' })

      const data = parseBody(notePatchSchema, request.body)
      if (!data) return reply.code(400).send({ error: 'invalid_input' })
      if (
        Object.prototype.hasOwnProperty.call(data, 'sessionId') &&
        !sessionBelongsToCampaign(db, campaignId, data.sessionId)
      ) {
        return reply.code(400).send({ error: 'invalid_input' })
      }
      // MEL-23/BE-08/ARQ-06: pré-condição de versão (If-Match ou
      // expectedUpdatedAt) contra o `updatedAt` da nota lida. Divergiu → 409
      // com a versão/estado atuais; sem pré-condição, legado (LWW).
      const precondition = readPrecondition(request)
      if (!preconditionMatches(precondition, before.updatedAt)) {
        return sendConflict(reply, {
          currentVersion: before.updatedAt,
          current: { note: before },
          message: NOTE_CONFLICT_MESSAGE,
        })
      }
      const { expectedUpdatedAt: _expected, requestId: _requestId, ...patch } = data

      const update = db.transaction(() => {
        const updated = updateNote(db, campaignId, noteId, patch)
        if (!updated) return null
        const action = noteEventAction(updated.before, updated.note)
        const event = action
          ? appendEvent(db, {
              campaignId,
              type: 'note',
              visibility: 'public',
              actorUserId: request.user.id,
              payload: { noteId: updated.note.id, action, title: updated.note.title },
            })
          : null
        return { note: updated.note, event }
      })
      const result = update.immediate()
      if (!result) return reply.code(404).send({ error: 'not_found' })
      if (result.event) app.hub.publish(result.event)
      applyVersionHeaders(reply, result.note.updatedAt)
      return result
    },
  )

  app.delete(
    '/api/campaigns/:campaignId/notes/:noteId',
    { preHandler: [requireAuth(db), requireGm(db)] },
    async (request, reply) => {
      const { campaignId, noteId } = request.params
      const existing = getNote(db, campaignId, noteId, { includePrivate: true })
      if (!existing) return reply.code(404).send({ error: 'not_found' })

      const remove = db.transaction(() => {
        const deleted = deleteNote(db, campaignId, noteId)
        if (!deleted) return null
        const event =
          deleted.visibility === 'public'
            ? appendEvent(db, {
                campaignId,
                type: 'note',
                visibility: 'public',
                actorUserId: request.user.id,
                payload: { noteId: deleted.id, action: 'deleted', title: deleted.title },
              })
            : null
        return { deleted, event }
      })
      const result = remove.immediate()
      if (!result) return reply.code(404).send({ error: 'not_found' })
      if (result.event) app.hub.publish(result.event)
      return reply.code(204).send()
    },
  )
}
