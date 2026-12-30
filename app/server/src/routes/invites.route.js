import { randomBytes, randomUUID } from 'node:crypto'
import { z } from 'zod'
import {
  createSession,
  createUser,
  isOriginAllowed,
  requireAuth,
  setSessionCookie,
  sha256Hex,
} from '../auth.js'
import { requireGm } from '../access.js'
import { requestIdSchema, resolveRequestId } from '../request-id.js'
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '../passwords.js'

const HOUR_MS = 3600000

const createInviteSchema = z.strictObject({
  expiresInHours: z.number().int().min(1).max(168).optional(),
  // MEL-19/FE-11: retry idempotente da geração do convite.
  requestId: requestIdSchema.optional(),
})

const acceptSchema = z.strictObject({
  email: z.email(),
  name: z.string().trim().min(2).max(80),
  password: z.string().min(PASSWORD_MIN_LENGTH).max(PASSWORD_MAX_LENGTH),
})

function parseBody(schema, body) {
  const result = schema.safeParse(body ?? {})
  return result.success ? result.data : null
}

function findValidInvite(db, token, nowIso) {
  const row = db
    .prepare(
      `SELECT i.id, i.campaign_id AS campaignId, i.role, i.expires_at AS expiresAt,
              c.name AS campaignName
       FROM invites i
       JOIN campaigns c ON c.id = i.campaign_id
       WHERE i.token_hash = ?
         AND i.revoked_at IS NULL
         AND i.used_at IS NULL
         AND i.expires_at > ?`,
    )
    .get(sha256Hex(String(token)), nowIso)
  return row ?? null
}

export default async function inviteRoutes(app, { ctx }) {
  const { db, config } = ctx

  app.post(
    '/api/campaigns/:campaignId/invites',
    { preHandler: [requireAuth(db), requireGm(db)] },
    async (request, reply) => {
      const data = parseBody(createInviteSchema, request.body)
      if (!data) return reply.code(400).send({ error: 'invalid_input' })
      // MEL-19/FE-11: retry idempotente — mesmo geste, mesmo convite.
      // O token em claro só é emitido na criação (hash no banco); no
      // retry devolvemos o convite existente com `token: null` — o gesto
      // original já entregou o link a quem chamou.
      const requestId = resolveRequestId(request)
      if (requestId) {
        const existing = db
          .prepare(
            `SELECT id, role, expires_at AS expiresAt, created_at AS createdAt
             FROM invites
             WHERE campaign_id = ? AND created_by = ? AND request_id = ?
             ORDER BY created_at ASC, rowid ASC LIMIT 1`,
          )
          .get(request.params.campaignId, request.user.id, requestId)
        if (existing) {
          return reply.code(200).send({
            invite: {
              id: existing.id,
              token: null,
              role: existing.role,
              expiresAt: existing.expiresAt,
              createdAt: existing.createdAt,
            },
          })
        }
      }
      const expiresInHours = data.expiresInHours ?? 72
      const now = new Date()
      const createdAt = now.toISOString()
      const expiresAt = new Date(now.getTime() + expiresInHours * HOUR_MS).toISOString()
      const id = randomUUID()
      const token = randomBytes(32).toString('base64url')
      db.prepare(
        `INSERT INTO invites (id, campaign_id, created_by, role, token_hash, expires_at, created_at, request_id)
         VALUES (?, ?, ?, 'player', ?, ?, ?, ?)`,
      ).run(id, request.params.campaignId, request.user.id, sha256Hex(token), expiresAt, createdAt, requestId)
      return reply.code(201).send({
        invite: { id, token, role: 'player', expiresAt, createdAt },
      })
    },
  )

  app.get(
    '/api/campaigns/:campaignId/invites',
    { preHandler: [requireAuth(db), requireGm(db)] },
    async (request) => {
      const invites = db
        .prepare(
          `SELECT id, role, expires_at AS expiresAt, used_at AS usedAt,
                  revoked_at AS revokedAt, created_at AS createdAt
           FROM invites
           WHERE campaign_id = ?
           ORDER BY created_at DESC, rowid DESC`,
        )
        .all(request.params.campaignId)
      return { invites }
    },
  )

  app.delete(
    '/api/campaigns/:campaignId/invites/:inviteId',
    { preHandler: [requireAuth(db), requireGm(db)] },
    async (request, reply) => {
      const { campaignId, inviteId } = request.params
      const invite = db
        .prepare('SELECT id, revoked_at AS revokedAt FROM invites WHERE id = ? AND campaign_id = ?')
        .get(inviteId, campaignId)
      if (!invite) return reply.code(404).send({ error: 'not_found' })
      if (!invite.revokedAt) {
        db.prepare('UPDATE invites SET revoked_at = ? WHERE id = ?').run(
          new Date().toISOString(),
          inviteId,
        )
      }
      return reply.code(204).send()
    },
  )

  app.get('/api/invites/:token', async (request, reply) => {
    const invite = findValidInvite(db, request.params.token, new Date().toISOString())
    if (!invite) return reply.code(404).send({ error: 'invite_invalid' })
    return {
      campaignName: invite.campaignName,
      role: invite.role,
      expiresAt: invite.expiresAt,
    }
  })

  app.post('/api/invites/:token/accept', async (request, reply) => {
    if (!isOriginAllowed(request)) return reply.code(403).send({ error: 'forbidden' })
    const invite = findValidInvite(db, request.params.token, new Date().toISOString())
    if (!invite) return reply.code(404).send({ error: 'invite_invalid' })
    const data = parseBody(acceptSchema, request.body)
    if (!data) return reply.code(400).send({ error: 'invalid_input' })

    let user
    try {
      user = await createUser(db, data)
    } catch (error) {
      if (error.code === 'EMAIL_TAKEN') return reply.code(409).send({ error: 'email_taken' })
      throw error
    }

    const joinedAt = new Date().toISOString()
    try {
      db.transaction(() => {
        const stillValid = db
          .prepare(
            `SELECT id FROM invites
             WHERE id = ? AND revoked_at IS NULL AND used_at IS NULL AND expires_at > ?`,
          )
          .get(invite.id, joinedAt)
        if (!stillValid) {
          throw Object.assign(new Error('invite_invalid'), { code: 'INVITE_INVALID' })
        }
        db.prepare('UPDATE invites SET used_at = ?, used_by = ? WHERE id = ?').run(
          joinedAt,
          user.id,
          invite.id,
        )
        db.prepare(
          'INSERT INTO memberships (campaign_id, user_id, role, joined_at) VALUES (?, ?, ?, ?)',
        ).run(invite.campaignId, user.id, 'player', joinedAt)
      }).immediate()
    } catch (error) {
      if (error.code === 'INVITE_INVALID') {
        db.prepare('DELETE FROM users WHERE id = ?').run(user.id)
        return reply.code(404).send({ error: 'invite_invalid' })
      }
      throw error
    }

    const session = createSession(db, user.id, { ttlDays: config.sessionTtlDays })
    setSessionCookie(reply, config, session.token)
    return reply.code(201).send({
      user: { id: user.id, email: user.email, name: user.name },
      campaignId: invite.campaignId,
    })
  })
}
