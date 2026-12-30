import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { storeUpload } from '../src/uploads.js'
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

const PNG_BYTES = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4,
  0x89, 0x00, 0x00, 0x00, 0x0a, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9c, 0x63, 0x00, 0x01, 0x00, 0x00,
  0x05, 0x00, 0x01, 0x0d, 0x0a, 0x2d, 0xb4, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae,
  0x42, 0x60, 0x82,
])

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

    // S-04/BF: import NÃO cria memberships para terceiros (p1 continua fora)
    const p1Membership = ctx.db
      .prepare('SELECT role FROM memberships WHERE campaign_id = ? AND user_id = ?')
      .get(body.campaign.id, p1.id)
    expect(p1Membership).toBeUndefined()
    const allMembers = ctx.db
      .prepare('SELECT user_id AS userId FROM memberships WHERE campaign_id = ?')
      .all(body.campaign.id)
    expect(allMembers).toEqual([{ userId: outsider.id }])
    // summary não serve de oráculo: members sempre 0, ignorados = total do arquivo
    expect(body.summary.members).toBe(0)
    expect(body.summary.membersIgnored).toBe(exported.members.length)
    // personagens de e-mails de terceiros ficam com o importador
    const importedChar = ctx.db
      .prepare('SELECT owner_user_id AS ownerUserId FROM characters WHERE campaign_id = ?')
      .get(body.campaign.id)
    expect(importedChar.ownerUserId).toBe(outsider.id)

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

  it('F7/BF: export com evento death_save reimporta (201) e payload invalido -> 400', async () => {
    const dyingChar = seedCharacter(ctx.db, {
      campaignId,
      ownerUserId: p1.id,
      name: 'Caida',
      sheet: sheetWithHp({ hp: { current: 0 } }),
    })
    const deathSave = await ctx.app.inject({
      method: 'POST',
      url: `/api/campaigns/${campaignId}/characters/${dyingChar}/death-save`,
      headers: jsonHeaders(p1Tok),
      payload: {},
    })
    expect(deathSave.statusCode).toBe(201)
    expect(deathSave.json().event.type).toBe('death_save')

    const exported = (
      await ctx.app.inject({
        method: 'GET',
        url: `/api/campaigns/${campaignId}/export`,
        headers: authHeaders(gmTok),
      })
    ).json()
    const deathEvents = exported.events.filter((e) => e.type === 'death_save')
    expect(deathEvents.length).toBeGreaterThan(0)
    expect(deathEvents[0].payload.characterName).toBe('Caida')

    const importer = seedUser(ctx.db, { name: 'Importador F7' })
    const impTok = sessionFor(ctx.db, importer.id).token
    const imported = await ctx.app.inject({
      method: 'POST',
      url: '/api/campaigns/import',
      headers: jsonHeaders(impTok),
      payload: exported,
    })
    expect(imported.statusCode).toBe(201)
    const newCampaignId = imported.json().campaign.id
    const row = ctx.db
      .prepare(
        "SELECT payload_json AS payload FROM events WHERE campaign_id = ? AND type = 'death_save'",
      )
      .get(newCampaignId)
    expect(JSON.parse(row.payload).characterName).toBe('Caida')

    // payload mínimo do death_save é validado
    const broken = JSON.parse(JSON.stringify(exported))
    delete broken.events.find((e) => e.type === 'death_save').payload.characterId
    const bad = await ctx.app.inject({
      method: 'POST',
      url: '/api/campaigns/import',
      headers: jsonHeaders(impTok),
      payload: broken,
    })
    expect(bad.statusCode).toBe(400)
    expect(bad.json().error).toBe('invalid_input')
  })

  it('S-10/BF: import só resolve retrato de upload de campanha em que o importador é GM/criador', async () => {
    const portraitChar = seedCharacter(ctx.db, {
      campaignId,
      ownerUserId: p1.id,
      name: 'Com Retrato',
    })
    const upload = storeUpload({
      db: ctx.db,
      config: ctx.config,
      campaignId,
      characterId: portraitChar,
      userId: p1.id,
      buffer: PNG_BYTES,
      filename: 'retrato.png',
      mimetype: 'image/png',
    })
    const exported = (
      await ctx.app.inject({
        method: 'GET',
        url: `/api/campaigns/${campaignId}/export`,
        headers: authHeaders(gmTok),
      })
    ).json()
    const charExport = exported.characters.find((c) => c.name === 'Com Retrato')
    expect(charExport.portrait).toEqual({
      mime: 'image/png',
      size: upload.size,
      sha256: upload.sha256,
    })

    // quem não é membro/GM da campanha de origem não copia o arquivo
    const thief = seedUser(ctx.db, { name: 'Ladrao' })
    const thiefTok = sessionFor(ctx.db, thief.id).token
    const stolen = await ctx.app.inject({
      method: 'POST',
      url: '/api/campaigns/import',
      headers: jsonHeaders(thiefTok),
      payload: exported,
    })
    expect(stolen.statusCode).toBe(201)
    expect(stolen.json().summary.portraits).toBe(0)
    const thiefChar = ctx.db
      .prepare(
        "SELECT portrait_upload_id AS portraitUploadId FROM characters WHERE campaign_id = ? AND name = 'Com Retrato'",
      )
      .get(stolen.json().campaign.id)
    expect(thiefChar.portraitUploadId).toBeNull()

    // o GM dono da campanha de origem importando o próprio export resolve o upload
    const own = await ctx.app.inject({
      method: 'POST',
      url: '/api/campaigns/import',
      headers: jsonHeaders(gmTok),
      payload: exported,
    })
    expect(own.statusCode).toBe(201)
    expect(own.json().summary.portraits).toBe(1)
    expect(own.json().summary.members).toBe(0)
  })
})
