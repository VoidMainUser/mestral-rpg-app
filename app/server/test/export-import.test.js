import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  authHeaders,
  createTestContext,
  jsonHeaders,
  seedCampaign,
  seedCharacter,
  seedUser,
  sessionFor,
  sheetWithHp,
} from './helpers.js'

describe('export/import de campanha (mestral-campaign v2)', () => {
  let ctx
  let gm, p1, outsider
  let gmTok, p1Tok, outTok
  let campaignId
  let charId

  beforeAll(async () => {
    ctx = await createTestContext()
    gm = seedUser(ctx.db, { name: 'Mestre' })
    p1 = seedUser(ctx.db, { name: 'Jogador Um' })
    outsider = seedUser(ctx.db, { name: 'Outro' })
    gmTok = sessionFor(ctx.db, gm.id).token
    p1Tok = sessionFor(ctx.db, p1.id).token
    outTok = sessionFor(ctx.db, outsider.id).token
    campaignId = seedCampaign(ctx.db, { name: 'Mesa Exportada', gmId: gm.id, players: [p1] })
    charId = seedCharacter(ctx.db, {
      campaignId,
      ownerUserId: p1.id,
      name: 'Lira',
      sheet: sheetWithHp({ hp: { current: 5 } }),
    })
  })

  afterAll(async () => {
    await ctx.cleanup()
  })

  it('popula a mesa e exporta v2 (GM apenas); sussurros ficam fora', async () => {
    await ctx.app.inject({
      method: 'POST',
      url: `/api/campaigns/${campaignId}/messages`,
      headers: jsonHeaders(p1Tok),
      payload: { body: 'mensagem publica' },
    })
    await ctx.app.inject({
      method: 'POST',
      url: `/api/campaigns/${campaignId}/whispers`,
      headers: jsonHeaders(gmTok),
      payload: { body: 'SUSSURRO-NUNCA-EXPORTADO', recipientUserId: p1.id },
    })
    await ctx.app.inject({
      method: 'POST',
      url: `/api/campaigns/${campaignId}/notes`,
      headers: jsonHeaders(gmTok),
      payload: { title: 'Nota publica', body: 'corpo', visibility: 'public' },
    })
    await ctx.app.inject({
      method: 'POST',
      url: `/api/campaigns/${campaignId}/sessions`,
      headers: jsonHeaders(gmTok),
      payload: { title: 'Sessao 1', date: '2026-12-29', summary: 'resumo' },
    })
    await ctx.app.inject({
      method: 'POST',
      url: `/api/campaigns/${campaignId}/rolls`,
      headers: jsonHeaders(p1Tok),
      payload: { expression: '1d20', dc: 10 },
    })

    // jogador nao exporta
    const forbidden = await ctx.app.inject({
      method: 'GET',
      url: `/api/campaigns/${campaignId}/export`,
      headers: authHeaders(p1Tok),
    })
    expect(forbidden.statusCode).toBe(403)
    expect(forbidden.json().error).toBe('forbidden')

    const res = await ctx.app.inject({
      method: 'GET',
      url: `/api/campaigns/${campaignId}/export`,
      headers: authHeaders(gmTok),
    })
    expect(res.statusCode).toBe(200)
    expect(res.headers['content-disposition']).toContain('attachment')
    expect(res.headers['content-disposition']).toContain('mestral-campanha-')
    expect(res.headers['content-disposition']).toMatch(/\.json"?$/)
    expect(res.headers['cache-control']).toBe('no-store')
    const exported = res.json()
    expect(exported.format).toBe('mestral-campaign')
    expect(exported.schemaVersion).toBe(2)
    expect(exported.campaign.name).toBe('Mesa Exportada')
    expect(JSON.stringify(exported)).not.toContain('SUSSURRO-NUNCA-EXPORTADO')
    expect(JSON.stringify(exported)).not.toContain('password_hash')
    expect(exported.characters.some((c) => c.name === 'Lira')).toBe(true)
    expect(exported.notes.length).toBe(1)
    expect(exported.sessions.length).toBe(1)
    expect(exported.events.some((e) => e.type === 'message')).toBe(true)
    expect(exported.events.some((e) => e.type === 'whisper')).toBe(false)
    expect(exported.characters.find((c) => c.name === 'Lira').sheet.hp.current).toBe(5)
    expect(charId).toBeTruthy()
  })

  it('import: cria nova campanha (201) e deduplica o mesmo arquivo (200 deduped)', async () => {
    const exported = (
      await ctx.app.inject({
        method: 'GET',
        url: `/api/campaigns/${campaignId}/export`,
        headers: authHeaders(gmTok),
      })
    ).json()

    const imported = await ctx.app.inject({
      method: 'POST',
      url: '/api/campaigns/import',
      headers: jsonHeaders(outTok),
      payload: exported,
    })
    expect(imported.statusCode).toBe(201)
    const body = imported.json()
    expect(body.campaign.name).toBe('Mesa Exportada')
    expect(body.campaign.id).not.toBe(campaignId)
    expect(body.summary).toBeTruthy()

    // importador e GM da nova campanha
    const membership = ctx.db
      .prepare("SELECT role FROM memberships WHERE campaign_id = ? AND user_id = ?")
      .get(body.campaign.id, outsider.id)
    expect(membership).toEqual({ role: 'gm' })

    const again = await ctx.app.inject({
      method: 'POST',
      url: '/api/campaigns/import',
      headers: jsonHeaders(outTok),
      payload: exported,
    })
    expect(again.statusCode).toBe(200)
    expect(again.json()).toEqual({ campaignId: body.campaign.id, deduped: true })

    // arquivo invalido -> 400 invalid_input
    const invalid = await ctx.app.inject({
      method: 'POST',
      url: '/api/campaigns/import',
      headers: jsonHeaders(outTok),
      payload: { format: 'mestral-campaign', schemaVersion: 2, campaign: { name: '' } },
    })
    expect(invalid.statusCode).toBe(400)
    expect(invalid.json().error).toBe('invalid_input')

    // sem sessao -> 401
    const noAuth = await ctx.app.inject({
      method: 'POST',
      url: '/api/campaigns/import',
      headers: { 'content-type': 'application/json' },
      payload: exported,
    })
    expect(noAuth.statusCode).toBe(401)
  })
})
