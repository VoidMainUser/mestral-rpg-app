import { z } from 'zod'
import { requireAuth } from '../auth.js'
import { requireGm, requireMember } from '../access.js'
import { appendEvent, getEventById } from '../events.js'
import { requestIdSchema, resolveRequestId } from '../request-id.js'
import {
  applyVersionHeaders,
  preconditionMatches,
  readPrecondition,
  sendConflict,
  sendNotModified,
} from '../concurrency.js'
import { CONDITION_IDS } from '../srd2024.js'
import {
  CombatError,
  addCombatCondition,
  addCombatant,
  advanceTurn,
  createCombat,
  endCombat,
  getActiveCombat,
  removeCombatCondition,
  removeCombatant,
  rollInitiativesForActiveCombat,
  skipTurn,
  startCombatFromSheets,
  updateCombatant,
} from '../combat.js'

const titleSchema = z.string().trim().min(1).max(80)
const nameSchema = z.string().trim().min(1).max(80)
const initiativeSchema = z.number().int().min(-99).max(999)
// AR-10/C1 (B2): vínculo opcional à ficha. `null` explícito desvincula
// (PATCH); no POST, ausente ou null = combatente manual (comportamento atual).
const characterIdSchema = z.union([z.string().trim().min(1).max(120), z.null()])

const combatCreateSchema = z.strictObject({
  title: titleSchema,
  // MEL-19/FE-11: retry idempotente da criação do combate.
  requestId: requestIdSchema.optional(),
})

// AR-18/REV-M2: com vínculo (`characterId` presente), o `name` é ignorado
// — o nome gravado é o da ficha (AR-10) — então ele é OPCIONAL nesse
// caminho. Sem vínculo, o nome manual continua obrigatório. A regra vive
// num `.superRefine` para o shape antigo (sem characterId) seguir idêntico
// e o 400 seguir `invalid_input` como os demais schemas estritos.
const combatantCreateSchema = z
  .strictObject({
    name: nameSchema.optional(),
    initiative: initiativeSchema,
    characterId: characterIdSchema.optional(),
    // MEL-19/FE-11: retry idempotente da adição do combatente.
    requestId: requestIdSchema.optional(),
  })
  .superRefine((data, ctx) => {
    const hasLink = typeof data.characterId === 'string' && data.characterId.length > 0
    if (!hasLink && !data.name) {
      ctx.addIssue({
        code: 'custom',
        path: ['name'],
        message: 'name is required without characterId',
      })
    }
  })

const combatantPatchSchema = z
  .strictObject({
    name: nameSchema.optional(),
    initiative: initiativeSchema.optional(),
    characterId: characterIdSchema.optional(),
    // MEL-23/BE-08: pré-condição alternativa em corpo ao `If-Match` + o
    // `requestId` que o cliente envia em toda escrita (FE-11); metadados,
    // não vão para o domínio.
    expectedUpdatedAt: z.string().trim().min(1).max(64).optional(),
    requestId: requestIdSchema.optional(),
  })
  .refine((value) => {
    const fields = Object.keys(value).filter(
      (key) => key !== 'expectedUpdatedAt' && key !== 'requestId',
    )
    return fields.length > 0
  })

const COMBAT_CONFLICT_MESSAGE =
  'O combate foi alterado por outra pessoa depois da sua última leitura. Recarregue a versão atual e refaça a alteração.'

const advanceSchema = z.strictObject({
  direction: z.enum(['next', 'previous']).optional(),
  // MEL-19/FE-11: retry idempotente do avanço (não anda o turno 2×).
  requestId: requestIdSchema.optional(),
})

// Fase B (ADR-0013) — pular turno do caído: o requestId usa prefixo
// obrigatório `skip-` (índice único parcial da migração 013: combat +
// substr(request_id,1,5)='skip-'), para não colidir com o requestId de
// advance/outras ações de combate.
const skipRequestIdSchema = z
  .string()
  .regex(/^skip-[A-Za-z0-9._-]{1,58}$/)
  .optional()

const skipTurnSchema = z.strictObject({
  requestId: skipRequestIdSchema,
})

// AR-11/C2 (B3): "iniciar combate das fichas" — título + fichas escolhidas.
// `characterIds` ausente/vazio = todas as fichas da campanha (padrão da
// UI: todas pré-marcadas). Lista estrita: ids 1–120, teto de 50 fichas,
// duplicado é deduplicado no domínio (não é erro do cliente).
const fromSheetsSchema = z.strictObject({
  title: titleSchema,
  characterIds: z.array(z.string().trim().min(1).max(120)).max(50).optional(),
  // MEL-19/FE-11: retry idempotente do início a partir das fichas.
  requestId: requestIdSchema.optional(),
})

// AR-11/C2 (B3/T7): lote de iniciativa no servidor — corpo vazio/ausente.
const rollInitiativesSchema = z.strictObject({
  requestId: requestIdSchema.optional(),
})

// AR-12/C3 (B4/T6): condição do tracker — catálogo fixo validado por enum
// (id fora do catálogo é 400 de zod aqui; 404 CONDITION_NOT_FOUND é só
// para remover condição não aplicada). `level` 1–6 opcional (nível de
// exaustão), `duration` texto curto opcional; null limpa o campo na
// reaplicação (upsert substitui).
// AR-19/REV B4: fonte ÚNICA dos ids é `CONDITION_IDS` (`srd2024.js`, de
// onde `CONDITIONS`/domínio já derivam) — nada de lista literal paralela
// aqui. A cópia da web (`COMBAT_CONDITIONS`, id+rótulo) é coberta pelo
// teste de paridade `server/test/condition-catalog-parity.test.js`.
const conditionIdValueSchema = z.enum(CONDITION_IDS)
const conditionCreateSchema = z.strictObject({
  conditionId: conditionIdValueSchema,
  level: z.number().int().min(1).max(6).nullish(),
  duration: z.string().trim().min(1).max(40).nullish(),
  // MEL-19/FE-11: retry idempotente da aplicação da condição.
  requestId: requestIdSchema.optional(),
})

function parseBody(schema, body) {
  const result = schema.safeParse(body ?? {})
  return result.success ? result.data : null
}

function combatErrorReply(reply, error) {
  if (!(error instanceof CombatError)) return null
  if (error.code === 'NO_ACTIVE_COMBAT') return reply.code(404).send({ error: 'combat_not_found' })
  if (error.code === 'COMBATANT_NOT_FOUND') return reply.code(404).send({ error: 'not_found' })
  if (error.code === 'COMBAT_ACTIVE') return reply.code(409).send({ error: 'combat_active' })
  if (error.code === 'NO_COMBATANTS') return reply.code(409).send({ error: 'no_combatants' })
  if (error.code === 'NO_CHARACTERS') return reply.code(409).send({ error: 'no_characters' })
  if (error.code === 'NO_LINKED_COMBATANTS')
    return reply.code(409).send({ error: 'no_linked_combatants' })
  if (error.code === 'CHARACTER_NOT_FOUND')
    return reply.code(404).send({ error: 'character_not_found' })
  if (error.code === 'CONDITION_NOT_FOUND')
    return reply.code(404).send({ error: 'condition_not_found' })
  return null
}

export default async function combatRoutes(app, { ctx }) {
  const { db, rng, pushNotifier } = ctx

  // PU4 (Web Push): aviso "e sua vez" para o dono do personagem do combatente
  // atual, depois do commit e best-effort. O despachante decide (combatente
  // avulso, ator, online, prefs, dedupe por combate/rodada/combatente).
  function notifyTurn(campaignId, actorUserId, combat) {
    pushNotifier?.notifyCombatTurn({ campaignId, actorUserId, combat })
  }

  app.get(
    '/api/campaigns/:campaignId/combat',
    { preHandler: [requireAuth(db), requireMember(db)] },
    async (request, reply) => {
      const { campaignId } = request.params
      const combat = getActiveCombat(db, campaignId)
      // MEL-23/BE-08: ETag/Last-Modified da sessão ativa (Header) e GET
      // condicional. Sem combate ativo não há versão a anunciar.
      if (combat) {
        if (sendNotModified(request, reply, combat.updatedAt)) return reply
        applyVersionHeaders(reply, combat.updatedAt)
      }
      return { combat }
    },
  )

  app.post(
    '/api/campaigns/:campaignId/combat',
    { preHandler: [requireAuth(db), requireGm(db)], bodyLimit: 65536 },
    async (request, reply) => {
      const { campaignId } = request.params
      const data = parseBody(combatCreateSchema, request.body)
      if (!data) return reply.code(400).send({ error: 'invalid_input' })

      // MEL-19/FE-11: retry idempotente — mesmo geste, mesmo combate,
      // sem segundo `created` no feed (e sem 409 enganoso).
      const requestId = resolveRequestId(request)
      if (requestId) {
        const existing = db
          .prepare(
            `SELECT id FROM combat_sessions
             WHERE campaign_id = ? AND created_by = ? AND request_id = ?`,
          )
          .get(campaignId, request.user.id, requestId)
        if (existing) {
          const combat = getActiveCombat(db, campaignId)
          const createdEvent = db
            .prepare(
              `SELECT id FROM events
               WHERE campaign_id = ? AND type = 'combat'
                 AND json_extract(payload_json, '$.requestId') = ?
               ORDER BY id ASC LIMIT 1`,
            )
            .get(campaignId, requestId)
          return reply.code(200).send({
            combat,
            event: createdEvent ? getEventById(db, createdEvent.id) : null,
          })
        }
      }

      const now = new Date()
      const create = db.transaction(() => {
        const combat = createCombat(db, campaignId, request.user.id, {
          title: data.title,
          now,
          requestId,
        })
        const event = appendEvent(db, {
          campaignId,
          type: 'combat',
          visibility: 'public',
          actorUserId: request.user.id,
          payload: {
            combatId: combat.id,
            action: 'created',
            title: combat.title,
            ...(requestId ? { requestId } : {}),
          },
          now,
        })
        return { combat, event }
      })
      let result
      try {
        result = create.immediate()
      } catch (error) {
        const mapped = combatErrorReply(reply, error)
        if (mapped) return mapped
        throw error
      }
      app.hub.publish(result.event)
      notifyTurn(campaignId, request.user.id, result.combat)
      return reply.code(201).send(result)
    },
  )

  // AR-11/C2 (B3): iniciar combate a partir das fichas — sessão + N
  // combatentes vinculados com iniciativa rolada no servidor, numa
  // transação só (ou tudo, ou nada: sem sessão órfã). Eventos públicos:
  // `created` (com `fromSheets: true` + contagem) e um `combatant_added`
  // por ficha carregando a auditoria do dado (`die` bruto, `modifier`,
  // `initiative` total) — cada rolagem visível no feed (aceite B3) sem
  // evento `roll` gm invisível. Idempotência: segunda chamada com
  // combate ativo -> 409 combat_active, nada duplicado.
  app.post(
    '/api/campaigns/:campaignId/combat/from-sheets',
    { preHandler: [requireAuth(db), requireGm(db)], bodyLimit: 65536 },
    async (request, reply) => {
      const { campaignId } = request.params
      const data = parseBody(fromSheetsSchema, request.body)
      if (!data) return reply.code(400).send({ error: 'invalid_input' })

      // MEL-19/FE-11: retry idempotente — mesmo geste, mesmo combate.
      // Sem isto, o 409 combat_active do retry seria lido como erro novo.
      const requestId = resolveRequestId(request)
      if (requestId) {
        const existing = db
          .prepare(
            `SELECT id FROM combat_sessions
             WHERE campaign_id = ? AND created_by = ? AND request_id = ?`,
          )
          .get(campaignId, request.user.id, requestId)
        if (existing) {
          const createdEvent = db
            .prepare(
              `SELECT id FROM events
               WHERE campaign_id = ? AND type = 'combat'
                 AND json_extract(payload_json, '$.requestId') = ?
                 AND json_extract(payload_json, '$.fromSheets') = 1
               ORDER BY id ASC LIMIT 1`,
            )
            .get(campaignId, requestId)
          const rolledRows = db
            .prepare(
              `SELECT id, character_id AS characterId, name, initiative
               FROM combatants WHERE combat_session_id = ? ORDER BY position ASC`,
            )
            .all(existing.id)
          return reply.code(200).send({
            combat: getActiveCombat(db, campaignId),
            rolled: rolledRows.map((row) => ({
              combatantId: row.id,
              characterId: row.characterId,
              name: row.name,
              initiative: row.initiative,
            })),
            event: createdEvent ? getEventById(db, createdEvent.id) : null,
          })
        }
      }

      const now = new Date()
      const start = db.transaction(() => {
        const { combat, rolled } = startCombatFromSheets(
          db,
          campaignId,
          request.user.id,
          { title: data.title, characterIds: data.characterIds, rng, now, requestId },
        )
        const events = [
          appendEvent(db, {
            campaignId,
            type: 'combat',
            visibility: 'public',
            actorUserId: request.user.id,
            payload: {
              combatId: combat.id,
              action: 'created',
              title: combat.title,
              fromSheets: true,
              combatantCount: rolled.length,
              ...(requestId ? { requestId } : {}),
            },
            now,
          }),
        ]
        for (const entry of rolled) {
          events.push(
            appendEvent(db, {
              campaignId,
              type: 'combat',
              visibility: 'public',
              actorUserId: request.user.id,
              payload: {
                combatId: combat.id,
                action: 'combatant_added',
                combatantId: entry.combatantId,
                name: entry.name,
                initiative: entry.initiative,
                characterId: entry.characterId,
                die: entry.die,
                modifier: entry.modifier,
              },
              now,
            }),
          )
        }
        return { combat, rolled, events }
      })
      let result
      try {
        result = start.immediate()
      } catch (error) {
        const mapped = combatErrorReply(reply, error)
        if (mapped) return mapped
        throw error
      }
      for (const event of result.events) app.hub.publish(event)
      notifyTurn(campaignId, request.user.id, result.combat)
      return reply
        .code(201)
        .send({ combat: result.combat, rolled: result.rolled, event: result.events[0] })
    },
  )

  // AR-11/C2 (B3/T7): rolar a iniciativa de todos os vinculados de uma
  // vez (lote no servidor). Um `combatant_updated` por combatente com a
  // auditoria (`die`/`modifier`) — o turno atual é preservado (o domínio
  // recalcula `current_turn` pelo combatente, como no PATCH).
  app.post(
    '/api/campaigns/:campaignId/combat/roll-initiatives',
    { preHandler: [requireAuth(db), requireGm(db)], bodyLimit: 65536 },
    async (request, reply) => {
      const { campaignId } = request.params
      if (!getActiveCombat(db, campaignId)) {
        return reply.code(404).send({ error: 'combat_not_found' })
      }

      const data = parseBody(rollInitiativesSchema, request.body)
      if (!data) return reply.code(400).send({ error: 'invalid_input' })

      // MEL-19/FE-11: retry idempotente do lote — a segunda chamada com o
      // mesmo id devolve o lote já rolado (eventos originais) sem rolar
      // de novo. Sem id (chamadas legadas), o lote roda como sempre.
      const requestId = resolveRequestId(request)
      if (requestId) {
        const existing = db
          .prepare(
            `SELECT id FROM events
             WHERE campaign_id = ? AND actor_user_id = ? AND type = 'combat'
               AND json_extract(payload_json, '$.requestId') = ?
               AND json_extract(payload_json, '$.action') = 'combatant_updated'
             ORDER BY id ASC`,
          )
          .all(campaignId, request.user.id, requestId)
        if (existing.length > 0) {
          const activeNow = getActiveCombat(db, campaignId)
          const events = existing.map((row) => getEventById(db, row.id)).filter(Boolean)
          const rolled = events.map((event) => ({
            combatantId: event.payload?.combatantId ?? null,
            name: event.payload?.name ?? null,
            initiative: event.payload?.initiative ?? null,
            characterId: event.payload?.characterId ?? null,
            die: event.payload?.die ?? null,
            modifier: event.payload?.modifier ?? null,
          }))
          return { combat: activeNow, rolled, events }
        }
      }

      const now = new Date()
      const rollAll = db.transaction(() => {
        const { combat, rolled } = rollInitiativesForActiveCombat(db, campaignId, { rng, now })
        const events = rolled.map((entry) =>
          appendEvent(db, {
            campaignId,
            type: 'combat',
            visibility: 'public',
            actorUserId: request.user.id,
            payload: {
              combatId: combat.id,
              action: 'combatant_updated',
              combatantId: entry.combatantId,
              name: entry.name,
              initiative: entry.initiative,
              characterId: entry.characterId,
              die: entry.die,
              modifier: entry.modifier,
              ...(requestId ? { requestId } : {}),
            },
            now,
          }),
        )
        return { combat, rolled, events }
      })
      let result
      try {
        result = rollAll.immediate()
      } catch (error) {
        const mapped = combatErrorReply(reply, error)
        if (mapped) return mapped
        throw error
      }
      for (const event of result.events) app.hub.publish(event)
      return { combat: result.combat, rolled: result.rolled, events: result.events }
    },
  )

  app.post(
    '/api/campaigns/:campaignId/combat/combatants',
    { preHandler: [requireAuth(db), requireGm(db)], bodyLimit: 65536 },
    async (request, reply) => {
      const { campaignId } = request.params
      if (!getActiveCombat(db, campaignId)) {
        return reply.code(404).send({ error: 'combat_not_found' })
      }

      const data = parseBody(combatantCreateSchema, request.body)
      if (!data) return reply.code(400).send({ error: 'invalid_input' })

      // MEL-19/FE-11: retry idempotente — combatente já existe nesta
      // sessão com este requestId: devolve o estado atual sem duplicar.
      const requestId = resolveRequestId(request)
      if (requestId) {
        const activeNow = getActiveCombat(db, campaignId)
        const existing = activeNow
          ? db
              .prepare(
                `SELECT id FROM combatants
                 WHERE combat_session_id = ? AND request_id = ?`,
              )
              .get(activeNow.id, requestId)
          : null
        if (existing) {
          const addedEvent = db
            .prepare(
              `SELECT id FROM events
               WHERE campaign_id = ? AND type = 'combat'
                 AND json_extract(payload_json, '$.requestId') = ?
                 AND json_extract(payload_json, '$.action') = 'combatant_added'
               ORDER BY id ASC LIMIT 1`,
            )
            .get(campaignId, requestId)
          return reply.code(200).send({
            combat: activeNow,
            event: addedEvent ? getEventById(db, addedEvent.id) : null,
          })
        }
      }

      const now = new Date()
      const create = db.transaction(() => {
        // AR-18/REV-M2: com vínculo e sem `name`, o domínio deriva o nome
        // da ficha (`finalName = linked ? linked.name : name`); sem vínculo
        // o zod já exigiu o nome manual acima.
        const { combat, combatant } = addCombatant(db, campaignId, {
          name: data.name ?? '',
          initiative: data.initiative,
          characterId: data.characterId ?? null,
          now,
          requestId,
        })
        const event = appendEvent(db, {
          campaignId,
          type: 'combat',
          visibility: 'public',
          actorUserId: request.user.id,
          payload: {
            combatId: combat.id,
            action: 'combatant_added',
            combatantId: combatant.id,
            name: combatant.name,
            initiative: combatant.initiative,
            ...(combatant.characterId ? { characterId: combatant.characterId } : {}),
            ...(requestId ? { requestId } : {}),
          },
          now,
        })
        return { combat, event }
      })
      let result
      try {
        result = create.immediate()
      } catch (error) {
        const mapped = combatErrorReply(reply, error)
        if (mapped) return mapped
        throw error
      }
      app.hub.publish(result.event)
      return reply.code(201).send(result)
    },
  )

  app.patch(
    '/api/campaigns/:campaignId/combat/combatants/:combatantId',
    { preHandler: [requireAuth(db), requireGm(db)], bodyLimit: 65536 },
    async (request, reply) => {
      const { campaignId, combatantId } = request.params
      const active = getActiveCombat(db, campaignId)
      if (!active) return reply.code(404).send({ error: 'combat_not_found' })
      if (!active.combatants.some((combatant) => combatant.id === combatantId)) {
        return reply.code(404).send({ error: 'not_found' })
      }

      const data = parseBody(combatantPatchSchema, request.body)
      if (!data) return reply.code(400).send({ error: 'invalid_input' })
      // MEL-23/BE-08/ARQ-06: pré-condição de versão contra o `updatedAt` da
      // sessão ativa. Divergiu → 409 com a versão/estado atuais.
      const precondition = readPrecondition(request)
      if (!preconditionMatches(precondition, active.updatedAt)) {
        return sendConflict(reply, {
          currentVersion: active.updatedAt,
          current: { combat: active },
          message: COMBAT_CONFLICT_MESSAGE,
        })
      }
      const { expectedUpdatedAt: _expected, requestId: _requestId, ...patch } = data

      const now = new Date()
      const update = db.transaction(() => {
        const { combat, combatant } = updateCombatant(db, campaignId, combatantId, patch, { now })
        const event = appendEvent(db, {
          campaignId,
          type: 'combat',
          visibility: 'public',
          actorUserId: request.user.id,
          payload: {
            combatId: combat.id,
            action: 'combatant_updated',
            combatantId: combatant.id,
            name: combatant.name,
            initiative: combatant.initiative,
            characterId: combatant.characterId ?? null,
          },
          now,
        })
        return { combat, event }
      })
      let result
      try {
        result = update.immediate()
      } catch (error) {
        const mapped = combatErrorReply(reply, error)
        if (mapped) return mapped
        throw error
      }
      app.hub.publish(result.event)
      applyVersionHeaders(reply, result.combat.updatedAt)
      return result
    },
  )

  app.delete(
    '/api/campaigns/:campaignId/combat/combatants/:combatantId',
    { preHandler: [requireAuth(db), requireGm(db)] },
    async (request, reply) => {
      const { campaignId, combatantId } = request.params
      const active = getActiveCombat(db, campaignId)
      if (!active) return reply.code(404).send({ error: 'combat_not_found' })
      if (!active.combatants.some((combatant) => combatant.id === combatantId)) {
        return reply.code(404).send({ error: 'not_found' })
      }

      const now = new Date()
      const remove = db.transaction(() => {
        const { combat } = removeCombatant(db, campaignId, combatantId, { now })
        const event = appendEvent(db, {
          campaignId,
          type: 'combat',
          visibility: 'public',
          actorUserId: request.user.id,
          payload: {
            combatId: combat.id,
            action: 'combatant_removed',
            combatantId,
          },
          now,
        })
        return { event }
      })
      let result
      try {
        result = remove.immediate()
      } catch (error) {
        const mapped = combatErrorReply(reply, error)
        if (mapped) return mapped
        throw error
      }
      app.hub.publish(result.event)
      return reply.code(204).send()
    },
  )

  // AR-12/C3 (B4/T6): condições do tracker por combatente — GM aplica/
  // remove (mesma permissão das demais mutações de combate; jogador-linha
  // própria NÃO entra: a condição da ficha é dele via ficha/AR-10, a do
  // tracker é estado da mesa). Publica `condition_added`/`condition_removed`
  // público no feed + WS, com snapshot (conditionId/label/level/duration)
  // para o histórico anunciar a mudança sem reler o combate.
  app.post(
    '/api/campaigns/:campaignId/combat/combatants/:combatantId/conditions',
    { preHandler: [requireAuth(db), requireGm(db)], bodyLimit: 65536 },
    async (request, reply) => {
      const { campaignId, combatantId } = request.params
      const active = getActiveCombat(db, campaignId)
      if (!active) return reply.code(404).send({ error: 'combat_not_found' })
      const target = active.combatants.find((combatant) => combatant.id === combatantId)
      if (!target) return reply.code(404).send({ error: 'not_found' })

      const data = parseBody(conditionCreateSchema, request.body)
      if (!data) return reply.code(400).send({ error: 'invalid_input' })

      // MEL-19/FE-11: retry idempotente — a reaplicação já é upsert no
      // domínio; o id da tentativa evita um segundo evento `condition_added`.
      const requestId = resolveRequestId(request)
      if (requestId) {
        const existing = db
          .prepare(
            `SELECT id FROM events
             WHERE campaign_id = ? AND actor_user_id = ? AND type = 'combat'
               AND json_extract(payload_json, '$.requestId') = ?
               AND json_extract(payload_json, '$.action') = 'condition_added'
             ORDER BY id ASC LIMIT 1`,
          )
          .get(campaignId, request.user.id, requestId)
        if (existing) {
          const activeNow = getActiveCombat(db, campaignId)
          const condition =
            activeNow?.combatants
              ?.find((combatant) => combatant.id === combatantId)
              ?.conditions?.find((item) => item.conditionId === data.conditionId) ?? null
          return reply.code(200).send({
            combat: activeNow,
            condition,
            event: getEventById(db, existing.id),
          })
        }
      }

      const now = new Date()
      const apply = db.transaction(() => {
        const { combat, condition } = addCombatCondition(db, campaignId, combatantId, {
          conditionId: data.conditionId,
          level: data.level ?? null,
          duration: data.duration ?? null,
          now,
        })
        const event = appendEvent(db, {
          campaignId,
          type: 'combat',
          visibility: 'public',
          actorUserId: request.user.id,
          payload: {
            combatId: combat.id,
            action: 'condition_added',
            combatantId,
            name: target.name,
            conditionId: condition.conditionId,
            label: condition.label,
            ...(condition.level !== null ? { level: condition.level } : {}),
            ...(condition.duration !== null ? { duration: condition.duration } : {}),
            ...(requestId ? { requestId } : {}),
          },
          now,
        })
        return { combat, condition, event }
      })
      let result
      try {
        result = apply.immediate()
      } catch (error) {
        const mapped = combatErrorReply(reply, error)
        if (mapped) return mapped
        throw error
      }
      app.hub.publish(result.event)
      return reply.code(201).send(result)
    },
  )

  app.delete(
    '/api/campaigns/:campaignId/combat/combatants/:combatantId/conditions/:conditionId',
    { preHandler: [requireAuth(db), requireGm(db)] },
    async (request, reply) => {
      const { campaignId, combatantId, conditionId } = request.params
      const active = getActiveCombat(db, campaignId)
      if (!active) return reply.code(404).send({ error: 'combat_not_found' })
      const target = active.combatants.find((combatant) => combatant.id === combatantId)
      if (!target) return reply.code(404).send({ error: 'not_found' })
      if (!z.enum(conditionIdValueSchema.options).safeParse(conditionId).success) {
        return reply.code(404).send({ error: 'condition_not_found' })
      }

      // MEL-19/FE-11: DELETE sem corpo — o id da tentativa vem do header
      // `x-request-id`. Retry devolve o estado atual sem segundo evento.
      const requestId = resolveRequestId(request)
      if (requestId) {
        const existing = db
          .prepare(
            `SELECT id FROM events
             WHERE campaign_id = ? AND actor_user_id = ? AND type = 'combat'
               AND json_extract(payload_json, '$.requestId') = ?
               AND json_extract(payload_json, '$.action') = 'condition_removed'
             ORDER BY id ASC LIMIT 1`,
          )
          .get(campaignId, request.user.id, requestId)
        if (existing) {
          return { combat: active, condition: null, event: getEventById(db, existing.id) }
        }
      }

      const now = new Date()
      const remove = db.transaction(() => {
        const { combat, condition } = removeCombatCondition(
          db,
          campaignId,
          combatantId,
          conditionId,
          { now },
        )
        const event = appendEvent(db, {
          campaignId,
          type: 'combat',
          visibility: 'public',
          actorUserId: request.user.id,
          payload: {
            combatId: combat.id,
            action: 'condition_removed',
            combatantId,
            name: target.name,
            conditionId: condition.conditionId,
            label: condition.label,
            ...(condition.level !== null ? { level: condition.level } : {}),
            ...(condition.duration !== null ? { duration: condition.duration } : {}),
            ...(requestId ? { requestId } : {}),
          },
          now,
        })
        return { combat, condition, event }
      })
      let result
      try {
        result = remove.immediate()
      } catch (error) {
        const mapped = combatErrorReply(reply, error)
        if (mapped) return mapped
        throw error
      }
      app.hub.publish(result.event)
      return result
    },
  )

  app.post(
    '/api/campaigns/:campaignId/combat/advance',
    { preHandler: [requireAuth(db), requireGm(db)], bodyLimit: 65536 },
    async (request, reply) => {
      const { campaignId } = request.params
      if (!getActiveCombat(db, campaignId)) {
        return reply.code(404).send({ error: 'combat_not_found' })
      }

      const data = parseBody(advanceSchema, request.body)
      if (!data) return reply.code(400).send({ error: 'invalid_input' })
      const direction = data.direction ?? 'next'

      // MEL-19/FE-11: retry idempotente do avanço — o MESMO gesto não anda
      // o turno duas vezes; devolve o estado já avançado + o evento original.
      const requestId = resolveRequestId(request)
      if (requestId) {
        const existing = db
          .prepare(
            `SELECT id FROM events
             WHERE campaign_id = ? AND actor_user_id = ? AND type = 'combat'
               AND json_extract(payload_json, '$.requestId') = ?
               AND json_extract(payload_json, '$.action') IN ('turn_advanced', 'turn_retreated')
             ORDER BY id ASC LIMIT 1`,
          )
          .get(campaignId, request.user.id, requestId)
        if (existing) {
          return {
            combat: getActiveCombat(db, campaignId),
            event: getEventById(db, existing.id),
          }
        }
      }

      const now = new Date()
      const advance = db.transaction(() => {
        const { combat, changed } = advanceTurn(db, campaignId, direction, { now })
        if (!changed) return { combat, event: null }
        const event = appendEvent(db, {
          campaignId,
          type: 'combat',
          visibility: 'public',
          actorUserId: request.user.id,
          payload: {
            combatId: combat.id,
            action: direction === 'next' ? 'turn_advanced' : 'turn_retreated',
            round: combat.round,
            currentTurn: combat.currentTurn,
            currentCombatantId: combat.currentCombatantId,
            ...(requestId ? { requestId } : {}),
          },
          now,
        })
        return { combat, event }
      })
      let result
      try {
        result = advance.immediate()
      } catch (error) {
        const mapped = combatErrorReply(reply, error)
        if (mapped) return mapped
        throw error
      }
      if (result.event) app.hub.publish(result.event)
      if (result.event) notifyTurn(campaignId, request.user.id, result.combat)
      return result
    },
  )

  // Fase B (ADR-0013) — pular turno (escapatória do GM no turno do caído):
  // mesma aritmética de `advance` next, sem cobrar teste de morte; evento
  // `combat` com action 'turn_skipped'. Idempotente só com requestId
  // prefixado `skip-` (índice parcial da migração 013).
  app.post(
    '/api/campaigns/:campaignId/combat/skip-turn',
    { preHandler: [requireAuth(db), requireGm(db)], bodyLimit: 65536 },
    async (request, reply) => {
      const { campaignId } = request.params
      if (!getActiveCombat(db, campaignId)) {
        return reply.code(404).send({ error: 'combat_not_found' })
      }
      const data = parseBody(skipTurnSchema, request.body)
      if (!data) return reply.code(400).send({ error: 'invalid_input' })
      const requestId = data.requestId ?? null

      if (requestId) {
        const existing = db
          .prepare(
            `SELECT id FROM events
             WHERE campaign_id = ? AND actor_user_id = ? AND type = 'combat' AND request_id = ?
             ORDER BY id ASC LIMIT 1`,
          )
          .get(campaignId, request.user.id, requestId)
        if (existing) {
          return {
            combat: getActiveCombat(db, campaignId),
            event: getEventById(db, existing.id),
          }
        }
      }

      const now = new Date()
      const skip = db.transaction(() => {
        const { combat, skippedCombatantId, skippedName } = skipTurn(db, campaignId, { now })
        const event = appendEvent(db, {
          campaignId,
          type: 'combat',
          visibility: 'public',
          actorUserId: request.user.id,
          payload: {
            combatId: combat.id,
            action: 'turn_skipped',
            skippedCombatantId,
            skippedName,
            round: combat.round,
            currentTurn: combat.currentTurn,
            currentCombatantId: combat.currentCombatantId,
            ...(requestId ? { requestId } : {}),
          },
          requestId,
          now,
        })
        return { combat, event }
      })
      let result
      try {
        result = skip.immediate()
      } catch (error) {
        const mapped = combatErrorReply(reply, error)
        if (mapped) return mapped
        throw error
      }
      app.hub.publish(result.event)
      notifyTurn(campaignId, request.user.id, result.combat)
      return result
    },
  )

  app.post(
    '/api/campaigns/:campaignId/combat/end',
    { preHandler: [requireAuth(db), requireGm(db)] },
    async (request, reply) => {
      const { campaignId } = request.params
      // MEL-19/FE-11: retry idempotente do encerramento — se este geste já
      // encerrou um combate, devolve o evento original em vez de 404.
      const requestId = resolveRequestId(request)
      if (requestId) {
        const existing = db
          .prepare(
            `SELECT id FROM events
             WHERE campaign_id = ? AND actor_user_id = ? AND type = 'combat'
               AND json_extract(payload_json, '$.requestId') = ?
               AND json_extract(payload_json, '$.action') = 'ended'
             ORDER BY id ASC LIMIT 1`,
          )
          .get(campaignId, request.user.id, requestId)
        if (existing) {
          const event = getEventById(db, existing.id)
          return { combat: null, event }
        }
      }

      const now = new Date()
      const end = db.transaction(() => {
        const { combat } = endCombat(db, campaignId, { now })
        const event = appendEvent(db, {
          campaignId,
          type: 'combat',
          visibility: 'public',
          actorUserId: request.user.id,
          payload: {
            combatId: combat.id,
            action: 'ended',
            title: combat.title,
            ...(requestId ? { requestId } : {}),
          },
          now,
        })
        return { combat, event }
      })
      let result
      try {
        result = end.immediate()
      } catch (error) {
        const mapped = combatErrorReply(reply, error)
        if (mapped) return mapped
        throw error
      }
      app.hub.publish(result.event)
      return result
    },
  )
}
