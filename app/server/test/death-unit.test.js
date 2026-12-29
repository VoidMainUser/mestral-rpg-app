import { describe, expect, it } from 'vitest'
import { applyDeathRoll, applyManualMark, isDying } from '../src/death.js'
import { defaultSheet, normalizeSheet } from '../src/sheet-schema.js'

function hpState({ current = 0, successes = 0, failures = 0 } = {}) {
  return { current, temp: 0, deathSaves: { successes, failures } }
}

describe('death.js — regra pura do teste de morte (5e 2024)', () => {
  it('d20 = 20: sucesso critico, volta com 1 PV e zera contadores', () => {
    const out = applyDeathRoll(hpState({ current: 0, successes: 2, failures: 2 }), 20)
    expect(out).toMatchObject({
      current: 1,
      successes: 0,
      failures: 0,
      outcome: 'critical_success',
      deathState: 'conscious',
    })
  })

  it('d20 = 1: duas falhas (mesmo de 1 falha -> 3 = morto)', () => {
    expect(applyDeathRoll(hpState(), 1)).toMatchObject({
      failures: 2,
      outcome: 'critical_failure',
      deathState: 'dying',
    })
    expect(applyDeathRoll(hpState({ failures: 1 }), 1)).toMatchObject({
      failures: 3,
      outcome: 'dead',
      deathState: 'dead',
    })
  })

  it('10..19: +1 sucesso; 3 sucessos = estavel', () => {
    expect(applyDeathRoll(hpState(), 10)).toMatchObject({
      successes: 1,
      failures: 0,
      outcome: 'success',
      deathState: 'dying',
    })
    expect(applyDeathRoll(hpState({ successes: 2 }), 19)).toMatchObject({
      successes: 3,
      outcome: 'stable',
      deathState: 'stable',
    })
  })

  it('2..9: +1 falha; 3 falhas = morto', () => {
    expect(applyDeathRoll(hpState(), 2)).toMatchObject({
      failures: 1,
      outcome: 'failure',
      deathState: 'dying',
    })
    expect(applyDeathRoll(hpState({ failures: 2 }), 9)).toMatchObject({
      failures: 3,
      outcome: 'dead',
      deathState: 'dead',
    })
  })

  it('isDying exige current 0 e deathState dying (stable/dead/conscious nao)', () => {
    const build = (hp) => normalizeSheet({ ...defaultSheet(), hp: { ...defaultSheet().hp, ...hp } })
    expect(isDying(build({ current: 0, deathSaves: { successes: 0, failures: 0 } }))).toBe(true)
    expect(isDying(build({ current: 0, deathSaves: { successes: 3, failures: 0 } }))).toBe(false)
    expect(isDying(build({ current: 0, deathSaves: { successes: 0, failures: 3 } }))).toBe(false)
    expect(isDying(build({ current: 3, deathSaves: { successes: 0, failures: 0 } }))).toBe(false)
  })
})

describe('death.js — marcacao manual do GM', () => {
  it('success/failure incrementam ate 3; stable=3 sucessos; dead=3 falhas e 0 PV; dying zera', () => {
    expect(applyManualMark(hpState({ successes: 1 }), 'success')).toEqual({
      current: 0,
      successes: 2,
      failures: 0,
    })
    expect(applyManualMark(hpState({ failures: 2 }), 'failure')).toEqual({
      current: 0,
      successes: 0,
      failures: 3,
    })
    expect(applyManualMark(hpState({ successes: 1 }), 'stable')).toEqual({
      current: 0,
      successes: 3,
      failures: 0,
    })
    expect(applyManualMark(hpState({ current: 4, failures: 0 }), 'dead')).toEqual({
      current: 0,
      successes: 0,
      failures: 3,
    })
    expect(applyManualMark(hpState({ successes: 3, failures: 3 }), 'dying')).toEqual({
      current: 0,
      successes: 0,
      failures: 0,
    })
  })

  it('marca invalida lanca INVALID_MARK', () => {
    expect(() => applyManualMark(hpState(), 'explodir')).toThrowError(/INVALID_MARK/)
  })
})
