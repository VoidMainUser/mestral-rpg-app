import { createReadStream, existsSync } from 'node:fs'
import { requireAuth } from '../auth.js'
import { authorizeCampaignMember, requireMember } from '../access.js'
import { UploadError, deleteUploadFile, getUpload, resolveUploadPath, storeUpload } from '../uploads.js'
import { nextTimestamp } from '../concurrency.js'

function isTooLargeMultipartError(error) {
  if (!error || typeof error !== 'object') return false
  if (
    error.code === 'FST_REQ_FILE_TOO_LARGE' ||
    error.code === 'FST_FILES_LIMIT' ||
    error.code === 'FST_PARTS_LIMIT'
  ) {
    return true
  }
  return error.statusCode === 413
}

export default async function uploadRoutes(app, { ctx }) {
  const { db, config } = ctx

  app.post(
    '/api/campaigns/:campaignId/characters/:characterId/portrait',
    { preHandler: [requireAuth(db), requireMember(db)] },
    async (request, reply) => {
      const { campaignId, characterId } = request.params
      const membership = request.membership

      const character = db
        .prepare(
          'SELECT id, campaign_id AS campaignId, owner_user_id AS ownerUserId FROM characters WHERE id = ?',
        )
        .get(characterId)
      if (!character || character.campaignId !== campaignId) {
        return reply.code(404).send({ error: 'not_found' })
      }
      if (membership.role !== 'gm' && character.ownerUserId !== request.user.id) {
        return reply.code(403).send({ error: 'forbidden' })
      }

      let part
      let buffer
      try {
        part = await request.file()
        if (!part) return reply.code(400).send({ error: 'invalid_input' })
        buffer = await part.toBuffer()
      } catch (error) {
        if (isTooLargeMultipartError(error)) {
          return reply.code(413).send({ error: 'payload_too_large' })
        }
        return reply.code(400).send({ error: 'invalid_input' })
      }
      if (part.fieldname !== 'image') {
        return reply.code(400).send({ error: 'invalid_input' })
      }

      try {
        const upload = storeUpload({
          db,
          config,
          campaignId,
          characterId,
          userId: request.user.id,
          buffer,
          filename: part.filename,
          mimetype: part.mimetype,
        })
        return reply.code(201).send({
          portraitUploadId: upload.id,
          url: `/api/uploads/${upload.id}`,
        })
      } catch (error) {
        if (error instanceof UploadError) {
          if (error.code === 'TOO_LARGE') {
            return reply.code(413).send({ error: 'payload_too_large' })
          }
          return reply.code(400).send({ error: 'invalid_input' })
        }
        throw error
      }
    },
  )

  app.get(
    '/api/uploads/:uploadId',
    { preHandler: requireAuth(db) },
    async (request, reply) => {
      const upload = getUpload(db, request.params.uploadId)
      if (!upload) return reply.code(404).send({ error: 'not_found' })
      if (!authorizeCampaignMember(db, upload.campaignId, request.user.id).allowed) {
        return reply.code(404).send({ error: 'not_found' })
      }
      let absolutePath
      try {
        absolutePath = resolveUploadPath(config, upload.storagePath)
      } catch {
        return reply.code(404).send({ error: 'not_found' })
      }
      if (!existsSync(absolutePath)) {
        return reply.code(404).send({ error: 'not_found' })
      }
      reply.header('Content-Type', upload.mime)
      reply.header('Cache-Control', 'private, max-age=300')
      reply.header('X-Content-Type-Options', 'nosniff')
      return reply.send(createReadStream(absolutePath))
    },
  )

  // Fase B (contrato §3.6) — remover retrato (A11/R-03). Dono da ficha ou GM;
  // zera portrait_upload_id + updated_at, apaga a linha de uploads na
  // transacao e o arquivo do disco depois do commit. Sem retrato -> 204.
  app.delete(
    '/api/campaigns/:campaignId/characters/:characterId/portrait',
    { preHandler: [requireAuth(db), requireMember(db)] },
    async (request, reply) => {
      const { campaignId, characterId } = request.params
      const membership = request.membership
      const character = db
        .prepare(
          `SELECT id, campaign_id AS campaignId, owner_user_id AS ownerUserId,
                  portrait_upload_id AS portraitUploadId, updated_at AS updatedAt
           FROM characters WHERE id = ?`,
        )
        .get(characterId)
      if (!character || character.campaignId !== campaignId) {
        return reply.code(404).send({ error: 'not_found' })
      }
      if (membership.role !== 'gm' && character.ownerUserId !== request.user.id) {
        return reply.code(403).send({ error: 'forbidden' })
      }
      if (!character.portraitUploadId) return reply.code(204).send()
      const upload = getUpload(db, character.portraitUploadId)
      const ts = nextTimestamp(new Date(), character.updatedAt)
      db.transaction(() => {
        db.prepare('UPDATE characters SET portrait_upload_id = NULL, updated_at = ? WHERE id = ?').run(
          ts,
          characterId,
        )
        db.prepare('DELETE FROM uploads WHERE id = ?').run(character.portraitUploadId)
      }).immediate()
      if (upload) deleteUploadFile(config, upload.storagePath)
      return reply.code(204).send()
    },
  )
}
