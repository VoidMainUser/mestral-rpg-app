import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { openDb } from '../src/db.js'
import { createBackup, selectRetention } from '../../scripts/backup.mjs'
import { restoreBackup } from '../../scripts/restore.mjs'
import Database from 'better-sqlite3'

const tempDirs = []
function tempDir(prefix) {
  const dir = mkdtempSync(join(tmpdir(), prefix))
  tempDirs.push(dir)
  return dir
}

afterEach(() => {
  while (tempDirs.length > 0) rmSync(tempDirs.pop(), { recursive: true, force: true })
})

describe('backup e restore (scripts permitidos)', () => {
  it('retencao: 7 diarios + 4 semanais + 12 mensais por uniao', () => {
    const names = []
    // 20 dias seguidos em janeiro/2026 + um por mes ao longo de 2025
    for (let day = 1; day <= 20; day += 1) {
      names.push(`mestral-202601${String(day).padStart(2, '0')}120000.db.gz`)
    }
    for (let month = 1; month <= 12; month += 1) {
      names.push(`mestral-2025${String(month).padStart(2, '0')}15030000.db.gz`)
    }
    const { keep, remove } = selectRetention(names)
    // 12 meses: fev/2025..jan/2026 (jan/2025 sai)
    expect(keep.has('mestral-20251215030000.db.gz')).toBe(true)
    expect(keep.has('mestral-20250215030000.db.gz')).toBe(true)
    expect(remove).toContain('mestral-20250115030000.db.gz')
    // janeiro/2026: ultimos 7 dias + semanas + mes corrente
    expect(keep.has('mestral-20260120120000.db.gz')).toBe(true)
    expect(keep.has('mestral-20260114120000.db.gz')).toBe(true)
    expect(remove).toContain('mestral-20260101120000.db.gz')
    expect(names.length).toBe(32)
    expect(keep.size + remove.length).toBe(names.length)
  })

  it('createBackup gera .db.gz valido com integrity_check ok; restore recria o banco', () => {
    const dataDir = tempDir('mestral-bkp-')
    const dbPath = join(dataDir, 'mestral.db')
    const db = openDb(dbPath)
    const now = new Date().toISOString()
    db.prepare("INSERT INTO users (id, email, name, password_hash, created_at) VALUES ('u1','a@b.c','A','x',?)").run(now)
    db.prepare("INSERT INTO campaigns (id, name, system, status, created_at, updated_at) VALUES ('c1','Mesa','dnd5e-2024','active',?,?)").run(now, now)
    db.close()

    const backupsDir = join(dataDir, 'backups')
    const backup = createBackup({ dbPath, backupsDir, now: new Date('2026-12-29T12:00:00Z') })
    expect(existsSync(backup.file)).toBe(true)
    expect(backup.file.endsWith('mestral-20261229120000.db.gz')).toBe(true)
    expect(backup.bytes).toBeGreaterThan(0)

    const targetDir = join(dataDir, 'restored')
    const restored = restoreBackup({ backupPath: backup.file, targetDir })
    expect(existsSync(restored.restoredTo)).toBe(true)
    const check = new Database(restored.restoredTo, { readonly: true })
    try {
      expect(check.pragma('integrity_check', { simple: true })).toBe('ok')
      expect(check.prepare('SELECT COUNT(*) AS n FROM users').get().n).toBe(1)
      expect(check.prepare('SELECT name FROM campaigns').get().name).toBe('Mesa')
      expect(check.prepare('SELECT name FROM schema_migrations ORDER BY name DESC LIMIT 1').get().name).toBe(
        '017-sessions-user-agent.sql',
      )
    } finally {
      check.close()
    }
    // sem --force recusa sobrescrever
    expect(() => restoreBackup({ backupPath: backup.file, targetDir })).toThrow(/force/)
    expect(() => restoreBackup({ backupPath: backup.file, targetDir, force: true })).not.toThrow()
  })

  it('backup de banco inexistente falha com erro claro', () => {
    const dir = tempDir('mestral-bkp-')
    expect(() => createBackup({ dbPath: join(dir, 'nao-existe.db'), backupsDir: join(dir, 'b') })).toThrow(
      /nao encontrado/,
    )
  })
})
