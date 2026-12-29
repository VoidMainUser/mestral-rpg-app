import Database from 'better-sqlite3'
import { mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const MIGRATIONS_DIR = fileURLToPath(new URL('../migrations/', import.meta.url))

// BE-15 (MEL-21): migrações entregues NÃO são reescritas (003, 004, 005, 006
// e 009 cada uma faz CREATE events_new → INSERT SELECT → DROP → RENAME para
// alargar o CHECK de `type`/`visibility`). Em banco NOVO isso copia `events`
// 4–5× (barato: a tabela está vazia ou recém-semeada); em produção cada uma
// já rodou uma única vez. Consolidar num baseline novo quebraria a cadeia
// testada (migration-003..009.test.js) e o histórico de schema_migrations —
// decisão registrada em docs/higiene-dados-mel21.md. O que este módulo faz
// agora é o que faltava de verdade: depois de aplicar migrações, alimentar o
// planejador com ANALYZE + PRAGMA optimize (idempotente e barato; sem
// estatísticas o SQLite decide por heurística quando `events` cresce).
export function migrate(db, migrationsDir = MIGRATIONS_DIR) {
  const fkWasOn = db.pragma('foreign_keys', { simple: true }) === 1
  if (fkWasOn) db.pragma('foreign_keys = OFF')
  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        name TEXT PRIMARY KEY,
        applied_at TEXT NOT NULL
      )
    `)
    const applied = new Set(
      db.prepare('SELECT name FROM schema_migrations').all().map((row) => row.name),
    )
    const files = readdirSync(migrationsDir)
      .filter((name) => name.endsWith('.sql'))
      .sort()

    for (const file of files) {
      if (applied.has(file)) continue
      const sql = readFileSync(join(migrationsDir, file), 'utf8')
      const apply = db.transaction(() => {
        db.exec(sql)
        db.prepare('INSERT INTO schema_migrations (name, applied_at) VALUES (?, ?)').run(
          file,
          new Date().toISOString(),
        )
      })
      apply.immediate()
    }

    const violations = db.pragma('foreign_key_check')
    if (violations.length > 0) throw new Error('foreign_key_check_failed')
  } finally {
    if (fkWasOn) db.pragma('foreign_keys = ON')
  }
  // BE-15 (MEL-21): ANALYZE + PRAGMA optimize ao fim de toda migração (inclusive
  // no boot com banco já migrado — a chamada é idempotente). ANALYZE popula
  // sqlite_stat1; `PRAGMA optimize` decide analisar tabelas que mudaram.
  db.exec('ANALYZE')
  db.pragma('optimize')
}

export function openDb(dbPath, { migrationsDir = MIGRATIONS_DIR } = {}) {
  if (dbPath !== ':memory:') {
    mkdirSync(dirname(dbPath), { recursive: true })
  }
  const db = new Database(dbPath)
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')
  db.pragma('busy_timeout = 5000')
  db.pragma('synchronous = NORMAL')
  migrate(db, migrationsDir)
  return db
}
