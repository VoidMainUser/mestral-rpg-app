import { ABILITIES, SKILLS } from './srd2024.js'

function signed(value) {
  return value >= 0 ? `+${value}` : `-${Math.abs(value)}`
}

export function abilityModifier(score) {
  return Math.floor((score - 10) / 2)
}

export function proficiencyBonusForLevel(level) {
  return 2 + Math.floor((level - 1) / 4)
}

export function sumAdjustments(adjustments, target, key = null) {
  let total = 0
  for (const adjustment of adjustments ?? []) {
    if (adjustment.target !== target) continue
    if (key !== null && adjustment.key !== key) continue
    total += adjustment.value
  }
  return total
}

export function computeBase(sheet) {
  const level = sheet.identity.classes.reduce((sum, cls) => sum + cls.level, 0)
  const proficiency = proficiencyBonusForLevel(level)
  const exhaustionLevel = sheet.exhaustion
  const exhaustion = {
    level: exhaustionLevel,
    d20Penalty: 0 - 2 * exhaustionLevel,
    speedPenalty: 0 - 5 * exhaustionLevel,
    dead: exhaustionLevel >= 6,
  }

  const abilities = {}
  for (const ability of ABILITIES) {
    const score = sheet.abilities[ability]
    abilities[ability] = {
      score,
      modifier: { value: abilityModifier(score), origin: 'calculated' },
    }
  }

  const skills = {}
  for (const skill of SKILLS) {
    const proficiencyLevel = sheet.proficiencies.skills[skill.id]
    let proficiencyPart = 0
    if (proficiencyLevel === 'expertise') proficiencyPart = 2 * proficiency
    else if (proficiencyLevel === 'proficient') proficiencyPart = proficiency
    const value =
      abilities[skill.ability].modifier.value +
      proficiencyPart +
      sumAdjustments(sheet.adjustments, 'skill', skill.id) +
      exhaustion.d20Penalty
    skills[skill.id] = {
      id: skill.id,
      label: skill.label,
      ability: skill.ability,
      proficiency: proficiencyLevel,
      bonus: { value, origin: 'calculated' },
      expression: `1d20${signed(value)}`,
    }
  }

  const saves = {}
  for (const ability of ABILITIES) {
    const proficient = sheet.proficiencies.saves[ability]
    const value =
      abilities[ability].modifier.value +
      (proficient ? proficiency : 0) +
      sumAdjustments(sheet.adjustments, 'save', ability) +
      exhaustion.d20Penalty
    saves[ability] = {
      ability,
      proficient,
      bonus: { value, origin: 'calculated' },
      expression: `1d20${signed(value)}`,
    }
  }

  let initiativeValue =
    abilities.dex.modifier.value +
    sumAdjustments(sheet.adjustments, 'initiative') +
    exhaustion.d20Penalty
  let initiativeOrigin = 'calculated'
  if (sheet.overrides.initiative !== null) {
    initiativeValue = sheet.overrides.initiative
    initiativeOrigin = 'manual'
  }
  const initiative = {
    value: initiativeValue,
    origin: initiativeOrigin,
    expression: `1d20${signed(initiativeValue)}`,
  }

  let passiveValue =
    10 + skills.perception.bonus.value + sumAdjustments(sheet.adjustments, 'passivePerception')
  let passiveOrigin = 'calculated'
  if (sheet.overrides.passivePerception !== null) {
    passiveValue = sheet.overrides.passivePerception
    passiveOrigin = 'manual'
  }
  const passivePerception = { value: passiveValue, origin: passiveOrigin }

  let speedValue = Math.max(
    0,
    sheet.identity.speed - 5 * exhaustionLevel + sumAdjustments(sheet.adjustments, 'speed'),
  )
  let speedOrigin = 'calculated'
  if (sheet.overrides.speed !== null) {
    speedValue = sheet.overrides.speed
    speedOrigin = 'manual'
  }
  const speed = { value: speedValue, origin: speedOrigin }

  return {
    level,
    proficiencyBonus: { value: proficiency, origin: 'calculated' },
    exhaustion,
    abilities,
    skills,
    saves,
    initiative,
    passivePerception,
    speed,
  }
}
