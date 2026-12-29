import { randomUUID } from 'node:crypto'
import { normalizeStatblock, projectStatblock } from './statblock-schema.js'

const STATBLOCK_COLUMNS = `
  id, owner_user_id AS ownerUserId, name, data_json AS dataJson,
  created_at AS createdAt, updated_at AS updatedAt
`

function parseFields(raw) {
  if (typeof raw !== 'string') return []
  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item) => typeof item === 'string')
  } catch {
    return []
  }
}

function toRecord(row) {
  const statblock = normalizeStatblock(row.dataJson)
  if (typeof row.name === 'string' && row.name.length >= 1 && row.name.length <= 80) {
    statblock.name = row.name
  }
  return {
    id: row.id,
    ownerUserId: row.ownerUserId,
    name: row.name,
    statblock,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}

export function toLibraryDto(record) {
  return {
    id: record.id,
    name: record.name,
    statblock: record.statblock,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  }
}

export function isGmUser(db, userId) {
  const row = db
    .prepare("SELECT 1 AS found FROM memberships WHERE user_id = ? AND role = 'gm' LIMIT 1")
    .get(userId)
  return Boolean(row)
}

export function getStatblock(db, statblockId) {
  const row = db
    .prepare(`SELECT ${STATBLOCK_COLUMNS} FROM statblocks WHERE id = ?`)
    .get(statblockId)
  return row ? toRecord(row) : null
}

export function listStatblocksByOwner(db, userId) {
  const rows = db
    .prepare(
      `SELECT ${STATBLOCK_COLUMNS}
       FROM statblocks
       WHERE owner_user_id = ?
       ORDER BY updated_at DESC, id ASC`,
    )
    .all(userId)
  return rows.map((row) => toLibraryDto(toRecord(row)))
}

export function createStatblock(db, ownerUserId, statblock, { requestId = null } = {}) {
  const id = randomUUID()
  const now = new Date().toISOString()
  db.prepare(
    `INSERT INTO statblocks (id, owner_user_id, name, data_json, created_at, updated_at, request_id)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(id, ownerUserId, statblock.name, JSON.stringify(statblock), now, now, requestId)
  return getStatblock(db, id)
}

export function updateStatblock(db, statblockId, statblock) {
  const now = new Date().toISOString()
  const result = db
    .prepare('UPDATE statblocks SET name = ?, data_json = ?, updated_at = ? WHERE id = ?')
    .run(statblock.name, JSON.stringify(statblock), now, statblockId)
  if (result.changes === 0) return null
  return getStatblock(db, statblockId)
}

export function deleteStatblock(db, statblockId) {
  const result = db.prepare('DELETE FROM statblocks WHERE id = ?').run(statblockId)
  return result.changes > 0
}

export function duplicateStatblock(db, statblockId, ownerUserId, { requestId = null } = {}) {
  const original = getStatblock(db, statblockId)
  if (!original) return null
  const copy = normalizeStatblock(original.statblock)
  copy.name = `Cópia de ${original.name}`.slice(0, 80)
  return createStatblock(db, ownerUserId, copy, { requestId })
}

export function getShare(db, statblockId, campaignId) {
  const row = db
    .prepare(
      `SELECT statblock_id AS statblockId, campaign_id AS campaignId,
              fields_json AS fieldsJson, updated_at AS updatedAt
       FROM statblock_shares
       WHERE statblock_id = ? AND campaign_id = ?`,
    )
    .get(statblockId, campaignId)
  if (!row) return null
  return {
    statblockId: row.statblockId,
    campaignId: row.campaignId,
    fields: parseFields(row.fieldsJson),
    updatedAt: row.updatedAt,
  }
}

export function upsertShare(db, { statblockId, campaignId, fields, userId }) {
  const now = new Date().toISOString()
  db.prepare(
    `INSERT INTO statblock_shares
       (statblock_id, campaign_id, fields_json, shared_by, shared_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(statblock_id, campaign_id) DO UPDATE SET
       fields_json = excluded.fields_json,
       updated_at = excluded.updated_at`,
  ).run(statblockId, campaignId, JSON.stringify(fields), userId, now, now)
  return getShare(db, statblockId, campaignId)
}

export function deleteShare(db, statblockId, campaignId) {
  const result = db
    .prepare('DELETE FROM statblock_shares WHERE statblock_id = ? AND campaign_id = ?')
    .run(statblockId, campaignId)
  return result.changes > 0
}

export function listCampaignStatblocks(db, campaignId) {
  const rows = db
    .prepare(
      `SELECT s.id AS id, s.name AS name, s.data_json AS dataJson,
              s.updated_at AS updatedAt, sh.fields_json AS fieldsJson
       FROM statblock_shares sh
       JOIN statblocks s ON s.id = sh.statblock_id
       WHERE sh.campaign_id = ?
       ORDER BY s.name COLLATE NOCASE ASC, s.id ASC`,
    )
    .all(campaignId)
  return rows.map((row) => {
    const fields = parseFields(row.fieldsJson)
    const full = normalizeStatblock(row.dataJson)
    if (typeof row.name === 'string' && row.name.length >= 1 && row.name.length <= 80) {
      full.name = row.name
    }
    return {
      id: row.id,
      fields,
      statblock: projectStatblock(full, fields),
      updatedAt: row.updatedAt,
    }
  })
}
