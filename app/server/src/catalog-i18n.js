import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { CATALOG_EDITION, CATALOG_TYPES, SNAPSHOT_FILE, sha256Hex } from './catalog-snapshot.js'
import { isPlainObject } from './validation.js'

// PT-1 — overlay pt-BR do catálogo SRD 5.2.1 (proposta aprovada em
// `app/docs/fase-b/traducao-srd/proposta.md`).
//
// Princípio de ouro: **o overlay é texto; o snapshot é contrato.** O snapshot
// (`catalog/srd-5.2.1.json`) e seu manifesto NÃO são tocados: o overlay vive
// em `catalog/pt-BR/` com hash próprio. Overlay ausente, vazio ou inválido →
// o catálogo sobe só em EN (degradação, nunca 503); a falha é logada.
//
// A validação estrita (`validateOverlayDocument`) é a mesma usada pelo script
// `scripts/catalog-ptbr.mjs` (falha de build/lint) e pelo loader em runtime
// (que degrada em vez de derrubar o boot).

export const OVERLAY_DIR = 'pt-BR'
export const OVERLAY_FILE = 'catalog.pt-BR.json'
export const OVERLAY_MANIFEST_FILE = 'manifest.pt-BR.json'
export const OVERLAY_GLOSSARY_FILE = 'glossario.json'
export const OVERLAY_CANONICAL_NAMES_FILE = 'nomes-canonicos-EN.json'
export const OVERLAY_LOCALE = 'pt-BR'
export const OVERLAY_SCHEMA_VERSION = 1

// Chaves permitidas numa entrada do overlay: só texto. Qualquer chave
// mecânica (`index`, `level`, `damage`, `properties`, `armor_class`,
// `hit_points`, `challenge_rating`, `school`, `cost`, `weight`, `url`…) é
// recusada pelo validador — o overlay não tem como tocar mecânica.
export const OVERLAY_ENTRY_KEYS = Object.freeze(['nomePt', 'descricaoPt', 'campos'])

// Caminhos de prosa aceitos em `campos` (lista fechada, conferida contra o
// snapshot em 31/12/2026; a lista aninhada de classes/backgrounds entrou em
// 01/01/2027 — REV42-02). Ajuste em relação ao rascunho da proposta (§4):
// no snapshot real os blocos de monstro usam `desc` (não `description`) e
// `magic-items` tem `desc` como ARRAY de strings (traduzido por
// `descricaoPt`, não por `campos`); `bonus_actions` também existe.
// Escalares de prosa: `description`, `higher_level`, `summary`, `notes`
// (este último não existe no snapshot — fica na lista, o validador exige o
// campo no registro).
export const OVERLAY_PROSE_FIELDS = Object.freeze([
  'description',
  'higher_level',
  'summary',
  'notes',
])
export const OVERLAY_PROSE_ARRAYS = Object.freeze([
  'special_abilities',
  'actions',
  'reactions',
  'bonus_actions',
  'legendary_actions',
  'features',
])
const PROSE_ARRAY_PATH = new RegExp(
  `^(${OVERLAY_PROSE_ARRAYS.join('|')})\\[(\\d+)\\]\\.(desc|description)$`,
)

// REV42-02 — prosa aninhada de `classes` e `backgrounds`: esses tipos não têm
// `description`/`desc` no topo; a prosa mora em campos aninhados (e
// `spellcasting.info[].desc` é ARRAY de strings — cada parágrafo é um caminho
// próprio). Lista fechada, na forma-modelo (sem índices) — conferida contra o
// snapshot em 01/01/2027; o caminho concreto (`[0]`) precisa existir e ser
// string no registro do snapshot. Cobre os 16.285 chars de prosa de `classes`
// (spellcasting.info[].desc[] 13.528 + starting_equipment_options[].desc 1.374
// + proficiency_choices[].desc 1.106 + primary_ability.desc 147 + 4 `*.desc`
// aninhados 130) e os 528 chars de `backgrounds` (equipment_options[].desc
// 481 + proficiency_choices[].desc 47).
export const OVERLAY_PROSE_DEEP_PATHS = Object.freeze([
  'primary_ability.desc',
  'proficiency_choices[].desc',
  'proficiency_choices[].from.options[].choice.desc',
  'starting_equipment_options[].desc',
  'starting_equipment_options[].from.options[].items[].choice.desc',
  'starting_equipment_options[].from.options[].items[].choice.from.options[].choice.desc',
  'multi_classing.proficiency_choices[].desc',
  'spellcasting.info[].desc[]',
  'equipment_options[].desc',
])

// Segmento de caminho: `campo` ou `campo[0]` ou `campo[0][1]`.
const PROSE_PATH_SEGMENT = /^([a-z_]+)((?:\[\d+\])*)$/
const INDEX_PATTERN = /\[(\d+)\]/g

// Template de um caminho (`actions[0].desc` → `actions[].desc`): é a chave da
// lista fechada (`OVERLAY_PROSE_ARRAYS`/`OVERLAY_PROSE_DEEP_PATHS`).
export function prosePathTemplate(path) {
  return typeof path === 'string' ? path.replace(/\[\d+\]/g, '[]') : ''
}

// Resolve um caminho de prosa contra o registro do snapshot (`higher_level`,
// `actions[0].desc`, `spellcasting.info[0].desc[1]`…). Devolve a string EN ou
// `undefined` quando o caminho não existe/não é string. Só lê propriedade
// própria (nada de protótipo) — é a mesma leitura usada pelo validador e pelo
// lint de invariantes (EN×PT).
export function resolveProsePath(record, path) {
  if (typeof path !== 'string' || path === '') return undefined
  let node = record
  for (const segment of path.split('.')) {
    const match = PROSE_PATH_SEGMENT.exec(segment)
    if (!match) return undefined
    if (node === null || typeof node !== 'object' || !Object.hasOwn(node, match[1])) {
      return undefined
    }
    node = node[match[1]]
    for (const index of match[2].matchAll(INDEX_PATTERN)) {
      if (!Array.isArray(node)) return undefined
      node = node[Number(index[1])]
    }
  }
  return typeof node === 'string' ? node : undefined
}

// Caminho de prosa aceito pelo overlay (está na lista fechada): escalar,
// array de 1º nível (`OVERLAY_PROSE_ARRAYS`) ou aninhado (REV42-02).
export function isOverlayProsePath(path) {
  if (typeof path !== 'string') return false
  if (OVERLAY_PROSE_FIELDS.includes(path)) return true
  if (PROSE_ARRAY_PATH.test(path)) return true
  return OVERLAY_PROSE_DEEP_PATHS.includes(prosePathTemplate(path))
}

export const OVERLAY_TEXT_LIMITS = Object.freeze({
  nomePt: 120,
  descricaoPt: 20000,
  campo: 20000,
})

// HTML não entra no overlay (markdown yes; tags não).
const HTML_TAG_PATTERN = /<[a-z!/][^>]*>/i

export class CatalogI18nError extends Error {
  constructor(code, detail) {
    super(detail ? `${code}: ${detail}` : code)
    this.name = 'CatalogI18nError'
    this.code = code
    this.detail = detail ?? null
  }
}

function fail(code, detail) {
  throw new CatalogI18nError(code, detail)
}

export function overlayDir(catalogDir) {
  return join(catalogDir, OVERLAY_DIR)
}

export function overlayPaths(catalogDir) {
  const dir = overlayDir(catalogDir)
  return {
    dir,
    file: join(dir, OVERLAY_FILE),
    manifest: join(dir, OVERLAY_MANIFEST_FILE),
    glossary: join(dir, OVERLAY_GLOSSARY_FILE),
    canonicalNames: join(dir, OVERLAY_CANONICAL_NAMES_FILE),
  }
}

function snapshotIdMap(snapshot) {
  const map = new Map()
  for (const entry of CATALOG_TYPES) {
    const records = snapshot?.categories?.[entry.type]
    if (!Array.isArray(records)) continue
    for (const record of records) {
      if (!isPlainObject(record)) continue
      const index = typeof record.index === 'string' ? record.index : ''
      if (index === '') continue
      map.set(`${entry.type}/${index}`, record)
    }
  }
  return map
}

function validateTextField(value, { code, detail, limit }) {
  if (value === undefined) return
  if (typeof value !== 'string') fail(code, detail)
  if (value.trim() === '') fail(code, detail)
  if (value.length > limit) fail(code, detail)
  if (HTML_TAG_PATTERN.test(value)) fail(code, detail)
}

function validateCampos({ campos, record, id }) {
  if (!isPlainObject(campos)) fail('overlay_invalid_value', `${id}:campos`)
  const result = {}
  for (const [path, value] of Object.entries(campos)) {
    // Caminho tem de estar na lista fechada E existir como string no registro
    // do snapshot (escalar, array de 1º nível ou aninhado — REV42-02).
    if (!isOverlayProsePath(path) || resolveProsePath(record, path) === undefined) {
      fail('overlay_invalid_path', `${id}:${path}`)
    }
    validateTextField(value, {
      code: 'overlay_invalid_value',
      detail: `${id}:${path}`,
      limit: OVERLAY_TEXT_LIMITS.campo,
    })
    result[path] = value
  }
  return Object.keys(result).length > 0 ? result : null
}

function validateEntry({ id, entry, record }) {
  if (!isPlainObject(entry)) fail('overlay_invalid_entry', id)
  for (const key of Object.keys(entry)) {
    if (!OVERLAY_ENTRY_KEYS.includes(key)) fail('overlay_invalid_key', `${id}:${key}`)
  }
  const normalized = {}
  // `nomePt: null` = «só o nome canônico EN» (não é erro; equivale a ausente).
  if (entry.nomePt !== undefined && entry.nomePt !== null) {
    validateTextField(entry.nomePt, {
      code: 'overlay_invalid_value',
      detail: `${id}:nomePt`,
      limit: OVERLAY_TEXT_LIMITS.nomePt,
    })
    normalized.nomePt = entry.nomePt
  }
  if (entry.descricaoPt !== undefined && entry.descricaoPt !== null) {
    validateTextField(entry.descricaoPt, {
      code: 'overlay_invalid_value',
      detail: `${id}:descricaoPt`,
      limit: OVERLAY_TEXT_LIMITS.descricaoPt,
    })
    normalized.descricaoPt = entry.descricaoPt
  }
  if (entry.campos !== undefined && entry.campos !== null) {
    const campos = validateCampos({ campos: entry.campos, record, id })
    if (campos) normalized.campos = campos
  }
  if (
    normalized.nomePt === undefined &&
    normalized.descricaoPt === undefined &&
    normalized.campos === undefined
  ) {
    fail('overlay_empty_entry', id)
  }
  return normalized
}

function validateHeader(overlay) {
  if (!isPlainObject(overlay)) fail('overlay_invalid_header', 'not an object')
  if (overlay.schemaVersion !== OVERLAY_SCHEMA_VERSION) {
    fail('overlay_invalid_header', 'schemaVersion')
  }
  if (overlay.locale !== OVERLAY_LOCALE) fail('overlay_invalid_header', 'locale')
  if (overlay.edition !== CATALOG_EDITION) fail('overlay_invalid_header', 'edition')
  if (overlay.sourceSnapshot !== SNAPSHOT_FILE) fail('overlay_invalid_header', 'sourceSnapshot')
  if (!isPlainObject(overlay.entries)) fail('overlay_entries_invalid', 'entries')
}

function validateManifest({ manifest, overlay, bytes, snapshotSha256 }) {
  if (manifest === undefined) fail('overlay_manifest_missing')
  if (!isPlainObject(manifest)) fail('overlay_manifest_invalid')
  if (manifest.schemaVersion !== OVERLAY_SCHEMA_VERSION) fail('overlay_manifest_invalid', 'schemaVersion')
  if (manifest.locale !== OVERLAY_LOCALE) fail('overlay_manifest_invalid', 'locale')
  if (manifest.file !== OVERLAY_FILE) fail('overlay_manifest_invalid', 'file')
  if (manifest.sourceSnapshot !== SNAPSHOT_FILE) fail('overlay_manifest_invalid', 'sourceSnapshot')
  if (
    manifest.sourceSnapshotSha256 !== undefined &&
    manifest.sourceSnapshotSha256 !== snapshotSha256
  ) {
    fail('overlay_manifest_snapshot_mismatch')
  }
  if (manifest.bytes !== bytes.length) fail('overlay_manifest_bytes_mismatch')
  if (manifest.sha256 !== sha256Hex(bytes)) fail('overlay_manifest_hash_mismatch')
  if (manifest.entries !== Object.keys(overlay.entries).length) {
    fail('overlay_manifest_entries_mismatch')
  }
}

// Validação estrita do overlay (lança CatalogI18nError; usada pelo script e
// pelo loader em runtime, que captura e degrada para EN).
// Retorna Map `type/index` → { nomePt?, descricaoPt?, campos? }.
export function validateOverlayDocument({
  overlay,
  manifest,
  bytes,
  snapshot,
  snapshotSha256,
}) {
  validateHeader(overlay)
  validateManifest({ manifest, overlay, bytes, snapshotSha256 })
  const records = snapshotIdMap(snapshot)
  const entries = new Map()
  for (const [id, entry] of Object.entries(overlay.entries)) {
    const record = records.get(id)
    if (!record) fail('overlay_unknown_id', id)
    entries.set(id, validateEntry({ id, entry, record }))
  }
  return entries
}

export function buildOverlayManifest({ overlay, overlayBytes, snapshotSha256 }) {
  if (!isPlainObject(overlay) || !isPlainObject(overlay.entries)) {
    fail('overlay_entries_invalid', 'entries')
  }
  return {
    schemaVersion: OVERLAY_SCHEMA_VERSION,
    locale: OVERLAY_LOCALE,
    file: OVERLAY_FILE,
    sha256: sha256Hex(overlayBytes),
    bytes: overlayBytes.length,
    entries: Object.keys(overlay.entries).length,
    sourceSnapshot: SNAPSHOT_FILE,
    sourceSnapshotSha256: snapshotSha256,
  }
}

// Leitura estrita dos arquivos do overlay (auxílio de script/CI): devolve
// `{ status: 'absent' }` quando o arquivo do overlay não existe, ou
// `{ status: 'loaded', manifest, overlay, bytes, entries }`; qualquer
// divergência lança CatalogI18nError.
export function readOverlayStrict({ catalogDir, snapshot, snapshotSha256 }) {
  const paths = overlayPaths(catalogDir)
  if (!existsSync(paths.file)) return { status: 'absent' }
  const bytes = readFileSync(paths.file)
  let overlay
  try {
    overlay = JSON.parse(bytes.toString('utf8'))
  } catch {
    fail('overlay_invalid_json')
  }
  if (!existsSync(paths.manifest)) fail('overlay_manifest_missing')
  let manifest
  try {
    manifest = JSON.parse(readFileSync(paths.manifest, 'utf8'))
  } catch {
    fail('overlay_manifest_invalid', 'json')
  }
  const entries = validateOverlayDocument({ overlay, manifest, bytes, snapshot, snapshotSha256 })
  return { status: 'loaded', manifest, overlay, bytes, entries }
}

function safeWarn(logger, payload, message) {
  try {
    if (logger && typeof logger.warn === 'function') {
      logger.warn(payload, message)
      return
    }
    console.warn(JSON.stringify({ level: 'warn', ...payload, msg: message }))
  } catch {
    // log nunca derruba o boot
  }
}

// Loader de runtime: NUNCA lança. Ausente/vazio → só EN; inválido → só EN +
// warn no log. Devolve `{ status, locale, entries, manifest?, code?, detail? }`.
export function loadCatalogOverlay({ catalogDir, snapshot, snapshotSha256, logger } = {}) {
  const empty = (status, extra = {}) => ({
    status,
    locale: OVERLAY_LOCALE,
    entries: new Map(),
    manifest: null,
    ...extra,
  })
  try {
    const result = readOverlayStrict({ catalogDir, snapshot, snapshotSha256 })
    if (result.status === 'absent') return empty('absent')
    return {
      status: 'loaded',
      locale: OVERLAY_LOCALE,
      entries: result.entries,
      manifest: result.manifest,
    }
  } catch (error) {
    const code = error instanceof CatalogI18nError ? error.code : 'overlay_unreadable'
    const detail =
      error instanceof CatalogI18nError ? error.detail : error instanceof Error ? error.message : null
    safeWarn(
      logger,
      { overlay: 'pt-BR', status: 'invalid', code, detail },
      'overlay pt-BR invalido; catalogo segue so em EN',
    )
    return empty('invalid', { code, detail })
  }
}

// Merge não-mutante: o registro do snapshot continua intocado; a cópia
// devolvida ganha o bloco aditivo `i18n` (null/ausente quando não há texto).
export function applyOverlayEntry(record, overlayEntry) {
  if (!overlayEntry) return record
  return { ...record, i18n: { locale: OVERLAY_LOCALE, ...overlayEntry } }
}
