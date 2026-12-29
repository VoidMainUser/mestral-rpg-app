import { z } from 'zod'
import { requireAuth } from '../auth.js'
import { authorizeCampaignMember } from '../access.js'
import { describeSheetIssue, sheetSchema } from '../sheet-schema.js'
import { deriveSheet } from '../sheet-calc.js'
import { canEditCharacter, getCharacterSheet, saveCharacterSheet } from '../sheets.js'
import { appendEvent } from '../events.js'
import { buildHpEventPayload } from '../hp.js'
import { requestIdSchema } from '../request-id.js'
import {
  applyVersionHeaders,
  preconditionMatches,
  readPrecondition,
  sendConflict,
  sendNotModified,
} from '../concurrency.js'

// MEL-23/BE-08/ARQ-06: `expectedUpdatedAt` e `requestId` são metadados de
// pré-condição/idempotência — o documento continua estrito em `sheet`.
const sheetEnvelopeSchema = z
  .object({
    sheet: sheetSchema,
    // Pré-condição alternativa ao header `If-Match` (mesmo valor de
    // `character.updatedAt` devolvido no GET).
    expectedUpdatedAt: z.string().trim().min(1).max(64).optional(),
    // FE-11/MEL-19: o cliente envia `requestId` no corpo de toda escrita;
    // o envelope da ficha precisa aceitá-lo (antes caía em 400).
    requestId: requestIdSchema.optional(),
  })
  .strict()

function toSheetResponse(record) {
  return {
    character: record.character,
    sheet: record.sheet,
    derived: deriveSheet(record.sheet),
  }
}

const CONFLICT_MESSAGE =
  'A ficha foi alterada por outra pessoa depois da sua última leitura. Recarregue a versão atual e refaça a alteração.'

export default async function sheetRoutes(app, { ctx }) {
  const { db } = ctx

  app.get(
    '/api/characters/:characterId/sheet',
    { preHandler: requireAuth(db) },
    async (request, reply) => {
      const record = getCharacterSheet(db, request.params.characterId)
      if (
        !record ||
        !authorizeCampaignMember(db, record.character.campaignId, request.user.id).allowed
      ) {
        return reply.code(404).send({ error: 'not_found' })
      }
      const version = record.character.updatedAt
      if (sendNotModified(request, reply, version)) return reply
      applyVersionHeaders(reply, version)
      return toSheetResponse(record)
    },
  )

  app.put(
    '/api/characters/:characterId/sheet',
    { preHandler: requireAuth(db), bodyLimit: 65536 },
    async (request, reply) => {
      const record = getCharacterSheet(db, request.params.characterId)
      if (!record || !canEditCharacter(db, record.character, request.user.id)) {
        return reply.code(404).send({ error: 'not_found' })
      }
      const parsed = sheetEnvelopeSchema.safeParse(request.body ?? {})
      if (!parsed.success) {
        const issues = parsed.error.issues.slice(0, 50).map((issue) => {
          const rawPath = issue.path.map((segment) => String(segment))
          const path = rawPath[0] === 'sheet' ? rawPath.slice(1) : rawPath
          return { path, message: describeSheetIssue(issue) }
        })
        return reply.code(400).send({ error: 'invalid_input', issues })
      }
      // MEL-23/BE-08/ARQ-06: escrita com pré-condição de versão (If-Match ou
      // expectedUpdatedAt). Divergiu → 409 com a versão/estado atuais; a
      // edição concorrente nunca é apagada em silêncio. Sem pré-condição, o
      // comportamento legado (último escreveu vence) segue valendo.
      const precondition = readPrecondition(request)
      if (!preconditionMatches(precondition, record.character.updatedAt)) {
        return sendConflict(reply, {
          currentVersion: record.character.updatedAt,
          current: toSheetResponse(record),
          message: CONFLICT_MESSAGE,
        })
      }
      // MEL-15/UX-01: o save anuncia PV alterado no histórico (feed público
      // + WS) — o dano/cura rápido (tracker e leitura da ficha) persiste
      // pelo mesmo PUT, então o rastro nasce aqui, uma vez só, com os PV
      // de/para EFETIVOS. Salvar sem mexer nos PV não gera evento.
      const beforeHp = record.sheet.hp?.current
      const afterHp = parsed.data.sheet.hp?.current
      const now = new Date()
      const updated = saveCharacterSheet(db, record.character.id, parsed.data.sheet)
      if (
        typeof beforeHp === 'number' &&
        typeof afterHp === 'number' &&
        beforeHp !== afterHp
      ) {
        const derived = deriveSheet(updated.sheet)
        const event = appendEvent(db, {
          campaignId: record.character.campaignId,
          type: 'hp',
          visibility: 'public',
          actorUserId: request.user.id,
          // Fase B (ADR-0013): hp event estendido (deathSaves + cause);
          // request_id continua NULL neste caminho (idempotencia e a do
          // save da ficha) — modelo-dados.md §5.
          payload: buildHpEventPayload({
            character: updated.character,
            sheet: updated.sheet,
            derived,
            before: beforeHp,
            after: afterHp,
            cause: 'sheet_save',
          }),
          now,
        })
        app.hub.publish(event)
      }
      applyVersionHeaders(reply, updated.character.updatedAt)
      return toSheetResponse(updated)
    },
  )
}
