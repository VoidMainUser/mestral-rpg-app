import { randomUUID } from 'node:crypto'
import { nextTimestamp } from './concurrency.js'

const NOTE_SELECT = `
  SELECT n.id, n.campaign_id AS campaignId, n.session_id AS sessionId,
         n.title, n.body, n.visibility, n.tags_json AS tagsJson,
         n.position, n.created_by AS authorId, u.name AS authorName,
         n.created_at AS createdAt, n.updated_at AS updatedAt
  FROM notes n
  JOIN users u ON u.id = n.created_by
`

function parseTags(raw) {
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function toNote(row) {
  return {
    id: row.id,
    campaignId: row.campaignId,
    sessionId: row.sessionId ?? null,
    title: row.title,
    body: row.body,
    visibility: row.visibility,
    tags: parseTags(row.tagsJson),
    position: row.position,
    author: { id: row.authorId, name: row.authorName },
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}

export function listNotes(db, campaignId, { includePrivate = false } = {}) {
  const visibilityFilter = includePrivate ? '' : " AND n.visibility = 'public'"
  const rows = db
    .prepare(
      `${NOTE_SELECT}
       WHERE n.campaign_id = ?${visibilityFilter}
       ORDER BY n.position ASC, n.created_at ASC, n.rowid ASC`,
    )
    .all(campaignId)
  return rows.map(toNote)
}

export function getNote(db, campaignId, noteId, { includePrivate = false } = {}) {
  const visibilityFilter = includePrivate ? '' : " AND n.visibility = 'public'"
  const row = db
    .prepare(`${NOTE_SELECT} WHERE n.campaign_id = ? AND n.id = ?${visibilityFilter}`)
    .get(campaignId, noteId)
  return row ? toNote(row) : null
}

export function createNote(db, campaignId, userId, data, { requestId = null } = {}) {
  const id = randomUUID()
  const now = new Date().toISOString()
  const tags = Array.isArray(data.tags) ? data.tags : []
  db.prepare(
    `INSERT INTO notes (
       id, campaign_id, session_id, title, body, visibility, tags_json, position,
       created_by, created_at, updated_at, request_id
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    id,
    campaignId,
    data.sessionId ?? null,
    data.title,
    data.body ?? '',
    data.visibility ?? 'gm_only',
    JSON.stringify(tags),
    data.position ?? 0,
    userId,
    now,
    now,
    requestId,
  )
  return getNote(db, campaignId, id, { includePrivate: true })
}

export function updateNote(db, campaignId, noteId, patch) {
  const before = getNote(db, campaignId, noteId, { includePrivate: true })
  if (!before) return null
  const fields = []
  const params = []
  const has = (key) => Object.prototype.hasOwnProperty.call(patch, key)

  if (has('title')) {
    fields.push('title = ?')
    params.push(patch.title)
  }
  if (has('body')) {
    fields.push('body = ?')
    params.push(patch.body)
  }
  if (has('visibility')) {
    fields.push('visibility = ?')
    params.push(patch.visibility)
  }
  if (has('sessionId')) {
    fields.push('session_id = ?')
    params.push(patch.sessionId ?? null)
  }
  if (has('tags')) {
    fields.push('tags_json = ?')
    params.push(JSON.stringify(Array.isArray(patch.tags) ? patch.tags : []))
  }
  if (has('position')) {
    fields.push('position = ?')
    params.push(patch.position)
  }

  // MEL-23/BE-08: `updated_at` monotônico — o ETag da nota é derivado dele,
  // e duas edições no mesmo milissegundo precisam gerar versões distintas.
  const now = nextTimestamp(new Date(), before.updatedAt)
  fields.push('updated_at = ?')
  params.push(now, campaignId, noteId)
  db.prepare(`UPDATE notes SET ${fields.join(', ')} WHERE campaign_id = ? AND id = ?`).run(
    ...params,
  )
  return { before, note: getNote(db, campaignId, noteId, { includePrivate: true }) }
}

export function deleteNote(db, campaignId, noteId) {
  const note = getNote(db, campaignId, noteId, { includePrivate: true })
  if (!note) return null
  db.prepare('DELETE FROM notes WHERE campaign_id = ? AND id = ?').run(campaignId, noteId)
  return note
}
