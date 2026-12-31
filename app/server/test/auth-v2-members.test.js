import { describe, expect, it } from 'vitest'
import {
  authHeaders,
  createTestContext,
  jsonHeaders,
  seedCampaign,
  seedCharacter,
  seedUser,
  sessionFor,
} from './helpers.js'

function call(ctx, method, url, token, payload) {
  return ctx.app.inject({
    method,
    url,
    headers: token ? (payload !== undefined ? jsonHeaders(token) : authHeaders(token)) : {},
    ...(payload !== undefined ? { payload } : {}),
  })
}

async function setup() {
  const ctx = await createTestContext()
  const gm = seedUser(ctx.db, { name: 'Ana' })
  const p1 = seedUser(ctx.db, { name: 'Bruno' })
  const p2 = seedUser(ctx.db, { name: 'Carla' })
  const outsider = seedUser(ctx.db, { name: 'Fora' })
  const tokens = {
    gm: sessionFor(ctx.db, gm.id).token,
    p1: sessionFor(ctx.db, p1.id).token,
    p2: sessionFor(ctx.db, p2.id).token,
    out: sessionFor(ctx.db, outsider.id).token,
  }
  const campaignId = seedCampaign(ctx.db, { name: 'Mesa', gmId: gm.id, players: [p1, p2] })
  return { ctx, gm, p1, p2, outsider, tokens, campaignId }
}

describe('auth v2 — membros da campanha: transferir GM e sair (ADR-0022)', () => {
  it('transfer-gm: só GM; alvo precisa ser jogador da mesa; antigo GM vira jogador (ou sai com leave)', async () => {
    const { ctx, gm, p1, p2, outsider, tokens, campaignId } = await setup()
    try {
      const updatedAtBefore = ctx.db
        .prepare('SELECT updated_at AS u FROM campaigns WHERE id = ?')
        .get(campaignId).u
      const eventsBefore = ctx.db.prepare('SELECT COUNT(*) AS n FROM events').get().n

      // autorização: jogador 403, não-membro 404
      const asPlayer = await call(ctx, 'POST', `/api/campaigns/${campaignId}/transfer-gm`, tokens.p1, {
        toUserId: p2.id,
      })
      expect(asPlayer.statusCode).toBe(403)
      expect(asPlayer.json().error).toBe('forbidden')
      const asOutsider = await call(ctx, 'POST', `/api/campaigns/${campaignId}/transfer-gm`, tokens.out, {
        toUserId: p2.id,
      })
      expect(asOutsider.statusCode).toBe(404)
      expect(asOutsider.json().error).toBe('campaign_not_found')
      const unknownCampaign = await call(ctx, 'POST', '/api/campaigns/nao-existe/transfer-gm', tokens.gm, {
        toUserId: p1.id,
      })
      expect(unknownCampaign.statusCode).toBe(404)
      expect(unknownCampaign.json().error).toBe('campaign_not_found')

      // alvo inválido: não-membro, o próprio GM, e uuid malformado (400)
      const toOutsider = await call(ctx, 'POST', `/api/campaigns/${campaignId}/transfer-gm`, tokens.gm, {
        toUserId: outsider.id,
      })
      expect(toOutsider.statusCode).toBe(404)
      expect(toOutsider.json().error).toBe('not_found')
      const toSelf = await call(ctx, 'POST', `/api/campaigns/${campaignId}/transfer-gm`, tokens.gm, {
        toUserId: gm.id,
      })
      expect(toSelf.statusCode).toBe(404)
      const badBody = await call(ctx, 'POST', `/api/campaigns/${campaignId}/transfer-gm`, tokens.gm, {
        toUserId: 'nao-e-uuid',
      })
      expect(badBody.statusCode).toBe(400)
      const extraKey = await call(ctx, 'POST', `/api/campaigns/${campaignId}/transfer-gm`, tokens.gm, {
        toUserId: p1.id,
        extra: true,
      })
      expect(extraKey.statusCode).toBe(400)

      // transferência feliz: p1 vira GM; gm vira jogador da mesa
      const transfer = await call(ctx, 'POST', `/api/campaigns/${campaignId}/transfer-gm`, tokens.gm, {
        toUserId: p1.id,
      })
      expect(transfer.statusCode).toBe(200)
      const body = transfer.json()
      expect(body.left).toBe(false)
      expect(body.campaign).toMatchObject({ id: campaignId, name: 'Mesa', status: 'active' })
      expect(body.campaign).not.toHaveProperty('createdAt', undefined)
      expect(body.members).toHaveLength(3)
      expect(body.members.find((m) => m.userId === p1.id)).toMatchObject({ name: 'Bruno', role: 'gm' })
      expect(body.members.find((m) => m.userId === gm.id)).toMatchObject({ name: 'Ana', role: 'player' })
      // nunca 0 gm; sem evento; updated_at inalterado
      expect(
        ctx.db.prepare("SELECT COUNT(*) AS n FROM memberships WHERE campaign_id = ? AND role = 'gm'").get(campaignId).n,
      ).toBe(1)
      expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM events').get().n).toBe(eventsBefore)
      expect(ctx.db.prepare('SELECT updated_at AS u FROM campaigns WHERE id = ?').get(campaignId).u).toBe(
        updatedAtBefore,
      )
      // o antigo GM agora é jogador: não transfere mais (403) e pode sair (não é GM)
      const oldGmTransfer = await call(ctx, 'POST', `/api/campaigns/${campaignId}/transfer-gm`, tokens.gm, {
        toUserId: p2.id,
      })
      expect(oldGmTransfer.statusCode).toBe(403)

      // transferência com leave:true remove a membership do antigo GM
      const transferLeave = await call(ctx, 'POST', `/api/campaigns/${campaignId}/transfer-gm`, tokens.p1, {
        toUserId: p2.id,
        leave: true,
      })
      expect(transferLeave.statusCode).toBe(200)
      expect(transferLeave.json().left).toBe(true)
      expect(transferLeave.json().members.map((m) => m.userId).sort()).toEqual([p2.id, gm.id].sort())
      expect(
        ctx.db.prepare('SELECT COUNT(*) AS n FROM memberships WHERE campaign_id = ? AND user_id = ?').get(campaignId, p1.id).n,
      ).toBe(0)
      // o antigo GM (p1), removido da mesa, recebe 404 campaign_not_found
      const outAfterLeave = await call(ctx, 'GET', `/api/campaigns/${campaignId}`, tokens.p1)
      expect(outAfterLeave.statusCode).toBe(404)
      expect(outAfterLeave.json().error).toBe('campaign_not_found')
    } finally {
      await ctx.cleanup()
    }
  })

  it('DELETE /memberships/me: GM não sai (409 gm_must_transfer); jogador sai (204) e personagens/mensagens ficam; não-membro 404', async () => {
    const { ctx, gm, p1, p2, tokens, campaignId } = await setup()
    try {
      const charId = seedCharacter(ctx.db, { campaignId, ownerUserId: p1.id, name: 'Lira' })
      const eventsBefore = ctx.db.prepare('SELECT COUNT(*) AS n FROM events').get().n

      const gmLeave = await call(ctx, 'DELETE', `/api/campaigns/${campaignId}/memberships/me`, tokens.gm)
      expect(gmLeave.statusCode).toBe(409)
      expect(gmLeave.json().error).toBe('gm_must_transfer')
      expect(
        ctx.db.prepare('SELECT COUNT(*) AS n FROM memberships WHERE campaign_id = ? AND user_id = ?').get(campaignId, gm.id).n,
      ).toBe(1)

      const outLeave = await call(ctx, 'DELETE', `/api/campaigns/${campaignId}/memberships/me`, tokens.out)
      expect(outLeave.statusCode).toBe(404)
      expect(outLeave.json().error).toBe('campaign_not_found')

      const noAuth = await call(ctx, 'DELETE', `/api/campaigns/${campaignId}/memberships/me`, null)
      expect(noAuth.statusCode).toBe(401)

      const leave = await call(ctx, 'DELETE', `/api/campaigns/${campaignId}/memberships/me`, tokens.p1)
      expect(leave.statusCode).toBe(204)
      expect(leave.body).toBe('')
      expect(
        ctx.db.prepare('SELECT COUNT(*) AS n FROM memberships WHERE campaign_id = ? AND user_id = ?').get(campaignId, p1.id).n,
      ).toBe(0)
      // personagens/fichas/mensagens ficam; sem evento no feed
      expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM characters WHERE id = ? AND owner_user_id = ?').get(charId, p1.id).n).toBe(1)
      expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM events').get().n).toBe(eventsBefore)
      // sair de novo (não é mais membro) → 404
      const leaveAgain = await call(ctx, 'DELETE', `/api/campaigns/${campaignId}/memberships/me`, tokens.p1)
      expect(leaveAgain.statusCode).toBe(404)

      // o outro jogador também sai; a mesa fica com o GM (nunca 0 gm)
      const leaveP2 = await call(ctx, 'DELETE', `/api/campaigns/${campaignId}/memberships/me`, tokens.p2)
      expect(leaveP2.statusCode).toBe(204)
      const detail = await call(ctx, 'GET', `/api/campaigns/${campaignId}`, tokens.gm)
      expect(detail.statusCode).toBe(200)
      expect(detail.json().members).toHaveLength(1)
      expect(detail.json().members[0]).toMatchObject({ userId: gm.id, role: 'gm' })
    } finally {
      await ctx.cleanup()
    }
  })
})
