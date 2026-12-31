import { existsSync } from 'node:fs'
import { basename, join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  addMember,
  authHeaders,
  createTestContext,
  extractInviteToken,
  jsonHeaders,
  outbox,
  seedCampaign,
  seedCharacter,
  seedUser,
  sessionFor,
} from './helpers.js'
import { getUpload } from '../src/uploads.js'

const PNG_BYTES = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4,
  0x89, 0x00, 0x00, 0x00, 0x0a, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9c, 0x63, 0x00, 0x01, 0x00, 0x00,
  0x05, 0x00, 0x01, 0x0d, 0x0a, 0x2d, 0xb4, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae,
  0x42, 0x60, 0x82,
])

function multipart(field, filename, contentType, buffer) {
  const boundary = `----mestralTest${Date.now()}${Math.random().toString(16).slice(2)}`
  const head = Buffer.from(
    `--${boundary}\r\nContent-Disposition: form-data; name="${field}"; filename="${filename}"\r\nContent-Type: ${contentType}\r\n\r\n`,
  )
  const tail = Buffer.from(`\r\n--${boundary}--\r\n`)
  return {
    payload: Buffer.concat([head, buffer, tail]),
    headers: { 'content-type': `multipart/form-data; boundary=${boundary}` },
  }
}

describe('Fase B: aceite de convite com conta existente (/join) e remocao de retrato', () => {
  let ctx
  let gm, p1, p2, outsider
  let gmTok, p1Tok, p2Tok, outTok
  let campaignId

  beforeAll(async () => {
    ctx = await createTestContext({
      env: { MAIL_FROM: 'Mestral RPG <nao-responda@mestral-rpg.com.br>' },
    })
    gm = seedUser(ctx.db, { name: 'GM' })
    p1 = seedUser(ctx.db, { name: 'P1' })
    p2 = seedUser(ctx.db, { name: 'P2' })
    outsider = seedUser(ctx.db, { name: 'Fora' })
    gmTok = sessionFor(ctx.db, gm.id).token
    p1Tok = sessionFor(ctx.db, p1.id).token
    p2Tok = sessionFor(ctx.db, p2.id).token
    outTok = sessionFor(ctx.db, outsider.id).token
    campaignId = seedCampaign(ctx.db, { name: 'Mesa dos Convites', gmId: gm.id, players: [p1] })
  })

  afterAll(async () => {
    await ctx.cleanup()
  })

  let inviteSeq = 0
  async function createInvite(emailOverride = null) {
    inviteSeq += 1
    const email = emailOverride ?? `convite-${inviteSeq}@example.com`
    const res = await ctx.app.inject({
      method: 'POST',
      url: `/api/campaigns/${campaignId}/invites`,
      headers: jsonHeaders(gmTok),
      payload: { email },
    })
    expect(res.statusCode).toBe(201)
    const invite = res.json().invite
    // O token NÃO vai na resposta (DI-01): lê do mailer stub (link do e-mail).
    const mail = outbox(ctx.app).filter((m) => m.to === email).pop()
    const token = extractInviteToken(mail)
    expect(token).toBeTruthy()
    return { ...invite, token }
  }

  it('join: 401 sem sessao, 404 invite invalido, 200 cria membership e consome o convite sem evento', async () => {
    const newcomer = seedUser(ctx.db, { name: 'Novato' })
    const newcomerTok = sessionFor(ctx.db, newcomer.id).token
    // FIX-S/SA3-02: convite com e-mail definido só entra a sessão desse e-mail.
    const invite = await createInvite(newcomer.email)
    const otherInvite = await createInvite('outra-pessoa@example.com')
    const mismatched = await ctx.app.inject({
      method: 'POST',
      url: `/api/invites/${otherInvite.token}/join`,
      headers: jsonHeaders(newcomerTok),
      payload: {},
    })
    expect(mismatched.statusCode).toBe(403)
    expect(mismatched.json().error).toBe('invite_email_mismatch')
    const noAuth = await ctx.app.inject({
      method: 'POST',
      url: `/api/invites/${invite.token}/join`,
    })
    expect(noAuth.statusCode).toBe(401)

    const invalid = await ctx.app.inject({
      method: 'POST',
      url: '/api/invites/token-que-nao-existe/join',
      headers: jsonHeaders(newcomerTok),
      payload: {},
    })
    expect(invalid.statusCode).toBe(404)
    expect(invalid.json().error).toBe('invite_invalid')

    const eventsBefore = ctx.db
      .prepare('SELECT COUNT(*) AS n FROM events WHERE campaign_id = ?')
      .get(campaignId).n
    const joined = await ctx.app.inject({
      method: 'POST',
      url: `/api/invites/${invite.token}/join`,
      headers: jsonHeaders(newcomerTok),
      payload: {},
    })
    expect(joined.statusCode).toBe(200)
    expect(joined.json()).toEqual({
      campaignId,
      campaignName: 'Mesa dos Convites',
      role: 'player',
      alreadyMember: false,
    })
    // sem cookie novo (mantem a sessao atual)
    expect(joined.headers['set-cookie']).toBeUndefined()
    const membership = ctx.db
      .prepare('SELECT role FROM memberships WHERE campaign_id = ? AND user_id = ?')
      .get(campaignId, newcomer.id)
    expect(membership).toEqual({ role: 'player' })
    const usedInvite = ctx.db
      .prepare('SELECT used_by AS usedBy, used_at AS usedAt FROM invites WHERE id = ?')
      .get(invite.id)
    expect(usedInvite.usedBy).toBe(newcomer.id)
    expect(usedInvite.usedAt).toBeTruthy()
    const eventsAfter = ctx.db
      .prepare('SELECT COUNT(*) AS n FROM events WHERE campaign_id = ?')
      .get(campaignId).n
    expect(eventsAfter).toBe(eventsBefore)

    // agora e membro: le a campanha
    const camp = await ctx.app.inject({
      method: 'GET',
      url: `/api/campaigns/${campaignId}`,
      headers: authHeaders(newcomerTok),
    })
    expect(camp.statusCode).toBe(200)

    // convite ja usado -> 404 invite_invalid
    const reused = await ctx.app.inject({
      method: 'POST',
      url: `/api/invites/${invite.token}/join`,
      headers: jsonHeaders(newcomerTok),
      payload: {},
    })
    expect(reused.statusCode).toBe(404)
    expect(reused.json().error).toBe('invite_invalid')
  })

  it('join: usuario que ja e membro com convite valido -> 200 alreadyMember true sem consumir', async () => {
    const invite = await createInvite(p1.email)
    const res = await ctx.app.inject({
      method: 'POST',
      url: `/api/invites/${invite.token}/join`,
      headers: jsonHeaders(p1Tok),
      payload: {},
    })
    expect(res.statusCode).toBe(200)
    expect(res.json()).toEqual({
      campaignId,
      campaignName: 'Mesa dos Convites',
      role: 'player',
      alreadyMember: true,
    })
    const row = ctx.db
      .prepare('SELECT used_at AS usedAt FROM invites WHERE id = ?')
      .get(invite.id)
    expect(row.usedAt).toBeNull()
    // outro e-mail não usa este convite (FIX-S/SA3-02)...
    const p2Mismatch = await ctx.app.inject({
      method: 'POST',
      url: `/api/invites/${invite.token}/join`,
      headers: jsonHeaders(p2Tok),
      payload: {},
    })
    expect(p2Mismatch.statusCode).toBe(403)
    expect(p2Mismatch.json().error).toBe('invite_email_mismatch')
    // ...mas o convite dele mesmo continua valido para outro (p2)
    const inviteP2 = await createInvite(p2.email)
    const p2Join = await ctx.app.inject({
      method: 'POST',
      url: `/api/invites/${inviteP2.token}/join`,
      headers: jsonHeaders(p2Tok),
      payload: {},
    })
    expect(p2Join.statusCode).toBe(200)
    expect(p2Join.json().alreadyMember).toBe(false)
  })

  it('join: convite expirado/revogado -> 404; corpo com chave extra -> 400; sem evento', async () => {
    const { sha256Hex } = await import('../src/auth.js')
    const now = new Date()
    const insert = ctx.db.prepare(
      `INSERT INTO invites (id, campaign_id, created_by, role, token_hash, expires_at, created_at)
       VALUES (?, ?, ?, 'player', ?, ?, ?)`,
    )
    const expiredToken = 'expirado-token-1'
    insert.run(
      'inv-exp',
      campaignId,
      gm.id,
      sha256Hex(expiredToken),
      new Date(now.getTime() - 1000).toISOString(),
      now.toISOString(),
    )
    const expired = await ctx.app.inject({
      method: 'POST',
      url: `/api/invites/${expiredToken}/join`,
      headers: jsonHeaders(p2Tok),
      payload: {},
    })
    expect(expired.statusCode).toBe(404)

    const fresh = await createInvite()
    const revoked = await ctx.app.inject({
      method: 'DELETE',
      url: `/api/campaigns/${campaignId}/invites/${fresh.id}`,
      headers: authHeaders(gmTok),
    })
    expect(revoked.statusCode).toBe(204)
    const revokedJoin = await ctx.app.inject({
      method: 'POST',
      url: `/api/invites/${fresh.token}/join`,
      headers: jsonHeaders(p2Tok),
      payload: {},
    })
    expect(revokedJoin.statusCode).toBe(404)

    const extra = await createInvite()
    const badBody = await ctx.app.inject({
      method: 'POST',
      url: `/api/invites/${extra.token}/join`,
      headers: jsonHeaders(p2Tok),
      payload: { foo: 'bar' },
    })
    expect(badBody.statusCode).toBe(400)
    expect(badBody.json().error).toBe('invalid_input')
  })

  it('retrato: POST (magic bytes/2 MiB) + GET + DELETE remove arquivo, linha e vinculo', async () => {
    const characterId = seedCharacter(ctx.db, {
      campaignId,
      ownerUserId: p1.id,
      name: 'Retratada',
    })
    const portraitUrl = `/api/campaigns/${campaignId}/characters/${characterId}/portrait`

    const upload = multipart('image', 'foto.png', 'image/png', PNG_BYTES)
    const posted = await ctx.app.inject({
      method: 'POST',
      url: portraitUrl,
      headers: { ...upload.headers, cookie: `mestral_sid=${p1Tok}` },
      payload: upload.payload,
    })
    expect(posted.statusCode).toBe(201)
    const { portraitUploadId, url } = posted.json()
    expect(url).toBe(`/api/uploads/${portraitUploadId}`)

    const uploadRow = getUpload(ctx.db, portraitUploadId)
    expect(uploadRow.characterId).toBe(characterId)
    const diskPath = join(ctx.config.uploadsDir, uploadRow.storagePath)
    expect(existsSync(diskPath)).toBe(true)
    expect(basename(diskPath).endsWith('.png')).toBe(true)

    const fetched = await ctx.app.inject({
      method: 'GET',
      url,
      headers: authHeaders(p1Tok),
    })
    expect(fetched.statusCode).toBe(200)
    expect(fetched.headers['content-type']).toBe('image/png')
    expect(fetched.headers['cache-control']).toBe('private, max-age=300')
    expect(fetched.headers['x-content-type-options']).toBe('nosniff')

    // nao-membro -> 404 no GET
    const noMember = await ctx.app.inject({ method: 'GET', url, headers: authHeaders(outTok) })
    expect(noMember.statusCode).toBe(404)

    // outro jogador da campanha nao remove (403)
    const otherPlayer = seedUser(ctx.db, { name: 'Colega' })
    addMember(ctx.db, campaignId, otherPlayer.id, 'player')
    const otherTok = sessionFor(ctx.db, otherPlayer.id).token
    const forbidden = await ctx.app.inject({
      method: 'DELETE',
      url: portraitUrl,
      headers: authHeaders(otherTok),
    })
    expect(forbidden.statusCode).toBe(403)
    expect(forbidden.json().error).toBe('forbidden')

    // dono remove -> 204, arquivo/linha/vinculo somem
    const removed = await ctx.app.inject({
      method: 'DELETE',
      url: portraitUrl,
      headers: authHeaders(p1Tok),
    })
    expect(removed.statusCode).toBe(204)
    expect(existsSync(diskPath)).toBe(false)
    expect(getUpload(ctx.db, portraitUploadId)).toBeNull()
    const characterRow = ctx.db
      .prepare('SELECT portrait_upload_id AS portraitUploadId FROM characters WHERE id = ?')
      .get(characterId)
    expect(characterRow.portraitUploadId).toBeNull()

    // GET agora 404; DELETE de novo -> 204 idempotente
    const gone = await ctx.app.inject({ method: 'GET', url, headers: authHeaders(p1Tok) })
    expect(gone.statusCode).toBe(404)
    const again = await ctx.app.inject({
      method: 'DELETE',
      url: portraitUrl,
      headers: authHeaders(p1Tok),
    })
    expect(again.statusCode).toBe(204)

    // GM tambem remove
    const upload2 = multipart('image', 'b.png', 'image/png', PNG_BYTES)
    const posted2 = await ctx.app.inject({
      method: 'POST',
      url: portraitUrl,
      headers: { ...upload2.headers, cookie: `mestral_sid=${p1Tok}` },
      payload: upload2.payload,
    })
    expect(posted2.statusCode).toBe(201)
    const gmRemove = await ctx.app.inject({
      method: 'DELETE',
      url: portraitUrl,
      headers: authHeaders(gmTok),
    })
    expect(gmRemove.statusCode).toBe(204)
  })

  it('retrato: tipo invalido -> 400; campo errado -> 400; nao-membro -> 404', async () => {
    const characterId = seedCharacter(ctx.db, {
      campaignId,
      ownerUserId: p1.id,
      name: 'Sem Foto',
    })
    const portraitUrl = `/api/campaigns/${campaignId}/characters/${characterId}/portrait`
    const fake = multipart('image', 'x.png', 'image/png', Buffer.from('nao-e-png-de-verdade'))
    const badType = await ctx.app.inject({
      method: 'POST',
      url: portraitUrl,
      headers: { ...fake.headers, cookie: `mestral_sid=${p1Tok}` },
      payload: fake.payload,
    })
    expect(badType.statusCode).toBe(400)
    expect(badType.json().error).toBe('invalid_input')

    const wrongField = multipart('arquivo', 'x.png', 'image/png', PNG_BYTES)
    const badField = await ctx.app.inject({
      method: 'POST',
      url: portraitUrl,
      headers: { ...wrongField.headers, cookie: `mestral_sid=${p1Tok}` },
      payload: wrongField.payload,
    })
    expect(badField.statusCode).toBe(400)

    const nonMember = seedUser(ctx.db, { name: 'Estranho' })
    const nonMemberTok = sessionFor(ctx.db, nonMember.id).token
    const wrongUser = multipart('image', 'x.png', 'image/png', PNG_BYTES)
    const outsiderRes = await ctx.app.inject({
      method: 'POST',
      url: portraitUrl,
      headers: { ...wrongUser.headers, cookie: `mestral_sid=${nonMemberTok}` },
      payload: wrongUser.payload,
    })
    expect(outsiderRes.statusCode).toBe(404)
    expect(outsiderRes.json().error).toBe('campaign_not_found')
  })
})
