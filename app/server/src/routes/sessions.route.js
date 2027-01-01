import { z } from 'zod'
import { requireAuth } from '../auth.js'
import { requireGm, requireMember } from '../access.js'
import { appendEvent } from '../events.js'
import { parseBody } from '../validation.js'
import { requestIdSchema, resolveRequestId } from '../request-id.js'
import {
  createCampaignSession,
  deleteCampaignSession,
  getCampaignSession,
  listCampaignSessions,
  updateCampaignSession,
} from '../sessions.js'

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

function isValidCalendarDate(value) {
  if (!DATE_RE.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

const titleSchema = z.string().trim().min(1).max(120)
const dateSchema = z.string().regex(DATE_RE).refine(isValidCalendarDate)
const summarySchema = z.string().max(20000)

const sessionCreateSchema = z.strictObject({
  title: titleSchema,
  date: dateSchema,
  summary: summarySchema.optional().default(''),
  // MEL-19/FE-11: retry idempotente da criação da sessão.
  requestId: requestIdSchema.optional(),
})

const sessionPatchSchema = z
  .strictObject({
    title: titleSchema.optional(),
    date: dateSchema.optional(),
    summary: summarySchema.optional(),
  })
  .refine((value) => Object.keys(value).length > 0)

export default async function sessionRoutes(app, { ctx }) {
  const { db } = ctx

  app.get(
    '/api/campaigns/:campaignId/sessions',
    { preHandler: [requireAuth(db), requireMember(db)] },
    async (request) => {
      const { campaignId } = request.params
      return { sessions: listCampaignSessions(db, campaignId) }
    },
  )

  app.get(
    '/api/campaigns/:campaignId/sessions/:sessionId',
    { preHandler: [requireAuth(db), requireMember(db)] },
    async (request, reply) => {
      const { campaignId, sessionId } = request.params
      const session = getCampaignSession(db, campaignId, sessionId)
      if (!session) return reply.code(404).send({ error: 'not_found' })
      return { session }
    },
  )

  app.post(
    '/api/campaigns/:campaignId/sessions',
    { preHandler: [requireAuth(db), requireGm(db)], bodyLimit: 65536 },
    async (request, reply) => {
      const { campaignId } = request.params
      const data = parseBody(sessionCreateSchema, request.body)
      if (!data) return reply.code(400).send({ error: 'invalid_input' })

      // MEL-19/FE-11: retry idempotente — mesma sessão, sem evento novo.
      const requestId = resolveRequestId(request)
      if (requestId) {
        const existing = db
          .prepare(
            `SELECT id FROM campaign_sessions
             WHERE campaign_id = ? AND created_by = ? AND request_id = ?`,
          )
          .get(campaignId, request.user.id, requestId)
        if (existing) {
          return reply.code(200).send({
            session: getCampaignSession(db, campaignId, existing.id),
            event: null,
          })
        }
      }

      const create = db.transaction(() => {
        const session = createCampaignSession(db, campaignId, request.user.id, data, { requestId })
        const event = appendEvent(db, {
          campaignId,
          type: 'session',
          visibility: 'public',
          actorUserId: request.user.id,
          payload: {
            sessionId: session.id,
            action: 'created',
            title: session.title,
            date: session.date,
          },
        })
        return { session, event }
      })
      const result = create.immediate()
      app.hub.publish(result.event)
      // PU4 (Web Push): "sessao marcada" para os demais membros (nunca o ator).
      ctx.pushNotifier?.notifySessionSaved({
        campaignId,
        actorUserId: request.user.id,
        session: result.session,
        action: 'created',
      })
      return reply.code(201).send(result)
    },
  )

  app.patch(
    '/api/campaigns/:campaignId/sessions/:sessionId',
    { preHandler: [requireAuth(db), requireGm(db)], bodyLimit: 65536 },
    async (request, reply) => {
      const { campaignId, sessionId } = request.params
      const before = getCampaignSession(db, campaignId, sessionId)
      if (!before) return reply.code(404).send({ error: 'not_found' })

      const data = parseBody(sessionPatchSchema, request.body)
      if (!data) return reply.code(400).send({ error: 'invalid_input' })

      const update = db.transaction(() => {
        const session = updateCampaignSession(db, campaignId, sessionId, data)
        if (!session) return null
        const event = appendEvent(db, {
          campaignId,
          type: 'session',
          visibility: 'public',
          actorUserId: request.user.id,
          payload: {
            sessionId: session.id,
            action: 'updated',
            title: session.title,
            date: session.date,
          },
        })
        return { session, event }
      })
      const result = update.immediate()
      if (!result) return reply.code(404).send({ error: 'not_found' })
      app.hub.publish(result.event)
      // PU4 (Web Push): "sessao alterada" (mesmo tag do criado -> substitui).
      ctx.pushNotifier?.notifySessionSaved({
        campaignId,
        actorUserId: request.user.id,
        session: result.session,
        action: 'updated',
      })
      return result
    },
  )

  app.delete(
    '/api/campaigns/:campaignId/sessions/:sessionId',
    { preHandler: [requireAuth(db), requireGm(db)] },
    async (request, reply) => {
      const { campaignId, sessionId } = request.params
      const existing = getCampaignSession(db, campaignId, sessionId)
      if (!existing) return reply.code(404).send({ error: 'not_found' })

      const remove = db.transaction(() => {
        const session = deleteCampaignSession(db, campaignId, sessionId)
        if (!session) return null
        const event = appendEvent(db, {
          campaignId,
          type: 'session',
          visibility: 'public',
          actorUserId: request.user.id,
          payload: {
            sessionId: session.id,
            action: 'deleted',
            title: session.title,
            date: session.date,
          },
        })
        return { session, event }
      })
      const result = remove.immediate()
      if (!result) return reply.code(404).send({ error: 'not_found' })
      app.hub.publish(result.event)
      return reply.code(204).send()
    },
  )
}
