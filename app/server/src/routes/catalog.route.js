import { z } from 'zod'
import { requireAuth } from '../auth.js'
import { CATALOG_TYPES } from '../catalog-snapshot.js'
import {
  CatalogError,
  catalogEntrySummary,
  getCatalogEntry,
  getCatalogManifest,
  listCatalogTypes,
  searchCatalog,
} from '../catalog.js'
import { buildCatalogLicense } from '../catalog-license.js'

const TYPE_IDS = CATALOG_TYPES.map((entry) => entry.type)
const TYPE_LABELS = new Map(CATALOG_TYPES.map((entry) => [entry.type, entry.label]))
const INDEX_PATTERN = /^[a-z0-9-]{1,80}$/

const searchQuerySchema = z.strictObject({
  q: z.string().max(100).optional(),
  type: z.string().optional(),
  limit: z.string().regex(/^[0-9]+$/).optional(),
})

const entryParamsSchema = z.strictObject({
  type: z.enum(TYPE_IDS),
  index: z.string().regex(INDEX_PATTERN),
})

function handleCatalogError(reply, error) {
  if (error instanceof CatalogError) {
    if (error.code === 'INVALID_TYPE') {
      return reply.code(400).send({ error: 'invalid_input' })
    }
    return reply.code(503).send({ error: 'catalog_unavailable' })
  }
  throw error
}

export default async function catalogRoutes(app, { ctx }) {
  const { db } = ctx
  const auth = requireAuth(db)

  app.get('/api/catalog/search', { preHandler: auth }, async (request, reply) => {
    const parsed = searchQuerySchema.safeParse(request.query ?? {})
    if (!parsed.success) return reply.code(400).send({ error: 'invalid_input' })
    const rawType = (parsed.data.type ?? '').trim()
    if (rawType !== '' && !TYPE_IDS.includes(rawType)) {
      return reply.code(400).send({ error: 'invalid_input' })
    }
    let limit = 20
    if (parsed.data.limit !== undefined) {
      const value = Number(parsed.data.limit)
      if (!Number.isInteger(value) || value < 1 || value > 50) {
        return reply.code(400).send({ error: 'invalid_input' })
      }
      limit = value
    }
    const q = (parsed.data.q ?? '').trim()
    const type = rawType === '' ? null : rawType
    try {
      return searchCatalog({ q, type, limit, logger: ctx.logger })
    } catch (error) {
      return handleCatalogError(reply, error)
    }
  })

  app.get('/api/catalog/types', { preHandler: auth }, async (request, reply) => {
    try {
      return { types: listCatalogTypes() }
    } catch (error) {
      return handleCatalogError(reply, error)
    }
  })

  app.get('/api/catalog/entries/:type/:index', { preHandler: auth }, async (request, reply) => {
    const parsed = entryParamsSchema.safeParse(request.params ?? {})
    if (!parsed.success) return reply.code(400).send({ error: 'invalid_input' })
    const { type, index } = parsed.data
    try {
      const record = getCatalogEntry(type, index, { logger: ctx.logger })
      if (!record) return reply.code(404).send({ error: 'not_found' })
      // PT-1: `entry.i18n` é aditivo — `null` quando o item ainda não tem
      // texto PT-BR; `{ locale, nomePt?, descricaoPt?, campos? }` quando tem.
      // `entry.name` e `record.*` continuam sendo exatamente os do snapshot
      // em EN (o bloco `i18n` sai de `record`: vai só em `entry.i18n`).
      const { i18n = null, ...snapshotRecord } = record
      return {
        entry: {
          type,
          typeLabel: TYPE_LABELS.get(type),
          index: snapshotRecord.index ?? index,
          name: snapshotRecord.name ?? '',
          summary: catalogEntrySummary(type, snapshotRecord),
          i18n,
          record: snapshotRecord,
        },
      }
    } catch (error) {
      return handleCatalogError(reply, error)
    }
  })

  app.get('/api/catalog/license', async (request, reply) => {
    try {
      return buildCatalogLicense(getCatalogManifest())
    } catch (error) {
      return handleCatalogError(reply, error)
    }
  })
}
