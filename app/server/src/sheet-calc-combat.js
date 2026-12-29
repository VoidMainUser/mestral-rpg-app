import { sumAdjustments } from './sheet-calc-base.js'

const DIE_MAX = { d6: 6, d8: 8, d10: 10, d12: 12 }
const HIT_DICE = ['d6', 'd8', 'd10', 'd12']

function signed(value) {
  return value >= 0 ? `+${value}` : `-${Math.abs(value)}`
}

function doubleDice(damageDice) {
  const [count, sides] = damageDice.split('d')
  return `${Number(count) * 2}d${sides}`
}

function computeArmorClass(sheet, base) {
  if (sheet.overrides.ac !== null) {
    const override = sheet.overrides.ac
    return {
      value: override,
      origin: 'manual',
      breakdown: {
        source: 'override',
        base: override,
        dexApplied: 0,
        shieldBonus: 0,
        adjustments: 0,
        override,
      },
    }
  }

  const armor = sheet.inventory.find((item) => item.equipped && item.armor?.kind === 'armor') ?? null
  const shieldBonus = sheet.inventory.reduce(
    (sum, item) => (item.equipped && item.armor?.kind === 'shield' ? sum + item.armor.bonus : sum),
    0,
  )
  const adjustments = sumAdjustments(sheet.adjustments, 'ac')
  const dexMod = base.abilities.dex.modifier.value

  if (armor) {
    const dexCap = armor.armor.dexCap
    const dexApplied = dexCap === null ? dexMod : Math.min(dexMod, dexCap)
    return {
      value: armor.armor.base + dexApplied + shieldBonus + adjustments,
      origin: 'calculated',
      breakdown: {
        source: 'armor',
        base: armor.armor.base,
        dexApplied,
        shieldBonus,
        adjustments,
        override: null,
      },
    }
  }

  return {
    value: 10 + dexMod + shieldBonus + adjustments,
    origin: 'calculated',
    breakdown: {
      source: 'unarmored',
      base: 10,
      dexApplied: dexMod,
      shieldBonus,
      adjustments,
      override: null,
    },
  }
}

export function computeHitPoints(sheet, base) {
  const conMod = base.abilities.con.modifier.value
  let max = 0
  let firstLevel = true
  for (const cls of sheet.identity.classes) {
    const die = DIE_MAX[cls.hitDie]
    for (let index = 0; index < cls.level; index += 1) {
      if (firstLevel) {
        max += Math.max(1, die + conMod)
        firstLevel = false
      } else {
        max += Math.max(1, Math.floor(die / 2) + 1 + conMod)
      }
    }
  }
  const maxValue =
    sheet.overrides.hpMax !== null
      ? { value: sheet.overrides.hpMax, origin: 'manual' }
      : { value: max, origin: 'calculated' }

  const totals = { d6: 0, d8: 0, d10: 0, d12: 0 }
  for (const cls of sheet.identity.classes) {
    totals[cls.hitDie] += cls.level
  }
  const hitDice = {}
  for (const die of HIT_DICE) {
    const total = totals[die]
    const used = sheet.hp.hitDiceUsed[die]
    hitDice[die] = { total, used, remaining: total - used }
  }

  let deathState = 'dying'
  if (base.exhaustion.level >= 6) deathState = 'dead'
  else if (sheet.hp.current > 0) deathState = 'conscious'
  else if (sheet.hp.deathSaves.failures >= 3) deathState = 'dead'
  else if (sheet.hp.deathSaves.successes >= 3) deathState = 'stable'

  return {
    max: maxValue,
    current: sheet.hp.current,
    temp: sheet.hp.temp,
    hitDice,
    deathState,
  }
}

function computeAttacks(sheet, base) {
  const proficiency = base.proficiencyBonus.value
  const attackAdjustments = sumAdjustments(sheet.adjustments, 'attack')
  const damageAdjustments = sumAdjustments(sheet.adjustments, 'damage')
  return sheet.attacks.map((attack) => {
    const abilityMod = base.abilities[attack.ability].modifier.value
    const attackBase =
      abilityMod +
      (attack.proficient ? proficiency : 0) +
      attackAdjustments +
      base.exhaustion.d20Penalty
    const attackBonus =
      attack.attackBonusOverride !== null
        ? { value: attack.attackBonusOverride, origin: 'manual' }
        : { value: attackBase, origin: 'calculated' }

    let damageAbilityMod = 0
    if (attack.damageAbility === 'auto') damageAbilityMod = abilityMod
    else if (attack.damageAbility !== 'none') {
      damageAbilityMod = base.abilities[attack.damageAbility].modifier.value
    }
    const damageBase = damageAbilityMod + damageAdjustments
    const damageBonus =
      attack.damageBonusOverride !== null
        ? { value: attack.damageBonusOverride, origin: 'manual' }
        : { value: damageBase, origin: 'calculated' }

    return {
      id: attack.id,
      name: attack.name,
      attackBonus,
      damageBonus,
      attackExpression: `1d20${signed(attackBonus.value)}`,
      damageExpression: `${attack.damageDice}${signed(damageBonus.value)}`,
      criticalExpression: `${doubleDice(attack.damageDice)}${signed(damageBonus.value)}`,
      mastery: attack.mastery,
    }
  })
}

export function computeCombat(sheet, base) {
  return {
    ac: computeArmorClass(sheet, base),
    hp: computeHitPoints(sheet, base),
    attacks: computeAttacks(sheet, base),
  }
}
