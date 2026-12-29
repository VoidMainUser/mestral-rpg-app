import { z } from 'zod'
import { isPlainObject } from './validation.js'

export const STATBLOCK_SCHEMA_VERSION = 1

export const SHAREABLE_FIELDS = Object.freeze([
  'name',
  'description',
  'ac',
  'hp',
  'hitDice',
  'speed',
  'abilities',
  'savingThrows',
  'skills',
  'senses',
  'languages',
  'challengeRating',
  'traits',
  'actions',
  'reactions',
  'legendaryActions',
  'spellcasting',
  'tags',
])

export const STATBLOCK_LIMITS = Object.freeze({
  traits: 30,
  actions: 40,
  reactions: 20,
  legendaryActions: 20,
  tags: 10,
})

const abilityScore = z.number().int().min(1).max(30)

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

const featureSchema = z
  .object({
    name: z.string().min(1).max(80),
    description: z.string().max(4000),
  })
  .strict()

export const statblockSchema = z
  .object({
    schemaVersion: z.literal(STATBLOCK_SCHEMA_VERSION),
    name: z.string().min(1).max(80),
    description: z.string().max(4000),
    ac: z.number().int().min(0).max(40),
    hp: z.number().int().min(1).max(999),
    hitDice: z.string().max(40),
    speed: z.string().max(200),
    abilities: abilitiesSchema,
    savingThrows: z.string().max(300),
    skills: z.string().max(300),
    senses: z.string().max(300),
    languages: z.string().max(300),
    challengeRating: z.string().max(10),
    traits: z.array(featureSchema).max(STATBLOCK_LIMITS.traits),
    actions: z.array(featureSchema).max(STATBLOCK_LIMITS.actions),
    reactions: z.array(featureSchema).max(STATBLOCK_LIMITS.reactions),
    legendaryActions: z.array(featureSchema).max(STATBLOCK_LIMITS.legendaryActions),
    spellcasting: z.string().max(8000),
    privateNotes: z.string().max(8000),
    tags: z.array(z.string().min(1).max(30)).max(STATBLOCK_LIMITS.tags),
  })
  .strict()

export function defaultStatblock(name = 'Novo NPC') {
  const safeName = typeof name === 'string' && name.length > 0 ? name.slice(0, 80) : 'Novo NPC'
  return {
    schemaVersion: STATBLOCK_SCHEMA_VERSION,
    name: safeName,
    description: '',
    ac: 10,
    hp: 1,
    hitDice: '',
    speed: '',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    savingThrows: '',
    skills: '',
    senses: '',
    languages: '',
    challengeRating: '',
    traits: [],
    actions: [],
    reactions: [],
    legendaryActions: [],
    spellcasting: '',
    privateNotes: '',
    tags: [],
  }
}

export function validateStatblock(input) {
  return statblockSchema.safeParse(input)
}

export function normalizeStatblock(raw) {
  const fallback = defaultStatblock()
  try {
    let source = raw
    if (typeof source === 'string') source = JSON.parse(source)
    if (!isPlainObject(source)) return fallback
    const merged = {
      ...fallback,
      ...source,
      abilities: isPlainObject(source.abilities)
        ? { ...fallback.abilities, ...source.abilities }
        : fallback.abilities,
    }
    const result = statblockSchema.safeParse(merged)
    return result.success ? result.data : fallback
  } catch {
    return fallback
  }
}

function boundedInt(value, min, max, fallback) {
  return Number.isInteger(value) && value >= min && value <= max ? value : fallback
}

function text(value, max) {
  return typeof value === 'string' ? value.slice(0, max) : ''
}

function readArmorClass(record) {
  const raw = Array.isArray(record.armor_class) ? record.armor_class[0] : record.armor_class
  if (typeof raw === 'number') return raw
  if (isPlainObject(raw) && typeof raw.value === 'number') return raw.value
  return 10
}

function formatDescription(record) {
  const sizeType = [record.size, record.type]
    .filter((part) => typeof part === 'string' && part.trim() !== '')
    .join(' ')
  const alignment = typeof record.alignment === 'string' ? record.alignment.trim() : ''
  const combined = alignment ? `${sizeType}${sizeType ? ', ' : ''}${alignment}` : sizeType
  return combined.slice(0, 4000)
}

function formatSpeed(speed) {
  if (typeof speed === 'string') return speed.slice(0, 200)
  if (!isPlainObject(speed)) return ''
  const parts = []
  for (const [key, value] of Object.entries(speed)) {
    if (value === null || value === undefined || value === '') continue
    const label = key.replace(/_/g, ' ')
    if (value === true) {
      parts.push(label)
      continue
    }
    parts.push(`${label} ${value}`)
  }
  return parts.join(', ').slice(0, 200)
}

function formatSenses(senses) {
  if (!isPlainObject(senses)) return ''
  const parts = []
  for (const [key, value] of Object.entries(senses)) {
    if (value === null || value === undefined || value === '') continue
    if (key === 'passive_perception') parts.push(`passive Perception ${value}`)
    else parts.push(`${key.replace(/_/g, ' ')} ${value}`)
  }
  return parts.join(', ').slice(0, 300)
}

const SAVE_PREFIX = 'Saving Throw: '
const SKILL_PREFIX = 'Skill: '

function formatBonus(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return ''
  return value >= 0 ? `+${value}` : String(value)
}

function titleLabel(label) {
  if (label === '') return ''
  return label.charAt(0).toUpperCase() + label.slice(1).toLowerCase()
}

function formatProficiencies(list, prefix, formatLabel) {
  if (!Array.isArray(list)) return ''
  const parts = []
  for (const item of list) {
    if (!isPlainObject(item)) continue
    const proficiency = isPlainObject(item.proficiency) ? item.proficiency : {}
    const name = typeof proficiency.name === 'string' ? proficiency.name : ''
    if (!name.startsWith(prefix)) continue
    const label = formatLabel(name.slice(prefix.length).trim())
    const bonus = formatBonus(item.value)
    if (label === '' || bonus === '') continue
    parts.push(`${label} ${bonus}`)
  }
  return parts.join(', ').slice(0, 300)
}

const FRACTIONAL_CHALLENGE = new Map([
  [0.125, '1/8'],
  [0.25, '1/4'],
  [0.5, '1/2'],
])

function formatChallengeRating(value) {
  if (FRACTIONAL_CHALLENGE.has(value)) return FRACTIONAL_CHALLENGE.get(value)
  if (typeof value === 'number' && Number.isFinite(value)) return String(value).slice(0, 10)
  if (typeof value === 'string') return value.slice(0, 10)
  return ''
}

function mapFeatures(list, limit, fallbackName) {
  if (!Array.isArray(list)) return []
  const mapped = []
  for (const item of list) {
    if (mapped.length >= limit) break
    if (!isPlainObject(item)) continue
    const rawName = typeof item.name === 'string' ? item.name.trim() : ''
    const rawDescription = item.desc ?? item.description
    mapped.push({
      name: (rawName || fallbackName).slice(0, 80),
      description: typeof rawDescription === 'string' ? rawDescription.slice(0, 4000) : '',
    })
  }
  return mapped
}

export function statblockFromMonster(record) {
  if (!isPlainObject(record)) throw new Error('statblock_monster_invalid')
  const rawName = typeof record.name === 'string' ? record.name.trim() : ''
  const name = (rawName || 'NPC').slice(0, 80)
  const candidate = {
    ...defaultStatblock(name),
    name,
    description: formatDescription(record),
    ac: boundedInt(readArmorClass(record), 0, 40, 10),
    hp: boundedInt(record.hit_points, 1, 999, 1),
    hitDice: text(record.hit_dice, 40),
    speed: formatSpeed(record.speed),
    abilities: {
      str: boundedInt(record.strength, 1, 30, 10),
      dex: boundedInt(record.dexterity, 1, 30, 10),
      con: boundedInt(record.constitution, 1, 30, 10),
      int: boundedInt(record.intelligence, 1, 30, 10),
      wis: boundedInt(record.wisdom, 1, 30, 10),
      cha: boundedInt(record.charisma, 1, 30, 10),
    },
    savingThrows: formatProficiencies(record.proficiencies, SAVE_PREFIX, titleLabel),
    skills: formatProficiencies(record.proficiencies, SKILL_PREFIX, (label) => label),
    senses: formatSenses(record.senses),
    languages: text(record.languages, 300),
    challengeRating: formatChallengeRating(record.challenge_rating),
    traits: mapFeatures(record.special_abilities, STATBLOCK_LIMITS.traits, 'Traço'),
    actions: mapFeatures(record.actions, STATBLOCK_LIMITS.actions, 'Ação'),
    reactions: mapFeatures(record.reactions, STATBLOCK_LIMITS.reactions, 'Reação'),
    legendaryActions: mapFeatures(
      record.legendary_actions,
      STATBLOCK_LIMITS.legendaryActions,
      'Ação lendária',
    ),
    spellcasting: '',
    privateNotes: '',
    tags: ['SRD 5.2.1'],
  }
  const parsed = statblockSchema.safeParse(candidate)
  if (!parsed.success) throw new Error('statblock_monster_invalid')
  return parsed.data
}

export function projectStatblock(statblock, fields) {
  const projected = {}
  if (!isPlainObject(statblock) || !Array.isArray(fields)) return projected
  const seen = new Set()
  for (const field of fields) {
    if (typeof field !== 'string' || seen.has(field)) continue
    if (!SHAREABLE_FIELDS.includes(field)) continue
    if (!Object.hasOwn(statblock, field)) continue
    const value = statblock[field]
    if (value === undefined) continue
    seen.add(field)
    projected[field] = structuredClone(value)
  }
  return projected
}
