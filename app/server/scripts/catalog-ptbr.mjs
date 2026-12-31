#!/usr/bin/env node
// PT-1 — validação/geração do manifesto do overlay pt-BR do catálogo SRD.
//
// Uso (de `app/server`):
//   node scripts/catalog-ptbr.mjs            # --check: valida overlay + manifesto + glossário
//   node scripts/catalog-ptbr.mjs --write    # regenera catalog/pt-BR/manifest.pt-BR.json e valida
//   node scripts/catalog-ptbr.mjs --catalog-dir <dir>
//
// O snapshot (`catalog/srd-5.2.1.json`) e `catalog/manifest.json` NUNCA são
// tocados. Este script só lê o snapshot e escreve/valida `pt-BR/`.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadCatalog } from '../src/catalog.js'
import {
  CatalogI18nError,
  OVERLAY_CANONICAL_NAMES_FILE,
  OVERLAY_GLOSSARY_FILE,
  OVERLAY_MANIFEST_FILE,
  buildOverlayManifest,
  overlayPaths,
  readOverlayStrict,
} from '../src/catalog-i18n.js'

const DEFAULT_CATALOG_DIR = fileURLToPath(new URL('../catalog/', import.meta.url))

function parseArgs(argv) {
  const options = { write: false, catalogDir: process.env.CATALOG_DIR ?? DEFAULT_CATALOG_DIR }
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--write') options.write = true
    else if (arg === '--check') options.write = false
    else if (arg === '--catalog-dir') {
      const next = argv[i + 1]
      if (!next) throw new Error('--catalog-dir exige um caminho')
      options.catalogDir = next
      i += 1
    } else throw new Error(`argumento desconhecido: ${arg}`)
  }
  options.catalogDir = resolve(options.catalogDir)
  return options
}

function assertJsonFile(path, label) {
  if (!existsSync(path)) throw new Error(`${label}_missing:${path}`)
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch {
    throw new Error(`${label}_invalid_json:${path}`)
  }
}

function main() {
  const options = parseArgs(process.argv.slice(2))
  const { snapshot, manifest } = loadCatalog({ catalogDir: options.catalogDir })
  const snapshotSha256 = manifest.snapshot.sha256
  const paths = overlayPaths(options.catalogDir)

  // Glossário e lista canônica são versionados junto do overlay (JSON válido).
  const glossary = assertJsonFile(paths.glossary, 'glossario')
  const canonical = assertJsonFile(paths.canonicalNames, 'nomes_canonicos')
  if (!Array.isArray(glossary.termos) || glossary.termos.length === 0) {
    throw new Error('glossario_invalid:termos')
  }
  if (!Array.isArray(canonical.nomes) || canonical.nomes.length === 0) {
    throw new Error('nomes_canonicos_invalid:nomes')
  }

  if (options.write) {
    if (!existsSync(paths.file)) throw new Error(`overlay_missing:${paths.file}`)
    const bytes = readFileSync(paths.file)
    let overlay
    try {
      overlay = JSON.parse(bytes.toString('utf8'))
    } catch {
      throw new Error('overlay_invalid_json')
    }
    const nextManifest = buildOverlayManifest({ overlay, overlayBytes: bytes, snapshotSha256 })
    writeFileSync(paths.manifest, `${JSON.stringify(nextManifest, null, 2)}\n`, 'utf8')
    console.log(`manifest escrito: ${join('pt-BR', OVERLAY_MANIFEST_FILE)} (${nextManifest.entries} entradas, sha256 ${nextManifest.sha256.slice(0, 12)}…)`)
  }

  const result = readOverlayStrict({
    catalogDir: options.catalogDir,
    snapshot,
    snapshotSha256,
  })
  if (result.status === 'absent') {
    console.log('overlay ausente: catalogo so em EN (fallback) — ok')
    return
  }
  const ids = [...result.entries.keys()]
  console.log(`overlay valido: ${ids.length} entrada(s), locale ${result.manifest.locale}, snapshot ${snapshotSha256.slice(0, 12)}… intacto`)
  for (const id of ids) console.log(`  - ${id}`)
}

try {
  main()
} catch (error) {
  const code = error instanceof CatalogI18nError ? error.code : 'error'
  const message = error instanceof Error ? error.message : String(error)
  console.error(`FALHA [${code}]: ${message}`)
  process.exitCode = 1
}
