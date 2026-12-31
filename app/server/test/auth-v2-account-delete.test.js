import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  addMember,
  createTestContext,
  jsonHeaders,
  seedCampaign,
  seedUser,
  sessionFor,
} from './helpers.js'
import { createUser, sha256Hex } from '../src/auth.js'

const MAIL_ENV = {
  MAIL_FROM: 'Mestral RPG <nao-responda@mestral-rpg.com.br>',
  MAIL_LINK_BASE: 'https://mestral-rpg.com.br',
  AUTH_RATE_LIMIT_PER_IP: '1000',
}

const cleanups = []
afterEach(async () => {
  while (cleanups.length > 0) await cleanups.pop()()
})

async function newCtx(options = {}) {
  const ctx = await createTestContext({ env: MAIL_ENV, ...options })
  cleanups.push(() => ctx.cleanup())
  return ctx
}

function call(ctx, method, url, payload, extra = {}) {
  const headers = payload !== undefined ? jsonHeaders(null, extra.headers ?? {}) : extra.headers ?? {}
  return ctx.app.inject({
    method,
    url,
    headers,
    ...(payload !== undefined ? { payload } : {}),
    ...(extra.remoteAddress ? { remoteAddress: extra.remoteAddress } : {}),
  })
}

async function loginCookie(ctx, email, password, extra = {}) {
  const res = await call(ctx, 'POST', '/api/auth/login', { email, password }, extra)
  expect(res.statusCode).toBe(200)
  return res.headers['set-cookie'].split(';')[0]
}

function insertUpload(ctx, { id, campaignId, storagePath, createdBy, characterId = null }) {
  mkdirSync(ctx.config.uploadsDir, { recursive: true })
  const file = join(ctx.config.uploadsDir, storagePath)
  mkdirSync(join(file, '..'), { recursive: true })
  writeFileSync(file, Buffer.from([0x89, 0x50, 0x4e, 0x47]))
  ctx.db
    .prepare(
      `INSERT INTO uploads (id, campaign_id, character_id, filename, mime, size, sha256, storage_path, created_by, created_at)
       VALUES (?, ?, ?, 'p.png', 'image/png', 4, ?, ?, ?, ?)`,
    )
    .run(id, campaignId, characterId, sha256Hex('p'), storagePath, createdBy, new Date().toISOString())
  return file
}

function insertEvent(ctx, { campaignId, actorUserId, type = 'message', visibility = 'public', recipientUserId = null, payload = '{}' }) {
  ctx.db
    .prepare(
      `INSERT INTO events (campaign_id, type, visibility, actor_user_id, payload_json, created_at, recipient_user_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(campaignId, type, visibility, actorUserId, payload, new Date().toISOString(), recipientUserId)
}

describe('auth v2 — exclusão da própria conta (ADR-0019)', () => {
  it('GET /account/impact: mesas, papel, willDeleteCampaign, candidatos a mestre e personagens', async () => {
    const ctx = await newCtx()
    const gm = await createUser(ctx.db, { email: 'gm@exemplo.com', name: 'Ana', password: 'senha-gm-12345' })
    const p1 = seedUser(ctx.db, { name: 'Bruno' })
    const p2 = seedUser(ctx.db, { name: 'Carla' })
    const otherGm = seedUser(ctx.db, { name: 'Davi' })
    const campaignA = seedCampaign(ctx.db, { name: 'Mesa A', gmId: gm.id, players: [p1, p2] })
    const campaignB = seedCampaign(ctx.db, { name: 'Mesa B', gmId: otherGm.id, players: [gm] })
    const campaignSolo = seedCampaign(ctx.db, { name: 'Mesa Solo', gmId: gm.id })
    ctx.db
      .prepare(
        `INSERT INTO characters (id, campaign_id, owner_user_id, name, sheet_json, created_at, updated_at)
         VALUES ('char-1', ?, ?, 'Lira', '{}', ?, ?)`,
      )
      .run(campaignA, gm.id, new Date().toISOString(), new Date().toISOString())
    const cookie = await loginCookie(ctx, 'gm@exemplo.com', 'senha-gm-12345')

    const unauth = await call(ctx, 'GET', '/api/auth/account/impact')
    expect(unauth.statusCode).toBe(401)

    const res = await call(ctx, 'GET', '/api/auth/account/impact', undefined, {
      headers: { cookie },
    })
    expect(res.statusCode).toBe(200)
    expect(res.headers['cache-control']).toBe('no-store')
    const body = res.json()
    expect(body.user).toEqual({
      name: 'Ana',
      email: 'gm@exemplo.com',
      hasPassword: true,
      hasGoogle: false,
    })
    expect(body.user).not.toHaveProperty('id')
    expect(body.onlyUser).toBe(false)
    expect(body.memberships).toHaveLength(3)
    const mesaA = body.memberships.find((m) => m.campaignId === campaignA)
    expect(mesaA).toMatchObject({
      name: 'Mesa A',
      role: 'gm',
      status: 'active',
      memberCount: 3,
      willDeleteCampaign: false,
    })
    expect(mesaA.transferCandidates.map((c) => c.id).sort()).toEqual([p1.id, p2.id].sort())
    expect(mesaA.transferCandidates.every((c) => Object.keys(c).sort().join() === 'id,name')).toBe(true)
    expect(mesaA.myCharacters).toEqual([{ id: 'char-1', name: 'Lira' }])
    const mesaB = body.memberships.find((m) => m.campaignId === campaignB)
    expect(mesaB).toMatchObject({
      role: 'player',
      memberCount: 2,
      willDeleteCampaign: false,
      transferCandidates: [],
      myCharacters: [],
    })
    const solo = body.memberships.find((m) => m.campaignId === campaignSolo)
    expect(solo).toMatchObject({
      role: 'gm',
      memberCount: 1,
      willDeleteCampaign: true,
      transferCandidates: [],
    })
    // outro usuário vê onlyUser=false; único usuário → onlyUser=true
    const soloCtx = await newCtx()
    const lonely = await createUser(soloCtx.db, {
      email: 'so@exemplo.com',
      name: 'So',
      password: 'senha-so-12345',
    })
    const lonelyCookie = await loginCookie(soloCtx, 'so@exemplo.com', 'senha-so-12345')
    const lonelyRes = await call(soloCtx, 'GET', '/api/auth/account/impact', undefined, {
      headers: { cookie: lonelyCookie },
    })
    expect(lonelyRes.json().onlyUser).toBe(true)
    expect(lonely.id).toBeTruthy()
  })

  it('jogador: senha errada não apaga; exclusão remove conta/participação/personagem/eventos/sussurros e invalida todas as sessões', async () => {
    const ctx = await newCtx()
    const gm = await createUser(ctx.db, { email: 'gm@exemplo.com', name: 'GM', password: 'senha-gm-12345' })
    const player = await createUser(ctx.db, {
      email: 'jogador@exemplo.com',
      name: 'Jogador',
      password: 'senha-jog-12345',
    })
    const campaignId = seedCampaign(ctx.db, { name: 'Mesa', gmId: gm.id, players: [player] })
    const otherCampaign = seedCampaign(ctx.db, { name: 'Outra', gmId: gm.id })
    ctx.db
      .prepare(
        `INSERT INTO characters (id, campaign_id, owner_user_id, name, sheet_json, created_at, updated_at)
         VALUES ('char-p', ?, ?, 'Dain', '{}', ?, ?)`,
      )
      .run(campaignId, player.id, new Date().toISOString(), new Date().toISOString())
    insertEvent(ctx, { campaignId, actorUserId: player.id, type: 'message' })
    insertEvent(ctx, { campaignId, actorUserId: player.id, type: 'whisper', visibility: 'whisper', recipientUserId: gm.id })
    insertEvent(ctx, { campaignId, actorUserId: gm.id, type: 'whisper', visibility: 'whisper', recipientUserId: player.id })
    insertEvent(ctx, { campaignId, actorUserId: gm.id, type: 'message' })
    insertEvent(ctx, { campaignId: otherCampaign, actorUserId: player.id, type: 'whisper', visibility: 'whisper', recipientUserId: gm.id })
    ctx.db
      .prepare(
        `INSERT INTO rolls (id, campaign_id, user_id, expression, result_json, visibility, created_at)
         VALUES ('roll-p', ?, ?, '1d20', '{}', 'public', ?)`,
      )
      .run(campaignId, player.id, new Date().toISOString())
    ctx.db
      .prepare(
        `INSERT INTO notes (id, campaign_id, title, body, visibility, tags_json, position, created_by, created_at, updated_at)
         VALUES ('note-gm', ?, 'Nota', '', 'public', '[]', 0, ?, ?, ?)`,
      )
      .run(campaignId, gm.id, new Date().toISOString(), new Date().toISOString())

    const s1 = await loginCookie(ctx, 'jogador@exemplo.com', 'senha-jog-12345')
    const s2 = await loginCookie(ctx, 'jogador@exemplo.com', 'senha-jog-12345', {
      remoteAddress: '10.4.0.1',
    })

    const wrong = await call(
      ctx,
      'POST',
      '/api/auth/account/delete',
      { confirm: 'EXCLUIR', password: 'senha-errada-999' },
      { headers: { cookie: s1 } },
    )
    expect(wrong.statusCode).toBe(401)
    expect(wrong.json().error).toBe('invalid_credentials')
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM users WHERE id = ?').get(player.id).n).toBe(1)

    const badConfirm = await call(
      ctx,
      'POST',
      '/api/auth/account/delete',
      { confirm: 'excluir', password: 'senha-jog-12345' },
      { headers: { cookie: s1 } },
    )
    expect(badConfirm.statusCode).toBe(400)
    expect(badConfirm.json().error).toBe('invalid_input')

    const missingPass = await call(
      ctx,
      'POST',
      '/api/auth/account/delete',
      { confirm: 'EXCLUIR' },
      { headers: { cookie: s1 } },
    )
    expect(missingPass.statusCode).toBe(401)
    expect(missingPass.json().error).toBe('invalid_credentials')

    const deleted = await call(
      ctx,
      'POST',
      '/api/auth/account/delete',
      { confirm: 'EXCLUIR', password: 'senha-jog-12345' },
      { headers: { cookie: s1 } },
    )
    expect(deleted.statusCode).toBe(200)
    expect(deleted.json().emailSent).toBe(true)
    expect(typeof deleted.json().deletedAt).toBe('string')
    expect(deleted.headers['set-cookie']).toContain('mestral_sid=')
    expect(deleted.headers['set-cookie']).toMatch(/Expires=Thu, 01 Jan 1970|Max-Age=0/i)

    // e-mail de aviso (sem token)
    const mail = ctx.app.mailer.outbox().filter((m) => m.to === 'jogador@exemplo.com').pop()
    expect(mail.template).toBe('account_deleted')
    expect(mail.subject).toBe('Sua conta no Mestral foi excluída')
    expect(mail.text).toContain('https://mestral-rpg.com.br/criar-conta')
    expect(mail.text).not.toMatch(/token=/)

    // sessões invalidadas e re-exclusão → 401 (sem idempotência)
    for (const cookie of [s1, s2]) {
      const me = await call(ctx, 'GET', '/api/auth/me', undefined, { headers: { cookie } })
      expect(me.statusCode).toBe(401)
      expect(me.json().error).toBe('unauthorized')
    }
    const again = await call(
      ctx,
      'POST',
      '/api/auth/account/delete',
      { confirm: 'EXCLUIR', password: 'senha-jog-12345' },
      { headers: { cookie: s1 } },
    )
    expect(again.statusCode).toBe(401)
    expect(again.json().error).toBe('unauthorized')

    // login e forgot com o mesmo e-mail: genérico / uniforme sem e-mail
    const loginAfter = await call(ctx, 'POST', '/api/auth/login', {
      email: 'jogador@exemplo.com',
      password: 'senha-jog-12345',
    })
    expect(loginAfter.statusCode).toBe(401)
    expect(loginAfter.json().error).toBe('invalid_credentials')
    const mailsBefore = ctx.app.mailer.outbox().length
    const forgot = await call(ctx, 'POST', '/api/auth/forgot-password', {
      email: 'jogador@exemplo.com',
    })
    expect(forgot.statusCode).toBe(202)
    await new Promise((r) => setImmediate(r))
    expect(ctx.app.mailer.outbox().length).toBe(mailsBefore)

    // cascata: nada do jogador; o que é do GM fica
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM users WHERE id = ?').get(player.id).n).toBe(0)
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM memberships WHERE user_id = ?').get(player.id).n).toBe(0)
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM characters WHERE owner_user_id = ?').get(player.id).n).toBe(0)
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM rolls WHERE user_id = ?').get(player.id).n).toBe(0)
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM events WHERE actor_user_id = ?').get(player.id).n).toBe(0)
    expect(ctx.db.prepare("SELECT COUNT(*) AS n FROM events WHERE visibility = 'whisper' AND recipient_user_id = ?").get(player.id).n).toBe(0)
    expect(ctx.db.prepare("SELECT COUNT(*) AS n FROM events WHERE campaign_id = ? AND visibility = 'whisper'").get(campaignId).n).toBe(0)
    expect(ctx.db.prepare("SELECT COUNT(*) AS n FROM events WHERE campaign_id = ? AND actor_user_id = ?").get(campaignId, gm.id).n).toBe(1)
    expect(ctx.db.prepare("SELECT COUNT(*) AS n FROM notes WHERE id = 'note-gm' AND created_by = ?").get(gm.id).n).toBe(1)
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM campaigns WHERE id = ?').get(campaignId).n).toBe(1)
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM sessions WHERE user_id = ?').get(player.id).n).toBe(0)
  })

  it('GM único: apaga a campanha, arquivos de upload e deixa setupRequired=true quando era a única conta', async () => {
    const ctx = await newCtx()
    const gm = await createUser(ctx.db, {
      email: 'unico@exemplo.com',
      name: 'Único',
      password: 'senha-unico-123',
    })
    const campaignId = seedCampaign(ctx.db, { name: 'Mesa Solo', gmId: gm.id })
    insertEvent(ctx, { campaignId, actorUserId: gm.id, type: 'message' })
    const file = insertUpload(ctx, {
      id: 'up-1',
      campaignId,
      storagePath: join(campaignId, 'p.png'),
      createdBy: gm.id,
    })
    expect(existsSync(file)).toBe(true)
    const cookie = await loginCookie(ctx, 'unico@exemplo.com', 'senha-unico-123')
    expect((await call(ctx, 'GET', '/api/auth/status')).json().setupRequired).toBe(false)

    const deleted = await call(
      ctx,
      'POST',
      '/api/auth/account/delete',
      { confirm: 'EXCLUIR', password: 'senha-unico-123' },
      { headers: { cookie } },
    )
    expect(deleted.statusCode).toBe(200)
    expect(deleted.json().emailSent).toBe(true)
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM users').get().n).toBe(0)
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM campaigns').get().n).toBe(0)
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM events').get().n).toBe(0)
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM uploads').get().n).toBe(0)
    expect(existsSync(file)).toBe(false)
    expect((await call(ctx, 'GET', '/api/auth/status')).json().setupRequired).toBe(true)
  })

  it('GM com outros: 409 transfer_required / transfer_invalid / membership_changed; transferência anonimiza autoria', async () => {
    const ctx = await newCtx()
    const gm = await createUser(ctx.db, { email: 'gm@exemplo.com', name: 'GM', password: 'senha-gm-12345' })
    const p1 = await createUser(ctx.db, { email: 'p1@exemplo.com', name: 'P1', password: 'senha-p1-12345' })
    const p2 = seedUser(ctx.db, { name: 'P2' })
    const otherGm = seedUser(ctx.db, { name: 'Outro GM' })
    const campaignId = seedCampaign(ctx.db, { name: 'Mesa', gmId: gm.id, players: [p1, p2] })
    const playerCampaign = seedCampaign(ctx.db, { name: 'Mesa do Outro', gmId: otherGm.id, players: [gm] })
    ctx.db
      .prepare(
        `INSERT INTO characters (id, campaign_id, owner_user_id, name, sheet_json, created_at, updated_at)
         VALUES ('char-gm', ?, ?, 'Lira', '{}', ?, ?)`,
      )
      .run(campaignId, gm.id, new Date().toISOString(), new Date().toISOString())
    insertEvent(ctx, { campaignId, actorUserId: gm.id, type: 'message' })
    insertEvent(ctx, { campaignId, actorUserId: gm.id, type: 'whisper', visibility: 'whisper', recipientUserId: p1.id })
    insertEvent(ctx, { campaignId: playerCampaign, actorUserId: gm.id, type: 'message' })
    ctx.db
      .prepare(
        `INSERT INTO rolls (id, campaign_id, user_id, expression, result_json, visibility, created_at)
         VALUES ('roll-gm', ?, ?, '1d20', '{}', 'public', ?)`,
      )
      .run(campaignId, gm.id, new Date().toISOString())
    for (const [table, cols] of [
      [
        'notes',
        `(id, campaign_id, title, body, visibility, tags_json, position, created_by, created_at, updated_at)
         VALUES ('note-gm', ?, 'N', '', 'gm_only', '[]', 0, ?, ?, ?)`,
      ],
      [
        'campaign_sessions',
        `(id, campaign_id, title, date, summary, created_by, created_at, updated_at)
         VALUES ('sess-gm', ?, 'S', '2026-12-01', '', ?, ?, ?)`,
      ],
      [
        'combat_sessions',
        `(id, campaign_id, title, status, round, current_turn, created_by, created_at, updated_at)
         VALUES ('comb-gm', ?, 'C', 'ended', 1, 0, ?, ?, ?)`,
      ],
    ]) {
      ctx.db
        .prepare(`INSERT INTO ${table} ${cols}`)
        .run(campaignId, gm.id, new Date().toISOString(), new Date().toISOString())
    }
    const cookie = await loginCookie(ctx, 'gm@exemplo.com', 'senha-gm-12345')
    const attempt = (body, extra = {}) =>
      call(ctx, 'POST', '/api/auth/account/delete', { confirm: 'EXCLUIR', password: 'senha-gm-12345', ...body }, {
        headers: { cookie },
        ...extra,
      })

    const required = await attempt({})
    expect(required.statusCode).toBe(409)
    expect(required.json().error).toBe('transfer_required')
    const invalidTarget = await attempt({ transfers: { [campaignId]: '00000000-0000-4000-8000-000000000000' } })
    expect(invalidTarget.statusCode).toBe(409)
    expect(invalidTarget.json().error).toBe('transfer_invalid')
    const selfTarget = await attempt({ transfers: { [campaignId]: gm.id } })
    expect(selfTarget.statusCode).toBe(409)
    expect(selfTarget.json().error).toBe('transfer_invalid')
    const changed = await attempt({
      transfers: { [campaignId]: p1.id, [playerCampaign]: p2.id },
    })
    expect(changed.statusCode).toBe(409)
    expect(changed.json().error).toBe('membership_changed')
    // nada apagado em nenhum erro
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM users WHERE id = ?').get(gm.id).n).toBe(1)
    expect((await call(ctx, 'GET', '/api/auth/me', undefined, { headers: { cookie } })).statusCode).toBe(200)

    const deleted = await attempt({ transfers: { [campaignId]: p1.id } })
    expect(deleted.statusCode).toBe(200)
    expect(deleted.json().emailSent).toBe(true)
    // p1 virou GM; a mesa fica; a do outro continua com o outro GM
    expect(
      ctx.db.prepare('SELECT role FROM memberships WHERE campaign_id = ? AND user_id = ?').get(campaignId, p1.id),
    ).toEqual({ role: 'gm' })
    expect(
      ctx.db.prepare('SELECT role FROM memberships WHERE campaign_id = ? AND user_id = ?').get(playerCampaign, otherGm.id),
    ).toEqual({ role: 'gm' })
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM memberships WHERE user_id = ?').get(gm.id).n).toBe(0)
    // autoria anonimizada (SET NULL) na mesa que ficou
    expect(ctx.db.prepare("SELECT actor_user_id AS a FROM events WHERE campaign_id = ? AND type = 'message'").get(campaignId).a).toBeNull()
    expect(ctx.db.prepare("SELECT user_id AS u FROM rolls WHERE id = 'roll-gm'").get().u).toBeNull()
    expect(ctx.db.prepare("SELECT created_by AS c FROM notes WHERE id = 'note-gm'").get().c).toBeNull()
    expect(ctx.db.prepare("SELECT created_by AS c FROM campaign_sessions WHERE id = 'sess-gm'").get().c).toBeNull()
    expect(ctx.db.prepare("SELECT created_by AS c FROM combat_sessions WHERE id = 'comb-gm'").get().c).toBeNull()
    expect(ctx.db.prepare("SELECT COUNT(*) AS n FROM events WHERE campaign_id = ? AND visibility = 'whisper'").get(campaignId).n).toBe(0)
    // personagem do mestre foi apagado; a mesa e os demais membros ficam
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM characters WHERE owner_user_id = ?').get(gm.id).n).toBe(0)
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM campaigns WHERE id = ?').get(campaignId).n).toBe(1)
    // a mesa em que era jogador: mensagem dele foi apagada (R3)
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM events WHERE campaign_id = ? AND actor_user_id IS NULL').get(playerCampaign).n).toBe(0)
  })

  it('conta só-Google: exige reautenticação (ID token Google fresco); sessões invalidadas; e-mail falho → emailSent:false', async () => {
    const verifier = {
      state: { result: { ok: false, error: 'google_token_invalid' } },
      async verify() {
        return verifier.state.result
      },
    }
    const ctx = await newCtx({
      env: { ...MAIL_ENV, GOOGLE_CLIENT_ID: 'test-client-id.apps.googleusercontent.com' },
      googleVerifier: verifier,
    })
    const gina = await createUser(ctx.db, {
      email: 'gina@exemplo.com',
      name: 'Gina',
      password: null,
    })
    ctx.db
      .prepare(
        `INSERT INTO user_identities (id, user_id, provider, provider_sub, email, created_at)
         VALUES ('ident-1', ?, 'google', 'sub-gina', 'gina@exemplo.com', ?)`,
      )
      .run(gina.id, new Date().toISOString())
    const session = sessionFor(ctx.db, gina.id).token
    const cookie = `mestral_sid=${session}`

    const impact = await call(ctx, 'GET', '/api/auth/account/impact', undefined, {
      headers: { cookie },
    })
    expect(impact.json().user).toMatchObject({ hasPassword: false, hasGoogle: true })

    // FIX-S/SA2-01: sem reautenticação (nem e-mail digitado, nem senha, nem
    // credential/token) → 401 reauth_required — nada é apagado.
    const noReauth = await call(
      ctx,
      'POST',
      '/api/auth/account/delete',
      { confirm: 'EXCLUIR' },
      { headers: { cookie } },
    )
    expect(noReauth.statusCode).toBe(401)
    expect(noReauth.json().error).toBe('reauth_required')
    // digitar o e-mail exibido na tela NÃO basta mais
    const emailOnly = await call(
      ctx,
      'POST',
      '/api/auth/account/delete',
      { confirm: 'EXCLUIR', email: 'gina@exemplo.com' },
      { headers: { cookie } },
    )
    expect(emailOnly.statusCode).toBe(401)
    expect(emailOnly.json().error).toBe('reauth_required')
    // senha para conta só-Google também não substitui a reautenticação
    const passInstead = await call(
      ctx,
      'POST',
      '/api/auth/account/delete',
      { confirm: 'EXCLUIR', password: 'qualquer-coisa-1' },
      { headers: { cookie } },
    )
    expect(passInstead.statusCode).toBe(401)
    expect(passInstead.json().error).toBe('reauth_required')
    // credential de OUTRA identidade Google → 401 google_token_invalid
    verifier.state.result = {
      ok: true,
      payload: { sub: 'sub-outra', email: 'gina@exemplo.com', email_verified: true },
    }
    const wrongIdentity = await call(
      ctx,
      'POST',
      '/api/auth/account/delete',
      { confirm: 'EXCLUIR', credential: 'c'.repeat(120) },
      { headers: { cookie } },
    )
    expect(wrongIdentity.statusCode).toBe(401)
    expect(wrongIdentity.json().error).toBe('google_token_invalid')
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM users WHERE id = ?').get(gina.id).n).toBe(1)

    // credential fresco da PRÓPRIA identidade → apaga
    verifier.state.result = {
      ok: true,
      payload: { sub: 'sub-gina', email: 'gina@exemplo.com', email_verified: true },
    }
    const deleted = await call(
      ctx,
      'POST',
      '/api/auth/account/delete',
      { confirm: 'EXCLUIR', credential: 'k'.repeat(120) },
      { headers: { cookie } },
    )
    expect(deleted.statusCode).toBe(200)
    expect(deleted.json().emailSent).toBe(true)
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM users WHERE id = ?').get(gina.id).n).toBe(0)
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM user_identities').get().n).toBe(0)
    expect(
      (await call(ctx, 'GET', '/api/auth/me', undefined, { headers: { cookie } })).statusCode,
    ).toBe(401)

    // falha no envio de e-mail não desfaz a exclusão: emailSent:false
    const failingMailer = {
      enabled: true,
      transport: 'memory',
      send: async () => ({ ok: false, status: 500 }),
      outbox: () => [],
      clearOutbox: () => {},
    }
    const ctx2 = await newCtx({ mailer: failingMailer })
    const u = await createUser(ctx2.db, {
      email: 'falha@exemplo.com',
      name: 'Falha',
      password: 'senha-falha-123',
    })
    const c2 = await loginCookie(ctx2, 'falha@exemplo.com', 'senha-falha-123')
    const res2 = await call(
      ctx2,
      'POST',
      '/api/auth/account/delete',
      { confirm: 'EXCLUIR', password: 'senha-falha-123' },
      { headers: { cookie: c2 } },
    )
    expect(res2.statusCode).toBe(200)
    expect(res2.json().emailSent).toBe(false)
    expect(ctx2.db.prepare('SELECT COUNT(*) AS n FROM users WHERE id = ?').get(u.id).n).toBe(0)
  })

  it('rate limit: 5/min por usuário na exclusão → 6ª 429 com Retry-After e nada apagado', async () => {
    const ctx = await newCtx()
    const user = await createUser(ctx.db, {
      email: 'rato@exemplo.com',
      name: 'Rato',
      password: 'senha-rato-123',
    })
    const cookie = await loginCookie(ctx, 'rato@exemplo.com', 'senha-rato-123')
    // REV10-05: a cota é POR USUÁRIO — cada POST sai de um IP diferente e a
    // 6ª ainda é 429 (antes a chave incluía o IP e trocar de rede renovava a cota).
    for (let i = 0; i < 5; i += 1) {
      const res = await call(
        ctx,
        'POST',
        '/api/auth/account/delete',
        { confirm: 'EXCLUIR', password: 'senha-errada-99' },
        { headers: { cookie }, remoteAddress: `10.5.0.${i + 1}` },
      )
      expect(res.statusCode, `req ${i}`).toBe(401)
    }
    const limited = await call(
      ctx,
      'POST',
      '/api/auth/account/delete',
      { confirm: 'EXCLUIR', password: 'senha-rato-123' },
      { headers: { cookie }, remoteAddress: '10.5.0.99' },
    )
    expect(limited.statusCode).toBe(429)
    expect(limited.json().error).toBe('too_many_requests')
    expect(Number(limited.headers['retry-after'])).toBeGreaterThanOrEqual(1)
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM users WHERE id = ?').get(user.id).n).toBe(1)
    void addMember
  })

  it('REV10-06a: falha forçada no meio da transação de exclusão → nada apagado e foreign_key_check vazio', async () => {
    const ctx = await newCtx()
    const gm = await createUser(ctx.db, { email: 'gm@exemplo.com', name: 'GM', password: 'senha-gm-12345' })
    const p1 = await createUser(ctx.db, { email: 'p1@exemplo.com', name: 'P1', password: 'senha-p1-12345' })
    const campaignId = seedCampaign(ctx.db, { name: 'Mesa', gmId: gm.id, players: [p1] })
    const soloCampaign = seedCampaign(ctx.db, { name: 'Mesa Solo', gmId: gm.id })
    insertEvent(ctx, { campaignId, actorUserId: gm.id, type: 'message' })
    insertEvent(ctx, { campaignId: soloCampaign, actorUserId: p1.id, type: 'message' })
    const cookie = await loginCookie(ctx, 'gm@exemplo.com', 'senha-gm-12345')
    const request = () =>
      call(
        ctx,
        'POST',
        '/api/auth/account/delete',
        { confirm: 'EXCLUIR', password: 'senha-gm-12345', transfers: { [campaignId]: p1.id } },
        { headers: { cookie } },
      )

    // Trigger temporário aborta o DELETE da membership de GM (passo 2 da
    // transação: depois do UPDATE que promoveu o alvo, antes de apagar mesas
    // de GM único, events e o usuário).
    ctx.db.exec(`
      CREATE TRIGGER falha_no_meio BEFORE DELETE ON memberships
      WHEN OLD.role = 'gm'
      BEGIN
        SELECT RAISE(ABORT, 'falha forcada no meio da exclusao');
      END;
    `)
    const failed = await request()
    expect(failed.statusCode).toBe(500)
    expect(failed.json()).toEqual({ error: 'internal_error' })

    // rollback completo: nada apagado, nada transferido
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM users').get().n).toBe(2)
    expect(
      ctx.db.prepare('SELECT COUNT(*) AS n FROM campaigns WHERE id IN (?, ?)').get(campaignId, soloCampaign).n,
    ).toBe(2)
    expect(
      ctx.db.prepare('SELECT role FROM memberships WHERE campaign_id = ? AND user_id = ?').get(campaignId, p1.id),
    ).toEqual({ role: 'player' })
    expect(
      ctx.db.prepare('SELECT role FROM memberships WHERE campaign_id = ? AND user_id = ?').get(campaignId, gm.id),
    ).toEqual({ role: 'gm' })
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM memberships').get().n).toBe(3)
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM events').get().n).toBe(2)
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM sessions').get().n).toBe(1)
    expect(ctx.db.pragma('foreign_key_check')).toEqual([])
    // sessão continua válida (nada foi revogado)
    expect((await call(ctx, 'GET', '/api/auth/me', undefined, { headers: { cookie } })).statusCode).toBe(200)

    // sem o trigger a mesma exclusão funciona
    ctx.db.exec('DROP TRIGGER falha_no_meio')
    const ok = await request()
    expect(ok.statusCode).toBe(200)
    expect(ok.json().emailSent).toBe(true)
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM users WHERE id = ?').get(gm.id).n).toBe(0)
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM campaigns WHERE id = ?').get(soloCampaign).n).toBe(0)
    expect(ctx.db.pragma('foreign_key_check')).toEqual([])
  })
})
