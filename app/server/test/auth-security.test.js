import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createTestContext, jsonHeaders } from './helpers.js'

describe('auth, sessao, CSRF/Origin e headers de seguranca', () => {
  let ctx
  beforeAll(async () => {
    ctx = await createTestContext()
  })
  afterAll(async () => {
    await ctx.cleanup()
  })

  it('GET /api/health 200 com chaves esperadas, no-store e headers de seguranca', async () => {
    const res = await ctx.app.inject({ method: 'GET', url: '/api/health' })
    expect(res.statusCode).toBe(200)
    const body = res.json()
    expect(body.status).toBe('ok')
    expect(body.db).toEqual({ ok: true, readonly: false, writable: true })
    expect(body.schemaVersion).toBe('017-sessions-user-agent.sql')
    expect(typeof body.rssMb).toBe('number')
    expect(res.headers['cache-control']).toBe('no-store')
    expect(res.headers['x-content-type-options']).toBe('nosniff')
    expect(res.headers['referrer-policy']).toBe('same-origin')
    expect(res.headers['x-frame-options']).toBe('DENY')
    expect(res.headers['content-security-policy']).toContain("default-src 'self'")
    expect(res.headers['content-security-policy']).not.toContain('unsafe-eval')
    expect(res.headers['strict-transport-security']).toContain('max-age=31536000')
    expect(res.headers['access-control-allow-origin']).toBeUndefined()
    expect(res.headers['x-request-id']).toBeTruthy()
  })

  it('GET /api/metrics responde Prometheus 0.0.4', async () => {
    const res = await ctx.app.inject({ method: 'GET', url: '/api/metrics' })
    expect(res.statusCode).toBe(200)
    expect(res.headers['content-type']).toContain('text/plain')
    expect(res.body).toContain('mestral_up 1')
  })

  it('setup: 201 + cookie httpOnly/SameSite=Lax; segundo setup 409; status e me', async () => {
    const before = await ctx.app.inject({ method: 'GET', url: '/api/auth/status' })
    expect(before.json()).toEqual({
      setupRequired: true,
      providers: { google: false, email: false },
    })

    const setup = await ctx.app.inject({
      method: 'POST',
      url: '/api/auth/setup',
      payload: { email: 'gm@example.com', name: 'Mestre', password: 'senha-forte-123' },
    })
    expect(setup.statusCode).toBe(201)
    expect(setup.json().user.email).toBe('gm@example.com')
    const setCookie = setup.headers['set-cookie']
    expect(setCookie).toContain('mestral_sid=')
    expect(setCookie).toContain('HttpOnly')
    expect(setCookie).toContain('SameSite=Lax')
    expect(setCookie).toContain('Path=/')
    expect(setCookie).toContain('Max-Age=2592000')

    const again = await ctx.app.inject({
      method: 'POST',
      url: '/api/auth/setup',
      payload: { email: 'outro@example.com', name: 'Outro', password: 'senha-forte-123' },
    })
    expect(again.statusCode).toBe(409)
    expect(again.json().error).toBe('setup_closed')

    const status = await ctx.app.inject({ method: 'GET', url: '/api/auth/status' })
    expect(status.json()).toEqual({
      setupRequired: false,
      providers: { google: false, email: false },
    })

    const cookie = setCookie.split(';')[0]
    const me = await ctx.app.inject({ method: 'GET', url: '/api/auth/me', headers: { cookie } })
    expect(me.statusCode).toBe(200)
    expect(me.json().user.name).toBe('Mestre')
    expect(me.json().user).toMatchObject({ hasPassword: true, hasGoogle: false })
    expect(me.json().user).not.toHaveProperty('role')

    const noAuth = await ctx.app.inject({ method: 'GET', url: '/api/auth/me' })
    expect(noAuth.statusCode).toBe(401)
    expect(noAuth.json().error).toBe('unauthorized')
  })

  it('login: errado 401 invalid_credentials; certo 200; 6a tentativa 429 com Retry-After', async () => {
    for (let i = 0; i < 5; i += 1) {
      const res = await ctx.app.inject({
        method: 'POST',
        url: '/api/auth/login',
        payload: { email: 'gm@example.com', password: 'senha-errada-xx' },
      })
      expect(res.statusCode).toBe(401)
      expect(res.json().error).toBe('invalid_credentials')
    }
    const limited = await ctx.app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'gm@example.com', password: 'senha-forte-123' },
    })
    expect(limited.statusCode).toBe(429)
    expect(limited.json().error).toBe('too_many_requests')
    expect(Number(limited.headers['retry-after'])).toBeGreaterThanOrEqual(1)

    // outro email/IP nao afetado
    const other = await ctx.app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'gm@example.com', password: 'senha-forte-123' },
      remoteAddress: '10.0.0.9',
    })
    expect(other.statusCode).toBe(200)
    expect(other.headers['set-cookie']).toContain('HttpOnly')
  })

  it('logout revoga a sessao (204 mesmo sem sessao)', async () => {
    const login = await ctx.app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'gm@example.com', password: 'senha-forte-123' },
      remoteAddress: '10.0.0.10',
    })
    expect(login.statusCode).toBe(200)
    const cookie = login.headers['set-cookie'].split(';')[0]
    const logout = await ctx.app.inject({
      method: 'POST',
      url: '/api/auth/logout',
      headers: { cookie },
    })
    expect(logout.statusCode).toBe(204)
    const me = await ctx.app.inject({ method: 'GET', url: '/api/auth/me', headers: { cookie } })
    expect(me.statusCode).toBe(401)
    const logoutAgain = await ctx.app.inject({ method: 'POST', url: '/api/auth/logout' })
    expect(logoutAgain.statusCode).toBe(204)
  })

  it('hook global de Origin: escrita com Origin divergente -> 403 forbidden; igual ao Host passa', async () => {
    const login = await ctx.app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'gm@example.com', password: 'senha-forte-123' },
      remoteAddress: '10.0.0.11',
    })
    const cookie = login.headers['set-cookie'].split(';')[0]
    const evil = await ctx.app.inject({
      method: 'POST',
      url: '/api/campaigns',
      headers: { ...jsonHeaders(null), cookie, origin: 'https://evil.example', host: 'mesa.example' },
      payload: { name: 'Mesa' },
    })
    expect(evil.statusCode).toBe(403)
    expect(evil.json().error).toBe('forbidden')

    const ok = await ctx.app.inject({
      method: 'POST',
      url: '/api/campaigns',
      headers: { ...jsonHeaders(null), cookie, origin: 'https://mesa.example', host: 'mesa.example' },
      payload: { name: 'Mesa' },
    })
    expect(ok.statusCode).toBe(201)
  })

  it('em producao, escrita sem Origin -> 403 forbidden', async () => {
    const prod = await createTestContext({ env: { NODE_ENV: 'production' } })
    try {
      const res = await prod.app.inject({
        method: 'POST',
        url: '/api/auth/setup',
        payload: { email: 'p@example.com', name: 'Prod', password: 'senha-forte-123' },
      })
      expect(res.statusCode).toBe(403)
      expect(res.json().error).toBe('forbidden')

      const withOrigin = await prod.app.inject({
        method: 'POST',
        url: '/api/auth/setup',
        headers: { origin: 'http://localhost:80', host: 'localhost' },
        payload: { email: 'p@example.com', name: 'Prod', password: 'senha-forte-123' },
      })
      expect(withOrigin.statusCode).toBe(201)
      expect(withOrigin.headers['set-cookie']).toContain('Secure')
    } finally {
      await prod.cleanup()
    }
  })
})
