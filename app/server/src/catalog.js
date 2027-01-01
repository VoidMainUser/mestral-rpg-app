import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  CATALOG_EDITION,
  CATALOG_SOURCE,
  CATALOG_TYPES,
  SNAPSHOT_FILE,
  sha256Hex,
} from './catalog-snapshot.js'
import { expandAliases } from './catalog-aliases.js'
import { applyOverlayEntry, loadCatalogOverlay } from './catalog-i18n.js'
import { isPlainObject } from './validation.js'

const DEFAULT_CATALOG_DIR = fileURLToPath(new URL('../catalog/', import.meta.url))
const DEFAULT_LIMIT = 20
const TYPE_IDS = CATALOG_TYPES.map((entry) => entry.type)
const TYPE_LABELS = new Map(CATALOG_TYPES.map((entry) => [entry.type, entry.label]))
const TYPE_ORDER = new Map(TYPE_IDS.map((type, position) => [type, position]))
const cache = new Map()
// MEL-23/BE-09: cache por query (resultado já ordenado/limitado). Teto
// simples: ao passar de SEARCH_CACHE_LIMIT entradas, limpa tudo (o custo de
// recomputar uma busca indexada é sub-milissegundo).
const searchCache = new Map()
const SEARCH_CACHE_LIMIT = 500

export class CatalogError extends Error {
  constructor(code) {
    super(code)
    this.name = 'CatalogError'
    this.code = code
  }
}

export function clearCatalogCache() {
  cache.clear()
  searchCache.clear()
}

function matchesCatalogSource(source) {
  return (
    isPlainObject(source) &&
    source.repository === CATALOG_SOURCE.repository &&
    source.commit === CATALOG_SOURCE.commit &&
    source.path === CATALOG_SOURCE.path &&
    source.license === CATALOG_SOURCE.license &&
    source.licenseUrl === CATALOG_SOURCE.licenseUrl
  )
}

function resolveCatalogDir(catalogDir) {
  if (typeof catalogDir === 'string' && catalogDir.trim() !== '') return resolve(catalogDir)
  if (process.env.CATALOG_DIR) return resolve(process.env.CATALOG_DIR)
  return resolve(DEFAULT_CATALOG_DIR)
}

function readJsonFile(path) {
  let text
  try {
    text = readFileSync(path, 'utf8')
  } catch {
    throw new CatalogError('CATALOG_UNAVAILABLE')
  }
  try {
    return JSON.parse(text)
  } catch {
    throw new CatalogError('CATALOG_UNAVAILABLE')
  }
}

function validateCatalog(manifest, snapshot, snapshotBytes) {
  if (!isPlainObject(manifest) || !isPlainObject(snapshot)) {
    throw new CatalogError('CATALOG_CORRUPT')
  }
  if (!matchesCatalogSource(manifest.source)) {
    throw new CatalogError('CATALOG_CORRUPT')
  }
  if (typeof manifest.generatedAt !== 'string' || Number.isNaN(Date.parse(manifest.generatedAt))) {
    throw new CatalogError('CATALOG_CORRUPT')
  }
  if (manifest.schemaVersion !== 1 || snapshot.schemaVersion !== 1) {
    throw new CatalogError('CATALOG_CORRUPT')
  }
  if (manifest.edition !== CATALOG_EDITION || snapshot.edition !== CATALOG_EDITION) {
    throw new CatalogError('CATALOG_CORRUPT')
  }
  if (!isPlainObject(manifest.snapshot) || manifest.snapshot.file !== SNAPSHOT_FILE) {
    throw new CatalogError('CATALOG_CORRUPT')
  }
  if (manifest.snapshot.sha256 !== sha256Hex(snapshotBytes)) {
    throw new CatalogError('CATALOG_CORRUPT')
  }
  if (manifest.snapshot.bytes !== snapshotBytes.length) {
    throw new CatalogError('CATALOG_CORRUPT')
  }
  if (!Array.isArray(manifest.files) || manifest.files.length !== CATALOG_TYPES.length) {
    throw new CatalogError('CATALOG_CORRUPT')
  }
  CATALOG_TYPES.forEach((entry, position) => {
    const file = manifest.files[position]
    if (
      !isPlainObject(file) ||
      file.type !== entry.type ||
      file.file !== entry.file ||
      file.sha256 !== entry.sha256
    ) {
      throw new CatalogError('CATALOG_CORRUPT')
    }
  })
  if (!isPlainObject(manifest.counts) || !isPlainObject(snapshot.counts) || !isPlainObject(snapshot.categories)) {
    throw new CatalogError('CATALOG_CORRUPT')
  }
  for (const entry of CATALOG_TYPES) {
    const records = snapshot.categories[entry.type]
    if (!Array.isArray(records)) throw new CatalogError('CATALOG_CORRUPT')
    if (snapshot.counts[entry.type] !== records.length) throw new CatalogError('CATALOG_CORRUPT')
    if (manifest.counts[entry.type] !== records.length) throw new CatalogError('CATALOG_CORRUPT')
  }
  return { manifest, snapshot }
}

// PT-1: o snapshot continua validado como antes (hash/contagem); o overlay
// pt-BR entra como camada opcional separada (`catalog/pt-BR/`), com hash
// próprio e degradação para EN — nunca derruba o boot (`loadCatalogOverlay`
// não lança). O snapshot e o manifesto do snapshot não são tocados.
export function loadCatalog({ catalogDir, logger } = {}) {
  const dir = resolveCatalogDir(catalogDir)
  if (cache.has(dir)) return cache.get(dir)
  const manifest = readJsonFile(join(dir, 'manifest.json'))
  let snapshotBytes
  try {
    snapshotBytes = readFileSync(join(dir, SNAPSHOT_FILE))
  } catch {
    throw new CatalogError('CATALOG_UNAVAILABLE')
  }
  let snapshot
  try {
    snapshot = JSON.parse(snapshotBytes.toString('utf8'))
  } catch {
    throw new CatalogError('CATALOG_UNAVAILABLE')
  }
  const loaded = validateCatalog(manifest, snapshot, snapshotBytes)
  const overlay = loadCatalogOverlay({
    catalogDir: dir,
    snapshot: loaded.snapshot,
    snapshotSha256: loaded.manifest.snapshot.sha256,
    logger,
  })
  const entry = {
    ...loaded,
    overlay,
    index: buildCatalogIndex(loaded.snapshot, overlay.entries),
  }
  cache.set(dir, entry)
  return entry
}

export function catalogOverlayInfo({ catalogDir } = {}) {
  const { overlay } = loadCatalog({ catalogDir })
  return {
    locale: overlay.locale,
    status: overlay.status,
    code: overlay.code ?? null,
    entries: overlay.entries.size,
  }
}

// MEL-23/BE-09: índice normalizado construído UMA vez por load (ao lado do
// snapshot). Antes cada busca normalizava recursivamente todas as strings de
// todos os 1326 registros (35–80 ms no event loop); agora o custo por busca é
// só comparar `includes` sobre strings já normalizadas.
function collectNormalizedText(value, parts) {
  if (typeof value === 'string') {
    const normalized = normalizeText(value)
    if (normalized !== '') parts.push(normalized)
    return
  }
  if (Array.isArray(value)) {
    for (const item of value) collectNormalizedText(item, parts)
    return
  }
  if (isPlainObject(value)) {
    for (const item of Object.values(value)) collectNormalizedText(item, parts)
  }
}

function buildCatalogIndex(snapshot, overlayEntries = new Map()) {
  const byType = new Map()
  const entryByTypeIndex = new Map()
  let recordCount = 0
  for (const entry of CATALOG_TYPES) {
    const type = entry.type
    const entries = snapshot.categories[type].map((record) => {
      const index = recordIndex(record)
      const name = typeof record.name === 'string' ? record.name : ''
      const nameNorm = normalizeText(name)
      const parts = []
      collectNormalizedText(record, parts)
      // O separador `\u0000` não é colapsado por normalizeText: impede que
      // uma busca case "atravessando" dois campos distintos (paridade com o
      // `containsText` antigo, que testava string por string).
      const textNorm = parts.join('\u0000')
      // PT-1: texto do overlay indexado à parte (nome PT + descrição/campos
      // PT). A busca casa EN e PT; o nome canônico EN continua sendo `name`.
      const overlayEntry = overlayEntries.get(`${type}/${index}`)
      if (!entryByTypeIndex.has(`${type}\u0000${index}`)) {
        entryByTypeIndex.set(`${type}\u0000${index}`, record)
      }
      const namePt = typeof overlayEntry?.nomePt === 'string' ? overlayEntry.nomePt : ''
      const ptParts = []
      if (overlayEntry) collectNormalizedText(overlayEntry, ptParts)
      recordCount += 1
      return {
        type,
        index,
        name,
        nameNorm,
        namePt: namePt === '' ? null : namePt,
        namePtNorm: normalizeText(namePt),
        textNorm,
        textPtNorm: ptParts.join('\u0000'),
        // FIX-SEARCH: o registro participa da tradução (tem alguma prosa/campo
        // PT no overlay) mesmo quando o `nomePt` fica de fora por decisão
        // (`nomes-canonicos-EN.json`) — é isso que dá força ao alias dele.
        translated: ptParts.length > 0,
        summary: catalogEntrySummary(type, record),
        sortName: nameNorm,
      }
    })
    byType.set(type, entries)
  }
  return { byType, entryByTypeIndex, recordCount }
}

export function listCatalogTypes({ catalogDir } = {}) {
  const { snapshot } = loadCatalog({ catalogDir })
  return CATALOG_TYPES.map((entry) => ({
    type: entry.type,
    label: entry.label,
    count: snapshot.categories[entry.type].length,
  }))
}

export function getCatalogManifest({ catalogDir } = {}) {
  return loadCatalog({ catalogDir }).manifest
}

function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

function compareStrings(left, right) {
  if (left < right) return -1
  if (left > right) return 1
  return 0
}

function recordIndex(record) {
  if (typeof record.index === 'string' && record.index !== '') return record.index
  const slug = normalizeText(record.name).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  return slug || 'item'
}

// Pontuação (menor = melhor). Duas famílias: NOME (0–9) e TEXTO (10–12) —
// qualquer acerto de nome vence qualquer menção em texto.
//   0–2   nome EN direto (exato / prefixo / inclusão)
//   3     nome PT exato do overlay
//   4     alias pt-BR → EN EXATO de registro TRADUZIDO (FIX-SEARCH)
//   5–6   nome PT do overlay (prefixo / inclusão)
//   7–9   nome via alias pt-BR → EN (exato / prefixo / inclusão)
//   10    texto EN direto
//   11    texto PT do overlay
//   12    texto via alias
//
// Regras que fixam essa ordem (com teste em `test/catalog-i18n.test.js`):
// - REV31-01: acerto de NOME PT exato (3) vence o alias EN (4) — «escudo»
//   devolve `equipment/shield` («Escudo») em 1º, não os homônimos EN sem
//   tradução (`spells/shield`, `magic-items/shield`), e «armadura» abre com as
//   armaduras em vez de `magic-items/armor`.
// - FIX-SEARCH: o alias pontua 4 (acima do nome PT de prefixo 5 e de inclusão
//   6) quando o registro PARTICIPA da tradução (`translated`: tem prosa/campo
//   PT no overlay) e o nome EN dele é exatamente o termo — é o caso de
//   `spells/fireball`, cujo `nomePt` fica de fora por decisão de
//   `nomes-canonicos-EN.json`. Assim «bola de fogo» → `fireball` (4) vence
//   «Bola de Fogo com Atraso» (`spells/delayed-blast-fireball`, nome PT
//   prefixo, 5). Registro sem tradução nenhuma (fora das fases entregues, ex.:
//   `magic-items/*`) não ganha a promoção: o alias dele continua em 7 e o
//   nome PT (3–6) segue à frente.
const SCORE = Object.freeze({
  EN_NAME_EXACT: 0,
  EN_NAME_PREFIX: 1,
  EN_NAME_INCLUDES: 2,
  PT_NAME_EXACT: 3,
  ALIAS_EXACT_TRANSLATED: 4,
  PT_NAME_PREFIX: 5,
  PT_NAME_INCLUDES: 6,
  ALIAS_NAME_EXACT: 7,
  ALIAS_NAME_PREFIX: 8,
  ALIAS_NAME_INCLUDES: 9,
  TEXT_EN: 10,
  TEXT_PT: 11,
  TEXT_ALIAS: 12,
})

function scoreEntry(entry, normalizedQuery) {
  const { nameNorm, textNorm, namePtNorm, textPtNorm } = entry
  if (nameNorm === normalizedQuery) return SCORE.EN_NAME_EXACT
  if (nameNorm.startsWith(normalizedQuery)) return SCORE.EN_NAME_PREFIX
  if (nameNorm.includes(normalizedQuery)) return SCORE.EN_NAME_INCLUDES
  if (namePtNorm !== '') {
    if (namePtNorm === normalizedQuery) return SCORE.PT_NAME_EXACT
    if (namePtNorm.startsWith(normalizedQuery)) return SCORE.PT_NAME_PREFIX
    if (namePtNorm.includes(normalizedQuery)) return SCORE.PT_NAME_INCLUDES
  }
  if (textNorm.includes(normalizedQuery)) return SCORE.TEXT_EN
  if (textPtNorm !== '' && textPtNorm.includes(normalizedQuery)) return SCORE.TEXT_PT
  return -1
}

// Fallback pt-BR → EN (BE-09): nome EN atrás de um termo pt-BR. Ver o bloco de
// pontuação acima: só o acerto EXATO de um registro traduzido sobe (4);
// prefixo/inclusão por alias ficam em 8/9, depois de todo nome PT.
function scoreEntryWithAliases(entry, aliasTerms) {
  const { nameNorm, textNorm, translated } = entry
  let best = -1
  for (const needle of aliasTerms) {
    let score = -1
    if (nameNorm === needle) {
      score = translated ? SCORE.ALIAS_EXACT_TRANSLATED : SCORE.ALIAS_NAME_EXACT
    } else if (nameNorm.startsWith(needle)) score = SCORE.ALIAS_NAME_PREFIX
    else if (nameNorm.includes(needle)) score = SCORE.ALIAS_NAME_INCLUDES
    else if (textNorm.includes(needle)) score = SCORE.TEXT_ALIAS
    if (score !== -1 && (best === -1 || score < best)) best = score
  }
  return best
}

// Um acerto "forte" é o nome do registro (direto, em EN). Só nesse caso os
// aliases pt-BR ficam de fora — um termo que já nomeia um registro do snapshot
// não é traduzido por cima (ex.: catálogo com nomes em pt-BR).
const NAME_MATCH_MAX_SCORE = SCORE.EN_NAME_INCLUDES

export function catalogEntrySummary(type, record) {
  switch (type) {
    case 'spells':
      return `Nível ${record.level} · ${record.school?.name ?? 'Magia'}`
    case 'magic-items':
      return `${record.rarity?.name ?? String(record.rarity ?? 'Item mágico')}`
    case 'equipment': {
      const category = record.equipment_categories?.[0]
      if (typeof category === 'string') return category
      return `${category?.name ?? 'Equipamento'}`
    }
    case 'monsters':
      return `CR ${record.challenge_rating} · ${record.type ?? 'monstro'}`
    case 'classes':
      return `Dado de vida d${record.hit_die}`
    case 'subclasses':
      return 'Subclasse'
    case 'species':
      return 'Espécie'
    case 'subspecies':
      return 'Subespécie'
    case 'backgrounds':
      return 'Antecedente'
    case 'feats':
      return 'Talento'
    case 'conditions':
      return 'Condição'
    case 'weapon-masteries':
      return 'Maestria'
    case 'skills':
      return 'Perícia'
    case 'traits':
      return 'Traço'
    default:
      return TYPE_LABELS.get(type) ?? String(type)
  }
}

export function searchCatalog({ q = '', type = null, limit = 20, catalogDir, logger } = {}) {
  const requestedType = type ?? null
  if (requestedType !== null && !TYPE_IDS.includes(requestedType)) {
    throw new CatalogError('INVALID_TYPE')
  }
  const { index } = loadCatalog({ catalogDir, logger })
  const query = typeof q === 'string' ? q.trim() : ''
  const normalizedQuery = normalizeText(query)
  const limitValue = Number.isInteger(limit) && limit > 0 ? limit : DEFAULT_LIMIT
  // PT-1: a chave do cache inclui o diretório resolvido do catálogo — antes
  // dois catálogos distintos no mesmo processo dividiam resultados de busca.
  const cacheKey = `${resolveCatalogDir(catalogDir)}\u0000${requestedType ?? '*'}\u0000${limitValue}\u0000${query}`
  const cached = searchCache.get(cacheKey)
  if (cached) {
    return {
      results: cached.results.map((result) => ({ ...result })),
      total: cached.total,
      query,
      type: requestedType,
    }
  }
  const types = requestedType === null ? TYPE_IDS : [requestedType]
  const entries = []
  for (const currentType of types) {
    for (const entry of index.byType.get(currentType)) entries.push(entry)
  }
  let matched = []
  if (normalizedQuery === '') {
    matched = entries.map((entry) => ({ score: 0, entry }))
  } else {
    for (const entry of entries) {
      const score = scoreEntry(entry, normalizedQuery)
      if (score >= 0) matched.push({ score, entry })
    }
    const hasNameMatch = matched.some((item) => item.score <= NAME_MATCH_MAX_SCORE)
    // BE-09: fallback pt-BR → inglês quando nenhum NOME do snapshot casa a
    // consulta (o catálogo é SRD em inglês; buscas que só acham texto são
    // fracas e cedem lugar ao nome traduzido).
    if (!hasNameMatch) {
      const aliasTerms = expandAliases(normalizedQuery)
      if (aliasTerms.length > 0) {
        const seen = new Set(matched.map((item) => item.entry))
        for (const entry of entries) {
          if (seen.has(entry)) continue
          const score = scoreEntryWithAliases(entry, aliasTerms)
          if (score >= 0) matched.push({ score, entry })
        }
      }
    }
  }
  matched.sort((left, right) => {
    if (left.score !== right.score) return left.score - right.score
    return (
      TYPE_ORDER.get(left.entry.type) - TYPE_ORDER.get(right.entry.type) ||
      compareStrings(left.entry.sortName, right.entry.sortName) ||
      compareStrings(left.entry.index, right.entry.index)
    )
  })
  const total = matched.length
  const results = matched.slice(0, limitValue).map(({ entry }) => ({
    type: entry.type,
    typeLabel: TYPE_LABELS.get(entry.type),
    index: entry.index,
    name: entry.name,
    nomePt: entry.namePt,
    summary: entry.summary,
  }))
  if (searchCache.size >= SEARCH_CACHE_LIMIT) searchCache.clear()
  searchCache.set(cacheKey, { results, total })
  return {
    results: results.map((result) => ({ ...result })),
    total,
    query,
    type: requestedType,
  }
}

export function getCatalogEntry(type, index, { catalogDir, logger } = {}) {
  if (!TYPE_IDS.includes(type)) throw new CatalogError('INVALID_TYPE')
  const { index: catalogIndex, overlay } = loadCatalog({ catalogDir, logger })
  if (typeof index !== 'string') return null
  const record = catalogIndex.entryByTypeIndex.get(`${type}\u0000${index}`)
  if (!record) return null
  // PT-1: cópia com bloco aditivo `i18n` (locale pt-BR + nomePt/descricaoPt/
  // campos) quando o overlay tem entrada para o id; o registro do snapshot
  // continua intocado e os campos mecânicos são os mesmos do snapshot.
  return applyOverlayEntry(record, overlay.entries.get(`${type}/${index}`))
}
