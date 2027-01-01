import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { WebSocket } from 'ws'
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

function openClient({ url, token, origin }) {
  const headers = {}
  if (token) headers.cookie = `mestral_sid=${token}`
  if (origin) headers.origin = origin
  const ws = new WebSocket(url, { headers })
  const frames = []
  ws.on('message', (data) => {
    try {
      frames.push(JSON.parse(String(data)))
    } catch {
      // ignora frame nao-JSON
    }
  })
  // anexa os listeners de open/close no mesmo tick do construtor (evita
  // perder o evento 'open' quando varios sockets abrem em sequencia)
  const ready = new Promise((resolve, reject) => {
    ws.once('open', resolve)
    ws.once('error', reject)
  })
  return { ws, frames, ready }
}

function waitFrame(client, predicate, timeoutMs = 4000) {
  return new Promise((resolve, reject) => {
    const started = Date.now()
    const timer = setInterval(() => {
      const found = client.frames.find(predicate)
      if (found) {
        clearInterval(timer)
        resolve(found)
      } else if (Date.now() - started > timeoutMs) {
        clearInterval(timer)
        reject(new Error(`timeout aguardando frame; vistos=${JSON.stringify(client.frames)}`))
      }
    }, 15)
  })
}

function waitClose(ws, timeoutMs = 4000) {
  return new Promise((resolve, reject) => {
    if (ws.readyState === 3) return resolve(ws.closeCode ?? 1000)
    const timer = setTimeout(() => reject(new Error('timeout aguardando close')), timeoutMs)
    ws.once('close', (code) => {
      clearTimeout(timer)
      resolve(code)
    })
  })
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

describe('WebSocket /ws — auth, origem, presenca, audiencia e retomada', () => {
  let ctx
  let wsUrl
  let gm, p1, p2, outsider
  let gmTok, p1Tok, p2Tok, outTok
  let campaignId
  const rngQueue = []

  beforeAll(async () => {
    ctx = await createTestContext({
      rng: (sides) => {
        const value = rngQueue.length > 0 ? rngQueue.shift() : 10
        return Math.min(sides, Math.max(1, value))
      },
    })
    wsUrl = `ws://127.0.0.1:${(await ctx.app.listen({ port: 0, host: '127.0.0.1' })).split(':').pop()}/ws`
    gm = seedUser(ctx.db, { name: 'Mestre' })
    p1 = seedUser(ctx.db, { name: 'Jogador 1' })
    p2 = seedUser(ctx.db, { name: 'Jogador 2' })
    outsider = seedUser(ctx.db, { name: 'Fora' })
    gmTok = sessionFor(ctx.db, gm.id).token
    p1Tok = sessionFor(ctx.db, p1.id).token
    p2Tok = sessionFor(ctx.db, p2.id).token
    outTok = sessionFor(ctx.db, outsider.id).token
    campaignId = seedCampaign(ctx.db, { name: 'Mesa WS', gmId: gm.id, players: [p1, p2] })
  })

  afterAll(async () => {
    await ctx.cleanup()
  })

  const post = (url, token, payload) =>
    ctx.app.inject({ method: 'POST', url, headers: jsonHeaders(token), payload: payload ?? {} })

  it('rejeita sem sessao (4401) e com Origin divergente (4403)', async () => {
    const anon = openClient({ url: wsUrl })
    expect(await waitClose(anon.ws)).toBe(4401)

    const badOrigin = openClient({ url: wsUrl, token: p1Tok, origin: 'https://evil.example' })
    expect(await waitClose(badOrigin.ws)).toBe(4403)
  })

  it('subscribe: sem membership -> error forbidden; com membership -> subscribed + presence', async () => {
    const out = openClient({ url: wsUrl, token: outTok })
    await out.ready
    out.ws.send(JSON.stringify({ type: 'subscribe', campaignId }))
    const err = await waitFrame(out, (f) => f.type === 'error')
    expect(err.code).toBe('forbidden')
    out.ws.close()

    const c1 = openClient({ url: wsUrl, token: p1Tok })
    await c1.ready
    c1.ws.send(JSON.stringify({ type: 'subscribe', campaignId }))
    const sub = await waitFrame(c1, (f) => f.type === 'subscribed')
    expect(sub.campaignId).toBe(campaignId)
    const presence1 = await waitFrame(c1, (f) => f.type === 'presence')
    expect(presence1.online).toEqual([{ userId: p1.id, role: 'player' }])

    const c2 = openClient({ url: wsUrl, token: p2Tok })
    await c2.ready
    c2.ws.send(JSON.stringify({ type: 'subscribe', campaignId }))
    const presence2 = await waitFrame(
      c1,
      (f) => f.type === 'presence' && f.online?.length === 2,
    )
    expect(presence2.online.map((u) => u.userId).sort()).toEqual([p1.id, p2.id].sort())
    expect(presence2.online.every((u) => Object.keys(u).sort().join(',') === 'role,userId')).toBe(true)

    // ping/pong e frame invalido
    c1.ws.send(JSON.stringify({ type: 'ping' }))
    expect((await waitFrame(c1, (f) => f.type === 'pong')).type).toBe('pong')
    c1.ws.send('isto nao e json')
    expect((await waitFrame(c1, (f) => f.type === 'error')).code).toBe('invalid_message')

    c1.ws.close()
    c2.ws.close()
    await sleep(50)
  })

  it('entrega por audiencia: publico, sussurro, rolagem gm, handout gm_only e death_save', async () => {
    const gmC = openClient({ url: wsUrl, token: gmTok })
    const p1C = openClient({ url: wsUrl, token: p1Tok })
    const p2C = openClient({ url: wsUrl, token: p2Tok })
    for (const client of [gmC, p1C, p2C]) {
      await client.ready
      client.ws.send(JSON.stringify({ type: 'subscribe', campaignId }))
      await waitFrame(client, (f) => f.type === 'subscribed')
    }

    // mensagem publica chega a todos
    const msg = await post(`/api/campaigns/${campaignId}/messages`, p1Tok, { body: 'ola mesa' })
    expect(msg.statusCode).toBe(201)
    for (const client of [gmC, p1C, p2C]) {
      const frame = await waitFrame(client, (f) => f.type === 'event' && f.event.id === msg.json().event.id)
      expect(frame.event.type).toBe('message')
    }

    // sussurro GM -> p1: chega a GM e p1, nunca a p2
    const whisper = await post(`/api/campaigns/${campaignId}/whispers`, gmTok, {
      body: 'so para voce',
      recipientUserId: p1.id,
    })
    expect(whisper.statusCode).toBe(201)
    const whisperId = whisper.json().event.id
    await waitFrame(gmC, (f) => f.type === 'event' && f.event.id === whisperId)
    await waitFrame(p1C, (f) => f.type === 'event' && f.event.id === whisperId)

    // rolagem privada do GM: so GM recebe
    rngQueue.push(11)
    const privRoll = await post(`/api/campaigns/${campaignId}/rolls`, gmTok, {
      expression: '1d20',
      visibility: 'gm',
    })
    expect(privRoll.statusCode).toBe(201)
    const privId = privRoll.json().event.id
    await waitFrame(gmC, (f) => f.type === 'event' && f.event.id === privId)

    // RL1: o rotulo da rolagem viaja no payload do evento `roll` (WS) para todos
    rngQueue.push(17)
    const labeledRoll = await post(`/api/campaigns/${campaignId}/rolls`, p1Tok, {
      expression: '1d20',
      label: '  Furtividade \r\n',
    })
    expect(labeledRoll.statusCode).toBe(201)
    const labeledId = labeledRoll.json().event.id
    for (const client of [gmC, p1C, p2C]) {
      const frame = await waitFrame(client, (f) => f.type === 'event' && f.event.id === labeledId)
      expect(frame.event.type).toBe('roll')
      expect(frame.event.payload.label).toBe('Furtividade')
    }

    // death_save publico via rota: personagem em 0 PV
    const charId = seedCharacter(ctx.db, {
      campaignId,
      ownerUserId: p1.id,
      name: 'Lira',
      sheet: sheetWithHp({ hp: { current: 0 } }),
    })
    rngQueue.push(15)
    const death = await post(
      `/api/campaigns/${campaignId}/characters/${charId}/death-save`,
      p1Tok,
      {},
    )
    expect(death.statusCode).toBe(201)
    const deathId = death.json().event.id
    for (const client of [gmC, p1C, p2C]) {
      const frame = await waitFrame(client, (f) => f.type === 'event' && f.event.id === deathId)
      expect(frame.event.type).toBe('death_save')
      expect(frame.event.payload.characterName).toBe('Lira')
    }

    // handout de nota gm_only: GM recebe excerpt; jogadores recebem excerpt ''
    const note = await post(`/api/campaigns/${campaignId}/notes`, gmTok, {
      title: 'Segredo',
      body: 'A chave esta sob o altar da capela antiga.',
      visibility: 'gm_only',
    })
    const handout = await post(`/api/campaigns/${campaignId}/handouts`, gmTok, {
      noteId: note.json().note.id,
    })
    expect(handout.statusCode).toBe(201)
    const handoutId = handout.json().event.id
    const gmFrame = await waitFrame(gmC, (f) => f.type === 'event' && f.event.id === handoutId)
    const p1Frame = await waitFrame(p1C, (f) => f.type === 'event' && f.event.id === handoutId)
    const p2Frame = await waitFrame(p2C, (f) => f.type === 'event' && f.event.id === handoutId)
    expect(gmFrame.event.payload.excerpt).toContain('chave esta')
    expect(p1Frame.event.payload.excerpt).toBe('')
    expect(p2Frame.event.payload.excerpt).toBe('')

    // p2 nunca recebeu sussurro nem rolagem privada
    await sleep(120)
    expect(p2C.frames.some((f) => f.type === 'event' && f.event.id === whisperId)).toBe(false)
    expect(p2C.frames.some((f) => f.type === 'event' && f.event.id === privId)).toBe(false)
    expect(p1C.frames.some((f) => f.type === 'event' && f.event.id === privId)).toBe(false)

    // retomada por sequencia: GET events?after=<deathId-1> inclui o death_save visivel
    const replay = await ctx.app.inject({
      method: 'GET',
      url: `/api/campaigns/${campaignId}/events?after=${deathId - 1}&limit=50`,
      headers: authHeaders(p1Tok),
    })
    expect(replay.statusCode).toBe(200)
    expect(replay.json().events.some((e) => e.id === deathId && e.type === 'death_save')).toBe(true)

    // unsubscribe: deixa de receber
    p2C.ws.send(JSON.stringify({ type: 'unsubscribe', campaignId }))
    await sleep(40)
    const afterUnsub = await post(`/api/campaigns/${campaignId}/messages`, p1Tok, { body: 'depois' })
    await waitFrame(p1C, (f) => f.type === 'event' && f.event.id === afterUnsub.json().event.id)
    await sleep(120)
    expect(p2C.frames.some((f) => f.type === 'event' && f.event.id === afterUnsub.json().event.id)).toBe(false)

    for (const client of [gmC, p1C, p2C]) client.ws.close()
    await sleep(50)
  })

  it('Q1/BETA-J1-03: teto de sockets por usuario no handshake (12 abertos; 13o fecha 4408 com aviso; libera ao fechar)', async () => {
    const capUser = seedUser(ctx.db, { name: 'Cap' })
    const capTok = sessionFor(ctx.db, capUser.id).token
    const clients = []
    // 6 sockets simultâneos da mesma conta (cenário do beta com jornadas em
    // paralelo, e uso real com várias abas/dispositivos) precisam conectar.
    for (let i = 0; i < 12; i += 1) {
      const client = openClient({ url: wsUrl, token: capTok })
      await client.ready
      clients.push(client)
    }
    const extra = openClient({ url: wsUrl, token: capTok })
    extra.ready.catch(() => {})
    const closePromise = waitClose(extra.ws)
    expect(await closePromise).toBe(4408)
    // antes do close o servidor avisa o motivo/limite/escopo num frame error
    await sleep(30)
    const notice = extra.frames.find((f) => f.type === 'error' && f.code === 'too_many_connections')
    expect(notice).toMatchObject({ code: 'too_many_connections', scope: 'user', limit: 12, retryable: true })

    for (const client of clients) client.ws.close()
    await sleep(100)
    const after = openClient({ url: wsUrl, token: capTok })
    await after.ready
    after.ws.close()
    await sleep(50)
  })
})
