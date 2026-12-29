import Database from 'better-sqlite3'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { MIGRATIONS_DIR, migrate, openDb } from '../src/db.js'

const tempDirs = []

function tempDbPath() {
  const dir = mkdtempSync(join(tmpdir(), 'mestral-mig-'))
  tempDirs.push(dir)
  return join(dir, 'mestral.db')
}

afterEach(() => {
  while (tempDirs.length > 0) {
    rmSync(tempDirs.pop(), { recursive: true, force: true })
  }
})

describe('migracoes 001..013', () => {
  it('aplica todas do zero, registra 013 e passa integrity_check/foreign_key_check', () => {
    const db = openDb(tempDbPath())
    try {
      const files = readdirSync(MIGRATIONS_DIR).filter((name) => name.endsWith('.sql')).sort()
      expect(files.length).toBe(13)
      expect(files[files.length - 1]).toBe('013-death-save-events.sql')
      const applied = db
        .prepare('SELECT name FROM schema_migrations ORDER BY name')
        .all()
        .map((row) => row.name)
      expect(applied).toEqual(files)
      expect(db.pragma('integrity_check', { simple: true })).toBe('ok')
      expect(db.pragma('foreign_key_check')).toEqual([])
      // events aceita death_save e mantem o CHECK
      const now = new Date().toISOString()
      db.prepare(
        "INSERT INTO users (id, email, name, password_hash, created_at) VALUES ('u1','a@b.c','A','x',?)",
      ).run(now)
      db.prepare(
        "INSERT INTO campaigns (id, name, system, status, created_at, updated_at) VALUES ('c1','Mesa','dnd5e-2024','active',?,?)",
      ).run(now, now)
      db.prepare(
        `INSERT INTO events (campaign_id, type, visibility, actor_user_id, payload_json, created_at)
         VALUES ('c1', 'death_save', 'public', 'u1', '{}', ?)`,
      ).run(now)
      expect(() =>
        db
          .prepare(
            `INSERT INTO events (campaign_id, type, visibility, actor_user_id, payload_json, created_at)
             VALUES ('c1', 'tipo_invalido', 'public', 'u1', '{}', ?)`,
          )
          .run(now),
      ).toThrow()
      // indices da 013
      const indexes = db
        .prepare("SELECT name FROM sqlite_master WHERE type='index' AND tbl_name='events'")
        .all()
        .map((row) => row.name)
      for (const name of [
        'idx_events_death_save_request',
        'idx_events_hp_request',
        'idx_events_combat_skip_request',
        'idx_events_death_save_character',
      ]) {
        expect(indexes).toContain(name)
      }
    } finally {
      db.close()
    }
  })

  it('013 sobre banco ja migrado ate 012 com eventos: preserva ids, sqlite_sequence e colunas 011', () => {
    const dbPath = tempDbPath()
    const db12 = new Database(dbPath)
    db12.pragma('journal_mode = WAL')
    db12.exec('CREATE TABLE schema_migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)')
    const files = readdirSync(MIGRATIONS_DIR).filter((n) => n.endsWith('.sql')).sort().slice(0, 12)
    for (const file of files) {
      db12.exec(readFileSync(join(MIGRATIONS_DIR, file), 'utf8'))
      db12.prepare('INSERT INTO schema_migrations (name, applied_at) VALUES (?, ?)').run(
        file,
        new Date().toISOString(),
      )
    }
    const now = new Date().toISOString()
    db12
      .prepare("INSERT INTO users (id, email, name, password_hash, created_at) VALUES ('u1','a@b.c','A','x',?)")
      .run(now)
    db12
      .prepare(
        "INSERT INTO campaigns (id, name, system, status, created_at, updated_at) VALUES ('c1','Mesa','dnd5e-2024','active',?,?)",
      )
      .run(now, now)
    db12
      .prepare(
        "INSERT INTO campaigns (id, name, system, status, created_at, updated_at) VALUES ('c2','Mesa2','dnd5e-2024','active',?,?)",
      )
      .run(now, now)
    // 3 eventos antigos (ids 1..3) com recipient/request preenchidos
    const insert = db12.prepare(
      `INSERT INTO events (id, campaign_id, type, visibility, actor_user_id, payload_json, created_at, recipient_user_id, request_id)
       VALUES (?, 'c1', ?, ?, 'u1', ?, ?, ?, ?)`,
    )
    insert.run(1, 'message', 'public', '{"body":"oi"}', now, null, 'req-1')
    insert.run(2, 'whisper', 'whisper', '{"body":"psiu","recipientUserId":"u1"}', now, 'u1', 'req-2')
    insert.run(3, 'hp', 'public', '{"before":8,"after":5}', now, null, null)
    db12.close()

    const db13 = openDb(dbPath)
    try {
      const rows = db13.prepare('SELECT id, type, recipient_user_id AS r, request_id AS q FROM events ORDER BY id').all()
      expect(rows).toEqual([
        { id: 1, type: 'message', r: null, q: 'req-1' },
        { id: 2, type: 'whisper', r: 'u1', q: 'req-2' },
        { id: 3, type: 'hp', r: null, q: null },
      ])
      const seq = db13.prepare("SELECT seq FROM sqlite_sequence WHERE name='events'").get()
      expect(seq.seq).toBe(3)
      const next = db13
        .prepare(
          `INSERT INTO events (campaign_id, type, visibility, actor_user_id, payload_json, created_at)
           VALUES ('c1', 'death_save', 'public', 'u1', '{}', ?)`,
        )
        .run(now)
      expect(Number(next.lastInsertRowid)).toBe(4)
      expect(db13.pragma('integrity_check', { simple: true })).toBe('ok')
      const applied = db13.prepare('SELECT COUNT(*) AS n FROM schema_migrations').get()
      expect(applied.n).toBe(13)
      // migrate de novo e no-op
      migrate(db13)
      expect(db13.prepare('SELECT COUNT(*) AS n FROM schema_migrations').get().n).toBe(13)
    } finally {
      db13.close()
    }
  })

  it('openDb e idempotente em banco ja migrado', () => {
    const dbPath = tempDbPath()
    const a = openDb(dbPath)
    a.close()
    const b = openDb(dbPath)
    try {
      expect(b.prepare('SELECT COUNT(*) AS n FROM schema_migrations').get().n).toBe(13)
      expect(b.pragma('journal_mode', { simple: true }).toLowerCase()).toBe('wal')
      expect(b.pragma('busy_timeout', { simple: true })).toBe(5000)
    } finally {
      b.close()
    }
  })
})
