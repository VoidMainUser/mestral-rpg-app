import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import {
  authHeaders,
  createTestContext,
  jsonHeaders,
  seedCampaign,
  seedUser,
  sessionFor,
} from './helpers.js'

describe('rolagem com autoridade do servidor', () => {
  let ctx
  let gmTok, p1Tok
  let campaignId
  const rngQueue = []

  beforeAll(async () => {
    ctx = await createTestContext({
      rng: (sides) => {
        const value = rngQueue.length > 0 ? rngQueue.shift() : 10
        return Math.min(sides, Math.max(1, value))
      },
    })
    const gm = seedUser(ctx.db, { name: 'GM' })
    const p1 = seedUser(ctx.db, { name: 'P1' })
    gmTok = sessionFor(ctx.db, gm.id).token
    p1Tok = sessionFor(ctx.db, p1.id).token
    campaignId = seedCampaign(ctx.db, { gmId: gm.id, players: [p1] })
  })

  afterAll(async () => {
    await ctx.cleanup()
  })

  beforeEach(() => {
    rngQueue.length = 0
  })

  const roll = (token, payload, extraHeaders = {}) =>
    ctx.app.inject({
      method: 'POST',
      url: `/api/campaigns/${campaignId}/rolls`,
      headers: jsonHeaders(token, extraHeaders),
      payload,
    })

  it('1d20 deterministico: total e DTO do evento roll com dc', async () => {
    rngQueue.push(13)
    const res = await roll(p1Tok, { expression: '1d20', dc: 12 })
    expect(res.statusCode).toBe(201)
    const { roll: dto, event } = res.json()
    expect(dto.expression).toBe('1d20')
    expect(dto.result.total).toBe(13)
    expect(dto.dc).toBe(12)
    expect(dto.visibility).toBe('public')
    expect(event.type).toBe('roll')
    expect(event.visibility).toBe('public')
    expect(event.payload.dc).toBe(12)
    expect(event.payload.rollId).toBe(dto.id)
  })

  it('vantagem 2d20kh1 e desvantagem 2d20kl1: kept marca o dado mantido', async () => {
    rngQueue.push(5, 18)
    const adv = await roll(p1Tok, { expression: '2d20kh1' })
    expect(adv.statusCode).toBe(201)
    const advResult = adv.json().roll.result
    expect(advResult.groups[0].keep).toBe('kh')
    expect(advResult.groups[0].dice.map((d) => d.kept)).toEqual([false, true])
    expect(advResult.total).toBe(18)

    rngQueue.push(19, 2)
    const dis = await roll(p1Tok, { expression: '2d20kl1' })
    expect(dis.statusCode).toBe(201)
    const disResult = dis.json().roll.result
    expect(disResult.groups[0].keep).toBe('kl')
    expect(disResult.groups[0].dice.map((d) => d.kept)).toEqual([false, true])
    expect(disResult.total).toBe(2)
  })

  it('sem dc: payload nao tem a chave dc; dc null equivale a ausente', async () => {
    rngQueue.push(7)
    const res = await roll(p1Tok, { expression: '1d20', dc: null })
    expect(res.statusCode).toBe(201)
    expect(res.json().roll).not.toHaveProperty('dc')
    expect(res.json().event.payload).not.toHaveProperty('dc')
  })

  it('idempotencia: mesmo requestId devolve 200 com o mesmo roll/evento, sem novo evento', async () => {
    rngQueue.push(11)
    const first = await roll(p1Tok, { expression: '1d20', requestId: 'roll-idem-1' })
    expect(first.statusCode).toBe(201)
    const eventId = first.json().event.id
    const countBefore = ctx.db
      .prepare("SELECT COUNT(*) AS n FROM events WHERE campaign_id = ? AND type = 'roll'")
      .get(campaignId).n
    // nao consome rng no retry
    const second = await roll(p1Tok, { expression: '1d20', requestId: 'roll-idem-1' })
    expect(second.statusCode).toBe(200)
    expect(second.json().roll.id).toBe(first.json().roll.id)
    expect(second.json().event.id).toBe(eventId)
    const countAfter = ctx.db
      .prepare("SELECT COUNT(*) AS n FROM events WHERE campaign_id = ? AND type = 'roll'")
      .get(campaignId).n
    expect(countAfter).toBe(countBefore)
  })

  it('requestId via header x-request-id tambem e idempotente', async () => {
    rngQueue.push(9)
    const first = await roll(p1Tok, { expression: '1d20' }, { 'x-request-id': 'hdr-roll-1' })
    expect(first.statusCode).toBe(201)
    const second = await roll(p1Tok, { expression: '1d20' }, { 'x-request-id': 'hdr-roll-1' })
    expect(second.statusCode).toBe(200)
    expect(second.json().roll.id).toBe(first.json().roll.id)
  })

  it('notacao invalida -> 400 invalid_notation; chave extra (mode) -> 400 invalid_input', async () => {
    const invalid = await roll(p1Tok, { expression: '2d7' })
    expect(invalid.statusCode).toBe(400)
    expect(invalid.json().error).toBe('invalid_notation')

    const extra = await roll(p1Tok, { expression: '1d20', mode: 'advantage' })
    expect(extra.statusCode).toBe(400)
    expect(extra.json().error).toBe('invalid_input')

    const dcOut = await roll(p1Tok, { expression: '1d20', dc: 101 })
    expect(dcOut.statusCode).toBe(400)
    expect(dcOut.json().error).toBe('invalid_input')

    const empty = await roll(p1Tok, { expression: '' })
    expect(empty.statusCode).toBe(400)
  })

  it('rolagem privada: jogador recebe 403; GM cria visibility gm e privada e idempotente', async () => {
    const forbidden = await roll(p1Tok, { expression: '1d20', visibility: 'gm' })
    expect(forbidden.statusCode).toBe(403)
    expect(forbidden.json().error).toBe('forbidden')

    rngQueue.push(15)
    const priv = await roll(gmTok, { expression: '1d20', visibility: 'gm', requestId: 'priv-1' })
    expect(priv.statusCode).toBe(201)
    expect(priv.json().roll.visibility).toBe('gm')
    expect(priv.json().event.visibility).toBe('gm')
    const retry = await roll(gmTok, { expression: '1d20', visibility: 'gm', requestId: 'priv-1' })
    expect(retry.statusCode).toBe(200)
    expect(retry.json().event.id).toBe(priv.json().event.id)
  })

  it('sem sessao -> 401', async () => {
    const res = await ctx.app.inject({
      method: 'POST',
      url: `/api/campaigns/${campaignId}/rolls`,
      headers: { 'content-type': 'application/json' },
      payload: { expression: '1d20' },
    })
    expect(res.statusCode).toBe(401)
    expect(res.json().error).toBe('unauthorized')
  })
})
