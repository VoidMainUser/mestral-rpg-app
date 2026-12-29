import { createHash } from 'node:crypto'

// ARQ-08/MEL-29: os metadados do catálogo SRD 5.2.1 pertencem ao ruleset
// `dnd5e-2024` (`rulesets/dnd5e-2024/catalog-data.js`). Este módulo re-exporta
// os nomes históricos e mantém as funções genéricas de snapshot/manifesto.
import {
  ACCEPTANCE_NAMES,
  CATALOG_EDITION,
  CATALOG_SOURCE,
  CATALOG_TYPES,
  EXPECTED_COUNTS,
  SNAPSHOT_FILE,
} from './rulesets/dnd5e-2024/catalog-data.js'

export {
  ACCEPTANCE_NAMES,
  CATALOG_EDITION,
  CATALOG_SOURCE,
  CATALOG_TYPES,
  EXPECTED_COUNTS,
  SNAPSHOT_FILE,
}

export function sourceUrl(entry) {
  return `https://raw.githubusercontent.com/${CATALOG_SOURCE.repository}/${CATALOG_SOURCE.commit}/${CATALOG_SOURCE.path}/${entry.file}`
}

export function sha256Hex(buffer) {
  return createHash('sha256').update(buffer).digest('hex')
}

export function verifySourceBytes(entry, buffer) {
  const actual = sha256Hex(buffer)
  if (actual === entry.sha256) return { ok: true, sha256: actual }
  return { ok: false, expected: entry.sha256, actual }
}

export function buildCatalogSnapshot(sources) {
  if (sources === null || typeof sources !== 'object' || Array.isArray(sources)) {
    throw new Error('catalog_sources_invalid')
  }
  const counts = {}
  const categories = {}
  for (const entry of CATALOG_TYPES) {
    if (!Object.hasOwn(sources, entry.type)) {
      throw new Error(`catalog_source_missing:${entry.type}`)
    }
    const records = sources[entry.type]
    if (!Array.isArray(records)) {
      throw new Error(`catalog_source_invalid:${entry.type}`)
    }
    counts[entry.type] = records.length
    categories[entry.type] = records
  }
  return {
    schemaVersion: 1,
    edition: CATALOG_EDITION,
    source: { ...CATALOG_SOURCE },
    counts,
    categories,
  }
}

export function buildCatalogManifest({ files, snapshotSha256, snapshotBytes, generatedAt } = {}) {
  if (!Array.isArray(files) || files.length !== CATALOG_TYPES.length) {
    throw new Error('manifest_files_invalid')
  }
  const counts = {}
  files.forEach((file, position) => {
    if (!file || file.type !== CATALOG_TYPES[position].type) {
      throw new Error(`manifest_file_invalid:${position}`)
    }
    if (!Number.isInteger(file.records) || file.records < 0) {
      throw new Error(`manifest_file_invalid:${position}`)
    }
    counts[file.type] = file.records
  })
  return {
    schemaVersion: 1,
    edition: CATALOG_EDITION,
    source: { ...CATALOG_SOURCE },
    generatedAt,
    files: files.map((file) => ({ ...file })),
    snapshot: { file: 'srd-5.2.1.json', sha256: snapshotSha256, bytes: snapshotBytes },
    counts,
  }
}
