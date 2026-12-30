import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { WebSocket } from 'ws'
import { createTestContext, seedUser, sessionFor } from './helpers.js'

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function openClient({ url, token, xff }) {
  const headers = {}
  if (token) headers.cookie = `mestral_sid=${token}`
  if (xff) headers['x-forwarded-for'] = xff
  const ws = new WebSocket(url, { headers })
  const frames = []
  ws.on('message', (data) => {
    try {
      frames.push(JSON.parse(String(data)))
    } catch {
      // frame nao-JSON e ignorado
    }
  })
  const ready = new Promise((resolve, reject) => {
    ws.once('open', resolve)
    ws.once('error', reject)
  })
  return { ws, frames, ready }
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

// Q1/BETA-J1-03: reproduz o teto de sockets do beta (mesma conta/IP) com
// limites pequenos por env para provar escopo, aviso e liberação de vaga.
describe('Q1/BETA-J1-03: teto de sockets WS por usuario e por IP real (XFF)', () => {
  let ctx
  let wsUrl
  let u1, u2, u3
  let t1, t2, t3

  beforeAll(async () => {
    ctx = await createTestContext({
      env: { WS_MAX_SOCKETS_PER_USER: '2', WS_MAX_SOCKETS_PER_IP: '2' },
    })
    const port = (await ctx.app.listen({ port: 0, host: '127.0.0.1' })).split(':').pop()
    wsUrl = `ws://127.0.0.1:${port}/ws`
    u1 = seedUser(ctx.db, { name: 'Cap Um' })
    u2 = seedUser(ctx.db, { name: 'Cap Dois' })
    u3 = seedUser(ctx.db, { name: 'Cap Tres' })
    t1 = sessionFor(ctx.db, u1.id).token
    t2 = sessionFor(ctx.db, u2.id).token
    t3 = sessionFor(ctx.db, u3.id).token
  })

  afterAll(async () => {
    await ctx.cleanup()
  })

  it('conta por usuario: 2 abertos do mesmo usuario, 3o recebe aviso e fecha 4408 (scope user)', async () => {
    // IPs distintos para isolar o teto por usuario do teto por IP.
    const a = openClient({ url: wsUrl, token: t1, xff: '198.51.100.11' })
    const b = openClient({ url: wsUrl, token: t1, xff: '198.51.100.12' })
    await Promise.all([a.ready, b.ready])

    const third = openClient({ url: wsUrl, token: t1, xff: '198.51.100.13' })
    third.ready.catch(() => {})
    expect(await waitClose(third.ws)).toBe(4408)
    await sleep(20)
    const notice = third.frames.find((f) => f.type === 'error' && f.code === 'too_many_connections')
    expect(notice).toMatchObject({
      code: 'too_many_connections',
      scope: 'user',
      limit: 2,
      retryable: true,
    })

    // fechar um socket libera a vaga (o 3o agora conecta)
    a.ws.close()
    await sleep(80)
    const retry = openClient({ url: wsUrl, token: t1, xff: '198.51.100.13' })
    await retry.ready
    retry.ws.close()
    b.ws.close()
    await sleep(60)
  })

  it('conta por IP real: usa o ultimo X-Forwarded-For escrito pelo proxy e informa scope ip', async () => {
    // Dois usuarios diferentes atras do mesmo IP real (pacote XFF traz o IP
    // real no FIM; o valor a esquerda e forjavel e nao conta).
    const a = openClient({ url: wsUrl, token: t1, xff: '10.0.0.9, 203.0.113.7' })
    const b = openClient({ url: wsUrl, token: t2, xff: '203.0.113.7' })
    await Promise.all([a.ready, b.ready])

    const third = openClient({ url: wsUrl, token: t3, xff: '10.9.9.9, 203.0.113.7' })
    third.ready.catch(() => {})
    expect(await waitClose(third.ws)).toBe(4408)
    await sleep(20)
    const notice = third.frames.find((f) => f.type === 'error' && f.code === 'too_many_connections')
    expect(notice).toMatchObject({
      code: 'too_many_connections',
      scope: 'ip',
      limit: 2,
      retryable: true,
    })

    // outro IP real continua entrando mesmo com o IP saturado
    const other = openClient({ url: wsUrl, token: t3, xff: '203.0.113.8' })
    await other.ready
    other.ws.close()
    a.ws.close()
    b.ws.close()
    await sleep(60)
  })
})
