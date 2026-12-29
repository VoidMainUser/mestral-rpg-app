import { describe, expect, it } from 'vitest'
import { applyHpOperation } from '../src/hp.js'

function hpState({ current = 10, temp = 0, successes = 0, failures = 0 } = {}) {
  return { current, temp, deathSaves: { successes, failures } }
}

describe('hp.js — dano, cura e PV temporario (5e 2024)', () => {
  it('temp substitui hp.temp e nao mexe em current/contadores', () => {
    const out = applyHpOperation(hpState({ current: 7, temp: 3 }), { op: 'temp', amount: 5, max: 12 })
    expect(out).toEqual({ current: 7, temp: 5, successes: 0, failures: 0, instantDeath: false })
  })

  it('dano absorve PV temporario antes de reduzir current', () => {
    const out = applyHpOperation(hpState({ current: 10, temp: 4 }), { op: 'damage', amount: 6, max: 10 })
    expect(out.current).toBe(8)
    expect(out.temp).toBe(0)
    expect(out.successes).toBe(0)
    expect(out.failures).toBe(0)
    expect(out.instantDeath).toBe(false)
  })

  it('dano que leva a 0 PV deixa dying com contadores intactos', () => {
    const out = applyHpOperation(hpState({ current: 5 }), { op: 'damage', amount: 5, max: 12 })
    expect(out).toMatchObject({ current: 0, successes: 0, failures: 0, instantDeath: false })
    const out2 = applyHpOperation(hpState({ current: 3 }), { op: 'damage', amount: 9, max: 12 })
    expect(out2).toMatchObject({ current: 0, successes: 0, failures: 0, instantDeath: false })
  })

  it('excedente >= PV maximo a partir de PV > 0: morte imediata (3 falhas)', () => {
    const out = applyHpOperation(hpState({ current: 5 }), { op: 'damage', amount: 17, max: 12 })
    // leftover = 17 - 5 = 12 >= 12
    expect(out).toMatchObject({ current: 0, failures: 3, instantDeath: true })
    expect(out.successes).toBe(0)
  })

  it('dano em 0 PV: +1 falha; critico = +2 falhas; 3 falhas fecha', () => {
    expect(applyHpOperation(hpState({ current: 0 }), { op: 'damage', amount: 3, max: 12 })).toMatchObject({
      current: 0,
      failures: 1,
      instantDeath: false,
    })
    expect(
      applyHpOperation(hpState({ current: 0, failures: 1 }), {
        op: 'damage',
        amount: 3,
        critical: true,
        max: 12,
      }),
    ).toMatchObject({ current: 0, failures: 3, instantDeath: false })
  })

  it('dano em 0 PV com dano >= PV maximo: morte imediata sem contar falhas intermediarias', () => {
    const out = applyHpOperation(hpState({ current: 0, failures: 0 }), {
      op: 'damage',
      amount: 12,
      max: 12,
    })
    expect(out).toMatchObject({ current: 0, failures: 3, instantDeath: true })
  })

  it('dano em estavel zera successes e volta a dying com falha', () => {
    const out = applyHpOperation(
      hpState({ current: 0, successes: 3, failures: 0 }),
      { op: 'damage', amount: 2, max: 12 },
    )
    expect(out).toMatchObject({ current: 0, successes: 0, failures: 1 })
  })

  it('cura: limita ao max e zera contadores quando current > 0', () => {
    const out = applyHpOperation(
      hpState({ current: 0, successes: 2, failures: 1 }),
      { op: 'heal', amount: 5, max: 12 },
    )
    expect(out).toEqual({ current: 5, temp: 0, successes: 0, failures: 0, instantDeath: false })
    const capped = applyHpOperation(hpState({ current: 10 }), { op: 'heal', amount: 9, max: 12 })
    expect(capped.current).toBe(12)
  })

  it('cura em estavel volta consciente e zera contadores', () => {
    const out = applyHpOperation(
      hpState({ current: 0, successes: 3, failures: 0 }),
      { op: 'heal', amount: 1, max: 12 },
    )
    expect(out).toMatchObject({ current: 1, successes: 0, failures: 0 })
  })
})
