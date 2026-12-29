// Exportação de campanha (`mestral-campaign` v2): leitura pura das tabelas
// atuais, com ordenação estável e sem ids internos/segredos. Cada agregado
// tem sua própria consulta, o que mantém o formato explícito e fácil de
// estender quando uma tabela nova entra (ARQ-13).

import {
  CAMPAIGN_EXPORT_FORMAT,
  CAMPAIGN_EXPORT_VERSION,
  CAMPAIGN_TRANSFER_LIMITS,
  CAMPAIGN_TRANSFER_MAX_BYTES,
  TransferError,
  parseObject,
  parseStringArray,
  toDate,
} from './format.js'

const PORTRAIT_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp'])
const SHA256_RE = /^[0-9a-f]{64}$/

function toPortraitReference(row) {
  if (typeof row.portraitSha256 !== 'string' || !SHA256_RE.test(row.portraitSha256)) {
    return null
  }
  if (!PORTRAIT_MIMES.has(row.portraitMime)) return null
  if (!Number.isInteger(row.portraitSize) || row.portraitSize < 1) return null
  return {
    mime: row.portraitMime,
    size: row.portraitSize,
    sha256: row.portraitSha256,
  }
}

export function exportFileName(campaignName, now = new Date()) {
  const raw = typeof campaignName === 'string' ? campaignName : ''
  const slug = raw
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/g, '')
  const safeSlug = slug === '' ? 'campanha' : slug
  const stamp = toDate(now).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
  return `mestral-campanha-${safeSlug}-${stamp}.json`
}

// Recusa no export o que o import recusaria (tamanho e tetos por coleção):
// o artefato do sistema nunca sai inválido para o próprio import.
export function assertCampaignExportWithinLimits(exported) {
  const limits = CAMPAIGN_TRANSFER_LIMITS
  const tooLarge = () => {
    throw new TransferError('EXPORT_TOO_LARGE')
  }
  if (exported.members.length > limits.members) tooLarge()
  if (exported.characters.length > limits.characters) tooLarge()
  if (exported.notes.length > limits.notes) tooLarge()
  if (exported.sessions.length > limits.sessions) tooLarge()
  if (exported.combats.length > limits.combats) tooLarge()
  for (const combat of exported.combats) {
    if (combat.combatants.length > limits.combatantsPerCombat) tooLarge()
    for (const combatant of combat.combatants) {
      if (combatant.conditions.length > limits.conditionsPerCombatant) tooLarge()
    }
  }
  if (exported.statblocks.length > limits.statblocks) tooLarge()
  if (exported.events.length > limits.events) tooLarge()
  if (Buffer.byteLength(JSON.stringify(exported), 'utf8') > CAMPAIGN_TRANSFER_MAX_BYTES) {
    tooLarge()
  }
  return exported
}

export function buildCampaignExport(db, campaignId, { now = new Date() } = {}) {
  const campaignRow = db
    .prepare(
      `SELECT name, system, status, created_at AS createdAt, updated_at AS updatedAt
       FROM campaigns WHERE id = ?`,
    )
    .get(campaignId)
  if (!campaignRow) throw new TransferError('CAMPAIGN_NOT_FOUND')

  const exportedAt = toDate(now).toISOString()

  const members = db
    .prepare(
      `SELECT u.email AS email, u.name AS name, m.role AS role
       FROM memberships m
       JOIN users u ON u.id = m.user_id
       WHERE m.campaign_id = ?
       ORDER BY m.joined_at ASC, m.rowid ASC`,
    )
    .all(campaignId)
    .map((row) => ({
      email: row.email,
      name: row.name,
      role: row.role,
    }))

  // v2: o retrato viaja como referência opaca (mime, tamanho e sha256) para o
  // import reencontrar o upload; nome do arquivo, id, storage_path e bytes
  // continuam fora do JSON (o binário é coberto pelo backup de uploads).
  const characters = db
    .prepare(
      `SELECT c.id, u.email AS ownerEmail, c.name AS name, c.sheet_json AS sheetJson,
              up.mime AS portraitMime, up.size AS portraitSize, up.sha256 AS portraitSha256,
              c.created_at AS createdAt, c.updated_at AS updatedAt
       FROM characters c
       JOIN users u ON u.id = c.owner_user_id
       LEFT JOIN uploads up ON up.id = c.portrait_upload_id
       WHERE c.campaign_id = ?
       ORDER BY c.created_at ASC, c.rowid ASC`,
    )
    .all(campaignId)
    .map((row) => ({
      ownerEmail: row.ownerEmail,
      name: row.name,
      sheet: parseObject(row.sheetJson),
      portrait: toPortraitReference(row),
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    }))
  // AR-10: mapa id->nome dos personagens da campanha para o export do vínculo.
  const characterNameById = new Map(
    db
      .prepare('SELECT id, name FROM characters WHERE campaign_id = ?')
      .all(campaignId)
      .map((row) => [row.id, row.name]),
  )

  const sessionRows = db
    .prepare(
      `SELECT id, title, date, summary, created_at AS createdAt, updated_at AS updatedAt
       FROM campaign_sessions
       WHERE campaign_id = ?
       ORDER BY date ASC, created_at ASC, rowid ASC`,
    )
    .all(campaignId)
  const sessionIndexById = new Map(sessionRows.map((row, index) => [row.id, index]))
  const sessions = sessionRows.map((row) => ({
    title: row.title,
    date: row.date,
    summary: row.summary,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }))

  const notes = db
    .prepare(
      `SELECT session_id AS sessionId, title, body, visibility, tags_json AS tagsJson,
              position, created_at AS createdAt, updated_at AS updatedAt
       FROM notes
       WHERE campaign_id = ?
       ORDER BY created_at ASC, rowid ASC`,
    )
    .all(campaignId)
    .map((row) => ({
      sessionIndex:
        row.sessionId !== null && sessionIndexById.has(row.sessionId)
          ? sessionIndexById.get(row.sessionId)
          : null,
      title: row.title,
      body: row.body,
      visibility: row.visibility,
      tags: parseStringArray(row.tagsJson).filter((tag) => typeof tag === 'string'),
      position: row.position,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    }))

  const combatantsStmt = db.prepare(
    `SELECT id, name, initiative, position, character_id AS characterId
     FROM combatants
     WHERE combat_session_id = ?
     ORDER BY position ASC, id ASC`,
  )
  const conditionsStmt = db.prepare(
    `SELECT condition_id AS conditionId, label, summary, level, duration,
            created_at AS createdAt, updated_at AS updatedAt
     FROM combat_conditions
     WHERE combatant_id = ?
     ORDER BY created_at ASC, condition_id ASC`,
  )
  const combats = db
    .prepare(
      `SELECT id, title, status, round, current_turn AS currentTurn,
              created_at AS createdAt, updated_at AS updatedAt, ended_at AS endedAt
       FROM combat_sessions
       WHERE campaign_id = ?
       ORDER BY created_at ASC, rowid ASC`,
    )
    .all(campaignId)
    .map((row) => ({
      title: row.title,
      status: row.status,
      round: row.round,
      currentTurn: row.currentTurn,
      combatants: combatantsStmt.all(row.id).map((combatant) => ({
        name: combatant.name,
        initiative: combatant.initiative,
        position: combatant.position,
        // AR-10: vínculo exportado por nome do personagem (resolve na
        // importação contra os personagens importados; sem ficha com esse
        // nome na campanha nova, o combatente volta manual).
        characterName: characterNameById.get(combatant.characterId) ?? null,
        // v2/BE-02: condições do tracker (snapshot label/summary + nível/duração).
        conditions: conditionsStmt.all(combatant.id),
      })),
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      endedAt: row.endedAt ?? null,
    }))

  const statblocks = db
    .prepare(
      `SELECT s.name AS name, s.data_json AS dataJson, sh.fields_json AS fieldsJson,
              s.created_at AS createdAt, s.updated_at AS updatedAt
       FROM statblock_shares sh
       JOIN statblocks s ON s.id = sh.statblock_id
       WHERE sh.campaign_id = ?
       ORDER BY sh.shared_at ASC, sh.statblock_id ASC`,
    )
    .all(campaignId)
    .map((row) => ({
      name: row.name,
      data: parseObject(row.dataJson),
      fields: parseStringArray(row.fieldsJson),
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    }))

  // AR-8/B2 (gate UX #7): sussurro nunca entra no export — nem o corpo, nem
  // o par autor/destinatário. O arquivo é do GM da mesa; o segredo é da
  // conversa, não do backup. (O import continua aceitando whisper legado.)
  const events = db
    .prepare(
      `SELECT e.type AS type, e.visibility AS visibility, u.email AS actorEmail,
              e.payload_json AS payloadJson, e.created_at AS createdAt
       FROM events e
       LEFT JOIN users u ON u.id = e.actor_user_id
       WHERE e.campaign_id = ? AND e.type != 'whisper' AND e.visibility != 'whisper'
       ORDER BY e.id ASC`,
    )
    .all(campaignId)
    .map((row) => ({
      type: row.type,
      visibility: row.visibility,
      actorEmail: row.actorEmail ?? null,
      payload: parseObject(row.payloadJson),
      createdAt: row.createdAt,
    }))

  return assertCampaignExportWithinLimits({
    format: CAMPAIGN_EXPORT_FORMAT,
    schemaVersion: CAMPAIGN_EXPORT_VERSION,
    exportedAt,
    campaign: {
      name: campaignRow.name,
      system: campaignRow.system,
      status: campaignRow.status,
      createdAt: campaignRow.createdAt,
      updatedAt: campaignRow.updatedAt,
    },
    members,
    characters,
    notes,
    sessions,
    combats,
    statblocks,
    events,
  })
}
