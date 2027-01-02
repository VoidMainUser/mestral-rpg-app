import { spawnSync } from 'node:child_process'
import { copyFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { buildOverlayManifest } from '../src/catalog-i18n.js'
import { lintCatalogDir, lintOverlayInvariants } from '../scripts/i18n-lint.mjs'

// FIX-PT-A (REV15-03) — lint de invariantes EN×PT do overlay (proposta §6.3).
const REAL_CATALOG_DIR = join(process.cwd(), 'catalog')
const SNAPSHOT_PATH = join(REAL_CATALOG_DIR, 'srd-5.2.1.json')
const MANIFEST_PATH = join(REAL_CATALOG_DIR, 'manifest.json')
const PT_DIR = join(REAL_CATALOG_DIR, 'pt-BR')
const SCRIPT_PATH = join(process.cwd(), 'scripts', 'i18n-lint.mjs')
const SNAPSHOT_SHA256 = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8')).snapshot.sha256

const fixtures = []
afterAll(() => {
  for (const dir of fixtures) rmSync(dir, { recursive: true, force: true })
})

const GLOSSARY = {
  termosProibidosNoPt: ['saving throw', 'spell slot', 'advantage', 'disadvantage'],
}
const CANONICAL = {
  nomes: ['Fireball', 'Beholder', 'Shield', 'Cure Wounds'],
  nomePtAprovado: { Shield: 'Escudo' },
}

const SNAPSHOT = {
  categories: {
    conditions: [
      {
        index: 'prone',
        name: 'Prone',
        description:
          'While you have the Prone condition, you have Disadvantage on attack rolls and take 1d6 damage. The DC is 15.',
      },
    ],
    spells: [
      {
        index: 'fireball',
        name: 'Fireball',
        description: 'You hurl a Fireball that deals 8d6 damage in a 20-foot Sphere.',
        higher_level: 'The damage increases by 1d6 for each slot level above 3. DC 15.',
      },
      {
        // Nome mais longo que contém «Cure Wounds» (não conta como o canônico).
        index: 'mass-cure-wounds',
        name: 'Mass Cure Wounds',
        description: 'A wave of healing energy washes out from a point you can see within range.',
      },
    ],
    // REV40-02: itens mágicos usam `desc` como ARRAY de strings (sem `description`).
    'magic-items': [
      {
        index: 'armor',
        name: 'Armor',
        desc: [
          'Armor (Any Light, Medium, or Heavy)',
          'You have a bonus to Armor Class while wearing this armor. The bonus is determined by its rarity.',
        ],
      },
      {
        index: 'armor-1',
        name: 'Armor +1',
        desc: [
          'Armor (Any Light, Medium, or Heavy)',
          'You have a +1 bonus to Armor Class while wearing this armor.',
        ],
      },
      {
        index: 'shield',
        name: 'Shield',
        desc: [
          'Armor (Shield)',
          "While holding this Shield, you have a bonus to Armor Class determined by the Shield's rarity, in addition to the Shield's normal bonus to AC.",
        ],
      },
      {
        index: 'staff-of-healing',
        name: 'Staff of Healing',
        desc: [
          'Staff',
          'This staff has 10 charges. While holding the staff, you can cast one of the spells on the following table from it, using your spellcasting ability modifier. The table indicates how many charges you must expend to cast the spell.',
          '| Spell | Charge Cost |',
          '|---|---|',
          '| Cure Wounds | 1 charge per spell level (maximum 4 for a level 4 spell) |',
          '| Lesser Restoration | 2 |',
          '| Mass Cure Wounds | 5 |',
          '**_Regaining Charges._** The staff regains 1d6 + 4 expended charges daily at dawn. If you expend the last charge, roll 1d20. On a 1, the staff vanishes in a flash of light, lost forever.',
        ],
      },
    ],
  },
}

function lint(entries, extra = {}) {
  return lintOverlayInvariants({
    entries,
    snapshot: extra.snapshot ?? SNAPSHOT,
    glossary: extra.glossary ?? GLOSSARY,
    canonical: extra.canonical ?? CANONICAL,
  })
}

function codes(result) {
  return result.violations.map((v) => `${v.code}:${v.id}`)
}

describe('FIX-PT-A — lint de invariantes (proposta §6.3)', () => {
  it('passa nas 1326 entradas reais (15 condições + 339 magias — 183 nv 0–3 + 156 nv 4–9 — + 52 da fase 1b + 182 equipamentos da fase 3 + 251 monstros CR ≤ 5 da fase 4 + 90 monstros CR > 5 da fase 5c + 277 itens mágicos da fase 7/7b — 123 A–L + 154 M–Z + 120 da fase 8 — classes 12, subclasses 12, subspecies 24, backgrounds 4, traits 68; checked=1326, 0 violações, snapshot intacto)', () => {
    const result = lintCatalogDir({ catalogDir: REAL_CATALOG_DIR })
    expect(result.absent).toBe(false)
    expect(result.checked).toBe(1326)
    expect(result.violations).toEqual([])
    expect(result.ok).toBe(true)
    expect(result.snapshotSha256).toBe(SNAPSHOT_SHA256)
  })

  it('aceita overlay válido (dados/números iguais, sem termo proibido)', () => {
    const result = lint({
      'conditions/prone': {
        nomePt: 'Caído',
        descricaoPt: 'Enquanto você tem a condição Caído, tem desvantagem em ataques e sofre 1d6 de dano. A CD é 15.',
      },
      'spells/fireball': {
        descricaoPt: 'Você arremessa uma Fireball que causa 8d6 de dano em uma esfera de 20 pés.',
        campos: {
          higher_level: 'O dano aumenta em 1d6 para cada nível de espaço acima do 3. CD 15.',
        },
      },
    })
    expect(result.violations).toEqual([])
    expect(result.ok).toBe(true)
    expect(result.checked).toBe(2)
  })

  it('falha quando o dado do EN muda no PT (1d6 → 1d8)', () => {
    const result = lint({
      'conditions/prone': {
        nomePt: 'Caído',
        descricaoPt: 'Enquanto você tem a condição Caído, sofre 1d8 de dano. A CD é 15.',
      },
    })
    expect(result.ok).toBe(false)
    expect(codes(result)).toContain('dado_ausente:conditions/prone')
    expect(result.violations[0].detail).toContain('1d6')
  })

  it('falha quando um número do EN some no PT (DC 15 → CD 10)', () => {
    const result = lint({
      'conditions/prone': {
        nomePt: 'Caído',
        descricaoPt: 'Enquanto você tem a condição Caído, sofre 1d6 de dano. A CD é 10.',
      },
    })
    expect(result.ok).toBe(false)
    expect(codes(result)).toContain('numero_ausente:conditions/prone')
  })

  it('falha quando há termo proibido do glossário no PT', () => {
    const result = lint({
      'conditions/prone': {
        nomePt: 'Caído',
        descricaoPt:
          'Enquanto você tem a condição Caído, tem disadvantage em ataques e sofre 1d6 de dano. A CD é 15.',
      },
    })
    expect(result.ok).toBe(false)
    expect(codes(result)).toContain('termo_proibido_no_pt:conditions/prone')
  })

  it('falha quando um nome canônico EN é traduzido no corpo do PT', () => {
    const result = lint({
      'spells/fireball': {
        descricaoPt: 'Você arremessa uma Bola de Fogo que causa 8d6 de dano em uma esfera de 20 pés.',
        campos: {
          higher_level: 'O dano aumenta em 1d6 para cada nível de espaço acima do 3. CD 15.',
        },
      },
    })
    expect(result.ok).toBe(false)
    expect(codes(result)).toContain('nome_canonico_ausente:spells/fireball')
  })

  it('falha com nomePt em nome canônico sem aprovação; aprova em nomePtAprovado', () => {
    const entries = {
      'spells/fireball': {
        nomePt: 'Bola de Fogo',
        descricaoPt: 'Você arremessa uma Fireball que causa 8d6 de dano em uma esfera de 20 pés.',
        campos: {
          higher_level: 'O dano aumenta em 1d6 para cada nível de espaço acima do 3. CD 15.',
        },
      },
    }
    const denied = lint(entries)
    expect(denied.ok).toBe(false)
    expect(codes(denied)).toContain('nome_canonico_sem_aprovacao:spells/fireball')

    const approved = lint(entries, {
      canonical: { nomes: ['Fireball', 'Beholder'], nomePtAprovado: { Fireball: 'Bola de Fogo' } },
    })
    expect(approved.violations).toEqual([])
    expect(approved.ok).toBe(true)
  })

  it('falha em texto vazio, placeholder e id desconhecido', () => {
    const result = lint({
      'conditions/prone': { nomePt: 'Caído', descricaoPt: '   ' },
      'spells/fireball': {
        nomePt: 'TODO',
        descricaoPt: 'Você arremessa uma Fireball que causa 8d6 de dano em uma esfera de 20 pés.',
        campos: {
          higher_level: 'O dano aumenta em 1d6 para cada nível de espaço acima do 3. CD 15.',
        },
      },
      'conditions/inexistente': { nomePt: 'X' },
    })
    expect(result.ok).toBe(false)
    const list = codes(result)
    expect(list).toContain('texto_vazio:conditions/prone')
    expect(list).toContain('texto_placeholder:spells/fireball')
    expect(list).toContain('id_desconhecido:conditions/inexistente')
  })

  it('sem overlay no diretório → absent e ok (fallback EN)', () => {
    const dir = mkdtempSync(join(tmpdir(), 'mestral-lint-'))
    fixtures.push(dir)
    copyFileSync(MANIFEST_PATH, join(dir, 'manifest.json'))
    copyFileSync(SNAPSHOT_PATH, join(dir, 'srd-5.2.1.json'))
    const result = lintCatalogDir({ catalogDir: dir })
    expect(result.absent).toBe(true)
    expect(result.ok).toBe(true)
    expect(result.checked).toBe(0)
  })

  it('CLI: exit 0 no catálogo real e exit 1 num overlay sintético com número alterado', () => {
    const ok = spawnSync(process.execPath, [SCRIPT_PATH], { encoding: 'utf8' })
    expect(ok.status).toBe(0)
    expect(ok.stdout).toContain('invariantes ok: 1326/1326')

    const dir = mkdtempSync(join(tmpdir(), 'mestral-lint-'))
    fixtures.push(dir)
    copyFileSync(MANIFEST_PATH, join(dir, 'manifest.json'))
    copyFileSync(SNAPSHOT_PATH, join(dir, 'srd-5.2.1.json'))
    const ptDir = join(dir, 'pt-BR')
    mkdirSync(ptDir)
    cpSync(join(PT_DIR, 'glossario.json'), join(ptDir, 'glossario.json'))
    cpSync(join(PT_DIR, 'nomes-canonicos-EN.json'), join(ptDir, 'nomes-canonicos-EN.json'))
    const overlay = {
      schemaVersion: 1,
      locale: 'pt-BR',
      edition: 'SRD 5.2.1',
      sourceSnapshot: 'srd-5.2.1.json',
      entries: {
        'conditions/prone': {
          nomePt: 'Caído',
          descricaoPt: 'Enquanto você tem a condição Caído, você sofre 1d6 de dano. A CD é 10.',
        },
      },
    }
    const bytes = Buffer.from(JSON.stringify(overlay, null, 2))
    writeFileSync(join(ptDir, 'catalog.pt-BR.json'), bytes)
    writeFileSync(
      join(ptDir, 'manifest.pt-BR.json'),
      JSON.stringify(buildOverlayManifest({ overlay, overlayBytes: bytes, snapshotSha256: SNAPSHOT_SHA256 }), null, 2),
    )

    const bad = spawnSync(process.execPath, [SCRIPT_PATH, '--catalog-dir', dir], { encoding: 'utf8' })
    expect(bad.status).toBe(1)
    expect(bad.stderr).toContain('VIOLACAO [numero_ausente] conditions/prone')
    expect(bad.stderr).toContain('FALHA [error]: invariantes_i18n')
  })
})

// REV40-02 — o lint lia só `record.description`; `magic-items` usa `desc`
// (array de strings), então os 277 itens ficavam fora da comparação EN×PT.
describe('REV40-02 — magic-items (`desc` array) entra na comparação EN×PT', () => {
  const PT_ARMOR =
    'Armadura (Qualquer armadura Leve, Média ou Pesada)\nVocê recebe um bônus na Classe de Armadura enquanto usa esta armadura. O bônus é determinado pela raridade dela.'
  const PT_ARMOR_1 =
    'Armadura (Qualquer armadura Leve, Média ou Pesada)\nEnquanto você usa esta armadura, você recebe um bônus de +1 na Classe de Armadura.'
  const PT_SHIELD =
    'Armadura (Escudo)\nEnquanto segura este Escudo, você recebe um bônus na Classe de Armadura determinado pela raridade do Escudo, além do bônus normal de CA do Escudo.'
  const PT_STAFF_OF_HEALING =
    'Cajado\nEste cajado tem 10 cargas. Enquanto segura o cajado, você pode conjurar uma das magias da tabela a seguir a partir dele, usando seu modificador de atributo de conjuração. A tabela indica quantas cargas você deve gastar para conjurar a magia.\n| Magia | Custo em cargas |\n|---|---|\n| Cure Wounds | 1 carga por nível de magia (máximo de 4 para uma magia de nível 4) |\n| Restauração Menor | 2 |\n| Curar Ferimentos em Massa | 5 |\n**_Recuperação de cargas._** O cajado recupera 1d6 + 4 cargas gastas diariamente ao amanhecer. Se você gastar a última carga, role 1d20. Em um 1, o cajado desaparece em um clarão de luz, perdido para sempre.'

  it('catálogo real: 1326/1326, 0 violações e 0 falso positivo nos 277 itens mágicos', () => {
    const result = lintCatalogDir({ catalogDir: REAL_CATALOG_DIR })
    expect(result.ok).toBe(true)
    expect(result.checked).toBe(1326)
    expect(result.violations).toEqual([])
    expect(result.violations.filter((v) => v.id.startsWith('magic-items/'))).toEqual([])
  })

  it('probe REV40-02: magic-items/armor adulterado agora é detectado (antes: ok, 0 violações)', () => {
    const result = lint({
      'magic-items/armor': { descricaoPt: 'Texto sem número nenhum; e sem Armor Class' },
    })
    expect(result.ok).toBe(false)
    expect(codes(result)).toContain('linhas_divergentes:magic-items/armor')
    expect(result.violations[0].detail).toContain('linhas EN=2 PT=1')
    expect(result.violations[0].detail).toContain('descricaoPt')
  })

  it('aceita o PT correto de magic-items (desc array, linha a linha)', () => {
    const result = lint({
      'magic-items/armor': { nomePt: 'Armadura', descricaoPt: PT_ARMOR },
      'magic-items/armor-1': { nomePt: 'Armadura +1', descricaoPt: PT_ARMOR_1 },
      'magic-items/shield': { nomePt: 'Escudo', descricaoPt: PT_SHIELD },
      'magic-items/staff-of-healing': { nomePt: 'Cajado da cura', descricaoPt: PT_STAFF_OF_HEALING },
    })
    expect(result.violations).toEqual([])
    expect(result.ok).toBe(true)
    expect(result.checked).toBe(4)
  })

  it('falha quando um número do EN some no PT de um item mágico (armor-1: +1 → sem +1)', () => {
    const result = lint({
      'magic-items/armor-1': {
        nomePt: 'Armadura +1',
        descricaoPt:
          'Armadura (Qualquer armadura Leve, Média ou Pesada)\nEnquanto você usa esta armadura, você recebe um bônus na Classe de Armadura.',
      },
    })
    expect(result.ok).toBe(false)
    expect(codes(result)).toContain('numero_ausente:magic-items/armor-1')
    const violation = result.violations.find((v) => v.code === 'numero_ausente')
    expect(violation.detail).toContain('descricaoPt[2]')
    expect(violation.detail).toContain('«1» EN=1 PT=0')
  })

  it('falha quando um dado do EN some no PT de um item mágico (staff-of-healing: 1d6/1d20)', () => {
    const result = lint({
      'magic-items/staff-of-healing': {
        nomePt: 'Cajado da cura',
        descricaoPt: PT_STAFF_OF_HEALING.replace('1d6 + 4', 'quatro').replace('1d20', 'vinte'),
      },
    })
    expect(result.ok).toBe(false)
    const dice = result.violations.filter((v) => v.code === 'dado_ausente')
    expect(dice.map((v) => v.detail)).toEqual(
      expect.arrayContaining([
        expect.stringContaining('descricaoPt[8]: dado «1d6»'),
        expect.stringContaining('descricaoPt[8]: dado «1d20»'),
      ]),
    )
  })

  it('nomePtAprovado vale no corpo do PT (Shield → Escudo) sem afrouxar o nome canônico', () => {
    const entries = { 'magic-items/shield': { nomePt: 'Escudo', descricaoPt: PT_SHIELD } }
    expect(lint(entries).violations).toEqual([])

    const semAprovacao = lint(entries, {
      canonical: { nomes: ['Shield'], nomePtAprovado: {} },
    })
    expect(semAprovacao.ok).toBe(false)
    expect(codes(semAprovacao)).toContain('nome_canonico_ausente:magic-items/shield')
    const ausentes = semAprovacao.violations
      .filter((v) => v.code === 'nome_canonico_ausente')
      .map((v) => v.detail)
    expect(ausentes).toEqual(
      expect.arrayContaining([
        'descricaoPt[1]: «Shield» EN=1 PT=0',
        'descricaoPt[2]: «Shield» EN=3 PT=0',
      ]),
    )
  })

  it('«Cure Wounds» dentro de «Mass Cure Wounds» não conta como nome canônico (staff-of-healing)', () => {
    const result = lint({
      'magic-items/staff-of-healing': { nomePt: 'Cajado da cura', descricaoPt: PT_STAFF_OF_HEALING },
    })
    expect(result.violations).toEqual([])
  })

  it('spells/fireball adulterado continua com 4 violações (dado, 2 números, nome canônico)', () => {
    const result = lint({
      'spells/fireball': {
        descricaoPt: 'Você arremessa uma bola de fogo que causa 6 de dano em uma esfera.',
      },
    })
    expect(result.ok).toBe(false)
    expect(result.violations).toHaveLength(4)
    const list = codes(result)
    expect(list).toContain('dado_ausente:spells/fireball')
    expect(list).toContain('numero_ausente:spells/fireball')
    expect(list).toContain('nome_canonico_ausente:spells/fireball')
    expect(list.filter((c) => c === 'numero_ausente:spells/fireball')).toHaveLength(2)
  })
})

// REV42-02 (FIX-I18N-PATHS) — paths aninhados de `classes`/`backgrounds` no
// lint. Antes o `resolveProse` local só conhecia escalar (`higher_level`) e
// `array[i].desc` de 1º nível (regex `^([a-z_]+)\[(\d+)\]\.(desc|description)$`);
// `spellcasting.info[0].desc[0]` e `equipment_options[0].desc` davam EN `''` →
// `checkProsePair` passava em branco (só a higiene do PT rodava). Agora o lint
// usa o MESMO `resolveProsePath` do validador estrito (`catalog-i18n.js`).
describe('REV42-02 — paths de prosa aninhados (classes/backgrounds) entram na comparação EN×PT', () => {
  const DEEP_SNAPSHOT = {
    categories: {
      classes: [
        {
          index: 'bard',
          name: 'Bard',
          primary_ability: { desc: 'Charisma' },
          proficiency_choices: [{ desc: 'Choose any 3 skills' }],
          spellcasting: {
            info: [
              {
                name: 'Cantrips',
                desc: [
                  'You know two cantrips of your choice from the Bard spell list.',
                  'Whenever you gain a Bard level, you can replace one of your cantrips. You regain 1d6 uses when you finish a Long Rest.',
                ],
              },
            ],
          },
        },
      ],
      backgrounds: [
        {
          index: 'acolyte',
          name: 'Acolyte',
          equipment_options: [
            {
              desc: "Choose A or B: (A) Calligrapher's Supplies, Book (prayers), 8 GP; or (B) 50 GP",
            },
          ],
        },
      ],
    },
  }

  function lintDeep(entries) {
    return lintOverlayInvariants({
      entries,
      snapshot: DEEP_SNAPSHOT,
      glossary: GLOSSARY,
      canonical: CANONICAL,
    })
  }

  const PT_OK = {
    'classes/bard': {
      nomePt: 'Bardo',
      campos: {
        'primary_ability.desc': 'Carisma',
        'proficiency_choices[0].desc': 'Escolha quaisquer 3 perícias',
        'spellcasting.info[0].desc[0]':
          'Você conhece dois truques de sua escolha da lista de magias de Bardo.',
        'spellcasting.info[0].desc[1]':
          'Sempre que você ganha um nível de Bardo, pode trocar um de seus truques. Você recupera 1d6 usos ao terminar um Descanso Longo.',
      },
    },
    'backgrounds/acolyte': {
      nomePt: 'Acólito',
      campos: {
        'equipment_options[0].desc':
          "Escolha A ou B: (A) Suprimentos de calígrafo, Livro (orações), 8 PO; ou (B) 50 PO",
      },
    },
  }

  it('aceita o PT correto dos paths aninhados (spellcasting.info[0].desc[], primary_ability.desc, equipment_options[0].desc) — 0 violações', () => {
    const result = lintDeep(PT_OK)
    expect(result.violations).toEqual([])
    expect(result.ok).toBe(true)
    expect(result.checked).toBe(2)
  })

  it('falha quando o dado do EN some no PT de spellcasting.info[0].desc[1] (1d6 → sem 1d6) — antes passava em branco (EN vazio)', () => {
    const result = lintDeep({
      'classes/bard': {
        campos: {
          'spellcasting.info[0].desc[1]':
            'Sempre que você ganha um nível de Bardo, pode trocar um de seus truques. Você recupera usos ao terminar um Descanso Longo.',
        },
      },
    })
    expect(result.ok).toBe(false)
    expect(codes(result)).toEqual([
      'dado_ausente:classes/bard',
      'numero_ausente:classes/bard',
      'numero_ausente:classes/bard',
    ])
    expect(result.violations.map((v) => v.detail)).toEqual([
      'campos.spellcasting.info[0].desc[1]: dado «1d6» EN=1 PT=0',
      'campos.spellcasting.info[0].desc[1]: numero «1» EN=1 PT=0',
      'campos.spellcasting.info[0].desc[1]: numero «6» EN=1 PT=0',
    ])
  })

  it('falha quando o número do EN some no PT de equipment_options[0].desc (8 GP → sem 8)', () => {
    const result = lintDeep({
      'backgrounds/acolyte': {
        campos: {
          'equipment_options[0].desc':
            "Escolha A ou B: (A) Suprimentos de calígrafo, Livro (orações), PO; ou (B) 50 PO",
        },
      },
    })
    expect(result.ok).toBe(false)
    expect(codes(result)).toEqual(['numero_ausente:backgrounds/acolyte'])
    expect(result.violations.map((v) => v.detail)).toEqual([
      'campos.equipment_options[0].desc: numero «8» EN=1 PT=0',
    ])
  })

  it('path aninhado também passa pela higiene do PT (termo proibido do glossário)', () => {
    const result = lintDeep({
      'classes/bard': {
        campos: {
          'spellcasting.info[0].desc[0]':
            'Você conhece dois truques de sua escolha com advantage da lista de magias de Bardo.',
        },
      },
    })
    expect(result.ok).toBe(false)
    expect(codes(result)).toEqual(['termo_proibido_no_pt:classes/bard'])
    expect(result.violations[0].detail).toBe('campos.spellcasting.info[0].desc[0]: advantage')
  })

  it('catálogo real continua 1326/1326 com 0 violações com os paths aninhados ligados e a prosa PT do PT-23 (122 caminhos em classes/backgrounds)', () => {
    const result = lintCatalogDir({ catalogDir: REAL_CATALOG_DIR })
    expect(result.ok).toBe(true)
    expect(result.checked).toBe(1326)
    expect(result.violations).toEqual([])
  })
})
