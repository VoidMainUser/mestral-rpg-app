import { randomBytes } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import * as webpush from 'web-push'
import {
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
import {
  buildConviteNotification,
  buildSessaoNotification,
  buildVezNotification,
  createVezDedupe,
  truncate,
} from '../src/push.js'

// PU4 · Web Push — nada sai de verdade: o transporte e um stub injetado em
// `buildApp({ pushTransport })` que registra as chamadas (subscription +
// payload) e responde o status que o teste pedir.

function createStubTransport(responder = () => ({ statusCode: 201 })) {
  const calls = []
  return {
    calls,
    async send(subscription, payloadJson) {
      const index = calls.length
      let payload = null
      try {
        payload = JSON.parse(payloadJson)
      } catch {
        payload = null
      }
      calls.push({ subscription, payload, raw: payloadJson })
      return responder(subscription, payload, index)
    },
  }
}

function captureLogger() {
  const records = []
  const push = (level) => (...args) => {
    let fields = {}
    let msg = ''
    for (const arg of args) {
      if (typeof arg === 'string') msg = msg === '' ? arg : msg
      else if (arg && typeof arg === 'object') fields = { ...fields, ...arg }
    }
    records.push({ level, msg, fields })
  }
  const logger = {
    level: 'debug',
    debug: push('debug'),
    info: push('info'),
    warn: push('warn'),
    error: push('error'),
    child() {
      return logger
    },
  }
  return { logger, records }
}

function vapidEnv() {
  const keys = webpush.generateVAPIDKeys()
  return {
    keys,
    env: {
      VAPID_PUBLIC_KEY: keys.publicKey,
      VAPID_PRIVATE_KEY: keys.privateKey,
      VAPID_SUBJECT: 'mailto:avisos@mestral-rpg.com.br',
    },
  }
}

function fakeSubscription(endpoint = `https://fcm.googleapis.com/fcm/send/${randomBytes(8).toString('hex')}`) {
  const p256dh = Buffer.concat([Buffer.from([4]), randomBytes(64)]).toString('base64url')
  const auth = randomBytes(16).toString('base64url')
  return { endpoint, expirationTime: null, keys: { p256dh, auth } }
}

const call = (ctx, method, url, token, payload) =>
  ctx.app.inject({
    method,
    url,
    headers: token ? (payload !== undefined ? jsonHeaders(token) : authHeaders(token)) : payload !== undefined ? { 'content-type': 'application/json' } : {},
    ...(payload !== undefined ? { payload } : {}),
  })

async function subscribe(ctx, token, endpoint) {
  const sub = fakeSubscription(endpoint)
  const res = await call(ctx, 'POST', '/api/push/subscriptions', token, sub)
  expect([200, 201]).toContain(res.statusCode)
  return { id: res.json().id, endpoint: sub.endpoint, statusCode: res.statusCode }
}

const ALL_PREFS = { convites: true, vez: true, sessao: true }

async function setupTeam(
  ctx,
  { name = 'Mesa Push', gmSubscribe = true, playerSubscribe = true, playerPrefs = ALL_PREFS } = {},
) {
  const gm = seedUser(ctx.db, { name: 'GM' })
  const player = seedUser(ctx.db, { name: 'Jogador' })
  const gmTok = sessionFor(ctx.db, gm.id).token
  const playerTok = sessionFor(ctx.db, player.id).token
  const campaignId = seedCampaign(ctx.db, { name, gmId: gm.id, players: [player] })
  const gmSub = gmSubscribe ? await subscribe(ctx, gmTok) : null
  const playerSub = playerSubscribe ? await subscribe(ctx, playerTok) : null
  // REV24-01: usuario sem linha de prefs nao recebe nada; o time "normal" do
  // teste define as prefs pelo PUT (como o cliente faz ao ativar).
  if (playerSub && playerPrefs) {
    const res = await call(ctx, 'PUT', '/api/push/prefs', playerTok, playerPrefs)
    expect(res.statusCode).toBe(200)
  }
  return { gm, player, gmTok, playerTok, campaignId, gmSub, playerSub }
}

describe('push — texto da notificacao (copy do PU1, limites e fallbacks)', () => {
  it('titulo <= 60 e corpo <= 120; nome longo da campanha trunca com «…» sem quebrar palavra', () => {
    const longName = 'Crônica Extraordinária dos Sete Reinos Esquecidos do Norte'
    const vez = buildVezNotification({
      campaignId: 'c1',
      campanha: longName,
      personagem: 'Lira',
      rodada: 3,
    })
    expect(vez.title.length).toBeLessThanOrEqual(60)
    expect(vez.title.startsWith('É sua vez em «')).toBe(true)
    expect(vez.title.endsWith('…»')).toBe(true)
    // o nome trunca em fronteira de palavra (o trecho mostrado e prefixo por palavras do original)
    const shownName = vez.title.slice('É sua vez em «'.length, -2)
    expect(longName.startsWith(shownName)).toBe(true)
    expect(longName[shownName.length]).toBe(' ')
    expect(vez.body).toBe('Lira · rodada 3')
    expect(vez.tag).toBe('vez-c1')
    expect(vez.data).toEqual({ url: '/c/c1/combate', tipo: 'vez', campanhaId: 'c1' })
    expect(vez.icon).toBe('/icons/icon-192.png')

    const sessao = buildSessaoNotification({
      campaignId: 'c1',
      campanha: longName,
      session: { id: 's1', title: 'A queda da torre', date: '2027-01-15' },
      action: 'created',
    })
    expect(sessao.title.length).toBeLessThanOrEqual(60)
    expect(sessao.title.startsWith('Sessão marcada em «')).toBe(true)
    expect(sessao.body).toBe('A queda da torre · 15/01/2027')
    expect(sessao.tag).toBe('sessao-c1-s1')
    expect(sessao.data.url).toBe('/c/c1/caderno/sessoes')

    const alterada = buildSessaoNotification({
      campaignId: 'c1',
      campanha: 'Mesa',
      session: { id: 's1', title: 'A queda da torre', date: '2027-01-15' },
      action: 'updated',
    })
    expect(alterada.title).toBe('Sessão alterada em «Mesa»')
    expect(alterada.tag).toBe(sessao.tag)

    const convite = buildConviteNotification({
      campaignId: 'c1',
      campanha: 'Mesa',
      nome: 'Ana',
      inviteId: 'inv1',
    })
    expect(convite.title).toBe('Convite aceito em «Mesa»')
    expect(convite.body).toBe('Ana entrou na mesa.')
    expect(convite.tag).toBe('convite-inv1')
    expect(convite.data.url).toBe('/c/c1/campanha')
  })

  it('fallbacks: campanha sem nome → «Mestral»; personagem vazio → «Seu personagem»; sessao sem titulo/data', () => {
    const vez = buildVezNotification({ campaignId: 'c1', campanha: '  ', personagem: '', rodada: 2 })
    expect(vez.title).toBe('É sua vez em «Mestral»')
    expect(vez.body).toBe('Seu personagem · rodada 2')

    const sessao = buildSessaoNotification({
      campaignId: 'c1',
      campanha: 'Mesa',
      session: { id: 's9', title: '', date: '' },
      action: 'created',
    })
    expect(sessao.body).toBe('Sessão')
    expect(sessao.tag).toBe('sessao-c1-s9')

    expect(truncate('abcdef', 4)).toBe('abc…')
    expect(truncate('um dois tres', 9, { word: true })).toBe('um dois…')
  })

  it('formato da assinatura + payload e o que a biblioteca web-push espera (pedido montado sem rede)', async () => {
    const { createECDH, randomBytes } = await import('node:crypto')
    const ecdh = createECDH('prime256v1')
    ecdh.generateKeys()
    const subscription = {
      endpoint: 'https://fcm.googleapis.com/fcm/send/abc',
      keys: {
        p256dh: ecdh.getPublicKey().toString('base64url'),
        auth: randomBytes(16).toString('base64url'),
      },
    }
    const keys = webpush.generateVAPIDKeys()
    const notification = buildVezNotification({
      campaignId: 'c1',
      campanha: 'Mesa',
      personagem: 'Lira',
      rodada: 1,
    })
    const details = webpush.generateRequestDetails(subscription, JSON.stringify(notification), {
      TTL: 600,
      urgency: 'normal',
      vapidDetails: {
        subject: 'mailto:avisos@mestral-rpg.com.br',
        publicKey: keys.publicKey,
        privateKey: keys.privateKey,
      },
    })
    expect(details.endpoint).toBe(subscription.endpoint)
    expect(details.method).toBe('POST')
    expect(details.headers.Authorization.startsWith('vapid ')).toBe(true)
    expect(details.headers.TTL).toBe(600)
    // p256dh (65 bytes, 0x04) e auth (16 bytes) tem o tamanho que o web-push exige
    expect(Buffer.from(subscription.keys.p256dh, 'base64url').length).toBe(65)
    expect(Buffer.from(subscription.keys.p256dh, 'base64url')[0]).toBe(4)
    expect(Buffer.from(subscription.keys.auth, 'base64url').length).toBe(16)
  })
})

describe('push — transporte padrao (web-push) com VAPID configurado', () => {
  it('boot com VAPID cria o transporte real sem lancar; /status diz configurado:true', async () => {
    const vapid = vapidEnv()
    // sem pushTransport: o buildApp usa `createWebPushTransport` (web-push + VAPID)
    const ctx = await createTestContext({ env: vapid.env })
    try {
      expect(ctx.app.pushNotifier.configured).toBe(true)
      const user = seedUser(ctx.db, { name: 'Vapid' })
      const tok = sessionFor(ctx.db, user.id).token
      const res = await call(ctx, 'GET', '/api/push/status', tok)
      expect(res.statusCode).toBe(200)
      expect(res.json().configurado).toBe(true)
      expect(res.json().vapidPublicKey).toBe(vapid.keys.publicKey)
    } finally {
      await ctx.cleanup()
    }
  })
})

describe('push — rotas: desligado (sem VAPID) nao quebra', () => {
  let ctx
  let transport
  let user
  let tok

  beforeAll(async () => {
    transport = createStubTransport()
    ctx = await createTestContext({ pushTransport: transport })
    user = seedUser(ctx.db, { name: 'Sem Vapid' })
    tok = sessionFor(ctx.db, user.id).token
  })

  afterAll(async () => {
    await ctx.cleanup()
  })

  it('GET /api/push/status diz configurado:false, vapidPublicKey:null e prefs:null (sem linha nao inventa defaults)', async () => {
    expect((await call(ctx, 'GET', '/api/push/status', null)).statusCode).toBe(401)
    const res = await call(ctx, 'GET', '/api/push/status', tok)
    expect(res.statusCode).toBe(200)
    expect(res.json()).toEqual({
      configurado: false,
      vapidPublicKey: null,
      prefs: null,
      aparelhos: { total: 0, itens: [] },
    })
  })

  it('rotas de assinatura/prefs continuam funcionando (aceitar e listar), mas nada e enviado', async () => {
    const sub = await subscribe(ctx, tok, 'https://fcm.googleapis.com/fcm/send/desligado')
    expect(sub.statusCode).toBe(201)
    const put = await call(ctx, 'PUT', '/api/push/prefs', tok, {
      convites: true,
      vez: false,
      sessao: true,
    })
    expect(put.statusCode).toBe(200)
    expect(put.json().prefs).toEqual({ convites: true, vez: false, sessao: true })
    const status = await call(ctx, 'GET', '/api/push/status', tok)
    expect(status.json().configurado).toBe(false)
    expect(status.json().aparelhos.total).toBe(1)

    const campaignId = seedCampaign(ctx.db, { name: 'Mesa Off', gmId: user.id })
    const result = await ctx.app.pushNotifier.notifySessionSaved({
      campaignId,
      actorUserId: 'outro-usuario',
      session: { id: 's1', title: 'Sessao', date: '2027-01-15' },
      action: 'created',
    })
    expect(result).toBe(0)
    await ctx.app.pushNotifier.idle()
    expect(transport.calls).toHaveLength(0)
    expect(ctx.app.pushNotifier.configured).toBe(false)
  })
})

describe('push — rotas: assinaturas, prefs, ownership e validacao', () => {
  let ctx
  let transport
  let a
  let b
  let aTok
  let bTok
  let keys

  beforeAll(async () => {
    const vapid = vapidEnv()
    keys = vapid.keys
    transport = createStubTransport()
    ctx = await createTestContext({ env: vapid.env, pushTransport: transport })
    a = seedUser(ctx.db, { name: 'Ana' })
    b = seedUser(ctx.db, { name: 'Bruno' })
    aTok = sessionFor(ctx.db, a.id).token
    bTok = sessionFor(ctx.db, b.id).token
  })

  afterAll(async () => {
    await ctx.cleanup()
  })

  it('todas as rotas exigem sessao (401)', async () => {
    expect((await call(ctx, 'GET', '/api/push/status', null)).statusCode).toBe(401)
    expect((await call(ctx, 'POST', '/api/push/subscriptions', null, fakeSubscription())).statusCode).toBe(401)
    expect((await call(ctx, 'DELETE', '/api/push/subscriptions/qualquer', null)).statusCode).toBe(401)
    expect((await call(ctx, 'POST', '/api/push/subscriptions/revoke-others', null, { keep: null })).statusCode).toBe(401)
    expect(
      (await call(ctx, 'PUT', '/api/push/prefs', null, { convites: true, vez: true, sessao: true })).statusCode,
    ).toBe(401)
  })

  it('GET /api/push/status com VAPID: configurado:true, chave publica, nunca segredo', async () => {
    const res = await call(ctx, 'GET', '/api/push/status', aTok)
    expect(res.statusCode).toBe(200)
    expect(res.json()).toEqual({
      configurado: true,
      vapidPublicKey: keys.publicKey,
      prefs: null,
      aparelhos: { total: 0, itens: [] },
    })
    const raw = res.body
    expect(raw).not.toContain(keys.privateKey)
    expect(raw).not.toContain('p256dh')
    expect(raw).not.toContain('endpoint')
  })

  it('POST /api/push/subscriptions valida payload (chaves, endpoint https de servico de push, strict)', async () => {
    const good = fakeSubscription()
    const shortKey = Buffer.from(randomBytes(10)).toString('base64url')
    const noPrefix = Buffer.concat([Buffer.from([2]), randomBytes(64)]).toString('base64url')
    const badCases = [
      { ...good, extra: true },
      { endpoint: good.endpoint },
      { endpoint: 'http://fcm.googleapis.com/fcm/send/x', keys: good.keys },
      { endpoint: 'https://evil.example.com/fcm/send/x', keys: good.keys },
      { endpoint: 'https://127.0.0.1/fcm/send/x', keys: good.keys },
      { endpoint: 'https://localhost/fcm/send/x', keys: good.keys },
      { endpoint: 'https://fcm.googleapis.com:8443/fcm/send/x', keys: good.keys },
      { endpoint: 'https://user:pass@fcm.googleapis.com/fcm/send/x', keys: good.keys },
      { endpoint: `https://fcm.googleapis.com/${'a'.repeat(2100)}`, keys: good.keys },
      { endpoint: good.endpoint, keys: { ...good.keys, p256dh: shortKey } },
      { endpoint: good.endpoint, keys: { ...good.keys, p256dh: noPrefix } },
      { endpoint: good.endpoint, keys: { ...good.keys, auth: shortKey } },
      { endpoint: good.endpoint, keys: { p256dh: good.keys.p256dh } },
      { endpoint: good.endpoint, keys: good.keys, expirationTime: 'amanha' },
    ]
    for (const payload of badCases) {
      const res = await call(ctx, 'POST', '/api/push/subscriptions', aTok, payload)
      expect(res.statusCode, JSON.stringify(payload).slice(0, 80)).toBe(400)
      expect(res.json().error).toBe('invalid_input')
    }
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM push_subscriptions').get().n).toBe(0)
  })

  it('POST cria (201) e re-assinar o mesmo endpoint faz upsert (200, mesmo id, chaves novas)', async () => {
    const sub = fakeSubscription('https://updates.push.services.mozilla.com/wpush/v2/abc')
    const first = await call(ctx, 'POST', '/api/push/subscriptions', aTok, sub)
    expect(first.statusCode).toBe(201)
    const id = first.json().id
    expect(typeof id).toBe('string')

    const rotated = { ...sub, keys: fakeSubscription().keys }
    const second = await call(ctx, 'POST', '/api/push/subscriptions', aTok, rotated)
    expect(second.statusCode).toBe(200)
    expect(second.json().id).toBe(id)

    const rows = ctx.db.prepare('SELECT id, user_id AS userId, endpoint, p256dh, auth, revoked_at AS revokedAt FROM push_subscriptions').all()
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({ id, userId: a.id, endpoint: sub.endpoint, revokedAt: null })
    expect(rows[0].p256dh).toBe(rotated.keys.p256dh)
    expect(rows[0].auth).toBe(rotated.keys.auth)

    const status = await call(ctx, 'GET', '/api/push/status', aTok)
    const body = status.json()
    expect(body.aparelhos.total).toBe(1)
    expect(body.aparelhos.itens).toHaveLength(1)
    expect(Object.keys(body.aparelhos.itens[0]).sort()).toEqual([
      'criadoEm',
      'id',
      'revogado',
      'ultimoUsoEm',
    ])
    expect(body.aparelhos.itens[0].id).toBe(id)
    expect(body.aparelhos.itens[0].revogado).toBe(false)
    // nunca devolve endpoint nem chaves
    expect(status.body).not.toContain(sub.endpoint)
    expect(status.body).not.toContain(sub.keys.p256dh)
    expect(status.body).not.toContain(sub.keys.auth)
  })

  it('ownership: B nao apaga assinatura de A (404) e DELETE de A e idempotente (204/204)', async () => {
    const aStatus = (await call(ctx, 'GET', '/api/push/status', aTok)).json()
    const aSubId = aStatus.aparelhos.itens[0].id

    const foreign = await call(ctx, 'DELETE', `/api/push/subscriptions/${aSubId}`, bTok)
    expect(foreign.statusCode).toBe(404)
    expect(foreign.json().error).toBe('not_found')
    expect((await call(ctx, 'GET', '/api/push/status', aTok)).json().aparelhos.total).toBe(1)
    expect((await call(ctx, 'GET', '/api/push/status', bTok)).json().aparelhos.total).toBe(0)

    expect((await call(ctx, 'DELETE', `/api/push/subscriptions/${aSubId}`, aTok)).statusCode).toBe(204)
    expect((await call(ctx, 'DELETE', `/api/push/subscriptions/${aSubId}`, aTok)).statusCode).toBe(204)
    expect((await call(ctx, 'DELETE', '/api/push/subscriptions/nao-existe', aTok)).statusCode).toBe(404)
    expect((await call(ctx, 'GET', '/api/push/status', aTok)).json().aparelhos.total).toBe(0)
  })

  it('revoke-others mantem `keep` e revoga as demais (contagem); keep:null revoga todas; validacao', async () => {
    const s1 = await subscribe(ctx, aTok, 'https://fcm.googleapis.com/fcm/send/r1')
    const s2 = await subscribe(ctx, aTok, 'https://fcm.googleapis.com/fcm/send/r2')
    const s3 = await subscribe(ctx, aTok, 'https://updates.push.services.mozilla.com/wpush/v2/r3')
    await subscribe(ctx, bTok, 'https://fcm.googleapis.com/fcm/send/b1')

    const kept = await call(ctx, 'POST', '/api/push/subscriptions/revoke-others', aTok, { keep: s2.id })
    expect(kept.statusCode).toBe(200)
    expect(kept.json()).toEqual({ revogadas: 2 })
    const after = await call(ctx, 'GET', '/api/push/status', aTok)
    expect(after.json().aparelhos.total).toBe(1)
    // itens traz todos (ativos e revogados) — o ativo e o unico com revogado:false
    const ativos = after.json().aparelhos.itens.filter((i) => i.revogado === false)
    expect(ativos.map((i) => i.id)).toEqual([s2.id])
    expect(after.json().aparelhos.itens.filter((i) => i.revogado === true).length).toBeGreaterThanOrEqual(2)
    // B nao foi afetado
    expect((await call(ctx, 'GET', '/api/push/status', bTok)).json().aparelhos.total).toBe(1)

    // revogadas ficam no banco com revoked_at (nao somem) e nao contam
    const revokedAt = (id) =>
      ctx.db.prepare('SELECT revoked_at AS r FROM push_subscriptions WHERE id = ?').get(id).r
    expect(revokedAt(s1.id)).not.toBeNull()
    expect(revokedAt(s3.id)).not.toBeNull()
    expect(revokedAt(s2.id)).toBeNull()

    const all = await call(ctx, 'POST', '/api/push/subscriptions/revoke-others', aTok, { keep: null })
    expect(all.json()).toEqual({ revogadas: 1 })
    expect((await call(ctx, 'GET', '/api/push/status', aTok)).json().aparelhos.total).toBe(0)

    // keep de outro usuario nao revoga nada de B nem aceita lixo
    const badKeep = await call(ctx, 'POST', '/api/push/subscriptions/revoke-others', aTok, { keep: 42 })
    expect(badKeep.statusCode).toBe(400)
    const extra = await call(ctx, 'POST', '/api/push/subscriptions/revoke-others', aTok, { keep: null, x: 1 })
    expect(extra.statusCode).toBe(400)
    const empty = await call(ctx, 'POST', '/api/push/subscriptions/revoke-others', aTok, {})
    expect(empty.statusCode).toBe(200)
    expect(empty.json()).toEqual({ revogadas: 0 })
  })

  it('PUT /api/push/prefs: estrito, 3 booleanos obrigatorios, persiste por usuario', async () => {
    const ok = await call(ctx, 'PUT', '/api/push/prefs', aTok, {
      convites: false,
      vez: true,
      sessao: false,
    })
    expect(ok.statusCode).toBe(200)
    expect(ok.json()).toEqual({ prefs: { convites: false, vez: true, sessao: false } })

    for (const bad of [
      { convites: true, vez: true },
      { convites: true, vez: true, sessao: 'sim' },
      { convites: true, vez: true, sessao: true, extra: false },
      {},
    ]) {
      const res = await call(ctx, 'PUT', '/api/push/prefs', aTok, bad)
      expect(res.statusCode).toBe(400)
      expect(res.json().error).toBe('invalid_input')
    }

    expect((await call(ctx, 'GET', '/api/push/status', aTok)).json().prefs).toEqual({
      convites: false,
      vez: true,
      sessao: false,
    })
    // B continua sem linha de prefs (prefs sao por usuario)
    const bStatus = (await call(ctx, 'GET', '/api/push/status', bTok)).json()
    expect(bStatus.prefs).toBeNull()
  })

  it('re-assinar apos revogar (mesmo endpoint) devolve o mesmo id e volta a contar', async () => {
    const sub = fakeSubscription('https://fcm.googleapis.com/fcm/send/volta')
    const first = await call(ctx, 'POST', '/api/push/subscriptions', bTok, sub)
    expect(first.statusCode).toBe(201)
    const id = first.json().id
    expect((await call(ctx, 'DELETE', `/api/push/subscriptions/${id}`, bTok)).statusCode).toBe(204)
    const again = await call(ctx, 'POST', '/api/push/subscriptions', bTok, sub)
    expect(again.statusCode).toBe(200)
    expect(again.json().id).toBe(id)
    const row = ctx.db.prepare('SELECT revoked_at AS revokedAt FROM push_subscriptions WHERE id = ?').get(id)
    expect(row.revokedAt).toBeNull()
  })
})

describe('push — REV24 (FIX-PU1): prefs sem default implicito, revogado x ausente, inviteId', () => {
  let ctx
  let transport
  let vapid

  beforeAll(async () => {
    vapid = vapidEnv()
    transport = createStubTransport()
    ctx = await createTestContext({
      env: {
        ...vapid.env,
        MAIL_FROM: 'Mestral RPG <nao-responda@mestral-rpg.com.br>',
        MAIL_LINK_BASE: 'https://mestral-rpg.com.br',
      },
      pushTransport: transport,
    })
  })

  afterAll(async () => {
    await ctx.cleanup()
  })

  it('REV24-01: assinatura sem linha de prefs NAO recebe nada; so depois do PUT /prefs', async () => {
    const team = await setupTeam(ctx, { name: 'Mesa Sem Prefs', playerPrefs: null })
    transport.calls.length = 0

    const status = (await call(ctx, 'GET', '/api/push/status', team.playerTok)).json()
    expect(status.prefs).toBeNull()
    expect(status.aparelhos.total).toBe(1)

    await call(ctx, 'POST', `/api/campaigns/${team.campaignId}/sessions`, team.gmTok, {
      title: 'Antes das prefs',
      date: '2027-07-01',
    })
    await ctx.app.pushNotifier.idle()
    expect(transport.calls).toHaveLength(0)

    // liga SO "sessao": o aviso passa a chegar
    await call(ctx, 'PUT', '/api/push/prefs', team.playerTok, {
      convites: false,
      vez: true,
      sessao: true,
    })
    await call(ctx, 'POST', `/api/campaigns/${team.campaignId}/sessions`, team.gmTok, {
      title: 'Depois das prefs',
      date: '2027-07-02',
    })
    await ctx.app.pushNotifier.idle()
    expect(transport.calls).toHaveLength(1)
    expect(transport.calls[0].payload.body).toBe('Depois das prefs · 02/07/2027')
  })

  it('REV24-01: POST /subscriptions NAO grava prefs (a linha nasce no PUT) e rejeita `prefs` no corpo (strict)', async () => {
    const user = seedUser(ctx.db, { name: 'Banner' })
    const tok = sessionFor(ctx.db, user.id).token
    const sub = fakeSubscription('https://fcm.googleapis.com/fcm/send/banner')

    // o contrato do PU1/FIX-PU1 e `{ endpoint, expirationTime, keys }` estrito:
    // mandar `prefs` no POST e chave extra -> 400 e nada e gravado
    const withPrefs = await call(ctx, 'POST', '/api/push/subscriptions', tok, {
      ...sub,
      prefs: { convites: false, vez: true, sessao: false },
    })
    expect(withPrefs.statusCode).toBe(400)
    expect(withPrefs.json().error).toBe('invalid_input')
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM push_subscriptions WHERE user_id = ?').get(user.id).n).toBe(0)

    const created = await call(ctx, 'POST', '/api/push/subscriptions', tok, sub)
    expect(created.statusCode).toBe(201)
    expect(Object.keys(created.json())).toEqual(['id'])
    // sem linha de prefs: prefs:null e nenhum tipo ligado
    const status = (await call(ctx, 'GET', '/api/push/status', tok)).json()
    expect(status.prefs).toBeNull()
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM notification_prefs WHERE user_id = ?').get(user.id).n).toBe(0)

    // a linha nasce no PUT /prefs (e o upsert posterior nao a apaga)
    const put = await call(ctx, 'PUT', '/api/push/prefs', tok, {
      convites: false,
      vez: true,
      sessao: false,
    })
    expect(put.statusCode).toBe(200)
    const again = await call(ctx, 'POST', '/api/push/subscriptions', tok, sub)
    expect(again.statusCode).toBe(200)
    expect(again.json().id).toBe(created.json().id)
    expect((await call(ctx, 'GET', '/api/push/status', tok)).json().prefs).toEqual({
      convites: false,
      vez: true,
      sessao: false,
    })
  })

  it('REV24-04: GET /status distingue revogado (revogado:true) de ausente (id fora da lista)', async () => {
    const user = seedUser(ctx.db, { name: 'Estados' })
    const tok = sessionFor(ctx.db, user.id).token
    const sub = await subscribe(ctx, tok, 'https://fcm.googleapis.com/fcm/send/estados')

    let status = (await call(ctx, 'GET', '/api/push/status', tok)).json()
    expect(status.aparelhos).toEqual({
      total: 1,
      itens: [{ id: sub.id, criadoEm: expect.any(String), ultimoUsoEm: expect.any(String), revogado: false }],
    })

    // desativado pelo usuario -> continua listado, revogado:true, total 0
    expect((await call(ctx, 'DELETE', `/api/push/subscriptions/${sub.id}`, tok)).statusCode).toBe(204)
    status = (await call(ctx, 'GET', '/api/push/status', tok)).json()
    expect(status.aparelhos.total).toBe(0)
    expect(status.aparelhos.itens).toHaveLength(1)
    expect(status.aparelhos.itens[0]).toMatchObject({ id: sub.id, revogado: true })

    // linha apagada (404/410 do servico de push) -> ausente: some da lista
    ctx.db.prepare('DELETE FROM push_subscriptions WHERE id = ?').run(sub.id)
    status = (await call(ctx, 'GET', '/api/push/status', tok)).json()
    expect(status.aparelhos).toEqual({ total: 0, itens: [] })
  })
})

describe('push — despacho nos eventos (transporte stubado)', () => {
  let ctx
  let transport
  let logcap
  let env

  beforeAll(async () => {
    const vapid = vapidEnv()
    env = {
      ...vapid.env,
      MAIL_FROM: 'Mestral RPG <nao-responda@mestral-rpg.com.br>',
      MAIL_LINK_BASE: 'https://mestral-rpg.com.br',
    }
    transport = createStubTransport()
    logcap = captureLogger()
    ctx = await createTestContext({ env, pushTransport: transport, logger: logcap.logger })
  })

  afterAll(async () => {
    await ctx.cleanup()
  })

  it('sessao criada/alterada -> push "sessao" aos membros (nunca ao ator); excluida -> silencio', async () => {
    const team = await setupTeam(ctx, { name: 'Mesa Sessao' })
    transport.calls.length = 0

    const created = await call(ctx, 'POST', `/api/campaigns/${team.campaignId}/sessions`, team.gmTok, {
      title: 'A queda da torre',
      date: '2027-01-15',
      summary: 'inicio',
    })
    expect(created.statusCode).toBe(201)
    await ctx.app.pushNotifier.idle()

    expect(transport.calls).toHaveLength(1)
    const sent = transport.calls[0]
    expect(sent.subscription.endpoint).toBe(team.playerSub.endpoint)
    expect(sent.payload).toEqual({
      title: 'Sessão marcada em «Mesa Sessao»',
      body: 'A queda da torre · 15/01/2027',
      tag: `sessao-${team.campaignId}-${created.json().session.id}`,
      icon: '/icons/icon-192.png',
      data: {
        url: `/c/${team.campaignId}/caderno/sessoes`,
        tipo: 'sessao',
        campanhaId: team.campaignId,
      },
    })
    // o ator (GM, que tambem tem assinatura) nunca recebe
    expect(transport.calls.some((c) => c.subscription.endpoint === team.gmSub.endpoint)).toBe(false)
    // payload de push nao carrega resumo/nota/token
    expect(sent.raw).not.toContain('inicio')
    expect(Object.keys(sent.payload.data).sort()).toEqual(['campanhaId', 'tipo', 'url'])

    const sessionId = created.json().session.id
    const patched = await call(
      ctx,
      'PATCH',
      `/api/campaigns/${team.campaignId}/sessions/${sessionId}`,
      team.gmTok,
      { summary: 'mudou' },
    )
    expect(patched.statusCode).toBe(200)
    await ctx.app.pushNotifier.idle()
    expect(transport.calls).toHaveLength(2)
    expect(transport.calls[1].payload.title).toBe('Sessão alterada em «Mesa Sessao»')
    expect(transport.calls[1].payload.tag).toBe(transport.calls[0].payload.tag)
    expect(transport.calls[1].payload.data.tipo).toBe('sessao')

    // retry idempotente nao reenvia
    await call(ctx, 'PATCH', `/api/campaigns/${team.campaignId}/sessions/${sessionId}`, team.gmTok, {
      title: 'Outro',
    })
    await ctx.app.pushNotifier.idle()
    expect(transport.calls).toHaveLength(3)

    const del = await call(ctx, 'DELETE', `/api/campaigns/${team.campaignId}/sessions/${sessionId}`, team.gmTok)
    expect(del.statusCode).toBe(204)
    await ctx.app.pushNotifier.idle()
    expect(transport.calls).toHaveLength(3)
  })

  it('tipo desligado nas prefs: nao envia "sessao" e volta a enviar quando religado', async () => {
    const team = await setupTeam(ctx, { name: 'Mesa Prefs' })
    transport.calls.length = 0

    const off = await call(ctx, 'PUT', '/api/push/prefs', team.playerTok, {
      convites: true,
      vez: true,
      sessao: false,
    })
    expect(off.statusCode).toBe(200)

    await call(ctx, 'POST', `/api/campaigns/${team.campaignId}/sessions`, team.gmTok, {
      title: 'Silenciosa',
      date: '2027-02-01',
    })
    await ctx.app.pushNotifier.idle()
    expect(transport.calls).toHaveLength(0)

    await call(ctx, 'PUT', '/api/push/prefs', team.playerTok, {
      convites: true,
      vez: true,
      sessao: true,
    })
    await call(ctx, 'POST', `/api/campaigns/${team.campaignId}/sessions`, team.gmTok, {
      title: 'Falante',
      date: '2027-02-02',
    })
    await ctx.app.pushNotifier.idle()
    expect(transport.calls).toHaveLength(1)
    expect(transport.calls[0].payload.body).toBe('Falante · 02/02/2027')
  })

  it('usuario online na campanha (presenceSnapshot) nao recebe push', async () => {
    const team = await setupTeam(ctx, { name: 'Mesa Online' })
    transport.calls.length = 0
    const original = ctx.app.hub.presenceSnapshot
    ctx.app.hub.presenceSnapshot = (campaignId) =>
      campaignId === team.campaignId ? [{ userId: team.player.id, role: 'player' }] : []
    try {
      const created = await call(ctx, 'POST', `/api/campaigns/${team.campaignId}/sessions`, team.gmTok, {
        title: 'Online',
        date: '2027-03-01',
      })
      expect(created.statusCode).toBe(201)
      await ctx.app.pushNotifier.idle()
      expect(transport.calls).toHaveLength(0)
    } finally {
      ctx.app.hub.presenceSnapshot = original
    }
  })

  it('assinatura revogada nao recebe; assinatura remanescente recebe', async () => {
    const team = await setupTeam(ctx, { name: 'Mesa Revogada' })
    transport.calls.length = 0
    // jogador com 2 aparelhos; desativa um
    const second = await subscribe(ctx, team.playerTok)
    await call(ctx, 'DELETE', `/api/push/subscriptions/${second.id}`, team.playerTok)

    await call(ctx, 'POST', `/api/campaigns/${team.campaignId}/sessions`, team.gmTok, {
      title: 'Meio aparelho',
      date: '2027-03-02',
    })
    await ctx.app.pushNotifier.idle()
    expect(transport.calls).toHaveLength(1)
    expect(transport.calls[0].subscription.endpoint).toBe(team.playerSub.endpoint)

    // desativa tambem o primeiro -> nada
    await call(ctx, 'DELETE', `/api/push/subscriptions/${team.playerSub.id}`, team.playerTok)
    await call(ctx, 'POST', `/api/campaigns/${team.campaignId}/sessions`, team.gmTok, {
      title: 'Sem aparelho',
      date: '2027-03-03',
    })
    await ctx.app.pushNotifier.idle()
    expect(transport.calls).toHaveLength(1)
  })

  it('convite aceito (accept) -> push "convites" ao criador do convite, com nome de quem entrou', async () => {
    const team = await setupTeam(ctx, { name: 'Mesa Convite' })
    // o criador do convite (GM) precisa ter "convites" ligado nas prefs
    await call(ctx, 'PUT', '/api/push/prefs', team.gmTok, ALL_PREFS)
    transport.calls.length = 0
    const email = `novo-${randomBytes(4).toString('hex')}@example.com`
    const invite = await call(ctx, 'POST', `/api/campaigns/${team.campaignId}/invites`, team.gmTok, {
      email,
      note: 'Bem-vindo',
    })
    expect(invite.statusCode).toBe(201)
    const mail = outbox(ctx.app).filter((m) => m.to === email).pop()
    const token = extractInviteToken(mail)
    expect(token).toBeTruthy()

    const accept = await call(ctx, 'POST', `/api/invites/${token}/accept`, null, {
      email,
      name: 'Novo Jogador',
      password: 'senha-boa-1234',
    })
    expect(accept.statusCode).toBe(201)
    await ctx.app.pushNotifier.idle()

    expect(transport.calls).toHaveLength(1)
    const sent = transport.calls[0]
    expect(sent.subscription.endpoint).toBe(team.gmSub.endpoint)
    expect(sent.payload).toEqual({
      title: 'Convite aceito em «Mesa Convite»',
      body: 'Novo Jogador entrou na mesa.',
      tag: `convite-${invite.json().invite.id}`,
      icon: '/icons/icon-192.png',
      data: {
        url: `/c/${team.campaignId}/campanha`,
        tipo: 'convites',
        campanhaId: team.campaignId,
        inviteId: invite.json().invite.id,
      },
    })
    expect(sent.raw).not.toContain(token)
    expect(sent.raw).not.toContain(email)
  })

  it('convite aceito (join, conta existente) -> push "convites"; alreadyMember nao repete', async () => {
    const team = await setupTeam(ctx, { name: 'Mesa Join' })
    await call(ctx, 'PUT', '/api/push/prefs', team.gmTok, ALL_PREFS)
    const outsider = seedUser(ctx.db, { name: 'Visitante' })
    const outTok = sessionFor(ctx.db, outsider.id).token
    await subscribe(ctx, outTok)
    transport.calls.length = 0

    const invite = await call(ctx, 'POST', `/api/campaigns/${team.campaignId}/invites`, team.gmTok, {
      email: outsider.email,
    })
    expect(invite.statusCode).toBe(201)
    const mail = outbox(ctx.app).filter((m) => m.to === outsider.email).pop()
    const token = extractInviteToken(mail)

    const joined = await call(ctx, 'POST', `/api/invites/${token}/join`, outTok, {})
    expect(joined.statusCode).toBe(200)
    expect(joined.json().alreadyMember).toBe(false)
    await ctx.app.pushNotifier.idle()
    expect(transport.calls).toHaveLength(1)
    expect(transport.calls[0].subscription.endpoint).toBe(team.gmSub.endpoint)
    expect(transport.calls[0].payload.body).toBe('Visitante entrou na mesa.')
    expect(transport.calls[0].payload.data.tipo).toBe('convites')
    expect(transport.calls[0].payload.data.inviteId).toBe(invite.json().invite.id)
    expect(transport.calls[0].payload.tag).toBe(`convite-${invite.json().invite.id}`)

    // segunda chamada (ja membro) nao consome nem notifica
    const again = await call(ctx, 'POST', `/api/invites/${token}/join`, outTok, {})
    expect(again.statusCode).toBe(404)
    await ctx.app.pushNotifier.idle()
    expect(transport.calls).toHaveLength(1)
  })

  it('combate: "vez" so quando o turno chega ao personagem do jogador (nunca ao ator), com dedupe por combate/rodada/combatente e skip-turn', async () => {
    const team = await setupTeam(ctx, { name: 'Mesa Combate' })
    const charId = seedCharacter(ctx.db, { campaignId: team.campaignId, ownerUserId: team.player.id, name: 'Lira' })
    transport.calls.length = 0

    const created = await call(ctx, 'POST', `/api/campaigns/${team.campaignId}/combat`, team.gmTok, {
      title: 'Duelo',
    })
    expect(created.statusCode).toBe(201)
    await ctx.app.pushNotifier.idle()
    expect(transport.calls).toHaveLength(0)

    const added1 = await call(ctx, 'POST', `/api/campaigns/${team.campaignId}/combat/combatants`, team.gmTok, {
      characterId: charId,
      initiative: 20,
    })
    expect(added1.statusCode).toBe(201)
    const added2 = await call(ctx, 'POST', `/api/campaigns/${team.campaignId}/combat/combatants`, team.gmTok, {
      name: 'Goblin',
      initiative: 5,
    })
    expect(added2.statusCode).toBe(201)
    await ctx.app.pushNotifier.idle()
    expect(transport.calls).toHaveLength(0)

    // turno 1 (Goblin, sem dono) -> nada
    const adv1 = await call(ctx, 'POST', `/api/campaigns/${team.campaignId}/combat/advance`, team.gmTok, {
      direction: 'next',
    })
    expect(adv1.statusCode).toBe(200)
    await ctx.app.pushNotifier.idle()
    expect(transport.calls).toHaveLength(0)

    // volta para a Lira (rodada 2) -> push "vez"
    const adv2 = await call(ctx, 'POST', `/api/campaigns/${team.campaignId}/combat/advance`, team.gmTok, {
      direction: 'next',
    })
    expect(adv2.statusCode).toBe(200)
    await ctx.app.pushNotifier.idle()
    expect(transport.calls).toHaveLength(1)
    const vez = transport.calls[0]
    expect(vez.subscription.endpoint).toBe(team.playerSub.endpoint)
    expect(vez.payload).toEqual({
      title: 'É sua vez em «Mesa Combate»',
      body: 'Lira · rodada 2',
      tag: `vez-${team.campaignId}`,
      icon: '/icons/icon-192.png',
      data: { url: `/c/${team.campaignId}/combate`, tipo: 'vez', campanhaId: team.campaignId },
    })

    // voltar um turno (Goblin) e avancar de novo (Lira, MESMA rodada) -> dedupe
    await call(ctx, 'POST', `/api/campaigns/${team.campaignId}/combat/advance`, team.gmTok, {
      direction: 'previous',
    })
    await ctx.app.pushNotifier.idle()
    expect(transport.calls).toHaveLength(1)
    await call(ctx, 'POST', `/api/campaigns/${team.campaignId}/combat/advance`, team.gmTok, {
      direction: 'next',
    })
    await ctx.app.pushNotifier.idle()
    expect(transport.calls).toHaveLength(1)

    // skip-turn no turno da Lira (vai para o Goblin) -> nada; depois volta (rodada 3) -> novo push
    const skipped = await call(ctx, 'POST', `/api/campaigns/${team.campaignId}/combat/skip-turn`, team.gmTok, {})
    expect(skipped.statusCode).toBe(200)
    await ctx.app.pushNotifier.idle()
    expect(transport.calls).toHaveLength(1)

    await call(ctx, 'POST', `/api/campaigns/${team.campaignId}/combat/skip-turn`, team.gmTok, {})
    await ctx.app.pushNotifier.idle()
    expect(transport.calls).toHaveLength(2)
    expect(transport.calls[1].payload.body).toBe('Lira · rodada 3')
  })

  it('410 e 404 do servico de push APAGAM a assinatura; 5xx e erro de rede descartam sem retry', async () => {
    // 410 -> apaga
    let mode = 'gone'
    const transport2 = createStubTransport((subscription, payload, index) => {
      if (mode === 'gone') return { statusCode: 410 }
      if (mode === 'throw410') throw Object.assign(new Error('gone'), { statusCode: 410 })
      if (mode === 'fail') return { statusCode: 503 }
      if (mode === 'throw') throw new Error('network')
      return { statusCode: 201 }
    })
    const localCtx = await createTestContext({ env, pushTransport: transport2 })
    try {
      const team = await setupTeam(localCtx, { name: 'Mesa GONE' })
      const send = () =>
        call(localCtx, 'POST', `/api/campaigns/${team.campaignId}/sessions`, team.gmTok, {
          title: 'Sessao',
          date: '2027-04-01',
        })
      const activeCount = (userId) =>
        localCtx.db
          .prepare('SELECT COUNT(*) AS n FROM push_subscriptions WHERE user_id = ? AND revoked_at IS NULL')
          .get(userId).n

      // 410: 1 chamada, assinatura apagada
      await send()
      await localCtx.app.pushNotifier.idle()
      expect(transport2.calls).toHaveLength(1)
      expect(activeCount(team.player.id)).toBe(0)
      expect(localCtx.db.prepare('SELECT COUNT(*) AS n FROM push_subscriptions WHERE id = ?').get(team.playerSub.id).n).toBe(0)

      // evento seguinte: ninguem para notificar -> nenhuma chamada
      await send()
      await localCtx.app.pushNotifier.idle()
      expect(transport2.calls).toHaveLength(1)

      // 410 lancado como erro (web-push rejeita) -> tambem apaga
      mode = 'throw410'
      const subB = await subscribe(localCtx, team.playerTok)
      await send()
      await localCtx.app.pushNotifier.idle()
      expect(transport2.calls).toHaveLength(2)
      expect(localCtx.db.prepare('SELECT COUNT(*) AS n FROM push_subscriptions WHERE id = ?').get(subB.id).n).toBe(0)

      // 404 -> apaga
      mode = 'gone'
      const subC = await subscribe(localCtx, team.playerTok)
      transport2.calls.length = 0
      await send()
      await localCtx.app.pushNotifier.idle()
      expect(localCtx.db.prepare('SELECT COUNT(*) AS n FROM push_subscriptions WHERE id = ?').get(subC.id).n).toBe(0)

      // 503 -> mantem, sem retry (1 chamada por evento)
      mode = 'fail'
      const subD = await subscribe(localCtx, team.playerTok)
      transport2.calls.length = 0
      await send()
      await localCtx.app.pushNotifier.idle()
      expect(transport2.calls).toHaveLength(1)
      expect(activeCount(team.player.id)).toBe(1)
      expect(localCtx.db.prepare('SELECT revoked_at AS r FROM push_subscriptions WHERE id = ?').get(subD.id).r).toBeNull()

      // erro de rede -> mantem, sem retry
      mode = 'throw'
      transport2.calls.length = 0
      await send()
      await localCtx.app.pushNotifier.idle()
      expect(transport2.calls).toHaveLength(1)
      expect(activeCount(team.player.id)).toBe(1)
    } finally {
      await localCtx.cleanup()
    }
  })

  it('limiter por usuario: acima do teto por minuto o aviso e descartado', async () => {
    const transport3 = createStubTransport()
    const localCtx = await createTestContext({
      env: { ...env, PUSH_MAX_PER_USER_PER_MINUTE: '2' },
      pushTransport: transport3,
    })
    try {
      const team = await setupTeam(localCtx, { name: 'Mesa Limite' })
      transport3.calls.length = 0
      for (let i = 1; i <= 3; i += 1) {
        const res = await call(localCtx, 'POST', `/api/campaigns/${team.campaignId}/sessions`, team.gmTok, {
          title: `Sessao ${i}`,
          date: '2027-05-0' + i,
        })
        expect(res.statusCode).toBe(201)
        await localCtx.app.pushNotifier.idle()
      }
      expect(transport3.calls).toHaveLength(2)
    } finally {
      await localCtx.cleanup()
    }
  })

  it('logs nunca contam endpoint inteiro, p256dh, auth nem chave VAPID privada', async () => {
    const team = await setupTeam(ctx, { name: 'Mesa Logs' })
    transport.calls.length = 0
    await call(ctx, 'POST', `/api/campaigns/${team.campaignId}/sessions`, team.gmTok, {
      title: 'Logs',
      date: '2027-06-01',
    })
    await ctx.app.pushNotifier.idle()
    expect(transport.calls).toHaveLength(1)

    const dump = JSON.stringify(logcap.records)
    expect(dump).toContain('push.sent')
    const row = ctx.db
      .prepare('SELECT endpoint, p256dh, auth FROM push_subscriptions WHERE id = ?')
      .get(team.playerSub.id)
    expect(dump).not.toContain(row.endpoint)
    expect(dump).not.toContain(row.p256dh)
    expect(dump).not.toContain(row.auth)
    expect(dump).not.toContain(env.VAPID_PRIVATE_KEY)
    expect(dump).not.toContain(env.VAPID_PUBLIC_KEY)
  })

  it('config invalida (chave privada malformada) -> desligado com config_warning, sem lancar', async () => {
    const localLog = captureLogger()
    const localCtx = await createTestContext({
      env: {
        VAPID_PUBLIC_KEY: env.VAPID_PUBLIC_KEY,
        VAPID_PRIVATE_KEY: 'nao-e-uma-chave',
        VAPID_SUBJECT: 'mailto:avisos@mestral-rpg.com.br',
      },
      logger: localLog.logger,
    })
    try {
      expect(localCtx.config.pushEnabled).toBe(false)
      expect(localCtx.config.pushConfigWarning).toBe(true)
      expect(localCtx.config.pushConfigIssue).toBe('invalid_private_key')
      expect(localCtx.app.pushNotifier.configured).toBe(false)
      const warning = localLog.records.find((r) => r.msg === 'config_warning')
      expect(warning).toBeTruthy()
      expect(warning.fields.issue).toBe('invalid_private_key')
      expect(JSON.stringify(localLog.records)).not.toContain('nao-e-uma-chave')
    } finally {
      await localCtx.cleanup()
    }
  })

  it('REV30-11 (FIX-PU4): sem inviteId o payload sai com data.inviteId:null (nunca string vazia)', async () => {
    const team = await setupTeam(ctx, { name: 'Mesa Sem Convite' })
    transport.calls.length = 0
    await ctx.app.pushNotifier.notifyInviteAccepted({
      campaignId: team.campaignId,
      actorUserId: team.gm.id,
      inviterUserId: team.player.id,
      acceptedByName: 'Sem Id',
    })
    await ctx.app.pushNotifier.idle()
    expect(transport.calls).toHaveLength(1)
    expect(transport.calls[0].payload.tag).toBe('convite-')
    expect(transport.calls[0].payload.data.inviteId).toBeNull()
  })
})

describe('push — REV24-03 (FIX-PU1): logout com `{ pushId }` revoga a assinatura do aparelho', () => {
  let ctx
  let transport
  let vapid

  beforeAll(async () => {
    vapid = vapidEnv()
    transport = createStubTransport()
    ctx = await createTestContext({ env: vapid.env, pushTransport: transport })
  })

  afterAll(async () => {
    await ctx.cleanup()
  })

  it('logout com pushId revoga a assinatura do proprio usuario na mesma requisicao (e a sessao)', async () => {
    const user = seedUser(ctx.db, { name: 'Saindo' })
    const tok1 = sessionFor(ctx.db, user.id).token
    const tok2 = sessionFor(ctx.db, user.id).token
    const sub = await subscribe(ctx, tok1)

    const out = await call(ctx, 'POST', '/api/auth/logout', tok1, { pushId: sub.id })
    expect(out.statusCode).toBe(204)

    // sessao revogada
    expect((await call(ctx, 'GET', '/api/auth/me', tok1)).statusCode).toBe(401)
    // assinatura revogada (linha fica com revoked_at -> revogado:true, total 0)
    const status = (await call(ctx, 'GET', '/api/push/status', tok2)).json()
    expect(status.aparelhos.total).toBe(0)
    expect(status.aparelhos.itens).toEqual([
      { id: sub.id, criadoEm: expect.any(String), ultimoUsoEm: expect.any(String), revogado: true },
    ])
  })

  it('logout sem corpo continua igual (204) e NAO mexe na assinatura', async () => {
    const user = seedUser(ctx.db, { name: 'SemCorpo' })
    const tok = sessionFor(ctx.db, user.id).token
    const tok2 = sessionFor(ctx.db, user.id).token
    const sub = await subscribe(ctx, tok)
    expect((await call(ctx, 'POST', '/api/auth/logout', tok)).statusCode).toBe(204)
    const status = (await call(ctx, 'GET', '/api/push/status', tok2)).json()
    expect(status.aparelhos.total).toBe(1)
    expect(status.aparelhos.itens[0]).toMatchObject({ id: sub.id, revogado: false })
  })

  it('pushId de outro usuario e ignorado (204, sem oraculo); corpo invalido -> 204 sem revogar nada', async () => {
    const a = seedUser(ctx.db, { name: 'Dono' })
    const b = seedUser(ctx.db, { name: 'Outro' })
    const aTok = sessionFor(ctx.db, a.id).token
    const aTok2 = sessionFor(ctx.db, a.id).token
    const bTok = sessionFor(ctx.db, b.id).token
    const bSub = await subscribe(ctx, bTok)

    // A tenta revogar a assinatura de B no proprio logout -> 204, nada acontece com B
    expect((await call(ctx, 'POST', '/api/auth/logout', aTok, { pushId: bSub.id })).statusCode).toBe(204)
    const bStatus = (await call(ctx, 'GET', '/api/push/status', bTok)).json()
    expect(bStatus.aparelhos.total).toBe(1)
    expect(bStatus.aparelhos.itens[0].revogado).toBe(false)

    // corpo invalido = comportamento atual: 204, so a sessao sai; assinatura intacta
    const own = await subscribe(ctx, aTok2)
    const aTok3 = sessionFor(ctx.db, a.id).token
    const bad = await call(ctx, 'POST', '/api/auth/logout', aTok2, { pushId: 123 })
    expect(bad.statusCode).toBe(204)
    expect((await call(ctx, 'GET', '/api/auth/me', aTok2)).statusCode).toBe(401)
    const aStatus = (await call(ctx, 'GET', '/api/push/status', aTok3)).json()
    expect(aStatus.aparelhos.total).toBe(1)
    expect(aStatus.aparelhos.itens[0]).toMatchObject({ id: own.id, revogado: false })
  })
})

describe('push — housekeeping: assinatura revogada fica retida 7 dias e depois e expurgada', () => {
  it('purgePushSubscriptions remove so as revogadas com revoked_at vencido; ativas e recentes ficam', async () => {
    const { purgePushSubscriptions, runHousekeeping } = await import('../src/housekeeping.js')
    const ctx2 = await createTestContext()
    try {
      const user = seedUser(ctx2.db, { name: 'Retencao' })
      const tok = sessionFor(ctx2.db, user.id).token
      const ativa = await subscribe(ctx2, tok, 'https://fcm.googleapis.com/fcm/send/ativa')
      const velha = await subscribe(ctx2, tok, 'https://fcm.googleapis.com/fcm/send/velha')
      const recente = await subscribe(ctx2, tok, 'https://fcm.googleapis.com/fcm/send/recente')
      const now = new Date('2027-08-10T12:00:00.000Z')
      const old = '2027-08-01T00:00:00.000Z'
      const yesterday = '2027-08-09T12:00:00.000Z'
      ctx2.db.prepare('UPDATE push_subscriptions SET revoked_at = ? WHERE id = ?').run(old, velha.id)
      ctx2.db.prepare('UPDATE push_subscriptions SET revoked_at = ? WHERE id = ?').run(yesterday, recente.id)

      // status ainda mostra as revogadas retidas (revogado:true), total = 1
      const status = (await call(ctx2, 'GET', '/api/push/status', tok)).json()
      expect(status.aparelhos.total).toBe(1)
      expect(status.aparelhos.itens.filter((i) => i.revogado).map((i) => i.id).sort()).toEqual(
        [velha.id, recente.id].sort(),
      )

      expect(purgePushSubscriptions(ctx2.db, { now, retentionDays: 7 })).toBe(1)
      const restantes = ctx2.db.prepare('SELECT id FROM push_subscriptions ORDER BY id').all().map((r) => r.id)
      expect(restantes).toEqual([ativa.id, recente.id].sort())
      // passou da retencao -> recente tambem sai; ativa nunca
      expect(purgePushSubscriptions(ctx2.db, { now: new Date('2027-08-20T00:00:00.000Z'), retentionDays: 7 })).toBe(1)
      expect(ctx2.db.prepare('SELECT id FROM push_subscriptions').all().map((r) => r.id)).toEqual([ativa.id])

      // runHousekeeping usa config.pushRetentionDays (default 7) e devolve a contagem
      ctx2.db.prepare('UPDATE push_subscriptions SET revoked_at = ? WHERE id = ?').run(old, ativa.id)
      const counts = runHousekeeping(ctx2.db, ctx2.config, { now })
      expect(counts.pushSubscriptionsPurged).toBe(1)
    } finally {
      await ctx2.cleanup()
    }
  })
})

describe('push — REV30 (FIX-PU4): dedupe podado, teto de assinaturas e PUSH_ALLOWED_HOSTS', () => {
  it('REV30-03: dedupe de `vez` expira por TTL, e podado na varredura e tem teto de entradas (nao cresce sem limite)', () => {
    const dedupe = createVezDedupe({ ttlMs: 30000, maxEntries: 5 })
    const t0 = 1_000_000

    // TTL por entrada: dentro da janela suprime; no limite, o acesso apaga e libera
    dedupe.mark('k1', t0)
    expect(dedupe.isSuppressed('k1', t0 + 1)).toBe(true)
    expect(dedupe.size()).toBe(1)
    expect(dedupe.isSuppressed('k1', t0 + 30000)).toBe(false)
    expect(dedupe.size()).toBe(0)

    // teto de tamanho: 50 chaves distintas -> nunca passa de maxEntries
    for (let i = 0; i < 50; i += 1) dedupe.mark(`vez:${i}`, t0)
    expect(dedupe.size()).toBe(5)
    // as mais antigas saem; as mais recentes ficam (ordem de marcacao = LRU)
    expect(dedupe.isSuppressed('vez:49', t0 + 1)).toBe(true)
    expect(dedupe.isSuppressed('vez:0', t0 + 1)).toBe(false)

    // varredura preguicosa (padrao ratelimit): apos a janela, o acesso poda tudo
    const t1 = t0 + 40000
    for (let i = 0; i < 50; i += 1) dedupe.mark(`x:${i}`, t1)
    expect(dedupe.size()).toBe(5)
    expect(dedupe.isSuppressed('x:999', t1 + 30005)).toBe(false)
    expect(dedupe.size()).toBe(0)

    // ttlMs = 0 (`PUSH_VEZ_DEDUPE_SECONDS=0`) desliga: nada e guardado
    const off = createVezDedupe({ ttlMs: 0 })
    off.mark('k', t0)
    expect(off.size()).toBe(0)
    expect(off.isSuppressed('k', t0 + 1)).toBe(false)
  })

  it('REV30-04: teto de ativas por usuario (PUSH_MAX_SUBSCRIPTIONS_PER_USER) — a mais antiga vira revogada; linhas e `itens` limitados', async () => {
    const localCtx = await createTestContext({ env: { PUSH_MAX_SUBSCRIPTIONS_PER_USER: '3' } })
    try {
      expect(localCtx.config.pushMaxSubscriptionsPerUser).toBe(3)
      const user = seedUser(localCtx.db, { name: 'Muitos Aparelhos' })
      const tok = sessionFor(localCtx.db, user.id).token
      const subs = []
      for (let i = 0; i < 3; i += 1) {
        const sub = await subscribe(localCtx, tok, `https://fcm.googleapis.com/fcm/send/ap-${i}`)
        subs.push(sub)
        // created_at deterministico: ap-0 e a ativa mais antiga
        localCtx.db
          .prepare('UPDATE push_subscriptions SET created_at = ? WHERE id = ?')
          .run(`2027-01-01T00:00:0${i}.000Z`, sub.id)
      }
      let status = (await call(localCtx, 'GET', '/api/push/status', tok)).json()
      expect(status.aparelhos.total).toBe(3)

      // 4o POST (endpoint novo, acima do teto) -> 201; a ativa MAIS ANTIGA e revogada
      const quarto = await subscribe(localCtx, tok, 'https://fcm.googleapis.com/fcm/send/ap-3')
      expect(quarto.statusCode).toBe(201)
      status = (await call(localCtx, 'GET', '/api/push/status', tok)).json()
      expect(status.aparelhos.total).toBe(3)
      expect(status.aparelhos.itens.filter((i) => i.revogado).map((i) => i.id)).toEqual([subs[0].id])
      expect(
        status.aparelhos.itens
          .filter((i) => !i.revogado)
          .map((i) => i.id)
          .sort(),
      ).toEqual([subs[1].id, subs[2].id, quarto.id].sort())

      // re-POST de um endpoint ja ativo nao expulsa ninguem (upsert, 200)
      const re = await call(localCtx, 'POST', '/api/push/subscriptions', tok, fakeSubscription(subs[1].endpoint))
      expect(re.statusCode).toBe(200)
      status = (await call(localCtx, 'GET', '/api/push/status', tok)).json()
      expect(status.aparelhos.total).toBe(3)
      expect(status.aparelhos.itens.filter((i) => i.revogado)).toHaveLength(1)

      // Linhas por usuario limitadas a 2 x teto (3 ativas + 3 revogadas retidas)
      for (let i = 4; i < 12; i += 1) {
        await subscribe(localCtx, tok, `https://fcm.googleapis.com/fcm/send/ap-${i}`)
      }
      const rows = localCtx.db
        .prepare('SELECT COUNT(*) AS n FROM push_subscriptions WHERE user_id = ?')
        .get(user.id).n
      expect(rows).toBeLessThanOrEqual(6)
      status = (await call(localCtx, 'GET', '/api/push/status', tok)).json()
      expect(status.aparelhos.total).toBe(3)
      expect(status.aparelhos.itens.length).toBeLessThanOrEqual(6)
      expect(status.aparelhos.itens.filter((i) => i.revogado).length).toBeLessThanOrEqual(3)
    } finally {
      await localCtx.cleanup()
    }
  })

  it('REV30-04: 11o POST com o teto padrao (10 ativas) -> 201 e a mais antiga fica revogada', async () => {
    const localCtx = await createTestContext()
    try {
      expect(localCtx.config.pushMaxSubscriptionsPerUser).toBe(10)
      const user = seedUser(localCtx.db, { name: 'Onze Aparelhos' })
      const tok = sessionFor(localCtx.db, user.id).token
      const ids = []
      for (let i = 0; i < 10; i += 1) {
        const sub = await subscribe(localCtx, tok, `https://fcm.googleapis.com/fcm/send/pad-${i}`)
        ids.push(sub.id)
        localCtx.db
          .prepare('UPDATE push_subscriptions SET created_at = ? WHERE id = ?')
          .run(`2027-02-01T00:00:${String(i).padStart(2, '0')}.000Z`, sub.id)
      }
      const decimoPrimeiro = await subscribe(localCtx, tok, 'https://fcm.googleapis.com/fcm/send/pad-10')
      expect(decimoPrimeiro.statusCode).toBe(201)
      const status = (await call(localCtx, 'GET', '/api/push/status', tok)).json()
      expect(status.aparelhos.total).toBe(10)
      expect(status.aparelhos.itens).toHaveLength(11)
      expect(
        status.aparelhos.itens
          .filter((i) => i.revogado)
          .map((i) => i.id),
      ).toEqual([ids[0]])
    } finally {
      await localCtx.cleanup()
    }
  })

  it('REV30-12: PUSH_ALLOWED_HOSTS custom aceita o sufixo proprio e continua recusando os da lista padrao', async () => {
    const localCtx = await createTestContext({ env: { PUSH_ALLOWED_HOSTS: 'meu.push.example' } })
    try {
      expect(localCtx.config.pushAllowedHostSuffixes).toEqual(['meu.push.example'])
      const user = seedUser(localCtx.db, { name: 'Host Custom' })
      const tok = sessionFor(localCtx.db, user.id).token
      const ok = await call(
        localCtx,
        'POST',
        '/api/push/subscriptions',
        tok,
        fakeSubscription('https://a.meu.push.example/x'),
      )
      expect(ok.statusCode).toBe(201)
      const fcm = await call(
        localCtx,
        'POST',
        '/api/push/subscriptions',
        tok,
        fakeSubscription('https://fcm.googleapis.com/fcm/send/x'),
      )
      expect(fcm.statusCode).toBe(400)
      expect(fcm.json()).toEqual({ error: 'invalid_input' })
    } finally {
      await localCtx.cleanup()
    }
  })

  it('REV30-12: PUSH_ALLOWED_HOSTS=* aceita host publico arbitrario, mas ainda recusa http, IP literal e localhost', async () => {
    const localCtx = await createTestContext({ env: { PUSH_ALLOWED_HOSTS: '*' } })
    try {
      expect(localCtx.config.pushAllowedHostSuffixes).toEqual(['*'])
      const user = seedUser(localCtx.db, { name: 'Host Estrela' })
      const tok = sessionFor(localCtx.db, user.id).token
      const ok = await call(
        localCtx,
        'POST',
        '/api/push/subscriptions',
        tok,
        fakeSubscription('https://outro-servico.example/x'),
      )
      expect(ok.statusCode).toBe(201)
      for (const endpoint of [
        'http://outro-servico.example/x',
        'https://127.0.0.1/x',
        'https://localhost/x',
        'https://app.local/x',
        'https://interno.internal/x',
      ]) {
        const bad = await call(localCtx, 'POST', '/api/push/subscriptions', tok, fakeSubscription(endpoint))
        expect(bad.statusCode, endpoint).toBe(400)
      }
    } finally {
      await localCtx.cleanup()
    }
  })

  it('REV30-12: PUSH_ALLOWED_HOSTS vazio usa a lista padrao (fcm sim, host fora nao)', async () => {
    const localCtx = await createTestContext({ env: { PUSH_ALLOWED_HOSTS: '' } })
    try {
      expect(localCtx.config.pushAllowedHostSuffixes).toEqual([
        'fcm.googleapis.com',
        'push.apple.com',
        'push.services.mozilla.com',
        'notify.windows.com',
      ])
      const user = seedUser(localCtx.db, { name: 'Host Padrao' })
      const tok = sessionFor(localCtx.db, user.id).token
      const ok = await call(
        localCtx,
        'POST',
        '/api/push/subscriptions',
        tok,
        fakeSubscription('https://fcm.googleapis.com/fcm/send/x'),
      )
      expect(ok.statusCode).toBe(201)
      const fora = await call(
        localCtx,
        'POST',
        '/api/push/subscriptions',
        tok,
        fakeSubscription('https://outro-servico.example/x'),
      )
      expect(fora.statusCode).toBe(400)
    } finally {
      await localCtx.cleanup()
    }
  })

  it('REV30-11: buildConviteNotification sem inviteId -> data.inviteId:null e tag convite- (nunca string vazia)', () => {
    const sem = buildConviteNotification({ campaignId: 'c1', campanha: 'Mesa', nome: 'Ana', inviteId: null })
    expect(sem.tag).toBe('convite-')
    expect(sem.data.inviteId).toBeNull()
    const com = buildConviteNotification({ campaignId: 'c1', campanha: 'Mesa', nome: 'Ana', inviteId: 'inv-9' })
    expect(com.tag).toBe('convite-inv-9')
    expect(com.data.inviteId).toBe('inv-9')
  })
})
