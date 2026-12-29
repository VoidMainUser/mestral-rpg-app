import { randomUUID } from 'node:crypto'

const SESSION_SELECT = `
  SELECT id, campaign_id AS campaignId, title, date, summary,
         created_at AS createdAt, updated_at AS updatedAt
  FROM campaign_sessions
`

function toSession(row) {
  return {
    id: row.id,
    campaignId: row.campaignId,
    title: row.title,
    date: row.date,
    summary: row.summary,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}

export function listCampaignSessions(db, campaignId) {
  const rows = db
    .prepare(
      `${SESSION_SELECT}
       WHERE campaign_id = ?
       ORDER BY date DESC, created_at ASC, rowid ASC`,
    )
    .all(campaignId)
  return rows.map(toSession)
}

export function getCampaignSession(db, campaignId, sessionId) {
  const row = db
    .prepare(`${SESSION_SELECT} WHERE campaign_id = ? AND id = ?`)
    .get(campaignId, sessionId)
  return row ? toSession(row) : null
}

export function createCampaignSession(db, campaignId, userId, { title, date, summary = '' }, { requestId = null } = {}) {
  const id = randomUUID()
  const now = new Date().toISOString()
  db.prepare(
    `INSERT INTO campaign_sessions (
       id, campaign_id, title, date, summary, created_by, created_at, updated_at, request_id
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(id, campaignId, title, date, summary ?? '', userId, now, now, requestId)
  return getCampaignSession(db, campaignId, id)
}

export function updateCampaignSession(db, campaignId, sessionId, patch) {
  const before = getCampaignSession(db, campaignId, sessionId)
  if (!before) return null
  const fields = []
  const params = []
  const has = (key) => Object.prototype.hasOwnProperty.call(patch, key)

  if (has('title')) {
    fields.push('title = ?')
    params.push(patch.title)
  }
  if (has('date')) {
    fields.push('date = ?')
    params.push(patch.date)
  }
  if (has('summary')) {
    fields.push('summary = ?')
    params.push(patch.summary ?? '')
  }

  const now = new Date().toISOString()
  fields.push('updated_at = ?')
  params.push(now, campaignId, sessionId)
  db.prepare(
    `UPDATE campaign_sessions SET ${fields.join(', ')} WHERE campaign_id = ? AND id = ?`,
  ).run(...params)
  return getCampaignSession(db, campaignId, sessionId)
}

export function deleteCampaignSession(db, campaignId, sessionId) {
  const session = getCampaignSession(db, campaignId, sessionId)
  if (!session) return null
  db.prepare('DELETE FROM campaign_sessions WHERE campaign_id = ? AND id = ?').run(
    campaignId,
    sessionId,
  )
  return session
}
