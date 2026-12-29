// Backup local do banco: VACUUM INTO + PRAGMA integrity_check + gzip em
// BACKUPS_DIR/mestral-AAAAMMDDHHMMSS.db.gz; retencao 7 diarios + 4 semanais
// (semana ISO UTC) + 12 mensais (UTC) por uniao.
// Uso: npm run backup  (env DATA_DIR / BACKUPS_DIR como no servidor)
import Database from 'better-sqlite3'
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { pathToFileURL } from 'node:url'
import { loadConfig } from '../server/src/config.js'

const BACKUP_RE = /^mestral-(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})\.db\.gz$/

function stampUtc(date) {
  const p = (n) => String(n).padStart(2, '0')
  return `${date.getUTCFullYear()}${p(date.getUTCMonth() + 1)}${p(date.getUTCDate())}${p(date.getUTCHours())}${p(date.getUTCMinutes())}${p(date.getUTCSeconds())}`
}

function isoWeekKey(y, m, d) {
  const date = new Date(Date.UTC(y, m - 1, d))
  const dayNum = date.getUTCDay() || 7
  date.setUTCDate(date.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1))
  const week = Math.ceil(((date - yearStart) / 86400000 + 1) / 7)
  return `${date.getUTCFullYear()}-W${String(week).padStart(2, '0')}`
}

export function selectRetention(names) {
  const entries = names
    .map((name) => {
      const match = BACKUP_RE.exec(name)
      if (!match) return null
      const [, y, mo, d] = match
      return {
        name,
        day: `${y}-${mo}-${d}`,
        week: isoWeekKey(Number(y), Number(mo), Number(d)),
        month: `${y}-${mo}`,
      }
    })
    .filter(Boolean)
    .sort((a, b) => b.name.localeCompare(a.name))
  const keep = new Set()
  const takeUnique = (field, count) => {
    const seen = new Set()
    for (const entry of entries) {
      if (seen.has(entry[field])) continue
      seen.add(entry[field])
      keep.add(entry.name)
      if (seen.size >= count) break
    }
  }
  takeUnique('day', 7)
  takeUnique('week', 4)
  takeUnique('month', 12)
  return { keep, remove: entries.map((e) => e.name).filter((name) => !keep.has(name)) }
}

export function createBackup({ dbPath, backupsDir, now = new Date() } = {}) {
  if (!existsSync(dbPath)) throw new Error(`banco nao encontrado: ${dbPath}`)
  mkdirSync(backupsDir, { recursive: true })
  const stamp = stampUtc(now)
  const tmpPath = join(backupsDir, `.mestral-${stamp}.db.tmp`)
  const gzPath = join(backupsDir, `mestral-${stamp}.db.gz`)
  const db = new Database(dbPath)
  try {
    db.pragma('busy_timeout = 5000')
    db.prepare('VACUUM INTO ?').run(tmpPath)
  } finally {
    db.close()
  }
  let integrity
  try {
    const copy = new Database(tmpPath, { readonly: true })
    try {
      integrity = copy.pragma('integrity_check', { simple: true })
    } finally {
      copy.close()
    }
  } catch (error) {
    try {
      unlinkSync(tmpPath)
    } catch {
      // nada a limpar
    }
    throw error
  }
  if (integrity !== 'ok') {
    try {
      unlinkSync(tmpPath)
    } catch {
      // nada a limpar
    }
    throw new Error(`integrity_check falhou: ${integrity}`)
  }
  const compressed = gzipSync(readFileSync(tmpPath), {
    level: 6,
    mtime: Math.floor(now.getTime() / 1000),
  })
  writeFileSync(gzPath, compressed)
  try {
    unlinkSync(tmpPath)
  } catch {
    // temporario ja removido
  }
  const files = readdirSync(backupsDir).filter((name) => BACKUP_RE.test(name))
  const { keep, remove } = selectRetention(files)
  if (!keep.has(`mestral-${stamp}.db.gz`)) remove.push(`mestral-${stamp}.db.gz`)
  for (const name of remove) {
    try {
      unlinkSync(join(backupsDir, name))
    } catch {
      // arquivo removido em paralelo
    }
  }
  return {
    file: gzPath,
    bytes: compressed.length,
    rawBytes: statSync(tmpPath, { throwIfNoEntry: false })?.size ?? null,
    removed: remove.length,
  }
}

const isMain = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href

if (isMain) {
  try {
    const config = loadConfig()
    const result = createBackup({ dbPath: config.dbPath, backupsDir: config.backupsDir })
    console.log(JSON.stringify({ ok: true, ...result }))
  } catch (error) {
    console.error(`backup falhou: ${error?.message ?? error}`)
    process.exitCode = 1
  }
}
