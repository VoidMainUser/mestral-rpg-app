import { CONDITIONS, PREPARED_FORMULA_KEYS, classKeyFromName } from './srd2024.js'
import { abilityModifier } from './sheet-calc-base.js'
import { spellSlotsForClass } from './spell-slots.js'

const SPELL_LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9]
const DC_NOTE = 'CD 10 ou metade do dano sofrido, o que for maior'

function resolveSlotMax(sheet, classes) {
  if (sheet.overrides.slotMax !== null) {
    const override = sheet.overrides.slotMax
    return {
      max: SPELL_LEVELS.map((level) => override[String(level)]),
      auto: false,
      origin: 'manual',
    }
  }
  if (classes.length === 1) {
    const table = spellSlotsForClass(classes[0].name, classes[0].level)
    if (table.kind !== null) {
      return { max: table.slots, auto: true, origin: 'calculated' }
    }
  }
  return { max: SPELL_LEVELS.map(() => 0), auto: false, origin: 'calculated' }
}

export function computeMagic(sheet) {
  const classes = sheet.identity.classes
  const { max, auto, origin } = resolveSlotMax(sheet, classes)

  const slots = SPELL_LEVELS.map((level, index) => {
    const used = sheet.spellcasting.slotsUsed[String(level)]
    const levelMax = max[index]
    return { level, max: levelMax, used, remaining: Math.max(0, levelMax - used) }
  })

  const preparedCount = sheet.spellcasting.spells.filter(
    (spell) => spell.level > 0 && spell.prepared,
  ).length
  let limit = null
  if (sheet.overrides.preparedLimit !== null) {
    limit = { value: sheet.overrides.preparedLimit, origin: 'manual' }
  } else if (classes.length === 1) {
    const key = classKeyFromName(classes[0].name)
    const ability = sheet.spellcasting.ability
    if (PREPARED_FORMULA_KEYS.includes(key) && ability !== 'none') {
      limit = {
        value: Math.max(1, abilityModifier(sheet.abilities[ability]) + classes[0].level),
        origin: 'calculated',
      }
    }
  }

  const resources = sheet.resources.map((resource) => ({
    id: resource.id,
    name: resource.name,
    max: resource.max,
    used: resource.used,
    remaining: resource.max - resource.used,
    recharge: resource.recharge,
  }))

  const conditions = []
  for (const id of sheet.conditions) {
    const condition = CONDITIONS.find((entry) => entry.id === id)
    if (condition) {
      conditions.push({ id: condition.id, label: condition.label, summary: condition.summary })
    }
  }

  return {
    spellcasting: {
      ability: sheet.spellcasting.ability === 'none' ? null : sheet.spellcasting.ability,
      auto,
      origin,
      slotsRecoverOnShortRest:
        classes.length === 1 && classKeyFromName(classes[0].name) === 'bruxo',
      slots,
      prepared: { count: preparedCount, limit },
    },
    resources,
    conditions,
    concentration: {
      active: sheet.concentration.active,
      spell: sheet.concentration.spell,
      dcNote: DC_NOTE,
    },
  }
}
