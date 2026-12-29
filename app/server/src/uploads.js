import { createHash, randomUUID } from 'node:crypto'
import { mkdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { dirname, resolve, sep } from 'node:path'

export const ALLOWED_IMAGE_MIMES = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
}

export class UploadError extends Error {
  constructor(code, message) {
    super(message ?? code)
    this.name = 'UploadError'
    this.code = code
  }
}

export function detectImageMime(buffer) {
  if (!Buffer.isBuffer(buffer)) return null
  if (
    buffer.length >= 4 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'image/png'
  }
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg'
  }
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp'
  }
  return null
}

function toUploadDto(row) {
  return {
    id: row.id,
    campaignId: row.campaignId,
    characterId: row.characterId,
    filename: row.filename,
    mime: row.mime,
    size: row.size,
    sha256: row.sha256,
    storagePath: row.storagePath,
    createdBy: row.createdBy,
    createdAt: row.createdAt,
  }
}

export function getUpload(db, uploadId) {
  const row = db
    .prepare(
      `SELECT id, campaign_id AS campaignId, character_id AS characterId, filename, mime,
              size, sha256, storage_path AS storagePath, created_by AS createdBy,
              created_at AS createdAt
       FROM uploads WHERE id = ?`,
    )
    .get(uploadId)
  return row ? toUploadDto(row) : null
}

export function resolveUploadPath(config, storagePath) {
  if (typeof storagePath !== 'string' || storagePath.trim() === '') {
    throw new Error('invalid_storage_path')
  }
  const root = resolve(config.uploadsDir)
  const target = resolve(root, storagePath)
  if (target === root || !target.startsWith(root + sep)) {
    throw new Error('invalid_storage_path')
  }
  return target
}

export function deleteUploadFile(config, storagePath) {
  try {
    const target = resolveUploadPath(config, storagePath)
    unlinkSync(target)
    return true
  } catch {
    return false
  }
}

export function storeUpload({
  db,
  config,
  campaignId,
  characterId,
  userId,
  buffer,
  filename,
  mimetype,
}) {
  const data = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer ?? [])
  if (data.length > config.maxUploadBytes) {
    throw new UploadError('TOO_LARGE')
  }
  const extension = ALLOWED_IMAGE_MIMES[mimetype]
  if (!extension) {
    throw new UploadError('INVALID_MIME')
  }
  if (detectImageMime(data) !== mimetype) {
    throw new UploadError('INVALID_IMAGE')
  }

  const id = randomUUID()
  const createdAt = new Date().toISOString()
  const sha256 = createHash('sha256').update(data).digest('hex')
  const storagePath = `${characterId}/${id}.${extension}`
  const absolutePath = resolveUploadPath(config, storagePath)
  const safeFilename =
    typeof filename === 'string' && filename.trim() !== '' ? filename.trim().slice(0, 255) : 'imagem'

  mkdirSync(dirname(absolutePath), { recursive: true })
  writeFileSync(absolutePath, data)

  let previous = null
  try {
    const save = db.transaction(() => {
      const character = db
        .prepare('SELECT portrait_upload_id AS portraitUploadId FROM characters WHERE id = ?')
        .get(characterId)
      if (character?.portraitUploadId) {
        previous = getUpload(db, character.portraitUploadId)
      }
      db.prepare(
        `INSERT INTO uploads (id, campaign_id, character_id, filename, mime, size, sha256, storage_path, created_by, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        id,
        campaignId,
        characterId,
        safeFilename,
        mimetype,
        data.length,
        sha256,
        storagePath,
        userId,
        createdAt,
      )
      db.prepare('UPDATE characters SET portrait_upload_id = ?, updated_at = ? WHERE id = ?').run(
        id,
        createdAt,
        characterId,
      )
      if (previous && previous.id !== id) {
        db.prepare('DELETE FROM uploads WHERE id = ?').run(previous.id)
      }
    })
    save.immediate()
  } catch (error) {
    deleteUploadFile(config, storagePath)
    throw error
  }

  if (previous && previous.id !== id) {
    deleteUploadFile(config, previous.storagePath)
  }

  return {
    id,
    campaignId,
    characterId,
    filename: safeFilename,
    mime: mimetype,
    size: data.length,
    sha256,
    createdAt,
  }
}
