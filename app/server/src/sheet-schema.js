import { z } from 'zod'
import { ABILITIES, MASTERY_IDS, SHEET_CONDITION_IDS, SKILL_IDS } from './srd2024.js'

export const SHEET_SCHEMA_VERSION = 1

export const LIMITS = {
  classes: 4,
  inventory: 100,
  attacks: 20,
  spells: 100,
  features: 50,
  resources: 30,
  adjustments: 30,
  conditions: 14,
}

const HIT_DICE = ['d6', 'd8', 'd10', 'd12']
const SKILL_LEVELS = ['none', 'proficient', 'expertise']
const ADJUSTMENT_TARGETS = [
  'ac',
  'attack',
  'damage',
  'initiative',
  'passivePerception',
  'save',
  'skill',
  'speed',
]
const SPELL_LEVEL_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9']
const DAMAGE_DICE_PATTERN = /^([1-9]|10)d(4|6|8|10|12)$/

const abilityScore = z.number().int().min(1).max(30)

const classSchema = z
  .object({
    name: z.string().max(40),
    level: z.number().int().min(1).max(20),
    hitDie: z.enum(HIT_DICE),
    subclass: z.string().max(60).nullable(),
  })
  .strict()
  .refine((value) => !value.subclass || value.subclass.trim() === '' || value.level >= 3, {
    message: 'Subclasse exige nível 3 ou mais nesta classe',
    path: ['subclass'],
  })

const abilityBonusSchema = z
  .object({
    str: z.number().int().min(1).max(2).optional(),
    dex: z.number().int().min(1).max(2).optional(),
    con: z.number().int().min(1).max(2).optional(),
    int: z.number().int().min(1).max(2).optional(),
    wis: z.number().int().min(1).max(2).optional(),
    cha: z.number().int().min(1).max(2).optional(),
  })
  .strict()
  .refine(
    (bonuses) => {
      const values = Object.values(bonuses)
      if (values.length === 0) return true
      if (values.length === 2) {
        const sorted = [...values].sort((a, b) => a - b)
        return sorted[0] === 1 && sorted[1] === 2
      }
      if (values.length === 3) {
        return values.every((value) => value === 1)
      }
      return false
    },
    { message: 'Bônus de antecedente deve ser vazio, +2/+1 ou +1/+1/+1 em atributos distintos' },
  )

const backgroundSchema = z
  .object({
    name: z.string().max(80),
    originFeat: z.string().max(80),
    abilityBonuses: abilityBonusSchema,
  })
  .strict()

const identitySchema = z
  .object({
    classes: z.array(classSchema).min(1).max(LIMITS.classes),
    species: z.string().max(80),
    background: backgroundSchema,
    speed: z.number().int().min(0).max(120),
  })
  .strict()
  .refine(
    (identity) => {
      const total = identity.classes.reduce((sum, item) => sum + item.level, 0)
      return total >= 1 && total <= 20
    },
    { message: 'Nível total deve ficar entre 1 e 20', path: ['classes'] },
  )

const abilitiesSchema = z
  .object({
    str: abilityScore,
    dex: abilityScore,
    con: abilityScore,
    int: abilityScore,
    wis: abilityScore,
    cha: abilityScore,
  })
  .strict()

const savesSchema = z
  .object(Object.fromEntries(ABILITIES.map((ability) => [ability, z.boolean()])))
  .strict()

const skillsSchema = z
  .object(Object.fromEntries(SKILL_IDS.map((id) => [id, z.enum(SKILL_LEVELS)])))
  .strict()

const proficienciesSchema = z
  .object({
    saves: savesSchema,
    skills: skillsSchema,
  })
  .strict()

const hitDiceUsedSchema = z
  .object({
    d6: z.number().int().min(0).max(99),
    d8: z.number().int().min(0).max(99),
    d10: z.number().int().min(0).max(99),
    d12: z.number().int().min(0).max(99),
  })
  .strict()

const deathSavesSchema = z
  .object({
    successes: z.number().int().min(0).max(3),
    failures: z.number().int().min(0).max(3),
  })
  .strict()

const hpSchema = z
  .object({
    current: z.number().int().min(0).max(999),
    temp: z.number().int().min(0).max(999),
    hitDiceUsed: hitDiceUsedSchema,
    deathSaves: deathSavesSchema,
  })
  .strict()

const armorSchema = z.discriminatedUnion('kind', [
  z
    .object({
      kind: z.literal('armor'),
      base: z.number().int().min(10).max(21),
      dexCap: z.number().int().min(0).max(10).nullable(),
    })
    .strict(),
  z
    .object({
      kind: z.literal('shield'),
      bonus: z.number().int().min(1).max(5),
    })
    .strict(),
])

const inventoryItemSchema = z
  .object({
    id: z.string().min(1).max(64),
    name: z.string().min(1).max(80),
    quantity: z.number().int().min(1).max(999),
    weight: z.number().finite().min(0).max(9999),
    equipped: z.boolean(),
    notes: z.string().max(300),
    armor: armorSchema.nullable(),
  })
  .strict()

const inventorySchema = z
  .array(inventoryItemSchema)
  .max(LIMITS.inventory)
  .refine(
    (items) => items.filter((item) => item.equipped && item.armor?.kind === 'armor').length <= 1,
    { message: 'No máximo uma armadura equipada' },
  )
  .refine(
    (items) => items.filter((item) => item.equipped && item.armor?.kind === 'shield').length <= 1,
    { message: 'No máximo um escudo equipado' },
  )

const attackSchema = z
  .object({
    id: z.string().min(1).max(64),
    name: z.string().min(1).max(80),
    ability: z.enum(ABILITIES),
    proficient: z.boolean(),
    damageDice: z.string().regex(DAMAGE_DICE_PATTERN),
    damageAbility: z.enum(['auto', 'none', ...ABILITIES]),
    attackBonusOverride: z.number().int().min(-50).max(100).nullable(),
    damageBonusOverride: z.number().int().min(-50).max(100).nullable(),
    mastery: z.enum(MASTERY_IDS).nullable(),
    notes: z.string().max(300),
  })
  .strict()

const slotsUsedSchema = z
  .object(
    Object.fromEntries(
      SPELL_LEVEL_KEYS.map((level) => [level, z.number().int().min(0).max(9)]),
    ),
  )
  .strict()

const spellSchema = z
  .object({
    id: z.string().min(1).max(64),
    name: z.string().min(1).max(80),
    level: z.number().int().min(0).max(9),
    prepared: z.boolean(),
    notes: z.string().max(300),
  })
  .strict()
  .refine((spell) => spell.level !== 0 || spell.prepared === false, {
    message: 'Truque (nível 0) não pode ser preparado',
    path: ['prepared'],
  })

const spellcastingSchema = z
  .object({
    ability: z.enum(['none', ...ABILITIES]),
    slotsUsed: slotsUsedSchema,
    spells: z.array(spellSchema).max(LIMITS.spells),
  })
  .strict()

const featureSchema = z
  .object({
    id: z.string().min(1).max(64),
    name: z.string().min(1).max(80),
    description: z.string().max(2000),
  })
  .strict()

const resourceSchema = z
  .object({
    id: z.string().min(1).max(64),
    name: z.string().min(1).max(80),
    max: z.number().int().min(1).max(99),
    used: z.number().int().min(0).max(99),
    recharge: z.enum(['short', 'long', 'none']),
    notes: z.string().max(300),
  })
  .strict()
  .refine((resource) => resource.used <= resource.max, {
    message: 'Usos do recurso não podem exceder o máximo',
    path: ['used'],
  })

const conditionsSchema = z
  .array(z.enum(SHEET_CONDITION_IDS))
  .max(LIMITS.conditions)
  .refine((items) => new Set(items).size === items.length, {
    message: 'Condições não podem repetir',
  })

const concentrationSchema = z
  .object({
    active: z.boolean(),
    spell: z.string().max(80),
  })
  .strict()
  .refine((value) => !value.active || value.spell.trim().length > 0, {
    message: 'Concentração ativa exige o nome da magia',
    path: ['spell'],
  })

const adjustmentSchema = z
  .object({
    id: z.string().min(1).max(64),
    label: z.string().min(1).max(80),
    target: z.enum(ADJUSTMENT_TARGETS),
    key: z.string().max(64).nullable(),
    value: z.number().int().min(-20).max(20),
  })
  .strict()
  .superRefine((adjustment, ctx) => {
    if (adjustment.target === 'save') {
      if (!ABILITIES.includes(adjustment.key)) {
        ctx.addIssue({
          code: 'custom',
          message: 'Ajuste de salvaguarda exige key de habilidade',
          path: ['key'],
        })
      }
    } else if (adjustment.target === 'skill') {
      if (!SKILL_IDS.includes(adjustment.key)) {
        ctx.addIssue({
          code: 'custom',
          message: 'Ajuste de perícia exige key de perícia',
          path: ['key'],
        })
      }
    } else if (adjustment.key !== null) {
      ctx.addIssue({
        code: 'custom',
        message: 'Ajuste deste alvo não aceita key',
        path: ['key'],
      })
    }
  })

const slotMaxSchema = z
  .object(
    Object.fromEntries(
      SPELL_LEVEL_KEYS.map((level) => [level, z.number().int().min(0).max(9)]),
    ),
  )
  .strict()

const overridesSchema = z
  .object({
    ac: z.number().int().min(0).max(50).nullable(),
    hpMax: z.number().int().min(1).max(999).nullable(),
    initiative: z.number().int().min(-50).max(100).nullable(),
    passivePerception: z.number().int().min(-50).max(200).nullable(),
    speed: z.number().int().min(0).max(500).nullable(),
    preparedLimit: z.number().int().min(0).max(100).nullable(),
    slotMax: slotMaxSchema.nullable(),
  })
  .strict()

export const sheetSchema = z
  .object({
    schemaVersion: z.literal(SHEET_SCHEMA_VERSION),
    identity: identitySchema,
    abilities: abilitiesSchema,
    proficiencies: proficienciesSchema,
    hp: hpSchema,
    inventory: inventorySchema,
    attacks: z.array(attackSchema).max(LIMITS.attacks),
    spellcasting: spellcastingSchema,
    features: z.array(featureSchema).max(LIMITS.features),
    resources: z.array(resourceSchema).max(LIMITS.resources),
    conditions: conditionsSchema,
    exhaustion: z.number().int().min(0).max(6),
    concentration: concentrationSchema,
    adjustments: z.array(adjustmentSchema).max(LIMITS.adjustments),
    overrides: overridesSchema,
    notes: z.string().max(4000),
  })
  .strict()
  .superRefine((sheet, ctx) => {
    const totals = { d6: 0, d8: 0, d10: 0, d12: 0 }
    for (const cls of sheet.identity.classes) {
      totals[cls.hitDie] += cls.level
    }
    for (const die of HIT_DICE) {
      const used = sheet.hp.hitDiceUsed[die]
      if (used > totals[die]) {
        ctx.addIssue({
          code: 'custom',
          message: `Dados de vida ${die} gastos (${used}) excedem o total (${totals[die]})`,
          path: ['hp', 'hitDiceUsed', die],
        })
      }
    }
  })

// UX-03: ficha nova nasce com PV cheios, não "Morrendo". O valor é o PV máximo
// calculado do modelo padrão (nível 1, dado d8, CON 10 → 8 + mod 0 = 8); o
// teste de contrato garante que defaultSheet().hp.current == derived.hp.max.
const DEFAULT_HP_MAX = 8

export function defaultSheet() {
  return {
    schemaVersion: SHEET_SCHEMA_VERSION,
    identity: {
      classes: [{ name: '', level: 1, hitDie: 'd8', subclass: null }],
      species: '',
      background: { name: '', originFeat: '', abilityBonuses: {} },
      speed: 30,
    },
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    proficiencies: {
      saves: { str: false, dex: false, con: false, int: false, wis: false, cha: false },
      skills: {
        acrobatics: 'none',
        'animal-handling': 'none',
        arcana: 'none',
        athletics: 'none',
        deception: 'none',
        history: 'none',
        insight: 'none',
        intimidation: 'none',
        investigation: 'none',
        medicine: 'none',
        nature: 'none',
        perception: 'none',
        performance: 'none',
        persuasion: 'none',
        religion: 'none',
        'sleight-of-hand': 'none',
        stealth: 'none',
        survival: 'none',
      },
    },
    hp: {
      current: DEFAULT_HP_MAX,
      temp: 0,
      hitDiceUsed: { d6: 0, d8: 0, d10: 0, d12: 0 },
      deathSaves: { successes: 0, failures: 0 },
    },
    inventory: [],
    attacks: [],
    spellcasting: {
      ability: 'none',
      slotsUsed: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 },
      spells: [],
    },
    features: [],
    resources: [],
    conditions: [],
    exhaustion: 0,
    concentration: { active: false, spell: '' },
    adjustments: [],
    overrides: {
      ac: null,
      hpMax: null,
      initiative: null,
      passivePerception: null,
      speed: null,
      preparedLimit: null,
      slotMax: null,
    },
    notes: '',
  }
}

export function validateSheet(input) {
  return sheetSchema.safeParse(input)
}

const ISSUE_TYPE_LABELS = {
  string: 'texto',
  number: 'número',
  int: 'número inteiro',
  boolean: 'booleano',
  object: 'objeto',
  array: 'lista',
  null: 'nulo',
}

function pluralize(count, singular, plural) {
  return `${count} ${count === 1 ? singular : plural}`
}

export function describeSheetIssue(issue) {
  if (!issue || typeof issue !== 'object') return 'Valor inválido.'
  if (issue.code === 'custom') return issue.message || 'Valor inválido.'
  if (issue.code === 'unrecognized_keys') {
    const keys = Array.isArray(issue.keys) ? issue.keys.join(', ') : ''
    return keys ? `Chave desconhecida: ${keys}` : 'Chave desconhecida.'
  }
  if (issue.code === 'invalid_type') {
    const expected = ISSUE_TYPE_LABELS[issue.expected] ?? issue.expected ?? 'valor válido'
    if (typeof issue.message === 'string' && issue.message.includes('received undefined')) {
      return 'Campo obrigatório.'
    }
    return `Valor inválido: esperado ${expected}.`
  }
  if (issue.code === 'too_big' || issue.code === 'too_small') {
    const bound = issue.code === 'too_big' ? issue.maximum : issue.minimum
    const comparator = issue.code === 'too_big' ? 'no máximo' : 'pelo menos'
    if (issue.origin === 'string') {
      return `Texto deve ter ${comparator} ${pluralize(bound, 'caractere', 'caracteres')}.`
    }
    if (issue.origin === 'array') {
      return `Lista deve ter ${comparator} ${pluralize(bound, 'item', 'itens')}.`
    }
    return `Valor deve ser ${comparator} ${bound}.`
  }
  if (issue.code === 'invalid_value') {
    const values = Array.isArray(issue.values) ? issue.values : []
    if (values.length === 1) return `Valor deve ser ${String(values[0])}.`
    if (values.length > 0) return `Valor inválido: use ${values.map(String).join(', ')}.`
    return 'Valor inválido.'
  }
  if (issue.code === 'invalid_union') {
    const options = Array.isArray(issue.options) ? issue.options : []
    if (options.length > 0) return `Valor inválido: esperado ${options.map(String).join(' ou ')}.`
    return 'Valor inválido.'
  }
  if (issue.code === 'invalid_format') return 'Formato inválido.'
  if (issue.message) return issue.message
  return 'Valor inválido.'
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function mergeSection(base, raw, nestedKeys = []) {
  if (!isPlainObject(raw)) return base
  const merged = { ...base, ...raw }
  for (const key of nestedKeys) {
    if (Object.hasOwn(raw, key) && isPlainObject(raw[key])) {
      merged[key] = { ...base[key], ...raw[key] }
    }
  }
  return merged
}

export function normalizeSheet(raw) {
  const fallback = defaultSheet()
  try {
    let source = raw
    if (typeof source === 'string') {
      source = JSON.parse(source)
    }
    if (!isPlainObject(source)) return fallback
    const merged = {
      ...fallback,
      ...source,
      identity: mergeSection(fallback.identity, source.identity, ['background']),
      abilities: mergeSection(fallback.abilities, source.abilities),
      proficiencies: mergeSection(fallback.proficiencies, source.proficiencies, ['saves', 'skills']),
      hp: mergeSection(fallback.hp, source.hp, ['hitDiceUsed', 'deathSaves']),
      spellcasting: mergeSection(fallback.spellcasting, source.spellcasting, ['slotsUsed']),
      concentration: mergeSection(fallback.concentration, source.concentration),
      overrides: mergeSection(fallback.overrides, source.overrides),
    }
    const result = sheetSchema.safeParse(merged)
    return result.success ? result.data : fallback
  } catch {
    return fallback
  }
}
