import { z } from 'zod'
import { requireAuth } from '../auth.js'
import { requireGm, requireMember } from '../access.js'
import { CatalogError, getCatalogEntry } from '../catalog.js'
import { requestIdSchema, resolveRequestId } from '../request-id.js'
import {
  SHAREABLE_FIELDS,
  statblockFromMonster,
  statblockSchema,
} from '../statblock-schema.js'
import {
  createStatblock,
  deleteShare,
  deleteStatblock,
  duplicateStatblock,
  getStatblock,
  isGmUser,
  listCampaignStatblocks,
  listStatblocksByOwner,
  toLibraryDto,
  updateStatblock,
  upsertShare,
} from '../statblocks.js'

const fromCatalogSchema = z.strictObject({
  index: z
    .string()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9-]+$/),
  // MEL-19/FE-11: retry idempotente da criação a partir do catálogo.
  requestId: requestIdSchema.optional(),
})

const shareBodySchema = z.strictObject({
  fields: z
    .array(z.enum(SHAREABLE_FIELDS))
    .min(1)
    .max(SHAREABLE_FIELDS.length)
    .refine((fields) => new Set(fields).size === fields.length, {
      message: 'Campos compartilhados não podem repetir',
    }),
})

function findOwnedStatblock(db, statblockId, userId) {
  const record = getStatblock(db, statblockId)
  if (!record || record.ownerUserId !== userId) return null
  return record
}

function findStatblockByRequestId(db, userId, requestId) {
  if (!requestId) return null
  const row = db
    .prepare('SELECT id FROM statblocks WHERE owner_user_id = ? AND request_id = ?')
    .get(userId, requestId)
  return row ? findOwnedStatblock(db, row.id, userId) : null
}

// Extrai o statblock do envelope MEL-19: a rota aceita o corpo legado
// `{...statblock}` E o envelope `{ statblock, requestId }` do cliente
// novo (apiFetch injeta `requestId` no corpo de toda escrita — sem
// envelope, o schema estrito do statblock rejeitaria a chave extra).
function splitStatblockEnvelope(body) {
  if (body && typeof body === 'object' && !Array.isArray(body) && 'statblock' in body) {
    return { statblock: body.statblock, envelopeRequestId: body.requestId }
  }
  return { statblock: body, envelopeRequestId: undefined }
}

export default async function statblockRoutes(app, { ctx }) {
  const { db } = ctx
  const auth = requireAuth(db)

  app.get('/api/statblocks', { preHandler: auth }, async (request, reply) => {
    if (!isGmUser(db, request.user.id)) {
      return reply.code(403).send({ error: 'forbidden' })
    }
    return { statblocks: listStatblocksByOwner(db, request.user.id) }
  })

  app.post('/api/statblocks', { preHandler: auth, bodyLimit: 65536 }, async (request, reply) => {
    if (!isGmUser(db, request.user.id)) {
      return reply.code(403).send({ error: 'forbidden' })
    }
    const { statblock: rawStatblock, envelopeRequestId } = splitStatblockEnvelope(request.body ?? {})
    const parsed = statblockSchema.safeParse(rawStatblock ?? {})
    if (!parsed.success) return reply.code(400).send({ error: 'invalid_input' })
    // MEL-19/FE-11: retry idempotente da criação do bloco.
    const requestId = resolveRequestId(request) ?? (envelopeRequestId !== undefined ? envelopeRequestId : null)
    const existing = findStatblockByRequestId(db, request.user.id, requestId)
    if (existing) {
      return reply.code(200).send({ statblock: toLibraryDto(existing) })
    }
    const created = createStatblock(db, request.user.id, parsed.data, { requestId })
    return reply.code(201).send({ statblock: toLibraryDto(created) })
  })

  app.post('/api/statblocks/from-catalog', { preHandler: auth }, async (request, reply) => {
    if (!isGmUser(db, request.user.id)) {
      return reply.code(403).send({ error: 'forbidden' })
    }
    const parsed = fromCatalogSchema.safeParse(request.body ?? {})
    if (!parsed.success) return reply.code(400).send({ error: 'invalid_input' })
    // MEL-19/FE-11: retry idempotente da criação a partir do catálogo.
    const requestId = resolveRequestId(request)
    const existing = findStatblockByRequestId(db, request.user.id, requestId)
    if (existing) {
      return reply.code(200).send({ statblock: toLibraryDto(existing) })
    }
    try {
      const record = getCatalogEntry('monsters', parsed.data.index)
      if (!record) return reply.code(404).send({ error: 'not_found' })
      const statblock = statblockFromMonster(record)
      const created = createStatblock(db, request.user.id, statblock, { requestId })
      return reply.code(201).send({ statblock: toLibraryDto(created) })
    } catch (error) {
      if (error instanceof CatalogError) {
        return reply.code(503).send({ error: 'catalog_unavailable' })
      }
      throw error
    }
  })

  app.get('/api/statblocks/:statblockId', { preHandler: auth }, async (request, reply) => {
    if (!isGmUser(db, request.user.id)) {
      return reply.code(403).send({ error: 'forbidden' })
    }
    const record = findOwnedStatblock(db, request.params.statblockId, request.user.id)
    if (!record) return reply.code(404).send({ error: 'not_found' })
    return { statblock: toLibraryDto(record) }
  })

  app.put(
    '/api/statblocks/:statblockId',
    { preHandler: auth, bodyLimit: 65536 },
    async (request, reply) => {
      if (!isGmUser(db, request.user.id)) {
        return reply.code(403).send({ error: 'forbidden' })
      }
      const record = findOwnedStatblock(db, request.params.statblockId, request.user.id)
      if (!record) return reply.code(404).send({ error: 'not_found' })
      const { statblock: rawStatblock } = splitStatblockEnvelope(request.body ?? {})
      const parsed = statblockSchema.safeParse(rawStatblock ?? {})
      if (!parsed.success) return reply.code(400).send({ error: 'invalid_input' })
      const updated = updateStatblock(db, record.id, parsed.data)
      if (!updated) return reply.code(404).send({ error: 'not_found' })
      return { statblock: toLibraryDto(updated) }
    },
  )

  app.delete('/api/statblocks/:statblockId', { preHandler: auth }, async (request, reply) => {
    if (!isGmUser(db, request.user.id)) {
      return reply.code(403).send({ error: 'forbidden' })
    }
    const record = findOwnedStatblock(db, request.params.statblockId, request.user.id)
    if (!record) return reply.code(404).send({ error: 'not_found' })
    deleteStatblock(db, record.id)
    return reply.code(204).send()
  })

  app.post(
    '/api/statblocks/:statblockId/duplicate',
    { preHandler: auth },
    async (request, reply) => {
      if (!isGmUser(db, request.user.id)) {
        return reply.code(403).send({ error: 'forbidden' })
      }
      const record = findOwnedStatblock(db, request.params.statblockId, request.user.id)
      if (!record) return reply.code(404).send({ error: 'not_found' })
      // MEL-19/FE-11: POST sem corpo — o id vem do header. Retry devolve a
      // cópia já criada em vez de duplicar de novo.
      const requestId = resolveRequestId(request)
      const existing = findStatblockByRequestId(db, request.user.id, requestId)
      if (existing) {
        return reply.code(200).send({ statblock: toLibraryDto(existing) })
      }
      const created = duplicateStatblock(db, record.id, request.user.id, { requestId })
      if (!created) return reply.code(404).send({ error: 'not_found' })
      return reply.code(201).send({ statblock: toLibraryDto(created) })
    },
  )

  app.get(
    '/api/campaigns/:campaignId/statblocks',
    { preHandler: [auth, requireMember(db)] },
    async (request) => {
      return { statblocks: listCampaignStatblocks(db, request.params.campaignId) }
    },
  )

  app.put(
    '/api/campaigns/:campaignId/statblocks/:statblockId/share',
    { preHandler: [auth, requireGm(db)] },
    async (request, reply) => {
      const { campaignId, statblockId } = request.params
      const record = findOwnedStatblock(db, statblockId, request.user.id)
      if (!record) return reply.code(404).send({ error: 'not_found' })
      const parsed = shareBodySchema.safeParse(request.body ?? {})
      if (!parsed.success) return reply.code(400).send({ error: 'invalid_input' })
      const share = upsertShare(db, {
        statblockId: record.id,
        campaignId,
        fields: parsed.data.fields,
        userId: request.user.id,
      })
      return { share }
    },
  )

  app.delete(
    '/api/campaigns/:campaignId/statblocks/:statblockId/share',
    { preHandler: [auth, requireGm(db)] },
    async (request, reply) => {
      const { campaignId, statblockId } = request.params
      const record = findOwnedStatblock(db, statblockId, request.user.id)
      if (!record) return reply.code(404).send({ error: 'not_found' })
      deleteShare(db, record.id, campaignId)
      return reply.code(204).send()
    },
  )
}
