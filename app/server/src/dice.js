import { randomInt } from 'node:crypto'

export const ALLOWED_SIDES = [4, 6, 8, 10, 12, 20, 100]

const MAX_EXPRESSION_LENGTH = 200
const MAX_DICE_PER_GROUP = 100
const MAX_DICE_TOTAL = 200
const TERM_PATTERN = /^(\d{1,3})?d(\d{1,3})(?:(kh|kl)(\d{1,3}))?$/
const MODIFIER_PATTERN = /([+-])(\d{1,4})$/

/**
 * Grupo analisado da expressão: `count` dados de `sides` lados, com
 * manutenção opcional (`kh`/`kl` + quantidade) — gramática do servidor.
 * @typedef {object} DiceGroup
 * @property {number} count
 * @property {number} sides
 * @property {'kh'|'kl'|null} keep
 * @property {number|null} keepCount
 *
 * @typedef {object} ParsedExpression
 * @property {string} expression
 * @property {DiceGroup[]} groups
 * @property {number} modifier
 *
 * @typedef {object} RolledDie
 * @property {number} sides
 * @property {number} value
 * @property {boolean} kept
 *
 * @typedef {object} RolledGroup
 * @property {number} count
 * @property {number} sides
 * @property {'kh'|'kl'|null} keep
 * @property {number|null} keepCount
 * @property {RolledDie[]} dice
 * @property {number} subtotal
 *
 * Fonte de aleatoriedade injetável (testes usam versão determinística).
 * @typedef {(sides: number) => number} DiceRng
 */

export class DiceError extends Error {
  constructor(message = 'notação de dados inválida') {
    super(message)
    this.name = 'DiceError'
    this.code = 'INVALID_NOTATION'
  }
}

/**
 * @param {number} sides
 * @returns {number}
 */
export function cryptoRng(sides) {
  return randomInt(1, sides + 1)
}

/**
 * @param {unknown} expression
 * @returns {ParsedExpression}
 */
export function parseExpression(expression) {
  if (typeof expression !== 'string') {
    throw new DiceError('expressão precisa ser texto')
  }
  const trimmed = expression.trim()
  if (trimmed.length < 1 || trimmed.length > MAX_EXPRESSION_LENGTH) {
    throw new DiceError('expressão deve ter entre 1 e 200 caracteres')
  }

  let body = trimmed
  let modifier = 0
  const modifierMatch = MODIFIER_PATTERN.exec(trimmed)
  if (modifierMatch) {
    const value = Number.parseInt(modifierMatch[2], 10)
    modifier = modifierMatch[1] === '-' ? -value : value
    if (modifier === 0) modifier = 0
    body = trimmed.slice(0, modifierMatch.index)
  }
  if (body === '') {
    throw new DiceError('expressão sem termo de dados')
  }

  /** @type {DiceGroup[]} */ const groups = []
  let totalDice = 0
  for (const term of body.split('+')) {
    const match = TERM_PATTERN.exec(term)
    if (!match) {
      throw new DiceError(`termo inválido: ${term}`)
    }
    const count = match[1] === undefined ? 1 : Number.parseInt(match[1], 10)
    const sides = Number.parseInt(match[2], 10)
    const keep = match[3] === 'kh' || match[3] === 'kl' ? match[3] : null
    const keepCount = match[3] === undefined ? null : Number.parseInt(match[4], 10)

    if (count < 1 || count > MAX_DICE_PER_GROUP) {
      throw new DiceError('quantidade de dados fora de 1..100')
    }
    if (!ALLOWED_SIDES.includes(sides)) {
      throw new DiceError(`lado não permitido: d${sides}`)
    }
    if (keep !== null && keepCount !== null && (keepCount < 1 || keepCount > count)) {
      throw new DiceError('quantidade mantida fora de 1..N')
    }
    totalDice += count
    if (totalDice > MAX_DICE_TOTAL) {
      throw new DiceError('total de dados acima de 200')
    }
    groups.push({ count, sides, keep, keepCount })
  }

  return { expression: trimmed, groups, modifier }
}

/**
 * @param {RolledDie[]} dice
 * @param {'kh'|'kl'} keep
 * @returns {{index: number, value: number}[]}
 */
function sortIndexes(dice, keep) {
  return dice
    .map((die, index) => ({ index, value: die.value }))
    .sort((a, b) => {
      if (a.value !== b.value) return keep === 'kh' ? b.value - a.value : a.value - b.value
      return a.index - b.index
    })
}

/**
 * @param {unknown} expression
 * @param {{rng?: DiceRng}} [options]
 * @returns {{expression: string, groups: RolledGroup[], modifier: number, total: number}}
 */
export function rollExpression(expression, { rng = cryptoRng } = {}) {
  const parsed = parseExpression(expression)
  const groups = parsed.groups.map((group) => {
    /** @type {RolledDie[]} */ const dice = []
    for (let index = 0; index < group.count; index += 1) {
      const value = rng(group.sides)
      if (!Number.isInteger(value) || value < 1 || value > group.sides) {
        throw new Error(`rng devolveu valor fora de 1..${group.sides}: ${String(value)}`)
      }
      dice.push({ sides: group.sides, value, kept: true })
    }
    if (group.keep !== null) {
      const keepCount = group.keepCount ?? 0
      const keptIndexes = new Set(
        sortIndexes(dice, group.keep)
          .slice(0, keepCount)
          .map((entry) => entry.index),
      )
      dice.forEach((die, index) => {
        die.kept = keptIndexes.has(index)
      })
    }
    const subtotal = dice.reduce((sum, die) => (die.kept ? sum + die.value : sum), 0)
    return {
      count: group.count,
      sides: group.sides,
      keep: group.keep,
      keepCount: group.keepCount,
      dice,
      subtotal,
    }
  })
  const total = groups.reduce((sum, group) => sum + group.subtotal, 0) + parsed.modifier
  return { expression: parsed.expression, groups, modifier: parsed.modifier, total }
}
