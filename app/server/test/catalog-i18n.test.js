import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  catalogOverlayInfo,
  clearCatalogCache,
  getCatalogEntry,
  loadCatalog,
  searchCatalog,
} from '../src/catalog.js'
import {
  CatalogI18nError,
  buildOverlayManifest,
  isOverlayProsePath,
  readOverlayStrict,
  resolveProsePath,
  validateOverlayDocument,
} from '../src/catalog-i18n.js'
import { CatalogError } from '../src/catalog.js'
import { sha256Hex } from '../src/catalog-snapshot.js'
import { authHeaders, createTestContext, seedUser, sessionFor } from './helpers.js'

const REAL_CATALOG_DIR = join(process.cwd(), 'catalog')
const SNAPSHOT_PATH = join(REAL_CATALOG_DIR, 'srd-5.2.1.json')
const MANIFEST_PATH = join(REAL_CATALOG_DIR, 'manifest.json')
const RAW_SNAPSHOT = JSON.parse(readFileSync(SNAPSHOT_PATH, 'utf8'))
const SNAPSHOT_SHA256 = sha256Hex(readFileSync(SNAPSHOT_PATH))
const PT_DIR = join(REAL_CATALOG_DIR, 'pt-BR')

const fixtures = []
const originalCatalogEnv = process.env.CATALOG_DIR

afterAll(() => {
  if (originalCatalogEnv === undefined) delete process.env.CATALOG_DIR
  else process.env.CATALOG_DIR = originalCatalogEnv
  clearCatalogCache()
  for (const dir of fixtures) rmSync(dir, { recursive: true, force: true })
})

function rawRecord(type, index) {
  return RAW_SNAPSHOT.categories[type].find((record) => record.index === index)
}

function makeCatalogFixture({ tamperSnapshot = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'mestral-catalog-'))
  fixtures.push(dir)
  copyFileSync(MANIFEST_PATH, join(dir, 'manifest.json'))
  copyFileSync(SNAPSHOT_PATH, join(dir, 'srd-5.2.1.json'))
  if (tamperSnapshot) {
    const path = join(dir, 'srd-5.2.1.json')
    writeFileSync(path, `${readFileSync(path, 'utf8')} `)
  }
  return dir
}

function overlayDocument(entries) {
  return {
    schemaVersion: 1,
    locale: 'pt-BR',
    edition: 'SRD 5.2.1',
    sourceSnapshot: 'srd-5.2.1.json',
    entries,
  }
}

function writeOverlay(dir, overlay, { manifest, rawText, skipManifest = false } = {}) {
  const ptDir = join(dir, 'pt-BR')
  mkdirSync(ptDir, { recursive: true })
  const bytes =
    rawText !== undefined
      ? Buffer.from(rawText, 'utf8')
      : Buffer.from(`${JSON.stringify(overlay, null, 2)}\n`, 'utf8')
  writeFileSync(join(ptDir, 'catalog.pt-BR.json'), bytes)
  if (skipManifest) return
  const snapshotSha256 = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8')).snapshot.sha256
  const next =
    manifest ??
    (rawText === undefined
      ? buildOverlayManifest({ overlay, overlayBytes: bytes, snapshotSha256 })
      : null)
  writeFileSync(join(ptDir, 'manifest.pt-BR.json'), `${JSON.stringify(next, null, 2)}\n`)
}

function makeWarnLogger() {
  const entries = []
  return {
    entries,
    logger: {
      info() {},
      error() {},
      warn(payload, message) {
        entries.push({ payload, message })
      },
    },
  }
}

// Amostra de overlay usada nos testes de encanamento (NÃO vai para o dado
// real — a fase 0 do PT-1 não traz conteúdo traduzido).
const SAMPLE_OVERLAY = overlayDocument({
  'conditions/prone': {
    nomePt: 'Caído',
    descricaoPt:
      'Enquanto você tem a condição Caído, você não pode se mover e sofre desvantagem em testes de ataque.',
  },
  'spells/fireball': {
    descricaoPt: 'Uma explosão de chamas de 8d6 de dano de fogo em uma esfera de 20 pés.',
    campos: {
      higher_level:
        'O dano aumenta em 1d6 para cada espaço de magia acima do 3º (CD 15 mantida).',
    },
  },
  'monsters/aboleth': {
    campos: {
      'actions[0].desc': 'O aboleth realiza dois ataques de Tentáculo e usa Consume Memories.',
    },
  },
})

describe('PT-1 — dados reais do repositório (overlay real: 15 condições + 339 magias (183 nv 0–3 da fase 2 + 156 nv 4–9 da fase 6) + 52 registros da fase 1b + 182 de equipamento da fase 3 + 251 monstros CR ≤ 5 da fase 4 + 90 monstros CR > 5 da fase 5c + 277 itens mágicos da fase 7/7b — 123 do recorte A–L + 154 do recorte M–Z traduzidos + 120 da fase 8 (PT-21: classes 12, subclasses 12, subspecies 24, backgrounds 4, traits 68))', () => {
  it('overlay real valida, tem 1326 entradas (15 condições + 339 magias — 183 nv 0–3 + 156 nv 4–9 — + 52 da fase 1b + 182 equipamentos da fase 3 + 251 monstros CR ≤ 5 da fase 4 + 90 monstros CR > 5 da fase 5c + 277 itens mágicos da fase 7/7b + 120 da fase 8 — classes, subclasses, subspecies, backgrounds e traits; 1.326 = todos os registros do snapshot) e o snapshot segue intocado (hash 20cab21f…)', () => {
    clearCatalogCache()
    expect(SNAPSHOT_SHA256.startsWith('20cab21f')).toBe(true)
    const manifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'))
    expect(manifest.snapshot.sha256).toBe(SNAPSHOT_SHA256)
    expect(manifest.snapshot.bytes).toBe(readFileSync(SNAPSHOT_PATH).length)

    const overlayFile = join(PT_DIR, 'catalog.pt-BR.json')
    const overlayBytes = readFileSync(overlayFile)
    const overlayJson = JSON.parse(overlayBytes.toString('utf8'))
    const REAL_ENTRY_IDS = Object.keys(overlayJson.entries)
    const REAL_ENTRIES = REAL_ENTRY_IDS.length
    expect(REAL_ENTRIES).toBe(1326)
    // fases entregues: 15 condições (PT-3) + 183 magias nv 0–3 (PT-5) + 52 da fase 1b (PT-7: 18 perícias,
    // 8 maestrias de arma, 17 talentos, 9 espécies) + 182 de equipamento da fase 3 (PT-9) + 251 monstros
    // CR ≤ 5 da fase 4 (PT-11) + 90 monstros CR > 5 da fase 5c (PT-13) = 341 monstros + 156 magias nv 4–9
    // da fase 6 (PT-15) = 339 magias (categoria `spells` 339/339) + 123 itens mágicos do recorte A–L da
    // fase 7 (PT-17, 5a-1: `magic-items` A–L + horn-of-valhalla-1 = 122 + 1) + 154 itens mágicos do
    // recorte M–Z da fase 7b (PT-19, 5a-2: 1052 + 154 = 1206; `magic-items` 277/277) + 120 registros
    // da fase 8 (PT-21: `classes` 12, `subclasses` 12, `subspecies` 24, `backgrounds` 4, `traits` 68 —
    // a última leva de registros só-EN; 1206 + 120 = 1326 = todos os registros do snapshot, 14 categorias).
    expect(REAL_ENTRY_IDS.filter((id) => id.startsWith('conditions/'))).toHaveLength(15)
    expect(REAL_ENTRY_IDS.filter((id) => id.startsWith('spells/'))).toHaveLength(339)
    expect(REAL_ENTRY_IDS.filter((id) => id.startsWith('skills/'))).toHaveLength(18)
    expect(REAL_ENTRY_IDS.filter((id) => id.startsWith('weapon-masteries/'))).toHaveLength(8)
    expect(REAL_ENTRY_IDS.filter((id) => id.startsWith('feats/'))).toHaveLength(17)
    expect(REAL_ENTRY_IDS.filter((id) => id.startsWith('species/'))).toHaveLength(9)
    expect(REAL_ENTRY_IDS.filter((id) => id.startsWith('equipment/'))).toHaveLength(182)
    expect(REAL_ENTRY_IDS.filter((id) => id.startsWith('magic-items/'))).toHaveLength(277)
    expect(REAL_ENTRY_IDS.filter((id) => id.startsWith('monsters/'))).toHaveLength(341)
    expect(REAL_ENTRY_IDS.filter((id) => id.startsWith('classes/'))).toHaveLength(12)
    expect(REAL_ENTRY_IDS.filter((id) => id.startsWith('subclasses/'))).toHaveLength(12)
    expect(REAL_ENTRY_IDS.filter((id) => id.startsWith('subspecies/'))).toHaveLength(24)
    expect(REAL_ENTRY_IDS.filter((id) => id.startsWith('backgrounds/'))).toHaveLength(4)
    expect(REAL_ENTRY_IDS.filter((id) => id.startsWith('traits/'))).toHaveLength(68)
    expect(
      REAL_ENTRY_IDS.every((id) =>
        [
          'conditions/',
          'spells/',
          'skills/',
          'weapon-masteries/',
          'feats/',
          'species/',
          'equipment/',
          'magic-items/',
          'monsters/',
          'classes/',
          'subclasses/',
          'subspecies/',
          'backgrounds/',
          'traits/',
        ].some((prefix) => id.startsWith(prefix)),
      ),
    ).toBe(true)

    const loaded = loadCatalog({ catalogDir: REAL_CATALOG_DIR })
    expect(loaded.overlay.status).toBe('loaded')
    expect(loaded.overlay.entries.size).toBe(REAL_ENTRIES)
    expect(catalogOverlayInfo({ catalogDir: REAL_CATALOG_DIR })).toEqual({
      locale: 'pt-BR',
      status: 'loaded',
      code: null,
      entries: REAL_ENTRIES,
    })

    const overlayManifest = JSON.parse(readFileSync(join(PT_DIR, 'manifest.pt-BR.json'), 'utf8'))
    expect(overlayManifest.sha256).toBe(sha256Hex(overlayBytes))
    expect(overlayManifest.bytes).toBe(overlayBytes.length)
    expect(overlayManifest.entries).toBe(REAL_ENTRIES)
    expect(overlayManifest.sourceSnapshotSha256).toBe(SNAPSHOT_SHA256)

    // Leitura estrita (o que o script/CI usa) passa.
    const strict = readOverlayStrict({
      catalogDir: REAL_CATALOG_DIR,
      snapshot: loaded.snapshot,
      snapshotSha256: SNAPSHOT_SHA256,
    })
    expect(strict.status).toBe('loaded')
    expect(strict.entries.size).toBe(REAL_ENTRIES)
  })

  it('glossário fixo e lista canônica EN estão versionados e coerentes com a proposta', () => {
    const glossario = JSON.parse(readFileSync(join(PT_DIR, 'glossario.json'), 'utf8'))
    const canonical = JSON.parse(readFileSync(join(PT_DIR, 'nomes-canonicos-EN.json'), 'utf8'))
    expect(glossario.locale).toBe('pt-BR')
    expect(glossario.edition).toBe('SRD 5.2.1')
    const termos = new Map(glossario.termos.map((term) => [term.en, term]))
    expect(termos.get('saving throw').pt).toBe('teste de resistência')
    expect(termos.get('advantage').pt).toBe('vantagem')
    expect(termos.get('disadvantage').pt).toBe('desvantagem')
    expect(termos.get('spell slot').pt).toBe('espaço de magia')
    expect(termos.get('armor class').pt).toBe('Classe de Armadura (CA)')
    expect(termos.get('hit points').pt).toBe('pontos de vida (PV)')
    expect(termos.get('cantrip').pt).toBe('truque')
    expect(glossario.termosProibidosNoPt).toContain('saving throw')
    expect(glossario.regras.fonteDaTraducao).toContain('SRD 5.2.1')
    expect(canonical.nomes).toContain('Fireball')
    expect(canonical.nomes).toContain('Beholder')
    expect(canonical.nomes).toContain('Bag of Holding')
  })

  it('snapshot continua com 14 tipos/1.326 registros; busca EN e alias pt-BR intactos', () => {
    clearCatalogCache()
    const fireball = getCatalogEntry('spells', 'fireball')
    expect(fireball.name).toBe('Fireball')
    // PT-5 (fase 2): fireball tem texto PT-BR no bloco aditivo `i18n`, sem nomePt (nome canônico EN);
    // o registro EN do snapshot e a mecânica seguem exatamente iguais.
    expect(fireball.i18n).toMatchObject({ locale: 'pt-BR' })
    expect(fireball.i18n).not.toHaveProperty('nomePt')
    expect(typeof fireball.i18n.descricaoPt).toBe('string')
    expect(typeof fireball.i18n.campos.higher_level).toBe('string')
    expect(fireball.description).toBe(rawRecord('spells', 'fireball').description)
    expect(fireball.level).toBe(rawRecord('spells', 'fireball').level)
    expect(fireball.school.index).toBe(rawRecord('spells', 'fireball').school.index)
    // PT-15 (fase 6): magias nv 4–9 agora têm `i18n` (categoria `spells` 339/339).
    // `spells/geas` é auto-homônimo/nome emprestado: fica sem `nomePt`, mas com `descricaoPt`.
    const wish = getCatalogEntry('spells', 'wish')
    expect(wish.name).toBe('Wish')
    expect(wish.i18n).toMatchObject({ locale: 'pt-BR', nomePt: 'Desejo' })
    expect(typeof wish.i18n.descricaoPt).toBe('string')
    expect(wish.description).toBe(rawRecord('spells', 'wish').description)
    // nv 4 com `higher_level` separado (formato da fase 2: `campos.higher_level`).
    const banishment = getCatalogEntry('spells', 'banishment')
    expect(banishment.i18n).toMatchObject({ locale: 'pt-BR', nomePt: 'Banimento' })
    expect(typeof banishment.i18n.campos.higher_level).toBe('string')
    expect(banishment.higher_level).toBe(rawRecord('spells', 'banishment').higher_level)
    const geas = getCatalogEntry('spells', 'geas')
    expect(geas.name).toBe('Geas')
    expect(geas.i18n).toMatchObject({ locale: 'pt-BR' })
    expect(Object.hasOwn(geas.i18n, 'nomePt')).toBe(false)
    const prone = getCatalogEntry('conditions', 'prone')
    expect(prone.name).toBe('Prone')
    expect(prone.i18n).toMatchObject({ locale: 'pt-BR', nomePt: 'Caído' })
    expect(prone.description).toBe(rawRecord('conditions', 'prone').description)
    // PT-11 (fase 4): monstro CR ≤ 5 tem texto PT-BR nos campos `campos`; a mecânica e a prosa EN do
    // snapshot seguem exatamente iguais.
    const goblinWarrior = getCatalogEntry('monsters', 'goblin-warrior')
    expect(goblinWarrior.name).toBe('Goblin Warrior')
    expect(goblinWarrior.i18n).toMatchObject({ locale: 'pt-BR', nomePt: 'Goblin guerreiro' })
    expect(typeof goblinWarrior.i18n.campos['actions[0].desc']).toBe('string')
    expect(goblinWarrior.actions[0].desc).toBe(rawRecord('monsters', 'goblin-warrior').actions[0].desc)
    expect(goblinWarrior.challenge_rating).toBe(rawRecord('monsters', 'goblin-warrior').challenge_rating)
    const owlbear = getCatalogEntry('monsters', 'owlbear')
    expect(Object.hasOwn(owlbear.i18n, 'nomePt')).toBe(false)
    // PT-13 (fase 5c): monstro CR > 5 também tem texto PT-BR nos `campos` (monsters 341/341: CR ≤ 5 + CR > 5).
    const adultRedDragon = getCatalogEntry('monsters', 'adult-red-dragon')
    expect(adultRedDragon.name).toBe('Adult Red Dragon')
    expect(adultRedDragon.i18n).toMatchObject({ locale: 'pt-BR', nomePt: 'Dragão vermelho adulto' })
    expect(typeof adultRedDragon.i18n.campos['legendary_actions[0].desc']).toBe('string')
    expect(adultRedDragon.actions[0].desc).toBe(rawRecord('monsters', 'adult-red-dragon').actions[0].desc)
    expect(adultRedDragon.challenge_rating).toBe(rawRecord('monsters', 'adult-red-dragon').challenge_rating)
    // CR 10: auto-homônimo (nome PT = EN) fica sem `nomePt`, como decidido em `regras.fase5`.
    const aboleth = getCatalogEntry('monsters', 'aboleth')
    expect(aboleth.name).toBe('Aboleth')
    expect(aboleth.i18n).toMatchObject({ locale: 'pt-BR' })
    expect(Object.hasOwn(aboleth.i18n, 'nomePt')).toBe(false)
    expect(typeof aboleth.i18n.campos['special_abilities[0].desc']).toBe('string')
    // Tarrasque está na lista canônica EN (sem `nomePtAprovado`): fica sem `nomePt`.
    const tarrasque = getCatalogEntry('monsters', 'tarrasque')
    expect(tarrasque.name).toBe('Tarrasque')
    expect(Object.hasOwn(tarrasque.i18n, 'nomePt')).toBe(false)
    // PT-17 (fase 7): recorte A–L de `magic-items` agora tem texto PT-BR (`descricaoPt` = `desc` do
    // snapshot unido por "\n"); `magic-items/armor` ganha `nomePt` «Armadura» e a prosa EN segue intacta.
    const magicArmor = getCatalogEntry('magic-items', 'armor')
    expect(magicArmor.name).toBe('Armor')
    expect(magicArmor.i18n).toMatchObject({ locale: 'pt-BR', nomePt: 'Armadura' })
    expect(typeof magicArmor.i18n.descricaoPt).toBe('string')
    expect(magicArmor.desc).toEqual(rawRecord('magic-items', 'armor').desc)
    // `Bag of Holding` é nome canônico EN: fica SEM `nomePt` (o nome segue EN no texto também).
    const bagOfHolding = getCatalogEntry('magic-items', 'bag-of-holding')
    expect(bagOfHolding.name).toBe('Bag of Holding')
    expect(bagOfHolding.i18n).toMatchObject({ locale: 'pt-BR' })
    expect(Object.hasOwn(bagOfHolding.i18n, 'nomePt')).toBe(false)
    expect(bagOfHolding.i18n.descricaoPt).toContain('Bag of Holding')
    // PT-19 (fase 7b): o recorte M–Z de `magic-items` também tem texto PT-BR (`descricaoPt` = `desc`
    // do snapshot unido por "\n") e `nomePt` em 154/154 — `magic-items` fecha 277/277.
    const vorpalSword = getCatalogEntry('magic-items', 'vorpal-sword')
    expect(vorpalSword.name).toBe('Vorpal Sword')
    expect(vorpalSword.i18n).toMatchObject({ locale: 'pt-BR', nomePt: 'Espada vorpal' })
    expect(typeof vorpalSword.i18n.descricaoPt).toBe('string')
    expect(vorpalSword.desc).toEqual(rawRecord('magic-items', 'vorpal-sword').desc)

    const byName = searchCatalog({ q: 'fireball', type: 'spells', limit: 5 })
    expect(byName.results[0]).toMatchObject({ index: 'fireball', name: 'Fireball', nomePt: null })
    const byAlias = searchCatalog({ q: 'bola de fogo', type: 'spells', limit: 5 })
    expect(byAlias.results.some((item) => item.index === 'fireball')).toBe(true)
    const byConditionAlias = searchCatalog({ q: 'caido', type: 'conditions', limit: 5 })
    expect(byConditionAlias.results.some((item) => item.index === 'prone')).toBe(true)
    const proneByNamePt = searchCatalog({ q: 'prone', type: 'conditions', limit: 5 })
    expect(proneByNamePt.results[0]).toMatchObject({ index: 'prone', name: 'Prone', nomePt: 'Caído' })
  })

  it('PT-21 (fase 8) — classes/subclasses/subspecies/backgrounds/traits: nomePt onde há nome, prosa só onde o snapshot tem campo de prosa', () => {
    clearCatalogCache()
    // `classes`/`subspecies`/`backgrounds` não têm `description`/`desc` no snapshot → só `nomePt`
    // como prosa própria. A prosa ANINHADA de `classes`/`backgrounds` (`spellcasting.info[].desc[]`,
    // `equipment_options[].desc`…) tem path aceito desde 01/01/2027 (REV42-02,
    // `OVERLAY_PROSE_DEEP_PATHS`) e `campos` preenchido desde o PT-23 (122 caminhos, 16 registros).
    const fighter = getCatalogEntry('classes', 'fighter')
    expect(fighter.name).toBe('Fighter')
    expect(fighter.i18n).toMatchObject({ locale: 'pt-BR', nomePt: 'Guerreiro' })
    expect(Object.keys(fighter.i18n.campos)).toHaveLength(3) // PT-23: primary_ability + 2 escolhas
    expect(fighter.i18n.campos['primary_ability.desc']).toBe('Força ou Destreza')
    expect(fighter.hit_die).toBe(rawRecord('classes', 'fighter').hit_die)
    expect(getCatalogEntry('subspecies', 'draconic-ancestor-black').i18n).toEqual({
      locale: 'pt-BR',
      nomePt: 'Ancestral dracônico: Negro',
    })
    expect(getCatalogEntry('backgrounds', 'acolyte').i18n).toMatchObject({
      locale: 'pt-BR',
      nomePt: 'Acólito',
    })
    expect(Object.keys(getCatalogEntry('backgrounds', 'acolyte').i18n.campos)).toEqual([
      'equipment_options[0].desc',
    ])
    // `subclasses` tem `description` (→ `descricaoPt`), `summary` e `features[i].description` (→ `campos`).
    const lifeDomain = getCatalogEntry('subclasses', 'life-domain')
    expect(lifeDomain.name).toBe('Life Domain')
    expect(lifeDomain.i18n).toMatchObject({ locale: 'pt-BR', nomePt: 'Domínio da Vida' })
    expect(lifeDomain.i18n.descricaoPt).toContain('O Domínio da Vida concentra-se na energia positiva')
    expect(lifeDomain.i18n.campos.summary).toBe('Acalme as feridas do mundo')
    expect(Object.keys(lifeDomain.i18n.campos)).toHaveLength(6) // summary + features[0..4]
    expect(lifeDomain.i18n.campos['features[1].description']).toContain('Magias do Domínio da Vida')
    expect(lifeDomain.features[1].description).toBe(rawRecord('subclasses', 'life-domain').features[1].description)
    expect(lifeDomain.description).toBe(rawRecord('subclasses', 'life-domain').description)
    // `traits` tem `description` (→ `descricaoPt`) e `nomePt`; `Fire Bolt` é nome canônico EN sem
    // `nomePtAprovado` → `traits/lineage-spell-fire-bolt` fica sem `nomePt` (só `descricaoPt`).
    const stonecunning = getCatalogEntry('traits', 'stonecunning')
    expect(stonecunning.i18n).toMatchObject({ locale: 'pt-BR', nomePt: 'Conhecimento da pedra' })
    expect(stonecunning.i18n.descricaoPt).toContain('Sentido Sísmico com alcance de 60 pés')
    expect(stonecunning.description).toBe(rawRecord('traits', 'stonecunning').description)
    const fireBoltTrait = getCatalogEntry('traits', 'lineage-spell-fire-bolt')
    expect(fireBoltTrait.name).toBe('Fire Bolt')
    expect(fireBoltTrait.i18n).toEqual({ locale: 'pt-BR', descricaoPt: 'Você conhece a magia Fire Bolt.' })
    expect(getCatalogEntry('traits', 'draconic-breath-weapon-fire').i18n.nomePt).toBe('Arma de sopro: fogo')
    // Busca: nome EN continua 1º; o nome PT novo acha as duas categorias de nome igual.
    const guerreiro = searchCatalog({ q: 'guerreiro', limit: 3 }).results.map((item) => `${item.type}/${item.index}`)
    expect(guerreiro[0]).toBe('classes/fighter')
    const barbaro = searchCatalog({ q: 'bárbaro', limit: 3 }).results.map((item) => `${item.type}/${item.index}`)
    expect(barbaro.slice(0, 2)).toEqual(['classes/barbarian', 'subclasses/path-of-the-berserker'])
    expect(searchCatalog({ q: 'evocador', limit: 3 }).results[0]).toMatchObject({
      type: 'subclasses',
      index: 'evoker',
      nomePt: 'Evocador',
    })
    expect(searchCatalog({ q: 'fighter', limit: 3 }).results[0]).toMatchObject({
      type: 'classes',
      index: 'fighter',
      nomePt: 'Guerreiro',
    })
  })

  it('REV31-01 — «escudo» abre com os nomes PT exatos (nome PT exato vence o alias escudo→shield)', () => {
    clearCatalogCache()
    // Antes: spells/shield e magic-items/shield (homônimos EN sem nomePt) empatavam em 3
    // com equipment/shield via alias escudo→shield e ganhavam pelo TYPE_ORDER.
    // PT-19 (fase 7b): `magic-items/shield` («Escudo», nome canônico `Shield` aprovado em
    // `nomePtAprovado`) passa a ser nome PT exato também — os dois itens de nome exato «Escudo»
    // abrem a busca (1º magic-items/shield, 2º equipment/shield, desempate por TYPE_ORDER).
    const escudo = searchCatalog({ q: 'escudo', limit: 10 })
    expect(escudo.results[0]).toMatchObject({ type: 'magic-items', index: 'shield', name: 'Shield', nomePt: 'Escudo' })
    expect(escudo.results[1]).toMatchObject({ type: 'equipment', index: 'shield', name: 'Shield', nomePt: 'Escudo' })
    // FIX-SEARCH: `spells/shield` é registro TRADUZIDO (prosa PT no overlay; só o nome ficou EN por
    // decisão de `nomes-canonicos-EN.json`) e casa o alias exato `escudo` = `shield` (faixa 4) —
    // fica em 3º, acima dos nomes PT mais longos `Escudo de Fogo` / `Escudo da Fé` (prefixo, 5),
    // que passam a 4º e 5º. A exigência do REV31-01 segue: o equipamento (nome PT exato) não perde
    // para os homônimos EN; perde só para o item mágico de nome PT exato.
    expect(escudo.results[2]).toMatchObject({ type: 'spells', index: 'shield', nomePt: null })
    expect(escudo.results[3]).toMatchObject({ type: 'spells', index: 'fire-shield', nomePt: 'Escudo de Fogo' })
    expect(escudo.results[4]).toMatchObject({ type: 'spells', index: 'shield-of-faith', nomePt: 'Escudo da Fé' })
    const names = escudo.results.map((item) => `${item.type}/${item.index}`)
    expect(names).toContain('spells/shield')
    expect(names).toContain('magic-items/shield')
    // Os homônimos EN continuam acháveis, mas depois dos dois nomes PT exatos «Escudo».
    expect(names.indexOf('spells/shield')).toBeGreaterThan(0)
    expect(names.indexOf('magic-items/shield')).toBeLessThan(names.indexOf('spells/shield'))
    expect(names.indexOf('equipment/shield')).toBeLessThan(names.indexOf('spells/shield'))
    expect(names.indexOf('equipment/shield')).toBeLessThan(names.indexOf('spells/shield-of-faith'))
    // Filtro por tipo continua com equipment/shield em 1º.
    const onlyEquipment = searchCatalog({ q: 'escudo', type: 'equipment', limit: 5 })
    expect(onlyEquipment.results[0]).toMatchObject({ type: 'equipment', index: 'shield', nomePt: 'Escudo' })
  })

  it('REV31-01 — «armadura» abre com as armaduras (PT-17/fase 7 + PT-19/fase 7b: as armaduras mágicas ganham nomePt PT e entram no topo)', () => {
    clearCatalogCache()
    // Antes (fases 1–6): magic-items/armor, armor-1..3 e armor-of-* (alias armadura→armor, score 3/4)
    // ocupavam as 8 primeiras posições e as armaduras de equipment só apareciam a partir do 9º, porque
    // `magic-items` estava «só EN». PT-11 (fase 4): monsters/animated-armor entrava em 8º. PT-15 (fase 6):
    // preparou o terreno com `magic-items` ainda sem i18n.
    // PT-17 (fase 7, recorte A–L): `magic-items/armor` («Armadura»), `armor-1..3` («Armadura +1/+2/+3») e
    // `armor-of-*` agora são registros TRADUZIDOS — abrem por nome PT exato/prefixo, como qualquer outro
    // item de nome PT.
    // PT-19 (fase 7b, recorte M–Z): `mithral-armor` («Armadura de mitral») e `plate-armor-of-etherealness`
    // («Armadura completa de etereidade») entram em 13º e 14º; `equipment/hide-armor` («Armadura de
    // peles») passa a 15º (índice 14).
    const armadura = searchCatalog({ q: 'armadura', limit: 20 })
    const top12 = armadura.results.slice(0, 12).map((item) => `${item.type}/${item.index}`)
    expect(top12).toEqual([
      'magic-items/armor',
      'spells/mage-armor',
      'magic-items/adamantine-armor',
      'magic-items/armor-1',
      'magic-items/armor-2',
      'magic-items/armor-3',
      'magic-items/armor-of-invulnerability',
      'magic-items/armor-of-resistance',
      'magic-items/armor-of-vulnerability',
      'magic-items/demon-armor',
      'magic-items/dwarven-plate',
      'magic-items/glamoured-studded-leather',
    ])
    expect(armadura.results.slice(0, 12).every((item) => /armadura/i.test(item.nomePt ?? ''))).toBe(true)
    expect(`${armadura.results[12].type}/${armadura.results[12].index}`).toBe('magic-items/mithral-armor')
    expect(`${armadura.results[13].type}/${armadura.results[13].index}`).toBe('magic-items/plate-armor-of-etherealness')
    expect(`${armadura.results[14].type}/${armadura.results[14].index}`).toBe('equipment/hide-armor')
    // O item que antes caía atrás por ser «só EN» agora abre com o nome PT exato.
    expect(armadura.results[0]).toMatchObject({ type: 'magic-items', index: 'armor', nomePt: 'Armadura' })
    expect(armadura.results[3]).toMatchObject({ type: 'magic-items', index: 'armor-1', nomePt: 'Armadura +1' })
  })

  it('REV31-01 — regressões: «bola de fogo» (alias), «fogo» (alias atrás de nome PT) e busca EN intactas', () => {
    clearCatalogCache()
    const bola = searchCatalog({ q: 'bola de fogo', limit: 5 })
    // FIX-SEARCH: `spells/fireball` volta a 1º — o alias exato `bola de fogo` = `fireball` (faixa 4,
    // registro traduzido) vence o nome PT mais longo «Bola de Fogo com Atraso» (prefixo, faixa 5) de
    // `spells/delayed-blast-fireball`, que segue em 2º.
    expect(bola.results[0]).toMatchObject({ type: 'spells', index: 'fireball', name: 'Fireball' })
    expect(bola.results[1]).toMatchObject({ type: 'spells', index: 'delayed-blast-fireball', nomePt: 'Bola de Fogo com Atraso' })
    // Sem nome PT na disputa, o alias mantém a força antiga (fire-shield/fire-storm/flame-strike no topo).
    const fogo = searchCatalog({ q: 'fogo', limit: 12 }).results.map((item) => `${item.type}/${item.index}`)
    expect(fogo[0]).toBe('spells/faerie-fire')
    expect(fogo).toContain('spells/fire-shield')
    expect(fogo).toContain('spells/fire-storm')
    // PT-15 (fase 6): os nomes PT novos com «fogo» entram no top-12 (Parede de Fogo, Bola de Fogo com Atraso).
    expect(fogo).toContain('spells/wall-of-fire')
    expect(fogo).toContain('spells/delayed-blast-fireball')
    // Busca EN: nome EN direto continua vencendo o nome PT e o alias (mesma ordem do PT-9).
    const shield = searchCatalog({ q: 'shield', limit: 5 }).results.map((item) => `${item.type}/${item.index}`)
    expect(shield.slice(0, 3)).toEqual(['spells/shield', 'magic-items/shield', 'equipment/shield'])
    const armor = searchCatalog({ q: 'armor', limit: 5 })
    expect(armor.results[0]).toMatchObject({ type: 'magic-items', index: 'armor' })
    const fireball = searchCatalog({ q: 'fireball', type: 'spells', limit: 3 })
    expect(fireball.results[0]).toMatchObject({ index: 'fireball', name: 'Fireball' })
  })

  it('FIX-SEARCH — «bola de fogo»: alias exato de registro traduzido vence nome PT mais longo (prefixo)', () => {
    clearCatalogCache()
    // Causa: `spells/fireball` não tem `nomePt` (o nome fica em EN por decisão de
    // `nomes-canonicos-EN.json`), então «bola de fogo» só o alcança pelo alias pt-BR → EN;
    // `spells/delayed-blast-fireball` tem `nomePt` «Bola de Fogo com Atraso» e casava por prefixo.
    // Antes as faixas eram PT (3–5) sempre à frente do alias (6–8) → delayed-blast em 1º.
    const bola = searchCatalog({ q: 'bola de fogo', limit: 5 })
    expect(bola.results[0]).toMatchObject({ type: 'spells', index: 'fireball', name: 'Fireball', nomePt: null })
    expect(bola.results[1]).toMatchObject({
      type: 'spells',
      index: 'delayed-blast-fireball',
      nomePt: 'Bola de Fogo com Atraso',
    })
    expect(bola.total).toBe(18)
    // Filtro por tipo devolve o mesmo 1º lugar (o ranking não depende do recorte).
    const onlySpells = searchCatalog({ q: 'bola de fogo', type: 'spells', limit: 5 })
    expect(onlySpells.total).toBe(2)
    expect(onlySpells.results[0]).toMatchObject({ index: 'fireball' })
    // Caixa e acento não mudam a ordem (normalização).
    expect(searchCatalog({ q: 'Bola de Fogo', limit: 5 }).results[0]).toMatchObject({ index: 'fireball' })
    expect(searchCatalog({ q: 'BOLA DE FOGO', limit: 5 }).results[0]).toMatchObject({ index: 'fireball' })
    // Mesmo critério numa consulta cujo nome PT candidato é bem mais longo: «curar ferimentos».
    const cura = searchCatalog({ q: 'curar ferimentos', limit: 5 })
    expect(cura.results[0]).toMatchObject({ type: 'spells', index: 'cure-wounds', nomePt: null })
    expect(cura.results[1]).toMatchObject({
      type: 'spells',
      index: 'mass-cure-wounds',
      nomePt: 'Curar Ferimentos em Massa',
    })
    // Nome PT exato continua vencendo o alias (REV31-01): «caido» e
    // «palavra curativa» abrem com o registro de nome PT.
    expect(searchCatalog({ q: 'caido', limit: 3 }).results[0]).toMatchObject({
      type: 'conditions',
      index: 'prone',
      nomePt: 'Caído',
    })
    expect(searchCatalog({ q: 'palavra curativa', limit: 3 }).results[0]).toMatchObject({
      type: 'spells',
      index: 'healing-word',
    })
    // Alias de registro SEM nomePt (`spells/shield`, cujo nome fica EN) não sobe: fica atrás de todo
    // nome PT exato. PT-19 (fase 7b): `magic-items/shield` ganhou nomePt «Escudo», então os dois nomes
    // exatos abrem a busca e o alias de `spells/shield` fica em 3º.
    const escudo = searchCatalog({ q: 'escudo', limit: 10 }).results.map((item) => `${item.type}/${item.index}`)
    expect(escudo[0]).toBe('magic-items/shield')
    expect(escudo[1]).toBe('equipment/shield')
    expect(escudo[2]).toBe('spells/shield')
    expect(escudo.indexOf('spells/shield')).toBeGreaterThan(escudo.indexOf('equipment/shield'))
    // Busca EN intacta: «fireball» (nome EN exato) segue em 1º e «wish» também.
    expect(searchCatalog({ q: 'fireball', limit: 5 }).results[0]).toMatchObject({
      type: 'spells',
      index: 'fireball',
    })
    expect(searchCatalog({ q: 'fireball', type: 'spells', limit: 3 }).results[0]).toMatchObject({
      index: 'fireball',
    })
    expect(searchCatalog({ q: 'wish', limit: 3 }).results[0]).toMatchObject({
      type: 'spells',
      index: 'wish',
      nomePt: 'Desejo',
    })
  })

  it('REV31-02/03/04 — 3 strings do equipment da fase 3 (corrimão, sílex, tampa)', () => {
    clearCatalogCache()
    const hook = getCatalogEntry('equipment', 'grappling-hook').i18n.descricaoPt
    expect(hook).toContain('em um corrimão, uma saliência ou outro apoio')
    expect(hook).not.toMatch(/uma grade/i)
    expect(hook).toContain('CD 13')
    const box = getCatalogEntry('equipment', 'tinderbox').i18n
    expect(box.nomePt).toBe('Caixa de pederneira')
    expect(box.descricaoPt).toContain('contendo sílex, ferro de fogo e acendalha')
    expect(box.descricaoPt).not.toContain('contendo pederneira')
    expect(box.descricaoPt).toContain('1 minuto')
    const lantern = getCatalogEntry('equipment', 'lantern-hooded').i18n
    expect(lantern.nomePt).toBe('Lanterna coberta')
    expect(lantern.descricaoPt).toContain('você pode baixar a tampa, reduzindo a luz')
    expect(lantern.descricaoPt).toContain('ou levantá-la novamente')
    expect(lantern.descricaoPt).not.toMatch(/abafador/i)
    expect(lantern.descricaoPt).toContain('30 pés')
  })
})

describe('PT-1 — sem overlay / overlay vazio → catálogo sobe só em EN', () => {
  it('diretório sem pt-BR: status absent, 200/EN, busca EN ok', () => {
    const dir = makeCatalogFixture()
    const warn = makeWarnLogger()
    clearCatalogCache()
    const loaded = loadCatalog({ catalogDir: dir, logger: warn.logger })
    expect(loaded.overlay.status).toBe('absent')
    expect(loaded.overlay.entries.size).toBe(0)
    expect(warn.entries).toHaveLength(0)

    clearCatalogCache()
    const prone = getCatalogEntry('conditions', 'prone', { catalogDir: dir })
    expect(prone.name).toBe('Prone')
    expect(prone.description).toBe(rawRecord('conditions', 'prone').description)
    expect(Object.hasOwn(prone, 'i18n')).toBe(false)
    const found = searchCatalog({ q: 'prone', type: 'conditions', catalogDir: dir })
    expect(found.results[0]).toMatchObject({ index: 'prone', name: 'Prone', nomePt: null })
  })

  it('overlay com entries vazio: status loaded, 0 entradas, API sem i18n', () => {
    const dir = makeCatalogFixture()
    writeOverlay(dir, overlayDocument({}))
    clearCatalogCache()
    const loaded = loadCatalog({ catalogDir: dir })
    expect(loaded.overlay.status).toBe('loaded')
    expect(loaded.overlay.entries.size).toBe(0)
    clearCatalogCache()
    const fireball = getCatalogEntry('spells', 'fireball', { catalogDir: dir })
    expect(Object.hasOwn(fireball, 'i18n')).toBe(false)
  })
})

describe('PT-1 — com overlay: merge aditivo, mecânica intacta', () => {
  let dir
  beforeAll(() => {
    dir = makeCatalogFixture()
    writeOverlay(dir, SAMPLE_OVERLAY)
    clearCatalogCache()
  })

  it('entrada com nomePt/descricaoPt: i18n presente, nome EN e descrição EN intactos', () => {
    clearCatalogCache()
    const entry = getCatalogEntry('conditions', 'prone', { catalogDir: dir })
    const raw = rawRecord('conditions', 'prone')
    expect(entry.name).toBe('Prone')
    expect(entry.description).toBe(raw.description)
    expect(entry.i18n).toEqual({
      locale: 'pt-BR',
      nomePt: 'Caído',
      descricaoPt: SAMPLE_OVERLAY.entries['conditions/prone'].descricaoPt,
    })
    // Campos mecânicos: cópia sem `i18n` é deep-equal ao registro do snapshot.
    const { i18n, ...withoutI18n } = entry
    expect(withoutI18n).toEqual(raw)
    // O registro do snapshot em memória não é mutado.
    expect(Object.hasOwn(raw, 'i18n')).toBe(false)
    const first = getCatalogEntry('conditions', 'prone', { catalogDir: dir })
    const second = getCatalogEntry('conditions', 'prone', { catalogDir: dir })
    expect(first).not.toBe(second)
    expect(first.i18n).toEqual(second.i18n)
  })

  it('spells/fireball: campos.higher_level em PT; level/damage/school/classes em EN', () => {
    clearCatalogCache()
    const entry = getCatalogEntry('spells', 'fireball', { catalogDir: dir })
    const raw = rawRecord('spells', 'fireball')
    expect(entry.name).toBe('Fireball')
    expect(entry.i18n.descricaoPt).toBe(SAMPLE_OVERLAY.entries['spells/fireball'].descricaoPt)
    expect(entry.i18n.campos.higher_level).toBe(
      SAMPLE_OVERLAY.entries['spells/fireball'].campos.higher_level,
    )
    expect(Object.hasOwn(entry.i18n, 'nomePt')).toBe(false)
    // Mecânica: mesmos valores do snapshot (dano em dados, nível, escola…).
    expect(entry.level).toBe(raw.level)
    expect(entry.damage).toEqual(raw.damage)
    expect(entry.school).toEqual(raw.school)
    expect(entry.classes).toEqual(raw.classes)
    expect(entry.range).toEqual(raw.range)
    expect(entry.components).toEqual(raw.components)
    expect(entry.casting_time).toBe(raw.casting_time)
    expect(entry.duration).toBe(raw.duration)
    expect(entry.higher_level).toBe(raw.higher_level)
    const { i18n, ...withoutI18n } = entry
    expect(withoutI18n).toEqual(raw)
  })

  it('monsters/aboleth: campos actions[0].desc em PT; CA/PV/CR/habilidades intactos', () => {
    clearCatalogCache()
    const entry = getCatalogEntry('monsters', 'aboleth', { catalogDir: dir })
    const raw = rawRecord('monsters', 'aboleth')
    expect(entry.i18n.campos['actions[0].desc']).toBe(
      SAMPLE_OVERLAY.entries['monsters/aboleth'].campos['actions[0].desc'],
    )
    expect(entry.armor_class).toEqual(raw.armor_class)
    expect(entry.armor_class[0].value).toBe(17)
    expect(entry.hit_points).toBe(raw.hit_points)
    expect(entry.challenge_rating).toBe(raw.challenge_rating)
    expect(entry.saving_throws).toEqual(raw.saving_throws)
    expect(entry.proficiencies).toEqual(raw.proficiencies)
    expect(entry.actions[0].desc).toBe(raw.actions[0].desc)
    const { i18n, ...withoutI18n } = entry
    expect(withoutI18n).toEqual(raw)
  })

  it('item sem entrada no overlay: nenhum bloco i18n (fallback EN)', () => {
    clearCatalogCache()
    const blinded = getCatalogEntry('conditions', 'blinded', { catalogDir: dir })
    expect(blinded.name).toBe('Blinded')
    expect(Object.hasOwn(blinded, 'i18n')).toBe(false)
    const found = searchCatalog({ q: 'fire', type: 'spells', limit: 10, catalogDir: dir })
    const nonTranslated = found.results.find((item) => item.index === 'fire-shield')
    if (nonTranslated) expect(nonTranslated.nomePt).toBeNull()
  })
})

describe('PT-1 — busca EN+PT', () => {
  let dir
  beforeAll(() => {
    dir = makeCatalogFixture()
    writeOverlay(dir, SAMPLE_OVERLAY)
    clearCatalogCache()
  })

  it('busca por nome PT acha o item e devolve o nome EN junto', () => {
    clearCatalogCache()
    const byNamePt = searchCatalog({ q: 'caido', type: 'conditions', catalogDir: dir })
    expect(byNamePt.results[0]).toMatchObject({
      type: 'conditions',
      index: 'prone',
      name: 'Prone',
      nomePt: 'Caído',
    })
    // Nome EN direto continua vencendo (score 0) e não muda o resultado.
    const byNameEn = searchCatalog({ q: 'prone', type: 'conditions', catalogDir: dir })
    expect(byNameEn.results[0]).toMatchObject({ index: 'prone', name: 'Prone', nomePt: 'Caído' })
  })

  it('busca por texto PT (descricaoPt e campos) acha o item', () => {
    clearCatalogCache()
    const byDescription = searchCatalog({ q: 'nao pode se mover', type: 'conditions', catalogDir: dir })
    expect(byDescription.results[0]).toMatchObject({ index: 'prone', name: 'Prone' })
    const byCampo = searchCatalog({ q: 'espaco de magia', type: 'spells', catalogDir: dir })
    expect(byCampo.results.some((item) => item.index === 'fireball')).toBe(true)
    const byMonsterCampo = searchCatalog({
      q: 'ataques de tentaculo',
      type: 'monsters',
      catalogDir: dir,
    })
    expect(byMonsterCampo.results[0]).toMatchObject({ index: 'aboleth', name: 'Aboleth' })
  })

  it('acerto direto de nome EN vence nome PT mesmo quando o PT aponta para outro item', () => {
    const collide = makeCatalogFixture()
    writeOverlay(
      collide,
      overlayDocument({
        'conditions/prone': { nomePt: 'Fireball' },
        'spells/fireball': { nomePt: 'Bola de fogo' },
      }),
    )
    clearCatalogCache()
    const found = searchCatalog({ q: 'fireball', limit: 10, catalogDir: collide })
    expect(found.results[0]).toMatchObject({ type: 'spells', index: 'fireball', name: 'Fireball' })
    const prone = found.results.find(
      (item) => item.type === 'conditions' && item.index === 'prone',
    )
    expect(prone).toBeDefined()
    expect(found.results.indexOf(prone)).toBeGreaterThan(0)
    // Busca por nome PT do fireball ("Bola de fogo") acha o fireball (score 3/4/5).
    const byPt = searchCatalog({ q: 'bola de fogo', limit: 10, catalogDir: collide })
    expect(byPt.results[0]).toMatchObject({ type: 'spells', index: 'fireball', nomePt: 'Bola de fogo' })
  })
})

describe('PT-1 — overlay inválido: validador estrito falha, runtime degrada para EN (nunca 503)', () => {
  const cases = [
    {
      name: 'id inexistente no snapshot',
      code: 'overlay_unknown_id',
      entries: { 'spells/nao-existe-xyz': { nomePt: 'Nada' } },
    },
    {
      name: 'chave mecânica na entrada',
      code: 'overlay_invalid_key',
      entries: { 'conditions/prone': { nomePt: 'Caído', armor_class: 15 } },
    },
    {
      name: 'chave index na entrada',
      code: 'overlay_invalid_key',
      entries: { 'conditions/prone': { nomePt: 'Caído', index: 'caido' } },
    },
    {
      name: 'caminho de prosa fora da lista (damage.damage_dice)',
      code: 'overlay_invalid_path',
      entries: { 'spells/fireball': { campos: { 'damage.damage_dice': '99d6' } } },
    },
    {
      name: 'índice de array fora do registro',
      code: 'overlay_invalid_path',
      entries: { 'monsters/aboleth': { campos: { 'actions[99].desc': 'x' } } },
    },
    {
      name: 'caminho com chave errada (actions[0].name)',
      code: 'overlay_invalid_path',
      entries: { 'monsters/aboleth': { campos: { 'actions[0].name': 'x' } } },
    },
    {
      name: 'valor com HTML',
      code: 'overlay_invalid_value',
      entries: { 'conditions/prone': { descricaoPt: '<b>Caído</b>' } },
    },
    {
      name: 'nomePt vazio',
      code: 'overlay_invalid_value',
      entries: { 'conditions/prone': { nomePt: '   ' } },
    },
    {
      name: 'entrada sem nenhum texto (nomePt: null)',
      code: 'overlay_empty_entry',
      entries: { 'conditions/prone': { nomePt: null } },
    },
  ]

  for (const testCase of cases) {
    it(`${testCase.name} → ${testCase.code}`, () => {
      const dir = makeCatalogFixture()
      const overlay = overlayDocument(testCase.entries)
      writeOverlay(dir, overlay)
      const warn = makeWarnLogger()

      // Validador estrito (script/CI) lança com o código específico.
      clearCatalogCache()
      const loaded = loadCatalog({ catalogDir: dir, logger: warn.logger })
      expect(() =>
        readOverlayStrict({
          catalogDir: dir,
          snapshot: loaded.snapshot,
          snapshotSha256: SNAPSHOT_SHA256,
        }),
      ).toThrowError(CatalogI18nError)
      try {
        readOverlayStrict({
          catalogDir: dir,
          snapshot: loaded.snapshot,
          snapshotSha256: SNAPSHOT_SHA256,
        })
      } catch (error) {
        expect(error.code).toBe(testCase.code)
      }

      // Runtime: degrada para EN, loga, e o catálogo continua servindo EN.
      expect(loaded.overlay.status).toBe('invalid')
      expect(loaded.overlay.code).toBe(testCase.code)
      expect(loaded.overlay.entries.size).toBe(0)
      expect(warn.entries.length).toBe(1)
      expect(warn.entries[0].payload.code).toBe(testCase.code)
      clearCatalogCache()
      expect(getCatalogEntry('conditions', 'prone', { catalogDir: dir }).i18n).toBeUndefined()
    })
  }

  it('JSON inválido no overlay → overlay_invalid_json, degrada EN', () => {
    const dir = makeCatalogFixture()
    writeOverlay(dir, null, {
      rawText: '{ isso nao e json',
      manifest: {
        schemaVersion: 1,
        locale: 'pt-BR',
        file: 'catalog.pt-BR.json',
        sha256: '0'.repeat(64),
        bytes: 0,
        entries: 0,
        sourceSnapshot: 'srd-5.2.1.json',
      },
    })
    const warn = makeWarnLogger()
    clearCatalogCache()
    const loaded = loadCatalog({ catalogDir: dir, logger: warn.logger })
    expect(loaded.overlay.status).toBe('invalid')
    expect(loaded.overlay.code).toBe('overlay_invalid_json')
    expect(warn.entries[0].payload.code).toBe('overlay_invalid_json')
  })

  it('manifesto ausente, hash divergente e contagem divergente degradam EN', () => {
    const absent = makeCatalogFixture()
    writeOverlay(absent, SAMPLE_OVERLAY, { skipManifest: true })
    clearCatalogCache()
    const warnAbsent = makeWarnLogger()
    expect(loadCatalog({ catalogDir: absent, logger: warnAbsent.logger }).overlay.code).toBe(
      'overlay_manifest_missing',
    )

    const badHash = makeCatalogFixture()
    const bytes = Buffer.from(`${JSON.stringify(SAMPLE_OVERLAY, null, 2)}\n`, 'utf8')
    const goodManifest = buildOverlayManifest({
      overlay: SAMPLE_OVERLAY,
      overlayBytes: bytes,
      snapshotSha256: SNAPSHOT_SHA256,
    })
    writeOverlay(badHash, SAMPLE_OVERLAY, {
      manifest: { ...goodManifest, sha256: 'f'.repeat(64) },
    })
    clearCatalogCache()
    const warnHash = makeWarnLogger()
    expect(loadCatalog({ catalogDir: badHash, logger: warnHash.logger }).overlay.code).toBe(
      'overlay_manifest_hash_mismatch',
    )

    const badCount = makeCatalogFixture()
    writeOverlay(badCount, SAMPLE_OVERLAY, { manifest: { ...goodManifest, entries: 99 } })
    clearCatalogCache()
    const warnCount = makeWarnLogger()
    expect(loadCatalog({ catalogDir: badCount, logger: warnCount.logger }).overlay.code).toBe(
      'overlay_manifest_entries_mismatch',
    )
  })

  it('cabeçalho do overlay errado (locale/edição) → erro de header', () => {
    const dir = makeCatalogFixture()
    const overlay = { ...overlayDocument({}), locale: 'en-US' }
    writeOverlay(dir, overlay)
    clearCatalogCache()
    const warn = makeWarnLogger()
    const loaded = loadCatalog({ catalogDir: dir, logger: warn.logger })
    expect(loaded.overlay.code).toBe('overlay_invalid_header')
    expect(() =>
      validateOverlayDocument({
        overlay,
        manifest: buildOverlayManifest({
          overlay,
          overlayBytes: Buffer.from(`${JSON.stringify(overlay, null, 2)}\n`, 'utf8'),
          snapshotSha256: SNAPSHOT_SHA256,
        }),
        bytes: Buffer.from(`${JSON.stringify(overlay, null, 2)}\n`, 'utf8'),
        snapshot: loaded.snapshot,
        snapshotSha256: SNAPSHOT_SHA256,
      }),
    ).toThrowError(CatalogI18nError)
  })

  it('snapshot com hash errado continua falhando (CATALOG_CORRUPT) — comportamento preservado', () => {
    const dir = makeCatalogFixture({ tamperSnapshot: true })
    writeOverlay(dir, SAMPLE_OVERLAY)
    clearCatalogCache()
    expect(() => loadCatalog({ catalogDir: dir })).toThrowError(CatalogError)
    try {
      loadCatalog({ catalogDir: dir })
    } catch (error) {
      expect(error.code).toBe('CATALOG_CORRUPT')
    }
  })
})

describe('PT-1 — rotas /api/catalog (aditivas, 200 com EN, nunca 503 por overlay)', () => {
  let ctx
  let token
  let overlayDir
  let corruptCtx
  let corruptToken
  let corruptDir
  let corruptWarn

  beforeAll(async () => {
    overlayDir = makeCatalogFixture()
    writeOverlay(overlayDir, SAMPLE_OVERLAY)

    process.env.CATALOG_DIR = overlayDir
    clearCatalogCache()
    const warn = makeWarnLogger()
    ctx = await createTestContext({ logger: warn.logger })
    token = sessionFor(ctx.db, seedUser(ctx.db).id).token

    corruptDir = makeCatalogFixture()
    writeOverlay(
      corruptDir,
      overlayDocument({ 'spells/nao-existe': { nomePt: 'Fantasma' } }),
    )
    corruptWarn = makeWarnLogger()
    corruptCtx = await createTestContext({ logger: corruptWarn.logger })
    corruptToken = sessionFor(corruptCtx.db, seedUser(corruptCtx.db).id).token
  })

  afterAll(async () => {
    await ctx?.cleanup()
    await corruptCtx?.cleanup()
    clearCatalogCache()
  })

  it('GET entries com overlay: entry.i18n traz PT, entry.name/record seguem EN do snapshot', async () => {
    process.env.CATALOG_DIR = overlayDir
    clearCatalogCache()
    const res = await ctx.app.inject({
      method: 'GET',
      url: '/api/catalog/entries/conditions/prone',
      headers: authHeaders(token),
    })
    expect(res.statusCode).toBe(200)
    const body = res.json()
    expect(body.entry.name).toBe('Prone')
    expect(body.entry.i18n).toEqual({
      locale: 'pt-BR',
      nomePt: 'Caído',
      descricaoPt: SAMPLE_OVERLAY.entries['conditions/prone'].descricaoPt,
    })
    // `record` continua exatamente o registro do snapshot (sem bloco i18n).
    expect(body.entry.record).toEqual(rawRecord('conditions', 'prone'))
    expect(Object.hasOwn(body.entry.record, 'i18n')).toBe(false)
  })

  it('GET entries de item sem tradução: i18n null e record EN intacto', async () => {
    process.env.CATALOG_DIR = overlayDir
    clearCatalogCache()
    const res = await ctx.app.inject({
      method: 'GET',
      url: '/api/catalog/entries/conditions/blinded',
      headers: authHeaders(token),
    })
    expect(res.statusCode).toBe(200)
    const body = res.json()
    expect(body.entry.i18n).toBeNull()
    expect(body.entry.record).toEqual(rawRecord('conditions', 'blinded'))
  })

  it('GET entries spells/fireball e monsters/aboleth: PT em entry.i18n.campos, mecânica EN', async () => {
    process.env.CATALOG_DIR = overlayDir
    clearCatalogCache()
    const spell = await ctx.app.inject({
      method: 'GET',
      url: '/api/catalog/entries/spells/fireball',
      headers: authHeaders(token),
    })
    expect(spell.statusCode).toBe(200)
    const spellBody = spell.json()
    expect(spellBody.entry.name).toBe('Fireball')
    expect(spellBody.entry.i18n.campos.higher_level).toBe(
      SAMPLE_OVERLAY.entries['spells/fireball'].campos.higher_level,
    )
    expect(spellBody.entry.record.higher_level).toBe(rawRecord('spells', 'fireball').higher_level)
    expect(spellBody.entry.record.damage).toEqual(rawRecord('spells', 'fireball').damage)

    const monster = await ctx.app.inject({
      method: 'GET',
      url: '/api/catalog/entries/monsters/aboleth',
      headers: authHeaders(token),
    })
    const monsterBody = monster.json()
    expect(monsterBody.entry.record.armor_class).toEqual(
      rawRecord('monsters', 'aboleth').armor_class,
    )
    expect(monsterBody.entry.record.actions[0].desc).toBe(
      rawRecord('monsters', 'aboleth').actions[0].desc,
    )
    expect(monsterBody.entry.i18n.campos['actions[0].desc']).toBe(
      SAMPLE_OVERLAY.entries['monsters/aboleth'].campos['actions[0].desc'],
    )
  })

  it('GET search: acha por PT, devolve nome EN + nomePt; EN continua funcionando', async () => {
    process.env.CATALOG_DIR = overlayDir
    clearCatalogCache()
    const ptName = await ctx.app.inject({
      method: 'GET',
      url: '/api/catalog/search?q=caido&type=conditions',
      headers: authHeaders(token),
    })
    expect(ptName.statusCode).toBe(200)
    expect(ptName.json().results[0]).toMatchObject({
      type: 'conditions',
      index: 'prone',
      name: 'Prone',
      nomePt: 'Caído',
      typeLabel: 'Condições',
    })

    const ptText = await ctx.app.inject({
      method: 'GET',
      url: `/api/catalog/search?q=${encodeURIComponent('espaco de magia')}&type=spells`,
      headers: authHeaders(token),
    })
    expect(ptText.json().results.some((item) => item.index === 'fireball')).toBe(true)

    const en = await ctx.app.inject({
      method: 'GET',
      url: '/api/catalog/search?q=fireball',
      headers: authHeaders(token),
    })
    const enBody = en.json()
    expect(enBody.results[0].index).toBe('fireball')
    expect(enBody.results[0].name).toBe('Fireball')
    expect(enBody.results[0].nomePt).toBeNull()
  })

  it('GET types e license continuam 200', async () => {
    process.env.CATALOG_DIR = overlayDir
    clearCatalogCache()
    const types = await ctx.app.inject({
      method: 'GET',
      url: '/api/catalog/types',
      headers: authHeaders(token),
    })
    expect(types.statusCode).toBe(200)
    expect(types.json().types).toHaveLength(14)
    const license = await ctx.app.inject({ method: 'GET', url: '/api/catalog/license' })
    expect(license.statusCode).toBe(200)
    expect(license.json().license).toBe('CC BY 4.0')
    expect(license.json().modifications).toMatch(/parcialmente traduzidas/i)
    expect(license.json().modifications).not.toMatch(/nenhum texto do SRD foi traduzido/i)
  })

  it('overlay inválido (id inexistente): rotas seguem 200 em EN (nunca 503)', async () => {
    process.env.CATALOG_DIR = corruptDir
    clearCatalogCache()
    const res = await corruptCtx.app.inject({
      method: 'GET',
      url: '/api/catalog/entries/conditions/prone',
      headers: authHeaders(corruptToken),
    })
    expect(res.statusCode).toBe(200)
    expect(res.json().entry.name).toBe('Prone')
    expect(res.json().entry.i18n).toBeNull()
    const search = await corruptCtx.app.inject({
      method: 'GET',
      url: '/api/catalog/search?q=prone&type=conditions',
      headers: authHeaders(corruptToken),
    })
    expect(search.statusCode).toBe(200)
    expect(search.json().results.length).toBeGreaterThan(0)
    expect(corruptWarn.entries.some((entry) => entry.payload.code === 'overlay_unknown_id')).toBe(
      true,
    )
    process.env.CATALOG_DIR = overlayDir
    clearCatalogCache()
  })

  it('snapshot corrompido continua devolvendo 503 catalog_unavailable', async () => {
    const tampered = makeCatalogFixture({ tamperSnapshot: true })
    process.env.CATALOG_DIR = tampered
    clearCatalogCache()
    const broken = await createTestContext()
    try {
      const tokenBroken = sessionFor(broken.db, seedUser(broken.db).id).token
      const res = await broken.app.inject({
        method: 'GET',
        url: '/api/catalog/types',
        headers: authHeaders(tokenBroken),
      })
      expect(res.statusCode).toBe(503)
      expect(res.json().error).toBe('catalog_unavailable')
    } finally {
      await broken.cleanup()
      process.env.CATALOG_DIR = overlayDir
      clearCatalogCache()
    }
  })
})

// REV42-02 (PT-22) — `classes` e `backgrounds` não têm `description`/`desc` no
// topo: a prosa mora em campos aninhados (`spellcasting.info[].desc[]`,
// `proficiency_choices[].desc`, `starting_equipment_options[].desc`,
// `primary_ability.desc`, `equipment_options[].desc`…). O validador estrito
// passou a aceitar esses paths (lista fechada, `OVERLAY_PROSE_DEEP_PATHS`),
// sem afrouxar os existentes. Aqui o overlay NÃO é tocado — os testes de (a)/(b)
// usam fixture; o overlay real só entra na regressão e na medição.
describe('REV42-02 — prosa aninhada de classes e backgrounds: paths aceitos no overlay (FIX-I18N-PATHS)', () => {
  // Prosa PT fictícia (fixture): só para provar que o path resolve PT e que o
  // EN/mecânica seguem intactos. Os textos EN vêm do snapshot real.
  const DEEP_ENTRIES = {
    'classes/bard': {
      nomePt: 'Bardo',
      campos: {
        'primary_ability.desc': 'Carisma',
        'proficiency_choices[0].desc': 'Escolha quaisquer 3 perícias',
        'proficiency_choices[1].desc': 'Três instrumentos musicais de sua escolha',
        'starting_equipment_options[0].desc':
          '(a) Armadura de couro, 2 Adagas, Instrumento musical de sua escolha, Pacote de artista e 19 PO; ou (b) 90 PO',
        'multi_classing.proficiency_choices[0].desc': 'perícia',
        'multi_classing.proficiency_choices[1].desc': 'instrumento musical',
        'spellcasting.info[0].desc[0]':
          'Você conhece dois truques de sua escolha da lista de magias de Bardo.',
        'spellcasting.info[0].desc[1]':
          'Sempre que você ganha um nível de Bardo, pode trocar um de seus truques por outro truque da lista.',
        'spellcasting.info[1].desc[0]':
          'A tabela de Características de Bardo mostra quantos espaços de magia você tem para conjurar suas magias de nível 1+.',
      },
    },
    'classes/monk': {
      campos: {
        'proficiency_choices[1].from.options[0].choice.desc': 'ferramentas de artesão',
        'proficiency_choices[1].from.options[1].choice.desc': 'instrumento musical',
        'starting_equipment_options[0].from.options[0].items[2].choice.desc':
          'Ferramentas de artesão ou instrumento musical',
        'starting_equipment_options[0].from.options[0].items[2].choice.from.options[0].choice.desc':
          'Uma ferramenta de artesão',
        'starting_equipment_options[0].from.options[0].items[2].choice.from.options[1].choice.desc':
          'Um instrumento musical',
      },
    },
    'classes/fighter': {
      // só nomePt: prova o fallback EN da prosa (registro sem campos novos).
      nomePt: 'Guerreiro',
    },
    'backgrounds/acolyte': {
      nomePt: 'Acólito',
      campos: {
        'equipment_options[0].desc':
          'Escolha A ou B: (A) Suprimentos de calígrafo, Livro (orações), Símbolo sagrado, Pergaminho (10 folhas), Túnica, 8 PO; ou (B) 50 PO',
      },
    },
    'backgrounds/soldier': {
      campos: {
        'proficiency_choices[0].desc':
          'Escolha um tipo de conjunto de jogos (veja "Equipamento")',
      },
    },
  }
  // Mesmo overlay + os 3 ids do SAMPLE_OVERLAY (regressão de paths antigos).
  const COMBINED = overlayDocument({ ...SAMPLE_OVERLAY.entries, ...DEEP_ENTRIES })

  function strictResult(entries) {
    const fixtureDir = makeCatalogFixture()
    writeOverlay(fixtureDir, overlayDocument(entries))
    try {
      const result = readOverlayStrict({
        catalogDir: fixtureDir,
        snapshot: RAW_SNAPSHOT,
        snapshotSha256: SNAPSHOT_SHA256,
      })
      return { result, error: null, fixtureDir }
    } catch (error) {
      return { result: null, error, fixtureDir }
    }
  }

  let dir
  beforeAll(() => {
    dir = makeCatalogFixture()
    writeOverlay(dir, COMBINED)
    clearCatalogCache()
  })

  it('(a) validador estrito aceita os 9 templates novos (122 caminhos no snapshot) e resolve PT', () => {
    clearCatalogCache()
    const entries = readOverlayStrict({
      catalogDir: dir,
      snapshot: RAW_SNAPSHOT,
      snapshotSha256: SNAPSHOT_SHA256,
    }).entries
    expect(entries.size).toBe(8) // bard, monk, fighter, acolyte, soldier + prone, fireball, aboleth
    expect(entries.get('classes/bard').campos['spellcasting.info[0].desc[0]']).toBe(
      DEEP_ENTRIES['classes/bard'].campos['spellcasting.info[0].desc[0]'],
    )
    expect(entries.get('backgrounds/acolyte').campos['equipment_options[0].desc']).toBe(
      DEEP_ENTRIES['backgrounds/acolyte'].campos['equipment_options[0].desc'],
    )
  })

  it('(a) classes/bard: spellcasting.info[].desc[], proficiency_choices, starting_equipment_options e primary_ability em PT; EN e mecânica intactos', () => {
    clearCatalogCache()
    const raw = rawRecord('classes', 'bard')
    const bard = getCatalogEntry('classes', 'bard', { catalogDir: dir })
    expect(bard.i18n.locale).toBe('pt-BR')
    expect(bard.i18n.nomePt).toBe('Bardo')
    for (const [path, pt] of Object.entries(DEEP_ENTRIES['classes/bard'].campos)) {
      expect(bard.i18n.campos[path]).toBe(pt)
      // O caminho existe no snapshot com prosa EN (é o mesmo texto que a UI mostra).
      expect(typeof resolveProsePath(raw, path)).toBe('string')
      expect(resolveProsePath(raw, path).length).toBeGreaterThan(0)
    }
    // A prosa EN e os nomes de bloco (`spellcasting.info[].name`) continuam English.
    expect(bard.spellcasting.info[0].desc[0]).toBe(raw.spellcasting.info[0].desc[0])
    expect(bard.spellcasting.info[0].name).toBe('Cantrips')
    expect(bard.proficiency_choices[0].desc).toBe(raw.proficiency_choices[0].desc)
    expect(bard.starting_equipment_options[0].desc).toBe(raw.starting_equipment_options[0].desc)
    expect(bard.primary_ability.desc).toBe(raw.primary_ability.desc)
    // Mecânica intacta: cópia sem `i18n` é deep-equal ao registro do snapshot.
    const { i18n, ...withoutI18n } = bard
    expect(withoutI18n).toEqual(raw)
    expect(Object.hasOwn(raw, 'i18n')).toBe(false)
  })

  it('(a) classes/monk: choice.desc nos 3 níveis de aninhamento; backgrounds/acolyte e soldier: equipment_options/equipamento', () => {
    clearCatalogCache()
    const rawMonk = rawRecord('classes', 'monk')
    const monk = getCatalogEntry('classes', 'monk', { catalogDir: dir })
    expect(monk.i18n.campos).toEqual(DEEP_ENTRIES['classes/monk'].campos)
    expect(monk.proficiency_choices[1].from.options[0].choice.desc).toBe(
      rawMonk.proficiency_choices[1].from.options[0].choice.desc,
    )
    expect({ ...monk, i18n: undefined }).toEqual({ ...rawMonk, i18n: undefined })
    const acolyte = getCatalogEntry('backgrounds', 'acolyte', { catalogDir: dir })
    expect(acolyte.i18n).toEqual({
      locale: 'pt-BR',
      nomePt: 'Acólito',
      campos: DEEP_ENTRIES['backgrounds/acolyte'].campos,
    })
    expect(acolyte.equipment_options[0].desc).toBe(rawRecord('backgrounds', 'acolyte').equipment_options[0].desc)
    const soldier = getCatalogEntry('backgrounds', 'soldier', { catalogDir: dir })
    expect(soldier.i18n).toEqual({
      locale: 'pt-BR',
      campos: DEEP_ENTRIES['backgrounds/soldier'].campos,
    })
    expect(soldier.proficiency_choices[0].desc).toBe(
      rawRecord('backgrounds', 'soldier').proficiency_choices[0].desc,
    )
  })

  it('(b) fallback EN: registro sem campos novos (só nomePt) e registro sem entrada ficam só com o EN', () => {
    clearCatalogCache()
    const fighter = getCatalogEntry('classes', 'fighter', { catalogDir: dir })
    expect(fighter.i18n).toEqual({ locale: 'pt-BR', nomePt: 'Guerreiro' })
    expect(fighter.proficiency_choices[0].desc).toBe(rawRecord('classes', 'fighter').proficiency_choices[0].desc)
    expect(fighter.starting_equipment_options[0].desc).toBe(
      rawRecord('classes', 'fighter').starting_equipment_options[0].desc,
    )
    // Overlay real (sem fixture): PT-23 traduziu a prosa aninhada — `campos` nos 16 registros.
    clearCatalogCache()
    const realBard = getCatalogEntry('classes', 'bard', { catalogDir: REAL_CATALOG_DIR })
    expect(realBard.i18n).toMatchObject({ locale: 'pt-BR', nomePt: 'Bardo' })
    expect(Object.keys(realBard.i18n.campos)).toHaveLength(16)
    expect(realBard.i18n.campos['spellcasting.info[2].desc[0]']).toContain(
      'Você prepara a lista de magias de nível 1+',
    )
    // o EN do snapshot segue intocado (o PT vive só no i18n)
    expect(realBard.spellcasting.info[2].desc[0]).toBe(
      rawRecord('classes', 'bard').spellcasting.info[2].desc[0],
    )
    const realSage = getCatalogEntry('backgrounds', 'sage', { catalogDir: REAL_CATALOG_DIR })
    expect(realSage.i18n).toMatchObject({ locale: 'pt-BR', nomePt: 'Sábio' })
    expect(Object.keys(realSage.i18n.campos)).toEqual(['equipment_options[0].desc'])
  })

  it('(c) regressão: spells/fireball e conditions/prone no MESMO overlay seguem idênticos (paths antigos intactos)', () => {
    clearCatalogCache()
    const fireball = getCatalogEntry('spells', 'fireball', { catalogDir: dir })
    expect(fireball.i18n).toEqual({
      locale: 'pt-BR',
      descricaoPt: SAMPLE_OVERLAY.entries['spells/fireball'].descricaoPt,
      campos: SAMPLE_OVERLAY.entries['spells/fireball'].campos,
    })
    const rawFireball = rawRecord('spells', 'fireball')
    expect(fireball.description).toBe(rawFireball.description)
    expect(fireball.higher_level).toBe(rawFireball.higher_level)
    const prone = getCatalogEntry('conditions', 'prone', { catalogDir: dir })
    expect(prone.i18n).toEqual({
      locale: 'pt-BR',
      nomePt: 'Caído',
      descricaoPt: SAMPLE_OVERLAY.entries['conditions/prone'].descricaoPt,
    })
    const aboleth = getCatalogEntry('monsters', 'aboleth', { catalogDir: dir })
    expect(aboleth.i18n.campos).toEqual(SAMPLE_OVERLAY.entries['monsters/aboleth'].campos)
    // Real: condições e magias seguem com o mesmo bloco i18n de antes.
    clearCatalogCache()
    expect(getCatalogEntry('conditions', 'prone', { catalogDir: REAL_CATALOG_DIR }).i18n.nomePt).toBe('Caído')
    expect(
      getCatalogEntry('spells', 'fireball', { catalogDir: REAL_CATALOG_DIR }).i18n.campos.higher_level,
    ).toContain('1d6')
  })

  it('(d) path fora da lista fechada ou inexistente no registro continua recusado (overlay_invalid_path)', () => {
    const cases = [
      ['classes/bard', 'spellcasting.info[0].name', 'Truques'], // não está na lista (cabeçalho do bloco)
      ['classes/bard', 'spellcasting.info[9].desc[0]', 'Fora da faixa'], // info inexistente
      ['classes/bard', 'spellcasting.info[0].desc[9]', 'Fora da faixa'], // parágrafo inexistente
      ['classes/bard', 'spellcasting.info[0].desc', 'Array, não string'], // array não é folha
      ['classes/bard', 'equipment_options[0].desc', 'Path de backgrounds'], // existe em background, não em class
      ['backgrounds/acolyte', 'starting_equipment_options[0].desc', 'Path de classes'],
      ['backgrounds/acolyte', 'primary_ability.desc', 'Path de classes'],
      ['classes/bard', 'name', 'Bardo'], // chave mecânica
      ['classes/bard', 'hit_die.desc', '10'], // não é prosa
      ['classes/bard', 'spellcasting.info[0].desc[0].x', 'Subcampo'], // não está na lista
      ['backgrounds/acolyte', 'equipment_options[0].desc[1]', 'Subcampo'], // não está na lista
      ['classes/monk', 'proficiency_choices[9].from.options[0].choice.desc', 'Fora da faixa'],
    ]
    for (const [id, path, value] of cases) {
      const { result, error } = strictResult({ [id]: { campos: { [path]: value } } })
      expect(result).toBeNull()
      expect(error).toBeInstanceOf(CatalogI18nError)
      expect(error.code).toBe('overlay_invalid_path')
      expect(error.detail).toBe(`${id}:${path}`)
    }
  })

  it('resolveProsePath/isOverlayProsePath: escalar, array de 1º nível e aninhado; só propriedade própria', () => {
    const bard = rawRecord('classes', 'bard')
    const acolyte = rawRecord('backgrounds', 'acolyte')
    // Escalar + array de 1º nível (paths antigos, mesma leitura de antes).
    expect(resolveProsePath(rawRecord('spells', 'fireball'), 'higher_level')).toBe(
      rawRecord('spells', 'fireball').higher_level,
    )
    expect(resolveProsePath(rawRecord('monsters', 'aboleth'), 'actions[0].desc')).toBe(
      rawRecord('monsters', 'aboleth').actions[0].desc,
    )
    // Aninhados novos.
    expect(resolveProsePath(bard, 'spellcasting.info[0].desc[0]')).toBe(bard.spellcasting.info[0].desc[0])
    expect(resolveProsePath(bard, 'primary_ability.desc')).toBe(bard.primary_ability.desc)
    expect(resolveProsePath(acolyte, 'equipment_options[0].desc')).toBe(acolyte.equipment_options[0].desc)
    // Não-folha, inexistente, protótipo: undefined.
    expect(resolveProsePath(bard, 'spellcasting.info[0].desc')).toBeUndefined()
    expect(resolveProsePath(bard, 'spellcasting.info[0].name')).toBe('Cantrips')
    expect(resolveProsePath(bard, 'equipment_options[0].desc')).toBeUndefined()
    expect(resolveProsePath(bard, '__proto__.x')).toBeUndefined()
    expect(resolveProsePath(bard, 'constructor')).toBeUndefined()
    expect(resolveProsePath(bard, 'spellcasting.info[0].desc[0].x')).toBeUndefined()
    expect(resolveProsePath(null, 'primary_ability.desc')).toBeUndefined()
    // Lista fechada.
    expect(isOverlayProsePath('spellcasting.info[0].desc[0]')).toBe(true)
    expect(isOverlayProsePath('equipment_options[0].desc')).toBe(true)
    expect(isOverlayProsePath('actions[0].desc')).toBe(true)
    expect(isOverlayProsePath('higher_level')).toBe(true)
    expect(isOverlayProsePath('spellcasting.info[0].name')).toBe(false)
    expect(isOverlayProsePath('name')).toBe(false)
    expect(isOverlayProsePath('spellcasting.info[].desc[]')).toBe(true) // template puro ok
  })

  it('catálogo real: os 9 templates cobrem 122 caminhos / 16.813 chars de prosa EN (classes 117/16.285 + backgrounds 5/528) e o overlay real traz PT nos 122 (PT-23)', () => {
    clearCatalogCache()
    const totals = {}
    for (const type of ['classes', 'backgrounds']) {
      const covered = { paths: 0, chars: 0, records: new Set(), templates: new Set() }
      for (const record of RAW_SNAPSHOT.categories[type]) {
        const leaves = []
        const walk = (node, path) => {
          if (typeof node === 'string') return leaves.push([path, node])
          if (Array.isArray(node)) return node.forEach((v, i) => walk(v, `${path}[${i}]`))
          if (node && typeof node === 'object') {
            for (const key of Object.keys(node)) walk(node[key], path ? `${path}.${key}` : key)
          }
        }
        walk(record, '')
        for (const [path, value] of leaves) {
          if (!isOverlayProsePath(path)) continue
          if (resolveProsePath(record, path) === undefined) continue
          covered.paths += 1
          covered.chars += value.length
          covered.records.add(record.index)
          covered.templates.add(path.replace(/\[\d+\]/g, '[]'))
        }
      }
      totals[type] = covered
    }
    expect(totals.classes.paths).toBe(117)
    expect(totals.classes.chars).toBe(16285)
    expect(totals.classes.records.size).toBe(12)
    expect([...totals.classes.templates].sort()).toEqual([
      'multi_classing.proficiency_choices[].desc',
      'primary_ability.desc',
      'proficiency_choices[].desc',
      'proficiency_choices[].from.options[].choice.desc',
      'spellcasting.info[].desc[]',
      'starting_equipment_options[].desc',
      'starting_equipment_options[].from.options[].items[].choice.desc',
      'starting_equipment_options[].from.options[].items[].choice.from.options[].choice.desc',
    ])
    expect(totals.backgrounds.paths).toBe(5)
    expect(totals.backgrounds.chars).toBe(528)
    expect(totals.backgrounds.records.size).toBe(4)
    expect([...totals.backgrounds.templates].sort()).toEqual([
      'equipment_options[].desc',
      'proficiency_choices[].desc',
    ])
    // Overlay real (PT-23): os 16 registros trazem `campos` — 122 caminhos com PT.
    const overlay = JSON.parse(readFileSync(join(PT_DIR, 'catalog.pt-BR.json'), 'utf8'))
    let ptChars = 0
    let ptPaths = 0
    let records = 0
    for (const [id, entry] of Object.entries(overlay.entries)) {
      if (!/^(classes|backgrounds)\//.test(id)) continue
      records += 1
      expect(Object.keys(entry)).toEqual(['nomePt', 'campos'])
      for (const value of Object.values(entry.campos ?? {})) {
        ptPaths += 1
        ptChars += value.length
      }
    }
    expect(records).toBe(16)
    expect(ptPaths).toBe(122)
    expect(ptChars).toBe(18713)
  })
})
