import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { requireAuth } from '../auth.js'
import { canManageOwnedResource, requireGm, requireMember } from '../access.js'
import { deleteUploadFile } from '../uploads.js'
import { requestIdSchema, resolveRequestId } from '../request-id.js'
import { deriveSheet } from '../sheet-calc.js'
import { getCharacterSheet } from '../sheets.js'
import { applyHpChange, findHpEventByRequest } from '../hp.js'
import { DeathError, markDeathState, rollDeathSave } from '../death.js'
import {
  applyVersionHeaders,
  nextTimestamp,
  preconditionMatches,
  readPrecondition,
  sendConflict,
} from '../concurrency.js'

// Fase B (ADR-0013) — schemas estritos das rotas novas de ficha/morte.
const requestIdField = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .regex(/^[A-Za-z0-9._-]{1,64}$/)
  .optional()

const hpSchema = z
  .object({
    op: z.enum(['damage', 'heal', 'temp']),
    amount: z.number().int().min(0).max(999),
    critical: z.boolean().optional(),
    note: z.string().trim().max(200).optional(),
    requestId: requestIdField,
  })
  .strict()

const deathSaveSchema = z
  .object({
    requestId: requestIdField,
    combatantId: z.uuid().optional(),
  })
  .strict()

const deathStateSchema = z
  .object({
    mark: z.enum(['success', 'failure', 'stable', 'dead', 'dying']),
    reason: z.string().trim().max(200).optional(),
    requestId: requestIdField,
  })
  .strict()

function deathErrorReply(reply, error) {
  if (!(error instanceof DeathError)) return null
  if (error.code === 'NOT_DYING') return reply.code(409).send({ error: 'not_dying' })
  if (error.code === 'NOT_FOUND') return reply.code(404).send({ error: 'not_found' })
  if (error.code === 'INVALID_COMBATANT' || error.code === 'INVALID_MARK') {
    return reply.code(400).send({ error: 'invalid_input' })
  }
  return null
}

const nameSchema = z.string().trim().min(1).max(80)
const createSchema = z.strictObject({
  name: nameSchema,
  requestId: requestIdSchema.optional(),
})
// MEL-23/BE-08: `expectedUpdatedAt` (alternativa em corpo ao `If-Match`) e
// `requestId` (FE-11) são metadados; só `name` vai para o UPDATE.
const patchSchema = z.strictObject({
  name: nameSchema,
  expectedUpdatedAt: z.string().trim().min(1).max(64).optional(),
  requestId: requestIdSchema.optional(),
})

const CHARACTER_CONFLICT_MESSAGE =
  'O personagem foi alterado por outra pessoa depois da sua última leitura. Recarregue a versão atual e refaça a alteração.'

const CHARACTER_SELECT = `
  SELECT c.id, c.campaign_id AS campaignId, c.owner_user_id AS ownerUserId,
         u.name AS ownerName, c.name, c.portrait_upload_id AS portraitUploadId,
         c.created_at AS createdAt, c.updated_at AS updatedAt
  FROM characters c
  JOIN users u ON u.id = c.owner_user_id
`

function parseBody(schema, body) {
  const result = schema.safeParse(body ?? {})
  return result.success ? result.data : null
}

function getCharacterById(db, characterId) {
  return db.prepare(`${CHARACTER_SELECT} WHERE c.id = ?`).get(characterId) ?? null
}

function canManageCharacter(db, character, userId) {
  return canManageOwnedResource(db, character.campaignId, character.ownerUserId, userId)
}

export default async function characterRoutes(app, { ctx }) {
  const { db, config, rng } = ctx

  app.get(
    '/api/campaigns/:campaignId/characters',
    { preHandler: [requireAuth(db), requireMember(db)] },
    async (request) => {
      const { campaignId } = request.params
      const characters = db
        .prepare(
          `${CHARACTER_SELECT}
           WHERE c.campaign_id = ?
           ORDER BY c.created_at ASC, c.rowid ASC`,
        )
        .all(campaignId)
      return { characters }
    },
  )

  app.post(
    '/api/campaigns/:campaignId/characters',
    { preHandler: [requireAuth(db), requireMember(db)] },
    async (request, reply) => {
      const { campaignId } = request.params
      const data = parseBody(createSchema, request.body)
      if (!data) return reply.code(400).send({ error: 'invalid_input' })
      // MEL-19/FE-11: retry idempotente da criação da ficha.
      const requestId = resolveRequestId(request)
      if (requestId) {
        const existing = db
          .prepare(
            `SELECT id FROM characters
             WHERE campaign_id = ? AND owner_user_id = ? AND request_id = ?`,
          )
          .get(campaignId, request.user.id, requestId)
        if (existing) {
          return reply.code(200).send({ character: getCharacterById(db, existing.id) })
        }
      }
      const id = randomUUID()
      const now = new Date().toISOString()
      db.prepare(
        `INSERT INTO characters (id, campaign_id, owner_user_id, name, created_at, updated_at, request_id)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ).run(id, campaignId, request.user.id, data.name, now, now, requestId)
      return reply.code(201).send({ character: getCharacterById(db, id) })
    },
  )

  app.patch(
    '/api/characters/:characterId',
    { preHandler: requireAuth(db) },
    async (request, reply) => {
      const { characterId } = request.params
      const character = getCharacterById(db, characterId)
      if (!character || !canManageCharacter(db, character, request.user.id)) {
        return reply.code(404).send({ error: 'not_found' })
      }
      const data = parseBody(patchSchema, request.body)
      if (!data) return reply.code(400).send({ error: 'invalid_input' })
      // MEL-23/BE-08/ARQ-06: pré-condição de versão (If-Match ou
      // expectedUpdatedAt) contra o `updatedAt` do personagem. Divergiu →
      // 409 com a versão/estado atuais; sem pré-condição, legado (LWW).
      const precondition = readPrecondition(request)
      if (!preconditionMatches(precondition, character.updatedAt)) {
        return sendConflict(reply, {
          currentVersion: character.updatedAt,
          current: { character },
          message: CHARACTER_CONFLICT_MESSAGE,
        })
      }
      const updatedAt = nextTimestamp(new Date(), character.updatedAt)
      db.prepare('UPDATE characters SET name = ?, updated_at = ? WHERE id = ?').run(
        data.name,
        updatedAt,
        characterId,
      )
      const updated = getCharacterById(db, characterId)
      applyVersionHeaders(reply, updated.updatedAt)
      return { character: updated }
    },
  )

  app.delete(
    '/api/characters/:characterId',
    { preHandler: requireAuth(db) },
    async (request, reply) => {
      const { characterId } = request.params
      const character = getCharacterById(db, characterId)
      if (!character || !canManageCharacter(db, character, request.user.id)) {
        return reply.code(404).send({ error: 'not_found' })
      }
      const uploads = db
        .prepare('SELECT id, storage_path AS storagePath FROM uploads WHERE character_id = ?')
        .all(characterId)
      db.prepare('DELETE FROM characters WHERE id = ?').run(characterId)
      for (const upload of uploads) {
        deleteUploadFile(config, upload.storagePath)
      }
      return reply.code(204).send()
    },
  )

  // Fase B (ADR-0013) — dano/cura/PV temporario com as regras 5e 2024 no
  // servidor. Auth: dono da ficha ou GM ({canManageCharacter}); nao-membro
  // ou ficha de outra campanha -> 404 not_found (sem vazamento).
  app.post(
    '/api/campaigns/:campaignId/characters/:characterId/hp',
    { preHandler: requireAuth(db) },
    async (request, reply) => {
      const { campaignId, characterId } = request.params
      const character = getCharacterById(db, characterId)
      if (
        !character ||
        character.campaignId !== campaignId ||
        !canManageCharacter(db, character, request.user.id)
      ) {
        return reply.code(404).send({ error: 'not_found' })
      }
      const parsed = hpSchema.safeParse(request.body ?? {})
      if (!parsed.success || parsed.data.amount === 0) {
        return reply.code(400).send({ error: 'invalid_input' })
      }
      const data = parsed.data
      const requestId = resolveRequestId(request)
      if (requestId) {
        const existing = findHpEventByRequest(db, {
          campaignId,
          actorUserId: request.user.id,
          requestId,
        })
        if (existing) {
          const record = getCharacterSheet(db, characterId)
          return reply.code(200).send({
            character: record.character,
            sheet: record.sheet,
            derived: deriveSheet(record.sheet),
            event: existing,
          })
        }
      }
      const run = db.transaction(() =>
        applyHpChange(db, {
          character,
          op: data.op,
          amount: data.amount,
          critical: data.critical === true,
          note: data.note ?? null,
          actorUserId: request.user.id,
          requestId,
        }),
      )
      const result = run.immediate()
      app.hub.publish(result.event)
      return reply.code(200).send(result)
    },
  )

  // Fase B (ADR-0013) — teste de morte (1d20, CD 10): dono da ficha ou GM
  // («rolar por»). Pre-condicao: PV 0 e deathState dying -> senao 409 not_dying.
  // Atomico: sheet + rolls (auditoria) + evento publico death_save (+ hp no
  // nat 20). Idempotente por requestId (indice unico parcial da migracao 013).
  app.post(
    '/api/campaigns/:campaignId/characters/:characterId/death-save',
    { preHandler: requireAuth(db) },
    async (request, reply) => {
      const { campaignId, characterId } = request.params
      const character = getCharacterById(db, characterId)
      if (
        !character ||
        character.campaignId !== campaignId ||
        !canManageCharacter(db, character, request.user.id)
      ) {
        return reply.code(404).send({ error: 'not_found' })
      }
      const parsed = deathSaveSchema.safeParse(request.body ?? {})
      if (!parsed.success) return reply.code(400).send({ error: 'invalid_input' })
      const requestId = resolveRequestId(request)
      const run = db.transaction(() =>
        rollDeathSave(db, {
          campaignId,
          character,
          actorUserId: request.user.id,
          combatantId: parsed.data.combatantId ?? null,
          requestId,
          rng,
        }),
      )
      let result
      try {
        result = run.immediate()
      } catch (error) {
        const mapped = deathErrorReply(reply, error)
        if (mapped) return mapped
        throw error
      }
      if (!result.replayed) {
        app.hub.publish(result.event)
        if (result.hpEvent) app.hub.publish(result.hpEvent)
      }
      const { replayed, ...body } = result
      return reply.code(replayed ? 200 : 201).send(body)
    },
  )

  // Fase B (ADR-0013) — marcacao manual do GM (success/failure/stable/dead/
  // dying). requireGm: nao-membro 404 campaign_not_found; jogador 403.
  app.post(
    '/api/campaigns/:campaignId/characters/:characterId/death-state',
    { preHandler: [requireAuth(db), requireGm(db)] },
    async (request, reply) => {
      const { campaignId, characterId } = request.params
      const character = getCharacterById(db, characterId)
      if (!character || character.campaignId !== campaignId) {
        return reply.code(404).send({ error: 'not_found' })
      }
      const parsed = deathStateSchema.safeParse(request.body ?? {})
      if (!parsed.success) return reply.code(400).send({ error: 'invalid_input' })
      const requestId = resolveRequestId(request)
      const now = new Date()
      const run = db.transaction(() =>
        markDeathState(db, {
          campaignId,
          character,
          actorUserId: request.user.id,
          mark: parsed.data.mark,
          reason: parsed.data.reason ?? null,
          requestId,
          now,
        }),
      )
      let result
      try {
        result = run.immediate()
      } catch (error) {
        const mapped = deathErrorReply(reply, error)
        if (mapped) return mapped
        throw error
      }
      if (!result.replayed) app.hub.publish(result.event)
      const { replayed, ...body } = result
      return reply.code(200).send(body)
    },
  )
}
