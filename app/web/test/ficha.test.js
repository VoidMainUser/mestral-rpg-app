import { describe, it, expect } from 'vitest'
import {
  traduzirEspecie, CLASSES, ESPECIES, ANTECEDENTES, PERICIAS, CONDICOES, CAMPOS_NPC, montarFichaTemplate, exprD20, exprDeAtaque, sinal, modAtributo, classeTexto, especieTexto, pvTexto, estadoMorteTexto, derivarLocal,
} from '../src/ficha/dados.js'
import { analisarResultado, expressaoComModo, veredito } from '../src/ficha/rolagem.js'

describe('template 5e 2024 — catálogos', () => {
  it('12 classes, 9 espécies (Elf com 3 subespécies), 4 antecedentes, 18 perícias, 15 condições, 18 campos de NPC', () => {
    expect(CLASSES).toHaveLength(12)
    expect(ESPECIES).toHaveLength(9)
    expect(ESPECIES.find((e) => e.id === 'elf').subs).toEqual(['Drow', 'High Elf', 'Wood Elf'])
    expect(ANTECEDENTES).toHaveLength(4)
    expect(PERICIAS).toHaveLength(18)
    expect(CONDICOES).toHaveLength(15)
    expect(CAMPOS_NPC).toHaveLength(18)
    expect(CAMPOS_NPC.map((c) => c[0])).not.toContain('privateNotes')
  })
  it('contagem exata de perícias por classe (Guerreiro 2, Ladino 4, Bardo 3)', () => {
    expect(CLASSES.find((c) => c.id === 'fighter').escolher).toBe(2)
    expect(CLASSES.find((c) => c.id === 'rogue').escolher).toBe(4)
    expect(CLASSES.find((c) => c.id === 'bard').escolher).toBe(3)
    for (const c of CLASSES) expect(c.skills.length).toBeGreaterThanOrEqual(c.escolher)
  })
})

describe('montarFichaTemplate — as 5 escolhas viram o documento sheet do servidor', () => {
  const tplFighter = { nome: 'Lira', classeId: 'fighter', especieId: 'human', subespecie: '', antecedenteId: 'criminal', pericias: ['athletics', 'perception'] }
  it('Guerreiro humano criminoso: atributos 10 + bônus, salvaguardas, perícias e ataque', () => {
    const { sheet, pvMax } = montarFichaTemplate(tplFighter)
    expect(sheet.schemaVersion).toBe(1)
    expect(sheet.identity.classes).toEqual([{ name: 'Fighter', level: 1, hitDie: 'd10', subclass: null }])
    expect(sheet.identity.species).toBe('Human')
    expect(sheet.identity.background.name).toBe('Criminal')
    expect(sheet.abilities).toEqual({ str: 10, dex: 12, con: 11, int: 10, wis: 10, cha: 10 })
    expect(sheet.proficiencies.saves).toMatchObject({ str: true, con: true, dex: false, wis: false })
    expect(sheet.proficiencies.skills.stealth).toBe('proficient') // do antecedente
    expect(sheet.proficiencies.skills.insight).toBe('proficient')
    expect(sheet.proficiencies.skills.athletics).toBe('proficient') // escolhida
    expect(sheet.proficiencies.skills.perception).toBe('proficient')
    expect(sheet.proficiencies.skills.arcana).toBe('none')
    expect(pvMax).toBe(10) // d10 + CON 0
    expect(sheet.hp.current).toBe(10)
    expect(sheet.attacks[0]).toMatchObject({ name: 'Longsword', ability: 'str', proficient: true, damageDice: '1d8', damageAbility: 'auto', mastery: 'sap' })
    expect(sheet.inventory.some((i) => i.equipped && i.armor?.kind === 'armor' && i.armor.base === 16)).toBe(true)
    expect(sheet.overrides.ac).toBeNull()
    expect(Object.keys(sheet).sort()).toEqual(['abilities', 'adjustments', 'attacks', 'concentration', 'conditions', 'exhaustion', 'features', 'hp', 'identity', 'inventory', 'notes', 'overrides', 'proficiencies', 'resources', 'schemaVersion', 'spellcasting'].sort())
  })
  it('Ladino tem dois ataques (espada curta + arco curto)', () => {
    const { sheet } = montarFichaTemplate({ nome: 'Rafa', classeId: 'rogue', especieId: 'elf', subespecie: 'Wood Elf', antecedenteId: 'charlatan', pericias: ['acrobatics', 'stealth', 'perception', 'sleight-of-hand'] })
    expect(sheet.attacks.map((a) => a.name)).toEqual(['Shortsword', 'Shortbow'])
    expect(sheet.identity.species).toBe('Elf (Wood Elf)')
    expect(especieTexto(sheet)).toBe('Elfo (Elfo da Floresta)')
  })
  it('Mago conjura com INT, 2 truques (level 0, não preparados) + 2 preparadas (level 1)', () => {
    const { sheet } = montarFichaTemplate({ nome: 'Tomo', classeId: 'wizard', especieId: 'gnome', subespecie: 'Forest Gnome', antecedenteId: 'acolyte', pericias: ['arcana', 'history'] })
    expect(sheet.spellcasting.ability).toBe('int')
    expect(sheet.spellcasting.spells.filter((s) => s.level === 0)).toHaveLength(2)
    expect(sheet.spellcasting.spells.filter((s) => s.level === 0).every((s) => s.prepared === false)).toBe(true)
    expect(sheet.spellcasting.spells.filter((s) => s.level === 1 && s.prepared)).toHaveLength(2)
    expect(pvTexto(derivarLocal(sheet))).toBe('6/6')
  })
  it('Bárbaro sem armadura usa o override de CA 10 + DES + CON (classe sem armadura no schema)', () => {
    const { sheet } = montarFichaTemplate({ nome: 'Yara', classeId: 'barbarian', especieId: 'goliath', subespecie: '', antecedenteId: 'artisan', pericias: ['athletics', 'survival'] })
    // artisan: +2 str, +1 dex → dex 11 (mod 0), con 10 (mod 0) → CA 10
    expect(sheet.overrides.ac).toBe(10)
    expect(derivarLocal(sheet).ac.origin).toBe('manual')
  })
  it('Paladino tem armadura + escudo no inventário (CA 18 pelo servidor)', () => {
    const { sheet } = montarFichaTemplate({ nome: 'Auré', classeId: 'paladin', especieId: 'dwarf', subespecie: '', antecedenteId: 'acolyte', pericias: ['athletics', 'religion'] })
    expect(sheet.inventory.filter((i) => i.equipped && i.armor)).toHaveLength(2)
    expect(sheet.inventory.some((i) => i.armor?.kind === 'shield' && i.armor.bonus === 2)).toBe(true)
  })
  it('textos de exibição (classe, espécie, estado de morte)', () => {
    const { sheet } = montarFichaTemplate(tplFighter)
    expect(classeTexto(sheet)).toBe('Guerreiro')
    expect(especieTexto(sheet)).toBe('Humano')
    expect(estadoMorteTexto('dead')).toBe('Morta')
    expect(estadoMorteTexto('stable')).toBe('Estável')
    expect(estadoMorteTexto('dying')).toBe('Caída')
    expect(estadoMorteTexto('conscious')).toBe('Consciente')
  })
})

describe('V/D e expressões (ADR-0008/0014 — sem campo mode; viajam na expressão)', () => {
  it('exprD20 compõe 2d20kh1 / 2d20kl1 com o modificador', () => {
    expect(exprD20(0, 'normal')).toBe('1d20')
    expect(exprD20(5, 'normal')).toBe('1d20+5')
    expect(exprD20(5, 'vantagem')).toBe('2d20kh1+5')
    expect(exprD20(-2, 'desvantagem')).toBe('2d20kl1-2')
  })
  it('exprDeAtaque troca só a base 1d20 mantendo o bônus', () => {
    expect(exprDeAtaque('1d20+5', 'vantagem')).toBe('2d20kh1+5')
    expect(exprDeAtaque('1d20 - 1', 'desvantagem')).toBe('2d20kl1-1')
    expect(exprDeAtaque('2d6+3', 'vantagem')).toBe('2d6+3') // dano não tem V/D
  })
  it('expressaoComModo e modAtributo/sinal', () => {
    expect(expressaoComModo('1d20+4', 'vantagem')).toBe('2d20kh1+4')
    expect(expressaoComModo('1d20', 'desvantagem')).toBe('2d20kl1')
    expect(modAtributo(10)).toBe(0)
    expect(modAtributo(16)).toBe(3)
    expect(modAtributo(8)).toBe(-1)
    expect(sinal(3)).toBe('+3')
    expect(sinal(-1)).toBe('-1')
  })
  it('analisarResultado deriva «descartado» e «mantido» de kept (vantagem e desvantagem)', () => {
    const vantagem = { expression: '2d20kh1+5', total: 17, modifier: 5, groups: [{ count: 2, sides: 20, keep: 'kh', keepCount: 1, dice: [{ sides: 20, value: 6, kept: false }, { sides: 20, value: 12, kept: true }] }] }
    const a = analisarResultado('2d20kh1+5', vantagem)
    expect(a.modo).toBe('vantagem')
    expect(a.descartado).toBe(6)
    expect(a.mantido).toBe(12)
    expect(a.total).toBe(17)
    expect(a.mod).toBe(5)
    const desvantagem = { expression: '2d20kl1', total: 6, modifier: 0, groups: [{ count: 2, sides: 20, keep: 'kl', keepCount: 1, dice: [{ sides: 20, value: 14, kept: false }, { sides: 20, value: 6, kept: true }] }] }
    const d = analisarResultado('2d20kl1', desvantagem)
    expect(d.modo).toBe('desvantagem')
    expect(d.descartado).toBe(14)
    expect(d.mantido).toBe(6)
  })
  it('analisarResultado: 1d20 puro detecta crítico e falha crítica; 1d20+mod não marca crítico', () => {
    const nat20 = { expression: '1d20', total: 20, modifier: 0, groups: [{ count: 1, sides: 20, keep: null, keepCount: null, dice: [{ sides: 20, value: 20, kept: true }] }] }
    expect(analisarResultado('1d20', nat20).critico).toBe(true)
    const nat1 = { expression: '1d20', total: 1, modifier: 0, groups: [{ count: 1, sides: 20, keep: null, keepCount: null, dice: [{ sides: 20, value: 1, kept: true }] }] }
    expect(analisarResultado('1d20', nat1).falhaCritica).toBe(true)
    expect(analisarResultado('2d6+3', { expression: '2d6+3', total: 20, modifier: 3, groups: [{ count: 2, sides: 6, keep: null, keepCount: null, dice: [{ sides: 6, value: 6, kept: true }, { sides: 6, value: 5, kept: true }] }] }).critico).toBe(false)
  })
  it('veredito só existe com CD', () => {
    expect(veredito(15, 15)).toBe('passou')
    expect(veredito(14, 15)).toBe('falhou')
    expect(veredito(14, null)).toBeNull()
  })
})
