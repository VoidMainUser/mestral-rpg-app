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

function applyMigrationsUntil(db, count) {
  db.exec('CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)')
  const files = readdirSync(MIGRATIONS_DIR).filter((n) => n.endsWith('.sql')).sort().slice(0, count)
  for (const file of files) {
    db.exec(readFileSync(join(MIGRATIONS_DIR, file), 'utf8'))
    db.prepare('INSERT INTO schema_migrations (name, applied_at) VALUES (?, ?)').run(
      file,
      new Date().toISOString(),
    )
  }
  return files
}

afterEach(() => {
  while (tempDirs.length > 0) {
    rmSync(tempDirs.pop(), { recursive: true, force: true })
  }
})

describe('migracoes 001..017', () => {
  it('aplica todas do zero, registra 017 e passa integrity_check/foreign_key_check', () => {
    const db = openDb(tempDbPath())
    try {
      const files = readdirSync(MIGRATIONS_DIR).filter((name) => name.endsWith('.sql')).sort()
      expect(files.length).toBe(17)
      expect(files[files.length - 1]).toBe('017-sessions-user-agent.sql')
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
      // tabelas novas da 014
      const tables = db
        .prepare("SELECT name FROM sqlite_master WHERE type='table'")
        .all()
        .map((row) => row.name)
      expect(tables).toEqual(expect.arrayContaining(['user_identities', 'auth_tokens']))
      const inviteIndexes = db
        .prepare("SELECT name FROM sqlite_master WHERE type='index' AND tbl_name='invites'")
        .all()
        .map((row) => row.name)
      expect(inviteIndexes).toContain('idx_invites_pending_email')
    } finally {
      db.close()
    }
  })

  it('013 sobre banco ja migrado ate 012 com eventos: preserva ids, sqlite_sequence e colunas 011', () => {
    const dbPath = tempDbPath()
    const db12 = new Database(dbPath)
    db12.pragma('journal_mode = WAL')
    applyMigrationsUntil(db12, 12)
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
      expect(applied.n).toBe(17)
      // migrate de novo e no-op
      migrate(db13)
      expect(db13.prepare('SELECT COUNT(*) AS n FROM schema_migrations').get().n).toBe(17)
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
      expect(b.prepare('SELECT COUNT(*) AS n FROM schema_migrations').get().n).toBe(17)
      expect(b.pragma('journal_mode', { simple: true }).toLowerCase()).toBe('wal')
      expect(b.pragma('busy_timeout', { simple: true })).toBe(5000)
    } finally {
      b.close()
    }
  })

  it('014 sobre banco ja migrado ate 013 COM DADOS: preserva ids/sequencia, backfill email_verified_at, convites legados e FKs de exclusao', () => {
    const dbPath = tempDbPath()
    const db13 = new Database(dbPath)
    db13.pragma('journal_mode = WAL')
    db13.pragma('foreign_keys = ON')
    const files = applyMigrationsUntil(db13, 13)
    expect(files[files.length - 1]).toBe('013-death-save-events.sql')
    const now = '2026-12-01T12:00:00.000Z'
    db13
      .prepare(
        "INSERT INTO users (id, email, name, password_hash, created_at) VALUES ('u1','Ana@Exemplo.com','Ana','hash-antigo',?)",
      )
      .run(now)
    db13
      .prepare(
        "INSERT INTO users (id, email, name, password_hash, created_at) VALUES ('u2','bruno@exemplo.com','Bruno','hash-b',?)",
      )
      .run(now)
    db13
      .prepare(
        "INSERT INTO campaigns (id, name, system, status, created_at, updated_at) VALUES ('c1','Mesa','dnd5e-2024','active',?,?)",
      )
      .run(now, now)
    db13
      .prepare(
        "INSERT INTO memberships (campaign_id, user_id, role, joined_at) VALUES ('c1','u1','gm',?), ('c1','u2','player',?)",
      )
      .run(now, now)
    const insertEvent = db13.prepare(
      `INSERT INTO events (id, campaign_id, type, visibility, actor_user_id, payload_json, created_at)
       VALUES (?, 'c1', 'message', 'public', 'u1', '{"body":"oi"}', ?)`,
    )
    insertEvent.run(1, now)
    insertEvent.run(2, now)
    db13
      .prepare(
        `INSERT INTO rolls (id, campaign_id, user_id, expression, result_json, visibility, event_id, created_at)
         VALUES ('r1', 'c1', 'u1', '1d20', '{"total":10}', 'public', 1, ?)`,
      )
      .run(now)
    db13
      .prepare(
        `INSERT INTO messages (id, campaign_id, user_id, body, event_id, created_at)
         VALUES ('m1', 'c1', 'u1', 'oi', 1, ?)`,
      )
      .run(now)
    db13
      .prepare(
        `INSERT INTO notes (id, campaign_id, title, body, visibility, tags_json, position, created_by, created_at, updated_at)
         VALUES ('n1', 'c1', 'Nota', 'texto', 'public', '[]', 0, 'u1', ?, ?)`,
      )
      .run(now, now)
    db13
      .prepare(
        `INSERT INTO campaign_sessions (id, campaign_id, title, date, summary, created_by, created_at, updated_at)
         VALUES ('s1', 'c1', 'Sessao', '2026-12-01', '', 'u1', ?, ?)`,
      )
      .run(now, now)
    db13
      .prepare(
        `INSERT INTO combat_sessions (id, campaign_id, title, status, round, current_turn, created_by, created_at, updated_at)
         VALUES ('cs1', 'c1', 'Combate', 'ended', 1, 0, 'u1', ?, ?)`,
      )
      .run(now, now)
    db13
      .prepare(
        `INSERT INTO invites (id, campaign_id, created_by, role, token_hash, expires_at, created_at)
         VALUES ('i1', 'c1', 'u1', 'player', 'hash-convite-antigo', '2027-01-01T00:00:00.000Z', ?)`,
      )
      .run(now)
    db13.close()

    const db = openDb(dbPath)
    try {
      expect(db.prepare('SELECT COUNT(*) AS n FROM schema_migrations').get().n).toBe(17)
      expect(db.pragma('integrity_check', { simple: true })).toBe('ok')
      expect(db.pragma('foreign_key_check')).toEqual([])

      // users: backfill email_verified_at = created_at (contas antigas ja verificadas)
      const users = db
        .prepare('SELECT id, email, password_hash AS hash, email_verified_at AS verified FROM users ORDER BY id')
        .all()
      expect(users).toEqual([
        { id: 'u1', email: 'Ana@Exemplo.com', hash: 'hash-antigo', verified: now },
        { id: 'u2', email: 'bruno@exemplo.com', hash: 'hash-b', verified: now },
      ])
      // email unico NOCASE
      expect(() =>
        db
          .prepare(
            "INSERT INTO users (id, email, name, password_hash, email_verified_at, created_at) VALUES ('u3','ana@exemplo.com','Outra','h',?,?)",
          )
          .run(now, now),
      ).toThrow()

      // dados preservados
      expect(db.prepare('SELECT COUNT(*) AS n FROM events').get().n).toBe(2)
      expect(db.prepare("SELECT seq FROM sqlite_sequence WHERE name='events'").get().seq).toBe(2)
      expect(db.prepare('SELECT COUNT(*) AS n FROM rolls').get().n).toBe(1)
      expect(db.prepare('SELECT COUNT(*) AS n FROM messages').get().n).toBe(1)
      expect(db.prepare('SELECT COUNT(*) AS n FROM notes').get().n).toBe(1)
      expect(db.prepare('SELECT COUNT(*) AS n FROM campaign_sessions').get().n).toBe(1)
      expect(db.prepare('SELECT COUNT(*) AS n FROM combat_sessions').get().n).toBe(1)
      // convite legado fica com email NULL (= legacy_link_only)
      const invite = db
        .prepare('SELECT email, note, last_sent_at AS lastSentAt FROM invites WHERE id = ?')
        .get('i1')
      expect(invite).toEqual({ email: null, note: null, lastSentAt: null })

      // user_identities: unico por (provider, provider_sub) e por (user, provider)
      const insertIdentity = db.prepare(
        `INSERT INTO user_identities (id, user_id, provider, provider_sub, email, created_at)
         VALUES (?, ?, 'google', ?, 'x@exemplo.com', ?)`,
      )
      insertIdentity.run('id1', 'u1', 'sub-1', now)
      expect(() => insertIdentity.run('id2', 'u2', 'sub-1', now)).toThrow()
      expect(() => insertIdentity.run('id3', 'u1', 'sub-2', now)).toThrow()

      // auth_tokens: hash unico
      const insertToken = db.prepare(
        `INSERT INTO auth_tokens (id, user_id, purpose, token_hash, expires_at, created_at)
         VALUES (?, ?, ?, ?, '2026-12-31T00:00:00.000Z', ?)`,
      )
      insertToken.run('t1', 'u1', 'password_reset', 'hash-tok', now)
      expect(() => insertToken.run('t2', 'u2', 'email_verify', 'hash-tok', now)).toThrow()

      // idx_invites_pending_email: 2 pendentes iguais -> erro; expirado revogado + novo -> ok
      const insertInvite = db.prepare(
        `INSERT INTO invites (id, campaign_id, created_by, role, token_hash, expires_at, created_at, email)
         VALUES (?, 'c1', 'u1', 'player', ?, '2027-01-01T00:00:00.000Z', ?, ?)`,
      )
      insertInvite.run('i2', 'hash-2', now, 'jogador@exemplo.com')
      expect(() => insertInvite.run('i3', 'hash-3', now, 'JOGADOR@exemplo.com')).toThrow()
      db.prepare('UPDATE invites SET revoked_at = ? WHERE id = ?').run(now, 'i2')
      expect(() => insertInvite.run('i3', 'hash-3', now, 'jogador@exemplo.com')).not.toThrow()

      // FKs de exclusao: DELETE FROM users anonimiza autoria (SET NULL) e nao bloqueia
      db.prepare(
        `INSERT INTO sessions (id, user_id, token_hash, created_at, expires_at, last_seen_at)
         VALUES ('sess1', 'u1', 'th', ?, '2099-01-01T00:00:00.000Z', ?)`,
      ).run(now, now)
      db.prepare('DELETE FROM users WHERE id = ?').run('u1')
      expect(db.prepare('SELECT COUNT(*) AS n FROM users WHERE id = ?').get('u1').n).toBe(0)
      expect(db.prepare('SELECT COUNT(*) AS n FROM sessions').get().n).toBe(0)
      expect(db.prepare("SELECT COUNT(*) AS n FROM user_identities WHERE user_id = 'u1'").get().n).toBe(0)
      expect(db.prepare("SELECT COUNT(*) AS n FROM auth_tokens WHERE user_id = 'u1'").get().n).toBe(0)
      const orphanEvents = db
        .prepare("SELECT COUNT(*) AS n FROM events WHERE campaign_id = 'c1' AND actor_user_id IS NULL")
        .get().n
      expect(orphanEvents).toBe(2)
      expect(db.prepare("SELECT COUNT(*) AS n FROM rolls WHERE user_id IS NULL").get().n).toBe(1)
      expect(db.prepare("SELECT COUNT(*) AS n FROM notes WHERE created_by IS NULL").get().n).toBe(1)
      expect(db.prepare("SELECT COUNT(*) AS n FROM campaign_sessions WHERE created_by IS NULL").get().n).toBe(1)
      expect(db.prepare("SELECT COUNT(*) AS n FROM combat_sessions WHERE created_by IS NULL").get().n).toBe(1)
      expect(db.prepare("SELECT COUNT(*) AS n FROM messages WHERE user_id IS NULL").get().n).toBe(0)
      expect(db.pragma('foreign_key_check')).toEqual([])
    } finally {
      db.close()
    }
  })

  it('015 sobre banco ja migrado ate 014 COM ROLAGENS: adiciona rolls.label NULL sem tocar dados; antiga segue valida; migrate e no-op', () => {
    const dbPath = tempDbPath()
    const db14 = new Database(dbPath)
    db14.pragma('journal_mode = WAL')
    db14.pragma('foreign_keys = ON')
    const files = applyMigrationsUntil(db14, 14)
    expect(files[files.length - 1]).toBe('014-auth-v2.sql')
    const now = '2026-12-01T12:00:00.000Z'
    db14
      .prepare("INSERT INTO users (id, email, name, password_hash, created_at) VALUES ('u1','a@b.c','A','h',?)")
      .run(now)
    db14
      .prepare("INSERT INTO campaigns (id, name, system, status, created_at, updated_at) VALUES ('c1','Mesa','dnd5e-2024','active',?,?)")
      .run(now, now)
    const ev = db14
      .prepare(
        `INSERT INTO events (campaign_id, type, visibility, actor_user_id, payload_json, created_at)
         VALUES ('c1', 'roll', 'public', 'u1', '{"rollId":"r1","expression":"1d20"}', ?)`,
      )
      .run(now)
    db14
      .prepare(
        `INSERT INTO rolls (id, campaign_id, user_id, expression, result_json, visibility, event_id, created_at)
         VALUES ('r1', 'c1', 'u1', '1d20', '{"total":10}', 'public', ?, ?)`,
      )
      .run(Number(ev.lastInsertRowid), now)
    // antes da 015 a coluna nao existe
    expect(db14.prepare("SELECT COUNT(*) AS n FROM pragma_table_info('rolls') WHERE name = 'label'").get().n).toBe(0)
    db14.close()

    const db = openDb(dbPath)
    try {
      expect(db.prepare('SELECT COUNT(*) AS n FROM schema_migrations').get().n).toBe(17)
      const col = db.prepare("SELECT name, type, \"notnull\" AS nn FROM pragma_table_info('rolls') WHERE name = 'label'").get()
      expect(col).toEqual({ name: 'label', type: 'TEXT', nn: 0 })
      // dado antigo intacto: label NULL, resto igual
      const row = db.prepare('SELECT id, expression, result_json AS rj, label FROM rolls WHERE id = ?').get('r1')
      expect(row).toEqual({ id: 'r1', expression: '1d20', rj: '{"total":10}', label: null })
      expect(db.prepare('SELECT COUNT(*) AS n FROM events').get().n).toBe(1)
      // coluna aceita texto e NULL (rolagem nova com/sem rotulo)
      db.prepare("UPDATE rolls SET label = 'Furtividade' WHERE id = 'r1'").run()
      expect(db.prepare('SELECT label FROM rolls WHERE id = ?').get('r1').label).toBe('Furtividade')
      // migrate de novo e no-op (nao reaplica o ALTER)
      migrate(db)
      expect(db.prepare('SELECT COUNT(*) AS n FROM schema_migrations').get().n).toBe(17)
      expect(db.pragma('integrity_check', { simple: true })).toBe('ok')
      expect(db.pragma('foreign_key_check')).toEqual([])
    } finally {
      db.close()
    }
  })

  it('016 sobre banco ja migrado ate 015 COM USUARIOS: cria push_subscriptions/notification_prefs, endpoint unico, defaults e cascata', () => {
    const dbPath = tempDbPath()
    const db15 = new Database(dbPath)
    db15.pragma('journal_mode = WAL')
    db15.pragma('foreign_keys = ON')
    const files = applyMigrationsUntil(db15, 15)
    expect(files[files.length - 1]).toBe('015-roll-label.sql')
    const now = '2026-12-31T12:00:00.000Z'
    db15
      .prepare("INSERT INTO users (id, email, name, password_hash, created_at) VALUES ('u1','a@b.c','A','h',?)")
      .run(now)
    db15
      .prepare("INSERT INTO users (id, email, name, password_hash, created_at) VALUES ('u2','b@b.c','B','h',?)")
      .run(now)
    // antes da 016 as tabelas nao existem
    expect(
      db15.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE type='table' AND name='push_subscriptions'").get().n,
    ).toBe(0)
    db15.close()

    const db = openDb(dbPath)
    try {
      expect(db.prepare('SELECT COUNT(*) AS n FROM schema_migrations').get().n).toBe(17)
      expect(db.pragma('integrity_check', { simple: true })).toBe('ok')
      expect(db.pragma('foreign_key_check')).toEqual([])
      const tables = db
        .prepare("SELECT name FROM sqlite_master WHERE type='table'")
        .all()
        .map((row) => row.name)
      expect(tables).toEqual(expect.arrayContaining(['push_subscriptions', 'notification_prefs']))
      const indexes = db
        .prepare("SELECT name FROM sqlite_master WHERE type='index' AND tbl_name='push_subscriptions'")
        .all()
        .map((row) => row.name)
      expect(indexes).toContain('idx_push_subscriptions_user')

      // endpoint UNICO: segundo insert com o mesmo endpoint falha
      const insertSub = db.prepare(
        `INSERT INTO push_subscriptions (id, user_id, endpoint, p256dh, auth, created_at, last_seen_at, revoked_at)
         VALUES (?, ?, ?, 'p', 'a', ?, NULL, NULL)`,
      )
      insertSub.run('s1', 'u1', 'https://fcm.googleapis.com/fcm/send/1', now)
      expect(() => insertSub.run('s2', 'u2', 'https://fcm.googleapis.com/fcm/send/1', now)).toThrow()
      insertSub.run('s3', 'u2', 'https://fcm.googleapis.com/fcm/send/3', now)

      // prefs: DEFAULT 0 nos tres tipos (REV24-01: sem linha/valor = nada ligado) e CHECK de 0/1
      db.prepare('INSERT INTO notification_prefs (user_id, updated_at) VALUES (?, ?)').run('u1', now)
      const prefs = db
        .prepare('SELECT convites, vez, sessao FROM notification_prefs WHERE user_id = ?')
        .get('u1')
      expect(prefs).toEqual({ convites: 0, vez: 0, sessao: 0 })
      expect(() =>
        db.prepare('UPDATE notification_prefs SET vez = 7 WHERE user_id = ?').run('u1'),
      ).toThrow()

      // FK ON DELETE CASCADE: excluir usuario leva assinaturas e prefs
      db.prepare('DELETE FROM users WHERE id = ?').run('u2')
      expect(db.prepare("SELECT COUNT(*) AS n FROM push_subscriptions WHERE user_id = 'u2'").get().n).toBe(0)
      db.prepare('DELETE FROM users WHERE id = ?').run('u1')
      expect(db.prepare('SELECT COUNT(*) AS n FROM push_subscriptions').get().n).toBe(0)
      expect(db.prepare('SELECT COUNT(*) AS n FROM notification_prefs').get().n).toBe(0)
      expect(db.pragma('foreign_key_check')).toEqual([])

      // migrate de novo e no-op
      migrate(db)
      expect(db.prepare('SELECT COUNT(*) AS n FROM schema_migrations').get().n).toBe(17)
    } finally {
      db.close()
    }
  })

  it('017 sobre banco ja migrado ate 016 COM SESSOES: adiciona user_agent NULL sem tocar dados, sem coluna de IP; migrate e no-op', () => {
    const dbPath = tempDbPath()
    const db16 = new Database(dbPath)
    db16.pragma('journal_mode = WAL')
    db16.pragma('foreign_keys = ON')
    const files = applyMigrationsUntil(db16, 16)
    expect(files[files.length - 1]).toBe('016-push.sql')
    const now = '2026-12-31T12:00:00.000Z'
    db16
      .prepare("INSERT INTO users (id, email, name, password_hash, created_at) VALUES ('u1','a@b.c','A','h',?)")
      .run(now)
    db16
      .prepare(
        `INSERT INTO sessions (id, user_id, token_hash, created_at, expires_at, last_seen_at)
         VALUES ('sess1', 'u1', 'th-1', ?, '2099-01-01T00:00:00.000Z', ?)`,
      )
      .run(now, now)
    // antes da 017 a coluna nao existe e nao ha coluna de IP (DS-02)
    expect(
      db16.prepare("SELECT COUNT(*) AS n FROM pragma_table_info('sessions') WHERE name = 'user_agent'").get().n,
    ).toBe(0)
    db16.close()

    const db = openDb(dbPath)
    try {
      expect(db.prepare('SELECT COUNT(*) AS n FROM schema_migrations').get().n).toBe(17)
      expect(db.pragma('integrity_check', { simple: true })).toBe('ok')
      expect(db.pragma('foreign_key_check')).toEqual([])
      const col = db
        .prepare("SELECT name, type, \"notnull\" AS nn FROM pragma_table_info('sessions') WHERE name = 'user_agent'")
        .get()
      expect(col).toEqual({ name: 'user_agent', type: 'TEXT', nn: 0 })
      // nenhuma coluna de IP/localizacao foi criada em sessions (SES-34/DS-02)
      const cols = db.prepare("SELECT name FROM pragma_table_info('sessions')").all().map((row) => row.name)
      expect(cols).toEqual(['id', 'user_id', 'token_hash', 'created_at', 'expires_at', 'last_seen_at', 'revoked_at', 'user_agent'])
      expect(cols.some((name) => /ip|address|location|city/i.test(name))).toBe(false)
      // dado antigo intacto: user_agent NULL, resto igual
      const row = db
        .prepare('SELECT id, user_id AS u, token_hash AS th, last_seen_at AS ls, user_agent AS ua FROM sessions WHERE id = ?')
        .get('sess1')
      expect(row).toEqual({ id: 'sess1', u: 'u1', th: 'th-1', ls: now, ua: null })
      // sessao nova aceita UA e NULL
      db.prepare(
        `INSERT INTO sessions (id, user_id, token_hash, created_at, expires_at, last_seen_at, user_agent)
         VALUES ('sess2', 'u1', 'th-2', ?, '2099-01-01T00:00:00.000Z', ?, 'Mozilla/5.0 (Android 14) Chrome/120.0 Mobile Safari/537.36')`,
      ).run(now, now)
      expect(db.prepare('SELECT user_agent AS ua FROM sessions WHERE id = ?').get('sess2').ua).toContain('Chrome/120')
      // migrate de novo e no-op (nao reaplica o ALTER)
      migrate(db)
      expect(db.prepare('SELECT COUNT(*) AS n FROM schema_migrations').get().n).toBe(17)
    } finally {
      db.close()
    }
  })
})

