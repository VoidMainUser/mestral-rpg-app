// Fase B / Auth v2 (ADR-0020, ADR-0012) — convite por e-mail (contrato-auth
// §3.16–§3.21). Convite tem `email`, `note`, `token_hash` (só hash), status
// DERIVADO (pending | accepted | revoked | expired | legacy_link_only),
// cooldown de reenvio persistido (60 s) e rotação de token no reenvio.
// O GM nunca vê o token; o link vai só no e-mail (mailer).
import { randomBytes, randomUUID } from 'node:crypto'
import { z } from 'zod'
import {
  SESSION_COOKIE,
  createSession,
  createUser,
  getSessionUser,
  isOriginAllowed,
  normalizeEmail,
  publicUser,
  requireAuth,
  setSessionCookie,
  sha256Hex,
} from '../auth.js'
import { requireGm } from '../access.js'
import { requestIdSchema, resolveRequestId } from '../request-id.js'
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '../passwords.js'
import { renderInviteEmail } from '../mail-templates.js'
import { parseBody } from '../validation.js'

const HOUR_MS = 3600000
const DAY_MS = 24 * HOUR_MS
const INVITE_COOLDOWN_MS = 60 * 1000
const MAX_PENDING_INVITES = 50

const createInviteSchema = z.strictObject({
  email: z.string().trim().pipe(z.email()),
  note: z.string().trim().max(40).optional(),
  expiresInDays: z.number().int().min(1).max(7).optional(),
  requestId: requestIdSchema.optional(),
})

const acceptSchema = z.strictObject({
  email: z.string().trim().pipe(z.email()),
  name: z.string().trim().min(2).max(80),
  password: z.string().min(PASSWORD_MIN_LENGTH).max(PASSWORD_MAX_LENGTH),
})

const INVITE_SELECT = `
  SELECT i.id, i.campaign_id AS campaignId, i.email, i.note, i.role,
         i.expires_at AS expiresAt, i.created_at AS createdAt,
         i.last_sent_at AS lastSentAt, i.resend_available_at AS resendAvailableAt,
         i.last_email_status AS lastEmailStatus,
         i.used_at AS usedAt, i.used_by AS usedBy, i.revoked_at AS revokedAt,
         i.request_id AS requestId,
         c.name AS campaignName,
         u.name AS acceptedByName,
         inv.name AS inviterName
    FROM invites i
    JOIN campaigns c ON c.id = i.campaign_id
    LEFT JOIN users u ON u.id = i.used_by
    LEFT JOIN users inv ON inv.id = i.created_by
`

function deriveStatus(row, nowIso) {
  if (row.usedAt != null) return 'accepted'
  if (row.revokedAt != null) return 'revoked'
  if (row.expiresAt <= nowIso) return 'expired'
  if (row.email == null) return 'legacy_link_only'
  return 'pending'
}

function toInviteListDto(row, nowIso) {
  return {
    id: row.id,
    email: row.email ?? null,
    note: row.note ?? null,
    role: row.role,
    status: deriveStatus(row, nowIso),
    expiresAt: row.expiresAt,
    createdAt: row.createdAt,
    lastSentAt: row.lastSentAt ?? null,
    resendAvailableAt: row.resendAvailableAt ?? null,
    emailSentLast:
      row.lastEmailStatus === 'sent' ? true : row.lastEmailStatus === 'failed' ? false : null,
    acceptedAt: row.usedAt ?? null,
    acceptedByName: row.acceptedByName ?? null,
    legacyLinkOnly: row.email == null,
  }
}

function maskEmail(email) {
  if (typeof email !== 'string' || !email.includes('@')) return null
  const [local, domain] = email.split('@')
  if (!local || !domain) return null
  return `${local[0]}•••@${domain}`
}

function findInviteRow(db, campaignId, inviteId) {
  if (campaignId) {
    return db.prepare(`${INVITE_SELECT} WHERE i.id = ? AND i.campaign_id = ?`).get(inviteId, campaignId)
  }
  return db.prepare(`${INVITE_SELECT} WHERE i.id = ?`).get(inviteId)
}

function findValidInvite(db, token, nowIso) {
  const row = db
    .prepare(
      `${INVITE_SELECT}
        WHERE i.token_hash = ?
          AND i.revoked_at IS NULL
          AND i.used_at IS NULL
          AND i.expires_at > ?`,
    )
    .get(sha256Hex(String(token)), nowIso)
  return row ?? null
}

function safeAudit(logger, fields, event) {
  try {
    logger?.info?.({ ...fields, event }, event)
  } catch {
    // auditoria nunca derruba a requisição
  }
}

export default async function inviteRoutes(app, { ctx }) {
  const { db, config, logger = null, mailer } = ctx

  app.post(
    '/api/campaigns/:campaignId/invites',
    { preHandler: [requireAuth(db), requireGm(db)] },
    async (request, reply) => {
      const data = parseBody(createInviteSchema, request.body)
      if (!data) return reply.code(400).send({ error: 'invalid_input' })
      if (!mailer?.enabled) return reply.code(503).send({ error: 'mail_unavailable' })
      const campaignId = request.params.campaignId
      const email = normalizeEmail(data.email)
      const note = data.note ?? null
      const expiresInDays = data.expiresInDays ?? 7
      const now = new Date()
      const nowIso = now.toISOString()
      const expiresAt = new Date(now.getTime() + expiresInDays * DAY_MS).toISOString()
      const requestId = resolveRequestId(request)

      if (requestId) {
        const existing = db
          .prepare(
            `${INVITE_SELECT}
              WHERE i.campaign_id = ? AND i.created_by = ? AND i.request_id = ?
              ORDER BY i.created_at ASC, i.rowid ASC LIMIT 1`,
          )
          .get(campaignId, request.user.id, requestId)
        if (existing) {
          return reply.code(200).send({
            invite: toInviteListDto(existing, nowIso),
            emailSent: false,
            duplicate: false,
          })
        }
      }

      let outcome = null
      let newId = null
      let token = null
      try {
        db.transaction(() => {
          const existingOpen = db
            .prepare(
              `${INVITE_SELECT}
                WHERE i.campaign_id = ? AND i.email IS NOT NULL AND lower(i.email) = ?
                  AND i.used_at IS NULL AND i.revoked_at IS NULL
                ORDER BY i.created_at DESC, i.rowid DESC LIMIT 1`,
            )
            .get(campaignId, email)
          if (existingOpen) {
            if (existingOpen.expiresAt > nowIso) {
              outcome = { kind: 'duplicate', row: existingOpen }
              return
            }
            // Expirado aberto: revoga antes de criar (índice único parcial).
            db.prepare('UPDATE invites SET revoked_at = ? WHERE id = ?').run(nowIso, existingOpen.id)
          }
          const { n } = db
            .prepare(
              `SELECT COUNT(*) AS n FROM invites
                WHERE campaign_id = ? AND email IS NOT NULL
                  AND used_at IS NULL AND revoked_at IS NULL AND expires_at > ?`,
            )
            .get(campaignId, nowIso)
          if (n >= MAX_PENDING_INVITES) {
            throw Object.assign(new Error('invite_limit'), { code: 'INVITE_LIMIT' })
          }
          newId = randomUUID()
          token = randomBytes(32).toString('base64url')
          const resendAvailableAt = new Date(now.getTime() + INVITE_COOLDOWN_MS).toISOString()
          db.prepare(
            `INSERT INTO invites (
               id, campaign_id, created_by, role, token_hash, expires_at, created_at,
               request_id, email, note, last_sent_at, resend_available_at, last_email_status
             ) VALUES (?, ?, ?, 'player', ?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
          ).run(
            newId,
            campaignId,
            request.user.id,
            sha256Hex(token),
            expiresAt,
            nowIso,
            requestId,
            email,
            note,
            nowIso,
            resendAvailableAt,
          )
          outcome = { kind: 'created' }
        }).immediate()
      } catch (error) {
        if (error?.code === 'INVITE_LIMIT') {
          return reply.code(409).send({ error: 'invite_limit' })
        }
        throw error
      }

      if (outcome.kind === 'duplicate') {
        const fresh = findInviteRow(db, campaignId, outcome.row.id)
        return reply.code(200).send({
          invite: toInviteListDto(fresh, nowIso),
          duplicate: true,
        })
      }

      const campaignRow = db.prepare('SELECT name FROM campaigns WHERE id = ?').get(campaignId)
      const rendered = renderInviteEmail({
        base: config.mailLinkBase,
        token,
        campaignName: campaignRow?.name ?? '',
        inviterName: request.user.name,
        expiresAt,
      })
      const sent = await mailer.send({ to: email, template: 'invite', ...rendered })
      const emailSent = sent?.ok === true
      db.prepare('UPDATE invites SET last_email_status = ? WHERE id = ?').run(
        emailSent ? 'sent' : 'failed',
        newId,
      )
      safeAudit(
        logger,
        {
          outcome: emailSent ? 'sent' : 'failed',
          user_id: request.user.id,
          campaign_id: campaignId,
          template: 'invite',
          request_id: request.id,
        },
        'invite.sent',
      )
      const fresh = findInviteRow(db, campaignId, newId)
      return reply.code(201).send({
        invite: {
          ...toInviteListDto(fresh, nowIso),
          emailSent,
          emailSentAt: emailSent ? nowIso : null,
        },
        duplicate: false,
      })
    },
  )

  app.get(
    '/api/campaigns/:campaignId/invites',
    { preHandler: [requireAuth(db), requireGm(db)] },
    async (request) => {
      const nowIso = new Date().toISOString()
      const rows = db
        .prepare(
          `${INVITE_SELECT}
            WHERE i.campaign_id = ?
            ORDER BY i.created_at DESC, i.rowid DESC`,
        )
        .all(request.params.campaignId)
      return { invites: rows.map((row) => toInviteListDto(row, nowIso)) }
    },
  )

  app.post(
    '/api/campaigns/:campaignId/invites/:inviteId/resend',
    { preHandler: [requireAuth(db), requireGm(db)] },
    async (request, reply) => {
      if (!mailer?.enabled) return reply.code(503).send({ error: 'mail_unavailable' })
      const { campaignId, inviteId } = request.params
      const now = new Date()
      const nowIso = now.toISOString()
      const row = findInviteRow(db, campaignId, inviteId)
      if (!row) return reply.code(404).send({ error: 'not_found' })
      if (deriveStatus(row, nowIso) !== 'pending') {
        return reply.code(409).send({ error: 'invite_not_pending' })
      }
      if (row.resendAvailableAt && row.resendAvailableAt > nowIso) {
        const waitMs = Date.parse(row.resendAvailableAt) - now.getTime()
        reply.header('retry-after', String(Math.max(1, Math.ceil(waitMs / 1000))))
        return reply.code(429).send({ error: 'too_many_requests' })
      }
      const token = randomBytes(32).toString('base64url')
      const resendAvailableAt = new Date(now.getTime() + INVITE_COOLDOWN_MS).toISOString()
      const rotated = db
        .prepare(
          `UPDATE invites
              SET token_hash = ?, last_sent_at = ?, resend_available_at = ?, last_email_status = NULL
            WHERE id = ? AND campaign_id = ?
              AND used_at IS NULL AND revoked_at IS NULL AND expires_at > ?`,
        )
        .run(sha256Hex(token), nowIso, resendAvailableAt, inviteId, campaignId, nowIso)
      if (rotated.changes === 0) return reply.code(409).send({ error: 'invite_not_pending' })
      const rendered = renderInviteEmail({
        base: config.mailLinkBase,
        token,
        campaignName: row.campaignName,
        inviterName: request.user.name,
        expiresAt: row.expiresAt,
      })
      const sent = await mailer.send({ to: row.email, template: 'invite', ...rendered })
      const emailSent = sent?.ok === true
      db.prepare('UPDATE invites SET last_email_status = ? WHERE id = ?').run(
        emailSent ? 'sent' : 'failed',
        inviteId,
      )
      safeAudit(
        logger,
        {
          outcome: emailSent ? 'sent' : 'failed',
          user_id: request.user.id,
          campaign_id: campaignId,
          template: 'invite',
          request_id: request.id,
        },
        'invite.resend',
      )
      const fresh = findInviteRow(db, campaignId, inviteId)
      return reply.code(200).send({
        invite: toInviteListDto(fresh, nowIso),
        emailSent,
        resendAvailableAt,
      })
    },
  )

  app.delete(
    '/api/campaigns/:campaignId/invites/:inviteId',
    { preHandler: [requireAuth(db), requireGm(db)] },
    async (request, reply) => {
      const { campaignId, inviteId } = request.params
      const invite = db
        .prepare(
          'SELECT id, used_at AS usedAt, revoked_at AS revokedAt FROM invites WHERE id = ? AND campaign_id = ?',
        )
        .get(inviteId, campaignId)
      if (!invite) return reply.code(404).send({ error: 'not_found' })
      if (invite.usedAt != null) return reply.code(409).send({ error: 'invite_not_pending' })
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
    const nowIso = new Date().toISOString()
    const invite = findValidInvite(db, request.params.token, nowIso)
    if (!invite) return reply.code(404).send({ error: 'invite_invalid' })
    const body = {
      campaignName: invite.campaignName,
      role: invite.role,
      expiresAt: invite.expiresAt,
      inviterName: invite.inviterName ?? null,
      emailMasked: maskEmail(invite.email),
      legacyLinkOnly: invite.email == null,
      sessionEmailMatches: null,
      alreadyMember: null,
      campaignId: null,
    }
    const sessionToken = request.cookies?.[SESSION_COOKIE]
    const sessionUser = sessionToken ? getSessionUser(db, sessionToken) : null
    if (sessionUser) {
      body.sessionEmailMatches =
        invite.email == null
          ? null
          : normalizeEmail(sessionUser.email) === String(invite.email).toLowerCase()
      const membership = db
        .prepare('SELECT role FROM memberships WHERE campaign_id = ? AND user_id = ?')
        .get(invite.campaignId, sessionUser.id)
      body.alreadyMember = Boolean(membership)
      body.campaignId = membership ? invite.campaignId : null
    }
    return body
  })

  app.post('/api/invites/:token/accept', async (request, reply) => {
    if (!isOriginAllowed(request)) return reply.code(403).send({ error: 'forbidden' })
    const invite = findValidInvite(db, request.params.token, new Date().toISOString())
    if (!invite) return reply.code(404).send({ error: 'invite_invalid' })
    const data = parseBody(acceptSchema, request.body)
    if (!data) return reply.code(400).send({ error: 'invalid_input' })

    const joinedAt = new Date().toISOString()
    let user
    try {
      // Conta criada pelo aceite nasce verificada (ADR-0018 §6).
      user = await createUser(db, { ...data, emailVerifiedAt: joinedAt })
    } catch (error) {
      if (error.code === 'EMAIL_TAKEN') return reply.code(409).send({ error: 'email_taken' })
      throw error
    }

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
      user: publicUser(db, user.id),
      campaignId: invite.campaignId,
    })
  })
}
