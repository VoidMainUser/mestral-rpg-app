import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { defaultStatblock } from '../src/statblock-schema.js'
import {
  authHeaders,
  createTestContext,
  jsonHeaders,
  seedCampaign,
  seedCharacter,
  seedUser,
  sessionFor,
} from './helpers.js'

describe('autorizacao por papel e privacidade por audiencia (HTTP)', () => {
  let ctx
  let gm, p1, p2, outsider
  let gmTok, p1Tok, p2Tok, outTok
  let campaignId
  let gmChar, p1Char

  beforeAll(async () => {
    ctx = await createTestContext()
    gm = seedUser(ctx.db, { name: 'Mestre' })
    p1 = seedUser(ctx.db, { name: 'Jogador 1' })
    p2 = seedUser(ctx.db, { name: 'Jogador 2' })
    outsider = seedUser(ctx.db, { name: 'Forasteiro' })
    gmTok = sessionFor(ctx.db, gm.id).token
    p1Tok = sessionFor(ctx.db, p1.id).token
    p2Tok = sessionFor(ctx.db, p2.id).token
    outTok = sessionFor(ctx.db, outsider.id).token
    campaignId = seedCampaign(ctx.db, { name: 'Mesa A', gmId: gm.id, players: [p1, p2] })
    gmChar = seedCharacter(ctx.db, { campaignId, ownerUserId: gm.id, name: 'NPC' })
    p1Char = seedCharacter(ctx.db, { campaignId, ownerUserId: p1.id, name: 'Lira' })
  })

  afterAll(async () => {
    await ctx.cleanup()
  })

  it('nao-membro: 404 campaign_not_found em rotas de campanha (sem vazamento)', async () => {
    for (const [method, url, payload] of [
      ['GET', `/api/campaigns/${campaignId}`],
      ['GET', `/api/campaigns/${campaignId}/events`],
      ['GET', `/api/campaigns/${campaignId}/characters`],
      ['GET', `/api/campaigns/${campaignId}/notes`],
      ['GET', `/api/campaigns/${campaignId}/combat`],
      ['POST', `/api/campaigns/${campaignId}/messages`, { body: 'oi' }],
      ['POST', `/api/campaigns/${campaignId}/rolls`, { expression: '1d20' }],
      ['DELETE', `/api/campaigns/${campaignId}/statblocks/${gmChar}/share`],
    ]) {
      const res = await ctx.app.inject({
        method,
        url,
        headers: payload ? jsonHeaders(outTok) : authHeaders(outTok),
        ...(payload ? { payload } : {}),
      })
      expect([401, 404]).toContain(res.statusCode)
      if (res.statusCode === 404) expect(res.json().error).toBe('campaign_not_found')
    }
    const sheet = await ctx.app.inject({
      method: 'GET',
      url: `/api/characters/${p1Char}/sheet`,
      headers: authHeaders(outTok),
    })
    expect(sheet.statusCode).toBe(404)
    expect(sheet.json().error).toBe('not_found')
  })

  it('jogador recebe 403 forbidden nas mutacoes de GM', async () => {
    const cases = [
      ['POST', `/api/campaigns/${campaignId}/invites`, {}],
      ['GET', `/api/campaigns/${campaignId}/invites`],
      ['PATCH', `/api/campaigns/${campaignId}`, { name: 'X' }],
      ['DELETE', `/api/campaigns/${campaignId}`],
      ['POST', `/api/campaigns/${campaignId}/notes`, { title: 'T', visibility: 'gm_only' }],
      ['POST', `/api/campaigns/${campaignId}/sessions`, { title: 'S', date: '2026-12-29' }],
      ['POST', `/api/campaigns/${campaignId}/handouts`, { noteId: gmChar }],
      ['POST', `/api/campaigns/${campaignId}/combat`, { title: 'C' }],
      ['POST', `/api/campaigns/${campaignId}/combat/advance`, {}],
      ['POST', `/api/campaigns/${campaignId}/combat/skip-turn`, {}],
      ['GET', `/api/campaigns/${campaignId}/export`],
      ['POST', `/api/campaigns/${campaignId}/characters/${p1Char}/death-state`, { mark: 'stable' }],
      ['POST', `/api/campaigns/${campaignId}/members/${p1.id}/password-reset`, {}],
    ]
    for (const [method, url, payload] of cases) {
      const res = await ctx.app.inject({
        method,
        url,
        headers: payload ? jsonHeaders(p1Tok) : authHeaders(p1Tok),
        ...(payload ? { payload } : {}),
      })
      expect(res.statusCode, `${method} ${url}`).toBe(403)
      expect(res.json().error).toBe('forbidden')
    }
    const statblocks = await ctx.app.inject({
      method: 'GET',
      url: '/api/statblocks',
      headers: authHeaders(p1Tok),
    })
    expect(statblocks.statusCode).toBe(403)
  })

  it('jogador nao gerencia ficha de outro; dono gerencia a propria', async () => {
    const patchOther = await ctx.app.inject({
      method: 'PATCH',
      url: `/api/characters/${p1Char}`,
      headers: jsonHeaders(p2Tok),
      payload: { name: 'Hackeado' },
    })
    expect(patchOther.statusCode).toBe(404)
    const patchOwn = await ctx.app.inject({
      method: 'PATCH',
      url: `/api/characters/${p1Char}`,
      headers: jsonHeaders(p1Tok),
      payload: { name: 'Lira Nova' },
    })
    expect(patchOwn.statusCode).toBe(200)
    expect(patchOwn.json().character.name).toBe('Lira Nova')
    const gmPatch = await ctx.app.inject({
      method: 'PATCH',
      url: `/api/characters/${p1Char}`,
      headers: jsonHeaders(gmTok),
      payload: { name: 'Lira' },
    })
    expect(gmPatch.statusCode).toBe(200)
  })

  it('sussurro: so GM<->jogador; terceiros nao leem (historico HTTP)', async () => {
    // jogador -> jogador: 403
    const p2p = await ctx.app.inject({
      method: 'POST',
      url: `/api/campaigns/${campaignId}/whispers`,
      headers: jsonHeaders(p1Tok),
      payload: { body: 'segredo', recipientUserId: p2.id },
    })
    expect(p2p.statusCode).toBe(403)
    // auto-sussurro: 400
    const self = await ctx.app.inject({
      method: 'POST',
      url: `/api/campaigns/${campaignId}/whispers`,
      headers: jsonHeaders(p1Tok),
      payload: { body: 'eu', recipientUserId: p1.id },
    })
    expect(self.statusCode).toBe(400)
    // GM -> p1: 201
    const gmToP1 = await ctx.app.inject({
      method: 'POST',
      url: `/api/campaigns/${campaignId}/whispers`,
      headers: jsonHeaders(gmTok),
      payload: { body: 'sussurro do mestre', recipientUserId: p1.id },
    })
    expect(gmToP1.statusCode).toBe(201)
    // p1 -> GM: 201
    const p1ToGm = await ctx.app.inject({
      method: 'POST',
      url: `/api/campaigns/${campaignId}/whispers`,
      headers: jsonHeaders(p1Tok),
      payload: { body: 'resposta do jogador', recipientUserId: gm.id },
    })
    expect(p1ToGm.statusCode).toBe(201)

    const get = async (token) =>
      (
        await ctx.app.inject({
          method: 'GET',
          url: `/api/campaigns/${campaignId}/events?limit=200`,
          headers: authHeaders(token),
        })
      ).json().events

    const gmEvents = await get(gmTok)
    const p1Events = await get(p1Tok)
    const p2Events = await get(p2Tok)

    expect(gmEvents.some((e) => e.id === gmToP1.json().event.id)).toBe(true)
    expect(gmEvents.some((e) => e.id === p1ToGm.json().event.id)).toBe(true)
    expect(p1Events.some((e) => e.id === gmToP1.json().event.id)).toBe(true)
    expect(p1Events.some((e) => e.id === p1ToGm.json().event.id)).toBe(true)
    // terceiro (p2) nao ve nenhum dos dois
    expect(p2Events.some((e) => e.id === gmToP1.json().event.id)).toBe(false)
    expect(p2Events.some((e) => e.id === p1ToGm.json().event.id)).toBe(false)
    for (const event of p2Events) {
      if (event.visibility === 'whisper') {
        expect(event.actor.id === p2.id || event.payload.recipientUserId === p2.id).toBe(true)
      }
    }
  })

  it('rolagem privada (visibility gm): so GM ve no historico; jogador nao pode criar', async () => {
    const playerPrivate = await ctx.app.inject({
      method: 'POST',
      url: `/api/campaigns/${campaignId}/rolls`,
      headers: jsonHeaders(p1Tok),
      payload: { expression: '1d20', visibility: 'gm' },
    })
    expect(playerPrivate.statusCode).toBe(403)
    const gmPrivate = await ctx.app.inject({
      method: 'POST',
      url: `/api/campaigns/${campaignId}/rolls`,
      headers: jsonHeaders(gmTok),
      payload: { expression: '1d20', visibility: 'gm' },
    })
    expect(gmPrivate.statusCode).toBe(201)
    const eventId = gmPrivate.json().event.id
    const playerEvents = (
      await ctx.app.inject({
        method: 'GET',
        url: `/api/campaigns/${campaignId}/events?limit=200`,
        headers: authHeaders(p1Tok),
      })
    ).json().events
    const gmEvents = (
      await ctx.app.inject({
        method: 'GET',
        url: `/api/campaigns/${campaignId}/events?limit=200`,
        headers: authHeaders(gmTok),
      })
    ).json().events
    expect(playerEvents.some((e) => e.id === eventId)).toBe(false)
    expect(gmEvents.some((e) => e.id === eventId)).toBe(true)
  })

  it('notas gm_only: nao aparecem para jogador; handout de gm_only chega com excerpt vazio', async () => {
    const secret = await ctx.app.inject({
      method: 'POST',
      url: `/api/campaigns/${campaignId}/notes`,
      headers: jsonHeaders(gmTok),
      payload: {
        title: 'Segredo do mestre',
        body: 'O chanceler e o traidor que mora na torre norte.',
        visibility: 'gm_only',
      },
    })
    expect(secret.statusCode).toBe(201)
    const secretId = secret.json().note.id

    const pub = await ctx.app.inject({
      method: 'POST',
      url: `/api/campaigns/${campaignId}/notes`,
      headers: jsonHeaders(gmTok),
      payload: { title: 'Mapa da regiao', body: 'A estrada real vai para o leste.', visibility: 'public' },
    })
    expect(pub.statusCode).toBe(201)
    expect(pub.json().event?.type).toBe('note')
    expect(pub.json().event?.payload).not.toHaveProperty('body')

    const list = await ctx.app.inject({
      method: 'GET',
      url: `/api/campaigns/${campaignId}/notes`,
      headers: authHeaders(p1Tok),
    })
    expect(list.statusCode).toBe(200)
    expect(list.json().notes.map((n) => n.title)).toEqual(['Mapa da regiao'])

    const direct = await ctx.app.inject({
      method: 'GET',
      url: `/api/campaigns/${campaignId}/notes/${secretId}`,
      headers: authHeaders(p1Tok),
    })
    expect(direct.statusCode).toBe(404)

    const handout = await ctx.app.inject({
      method: 'POST',
      url: `/api/campaigns/${campaignId}/handouts`,
      headers: jsonHeaders(gmTok),
      payload: { noteId: secretId },
    })
    expect(handout.statusCode).toBe(201)
    const handoutId = handout.json().event.id

    const gmEvents = (
      await ctx.app.inject({
        method: 'GET',
        url: `/api/campaigns/${campaignId}/events?limit=200`,
        headers: authHeaders(gmTok),
      })
    ).json().events
    const playerEvents = (
      await ctx.app.inject({
        method: 'GET',
        url: `/api/campaigns/${campaignId}/events?limit=200`,
        headers: authHeaders(p1Tok),
      })
    ).json().events
    const gmHandout = gmEvents.find((e) => e.id === handoutId)
    const playerHandout = playerEvents.find((e) => e.id === handoutId)
    expect(gmHandout.payload.excerpt).toContain('chanceler')
    expect(playerHandout.payload.excerpt).toBe('')
    expect(playerHandout.payload.title).toBe('Segredo do mestre')
    expect(JSON.stringify(playerEvents)).not.toContain('traidor que mora')
  })

  it('privateNotes de NPC nunca sai da biblioteca do GM nem em share/projecao', async () => {
    const created = await ctx.app.inject({
      method: 'POST',
      url: '/api/statblocks',
      headers: jsonHeaders(gmTok),
      payload: { ...defaultStatblock('Capitao'), privateNotes: 'SEGREDO-ABSOLUTO-DO-MESTRE' },
    })
    expect(created.statusCode).toBe(201)
    const statblockId = created.json().statblock.id

    const shareBad = await ctx.app.inject({
      method: 'PUT',
      url: `/api/campaigns/${campaignId}/statblocks/${statblockId}/share`,
      headers: jsonHeaders(gmTok),
      payload: { fields: ['privateNotes'] },
    })
    expect(shareBad.statusCode).toBe(400)

    const share = await ctx.app.inject({
      method: 'PUT',
      url: `/api/campaigns/${campaignId}/statblocks/${statblockId}/share`,
      headers: jsonHeaders(gmTok),
      payload: { fields: ['ac', 'hp'] },
    })
    expect(share.statusCode).toBe(200)

    const list = await ctx.app.inject({
      method: 'GET',
      url: `/api/campaigns/${campaignId}/statblocks`,
      headers: authHeaders(p1Tok),
    })
    expect(list.statusCode).toBe(200)
    expect(list.body).not.toContain('SEGREDO-ABSOLUTO-DO-MESTRE')
    expect(JSON.stringify(list.json())).not.toContain('privateNotes')
  })

  it('eventos: paginacao tail/after e validacao de query', async () => {
    const tail = await ctx.app.inject({
      method: 'GET',
      url: `/api/campaigns/${campaignId}/events?tail=1&limit=2`,
      headers: authHeaders(p1Tok),
    })
    expect(tail.statusCode).toBe(200)
    const tailBody = tail.json()
    expect(tailBody.events.length).toBeLessThanOrEqual(2)
    expect(typeof tailBody.hasMore).toBe('boolean')
    expect(tailBody.lastSeq).toBeGreaterThan(0)

    const after = await ctx.app.inject({
      method: 'GET',
      url: `/api/campaigns/${campaignId}/events?after=${tailBody.lastSeq - 1}&limit=50`,
      headers: authHeaders(p1Tok),
    })
    expect(after.statusCode).toBe(200)
    expect(after.json().events.every((e) => e.id > tailBody.lastSeq - 1)).toBe(true)

    const invalid = await ctx.app.inject({
      method: 'GET',
      url: `/api/campaigns/${campaignId}/events?tail=1&after=1`,
      headers: authHeaders(p1Tok),
    })
    expect(invalid.statusCode).toBe(400)
    expect(invalid.json().error).toBe('invalid_input')
  })
})
