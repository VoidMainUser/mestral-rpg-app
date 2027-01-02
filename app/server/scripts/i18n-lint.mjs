#!/usr/bin/env node
// FIX-PT-A (REV15-03) — lint de invariantes do overlay pt-BR do catálogo SRD
// (proposta §6.3: o portão das fases 2–5).
//
// Uso (de `app/server`):
//   node scripts/i18n-lint.mjs                  # lint sobre catalog/ (real)
//   node scripts/i18n-lint.mjs --catalog-dir <dir>
//
// Regras (proposta §6.3):
//   - Campos mecânicos: o overlay só tem texto (o validador estrito do
//     `catalog-i18n.js` já recusa chave mecânica/path inválido; aqui roda a
//     leitura estrita antes do lint).
//   - Invariantes de texto, por campo traduzido (descricaoPt × description/desc
//     do EN; cada campo de `campos` × o path correspondente do EN):
//       · multiconjunto de expressões de dado (`\d+d\d+(kh|kl)?\d*`) do EN ⊆ PT;
//       · multiconjunto de números (`\d+`) do EN ⊆ PT;
//       · nomes canônicos EN (`nomes-canonicos-EN.json`) preservados no PT
//         (ocorrências no EN ≤ ocorrências no PT; o `nomePtAprovado` do nome
//         vale também no corpo do texto, e a ocorrência dentro de um nome mais
//         longo do snapshot — «Mass Cure Wounds» contém «Cure Wounds» — é de
//         outro nome) e `nomePt` só aprovado em `nomePtAprovado`;
//       · `termosProibidosNoPt` (glossário) ausentes do PT, por `\b`;
//       · texto não vazio e sem placeholder (TODO/TBD/FIXME/{{...}}).
//   - Descrição EN em array (`desc` dos itens mágicos, REV40-02): `descricaoPt`
//     é comparada linha a linha (número de linhas EN = PT e os invariantes
//     acima em cada linha).
//   - Paridade PT: todo id do overlay existe no snapshot (leitura estrita);
//     sha256 do snapshot inalterado (o `loadCatalog` valida o manifest).
//
// Sai com código 1 em qualquer violação (é passo do CI).
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadCatalog } from '../src/catalog.js'
import { CATALOG_TYPES } from '../src/catalog-snapshot.js'
import {
  CatalogI18nError,
  OVERLAY_PROSE_FIELDS,
  overlayPaths,
  readOverlayStrict,
} from '../src/catalog-i18n.js'
import { isPlainObject } from '../src/validation.js'

const DEFAULT_CATALOG_DIR = fileURLToPath(new URL('../catalog/', import.meta.url))

export const DICE_PATTERN = /\d+d\d+(?:(?:kh|kl)\d*)?/gi
export const NUMBER_PATTERN = /\d+/g
const PLACEHOLDER_PATTERN = /\b(?:TODO|TBD|FIXME|XXX)\b|\{\{|\}\}/
const PROSE_ARRAY_PATH = /^([a-z_]+)\[(\d+)\]\.(desc|description)$/

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function countMultiset(text, pattern) {
  const counts = new Map()
  for (const match of String(text).matchAll(pattern)) {
    const key = match[0].toLowerCase()
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return counts
}

function countOccurrences(text, needle) {
  const pattern = new RegExp(`(?<![A-Za-z])${escapeRegex(needle)}(?![A-Za-z])`, 'g')
  return (String(text).match(pattern) ?? []).length
}

function recordIdMap(snapshot) {
  const records = new Map()
  for (const entry of CATALOG_TYPES) {
    const list = snapshot?.categories?.[entry.type]
    if (!Array.isArray(list)) continue
    for (const record of list) {
      if (!isPlainObject(record)) continue
      const index = typeof record.index === 'string' ? record.index : ''
      if (index !== '') records.set(`${entry.type}/${index}`, record)
    }
  }
  return records
}

// Texto EN de um registro: `description` (string ou array) ou, para tipos com
// descrição em `desc` (itens mágicos — array de strings, REV40-02), as strings
// do array unidas por quebra de linha.
function recordDescriptionEN(record) {
  for (const key of ['description', 'desc']) {
    const value = record?.[key]
    if (typeof value === 'string') return value
    if (Array.isArray(value)) return value.filter((item) => typeof item === 'string').join('\n')
  }
  return ''
}

function resolveProse(record, path) {
  if (OVERLAY_PROSE_FIELDS.includes(path)) {
    return typeof record?.[path] === 'string' ? record[path] : ''
  }
  const match = PROSE_ARRAY_PATH.exec(path)
  if (!match) return ''
  const [, arrayName, rawIndex, textKey] = match
  const array = record?.[arrayName]
  const item = Array.isArray(array) ? array[Number(rawIndex)] : undefined
  return isPlainObject(item) && typeof item[textKey] === 'string' ? item[textKey] : ''
}

// Regras de nome canônico a partir do glossário/lista:
//   - `approvedPt`: `nomePtAprovado[name]` (ex.: Shield → «Escudo») vale também
//     no corpo do texto — a ocorrência do PT aprovado conta como preservação;
//   - `longerNames`: nomes de registros do snapshot que contêm o canônico como
//     substring (ex.: «Mass Cure Wounds» ⊃ «Cure Wounds»). Uma ocorrência
//     dentro do nome mais longo é daquele outro nome, não do canônico.
function canonicalNameRules(canonical, snapshot) {
  const names = Array.isArray(canonical?.nomes) ? canonical.nomes : []
  const approved = isPlainObject(canonical?.nomePtAprovado) ? canonical.nomePtAprovado : {}
  const snapshotNames = []
  for (const entry of CATALOG_TYPES) {
    const list = snapshot?.categories?.[entry.type]
    if (!Array.isArray(list)) continue
    for (const record of list) {
      if (isPlainObject(record) && typeof record.name === 'string' && record.name !== '') {
        snapshotNames.push(record.name)
      }
    }
  }
  return names.map((name) => ({
    name,
    approvedPt: typeof approved[name] === 'string' ? approved[name] : null,
    longerNames: [...new Set(snapshotNames.filter((other) => other !== name && other.includes(name)))],
  }))
}

function maskLongerNames(text, rule) {
  let masked = String(text)
  for (const longer of rule.longerNames) masked = masked.split(longer).join(' ')
  return masked
}

function checkEnCanonical({ id, field, enText, ptText, rule, add }) {
  const enCount = countOccurrences(maskLongerNames(enText, rule), rule.name)
  if (enCount === 0) return
  const ptMasked = maskLongerNames(ptText, rule)
  const ptCount =
    countOccurrences(ptMasked, rule.name) + (rule.approvedPt ? countOccurrences(ptMasked, rule.approvedPt) : 0)
  if (ptCount < enCount) {
    add(id, 'nome_canonico_ausente', `${field}: «${rule.name}» EN=${enCount} PT=${ptCount}`)
  }
}

// Vazio/placeholder/termo proibido do glossário: independem do EN.
// Devolve false quando o texto está vazio (não há o que comparar depois).
function checkTextHygiene({ id, field, ptText, forbiddenTerms, add }) {
  if (typeof ptText !== 'string' || ptText.trim() === '') {
    add(id, 'texto_vazio', field)
    return false
  }
  if (PLACEHOLDER_PATTERN.test(ptText)) {
    add(id, 'texto_placeholder', field)
  }
  for (const term of forbiddenTerms) {
    const pattern = new RegExp(`(?<![A-Za-z])${escapeRegex(term)}(?![A-Za-z])`, 'i')
    if (pattern.test(ptText)) add(id, 'termo_proibido_no_pt', `${field}: ${term}`)
  }
  return true
}

// Invariantes EN ⊆ PT (dados, números, nomes canônicos) de um par de textos.
function checkInvariants({ id, field, enText, ptText, canonicalRules, add }) {
  for (const [kind, pattern, code] of [
    ['dado', DICE_PATTERN, 'dado_ausente'],
    ['numero', NUMBER_PATTERN, 'numero_ausente'],
  ]) {
    const enCounts = countMultiset(enText, pattern)
    const ptCounts = countMultiset(ptText, pattern)
    for (const [value, count] of enCounts) {
      const missing = count - (ptCounts.get(value) ?? 0)
      if (missing > 0) add(id, code, `${field}: ${kind} «${value}» EN=${count} PT=${ptCounts.get(value) ?? 0}`)
    }
  }
  for (const rule of canonicalRules) {
    checkEnCanonical({ id, field, enText, ptText, rule, add })
  }
}

// Compara EN × PT de um campo traduzido (texto corrido). Devolve lista de violações.
function checkProsePair({ id, field, enText, ptText, forbiddenTerms, canonicalRules, add }) {
  if (!checkTextHygiene({ id, field, ptText, forbiddenTerms, add })) return
  checkInvariants({ id, field, enText: enText ?? '', ptText, canonicalRules, add })
}

// Descrição (descricaoPt) linha a linha: o EN pode ser um array de strings
// (`desc` dos itens mágicos) ou um texto com quebras; o PT precisa ter o
// mesmo número de linhas e cada linha passa pelos invariantes de EN ⊆ PT.
function checkDescriptionLines({ id, field, enText, ptText, canonicalRules, add }) {
  if (enText === '') return
  const enLines = enText.split('\n')
  const ptLines = ptText.split('\n')
  if (enLines.length !== ptLines.length) {
    add(id, 'linhas_divergentes', `${field}: linhas EN=${enLines.length} PT=${ptLines.length}`)
    checkInvariants({ id, field, enText, ptText, canonicalRules, add })
    return
  }
  if (enLines.length === 1) {
    checkInvariants({ id, field, enText, ptText, canonicalRules, add })
    return
  }
  for (let i = 0; i < enLines.length; i += 1) {
    checkInvariants({
      id,
      field: `${field}[${i + 1}]`,
      enText: enLines[i],
      ptText: ptLines[i],
      canonicalRules,
      add,
    })
  }
}

// Núcleo puro do lint: recebe o overlay (objeto `entries` ou Map), o snapshot
// e os JSONs do glossário/lista canônica. Devolve `{ ok, checked, violations }`.
export function lintOverlayInvariants({ entries, snapshot, glossary, canonical }) {
  const records = recordIdMap(snapshot)
  const canonicalNames = Array.isArray(canonical?.nomes) ? canonical.nomes : []
  const approvedNames = new Set(
    isPlainObject(canonical?.nomePtAprovado) ? Object.keys(canonical.nomePtAprovado) : [],
  )
  const canonicalRules = canonicalNameRules(canonical, snapshot)
  const forbiddenTerms = Array.isArray(glossary?.termosProibidosNoPt)
    ? glossary.termosProibidosNoPt
    : []
  const violations = []
  const add = (id, code, detail) => violations.push({ id, code, detail })
  const list = entries instanceof Map ? [...entries.entries()] : Object.entries(entries ?? {})

  for (const [id, entry] of list) {
    const record = records.get(id)
    if (!record) {
      add(id, 'id_desconhecido', id)
      continue
    }
    if (!isPlainObject(entry)) {
      add(id, 'entrada_invalida', id)
      continue
    }
    const nomePt = typeof entry.nomePt === 'string' ? entry.nomePt : null
    const descricaoPt = typeof entry.descricaoPt === 'string' ? entry.descricaoPt : null
    const campos = isPlainObject(entry.campos) ? entry.campos : {}

    if (nomePt !== null) {
      if (nomePt.trim() === '') add(id, 'texto_vazio', 'nomePt')
      if (PLACEHOLDER_PATTERN.test(nomePt)) add(id, 'texto_placeholder', 'nomePt')
      // nomePt para nome canônico só é aceito se listado em nomePtAprovado
      if (canonicalNames.includes(record.name) && !approvedNames.has(record.name)) {
        add(id, 'nome_canonico_sem_aprovacao', `nomePt «${nomePt}» para «${record.name}»`)
      }
    }
    if (descricaoPt !== null) {
      if (checkTextHygiene({ id, field: 'descricaoPt', ptText: descricaoPt, forbiddenTerms, add })) {
        const enText = recordDescriptionEN(record)
        if (enText === '') {
          // EN sem prosa (registro só com nome): só os invariantes que não
          // dependem do EN se aplicam.
          checkInvariants({ id, field: 'descricaoPt', enText, ptText: descricaoPt, canonicalRules, add })
        } else {
          checkDescriptionLines({
            id,
            field: 'descricaoPt',
            enText,
            ptText: descricaoPt,
            canonicalRules,
            add,
          })
        }
      }
    }
    for (const [path, value] of Object.entries(campos)) {
      checkProsePair({
        id,
        field: `campos.${path}`,
        enText: resolveProse(record, path),
        ptText: value,
        forbiddenTerms,
        canonicalRules,
        add,
      })
    }
    if (nomePt === null && descricaoPt === null && Object.keys(campos).length === 0) {
      add(id, 'entrada_vazia', id)
    }
  }

  return { ok: violations.length === 0, checked: list.length, violations }
}

function readJson(path, label) {
  let raw
  try {
    raw = readFileSync(path, 'utf8')
  } catch {
    throw new CatalogI18nError(`${label}_missing`, path)
  }
  try {
    return JSON.parse(raw)
  } catch {
    throw new CatalogI18nError(`${label}_invalid_json`, path)
  }
}

// Lint completo de um diretório de catálogo: valida snapshot/manifesto/hash,
// leitura estrita do overlay (schema/paridade/manifesto) e invariantes §6.3.
export function lintCatalogDir({ catalogDir }) {
  const dir = resolve(catalogDir)
  const loaded = loadCatalog({ catalogDir: dir })
  const snapshotSha256 = loaded.manifest.snapshot.sha256
  const paths = overlayPaths(dir)
  const result = readOverlayStrict({
    catalogDir: dir,
    snapshot: loaded.snapshot,
    snapshotSha256,
  })
  if (result.status === 'absent') {
    return { ok: true, absent: true, checked: 0, violations: [], snapshotSha256 }
  }
  const glossary = readJson(paths.glossary, 'glossario')
  const canonical = readJson(paths.canonicalNames, 'nomes_canonicos')
  const lint = lintOverlayInvariants({
    entries: result.overlay.entries,
    snapshot: loaded.snapshot,
    glossary,
    canonical,
  })
  return { ...lint, absent: false, snapshotSha256, manifest: result.manifest }
}

function parseArgs(argv) {
  const options = { catalogDir: process.env.CATALOG_DIR ?? DEFAULT_CATALOG_DIR }
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--catalog-dir') {
      const next = argv[i + 1]
      if (!next) throw new Error('--catalog-dir exige um caminho')
      options.catalogDir = next
      i += 1
    } else throw new Error(`argumento desconhecido: ${arg}`)
  }
  return options
}

function main() {
  const options = parseArgs(process.argv.slice(2))
  const result = lintCatalogDir({ catalogDir: options.catalogDir })
  if (result.absent) {
    console.log('overlay ausente: catalogo so em EN (fallback) — invariantes ok (0 entradas)')
    return
  }
  if (!result.ok) {
    for (const v of result.violations) {
      console.error(`VIOLACAO [${v.code}] ${v.id}: ${v.detail}`)
    }
    throw new Error(`invariantes_i18n:${result.violations.length} violacao(oes) em ${result.checked} entrada(s)`)
  }
  console.log(
    `invariantes ok: ${result.checked}/${result.checked} entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot ${result.snapshotSha256.slice(0, 12)}… intacto`,
  )
}

const isMain =
  process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isMain) {
  try {
    main()
  } catch (error) {
    const code = error instanceof CatalogI18nError ? error.code : 'error'
    const message = error instanceof Error ? error.message : String(error)
    console.error(`FALHA [${code}]: ${message}`)
    process.exitCode = 1
  }
}
