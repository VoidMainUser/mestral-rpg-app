/* FIX-TEXTSRD · REV42-07 — «Ver original em inglês» (`textoSrd`) das 5 categorias
   novas do catálogo (fase 8) + `species`:
   - subclasses: saía só com `description` (308c no `champion`) — agora `Name — Class`,
     `summary`, `description` e `features[]` (nome + nível + descrição) = 82 campos;
   - subspecies: caía no ramo monstro pelo array `traits[]` («AC — · HP — · Speed —»)
     — agora ramo próprio, sem statblock, `traits` como lista; `species` idem;
   - classes (`fighter` = 10.382c de JSON) e backgrounds (`sage` = 3.179c): agora
     texto EN legível (dado de vida, habilidade primária, proficiências, escolhas,
     equipamento, spellcasting) — nunca JSON cru;
   - traits/monsters/spells: não regridem.
   Dados reais: snapshot `srd-5.2.1.json` + overlay `catalog.pt-BR.json`. */
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { render, screen, waitFor, cleanup } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { RegistroCatalogo, textoSrd } from '../src/screens/Biblioteca.jsx'
import { ToastProvider } from '../src/components/ui.jsx'
import { AuthProvider } from '../src/context/AuthContext.jsx'

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SNAPSHOT = JSON.parse(readFileSync(resolve(WEB, '../server/catalog/srd-5.2.1.json'), 'utf8'))
const OVERLAY = JSON.parse(readFileSync(resolve(WEB, '../server/catalog/pt-BR/catalog.pt-BR.json'), 'utf8'))
const CAT = SNAPSHOT.categories
const porId = (tipo) => new Map(CAT[tipo].map((r) => [r.index, r]))
const reg = (tipo, index) => porId(tipo).get(index)
const ROTULO = {
  classes: 'Classes', subclasses: 'Subclasses', subspecies: 'Subespécies',
  species: 'Espécies', backgrounds: 'Antecedentes', traits: 'Traços', monsters: 'Monstros',
}
const JSON_CRU = /"index":|"url":|\{\s*"/

let campMock = {}
vi.mock('../src/context/CampaignContext.jsx', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useCampanha: () => campMock }
})
vi.mock('../src/context/AuthContext.jsx', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useAuth: () => ({ user: { name: 'Mestra', email: 'm@e.local' }, sair: async () => {} }) }
})

function campBase() {
  return {
    cid: 'c1', uid: 'u1', papel: 'gm', gm: true,
    campanha: { id: 'c1', name: 'Crônicas do Vale', system: 'D&D 5e 2024', status: 'active', createdAt: '2026-01-02T10:00:00Z' },
    membros: [{ userId: 'u1', name: 'Mestra', role: 'gm', joinedAt: '2026-01-02T10:00:00Z' }],
    personagens: [], combate: null, eventos: [], eventosVisiveis: [], fila: [],
    presenca: [], ws: 'online', online: true, onlineParaEscrita: true, carregando: false, erro: null,
    wsAviso: null, reconectadoAte: 0, cachedAt: null, hasMore: false, carregandoAnteriores: false,
    recarregar() {}, recarregarCampanha: async () => {}, reconectar() {},
  }
}

function resposta(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (k) => (k.toLowerCase() === 'content-type' ? 'application/json' : null) },
    json: async () => body,
    text: async () => JSON.stringify(body),
  }
}

function stubFetch(routes = {}) {
  const fetchMock = vi.fn(async (url) => {
    const u = String(url)
    if (u.startsWith('/api/auth/status')) return resposta(200, { setupRequired: false })
    for (const [padrao, corpo] of Object.entries(routes)) {
      if (u.includes(padrao)) return resposta(200, corpo)
    }
    return resposta(404, { error: 'not_found' })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

/* Entrada REAL do catálogo (snapshot + overlay), no mesmo formato da rota
   `GET /api/catalog/entries/:type/:index` — sem mock de dados. */
function entradaReal(tipo, slug) {
  const record = reg(tipo, slug)
  const i18n = OVERLAY.entries[tipo + '/' + slug] || null
  return {
    entry: {
      type: tipo, typeLabel: ROTULO[tipo] || tipo, index: slug, name: record.name,
      summary: '', i18n, record,
    },
  }
}

beforeEach(() => {
  campMock = campBase()
  window.history.replaceState(null, '', '/')
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  try { localStorage.clear() } catch { /* ignora */ }
  try { sessionStorage.clear() } catch { /* ignora */ }
})

describe('FIX-TEXTSRD · textoSrd — subclasses (description + summary + features[])', () => {
  it('path-of-the-berserker: cabeçalho Name — Class, summary, description e cada feature (nível + nome + descrição)', () => {
    const r = reg('subclasses', 'path-of-the-berserker')
    const t = textoSrd(r, 'subclasses')
    expect(t.startsWith('Path of the Berserker — Barbarian\nChannel Rage into Violent Fury\n\n')).toBe(true)
    expect(t).toContain(r.description)
    expect(t).toContain('\nFeatures\n')
    expect(t).toContain('- Frenzy (Level 3). If you use Reckless Attack while your Rage is active')
    expect(t).toContain('- Mindless Rage (Level 6). You have Immunity to the Charmed and Frightened conditions')
    expect(t).toContain('- Intimidating Presence (Level 14). As a Bonus Action, you can strike terror')
    for (const f of r.features) expect(t).toContain(f.description)
    expect(t).not.toContain('AC —')
    expect(t).not.toMatch(JSON_CRU)
  })

  it('champion (o caso medido na REV42-07): sai dos 308c de description para o texto com as features; o summary EN aparece', () => {
    const r = reg('subclasses', 'champion')
    const t = textoSrd(r, 'subclasses')
    expect(t).toContain('Champion — Fighter')
    expect(t).toContain('Pursue Physical Excellence in Combat')
    expect(t).toContain('- Improved Critical (Level 3). Your attack rolls with weapons and Unarmed Strikes')
    expect(t).toContain('- Superior Critical (Level 15).')
    expect(t).toContain('- Survivor (Level 18).')
    expect(r.description.length).toBe(308)
    expect(t.length).toBeGreaterThan(1000)
    expect(t).not.toMatch(JSON_CRU)
  })

  it('sem tipo (chamada direta/antiga): o ramo de subclasse sai pela forma do registro', () => {
    const r = reg('subclasses', 'life-domain')
    expect(textoSrd(r)).toBe(textoSrd(r, 'subclasses'))
  })
})

describe('FIX-TEXTSRD · textoSrd — subspecies/species: ramo próprio (não monstro)', () => {
  it('draconic-ancestor-black: sem «AC — · HP — · Speed —»; traits referenciados como lista de nomes + nível', () => {
    const t = textoSrd(reg('subspecies', 'draconic-ancestor-black'), 'subspecies')
    expect(t).toBe('Draconic Ancestor: Black — Dragonborn · Acid\n\nTraits\n- Breath Weapon: Acid (Level 1)\n- Damage Resistance: Acid (Level 1)')
    expect(t).not.toContain('AC —')
    expect(t).not.toContain('· HP')
    expect(t).not.toContain('· Speed')
    expect(t).not.toMatch(JSON_CRU)
  })

  it('elven-lineage-drow: estilo dos traços (nome + nível) e sem tipo também cai no ramo de subespécie', () => {
    const r = reg('subspecies', 'elven-lineage-drow')
    const t = textoSrd(r, 'subspecies')
    expect(t.startsWith('Elven Lineage: Drow — Elf\n\nTraits\n')).toBe(true)
    expect(t).toContain('- Darkvision (120 ft.) (Level 1)')
    expect(t).toContain('- Faerie Fire (Level 3)')
    expect(t).not.toContain('AC —')
    expect(textoSrd(r)).toBe(t)
  })

  it('species (também tem `traits[]`): tipo/tamanho/deslocamento + Traits + Subspecies, sem statblock falso', () => {
    const t = textoSrd(reg('species', 'dragonborn'), 'species')
    expect(t).toContain('Dragonborn — Humanoid, Medium')
    expect(t).toContain('Speed 30 ft.')
    expect(t).toContain('\nTraits\n- Draconic Ancestry\n')
    expect(t).toContain('\nSubspecies\n- Draconic Ancestor: Black\n')
    expect(t).not.toContain('AC —')
    expect(t).not.toContain('· HP')
    expect(t).not.toMatch(JSON_CRU)
  })
})

describe('FIX-TEXTSRD · textoSrd — classes legíveis (sem JSON cru)', () => {
  it('fighter: cabeçalho d10/Strength or Dexterity, proficiências, escolhas e equipamento em texto (não os 10.382c de JSON)', () => {
    const r = reg('classes', 'fighter')
    const t = textoSrd(r, 'classes')
    expect(t.startsWith('Fighter — d10 Hit Die · Primary Ability: Strength or Dexterity\n')).toBe(true)
    expect(t).toContain('Proficiencies: All armor, Shields, Simple Weapons, Martial Weapons')
    expect(t).toContain('Saving Throws: STR, CON')
    expect(t).not.toContain('Saving Throw: STR') // deduzido das proficiências (saving_throws já é linha própria)
    expect(t).toContain('\nProficiency Choices\n- Choose 2: Acrobatics, Animal Handling, Athletics, History')
    expect(t).toContain('\nStarting Equipment\n- (a) Chain Mail, Greatsword, Flail, 8 Javelins, Dungeoneer’s Pack, and 4 GP')
    expect(t).toContain('or (c) 155 GP')
    expect(t).not.toMatch(JSON_CRU)
    expect(t).not.toContain('"options_array"')
    expect(t).not.toContain('AC —')
    expect(t.length).toBeLessThan(1000)
  })

  it('wizard: spellcasting.info[].desc[] legível com o bloco «Spellcasting (INT)»', () => {
    const r = reg('classes', 'wizard')
    const t = textoSrd(r, 'classes')
    expect(t).toContain('Wizard — d6 Hit Die · Primary Ability: Intelligence')
    expect(t).toContain('\nSpellcasting (INT)\n- Cantrips. You know three Wizard cantrips of your choice.')
    expect(t).toContain('- Spellcasting Ability. Intelligence is your spellcasting ability for your Wizard spells.')
    expect(t).toContain('- Spellcasting Focus. You can use an Arcane Focus as a Spellcasting Focus for your Wizard spells.')
    expect(t).not.toMatch(JSON_CRU)
    expect(t).not.toContain('"spellcasting_ability"')
  })

  it('classe sem description no snapshot (5.2.1): não imprime linha vazia nem JSON', () => {
    const t = textoSrd(reg('classes', 'barbarian'), 'classes')
    expect(t).not.toMatch(/^\n/)
    expect(t).not.toContain('\n\n\n')
    expect(t).not.toMatch(JSON_CRU)
    expect(t).toContain('Barbarian — d12 Hit Die · Primary Ability: Strength')
  })
})

describe('FIX-TEXTSRD · textoSrd — backgrounds legíveis (sem JSON cru)', () => {
  it('sage: ability scores, feat, skill/tool proficiencies e equipamento (não os 3.179c de JSON)', () => {
    const t = textoSrd(reg('backgrounds', 'sage'), 'backgrounds')
    expect(t.startsWith('Sage\n\nAbility Scores: CON, INT, WIS\nFeat: Magic Initiate (Wizard)\nSkill Proficiencies: Arcana, History\nTool Proficiency: Calligrapher\'s Supplies\n')).toBe(true)
    expect(t).toContain('\nEquipment\n- Choose A or B: (A) Quarterstaff, Calligrapher\'s Supplies, Book (history), Parchment (8 sheets), Robe, 8 GP; or (B) 50 GP')
    expect(t).not.toMatch(JSON_CRU)
    expect(t).not.toContain('"options_array"')
    expect(t).not.toContain('AC —')
    expect(t.length).toBeLessThan(1000)
  })

  it('soldier: escolha de proficiência e equipamento; acolyte: skills/tool certos', () => {
    const soldado = textoSrd(reg('backgrounds', 'soldier'), 'backgrounds')
    expect(soldado).toContain('Ability Scores: STR, DEX, CON')
    expect(soldado).toContain('Feat: Savage Attacker')
    expect(soldado).toContain('Skill Proficiencies: Athletics, Intimidation')
    expect(soldado).toContain('\nProficiency Choices\n- Choose one kind of Gaming Set (see "Equipment")')
    expect(soldado).toContain('Gaming Set (same as above)')
    expect(soldado).not.toMatch(JSON_CRU)

    const acolito = textoSrd(reg('backgrounds', 'acolyte'), 'backgrounds')
    expect(acolito).toContain('Ability Scores: INT, WIS, CHA')
    expect(acolito).toContain('Feat: Magic Initiate (Cleric)')
    expect(acolito).toContain('Skill Proficiencies: Insight, Religion')
    expect(acolito).toContain("Tool Proficiency: Calligrapher's Supplies")
    expect(acolito).not.toMatch(JSON_CRU)
  })
})

describe('FIX-TEXTSRD · textoSrd — traits/monsters/spells não regridem', () => {
  it('traits/brave: continua sendo a description pura (86c), sem ramo novo', () => {
    const r = reg('traits', 'brave')
    const t = textoSrd(r, 'traits')
    expect(t).toBe(r.description)
    expect(t).toContain('You have Advantage on saving throws you make to avoid or end the Frightened condition.')
    expect(t.length).toBe(86)
    expect(t).not.toContain('AC —')
  })

  it('monsters/aboleth: statblock EN intacto (AC/HP/Speed, atributos, Special Abilities) — com e sem tipo', () => {
    const r = reg('monsters', 'aboleth')
    const t = textoSrd(r, 'monsters')
    expect(t).toBe(textoSrd(r))
    expect(t).toContain('Aboleth — Large, aberration, lawful evil')
    expect(t).toContain('AC 17 · HP 150 (20d10) · Speed 10 ft., swim 40 ft.')
    expect(t).toContain('STR 21 DEX 9 CON 15 INT 18 WIS 15 CHA 18')
    expect(t).toContain('\nSpecial Abilities\n- Amphibious. The aboleth can breathe air and water.')
    expect(t).toContain('\nActions\n- Multiattack.')
  })

  it('spells/fireball: prosa EN de sempre (description), sem JSON', () => {
    const r = reg('spells', 'fireball')
    const t = textoSrd(r, 'spells')
    expect(t).toContain('A bright streak flashes from you to a point you choose within range')
    expect(t).not.toMatch(JSON_CRU)
  })
})

describe('FIX-TEXTSRD · contrato nas 5 categorias novas (100% do snapshot, dados reais)', () => {
  it('subclasses 12/12: 82 campos de prosa (12 description + 12 summary + 58 features) todos presentes no EN', () => {
    let descs = 0
    let summaries = 0
    let features = 0
    let featuresCampos = 0
    const faltando = []
    for (const r of CAT.subclasses) {
      const t = textoSrd(r, 'subclasses')
      expect(t.startsWith(r.name + ' — ' + r.class.name + '\n')).toBe(true)
      if (r.description) { descs += 1; if (!t.includes(r.description)) faltando.push(r.index + ': description') }
      if (r.summary) { summaries += 1; if (!t.includes(r.summary)) faltando.push(r.index + ': summary') }
      for (const f of r.features || []) {
        features += 1
        if (t.includes('- ' + f.name + ' (Level ' + f.level + ').')) featuresCampos += 1
        else faltando.push(r.index + ': ' + f.name)
        if (!t.includes(f.description)) faltando.push(r.index + ': desc ' + f.name)
      }
      expect(t).not.toMatch(JSON_CRU)
      expect(t).not.toContain('AC —')
    }
    expect(CAT.subclasses.length).toBe(12)
    expect(descs).toBe(12)
    expect(summaries).toBe(12)
    expect(features).toBe(58)
    expect(featuresCampos).toBe(58)
    expect(faltando).toEqual([])
    expect(descs + summaries + features).toBe(82)
  })

  it('subspecies 24/24: sem «AC —»/statblock, cada um dos 53 traços referenciados aparece como «- nome (Level n)»', () => {
    let refs = 0
    let comDano = 0
    const faltando = []
    for (const r of CAT.subspecies) {
      const t = textoSrd(r, 'subspecies')
      expect(t.startsWith(r.name + ' — ' + r.species.name)).toBe(true)
      if (r.damage_type) {
        comDano += 1
        if (!t.includes('· ' + r.damage_type.name)) faltando.push(r.index + ': damage_type')
      }
      for (const tr of r.traits || []) {
        refs += 1
        if (!t.includes('- ' + tr.name + ' (Level ' + tr.level + ')')) faltando.push(r.index + ': ' + tr.name)
      }
      expect(t).not.toContain('AC —')
      expect(t).not.toContain('· HP')
      expect(t).not.toContain('· Speed')
      expect(t).not.toMatch(JSON_CRU)
    }
    expect(CAT.subspecies.length).toBe(24)
    expect(refs).toBe(53)
    expect(comDano).toBe(10)
    expect(faltando).toEqual([])
  })

  it('species 9/9: sem statblock falso; 31 traços e 24 subespécies referenciados aparecem', () => {
    let tracos = 0
    let subs = 0
    const faltando = []
    for (const r of CAT.species) {
      const t = textoSrd(r, 'species')
      expect(t.startsWith(r.name + ' — ' + r.type + (r.size ? ', ' + r.size : ''))).toBe(true)
      expect(t).toContain('Speed ' + r.speed + ' ft.')
      if (r.size_options?.desc) expect(t).toContain('Size: ' + r.size_options.desc)
      for (const tr of r.traits || []) {
        tracos += 1
        if (!t.includes('- ' + tr.name)) faltando.push(r.index + ': ' + tr.name)
      }
      for (const s of r.subspecies || []) {
        subs += 1
        if (!t.includes('- ' + s.name)) faltando.push(r.index + ': ' + s.name)
      }
      expect(t).not.toContain('AC —')
      expect(t).not.toContain('· HP')
      expect(t).not.toMatch(JSON_CRU)
    }
    expect(CAT.species.length).toBe(9)
    expect(tracos).toBe(31)
    expect(subs).toBe(24)
    expect(faltando).toEqual([])
  })

  it('classes 12/12: sem JSON; hit die, primary ability, 44 proficiências, 24 saving throws, 12 equipamentos e 72 parágrafos de spellcasting', () => {
    let profs = 0
    let st = 0
    let equip = 0
    let infoDescs = 0
    let infos = 0
    const faltando = []
    for (const r of CAT.classes) {
      const t = textoSrd(r, 'classes')
      expect(t.startsWith(r.name + ' — d' + r.hit_die + ' Hit Die · Primary Ability: ' + r.primary_ability.desc)).toBe(true)
      for (const p of r.proficiencies || []) {
        if (/^Saving Throw:/i.test(p.name)) continue
        profs += 1
        if (!t.includes(p.name)) faltando.push(r.index + ': prof ' + p.name)
      }
      for (const s of r.saving_throws || []) {
        st += 1
        if (!t.includes('Saving Throws:') || !t.includes(s.name)) faltando.push(r.index + ': st ' + s.name)
      }
      for (const o of r.starting_equipment_options || []) {
        equip += 1
        if (!t.includes('- ' + o.desc)) faltando.push(r.index + ': equip')
      }
      const sp = r.spellcasting
      if (sp) {
        if (!t.includes('Spellcasting (' + sp.spellcasting_ability.name + ')')) faltando.push(r.index + ': spellcasting heading')
        for (const i of sp.info || []) {
          infos += 1
          if (!t.includes('- ' + i.name + '. ')) faltando.push(r.index + ': info ' + i.name)
          const ds = Array.isArray(i.desc) ? i.desc : [i.desc]
          for (const d of ds) {
            if (!d) continue
            infoDescs += 1
            if (!t.includes(d)) faltando.push(r.index + ': info desc ' + i.name)
          }
        }
      }
      expect(t).not.toMatch(JSON_CRU)
      expect(t).not.toContain('"options_array"')
      expect(t).not.toContain('AC —')
    }
    expect(CAT.classes.length).toBe(12)
    expect(profs).toBe(44)
    expect(st).toBe(24)
    expect(equip).toBe(12)
    expect(infos).toBe(46)
    expect(infoDescs).toBe(72)
    expect(faltando).toEqual([])
  })

  it('backgrounds 4/4: sem JSON; ability_scores, feat, proficiências (skill/tool), escolhas e equipamento legíveis', () => {
    let hab = 0
    let skills = 0
    let tools = 0
    let equip = 0
    const faltando = []
    for (const r of CAT.backgrounds) {
      const t = textoSrd(r, 'backgrounds')
      expect(t.startsWith(r.name + '\n')).toBe(true)
      for (const a of r.ability_scores || []) {
        hab += 1
        if (!t.includes('Ability Scores:') || !t.includes(a.name)) faltando.push(r.index + ': ' + a.name)
      }
      if (!t.includes('Feat: ' + r.feat.name)) faltando.push(r.index + ': feat')
      for (const p of r.proficiencies || []) {
        if (/^Skill:\s*/i.test(p.name)) {
          skills += 1
          if (!t.includes('Skill Proficiencies:') || !t.includes(p.name.replace(/^Skill:\s*/i, ''))) faltando.push(r.index + ': ' + p.name)
        } else if (/^Tool:\s*/i.test(p.name)) {
          tools += 1
          if (!t.includes('Tool Proficiency: ' + p.name.replace(/^Tool:\s*/i, ''))) faltando.push(r.index + ': ' + p.name)
        } else faltando.push(r.index + ': prof ' + p.name)
      }
      for (const c of r.proficiency_choices || []) {
        if (!t.includes('- ' + c.desc)) faltando.push(r.index + ': choice')
      }
      for (const o of r.equipment_options || []) {
        equip += 1
        if (!t.includes('- ' + o.desc)) faltando.push(r.index + ': equip')
      }
      expect(t).not.toMatch(JSON_CRU)
      expect(t).not.toContain('AC —')
    }
    expect(CAT.backgrounds.length).toBe(4)
    expect(hab).toBe(12)
    expect(skills).toBe(8)
    expect(tools).toBe(3)
    expect(equip).toBe(4)
    expect(faltando).toEqual([])
  })

  it('traits 68/68: a description pura continua idêntica; 0 com statblock', () => {
    for (const r of CAT.traits) {
      const t = textoSrd(r, 'traits')
      expect(t).toBe(r.description)
      expect(t).not.toContain('AC —')
    }
    expect(CAT.traits.length).toBe(68)
  })
})

/* Integração na ficha: «Ver original em inglês» (detalhe recolhível) e «Texto do
   SRD (inglês)» (sem cartão PT) usam o mesmo `textoSrd(entry.record, entry.type)`. */
const textoOriginal = () => document.querySelector('details.cat-origem [lang="en"]').textContent
const textoEnSemPt = () => document.querySelector('.ms-cartao p.sr-text[lang="en"]').textContent

describe('FIX-TEXTSRD · RegistroCatalogo — o EN exibido na ficha (dados reais)', () => {
  it('subclasses/path-of-the-berserker (com cartão PT): «Ver original em inglês» traz summary + Features', async () => {
    stubFetch({ '/api/catalog/entries/subclasses/path-of-the-berserker': entradaReal('subclasses', 'path-of-the-berserker') })
    render(<ToastProvider><AuthProvider><RegistroCatalogo tipo="subclasses" slug="path-of-the-berserker" /></AuthProvider></ToastProvider>)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Path of the Berserker'))
    expect(document.querySelector('.cat-pt')).not.toBeNull()
    const en = textoOriginal()
    expect(en).toContain('Path of the Berserker — Barbarian\nChannel Rage into Violent Fury')
    expect(en).toContain('\nFeatures\n- Frenzy (Level 3).')
    expect(en).toContain(reg('subclasses', 'path-of-the-berserker').features[3].description)
    expect(en).not.toMatch(JSON_CRU)
  })

  it('classes/fighter (com cartão PT desde o PT-23): «Ver original em inglês» é texto legível, não JSON', async () => {
    stubFetch({ '/api/catalog/entries/classes/fighter': entradaReal('classes', 'fighter') })
    render(<ToastProvider><AuthProvider><RegistroCatalogo tipo="classes" slug="fighter" /></AuthProvider></ToastProvider>)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Fighter'))
    // FIX-BLOCOSPT: o overlay do PT-23 deu `campos` ao fighter — o cartão PT existe
    // (rótulos legíveis em test/fix-blocospt.test.jsx) e o EN mora no <details>.
    expect(document.querySelector('.cat-pt')).not.toBeNull()
    expect(screen.getByText('Ver original em inglês')).toBeTruthy()
    const en = textoOriginal()
    expect(en).toContain('Fighter — d10 Hit Die · Primary Ability: Strength or Dexterity')
    expect(en).toContain('Proficiencies: All armor, Shields, Simple Weapons, Martial Weapons')
    expect(en).toContain('\nStarting Equipment\n- (a) Chain Mail, Greatsword')
    expect(en).not.toMatch(JSON_CRU)
    expect(en).not.toContain('"hit_die"')
  })

  it('subspecies/draconic-ancestor-black: a ficha não mostra «AC —» — traits em lista', async () => {
    stubFetch({ '/api/catalog/entries/subspecies/draconic-ancestor-black': entradaReal('subspecies', 'draconic-ancestor-black') })
    render(<ToastProvider><AuthProvider><RegistroCatalogo tipo="subspecies" slug="draconic-ancestor-black" /></AuthProvider></ToastProvider>)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Draconic Ancestor: Black'))
    const en = textoEnSemPt()
    expect(en).toBe('Draconic Ancestor: Black — Dragonborn · Acid\n\nTraits\n- Breath Weapon: Acid (Level 1)\n- Damage Resistance: Acid (Level 1)')
    expect(en).not.toContain('AC —')
  })

  it('backgrounds/sage e traits/brave: sage sem JSON cru; trait segue com a description EN no «Ver original em inglês»', async () => {
    stubFetch({ '/api/catalog/entries/backgrounds/sage': entradaReal('backgrounds', 'sage') })
    render(<ToastProvider><AuthProvider><RegistroCatalogo tipo="backgrounds" slug="sage" /></AuthProvider></ToastProvider>)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Sage'))
    const sage = textoEnSemPt()
    expect(sage).toContain('Ability Scores: CON, INT, WIS')
    expect(sage).toContain('\nEquipment\n- Choose A or B: (A) Quarterstaff')
    expect(sage).not.toMatch(JSON_CRU)
    cleanup()

    stubFetch({ '/api/catalog/entries/traits/brave': entradaReal('traits', 'brave') })
    render(<ToastProvider><AuthProvider><RegistroCatalogo tipo="traits" slug="brave" /></AuthProvider></ToastProvider>)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Brave'))
    expect(document.querySelector('.cat-pt')).not.toBeNull()
    const brave = textoOriginal()
    expect(brave).toBe(reg('traits', 'brave').description)
  })
})
