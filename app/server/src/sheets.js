import { canManageOwnedResource } from './access.js'
import { nextTimestamp } from './concurrency.js'
import { normalizeSheet } from './sheet-schema.js'

const CHARACTER_SELECT = `
  SELECT c.id, c.campaign_id AS campaignId, c.owner_user_id AS ownerUserId,
         u.name AS ownerName, c.name, c.portrait_upload_id AS portraitUploadId,
         c.created_at AS createdAt, c.updated_at AS updatedAt,
         c.sheet_json AS sheetJson
  FROM characters c
  JOIN users u ON u.id = c.owner_user_id
`

function toCharacterDto(row) {
  return {
    id: row.id,
    campaignId: row.campaignId,
    ownerUserId: row.ownerUserId,
    ownerName: row.ownerName,
    name: row.name,
    portraitUploadId: row.portraitUploadId,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}

export function getCharacterRecord(db, characterId) {
  const row = db.prepare(`${CHARACTER_SELECT} WHERE c.id = ?`).get(characterId)
  if (!row) return null
  return { character: toCharacterDto(row), sheetJson: row.sheetJson }
}

export function getCharacterSheet(db, characterId) {
  const record = getCharacterRecord(db, characterId)
  if (!record) return null
  return { character: record.character, sheet: normalizeSheet(record.sheetJson) }
}

export function saveCharacterSheet(db, characterId, sheet) {
  const normalized = normalizeSheet(sheet)
  // MEL-23/BE-08: versão monotônica — duas escritas no mesmo milissegundo
  // não produzem o mesmo ETag (`nextTimestamp`).
  const previous = db
    .prepare('SELECT updated_at AS updatedAt FROM characters WHERE id = ?')
    .get(characterId)
  const updatedAt = nextTimestamp(new Date(), previous?.updatedAt ?? null)
  db.prepare('UPDATE characters SET sheet_json = ?, updated_at = ? WHERE id = ?').run(
    JSON.stringify(normalized),
    updatedAt,
    characterId,
  )
  return getCharacterSheet(db, characterId)
}

export function canEditCharacter(db, character, userId) {
  return canManageOwnedResource(db, character.campaignId, character.ownerUserId, userId)
}
