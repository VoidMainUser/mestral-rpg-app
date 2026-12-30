// Validação do formato público `mestral-campaign`.
//
// - v1 (histórica): formato original da Fase 5; continua aceita na importação
//   e é normalizada para a forma canônica v2 com defaults vazios
//   (`portrait: null`, `tags: []`, `position: 0`, `conditions: []`).
// - v2 (corrente): acrescenta `characters[].portrait` (referência opaca
//   {mime,size,sha256} ou null), `notes[].tags`/`notes[].position` e
//   `combats[].combatants[].conditions` ({conditionId,label,summary,level,
//   duration,createdAt,updatedAt}).
//
// Todo objeto é `strictObject` (campo extra = INVALID_EXPORT) e as coleções
// têm tetos explícitos (CAMPAIGN_TRANSFER_LIMITS), os mesmos do export.

import { z } from 'zod'
import { CAMPAIGN_EXPORT_FORMAT, CAMPAIGN_TRANSFER_LIMITS, TransferError } from './format.js'
import { RULESET_IDS, isKnownRuleset } from '../rulesets/index.js'

const dateTimeSchema = z.string().datetime({ offset: true })
const jsonObjectSchema = z.record(z.string(), z.unknown())
const emailSchema = z.string().trim().toLowerCase().email().max(254)
const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/

function isValidDateOnly(value) {
  if (!DATE_ONLY_RE.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

const sessionDateSchema = z.string().regex(DATE_ONLY_RE).refine(isValidDateOnly)

// ARQ-08/MEL-29: o sistema aceito vem do registry de rulesets (hoje só
// `dnd5e-2024`), não de um literal solto. O formato de dados/transfer v1/v2
// não muda: o valor persistido continua sendo o id do ruleset.
const campaignSchema = z.strictObject({
  name: z.string().trim().min(1).max(120),
  system: z.enum(RULESET_IDS),
  status: z.enum(['active', 'archived']),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
})

const memberSchema = z.strictObject({
  email: emailSchema,
  name: z.string().trim().min(1).max(120),
  role: z.enum(['gm', 'player']),
})

const characterBaseShape = {
  ownerEmail: emailSchema,
  name: z.string().trim().min(1).max(80),
  sheet: jsonObjectSchema,
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
}

const characterV1Schema = z.strictObject(characterBaseShape)

const portraitSchema = z.strictObject({
  mime: z.enum(['image/png', 'image/jpeg', 'image/webp']),
  size: z.number().int().min(1).max(2 * 1024 * 1024),
  sha256: z.string().regex(/^[0-9a-f]{64}$/),
})

const characterV2Schema = z.strictObject({
  ...characterBaseShape,
  portrait: portraitSchema.nullable(),
})

const noteBaseShape = {
  sessionIndex: z.number().int().min(0).nullable(),
  title: z.string().trim().min(1).max(120),
  body: z.string().max(20000),
  visibility: z.enum(['gm_only', 'public']),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
}

const noteV1Schema = z.strictObject(noteBaseShape)

const noteV2Schema = z.strictObject({
  ...noteBaseShape,
  tags: z.array(z.string().min(1).max(30)).max(10),
  position: z.number().int().min(0).max(9999),
})

const sessionSchema = z.strictObject({
  title: z.string().trim().min(1).max(120),
  date: sessionDateSchema,
  summary: z.string().max(20000),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
})

const conditionSchema = z.strictObject({
  conditionId: z.string().trim().min(1).max(64),
  label: z.string().trim().min(1).max(120),
  summary: z.string().max(500),
  level: z.number().int().min(1).max(6).nullable(),
  duration: z.string().min(1).max(40).nullable(),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
})

const combatantBaseShape = {
  name: z.string().trim().min(1).max(80),
  initiative: z.number().int().min(-99).max(999),
  position: z.number().int().min(0),
  // AR-10: vínculo por nome (resolvido na importação); ausente/null = manual.
  characterName: z.string().trim().min(1).max(80).nullable().optional(),
}

const combatantV1Schema = z.strictObject(combatantBaseShape)

const combatantV2Schema = z.strictObject({
  ...combatantBaseShape,
  conditions: z.array(conditionSchema).max(CAMPAIGN_TRANSFER_LIMITS.conditionsPerCombatant),
})

const combatBaseShape = {
  title: z.string().trim().min(1).max(120),
  status: z.enum(['active', 'ended']),
  round: z.number().int().min(1),
  currentTurn: z.number().int().min(0),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
  endedAt: dateTimeSchema.nullable(),
}

const combatV1Schema = z.strictObject({
  ...combatBaseShape,
  combatants: z.array(combatantV1Schema).max(CAMPAIGN_TRANSFER_LIMITS.combatantsPerCombat),
})

const combatV2Schema = z.strictObject({
  ...combatBaseShape,
  combatants: z.array(combatantV2Schema).max(CAMPAIGN_TRANSFER_LIMITS.combatantsPerCombat),
})

const statblockSchema = z.strictObject({
  name: z.string().trim().min(1).max(120),
  data: jsonObjectSchema,
  fields: z.array(z.string().min(1).max(64)).max(64),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
})

const eventSchema = z
  .strictObject({
    // F7/BF: `death_save` (migração 013/ADR-0013) incluído no enum — o export
    // da própria campanha com evento de morte volta a ser importável.
    type: z.enum([
      'message',
      'roll',
      'note',
      'session',
      'combat',
      'whisper',
      'handout',
      'hp',
      'death_save',
    ]),
    visibility: z.enum(['public', 'gm', 'whisper']),
    actorEmail: emailSchema.nullable(),
    payload: jsonObjectSchema,
    createdAt: dateTimeSchema,
  })
  .superRefine((event, ctx) => {
    if (event.type !== 'death_save') return
    // Payload mínimo do teste de morte / marcação manual (death.js): id e
    // nome do personagem + desfecho.
    const required = ['characterId', 'characterName', 'outcome']
    for (const field of required) {
      const value = event.payload[field]
      if (typeof value !== 'string' || value.trim() === '') {
        ctx.addIssue({
          code: 'custom',
          path: ['payload', field],
          message: `death_save requer ${field}`,
        })
      }
    }
  })

const limits = CAMPAIGN_TRANSFER_LIMITS

function refineCommon(value, ctx, { requireConditions }) {
  const seenEmails = new Set()
  value.members.forEach((member, index) => {
    const email = member.email.toLowerCase()
    if (seenEmails.has(email)) {
      ctx.addIssue({
        code: 'custom',
        path: ['members', index, 'email'],
        message: 'email duplicado',
      })
    }
    seenEmails.add(email)
  })
  if (value.combats.filter((combat) => combat.status === 'active').length > 1) {
    ctx.addIssue({
      code: 'custom',
      path: ['combats'],
      message: 'mais de um combate ativo',
    })
  }
  value.notes.forEach((note, index) => {
    if (note.sessionIndex !== null && note.sessionIndex >= value.sessions.length) {
      ctx.addIssue({
        code: 'custom',
        path: ['notes', index, 'sessionIndex'],
        message: 'sessionIndex fora da lista de sessões',
      })
    }
  })
  if (!requireConditions) return
  value.combats.forEach((combat, combatIndex) => {
    combat.combatants.forEach((combatant, combatantIndex) => {
      const seenConditions = new Set()
      combatant.conditions.forEach((condition, conditionIndex) => {
        if (seenConditions.has(condition.conditionId)) {
          ctx.addIssue({
            code: 'custom',
            path: ['combats', combatIndex, 'combatants', combatantIndex, 'conditions', conditionIndex],
            message: 'condição duplicada no combatente',
          })
        }
        seenConditions.add(condition.conditionId)
      })
    })
  })
}

const campaignExportV1Schema = z
  .strictObject({
    format: z.literal(CAMPAIGN_EXPORT_FORMAT),
    schemaVersion: z.literal(1),
    exportedAt: dateTimeSchema,
    campaign: campaignSchema,
    members: z.array(memberSchema).max(limits.members),
    characters: z.array(characterV1Schema).max(limits.characters),
    notes: z.array(noteV1Schema).max(limits.notes),
    sessions: z.array(sessionSchema).max(limits.sessions),
    combats: z.array(combatV1Schema).max(limits.combats),
    statblocks: z.array(statblockSchema).max(limits.statblocks),
    events: z.array(eventSchema).max(limits.events),
  })
  .superRefine((value, ctx) => refineCommon(value, ctx, { requireConditions: false }))

const campaignExportV2Schema = z
  .strictObject({
    format: z.literal(CAMPAIGN_EXPORT_FORMAT),
    schemaVersion: z.literal(2),
    exportedAt: dateTimeSchema,
    campaign: campaignSchema,
    members: z.array(memberSchema).max(limits.members),
    characters: z.array(characterV2Schema).max(limits.characters),
    notes: z.array(noteV2Schema).max(limits.notes),
    sessions: z.array(sessionSchema).max(limits.sessions),
    combats: z.array(combatV2Schema).max(limits.combats),
    statblocks: z.array(statblockSchema).max(limits.statblocks),
    events: z.array(eventSchema).max(limits.events),
  })
  .superRefine((value, ctx) => refineCommon(value, ctx, { requireConditions: true }))

const campaignExportSchema = z.discriminatedUnion('schemaVersion', [
  campaignExportV1Schema,
  campaignExportV2Schema,
])

// Devolve sempre a forma canônica v2 (v1 recebe defaults vazios).
export function parseCampaignImport(payload) {
  // ARQ-08/MEL-29: sistema desconhecido falha com motivo legível no
  // `detail` (o código público segue INVALID_EXPORT → HTTP 400
  // `invalid_input`, contrato atual da rota de importação).
  const system = payload?.campaign?.system
  if (typeof system === 'string' && !isKnownRuleset(system)) {
    throw new TransferError(
      'INVALID_EXPORT',
      `sistema desconhecido: ${system.slice(0, 60)} (suportados: ${RULESET_IDS.join(', ')})`,
    )
  }
  const parsed = campaignExportSchema.safeParse(payload)
  if (!parsed.success) throw new TransferError('INVALID_EXPORT')
  const data = parsed.data
  if (data.schemaVersion === 2) return data
  return {
    ...data,
    schemaVersion: 2,
    characters: data.characters.map((character) => ({ ...character, portrait: null })),
    notes: data.notes.map((note) => ({ ...note, tags: [], position: 0 })),
    combats: data.combats.map((combat) => ({
      ...combat,
      combatants: combat.combatants.map((combatant) => ({ ...combatant, conditions: [] })),
    })),
  }
}
