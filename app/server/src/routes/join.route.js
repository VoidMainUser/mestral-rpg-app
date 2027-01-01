// Fase B (ADR-0012) — aceite de convite por CONTA EXISTENTE.
// POST /api/invites/:token/join: sessao valida (requireAuth), sem exigir
// membership; transacao IMMEDIATE; nao cria usuario, nao emite cookie, nao
// grava evento no feed. Convite valido -> se ja membro devolve 200
// alreadyMember:true sem consumir; senao consome (used_at/used_by) e cria
// membership role 'player'. Convite invalido/revogado/usado/expirado -> 404
// invite_invalid.
import { z } from 'zod'
import { isOriginAllowed, normalizeEmail, requireAuth, sha256Hex } from '../auth.js'

const joinSchema = z
  .object({
    requestId: z
      .string()
      .trim()
      .min(1)
      .max(64)
      .regex(/^[A-Za-z0-9._-]{1,64}$/)
      .optional(),
  })
  .strict()

function findValidInvite(db, token, nowIso) {
  const row = db
    .prepare(
      `SELECT i.id, i.campaign_id AS campaignId, i.role, i.email, i.expires_at AS expiresAt,
              i.created_by AS createdBy, c.name AS campaignName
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

export default async function joinRoutes(app, { ctx }) {
  const { db, config } = ctx

  app.post(
    '/api/invites/:token/join',
    { preHandler: requireAuth(db) },
    async (request, reply) => {
      if (!isOriginAllowed(request, config)) return reply.code(403).send({ error: 'forbidden' })
      const parsed = joinSchema.safeParse(request.body ?? {})
      if (!parsed.success) return reply.code(400).send({ error: 'invalid_input' })

      const now = new Date().toISOString()
      const invite = findValidInvite(db, request.params.token, now)
      if (!invite) return reply.code(404).send({ error: 'invite_invalid' })
      // FIX-S/SA3-02: convite com e-mail definido só entra com a sessão desse
      // e-mail (link vazado não coloca outra pessoa na mesa). Convite legado
      // (`email IS NULL`) continua aberto.
      if (
        invite.email != null &&
        normalizeEmail(request.user.email) !== normalizeEmail(invite.email)
      ) {
        return reply.code(403).send({ error: 'invite_email_mismatch' })
      }

      let pushInfo = null
      const run = db.transaction(() => {
        const fresh = findValidInvite(db, request.params.token, now)
        if (!fresh) throw Object.assign(new Error('invite_invalid'), { code: 'INVITE_INVALID' })
        if (
          fresh.email != null &&
          normalizeEmail(request.user.email) !== normalizeEmail(fresh.email)
        ) {
          throw Object.assign(new Error('invite_email_mismatch'), { code: 'INVITE_EMAIL_MISMATCH' })
        }
        const existing = db
          .prepare('SELECT role FROM memberships WHERE campaign_id = ? AND user_id = ?')
          .get(fresh.campaignId, request.user.id)
        if (existing) {
          return {
            campaignId: fresh.campaignId,
            campaignName: fresh.campaignName,
            role: existing.role,
            alreadyMember: true,
          }
        }
        const updated = db
          .prepare(
            `UPDATE invites SET used_at = ?, used_by = ?
             WHERE id = ? AND revoked_at IS NULL AND used_at IS NULL AND expires_at > ?`,
          )
          .run(now, request.user.id, fresh.id, now)
        if (updated.changes === 0) {
          throw Object.assign(new Error('invite_invalid'), { code: 'INVITE_INVALID' })
        }
        db.prepare(
          "INSERT INTO memberships (campaign_id, user_id, role, joined_at) VALUES (?, ?, 'player', ?)",
        ).run(fresh.campaignId, request.user.id, now)
        pushInfo = { inviterUserId: fresh.createdBy ?? null, inviteId: fresh.id }
        return {
          campaignId: fresh.campaignId,
          campaignName: fresh.campaignName,
          role: 'player',
          alreadyMember: false,
        }
      })
      let result
      try {
        result = run.immediate()
      } catch (error) {
        if (error?.code === 'INVITE_INVALID') {
          return reply.code(404).send({ error: 'invite_invalid' })
        }
        if (error?.code === 'INVITE_EMAIL_MISMATCH') {
          return reply.code(403).send({ error: 'invite_email_mismatch' })
        }
        throw error
      }
      // PU4 (Web Push): aviso "convite aceito" ao criador do convite — so
      // quando o convite foi de fato consumido (alreadyMember nao notifica).
      if (!result.alreadyMember && pushInfo) {
        app.pushNotifier?.notifyInviteAccepted({
          campaignId: result.campaignId,
          actorUserId: request.user.id,
          inviterUserId: pushInfo.inviterUserId,
          inviteId: pushInfo.inviteId,
          acceptedByName: request.user.name,
        })
      }
      return reply.code(200).send(result)
    },
  )
}
