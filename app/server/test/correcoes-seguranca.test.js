import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createTestContext, extractInviteToken, jsonHeaders, outbox } from './helpers.js'

describe('S-05/BF: health/metrics com cache e limite por IP', () => {
  it('cacheia o probe de escrita e aplica 429 + Retry-After na cota por IP', async () => {
    const ctx = await createTestContext({
      env: { HEALTH_CACHE_MS: '60000', PROBE_RATE_LIMIT_PER_IP: '4' },
    })
    try {
      const first = await ctx.app.inject({ method: 'GET', url: '/api/health' })
      expect(first.statusCode).toBe(200)
      expect(first.json().schemaVersion).toBe('017-sessions-user-agent.sql')

      // muda o banco: o cache de 60s mantém o valor antigo (prova o cache)
      ctx.db
        .prepare("INSERT INTO schema_migrations (name, applied_at) VALUES ('999-cache-test.sql', ?)")
        .run(new Date().toISOString())
      const second = await ctx.app.inject({ method: 'GET', url: '/api/health' })
      expect(second.statusCode).toBe(200)
      expect(second.json().schemaVersion).toBe('017-sessions-user-agent.sql')

      const third = await ctx.app.inject({ method: 'GET', url: '/api/health' })
      expect(third.statusCode).toBe(200)
      const fourth = await ctx.app.inject({ method: 'GET', url: '/api/metrics' })
      expect(fourth.statusCode).toBe(200)
      expect(fourth.body).toContain('mestral_up')

      const limited = await ctx.app.inject({ method: 'GET', url: '/api/health' })
      expect(limited.statusCode).toBe(429)
      expect(limited.json().error).toBe('too_many_requests')
      expect(Number(limited.headers['retry-after'])).toBeGreaterThanOrEqual(1)

      // outro IP não é afetado pela cota do primeiro
      const other = await ctx.app.inject({
        method: 'GET',
        url: '/api/health',
        remoteAddress: '10.9.9.9',
      })
      expect(other.statusCode).toBe(200)
    } finally {
      await ctx.cleanup()
    }
  })

  it('HEALTH_CACHE_MS=0 desliga o cache e reflete o estado atual do banco', async () => {
    const ctx = await createTestContext({ env: { HEALTH_CACHE_MS: '0' } })
    try {
      const first = await ctx.app.inject({ method: 'GET', url: '/api/health' })
      expect(first.json().schemaVersion).toBe('017-sessions-user-agent.sql')
      ctx.db
        .prepare("INSERT INTO schema_migrations (name, applied_at) VALUES ('999-sem-cache.sql', ?)")
        .run(new Date().toISOString())
      const second = await ctx.app.inject({ method: 'GET', url: '/api/health' })
      expect(second.json().schemaVersion).toBe('999-sem-cache.sql')
    } finally {
      await ctx.cleanup()
    }
  })
})

describe('S-09/BF: schemas Zod estritos rejeitam chave extra com 400', () => {
  let ctx
  beforeAll(async () => {
    ctx = await createTestContext({
      env: { MAIL_FROM: 'Mestral RPG <nao-responda@mestral-rpg.com.br>' },
    })
  })
  afterAll(async () => {
    await ctx.cleanup()
  })

  it('setup, login, campanha, PATCH, mensagem, convite e aceite são estritos', async () => {
    const setupBad = await ctx.app.inject({
      method: 'POST',
      url: '/api/auth/setup',
      payload: { email: 'x@example.com', name: 'XX', password: 'senha-forte-123', extra: 1 },
    })
    expect(setupBad.statusCode).toBe(400)
    expect(setupBad.json().error).toBe('invalid_input')

    const setup = await ctx.app.inject({
      method: 'POST',
      url: '/api/auth/setup',
      payload: { email: 'x@example.com', name: 'XX', password: 'senha-forte-123' },
    })
    expect(setup.statusCode).toBe(201)

    const loginBad = await ctx.app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'x@example.com', password: 'senha-forte-123', extra: 1 },
    })
    expect(loginBad.statusCode).toBe(400)

    const login = await ctx.app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'x@example.com', password: 'senha-forte-123' },
    })
    expect(login.statusCode).toBe(200)
    const cookie = login.headers['set-cookie'].split(';')[0]
    const auth = { cookie }

    const campBad = await ctx.app.inject({
      method: 'POST',
      url: '/api/campaigns',
      headers: jsonHeaders(null, auth),
      payload: { name: 'Mesa', extra: 1 },
    })
    expect(campBad.statusCode).toBe(400)

    const camp = await ctx.app.inject({
      method: 'POST',
      url: '/api/campaigns',
      headers: jsonHeaders(null, auth),
      payload: { name: 'Mesa' },
    })
    expect(camp.statusCode).toBe(201)
    const cid = camp.json().campaign.id

    const patchBad = await ctx.app.inject({
      method: 'PATCH',
      url: `/api/campaigns/${cid}`,
      headers: jsonHeaders(null, auth),
      payload: { name: 'Mesa 2', extra: 1 },
    })
    expect(patchBad.statusCode).toBe(400)

    const msgBad = await ctx.app.inject({
      method: 'POST',
      url: `/api/campaigns/${cid}/messages`,
      headers: jsonHeaders(null, auth),
      payload: { body: 'oi', extra: 1 },
    })
    expect(msgBad.statusCode).toBe(400)
    const msg = await ctx.app.inject({
      method: 'POST',
      url: `/api/campaigns/${cid}/messages`,
      headers: jsonHeaders(null, auth),
      payload: { body: 'oi' },
    })
    expect(msg.statusCode).toBe(201)

    const inviteBad = await ctx.app.inject({
      method: 'POST',
      url: `/api/campaigns/${cid}/invites`,
      headers: jsonHeaders(null, auth),
      payload: { extra: 1 },
    })
    expect(inviteBad.statusCode).toBe(400)
    const invite = await ctx.app.inject({
      method: 'POST',
      url: `/api/campaigns/${cid}/invites`,
      headers: jsonHeaders(null, auth),
      payload: { email: 'convidado@example.com' },
    })
    expect(invite.statusCode).toBe(201)
    expect(invite.json().invite).not.toHaveProperty('token')
    const mail = outbox(ctx.app).filter((m) => m.to === 'convidado@example.com').pop()
    const token = extractInviteToken(mail)
    expect(token).toBeTruthy()

    const acceptBad = await ctx.app.inject({
      method: 'POST',
      url: `/api/invites/${token}/accept`,
      payload: {
        email: 'novo@example.com',
        name: 'Novo',
        password: 'senha-forte-123',
        extra: 1,
      },
    })
    expect(acceptBad.statusCode).toBe(400)
    const accept = await ctx.app.inject({
      method: 'POST',
      url: `/api/invites/${token}/accept`,
      payload: { email: 'convidado@example.com', name: 'Novo', password: 'senha-forte-123' },
    })
    expect(accept.statusCode).toBe(201)
  })
})
