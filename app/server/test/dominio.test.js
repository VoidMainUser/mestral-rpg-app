import { describe, expect, it } from 'vitest'
import { createTestContext, jsonHeaders } from './helpers.js'

// D1 — dominio proprio mestral-rpg.com.br. A validacao de Origin do app
// compara o host do header Origin com o header Host (sem allowlist fixa), entao
// qualquer dominio que chegue ao app com Host preservado ja e aceito; estes
// testes travam isso e o redirect 301 de www -> apex.
describe('dominio proprio: www -> apex e origem aceita', () => {
  it('GET no www redireciona 301 para o apex preservando caminho e query', async () => {
    const ctx = await createTestContext({
      env: { CANONICAL_ORIGIN: 'https://mestral-rpg.com.br' },
    })
    try {
      const res = await ctx.app.inject({
        method: 'GET',
        url: '/mesa/abc?x=1',
        headers: { host: 'www.mestral-rpg.com.br' },
      })
      expect(res.statusCode).toBe(301)
      expect(res.headers.location).toBe('https://mestral-rpg.com.br/mesa/abc?x=1')
    } finally {
      await ctx.cleanup()
    }
  })

  it('apex e fly.dev nao redirecionam; /api/health no www tambem nao', async () => {
    const ctx = await createTestContext({
      env: { CANONICAL_ORIGIN: 'https://mestral-rpg.com.br' },
    })
    try {
      const apex = await ctx.app.inject({
        method: 'GET',
        url: '/',
        headers: { host: 'mestral-rpg.com.br' },
      })
      expect(apex.statusCode).not.toBe(301)
      const fly = await ctx.app.inject({
        method: 'GET',
        url: '/',
        headers: { host: 'mestral-rpg.fly.dev' },
      })
      expect(fly.statusCode).not.toBe(301)
      const api = await ctx.app.inject({
        method: 'GET',
        url: '/api/health',
        headers: { host: 'www.mestral-rpg.com.br' },
      })
      expect(api.statusCode).toBe(200)
      expect(api.json().status).toBe('ok')
    } finally {
      await ctx.cleanup()
    }
  })

  it('sem CANONICAL_ORIGIN o www nao redireciona', async () => {
    const ctx = await createTestContext()
    try {
      const res = await ctx.app.inject({
        method: 'GET',
        url: '/',
        headers: { host: 'www.mestral-rpg.com.br' },
      })
      expect(res.statusCode).not.toBe(301)
    } finally {
      await ctx.cleanup()
    }
  })

  it('escrita /api com Origin do dominio novo e Host igual nao da 403 (CSRF)', async () => {
    const ctx = await createTestContext()
    try {
      for (const host of ['mestral-rpg.com.br', 'www.mestral-rpg.com.br', 'mestral-rpg.fly.dev']) {
        const res = await ctx.app.inject({
          method: 'POST',
          url: '/api/auth/logout',
          payload: {},
          headers: { ...jsonHeaders(null), origin: `https://${host}`, host },
        })
        expect(res.statusCode).not.toBe(403)
        expect([204, 401]).toContain(res.statusCode)
      }
    } finally {
      await ctx.cleanup()
    }
  })
})
