import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { legacyCampaignImportKey } from '../src/transfer/import.js'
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

// FIX-RT (BETA-RT-02): reimportar o mesmo export não pode duplicar a campanha.
// O export regenerado muda `exportedAt` a cada GET /export; a chave de dedup
// precisa ignorar esse metadado volátil (e só ele).
describe('FIX-RT (BETA-RT-02): dedup no reimport de export', () => {
  let ctx
  let gm, contaA, contaB, contaC
  let gmTok, contaATok, contaBTok, contaCTok
  let campaignId
  let exportado
  let importadaPorA

  beforeAll(async () => {
    ctx = await createTestContext()
    gm = seedUser(ctx.db, { name: 'Mestre RT' })
    contaA = seedUser(ctx.db, { name: 'Importador A' })
    contaB = seedUser(ctx.db, { name: 'Importador B' })
    contaC = seedUser(ctx.db, { name: 'Importador C' })
    gmTok = sessionFor(ctx.db, gm.id).token
    contaATok = sessionFor(ctx.db, contaA.id).token
    contaBTok = sessionFor(ctx.db, contaB.id).token
    contaCTok = sessionFor(ctx.db, contaC.id).token
    campaignId = seedCampaign(ctx.db, { name: 'Mesa BETA-RT', gmId: gm.id })
    seedCharacter(ctx.db, {
      campaignId,
      ownerUserId: gm.id,
      name: 'Kael-RT',
      sheet: sheetWithHp({ hp: { current: 7 } }),
    })

    const res = await ctx.app.inject({
      method: 'GET',
      url: `/api/campaigns/${campaignId}/export`,
      headers: authHeaders(gmTok),
    })
    expect(res.statusCode).toBe(200)
    exportado = res.json()
  })

  afterAll(async () => {
    await ctx.cleanup()
  })

  const importar = (payload, token) =>
    ctx.app.inject({
      method: 'POST',
      url: '/api/campaigns/import',
      headers: jsonHeaders(token),
      payload,
    })

  const exportar = (id) =>
    ctx.app.inject({
      method: 'GET',
      url: `/api/campaigns/${id}/export`,
      headers: authHeaders(gmTok),
    })

  // `request_id` com prefixo `import-` identifica campanha criada por import.
  const contarImportadas = (userId) =>
    ctx.db
      .prepare(
        `SELECT COUNT(*) AS n FROM campaigns c
         JOIN memberships m ON m.campaign_id = c.id AND m.user_id = ?
         WHERE c.request_id LIKE 'import-%'`,
      )
      .get(userId).n

  it('(a) reexportar a mesma campanha (exportedAt novo) e reimportar não duplica (200 deduped)', async () => {
    const primeiro = await importar(exportado, contaATok)
    expect(primeiro.statusCode).toBe(201)
    importadaPorA = primeiro.json().campaign.id

    // Reexport: mesmo conteúdo da campanha, envelope com exportedAt novo —
    // exatamente o que cada GET /export produz.
    const reexportado = {
      ...exportado,
      exportedAt: new Date(Date.parse(exportado.exportedAt) + 60_000).toISOString(),
    }
    expect(reexportado.exportedAt).not.toBe(exportado.exportedAt)

    const segundo = await importar(reexportado, contaATok)
    expect(segundo.statusCode).toBe(200)
    expect(segundo.json()).toEqual({ campaignId: importadaPorA, deduped: true })
    expect(contarImportadas(contaA.id)).toBe(1)

    // O arquivo congelado (byte-idêntico) continua deduplicando também.
    const terceiro = await importar(exportado, contaATok)
    expect(terceiro.statusCode).toBe(200)
    expect(terceiro.json()).toEqual({ campaignId: importadaPorA, deduped: true })
    expect(contarImportadas(contaA.id)).toBe(1)
  })

  it('(b) dois exports de conteúdo diferente criam duas campanhas', async () => {
    const outraCampanha = seedCampaign(ctx.db, { name: 'Mesa BETA-RT Outra', gmId: gm.id })
    seedCharacter(ctx.db, {
      campaignId: outraCampanha,
      ownerUserId: gm.id,
      name: 'Outro Herói',
      sheet: sheetWithHp({ hp: { current: 3 } }),
    })
    const exportOutro = (await exportar(outraCampanha)).json()

    const importada = await importar(exportOutro, contaATok)
    expect(importada.statusCode).toBe(201)
    expect(importada.json().campaign.id).not.toBe(importadaPorA)
    expect(contarImportadas(contaA.id)).toBe(2)

    // Reimport deste outro export também deduplica no seu próprio id.
    const repetida = await importar(exportOutro, contaATok)
    expect(repetida.statusCode).toBe(200)
    expect(repetida.json()).toEqual({ campaignId: importada.json().campaign.id, deduped: true })
    expect(contarImportadas(contaA.id)).toBe(2)
  })

  it('(c) export reeditado (nome alterado) é conteúdo novo: cria campanha nova (decisão documentada)', async () => {
    const renomeada = await ctx.app.inject({
      method: 'PATCH',
      url: `/api/campaigns/${campaignId}`,
      headers: jsonHeaders(gmTok),
      payload: { name: 'Mesa BETA-RT Renomeada' },
    })
    expect(renomeada.statusCode).toBe(200)
    const exportRenomeado = (await exportar(campaignId)).json()
    expect(exportRenomeado.campaign.name).toBe('Mesa BETA-RT Renomeada')
    expect(exportRenomeado.campaign.updatedAt).not.toBe(exportado.campaign.updatedAt)

    // Decisão: o dedup é por CONTEÚDO. Só o metadado de envelope (`exportedAt`)
    // é ignorado; nome/datas/coleções fazem parte do retrato. Um export
    // reeditado não é o mesmo export e vira uma campanha nova — devolver a
    // importação antiga perderia a edição silenciosamente.
    const nova = await importar(exportRenomeado, contaATok)
    expect(nova.statusCode).toBe(201)
    expect(nova.json().campaign.name).toBe('Mesa BETA-RT Renomeada')
    expect(nova.json().campaign.id).not.toBe(importadaPorA)
    expect(contarImportadas(contaA.id)).toBe(3)

    // Esse novo retrato, reimportado, é idempotente.
    const repetida = await importar(exportRenomeado, contaATok)
    expect(repetida.statusCode).toBe(200)
    expect(repetida.json()).toEqual({ campaignId: nova.json().campaign.id, deduped: true })
    expect(contarImportadas(contaA.id)).toBe(3)
  })

  it('(d) outra conta importando o mesmo arquivo recebe a própria campanha', async () => {
    const daContaB = await importar(exportado, contaBTok)
    expect(daContaB.statusCode).toBe(201)
    const idB = daContaB.json().campaign.id
    expect(idB).not.toBe(importadaPorA)
    expect(contarImportadas(contaB.id)).toBe(1)

    const repetidaB = await importar(exportado, contaBTok)
    expect(repetidaB.statusCode).toBe(200)
    expect(repetidaB.json()).toEqual({ campaignId: idB, deduped: true })
    expect(contarImportadas(contaB.id)).toBe(1)

    // A campanha da conta A não foi tocada.
    expect(contarImportadas(contaA.id)).toBe(3)
  })

  it('(e) chave legada (pré-FIX-RT, com exportedAt) em request_id continua deduplicando', async () => {
    // Simula uma campanha importada ANTES da correção: a chave gravada era o
    // hash do payload inteiro (incluindo exportedAt).
    const exportLegado = {
      ...exportado,
      exportedAt: new Date(Date.parse(exportado.exportedAt) + 120_000).toISOString(),
    }
    const campanhaLegadaId = randomUUID()
    const agora = new Date().toISOString()
    ctx.db
      .prepare(
        `INSERT INTO campaigns (id, name, system, status, created_at, updated_at, request_id)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        campanhaLegadaId,
        exportLegado.campaign.name,
        exportLegado.campaign.system,
        exportLegado.campaign.status,
        agora,
        agora,
        legacyCampaignImportKey(contaC.id, exportLegado),
      )
    ctx.db
      .prepare(
        `INSERT INTO memberships (campaign_id, user_id, role, joined_at) VALUES (?, ?, 'gm', ?)`,
      )
      .run(campanhaLegadaId, contaC.id, agora)

    const repetida = await importar(exportLegado, contaCTok)
    expect(repetida.statusCode).toBe(200)
    expect(repetida.json()).toEqual({ campaignId: campanhaLegadaId, deduped: true })
    expect(contarImportadas(contaC.id)).toBe(1)
  })
})
