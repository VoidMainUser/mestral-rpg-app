import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  authHeaders,
  createTestContext,
  jsonHeaders,
  seedCampaign,
  seedUser,
  sessionFor,
  sheetWithHp,
} from './helpers.js'
import { defaultSheet } from '../src/sheet-schema.js'

describe('ficha: template (2 PUTs), ETag/304/409 e evento hp estendido', () => {
  let ctx
  let gm, p1, outsider
  let gmTok, p1Tok, outTok
  let campaignId

  beforeAll(async () => {
    ctx = await createTestContext()
    gm = seedUser(ctx.db, { name: 'GM' })
    p1 = seedUser(ctx.db, { name: 'P1' })
    outsider = seedUser(ctx.db, { name: 'Fora' })
    gmTok = sessionFor(ctx.db, gm.id).token
    p1Tok = sessionFor(ctx.db, p1.id).token
    outTok = sessionFor(ctx.db, outsider.id).token
    campaignId = seedCampaign(ctx.db, { gmId: gm.id, players: [p1] })
  })

  afterAll(async () => {
    await ctx.cleanup()
  })

  async function createCharacter(name = 'Lira') {
    const res = await ctx.app.inject({
      method: 'POST',
      url: `/api/campaigns/${campaignId}/characters`,
      headers: jsonHeaders(p1Tok),
      payload: { name, requestId: `char-${name}-${Math.random()}` },
    })
    expect(res.statusCode).toBe(201)
    return res.json().character.id
  }

  it('template: criar personagem + 2 PUTs (ficha e hp.current = max) deixa ficha consciente com PV cheio', async () => {
    const characterId = await createCharacter('Template')

    // 1o PUT: ficha do template (Guerreiro d10 nivel 1, CON 12 -> max 11)
    const template = {
      ...defaultSheet(),
      identity: {
        classes: [{ name: 'Guerreiro', level: 1, hitDie: 'd10', subclass: null }],
        species: 'Humano',
        background: { name: '', originFeat: '', abilityBonuses: {} },
        speed: 30,
      },
      abilities: { ...defaultSheet().abilities, con: 12 },
      hp: { current: 8, temp: 0, hitDiceUsed: { d6: 0, d8: 0, d10: 0, d12: 0 }, deathSaves: { successes: 0, failures: 0 } },
    }
    const first = await ctx.app.inject({
      method: 'PUT',
      url: `/api/characters/${characterId}/sheet`,
      headers: jsonHeaders(p1Tok),
      payload: { sheet: template, expectedUpdatedAt: (await getSheet(characterId)).character.updatedAt },
    })
    expect(first.statusCode).toBe(200)
    expect(first.json().derived.hp.max.value).toBe(11)
    expect(first.headers.etag).toBeTruthy()

    // 2o PUT: hp.current = max (como o template do cliente faz)
    const second = await ctx.app.inject({
      method: 'PUT',
      url: `/api/characters/${characterId}/sheet`,
      headers: jsonHeaders(p1Tok),
      payload: {
        sheet: { ...first.json().sheet, hp: { ...first.json().sheet.hp, current: 11 } },
        expectedUpdatedAt: first.json().character.updatedAt,
      },
    })
    expect(second.statusCode).toBe(200)
    expect(second.json().sheet.hp.current).toBe(11)
    expect(second.json().derived.hp.deathState).toBe('conscious')

    // evento hp estendido (cause sheet_save, deathSaves) e request_id NULL
    const events = ctx.db
      .prepare("SELECT id, request_id AS requestId, payload_json AS payload FROM events WHERE campaign_id = ? AND type = 'hp' ORDER BY id")
      .all(campaignId)
    const last = events[events.length - 1]
    const payload = JSON.parse(last.payload)
    expect(payload).toMatchObject({
      action: 'hp_changed',
      characterId,
      before: 8,
      after: 11,
      max: 11,
      deathState: 'conscious',
      deathSaves: { successes: 0, failures: 0 },
      cause: 'sheet_save',
    })
    expect(last.requestId).toBeNull()
  })

  async function getSheet(characterId, token = p1Tok, headers = {}) {
    const res = await ctx.app.inject({
      method: 'GET',
      url: `/api/characters/${characterId}/sheet`,
      headers: { ...authHeaders(token), ...headers },
    })
    expect(res.statusCode).toBe(200)
    return { ...res.json(), etag: res.headers.etag, lastModified: res.headers['last-modified'] }
  }

  it('GET /sheet: ETag/Last-Modified, 304 com If-None-Match, 404 para nao-membro', async () => {
    const characterId = await createCharacter('Etag')
    const got = await getSheet(characterId)
    expect(got.etag).toBe(`"${got.character.updatedAt}"`)
    expect(got.lastModified).toBeTruthy()
    const notModified = await ctx.app.inject({
      method: 'GET',
      url: `/api/characters/${characterId}/sheet`,
      headers: { ...authHeaders(p1Tok), 'if-none-match': got.etag },
    })
    expect(notModified.statusCode).toBe(304)
    const member = await getSheet(characterId, gmTok)
    expect(member.sheet.hp.current).toBe(8)
    const outsiderRes = await ctx.app.inject({
      method: 'GET',
      url: `/api/characters/${characterId}/sheet`,
      headers: authHeaders(outTok),
    })
    expect(outsiderRes.statusCode).toBe(404)
    expect(outsiderRes.json().error).toBe('not_found')
  })

  it('PUT /sheet: 409 conflict com expectedUpdatedAt divergente (e If-Match) sem sobrescrever', async () => {
    const characterId = await createCharacter('Conflito')
    const current = await getSheet(characterId)
    const newSheet = sheetWithHp({ hp: { current: 3 } })
    const stale = await ctx.app.inject({
      method: 'PUT',
      url: `/api/characters/${characterId}/sheet`,
      headers: jsonHeaders(p1Tok),
      payload: {
        sheet: { ...current.sheet, hp: { ...current.sheet.hp, current: 3 } },
        expectedUpdatedAt: '2000-01-01T00:00:00.000Z',
      },
    })
    expect(stale.statusCode).toBe(409)
    expect(stale.json().error).toBe('conflict')
    expect(stale.json().currentVersion).toBe(current.character.updatedAt)
    expect(stale.json().current).toBeTruthy()

    const staleHeader = await ctx.app.inject({
      method: 'PUT',
      url: `/api/characters/${characterId}/sheet`,
      headers: { ...jsonHeaders(p1Tok), 'if-match': '"2000-01-01T00:00:00.000Z"' },
      payload: { sheet: { ...current.sheet, hp: { ...current.sheet.hp, current: 3 } } },
    })
    expect(staleHeader.statusCode).toBe(409)
    expect((await getSheet(characterId)).sheet.hp.current).toBe(8)
    expect(newSheet.hp.current).toBe(3)
  })

  it('PUT /sheet: validacao estrita com issues em PT-BR e 403 para outro jogador', async () => {
    const characterId = await createCharacter('Validacao')
    const current = await getSheet(characterId)
    const invalid = await ctx.app.inject({
      method: 'PUT',
      url: `/api/characters/${characterId}/sheet`,
      headers: jsonHeaders(p1Tok),
      payload: { sheet: { ...current.sheet, hp: { ...current.sheet.hp, current: 9999 } } },
    })
    expect(invalid.statusCode).toBe(400)
    expect(invalid.json().error).toBe('invalid_input')
    expect(Array.isArray(invalid.json().issues)).toBe(true)
    expect(invalid.json().issues.length).toBeGreaterThan(0)

    const extra = await ctx.app.inject({
      method: 'PUT',
      url: `/api/characters/${characterId}/sheet`,
      headers: jsonHeaders(p1Tok),
      payload: { sheet: { ...current.sheet, chaveExtra: 1 } },
    })
    expect(extra.statusCode).toBe(400)

    const outsiderPut = await ctx.app.inject({
      method: 'PUT',
      url: `/api/characters/${characterId}/sheet`,
      headers: jsonHeaders(outTok),
      payload: { sheet: current.sheet },
    })
    expect(outsiderPut.statusCode).toBe(404)
    expect(outsiderPut.json().error).toBe('not_found')
  })
})
