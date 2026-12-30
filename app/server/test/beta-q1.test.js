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
import { createUser } from '../src/auth.js'
import { runHousekeeping } from '../src/housekeeping.js'
import { searchCatalog } from '../src/catalog.js'

// Q1 · evidências/regressões dos achados do beta que tocam o servidor.
describe('Q1 beta — achados de servidor/regras/limites', () => {
  let ctx
  let gm
  let gmTok
  let campaignId

  beforeAll(async () => {
    ctx = await createTestContext()
    gm = seedUser(ctx.db, { name: 'Q1 Mestre' })
    gmTok = sessionFor(ctx.db, gm.id).token
    campaignId = seedCampaign(ctx.db, { name: 'Q1 Mesa', gmId: gm.id })
  })

  afterAll(async () => {
    await ctx.cleanup()
  })

  const post = (url, token, payload) =>
    ctx.app.inject({ method: 'POST', url, headers: jsonHeaders(token), payload: payload ?? {} })

  it('BETA-J2-03 evidência: login adicional não revoga sessões; housekeeping preserva sessão ativa; logout revoga só o próprio token', async () => {
    const user = await createUser(ctx.db, {
      email: 'q1-sessao@example.com',
      name: 'Q1 Sessao',
      password: 'senha-forte-123',
    })
    const login = () =>
      ctx.app.inject({
        method: 'POST',
        url: '/api/auth/login',
        payload: { email: user.email, password: 'senha-forte-123' },
      })

    const first = await login()
    expect(first.statusCode).toBe(200)
    const cookie1 = first.headers['set-cookie']
    // cookie de sessão de 30 dias inalterado (atributos conferidos)
    expect(cookie1).toContain('mestral_sid=')
    expect(cookie1).toContain('HttpOnly')
    expect(cookie1).toContain('SameSite=Lax')
    expect(cookie1).toContain('Max-Age=2592000')
    const token1 = /mestral_sid=([^;]+)/.exec(cookie1)?.[1]
    expect(token1).toBeTruthy()

    // 2º login (outra aba/dispositivo) NÃO derruba a sessão anterior
    const second = await login()
    expect(second.statusCode).toBe(200)
    const token2 = /mestral_sid=([^;]+)/.exec(second.headers['set-cookie'])?.[1]
    expect(token2).toBeTruthy()
    expect(token2).not.toBe(token1)

    const me = (token) =>
      ctx.app.inject({ method: 'GET', url: '/api/auth/me', headers: authHeaders(token) })
    expect((await me(token1)).statusCode).toBe(200)
    expect((await me(token2)).statusCode).toBe(200)

    // higiene periódica não expurga sessão ativa
    const hk = runHousekeeping(ctx.db, ctx.config)
    expect(hk.sessionsPurged).toBe(0)
    expect((await me(token1)).statusCode).toBe(200)

    // logout de uma aba revoga APENAS aquela sessão
    const out = await post('/api/auth/logout', token1)
    expect(out.statusCode).toBe(204)
    expect((await me(token1)).statusCode).toBe(401)
    expect((await me(token2)).statusCode).toBe(200)
  })

  it('BETA-J4-01 evidência: from-catalog preserva CA/PV/atributos no DTO da biblioteca (leitura errada é do frontend → Q2)', async () => {
    const res = await post('/api/statblocks/from-catalog', gmTok, { index: 'goblin-warrior' })
    expect(res.statusCode).toBe(201)
    const lib = res.json().statblock
    expect(lib.name).toBe('Goblin Warrior')
    expect(lib.statblock).toMatchObject({ ac: 15, hp: 10, hitDice: '3d6' })
    expect(lib.statblock.abilities).toEqual({ str: 8, dex: 15, con: 10, int: 10, wis: 8, cha: 8 })

    const one = await ctx.app.inject({
      method: 'GET',
      url: `/api/statblocks/${lib.id}`,
      headers: authHeaders(gmTok),
    })
    expect(one.statusCode).toBe(200)
    expect(one.json().statblock.statblock).toMatchObject({ ac: 15, hp: 10 })
  })

  it('BETA-J1-06 evidência: SRD 5.2.1 tem exatamente 4 antecedentes no snapshot (Acolyte/Criminal/Sage/Soldier) — não falta registro', () => {
    const res = searchCatalog({ q: '', type: 'backgrounds', limit: 50 })
    expect(res.total).toBe(4)
    expect(res.results.map((entry) => entry.index).sort()).toEqual([
      'acolyte',
      'criminal',
      'sage',
      'soldier',
    ])
  })

  it('J3-02/J3-04 regras: morto não rola death-save (409 not_dying) e cura > 0 volta consciente por contrato', async () => {
    const charId = seedCharacter(ctx.db, {
      campaignId,
      ownerUserId: gm.id,
      name: 'Q1 Morto',
      sheet: sheetWithHp({ hp: { current: 0, deathSaves: { successes: 0, failures: 3 } } }),
    })
    const save = await post(
      `/api/campaigns/${campaignId}/characters/${charId}/death-save`,
      gmTok,
      {},
    )
    expect(save.statusCode).toBe(409)
    expect(save.json().error).toBe('not_dying')

    const heal = await post(`/api/campaigns/${campaignId}/characters/${charId}/hp`, gmTok, {
      op: 'heal',
      amount: 3,
    })
    expect(heal.statusCode).toBe(200)
    expect(heal.json().sheet.hp.current).toBe(3)
    expect(heal.json().derived.hp.deathState).toBe('conscious')
  })
})
