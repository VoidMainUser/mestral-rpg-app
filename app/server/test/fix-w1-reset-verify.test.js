import { describe, expect, it } from 'vitest'
import { createTestContext, jsonHeaders, seedUser, flushMails, lastMailTo, extractToken } from './helpers.js'
import { mintAuthToken } from '../src/auth-tokens.js'

// FIX-W1/U7-A1 — `GET /api/auth/reset-password/:token/verify` (contrato-auth
// §3.12.1): confere o token sem consumir; resposta sempre 200 e uniforme;
// 20/min por IP e 20/min por token; sem log do token.
const ENV = {
  MAIL_FROM: 'Mestral RPG <nao-responda@mestral-rpg.com.br>',
  MAIL_LINK_BASE: 'https://mestral-rpg.com.br',
  AUTH_RATE_LIMIT_PER_IP: '1000',
}

function call(ctx, method, url, payload, extra = {}) {
  return ctx.app.inject({
    method,
    url,
    ...(payload !== undefined
      ? { payload, headers: jsonHeaders(null, extra.headers ?? {}) }
      : { headers: extra.headers ?? {} }),
    ...(extra.remoteAddress ? { remoteAddress: extra.remoteAddress } : {}),
  })
}

const verify = (ctx, token, extra = {}) =>
  call(ctx, 'GET', `/api/auth/reset-password/${encodeURIComponent(token)}/verify`, undefined, extra)

function mintReset(ctx, userId) {
  return mintAuthToken(ctx.db, { userId, purpose: 'password_reset', ttlMs: 30 * 60 * 1000 }).token
}

describe('FIX-W1 — GET de verificação do token de redefinição (sem consumo)', () => {
  it('token válido → valido:true, GET não consome e o POST de reset funciona depois; usado → valido:false motivo usado', async () => {
    const ctx = await createTestContext({ env: ENV })
    try {
      const user = seedUser(ctx.db, { email: 'ana@exemplo.com', name: 'Ana' })
      const token = mintReset(ctx, user.id)
      expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/)

      const before = ctx.db
        .prepare('SELECT used_at AS usedAt, revoked_at AS revokedAt FROM auth_tokens WHERE user_id = ?')
        .get(user.id)
      expect(before.usedAt).toBeNull()
      expect(before.revokedAt).toBeNull()

      // 3 GETs seguidos: sempre 200 { valido: true }, nada muda no banco.
      for (let i = 0; i < 3; i += 1) {
        const res = await verify(ctx, token, { remoteAddress: '10.9.0.1' })
        expect(res.statusCode).toBe(200)
        expect(res.json()).toEqual({ valido: true })
      }
      const afterGets = ctx.db
        .prepare('SELECT used_at AS usedAt, revoked_at AS revokedAt FROM auth_tokens WHERE user_id = ?')
        .get(user.id)
      expect(afterGets.usedAt).toBeNull()
      expect(afterGets.revokedAt).toBeNull()

      // O GET não consumiu: o POST de reset ainda aceita o token.
      const reset = await call(ctx, 'POST', '/api/auth/reset-password', {
        token,
        newPassword: 'nova-senha-forte-9',
      })
      expect(reset.statusCode).toBe(200)
      expect(reset.json()).toEqual({ status: 'password_changed' })

      // Agora o token está usado → GET devolve motivo 'usado' (200, nunca 410).
      const used = await verify(ctx, token, { remoteAddress: '10.9.0.2' })
      expect(used.statusCode).toBe(200)
      expect(used.json()).toEqual({ valido: false, motivo: 'usado' })
      // E o POST continua respondendo 410 link_invalid (inalterado).
      const reuse = await call(ctx, 'POST', '/api/auth/reset-password', {
        token,
        newPassword: 'outra-senha-forte-9',
      })
      expect(reuse.statusCode).toBe(410)
      expect(reuse.json().error).toBe('link_invalid')
    } finally {
      await ctx.cleanup()
    }
  })

  it('token expirado → valido:false motivo expirado; revogado → invalido; token de outro propósito → invalido', async () => {
    const ctx = await createTestContext({ env: ENV })
    try {
      const user = seedUser(ctx.db, { email: 'bia@exemplo.com', name: 'Bia' })

      const expiredToken = mintReset(ctx, user.id)
      ctx.db
        .prepare(
          "UPDATE auth_tokens SET expires_at = '2020-01-01T00:00:00.000Z' WHERE user_id = ? AND purpose = 'password_reset'",
        )
        .run(user.id)
      const expired = await verify(ctx, expiredToken, { remoteAddress: '10.9.1.1' })
      expect(expired.statusCode).toBe(200)
      expect(expired.json()).toEqual({ valido: false, motivo: 'expirado' })

      // Revogado (ex.: pediu um link novo) → 'invalido' e também não consome nada.
      const revokedToken = mintReset(ctx, user.id).toString()
      ctx.db
        .prepare("UPDATE auth_tokens SET revoked_at = '2026-01-01T00:00:00.000Z' WHERE user_id = ?")
        .run(user.id)
      const revoked = await verify(ctx, revokedToken, { remoteAddress: '10.9.1.2' })
      expect(revoked.statusCode).toBe(200)
      expect(revoked.json()).toEqual({ valido: false, motivo: 'invalido' })

      // Token de verificação de e-mail (outro purpose) não vale como reset.
      const verifyToken = mintAuthToken(ctx.db, {
        userId: user.id,
        purpose: 'email_verify',
        ttlMs: 24 * 60 * 60 * 1000,
      }).token
      const wrongPurpose = await verify(ctx, verifyToken, { remoteAddress: '10.9.1.3' })
      expect(wrongPurpose.statusCode).toBe(200)
      expect(wrongPurpose.json()).toEqual({ valido: false, motivo: 'invalido' })
    } finally {
      await ctx.cleanup()
    }
  })

  it('lixo / formato inválido → valido:false motivo invalido (sem erro 400/404/410)', async () => {
    const ctx = await createTestContext({ env: ENV })
    try {
      const junk = [
        'lixo',
        'a'.repeat(42),
        'a'.repeat(44),
        `${'a'.repeat(43)}=`,
        'a'.repeat(43), // formato válido, não existe no banco
        'token-invalido-qualquer-coisa-123',
      ]
      for (let i = 0; i < junk.length; i += 1) {
        const res = await verify(ctx, junk[i], { remoteAddress: `10.9.2.${i + 1}` })
        expect(res.statusCode).toBe(200)
        expect(res.json()).toEqual({ valido: false, motivo: 'invalido' })
      }
    } finally {
      await ctx.cleanup()
    }
  })

  it('rate limit próprio: 429 + Retry-After após 20/min por IP e por token-hash; nunca loga o token', async () => {
    const entries = []
    const logger = { info: (payload) => entries.push(payload), error: () => {} }
    const ctx = await createTestContext({ env: ENV, logger })
    try {
      const user = seedUser(ctx.db, { email: 'caio@exemplo.com', name: 'Caio' })
      const tokenIp = mintReset(ctx, user.id)

      // 20 pedidos do mesmo IP passam; o 21º é 429 com Retry-After.
      for (let i = 0; i < 20; i += 1) {
        const ok = await verify(ctx, tokenIp, { remoteAddress: '10.9.3.1' })
        expect(ok.statusCode).toBe(200)
        expect(ok.json()).toEqual({ valido: true })
      }
      const blockedIp = await verify(ctx, tokenIp, { remoteAddress: '10.9.3.1' })
      expect(blockedIp.statusCode).toBe(429)
      expect(blockedIp.json()).toEqual({ error: 'too_many_requests' })
      expect(Number(blockedIp.headers['retry-after'])).toBeGreaterThanOrEqual(1)

      // Por token-hash: o mesmo token (novo) em IPs distintos também para em 20/min.
      const tokenHash = mintReset(ctx, user.id)
      for (let i = 0; i < 20; i += 1) {
        const ok = await verify(ctx, tokenHash, { remoteAddress: `10.9.4.${i + 1}` })
        expect(ok.statusCode).toBe(200)
      }
      const blockedToken = await verify(ctx, tokenHash, { remoteAddress: '10.9.4.250' })
      expect(blockedToken.statusCode).toBe(429)
      expect(blockedToken.json()).toEqual({ error: 'too_many_requests' })
      expect(Number(blockedToken.headers['retry-after'])).toBeGreaterThanOrEqual(1)

      // Outro IP + outro token continuam liberados (buckets independentes).
      const otherToken = mintReset(ctx, user.id)
      const other = await verify(ctx, otherToken, { remoteAddress: '10.9.5.1' })
      expect(other.statusCode).toBe(200)
      expect(other.json()).toEqual({ valido: true })

      // Auditoria registra o desfecho sem nunca incluir o token.
      const serialized = JSON.stringify(entries)
      expect(serialized).toContain('auth.reset_verify')
      for (const t of [tokenIp, tokenHash, otherToken]) {
        expect(serialized).not.toContain(t)
      }
    } finally {
      await ctx.cleanup()
    }
  })

  it('fluxo real forgot → link do e-mail → GET valido:true → POST reset; link reaberto depois → usado', async () => {
    const ctx = await createTestContext({ env: ENV })
    try {
      const user = seedUser(ctx.db, { email: 'duda@exemplo.com', name: 'Duda' })
      const forgot = await call(ctx, 'POST', '/api/auth/forgot-password', { email: 'duda@exemplo.com' })
      expect(forgot.statusCode).toBe(202)
      await flushMails()
      const mail = lastMailTo(ctx.app, 'duda@exemplo.com')
      expect(mail.template).toBe('password_reset')
      const token = extractToken(mail)
      expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/)

      const check = await verify(ctx, token, { remoteAddress: '10.9.6.1' })
      expect(check.statusCode).toBe(200)
      expect(check.json()).toEqual({ valido: true })
      // GET não mexe em used_at (o POST ainda pode consumir).
      const row = ctx.db
        .prepare("SELECT used_at AS usedAt FROM auth_tokens WHERE user_id = ? AND purpose = 'password_reset'")
        .get(user.id)
      expect(row.usedAt).toBeNull()

      const reset = await call(ctx, 'POST', '/api/auth/reset-password', {
        token,
        newPassword: 'nova-senha-duda-9',
      })
      expect(reset.statusCode).toBe(200)

      const reopened = await verify(ctx, token, { remoteAddress: '10.9.6.2' })
      expect(reopened.statusCode).toBe(200)
      expect(reopened.json()).toEqual({ valido: false, motivo: 'usado' })
    } finally {
      await ctx.cleanup()
    }
  })
})
