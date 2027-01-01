import { randomUUID } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { loadConfig } from '../src/config.js'
import { openDb } from '../src/db.js'
import { buildApp } from '../src/app.js'
import { createSession } from '../src/auth.js'
import { defaultSheet } from '../src/sheet-schema.js'

export async function createTestContext({
  env = {},
  rng,
  googleVerifier,
  mailer,
  clock,
  logger = null,
  pushTransport,
} = {}) {
  const dataDir = mkdtempSync(join(tmpdir(), 'mestral-test-'))
  const config = loadConfig({ DATA_DIR: dataDir, NODE_ENV: 'test', ...env })
  const db = openDb(config.dbPath)
  const app = await buildApp({ db, config, logger, rng, googleVerifier, mailer, clock, pushTransport })
  await app.ready()
  return {
    dataDir,
    config,
    db,
    app,
    async cleanup() {
      try {
        await app.close()
      } catch {
        // app ja fechado
      }
      try {
        db.close()
      } catch {
        // db ja fechado
      }
      rmSync(dataDir, { recursive: true, force: true })
    },
  }
}

export function seedUser(db, { email = `u-${randomUUID()}@example.com`, name = 'Usuario' } = {}) {
  const id = randomUUID()
  const createdAt = new Date().toISOString()
  db.prepare(
    `INSERT INTO users (id, email, name, password_hash, email_verified_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
  ).run(id, email.toLowerCase(), name, 'not-a-real-hash', createdAt, createdAt)
  return { id, email: email.toLowerCase(), name }
}

// Auth v2: os e-mails de registro/forgot são agendados com setImmediate; este
// helper espera o outbox do mailer stub processar o que foi enfileirado.
export async function flushMails() {
  await new Promise((resolve) => setImmediate(resolve))
  await new Promise((resolve) => setImmediate(resolve))
}

export function outbox(app) {
  return app.mailer?.outbox?.() ?? []
}

export function lastMailTo(app, email) {
  const messages = outbox(app).filter((m) => m.to === email)
  return messages[messages.length - 1] ?? null
}

export function extractToken(mail, pattern = /[?&]token=([A-Za-z0-9_-]+)/) {
  const match = pattern.exec(mail?.text ?? '')
  return match ? match[1] : null
}

export function extractInviteToken(mail) {
  return extractToken(mail, /\/convite\/([A-Za-z0-9_-]+)/)
}

export function sessionFor(db, userId) {
  return createSession(db, userId, { ttlDays: 30 })
}

export function seedCampaign(db, { name = 'Mesa', gmId, players = [] } = {}) {
  const id = randomUUID()
  const now = new Date().toISOString()
  db.prepare(
    "INSERT INTO campaigns (id, name, system, status, created_at, updated_at) VALUES (?, ?, 'dnd5e-2024', 'active', ?, ?)",
  ).run(id, name, now, now)
  if (gmId) addMember(db, id, gmId, 'gm')
  for (const player of players) addMember(db, id, typeof player === 'string' ? player : player.id, 'player')
  return id
}

export function addMember(db, campaignId, userId, role = 'player') {
  db.prepare(
    'INSERT INTO memberships (campaign_id, user_id, role, joined_at) VALUES (?, ?, ?, ?)',
  ).run(campaignId, userId, role, new Date().toISOString())
}

export function seedCharacter(db, { campaignId, ownerUserId, name = 'Lira', sheet = null }) {
  const id = randomUUID()
  const now = new Date().toISOString()
  const finalSheet = sheet ?? defaultSheet()
  db.prepare(
    `INSERT INTO characters (id, campaign_id, owner_user_id, name, sheet_json, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(id, campaignId, ownerUserId, name, JSON.stringify(finalSheet), now, now)
  return id
}

export function sheetWithHp(overrides = {}) {
  const sheet = defaultSheet()
  return {
    ...sheet,
    ...overrides,
    hp: { ...sheet.hp, ...(overrides.hp ?? {}) },
  }
}

export function authHeaders(token) {
  return { cookie: `mestral_sid=${token}` }
}

export function makeRng(values) {
  let index = 0
  return (sides) => {
    const value = values[index % values.length]
    index += 1
    return Math.min(sides, Math.max(1, value))
  }
}

export function jsonHeaders(token, extra = {}) {
  return {
    'content-type': 'application/json',
    ...(token ? authHeaders(token) : {}),
    ...extra,
  }
}
