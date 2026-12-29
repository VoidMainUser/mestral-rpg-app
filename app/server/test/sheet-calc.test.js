import { describe, expect, it } from 'vitest'
import { deriveSheet } from '../src/sheet-calc.js'
import { defaultSheet, normalizeSheet } from '../src/sheet-schema.js'
import { abilityModifier, proficiencyBonusForLevel } from '../src/sheet-calc-base.js'

function withSheet(patch) {
  return normalizeSheet({ ...defaultSheet(), ...patch })
}

describe('derivados 5e 2024 (sheet-calc)', () => {
  it('ficha padrao: PV max 8, CA 10, iniciativa 0, proficiencia +2', () => {
    const sheet = defaultSheet()
    const derived = deriveSheet(sheet)
    expect(derived.hp.max.value).toBe(8)
    expect(derived.hp.current).toBe(8)
    expect(derived.hp.deathState).toBe('conscious')
    expect(derived.ac.value).toBe(10)
    expect(derived.initiative.value).toBe(0)
    expect(derived.proficiencyBonus.value).toBe(2)
    expect(derived.exhaustion.d20Penalty).toBe(0)
  })

  it('modificador de atributo e proficiencia por nivel', () => {
    expect(abilityModifier(10)).toBe(0)
    expect(abilityModifier(16)).toBe(3)
    expect(abilityModifier(8)).toBe(-1)
    expect(proficiencyBonusForLevel(1)).toBe(2)
    expect(proficiencyBonusForLevel(5)).toBe(3)
    expect(proficiencyBonusForLevel(9)).toBe(4)
  })

  it('PV maximo considera nivel, dado de vida e CON', () => {
    const sheet = withSheet({
      identity: {
        ...defaultSheet().identity,
        classes: [{ name: 'Guerreiro', level: 3, hitDie: 'd10', subclass: null }],
      },
      abilities: { ...defaultSheet().abilities, con: 16 },
    })
    const derived = deriveSheet(sheet)
    // nivel 1: 10+3=13; niveis 2-3: (5+1+3)=9 cada -> 31
    expect(derived.hp.max.value).toBe(31)
  })

  it('CA com armadura + escudo + destreza limitada', () => {
    const sheet = withSheet({
      abilities: { ...defaultSheet().abilities, dex: 16 },
      inventory: [
        {
          id: 'arm',
          name: 'Cota de malha',
          quantity: 1,
          weight: 55,
          equipped: true,
          notes: '',
          armor: { kind: 'armor', base: 16, dexCap: 0 },
        },
        {
          id: 'shd',
          name: 'Escudo',
          quantity: 1,
          weight: 6,
          equipped: true,
          notes: '',
          armor: { kind: 'shield', bonus: 2 },
        },
      ],
    })
    const derived = deriveSheet(sheet)
    expect(derived.ac.value).toBe(18)
    expect(derived.ac.origin).toBe('calculated')
  })

  it('deathState: conscious > 0; dying em 0 com contadores vazios; stable com 3 sucessos; dead com 3 falhas', () => {
    const base = defaultSheet()
    const cases = [
      { hp: { current: 5, deathSaves: { successes: 0, failures: 0 } }, exhaustion: 0, expected: 'conscious' },
      { hp: { current: 0, deathSaves: { successes: 0, failures: 0 } }, exhaustion: 0, expected: 'dying' },
      { hp: { current: 0, deathSaves: { successes: 3, failures: 0 } }, exhaustion: 0, expected: 'stable' },
      { hp: { current: 0, deathSaves: { successes: 1, failures: 3 } }, exhaustion: 0, expected: 'dead' },
      { hp: { current: 5, deathSaves: { successes: 0, failures: 0 } }, exhaustion: 6, expected: 'dead' },
    ]
    for (const item of cases) {
      const sheet = normalizeSheet({
        ...base,
        hp: { ...base.hp, ...item.hp },
        exhaustion: item.exhaustion,
      })
      expect(deriveSheet(sheet).hp.deathState).toBe(item.expected)
    }
  })

  it('exaustao penaliza d20, deslocamento e iniciativa', () => {
    const sheet = withSheet({ exhaustion: 2 })
    const derived = deriveSheet(sheet)
    expect(derived.exhaustion.d20Penalty).toBe(-4)
    expect(derived.speed.value).toBe(20)
    expect(derived.initiative.value).toBe(-4)
  })

  it('ataques derivam expressoes de ataque, dano e critico', () => {
    const sheet = withSheet({
      abilities: { ...defaultSheet().abilities, str: 16 },
      attacks: [
        {
          id: 'a1',
          name: 'Espada longa',
          ability: 'str',
          proficient: true,
          damageDice: '1d8',
          damageAbility: 'auto',
          mastery: 'sap',
          attackBonusOverride: null,
          damageBonusOverride: null,
          notes: '',
        },
      ],
    })
    const derived = deriveSheet(sheet)
    const attack = derived.attacks[0]
    expect(attack.attackBonus.value).toBe(5)
    expect(attack.attackExpression).toBe('1d20+5')
    expect(attack.damageExpression).toBe('1d8+3')
    expect(attack.criticalExpression).toBe('2d8+3')
  })

  it('normalizeSheet preenche padrao para {} / JSON invalido e preserva hp.current = 0', () => {
    expect(normalizeSheet('{}').hp.current).toBe(8)
    expect(normalizeSheet('nao-json').hp.current).toBe(8)
    const zero = normalizeSheet({ hp: { current: 0 } })
    expect(zero.hp.current).toBe(0)
  })
})
