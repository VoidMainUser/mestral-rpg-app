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
  let p1Id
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
    p1Id = p1.id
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

  // ---- RL1: rotulo opcional da rolagem (`label`, migracao 015) ----

  it('RL1: com label o evento e o DTO carregam o rotulo; resultado (d20/kept/total/dc) nao muda', async () => {
    rngQueue.push(5, 18)
    const res = await roll(p1Tok, { expression: '2d20kh1', dc: 12, label: 'Furtividade' })
    expect(res.statusCode).toBe(201)
    const { roll: dto, event } = res.json()
    // ADR-0014 intacto: dois d20, kept marca o mantido, total e dc iguais
    expect(dto.result.groups[0].dice.map((d) => d.value)).toEqual([5, 18])
    expect(dto.result.groups[0].dice.map((d) => d.kept)).toEqual([false, true])
    expect(dto.result.total).toBe(18)
    expect(dto.dc).toBe(12)
    expect(event.payload.dc).toBe(12)
    // rotulo
    expect(dto.label).toBe('Furtividade')
    expect(event.payload.label).toBe('Furtividade')
    expect(event.payload.rollId).toBe(dto.id)
    // coluna persistida
    const row = ctx.db.prepare('SELECT label FROM rolls WHERE id = ?').get(dto.id)
    expect(row.label).toBe('Furtividade')
    // feed (GET /events) entrega o mesmo payload com label
    const feed = await ctx.app.inject({
      method: 'GET',
      url: `/api/campaigns/${campaignId}/events?after=${event.id - 1}&limit=50`,
      headers: authHeaders(p1Tok),
    })
    expect(feed.statusCode).toBe(200)
    const feedEvent = feed.json().events.find((e) => e.id === event.id)
    expect(feedEvent.payload.label).toBe('Furtividade')
  })

  it('RL1: sem label (ausente ou null) -> DTO/evento iguais a hoje, sem a chave label', async () => {
    for (const body of [{ expression: '1d20' }, { expression: '1d20', label: null }, { expression: '1d20', label: '' }, { expression: '1d20', label: '   ' }]) {
      rngQueue.push(8)
      const res = await roll(p1Tok, body)
      expect(res.statusCode).toBe(201)
      const { roll: dto, event } = res.json()
      expect(dto).not.toHaveProperty('label')
      expect(event.payload).not.toHaveProperty('label')
      expect(event.payload).not.toHaveProperty('dc')
      expect(ctx.db.prepare('SELECT label FROM rolls WHERE id = ?').get(dto.id).label).toBeNull()
    }
  })

  it('RL1: label sofre strip de CR/LF/TAB/NUL e trim; > 60 apos sanitizar -> 400; nao-string -> 400', async () => {
    rngQueue.push(14)
    const messy = await roll(p1Tok, { expression: '1d20', label: '\t Furti\r\nvidade\0  ' })
    expect(messy.statusCode).toBe(201)
    expect(messy.json().event.payload.label).toBe('Furtividade')
    expect(messy.json().roll.label).toBe('Furtividade')

    // 60 chars exatos = valido (limite inclusivo)
    rngQueue.push(4)
    const sixty = await roll(p1Tok, { expression: '1d20', label: 'a'.repeat(60) })
    expect(sixty.statusCode).toBe(201)
    expect(sixty.json().event.payload.label).toBe('a'.repeat(60))

    // 61 chars -> 400 invalid_input (nao cria evento)
    const before = ctx.db
      .prepare("SELECT COUNT(*) AS n FROM events WHERE campaign_id = ? AND type = 'roll'")
      .get(campaignId).n
    const tooLong = await roll(p1Tok, { expression: '1d20', label: 'a'.repeat(61) })
    expect(tooLong.statusCode).toBe(400)
    expect(tooLong.json().error).toBe('invalid_input')

    const notString = await roll(p1Tok, { expression: '1d20', label: 123 })
    expect(notString.statusCode).toBe(400)
    expect(notString.json().error).toBe('invalid_input')
    const obj = await roll(p1Tok, { expression: '1d20', label: { text: 'x' } })
    expect(obj.statusCode).toBe(400)

    const after = ctx.db
      .prepare("SELECT COUNT(*) AS n FROM events WHERE campaign_id = ? AND type = 'roll'")
      .get(campaignId).n
    expect(after).toBe(before)
  })

  it('RL1: sanitizacao remove bidi/zero-width/C0/DEL/NEL/U+2028-2029 (sonda do RL3); rotulo normal intacto', async () => {
    // Sonda do RL3 (REV22-03): U+2028, U+202E, U+000B, U+007F e U+0085 saem limpos
    rngQueue.push(9)
    const probe = await roll(p1Tok, {
      expression: '1d20',
      label: 'Furti\u2028vidade\u202ebidi\u000bvt\u007fdel\u0085nel',
    })
    expect(probe.statusCode).toBe(201)
    expect(probe.json().event.payload.label).toBe('Furtividadebidivtdelnel')
    expect(probe.json().roll.label).toBe('Furtividadebidivtdelnel')
    expect(ctx.db.prepare('SELECT label FROM rolls WHERE id = ?').get(probe.json().roll.id).label).toBe(
      'Furtividadebidivtdelnel',
    )

    // zero-width (U+200B-U+200F), bidi (U+202A-U+202E, U+2066-U+2069) e C0 nao listados (U+0001, U+001F)
    rngQueue.push(10)
    const invisiveis = await roll(p1Tok, {
      expression: '1d20',
      label: '\u200b\u200c\u200d\u200e\u200fPer\u202a\u202b\u202c\u202d\u202ecep\u2066\u2067\u2068\u2069\u0001\u001fcao',
    })
    expect(invisiveis.statusCode).toBe(201)
    expect(invisiveis.json().event.payload.label).toBe('Percepcao')
    expect(invisiveis.json().roll.label).toBe('Percepcao')

    // caso normal: rotulo comum (com acento e espaco interno) so sofre trim
    rngQueue.push(11)
    const normal = await roll(p1Tok, { expression: '1d20', label: '  Percepção (visão)  ' })
    expect(normal.statusCode).toBe(201)
    expect(normal.json().event.payload.label).toBe('Percepção (visão)')
    expect(normal.json().roll.label).toBe('Percepção (visão)')
  })

  it('RL1: retry idempotente devolve o label persistido (nao depende do corpo do retry)', async () => {
    rngQueue.push(16)
    const first = await roll(p1Tok, { expression: '1d20', label: 'Percepcao', requestId: 'rl1-idem-1' })
    expect(first.statusCode).toBe(201)
    const retry = await roll(p1Tok, { expression: '1d20', requestId: 'rl1-idem-1' })
    expect(retry.statusCode).toBe(200)
    expect(retry.json().roll.id).toBe(first.json().roll.id)
    expect(retry.json().roll.label).toBe('Percepcao')
    expect(retry.json().event.payload.label).toBe('Percepcao')
  })

  it('RL1: rolagem antiga (linha em rolls com label NULL, evento sem label) continua lendo sem label', async () => {
    const now = new Date().toISOString()
    const legacyEvent = ctx.db
      .prepare(
        `INSERT INTO events (campaign_id, type, visibility, actor_user_id, payload_json, created_at)
         VALUES (?, 'roll', 'public', ?, ?, ?)`,
      )
      .run(campaignId, p1Id, JSON.stringify({ rollId: 'legado-1', expression: '1d20', result: { total: 3 }, visibility: 'public' }), now)
    const legacyEventId = Number(legacyEvent.lastInsertRowid)
    ctx.db
      .prepare(
        `INSERT INTO rolls (id, campaign_id, user_id, expression, result_json, visibility, request_id, event_id, created_at)
         VALUES ('legado-1', ?, ?, '1d20', '{"total":3}', 'public', 'rl1-legado-1', ?, ?)`,
      )
      .run(campaignId, p1Id, legacyEventId, now)

    // idempotencia: a linha legada e devolvida como 200, sem a chave label
    const retry = await roll(p1Tok, { expression: '1d20', requestId: 'rl1-legado-1' })
    expect(retry.statusCode).toBe(200)
    expect(retry.json().roll.id).toBe('legado-1')
    expect(retry.json().roll).not.toHaveProperty('label')
    expect(retry.json().roll.result.total).toBe(3)
    expect(retry.json().event.payload).not.toHaveProperty('label')

    // feed continua lendo o evento legado sem label
    const feed = await ctx.app.inject({
      method: 'GET',
      url: `/api/campaigns/${campaignId}/events?limit=200&tail=1`,
      headers: authHeaders(p1Tok),
    })
    expect(feed.statusCode).toBe(200)
    const found = feed.json().events.find((e) => e.id === legacyEventId)
    expect(found.type).toBe('roll')
    expect(found.payload).not.toHaveProperty('label')
  })
})
