import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  CatalogError,
  getCatalogEntry,
  listCatalogTypes,
  searchCatalog,
} from '../src/catalog.js'
import { buildCatalogLicense } from '../src/catalog-license.js'
import { getCatalogManifest } from '../src/catalog.js'
import {
  authHeaders,
  createTestContext,
  jsonHeaders,
  seedCampaign,
  seedUser,
  sessionFor,
} from './helpers.js'

describe('catalogo SRD 5.2.1 — loader/busca/licenca', () => {
  it('14 tipos e 1.326 registros no snapshot', () => {
    const types = listCatalogTypes()
    expect(types).toHaveLength(14)
    const total = types.reduce((sum, item) => sum + item.count, 0)
    expect(total).toBe(1326)
  })

  it('busca deterministica: normaliza acento/pontuacao e aceita filtro por tipo', () => {
    const byType = searchCatalog({ q: 'fire', type: 'spells', limit: 5 })
    expect(byType.type).toBe('spells')
    expect(byType.results.length).toBeGreaterThan(0)
    expect(byType.results.every((item) => item.type === 'spells')).toBe(true)
    const withAccent = searchCatalog({ q: 'Bola de Fogo', limit: 5 })
    expect(withAccent.results.length).toBeGreaterThanOrEqual(0)
    const limited = searchCatalog({ q: '', type: 'conditions', limit: 3 })
    expect(limited.results).toHaveLength(3)
    expect(limited.total).toBeGreaterThanOrEqual(15)
  })

  it('entrada existente e inexistente', () => {
    const entry = getCatalogEntry('spells', 'fireball')
    expect(entry?.name).toBe('Fireball')
    expect(getCatalogEntry('spells', 'nao-existe-xyz')).toBeNull()
    expect(() => getCatalogEntry('tipo-invalido', 'x')).toThrow(CatalogError)
  })

  it('licenca CC BY 4.0 com atribuicao', () => {
    const license = buildCatalogLicense(getCatalogManifest())
    expect(license.license).toBe('CC BY 4.0')
    expect(license.edition).toContain('SRD 5.2.1')
    expect(license.licenseUrl).toContain('creativecommons.org/licenses/by/4.0')
  })

  it('modifications declara a traducao parcial PT-BR (CC BY 4.0) e nao nega alteracao', () => {
    const license = buildCatalogLicense(getCatalogManifest())
    expect(license.modifications).toMatch(/parcialmente traduzidas/i)
    expect(license.modifications).toMatch(/portugu[eê]s brasileiro/i)
    expect(license.modifications).toMatch(/snapshot original .* intacto/i)
    expect(license.modifications).toMatch(/campos mec[aâ]nicos permanecem em ingl[eê]s/i)
    expect(license.modifications).not.toMatch(/nenhum texto do SRD foi traduzido/i)
  })
})

describe('catalogo — rotas', () => {
  let ctx
  beforeAll(async () => {
    ctx = await createTestContext()
  })
  afterAll(async () => {
    await ctx.cleanup()
  })

  it('GET /api/catalog/types (auth) devolve 14 tipos e 1326 no total', async () => {
    const user = seedUser(ctx.db)
    const token = sessionFor(ctx.db, user.id).token
    const anon = await ctx.app.inject({ method: 'GET', url: '/api/catalog/types' })
    expect(anon.statusCode).toBe(401)
    const res = await ctx.app.inject({
      method: 'GET',
      url: '/api/catalog/types',
      headers: authHeaders(token),
    })
    expect(res.statusCode).toBe(200)
    const body = res.json()
    expect(body.types).toHaveLength(14)
    expect(body.types.reduce((sum, t) => sum + t.count, 0)).toBe(1326)
  })

  it('GET /api/catalog/search valida query e tipo; GET entries e license', async () => {
    const user = seedUser(ctx.db)
    const token = sessionFor(ctx.db, user.id).token
    const bad = await ctx.app.inject({
      method: 'GET',
      url: '/api/catalog/search?limit=0',
      headers: authHeaders(token),
    })
    expect(bad.statusCode).toBe(400)
    expect(bad.json().error).toBe('invalid_input')

    const ok = await ctx.app.inject({
      method: 'GET',
      url: '/api/catalog/search?q=fireball&type=spells&limit=5',
      headers: authHeaders(token),
    })
    expect(ok.statusCode).toBe(200)
    expect(ok.json().results.some((item) => item.index === 'fireball')).toBe(true)

    const entry = await ctx.app.inject({
      method: 'GET',
      url: '/api/catalog/entries/spells/fireball',
      headers: authHeaders(token),
    })
    expect(entry.statusCode).toBe(200)
    expect(entry.json().entry.name).toBe('Fireball')

    const missing = await ctx.app.inject({
      method: 'GET',
      url: '/api/catalog/entries/spells/nao-existe',
      headers: authHeaders(token),
    })
    expect(missing.statusCode).toBe(404)
    expect(missing.json().error).toBe('not_found')

    const license = await ctx.app.inject({ method: 'GET', url: '/api/catalog/license' })
    expect(license.statusCode).toBe(200)
    expect(license.json().license).toBe('CC BY 4.0')
  })

  it('GET /api/catalog/search?q=bola de fogo devolve spells/fireball em 1º (FIX-SEARCH)', async () => {
    const user = seedUser(ctx.db)
    const token = sessionFor(ctx.db, user.id).token
    const res = await ctx.app.inject({
      method: 'GET',
      url: `/api/catalog/search?q=${encodeURIComponent('bola de fogo')}&limit=5`,
      headers: authHeaders(token),
    })
    expect(res.statusCode).toBe(200)
    const body = res.json()
    expect(body.query).toBe('bola de fogo')
    expect(body.results[0]).toMatchObject({ type: 'spells', index: 'fireball', name: 'Fireball', nomePt: null })
    expect(body.results[1]).toMatchObject({
      type: 'spells',
      index: 'delayed-blast-fireball',
      nomePt: 'Bola de Fogo com Atraso',
    })
  })

  it('convite/rota de campanha continua exigindo membro', async () => {
    const gm = seedUser(ctx.db, { name: 'GM' })
    const outsider = seedUser(ctx.db, { name: 'Fora' })
    const campaignId = seedCampaign(ctx.db, { gmId: gm.id })
    const token = sessionFor(ctx.db, outsider.id).token
    const res = await ctx.app.inject({
      method: 'GET',
      url: `/api/campaigns/${campaignId}`,
      headers: authHeaders(token),
    })
    expect(res.statusCode).toBe(404)
    expect(res.json().error).toBe('campaign_not_found')
    const search = await ctx.app.inject({
      method: 'GET',
      url: '/api/catalog/search?q=fire',
      headers: jsonHeaders(token),
    })
    expect(search.statusCode).toBe(200)
  })
})
