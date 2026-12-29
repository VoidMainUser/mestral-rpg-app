import { describe, expect, it } from 'vitest'
import { DiceError, parseExpression, rollExpression } from '../src/dice.js'

describe('dados — gramatica e determinismo', () => {
  it('2d20kh1 mantem o maior e marca kept (vantagem)', () => {
    const values = [4, 17]
    const result = rollExpression('2d20kh1', { rng: () => values.shift() })
    expect(result.expression).toBe('2d20kh1')
    expect(result.groups[0].keep).toBe('kh')
    expect(result.groups[0].dice).toEqual([
      { sides: 20, value: 4, kept: false },
      { sides: 20, value: 17, kept: true },
    ])
    expect(result.total).toBe(17)
  })

  it('2d20kl1 mantem o menor (desvantagem)', () => {
    const values = [19, 3]
    const result = rollExpression('2d20kl1', { rng: () => values.shift() })
    expect(result.groups[0].keep).toBe('kl')
    expect(result.groups[0].dice[0].kept).toBe(false)
    expect(result.groups[0].dice[1].kept).toBe(true)
    expect(result.total).toBe(3)
  })

  it('1d20 puro nao marca keep e soma o modificador', () => {
    const result = rollExpression('1d20+3', { rng: () => 12 })
    expect(result.groups[0].keep).toBeNull()
    expect(result.groups[0].dice[0].kept).toBe(true)
    expect(result.total).toBe(15)
  })

  it('mesma sequencia de rng produz o mesmo resultado (deterministico)', () => {
    const seq = [5, 11, 2, 8]
    const seq2 = [5, 11, 2, 8]
    const a = rollExpression('2d20kh1+1d6+2', { rng: () => seq.shift() })
    const b = rollExpression('2d20kh1+1d6+2', { rng: () => seq2.shift() })
    expect(a).toEqual(b)
    expect(a.total).toBe(11 + 2 + 2)
  })

  it('expressoes invalidas lancam DiceError', () => {
    for (const expr of ['', '2d7', '0d6', '101d6', 'd', 'abc', '1d20+', '2d20kh3']) {
      expect(() => rollExpression(expr)).toThrow(DiceError)
    }
    expect(() => parseExpression(101)).toThrow(DiceError)
  })

  it('limite de 200 dados no total', () => {
    expect(() => parseExpression('100d6+100d6+1d6')).toThrow(DiceError)
  })
})
