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
const CANONICAL = { nomes: ['Fireball', 'Beholder'], nomePtAprovado: {} }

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
  it('passa nas 1206 entradas reais (15 condições + 339 magias — 183 nv 0–3 + 156 nv 4–9 — + 52 da fase 1b + 182 equipamentos da fase 3 + 251 monstros CR ≤ 5 da fase 4 + 90 monstros CR > 5 da fase 5c + 277 itens mágicos da fase 7/7b — 123 A–L + 154 M–Z; checked=1206, 0 violações, snapshot intacto)', () => {
    const result = lintCatalogDir({ catalogDir: REAL_CATALOG_DIR })
    expect(result.absent).toBe(false)
    expect(result.checked).toBe(1206)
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
    expect(ok.stdout).toContain('invariantes ok: 1206/1206')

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
