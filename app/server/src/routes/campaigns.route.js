import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { requireAuth } from '../auth.js'
import { getMembership, requireGm, requireMember } from '../access.js'
import { DEFAULT_RULESET_ID } from '../rulesets/index.js'
import { deleteUploadFile } from '../uploads.js'
import { requestIdSchema, resolveRequestId, scopedRequestId } from '../request-id.js'

// FIX-S/SA3-04: nome da mesa vai para o assunto do e-mail de convite — sem
// caracteres de controle (CR/LF/TAB/NUL/C1).
const nameSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[^\u0000-\u001f\u007f-\u009f]+$/, { message: 'control_chars' })

// FIX-S/SM-03: relê o papel do chamador DENTRO da transação (o `requireGm`
// do preHandler decide antes; a garantia de atomicidade não pode depender de
// não haver `await`/interleaving entre a checagem e a escrita).
export function assertGmInTransaction(db, campaignId, userId) {
  const row = db
    .prepare('SELECT role FROM memberships WHERE campaign_id = ? AND user_id = ?')
    .get(campaignId, userId)
  if (!row) throw Object.assign(new Error('campaign_not_found'), { code: 'CAMPAIGN_NOT_FOUND' })
  if (row.role !== 'gm') throw Object.assign(new Error('forbidden'), { code: 'FORBIDDEN' })
  return row
}

const createSchema = z.strictObject({
  name: nameSchema,
  // MEL-19/FE-11: idempotência do gesto de criar — retry com o mesmo id
  // devolve a campanha já criada (200) sem duplicar campanha+membership.
  requestId: requestIdSchema.optional(),
})

const patchSchema = z
  .strictObject({
    name: nameSchema.optional(),
    status: z.enum(['active', 'archived']).optional(),
  })
  .refine((value) => value.name !== undefined || value.status !== undefined)

function parseBody(schema, body) {
  const result = schema.safeParse(body ?? {})
  return result.success ? result.data : null
}

function getCampaignRow(db, campaignId) {
  return db
    .prepare(
      `SELECT id, name, system, status, created_at AS createdAt, updated_at AS updatedAt
       FROM campaigns WHERE id = ?`,
    )
    .get(campaignId)
}

function toCampaign(row) {
  return {
    id: row.id,
    name: row.name,
    system: row.system,
    status: row.status,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}

export default async function campaignRoutes(app, { ctx }) {
  const { db } = ctx

  app.post('/api/campaigns', { preHandler: requireAuth(db) }, async (request, reply) => {
    const data = parseBody(createSchema, request.body)
    if (!data) return reply.code(400).send({ error: 'invalid_input' })
    // MEL-19/FE-11: retry idempotente — mesmo geste, mesmo requestId:
    // devolve a campanha existente sem criar outra.
    const requestId = resolveRequestId(request)
    // S-03/BF: idempotência escopada por (dono, escopo, request_id). A
    // consulta só considera campanhas de que o chamador participa e a chave
    // gravada inclui o dono — o id de outra conta nunca é devolvido nem
    // colide com o deste.
    const storedRequestId = requestId ? scopedRequestId('campaign', request.user.id, requestId) : null
    if (storedRequestId) {
      const existing = db
        .prepare(
          `SELECT c.id FROM campaigns c
           JOIN memberships m ON m.campaign_id = c.id AND m.user_id = ?
           WHERE c.request_id = ?`,
        )
        .get(request.user.id, storedRequestId)
      if (existing) {
        return reply.code(200).send({ campaign: toCampaign(getCampaignRow(db, existing.id)) })
      }
    }
    const id = randomUUID()
    const now = new Date().toISOString()
    const create = db.transaction(() => {
      db.prepare(
        `INSERT INTO campaigns (id, name, system, status, created_at, updated_at, request_id)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ).run(id, data.name, DEFAULT_RULESET_ID, 'active', now, now, storedRequestId)
      db.prepare(
        'INSERT INTO memberships (campaign_id, user_id, role, joined_at) VALUES (?, ?, ?, ?)',
      ).run(id, request.user.id, 'gm', now)
    })
    try {
      create()
    } catch (error) {
      if (storedRequestId && typeof error?.code === 'string' && error.code.startsWith('SQLITE_CONSTRAINT')) {
        const existing = db
          .prepare(
            `SELECT c.id FROM campaigns c
             JOIN memberships m ON m.campaign_id = c.id AND m.user_id = ?
             WHERE c.request_id = ?`,
          )
          .get(request.user.id, storedRequestId)
        if (existing) {
          return reply.code(200).send({ campaign: toCampaign(getCampaignRow(db, existing.id)) })
        }
      }
      throw error
    }
    return reply.code(201).send({ campaign: toCampaign(getCampaignRow(db, id)) })
  })

  app.get('/api/campaigns', { preHandler: requireAuth(db) }, async (request) => {
    const rows = db
      .prepare(
        `SELECT c.id, c.name, c.system, c.status, m.role, c.created_at AS createdAt
         FROM campaigns c
         JOIN memberships m ON m.campaign_id = c.id
         WHERE m.user_id = ?
         ORDER BY c.created_at DESC, c.rowid DESC`,
      )
      .all(request.user.id)
    return {
      campaigns: rows.map((row) => ({
        id: row.id,
        name: row.name,
        system: row.system,
        status: row.status,
        role: row.role,
        createdAt: row.createdAt,
      })),
    }
  })

  app.get(
    '/api/campaigns/:campaignId',
    { preHandler: [requireAuth(db), requireMember(db)] },
    async (request, reply) => {
      const { campaignId } = request.params
      const campaign = getCampaignRow(db, campaignId)
    if (!campaign) return reply.code(404).send({ error: 'campaign_not_found' })
    const members = db
      .prepare(
        `SELECT m.user_id AS userId, u.name, m.role, m.joined_at AS joinedAt
         FROM memberships m
         JOIN users u ON u.id = m.user_id
         WHERE m.campaign_id = ?
         ORDER BY m.joined_at ASC, m.rowid ASC`,
      )
      .all(campaignId)
    return { campaign: toCampaign(campaign), members }
  })

  app.patch(
    '/api/campaigns/:campaignId',
    { preHandler: [requireAuth(db), requireGm(db)] },
    async (request, reply) => {
      const { campaignId } = request.params
      const data = parseBody(patchSchema, request.body)
    if (!data) return reply.code(400).send({ error: 'invalid_input' })
    const current = getCampaignRow(db, campaignId)
    if (!current) return reply.code(404).send({ error: 'campaign_not_found' })
    const name = data.name ?? current.name
    const status = data.status ?? current.status
    const updatedAt = new Date().toISOString()
    db.prepare('UPDATE campaigns SET name = ?, status = ?, updated_at = ? WHERE id = ?').run(
      name,
      status,
      updatedAt,
      campaignId,
    )
    return { campaign: toCampaign(getCampaignRow(db, campaignId)) }
  })

  // BE-06 (MEL-21): remoção de campanha (GM) com cascata transacional.
  // As FKs ON DELETE CASCADE do schema apagam memberships, convites,
  // personagens (+fichas), uploads, eventos, rolls, messages, sessões,
  // notas, combates/combatentes/condições e shares. Os ARQUIVOS de retrato
  // não são apagados pelo SQLite: coletamos os storage_path antes e
  // removemos do disco só depois do commit (se a transação falhar, nada
  // some). A confirmação na UI fica fora deste card (só API + testes).
  app.delete(
    '/api/campaigns/:campaignId',
    { preHandler: [requireAuth(db), requireGm(db)] },
    async (request, reply) => {
      const { campaignId } = request.params
      let uploadPaths = []
      const remove = db.transaction(() => {
        assertGmInTransaction(db, campaignId, request.user.id)
        uploadPaths = db
          .prepare('SELECT storage_path AS storagePath FROM uploads WHERE campaign_id = ?')
          .all(campaignId)
          .map((row) => row.storagePath)
        const result = db.prepare('DELETE FROM campaigns WHERE id = ?').run(campaignId)
        return result.changes
      })
      let changes
      try {
        changes = remove.immediate()
      } catch (error) {
        if (error?.code === 'CAMPAIGN_NOT_FOUND') {
          return reply.code(404).send({ error: 'campaign_not_found' })
        }
        if (error?.code === 'FORBIDDEN') return reply.code(403).send({ error: 'forbidden' })
        throw error
      }
      if (changes === 0) return reply.code(404).send({ error: 'campaign_not_found' })
      for (const storagePath of uploadPaths) {
        deleteUploadFile(ctx.config, storagePath)
      }
      return reply.code(204).send()
    },
  )

  // BE-06 (MEL-21): remove um membro da campanha (só GM). O GM não remove a
  // si mesmo — para encerrar a mesa o caminho é DELETE da campanha (evita
  // campanha órfã sem GM). Os personagens do removido ficam como estão
  // (pertencem à campanha e ao usuário; o GM pode apagá-los pela rota de
  // personagens) — "não perder dados por engano". O hub revalida membership
  // a cada publish (MEL-20), então o removido deixa de receber eventos no
  // próximo evento da campanha.
  app.delete(
    '/api/campaigns/:campaignId/members/:userId',
    { preHandler: [requireAuth(db), requireGm(db)] },
    async (request, reply) => {
      const { campaignId, userId } = request.params
      if (userId === request.user.id) return reply.code(400).send({ error: 'invalid_input' })
      const target = getMembership(db, campaignId, userId)
      if (!target) return reply.code(404).send({ error: 'not_found' })

      const remove = db.transaction(() => {
        assertGmInTransaction(db, campaignId, request.user.id)
        return db
          .prepare('DELETE FROM memberships WHERE campaign_id = ? AND user_id = ?')
          .run(campaignId, userId).changes
      })
      let changes
      try {
        changes = remove.immediate()
      } catch (error) {
        if (error?.code === 'CAMPAIGN_NOT_FOUND') {
          return reply.code(404).send({ error: 'campaign_not_found' })
        }
        if (error?.code === 'FORBIDDEN') return reply.code(403).send({ error: 'forbidden' })
        throw error
      }
      if (changes === 0) return reply.code(404).send({ error: 'not_found' })
      return reply.code(204).send()
    },
  )

  // Fase B / Auth v2 (ADR-0022) — transferir o papel de GM para um jogador da
  // mesa (contrato-auth §3.23). Nunca 0 GM; sem evento no feed; updated_at da
  // campanha inalterado. `leave:true` remove a membership do antigo GM.
  app.post(
    '/api/campaigns/:campaignId/transfer-gm',
    { preHandler: [requireAuth(db), requireGm(db)] },
    async (request, reply) => {
      const transferSchema = z.strictObject({
        toUserId: z.uuid(),
        leave: z.boolean().optional(),
      })
      const data = parseBody(transferSchema, request.body)
      if (!data) return reply.code(400).send({ error: 'invalid_input' })
      const { campaignId } = request.params
      const leave = data.leave === true
      let result = null
      try {
        result = db.transaction(() => {
          assertGmInTransaction(db, campaignId, request.user.id)
          const campaign = getCampaignRow(db, campaignId)
          if (!campaign) {
            throw Object.assign(new Error('campaign_not_found'), { code: 'CAMPAIGN_NOT_FOUND' })
          }
          const target = db
            .prepare(
              "SELECT role FROM memberships WHERE campaign_id = ? AND user_id = ? AND role = 'player'",
            )
            .get(campaignId, data.toUserId)
          if (!target) return null
          db.prepare(
            "UPDATE memberships SET role = 'gm' WHERE campaign_id = ? AND user_id = ?",
          ).run(campaignId, data.toUserId)
          if (leave) {
            db.prepare('DELETE FROM memberships WHERE campaign_id = ? AND user_id = ?').run(
              campaignId,
              request.user.id,
            )
          } else {
            db.prepare(
              "UPDATE memberships SET role = 'player' WHERE campaign_id = ? AND user_id = ?",
            ).run(campaignId, request.user.id)
          }
          const members = db
            .prepare(
              `SELECT m.user_id AS userId, u.name, m.role, m.joined_at AS joinedAt
               FROM memberships m
               JOIN users u ON u.id = m.user_id
               WHERE m.campaign_id = ?
               ORDER BY m.joined_at ASC, m.rowid ASC`,
            )
            .all(campaignId)
          return { campaign: toCampaign(getCampaignRow(db, campaignId)), members, left: leave }
        }).immediate()
      } catch (error) {
        if (error?.code === 'CAMPAIGN_NOT_FOUND') {
          return reply.code(404).send({ error: 'campaign_not_found' })
        }
        if (error?.code === 'FORBIDDEN') return reply.code(403).send({ error: 'forbidden' })
        throw error
      }
      if (!result) return reply.code(404).send({ error: 'not_found' })
      return reply.code(200).send(result)
    },
  )

  // Fase B / Auth v2 (ADR-0022) — sair da campanha (contrato-auth §3.24).
  // GM não sai sem transferir (409 gm_must_transfer); o que é dele fica.
  app.delete(
    '/api/campaigns/:campaignId/memberships/me',
    { preHandler: [requireAuth(db), requireMember(db)] },
    async (request, reply) => {
      if (request.membership?.role === 'gm') {
        return reply.code(409).send({ error: 'gm_must_transfer' })
      }
      const { campaignId } = request.params
      db.prepare('DELETE FROM memberships WHERE campaign_id = ? AND user_id = ?').run(
        campaignId,
        request.user.id,
      )
      return reply.code(204).send()
    },
  )
}
