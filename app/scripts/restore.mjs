// Restauracao de backup: node scripts/restore.mjs <backup.db.gz> <dir> [--force]
// Valida integrity_check e as tabelas obrigatorias (schema_migrations, users,
// campaigns) e escreve <dir>/mestral.db via temporario atomico; recusa
// sobrescrever sem --force.
import Database from 'better-sqlite3'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { pathToFileURL } from 'node:url'

const REQUIRED_TABLES = ['schema_migrations', 'users', 'campaigns']

export function restoreBackup({ backupPath, targetDir, force = false } = {}) {
  if (!existsSync(backupPath)) throw new Error(`backup nao encontrado: ${backupPath}`)
  const target = join(resolve(targetDir), 'mestral.db')
  if (existsSync(target) && !force) {
    throw new Error(`destino ja existe (use --force): ${target}`)
  }
  mkdirSync(resolve(targetDir), { recursive: true })
  const staging = mkdtempSync(join(tmpdir(), 'mestral-restore-'))
  const candidate = join(staging, 'mestral.db')
  try {
    const raw = gunzipSync(readFileSync(backupPath))
    writeFileSync(candidate, raw)
    const db = new Database(candidate, { readonly: true })
    try {
      const integrity = db.pragma('integrity_check', { simple: true })
      if (integrity !== 'ok') throw new Error(`integrity_check falhou: ${integrity}`)
      const names = new Set(
        db
          .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
          .all()
          .map((row) => row.name),
      )
      const missing = REQUIRED_TABLES.filter((name) => !names.has(name))
      if (missing.length > 0) throw new Error(`tabelas obrigatorias ausentes: ${missing.join(', ')}`)
    } finally {
      db.close()
    }
    const finalTmp = `${target}.restore-${process.pid}`
    writeFileSync(finalTmp, readFileSync(candidate))
    if (existsSync(target)) unlinkSync(target)
    renameSync(finalTmp, target)
    return { restoredTo: target, bytes: raw.length }
  } finally {
    rmSync(staging, { recursive: true, force: true })
  }
}

function parseArgs(argv) {
  const positional = argv.filter((arg) => !arg.startsWith('--'))
  return {
    backupPath: positional[0],
    targetDir: positional[1],
    force: argv.includes('--force'),
  }
}

const isMain = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href

if (isMain) {
  try {
    const { backupPath, targetDir, force } = parseArgs(process.argv.slice(2))
    if (!backupPath || !targetDir) {
      console.error('uso: node scripts/restore.mjs <backup.db.gz> <dir> [--force]')
      process.exitCode = 2
    } else {
      const result = restoreBackup({ backupPath, targetDir, force })
      console.log(JSON.stringify({ ok: true, ...result }))
    }
  } catch (error) {
    console.error(`restore falhou: ${error?.message ?? error}`)
    process.exitCode = 1
  }
}
