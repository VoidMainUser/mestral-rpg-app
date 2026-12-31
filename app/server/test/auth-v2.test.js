import { describe, expect, it } from 'vitest'
import {
  createTestContext,
  extractToken,
  flushMails,
  jsonHeaders,
  lastMailTo,
  outbox,
} from './helpers.js'
import { createUser, sha256Hex } from '../src/auth.js'

const MAIL_ENV = {
  MAIL_FROM: 'Mestral RPG <nao-responda@mestral-rpg.com.br>',
  MAIL_LINK_BASE: 'https://mestral-rpg.com.br',
  AUTH_RATE_LIMIT_PER_IP: '1000',
}
const GOOGLE_CLIENT_ID = 'test-client-id.apps.googleusercontent.com'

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

function cookieOf(res) {
  return res.headers['set-cookie']?.split(';')[0] ?? null
}

describe('auth v2 — provedores, schemas estritos e indisponibilidade', () => {
  it('status reflete provedores desligados; rotas de e-mail/Google respondem 503; Zod estrito', async () => {
    const ctx = await createTestContext({ env: { AUTH_RATE_LIMIT_PER_IP: '1000' } })
    try {
      const status = await call(ctx, 'GET', '/api/auth/status')
      expect(status.statusCode).toBe(200)
      expect(status.json()).toEqual({
        setupRequired: true,
        providers: { google: false, email: false },
      })

      const reg = await call(ctx, 'POST', '/api/auth/register', {
        name: 'Ana',
        email: 'ana@exemplo.com',
        password: 'senha-forte-123',
      })
      expect(reg.statusCode).toBe(503)
      expect(reg.json().error).toBe('mail_unavailable')
      expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM users').get().n).toBe(0)
      expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM auth_tokens').get().n).toBe(0)

      const forgot = await call(ctx, 'POST', '/api/auth/forgot-password', {
        email: 'ana@exemplo.com',
      })
      expect(forgot.statusCode).toBe(503)
      expect(forgot.json().error).toBe('mail_unavailable')

      const google = await call(ctx, 'POST', '/api/auth/google', {
        credential: 'x'.repeat(120),
      })
      expect(google.statusCode).toBe(503)
      expect(google.json().error).toBe('google_unavailable')

      // chaves extras / payloads inválidos → 400 invalid_input
      const cases = [
        ['/api/auth/register', { name: 'Ana', email: 'a@b.com', password: 'senha-forte-123', extra: 1 }],
        ['/api/auth/register', { name: 'Ana', email: 'a@b.com', password: 'curta' }],
        ['/api/auth/register', { name: 'A', email: 'a@b.com', password: 'senha-forte-123' }],
        ['/api/auth/register', { name: 'Ana', email: 'nao-e-email', password: 'senha-forte-123' }],
        ['/api/auth/register/resend', { email: 'a@b.com', extra: true }],
        ['/api/auth/forgot-password', { email: 'a@b.com', extra: true }],
        ['/api/auth/verify-email', { token: 'curto' }],
        ['/api/auth/reset-password', { token: 'x'.repeat(30), newPassword: 'curta' }],
        ['/api/auth/reset-password', { token: 'curto', newPassword: 'senha-forte-123' }],
        ['/api/auth/google', { credential: 'curta' }],
        ['/api/auth/google', { credential: 'x'.repeat(120), extra: 1 }],
      ]
      for (const [url, body] of cases) {
        const res = await call(ctx, 'POST', url, body)
        expect(res.statusCode, url).toBe(400)
        expect(res.json().error, url).toBe('invalid_input')
      }
    } finally {
      await ctx.cleanup()
    }
  })
})

describe('auth v2 — cadastro, ativação, recuperação de senha e sessões', () => {
  it('register → verify-email → login; duplicados uniformes; forgot uniforme; reset revoga sessões', async () => {
    // Relógio injetado: só o bucket de cooldown por e-mail o usa. Avançar
    // 61 s simula o fim do cooldown de 60 s (além de envelhecer o token no
    // banco, que é o reforço lido de auth_tokens.created_at).
    const clock = { now: Date.now() }
    const ctx = await createTestContext({ env: MAIL_ENV, clock: () => clock.now })
    const passEmailCooldown = () => {
      clock.now += 61000
    }
    try {
      // 1) cadastro feliz → 202 uniforme, conta pendente, token só como hash
      const reg = await call(ctx, 'POST', '/api/auth/register', {
        name: 'Ana',
        email: ' Ana@Exemplo.com ',
        password: 'senha-forte-123',
      })
      expect(reg.statusCode).toBe(202)
      expect(reg.json()).toEqual({ status: 'link_sent' })
      expect(reg.headers['set-cookie']).toBeUndefined()
      expect(reg.json()).not.toHaveProperty('user')
      const ana = ctx.db
        .prepare('SELECT id, email, name, password_hash AS hash, email_verified_at AS verified FROM users WHERE email = ?')
        .get('ana@exemplo.com')
      expect(ana).toBeTruthy()
      expect(ana.verified).toBeNull()
      expect(ana.hash).toBeTruthy()
      await flushMails()
      const verifyMail = lastMailTo(ctx.app, 'ana@exemplo.com')
      expect(verifyMail.template).toBe('verify_email')
      expect(verifyMail.subject).toBe('Confirme seu e-mail no Mestral')
      expect(verifyMail.text).toContain('https://mestral-rpg.com.br/confirmar-email?token=')
      expect(verifyMail.html).toContain('confirmar-email?token=')
      const verifyToken = extractToken(verifyMail)
      expect(verifyToken.length).toBeGreaterThanOrEqual(32)
      const tokenRow = ctx.db
        .prepare('SELECT purpose, token_hash AS hash, expires_at AS expiresAt, used_at AS usedAt FROM auth_tokens WHERE user_id = ?')
        .get(ana.id)
      expect(tokenRow.purpose).toBe('email_verify')
      expect(tokenRow.hash).toBe(sha256Hex(verifyToken))
      expect(tokenRow.hash).not.toBe(verifyToken)
      const ttlH = (Date.parse(tokenRow.expiresAt) - Date.now()) / 3600000
      expect(ttlH).toBeGreaterThan(23)
      expect(ttlH).toBeLessThanOrEqual(24.1)

      // 2) login com senha certa antes de verificar → 403 email_not_verified (só após a senha)
      const unverified = await call(ctx, 'POST', '/api/auth/login', {
        email: 'ana@exemplo.com',
        password: 'senha-forte-123',
      })
      expect(unverified.statusCode).toBe(403)
      expect(unverified.json().error).toBe('email_not_verified')
      const wrongPass = await call(ctx, 'POST', '/api/auth/login', {
        email: 'ana@exemplo.com',
        password: 'senha-errada-xx',
      })
      expect(wrongPass.statusCode).toBe(401)
      expect(wrongPass.json().error).toBe('invalid_credentials')

      // 3) verify-email → 200 + cookie + DTO estendido; token é single-use
      const verify = await call(ctx, 'POST', '/api/auth/verify-email', { token: verifyToken })
      expect(verify.statusCode).toBe(200)
      // FIX-S/SA-01: ativar conta pendente zera a senha do registrante —
      // DTO já sai com hasPassword=false (vítima define a própria senha).
      expect(verify.json().user).toEqual({
        id: ana.id,
        email: 'ana@exemplo.com',
        name: 'Ana',
        hasPassword: false,
        hasGoogle: false,
      })
      expect(cookieOf(verify)).toContain('mestral_sid=')
      expect(verify.json().user).not.toHaveProperty('role')
      expect(
        ctx.db.prepare('SELECT password_hash AS hash FROM users WHERE id = ?').get(ana.id).hash,
      ).toBeNull()
      // P1 do U8: a senha do registrante NÃO autentica mais.
      const loginAfterClear = await call(ctx, 'POST', '/api/auth/login', {
        email: 'ana@exemplo.com',
        password: 'senha-forte-123',
      })
      expect(loginAfterClear.statusCode).toBe(401)
      expect(loginAfterClear.json().error).toBe('invalid_credentials')
      const me = await call(ctx, 'GET', '/api/auth/me', undefined, {
        headers: { cookie: cookieOf(verify) },
      })
      expect(me.statusCode).toBe(200)
      expect(me.json().user.hasPassword).toBe(false)
      const reusedVerify = await call(ctx, 'POST', '/api/auth/verify-email', { token: verifyToken })
      expect(reusedVerify.statusCode).toBe(410)
      expect(reusedVerify.json().error).toBe('link_invalid')

      // A vítima define a própria senha pelo link de e-mail (forgot → reset).
      ctx.db
        .prepare("UPDATE auth_tokens SET created_at = '2020-01-01T00:00:00.000Z' WHERE user_id = ?")
        .run(ana.id)
      passEmailCooldown()
      const forgotSet = await call(ctx, 'POST', '/api/auth/forgot-password', {
        email: 'ana@exemplo.com',
      })
      expect(forgotSet.statusCode).toBe(202)
      await flushMails()
      const setMail = lastMailTo(ctx.app, 'ana@exemplo.com')
      expect(setMail.template).toBe('password_reset')
      const resetToDefine = await call(ctx, 'POST', '/api/auth/reset-password', {
        token: extractToken(setMail),
        newPassword: 'senha-forte-123',
      })
      expect(resetToDefine.statusCode).toBe(200)

      // 4) register de e-mail já verificado: cooldown 60 s (derivado de auth_tokens)
      //    e depois 202 + e-mail existing_account sem token; senha antiga continua.
      const cooled = await call(ctx, 'POST', '/api/auth/register', {
        name: 'Outra',
        email: 'ana@exemplo.com',
        password: 'outra-senha-123',
      })
      expect(cooled.statusCode).toBe(429)
      expect(Number(cooled.headers['retry-after'])).toBeGreaterThanOrEqual(1)
      ctx.db
        .prepare("UPDATE auth_tokens SET created_at = '2020-01-01T00:00:00.000Z' WHERE user_id = ?")
        .run(ana.id)
      passEmailCooldown()
      const mailsBefore = outbox(ctx.app).length
      const dupVerified = await call(ctx, 'POST', '/api/auth/register', {
        name: 'Outra',
        email: 'ana@exemplo.com',
        password: 'outra-senha-123',
      })
      expect(dupVerified.statusCode).toBe(202)
      expect(dupVerified.json()).toEqual({ status: 'link_sent' })
      await flushMails()
      const existingMail = outbox(ctx.app)[mailsBefore]
      expect(existingMail.template).toBe('existing_account')
      expect(existingMail.subject).toBe('Você já tem conta no Mestral')
      expect(existingMail.text).toContain('https://mestral-rpg.com.br/entrar')
      expect(existingMail.text).not.toMatch(/token=/)
      const loginOld = await call(ctx, 'POST', '/api/auth/login', {
        email: 'ana@exemplo.com',
        password: 'senha-forte-123',
      })
      expect(loginOld.statusCode).toBe(200)

      // 5) cadastro pendente duplicado: reenvia verify e revoga o token anterior
      const regB = await call(ctx, 'POST', '/api/auth/register', {
        name: 'Bruno',
        email: 'bruno@exemplo.com',
        password: 'senha-bruno-123',
      })
      expect(regB.statusCode).toBe(202)
      await flushMails()
      const tokenB1 = extractToken(lastMailTo(ctx.app, 'bruno@exemplo.com'))
      const bruno = ctx.db.prepare('SELECT id FROM users WHERE email = ?').get('bruno@exemplo.com')
      // cooldown ainda ativo → 429; envelhece o token e tenta de novo
      expect(
        (
          await call(ctx, 'POST', '/api/auth/register', {
            name: 'Bruno 2',
            email: 'bruno@exemplo.com',
            password: 'senha-bruno-456',
          })
        ).statusCode,
      ).toBe(429)
      ctx.db
        .prepare("UPDATE auth_tokens SET created_at = '2020-01-01T00:00:00.000Z' WHERE user_id = ?")
        .run(bruno.id)
      passEmailCooldown()
      const regB2 = await call(ctx, 'POST', '/api/auth/register', {
        name: 'Bruno 2',
        email: 'bruno@exemplo.com',
        password: 'senha-bruno-456',
      })
      expect(regB2.statusCode).toBe(202)
      await flushMails()
      const tokenB2 = extractToken(lastMailTo(ctx.app, 'bruno@exemplo.com'))
      expect(tokenB2).not.toBe(tokenB1)
      expect(
        (await call(ctx, 'POST', '/api/auth/verify-email', { token: tokenB1 })).statusCode,
      ).toBe(410)
      const verifyB = await call(ctx, 'POST', '/api/auth/verify-email', { token: tokenB2 })
      expect(verifyB.statusCode).toBe(200)
      // name/password recebidos no reenvio foram descartados
      expect(ctx.db.prepare('SELECT name FROM users WHERE id = ?').get(bruno.id).name).toBe('Bruno')
      expect(
        (
          await call(ctx, 'POST', '/api/auth/login', {
            email: 'bruno@exemplo.com',
            password: 'senha-bruno-456',
          })
        ).statusCode,
      ).toBe(401)

      // 6) forgot-password uniforme: e-mail desconhecido → 202 sem e-mail
      const mailsCount = outbox(ctx.app).length
      const forgotUnknown = await call(ctx, 'POST', '/api/auth/forgot-password', {
        email: 'nao-existe@exemplo.com',
      })
      expect(forgotUnknown.statusCode).toBe(202)
      expect(forgotUnknown.json()).toEqual({ status: 'link_sent' })
      await flushMails()
      expect(outbox(ctx.app).length).toBe(mailsCount)
      expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM users WHERE email = ?').get('nao-existe@exemplo.com').n).toBe(0)

      // 7) forgot de conta verificada → password_reset (30 min); reset revoga TODAS as sessões
      ctx.db
        .prepare("UPDATE auth_tokens SET created_at = '2020-01-01T00:00:00.000Z' WHERE user_id = ?")
        .run(ana.id)
      passEmailCooldown()
      const forgot = await call(ctx, 'POST', '/api/auth/forgot-password', { email: 'ana@exemplo.com' })
      expect(forgot.statusCode).toBe(202)
      expect(forgot.json()).toEqual({ status: 'link_sent' })
      await flushMails()
      const resetMail = lastMailTo(ctx.app, 'ana@exemplo.com')
      expect(resetMail.template).toBe('password_reset')
      expect(resetMail.subject).toBe('Crie uma nova senha no Mestral')
      expect(resetMail.text).toContain('https://mestral-rpg.com.br/redefinir-senha?token=')
      const resetToken = extractToken(resetMail)
      const resetRow = ctx.db
        .prepare("SELECT purpose, expires_at AS expiresAt FROM auth_tokens WHERE user_id = ? AND purpose = 'password_reset'")
        .get(ana.id)
      expect(resetRow.purpose).toBe('password_reset')
      const resetTtlMin = (Date.parse(resetRow.expiresAt) - Date.now()) / 60000
      expect(resetTtlMin).toBeGreaterThan(29)
      expect(resetTtlMin).toBeLessThanOrEqual(30.1)

      // duas sessões extras (outro aparelho + login novo)
      const login2 = await call(
        ctx,
        'POST',
        '/api/auth/login',
        { email: 'ana@exemplo.com', password: 'senha-forte-123' },
        { remoteAddress: '10.1.0.1' },
      )
      expect(login2.statusCode).toBe(200)
      const s1 = cookieOf(verify)
      const s2 = cookieOf(login2)

      const reset = await call(ctx, 'POST', '/api/auth/reset-password', {
        token: resetToken,
        newPassword: 'nova-senha-forte-9',
      })
      expect(reset.statusCode).toBe(200)
      expect(reset.json()).toEqual({ status: 'password_changed' })
      expect(reset.headers['set-cookie']).toBeUndefined()
      for (const cookie of [s1, s2]) {
        const meAfter = await call(ctx, 'GET', '/api/auth/me', undefined, { headers: { cookie } })
        expect(meAfter.statusCode).toBe(401)
        expect(meAfter.json().error).toBe('unauthorized')
      }
      expect(
        (
          await call(
            ctx,
            'POST',
            '/api/auth/login',
            { email: 'ana@exemplo.com', password: 'senha-forte-123' },
            { remoteAddress: '10.1.0.2' },
          )
        ).statusCode,
      ).toBe(401)
      const loginNew = await call(
        ctx,
        'POST',
        '/api/auth/login',
        { email: 'ana@exemplo.com', password: 'nova-senha-forte-9' },
        { remoteAddress: '10.1.0.3' },
      )
      expect(loginNew.statusCode).toBe(200)
      // token usado → 410 link_invalid
      const resetReuse = await call(ctx, 'POST', '/api/auth/reset-password', {
        token: resetToken,
        newPassword: 'outra-senha-forte-9',
      })
      expect(resetReuse.statusCode).toBe(410)
      expect(resetReuse.json().error).toBe('link_invalid')
      expect(
        (
          await call(ctx, 'POST', '/api/auth/reset-password', {
            token: 'token-invalido-qualquer-coisa-123',
            newPassword: 'outra-senha-forte-9',
          })
        ).statusCode,
      ).toBe(410)

      // 8) token expirado → 410 link_invalid
      ctx.db
        .prepare("UPDATE auth_tokens SET created_at = '2020-01-01T00:00:00.000Z' WHERE user_id = ?")
        .run(ana.id)
      passEmailCooldown()
      await call(ctx, 'POST', '/api/auth/forgot-password', { email: 'ana@exemplo.com' })
      await flushMails()
      const expiredToken = extractToken(lastMailTo(ctx.app, 'ana@exemplo.com'))
      ctx.db
        .prepare(
          "UPDATE auth_tokens SET expires_at = '2020-01-01T00:00:00.000Z' WHERE user_id = ? AND purpose = 'password_reset'",
        )
        .run(ana.id)
      const expiredReset = await call(ctx, 'POST', '/api/auth/reset-password', {
        token: expiredToken,
        newPassword: 'mais-uma-senha-9',
      })
      expect(expiredReset.statusCode).toBe(410)
      expect(expiredReset.json().error).toBe('link_invalid')

      // 9) forgot de conta pendente → verify_email (não password_reset)
      const regC = await call(ctx, 'POST', '/api/auth/register', {
        name: 'Carla',
        email: 'carla@exemplo.com',
        password: 'senha-carla-123',
      })
      expect(regC.statusCode).toBe(202)
      await flushMails()
      const carla = ctx.db.prepare('SELECT id FROM users WHERE email = ?').get('carla@exemplo.com')
      ctx.db
        .prepare("UPDATE auth_tokens SET created_at = '2020-01-01T00:00:00.000Z' WHERE user_id = ?")
        .run(carla.id)
      passEmailCooldown()
      const forgotPending = await call(ctx, 'POST', '/api/auth/forgot-password', {
        email: 'carla@exemplo.com',
      })
      expect(forgotPending.statusCode).toBe(202)
      await flushMails()
      expect(lastMailTo(ctx.app, 'carla@exemplo.com').template).toBe('verify_email')
      expect(
        ctx.db
          .prepare("SELECT COUNT(*) AS n FROM auth_tokens WHERE user_id = ? AND purpose = 'password_reset'")
          .get(carla.id).n,
      ).toBe(0)
    } finally {
      await ctx.cleanup()
    }
  })
})

describe('auth v2 — suporte a teste (outbox) e CSP do GIS', () => {
  it('GET/DELETE /api/test/mail-outbox só em NODE_ENV=test; CSP libera apenas o GIS', async () => {
    const ctx = await createTestContext({ env: MAIL_ENV })
    try {
      const reg = await call(ctx, 'POST', '/api/auth/register', {
        name: 'Ana',
        email: 'outbox@exemplo.com',
        password: 'senha-forte-123',
      })
      expect(reg.statusCode).toBe(202)
      await flushMails()
      const outboxRes = await call(ctx, 'GET', '/api/test/mail-outbox')
      expect(outboxRes.statusCode).toBe(200)
      const messages = outboxRes.json().messages
      expect(messages).toHaveLength(1)
      expect(messages[0]).toMatchObject({ to: 'outbox@exemplo.com', template: 'verify_email' })
      expect(messages[0].text).toContain('https://mestral-rpg.com.br/confirmar-email?token=')
      const cleared = await call(ctx, 'DELETE', '/api/test/mail-outbox')
      expect(cleared.statusCode).toBe(204)
      expect((await call(ctx, 'GET', '/api/test/mail-outbox')).json().messages).toHaveLength(0)

      const health = await call(ctx, 'GET', '/api/health')
      const csp = health.headers['content-security-policy']
      expect(csp).toContain("script-src 'self' https://accounts.google.com/gsi/client")
      expect(csp).toContain("frame-src https://accounts.google.com/gsi/")
      expect(csp).toContain("connect-src 'self' https://accounts.google.com/gsi/")
      expect(csp).not.toContain('unsafe-inline')
      expect(csp).not.toContain('unsafe-eval')
    } finally {
      await ctx.cleanup()
    }

    const prod = await createTestContext({ env: { NODE_ENV: 'production' } })
    try {
      expect(prod.app.hasRoute({ method: 'GET', url: '/api/test/mail-outbox' })).toBe(false)
      expect(prod.app.hasRoute({ method: 'DELETE', url: '/api/test/mail-outbox' })).toBe(false)
    } finally {
      await prod.cleanup()
    }
  })
})

describe('auth v2 — rate limits', () => {
  it('forgot-password: 10/min por IP → 11ª 429 com Retry-After; outro IP passa', async () => {
    const ctx = await createTestContext({ env: { ...MAIL_ENV, AUTH_RATE_LIMIT_PER_IP: '1000' } })
    try {
      for (let i = 0; i < 10; i += 1) {
        const res = await call(ctx, 'POST', '/api/auth/forgot-password', {
          email: `alguem-${i}@exemplo.com`,
        })
        expect(res.statusCode, `req ${i}`).toBe(202)
      }
      const limited = await call(ctx, 'POST', '/api/auth/forgot-password', {
        email: 'alguem-x@exemplo.com',
      })
      expect(limited.statusCode).toBe(429)
      expect(limited.json().error).toBe('too_many_requests')
      expect(Number(limited.headers['retry-after'])).toBeGreaterThanOrEqual(1)
      const otherIp = await call(ctx, 'POST', '/api/auth/forgot-password', {
        email: 'alguem-y@exemplo.com',
      }, { remoteAddress: '10.0.0.50' })
      expect(otherIp.statusCode).toBe(202)
    } finally {
      await ctx.cleanup()
    }
  })

  it('bucket de auth pública: 30/min por IP → 31ª 429 (mesmo com corpo inválido)', async () => {
    const ctx = await createTestContext()
    try {
      for (let i = 0; i < 30; i += 1) {
        const res = await call(ctx, 'POST', '/api/auth/login', {})
        expect(res.statusCode, `req ${i}`).toBe(400)
      }
      const limited = await call(ctx, 'POST', '/api/auth/login', {})
      expect(limited.statusCode).toBe(429)
      expect(limited.json().error).toBe('too_many_requests')
      expect(Number(limited.headers['retry-after'])).toBeGreaterThanOrEqual(1)
      const other = await call(ctx, 'POST', '/api/auth/login', {}, { remoteAddress: '10.0.0.77' })
      expect(other.statusCode).toBe(400)
    } finally {
      await ctx.cleanup()
    }
  })
})

describe('auth v2 — Google (GIS), set-password e DTO estendido', () => {
  function makeVerifier() {
    const state = { result: { ok: false, error: 'google_token_invalid' } }
    return {
      state,
      verify: async () => state.result,
    }
  }

  it('cria/vincula conta Google, 401/403/503, set-password e change-password 409', async () => {
    const verifier = makeVerifier()
    const ctx = await createTestContext({
      env: { ...MAIL_ENV, GOOGLE_CLIENT_ID },
      googleVerifier: verifier,
    })
    try {
      const status = await call(ctx, 'GET', '/api/auth/status')
      expect(status.json()).toEqual({
        setupRequired: true,
        providers: { google: true, email: true },
      })

      let credSeq = 0
      const credential = () => 'x'.repeat(118) + String(++credSeq).padStart(2, '0')

      // token inválido → 401 google_token_invalid
      const invalid = await call(ctx, 'POST', '/api/auth/google', { credential: credential() })
      expect(invalid.statusCode).toBe(401)
      expect(invalid.json().error).toBe('google_token_invalid')

      // JWKS fora do ar → 503 google_unavailable
      verifier.state.result = { ok: false, error: 'google_unavailable' }
      const unavailable = await call(ctx, 'POST', '/api/auth/google', { credential: credential() })
      expect(unavailable.statusCode).toBe(503)
      expect(unavailable.json().error).toBe('google_unavailable')

      // e-mail não verificado → 403 google_email_unverified (não cria)
      verifier.state.result = {
        ok: true,
        payload: {
          sub: 'g-1',
          email: 'gina@exemplo.com',
          email_verified: false,
          name: 'Gina',
        },
      }
      const unverified = await call(ctx, 'POST', '/api/auth/google', { credential: credential() })
      expect(unverified.statusCode).toBe(403)
      expect(unverified.json().error).toBe('google_email_unverified')
      expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM users').get().n).toBe(0)

      // cria conta só-Google (verificada, sem senha, nome do token)
      verifier.state.result = {
        ok: true,
        payload: {
          sub: 'g-1',
          email: ' Gina@Exemplo.com ',
          email_verified: true,
          name: 'Gina',
        },
      }
      const created = await call(ctx, 'POST', '/api/auth/google', { credential: credential() })
      expect(created.statusCode).toBe(200)
      expect(created.json()).toEqual({
        user: {
          id: created.json().user.id,
          email: 'gina@exemplo.com',
          name: 'Gina',
          hasPassword: false,
          hasGoogle: true,
        },
        created: true,
        linked: false,
      })
      expect(cookieOf(created)).toContain('mestral_sid=')
      const ginaRow = ctx.db
        .prepare('SELECT id, password_hash AS hash, email_verified_at AS verified FROM users WHERE email = ?')
        .get('gina@exemplo.com')
      expect(ginaRow.hash).toBeNull()
      expect(ginaRow.verified).toBeTruthy()
      const identity = ctx.db
        .prepare('SELECT provider, provider_sub AS sub FROM user_identities WHERE user_id = ?')
        .get(ginaRow.id)
      expect(identity).toEqual({ provider: 'google', sub: 'g-1' })

      // mesma identidade de novo → conta existente (sem duplicar; credencial nova)
      const again = await call(ctx, 'POST', '/api/auth/google', { credential: credential() })
      expect(again.statusCode).toBe(200)
      expect(again.json()).toMatchObject({ created: false, linked: false })
      expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM users').get().n).toBe(1)

      // login por senha em conta só-Google → 401 genérico
      const googlePass = await call(ctx, 'POST', '/api/auth/login', {
        email: 'gina@exemplo.com',
        password: 'qualquer-senha-123',
      })
      expect(googlePass.statusCode).toBe(401)
      expect(googlePass.json().error).toBe('invalid_credentials')

      // change-password em conta só-Google → 409 password_not_set
      const changeOnGoogle = await call(
        ctx,
        'POST',
        '/api/auth/change-password',
        { currentPassword: 'x', newPassword: 'nova-senha-forte-9' },
        { headers: { cookie: cookieOf(created) } },
      )
      expect(changeOnGoogle.statusCode).toBe(409)
      expect(changeOnGoogle.json().error).toBe('password_not_set')

      // FIX-S/SM-01: set-password SEM reautenticação → 401 reauth_required
      const setNoReauth = await call(
        ctx,
        'POST',
        '/api/auth/set-password',
        { newPassword: 'senha-da-gina-123' },
        { headers: { cookie: cookieOf(created) } },
      )
      expect(setNoReauth.statusCode).toBe(401)
      expect(setNoReauth.json().error).toBe('reauth_required')

      // set-password (DM-03) COM ID token Google fresco → 200, hasPassword true, sessão nova; repetir → 409
      const setPass = await call(
        ctx,
        'POST',
        '/api/auth/set-password',
        { newPassword: 'senha-da-gina-123', credential: credential() },
        { headers: { cookie: cookieOf(created) } },
      )
      expect(setPass.statusCode).toBe(200)
      expect(setPass.json().user).toMatchObject({ hasPassword: true, hasGoogle: true })
      const newCookie = cookieOf(setPass)
      expect(newCookie).toContain('mestral_sid=')
      // sessão anterior revogada
      expect(
        (
          await call(ctx, 'GET', '/api/auth/me', undefined, {
            headers: { cookie: cookieOf(created) },
          })
        ).statusCode,
      ).toBe(401)
      expect(
        (
          await call(ctx, 'GET', '/api/auth/me', undefined, { headers: { cookie: newCookie } })
        ).statusCode,
      ).toBe(200)
      const setAgain = await call(
        ctx,
        'POST',
        '/api/auth/set-password',
        { newPassword: 'outra-senha-gina-123' },
        { headers: { cookie: newCookie } },
      )
      expect(setAgain.statusCode).toBe(409)
      expect(setAgain.json().error).toBe('password_set')
      expect(setAgain.headers['set-cookie']).toBeUndefined()
      const loginGina = await call(ctx, 'POST', '/api/auth/login', {
        email: 'gina@exemplo.com',
        password: 'senha-da-gina-123',
      })
      expect(loginGina.statusCode).toBe(200)
      expect(loginGina.json().user).toMatchObject({ hasPassword: true, hasGoogle: true })

      // conta por senha + mesma identidade Google: vincula (senha continua valendo)
      const bruno = await createUser(ctx.db, {
        email: 'bruno@exemplo.com',
        name: 'Bruno',
        password: 'senha-bruno-123',
      })
      verifier.state.result = {
        ok: true,
        payload: { sub: 'g-2', email: 'bruno@exemplo.com', email_verified: true, name: 'Bruno G' },
      }
      const linked = await call(ctx, 'POST', '/api/auth/google', { credential: credential() })
      expect(linked.statusCode).toBe(200)
      expect(linked.json()).toMatchObject({
        user: { id: bruno.id, hasPassword: true, hasGoogle: true },
        created: false,
        linked: true,
      })
      expect(
        (
          await call(ctx, 'POST', '/api/auth/login', {
            email: 'bruno@exemplo.com',
            password: 'senha-bruno-123',
          })
        ).statusCode,
      ).toBe(200)

      // conta pendente com mesmo e-mail: vincula e ativa
      const regPending = await call(ctx, 'POST', '/api/auth/register', {
        name: 'Duda',
        email: 'duda@exemplo.com',
        password: 'senha-duda-123',
      })
      expect(regPending.statusCode).toBe(202)
      verifier.state.result = {
        ok: true,
        payload: { sub: 'g-3', email: 'duda@exemplo.com', email_verified: true, name: 'Duda' },
      }
      const activated = await call(ctx, 'POST', '/api/auth/google', { credential: credential() })
      expect(activated.statusCode).toBe(200)
      expect(activated.json()).toMatchObject({ created: false, linked: true })
      // FIX-S/SA-01 (P2 do U8): vincular Google a conta pendente ativa E zera
      // a senha definida no cadastro (a do registrante não autentica mais).
      expect(activated.json().user).toMatchObject({ hasPassword: false, hasGoogle: true })
      const dudaRow = ctx.db
        .prepare('SELECT email_verified_at AS verified, password_hash AS hash FROM users WHERE email = ?')
        .get('duda@exemplo.com')
      expect(dudaRow.verified).toBeTruthy()
      expect(dudaRow.hash).toBeNull()
      expect(
        (
          await call(ctx, 'POST', '/api/auth/login', {
            email: 'duda@exemplo.com',
            password: 'senha-duda-123',
          })
        ).statusCode,
      ).toBe(401)
    } finally {
      await ctx.cleanup()
    }
  })

  it('google: 20/min por IP → 21ª 429 com Retry-After', async () => {
    const verifier = {
      verify: async () => ({ ok: false, error: 'google_token_invalid' }),
    }
    const ctx = await createTestContext({
      env: { ...MAIL_ENV, GOOGLE_CLIENT_ID, AUTH_RATE_LIMIT_PER_IP: '1000' },
      googleVerifier: verifier,
    })
    try {
      const credential = 'y'.repeat(120)
      for (let i = 0; i < 20; i += 1) {
        const res = await call(ctx, 'POST', '/api/auth/google', { credential })
        expect(res.statusCode, `req ${i}`).toBe(401)
      }
      const limited = await call(ctx, 'POST', '/api/auth/google', { credential })
      expect(limited.statusCode).toBe(429)
      expect(Number(limited.headers['retry-after'])).toBeGreaterThanOrEqual(1)
      const otherIp = await call(ctx, 'POST', '/api/auth/google', { credential }, {
        remoteAddress: '10.0.0.88',
      })
      expect(otherIp.statusCode).toBe(401)
    } finally {
      await ctx.cleanup()
    }
  })

  it('REV10-03: 2º vínculo Google no mesmo e-mail → 401 google_token_invalid + auditoria link_conflict (nunca 500)', async () => {
    const logged = []
    const logger = {
      info: (fields, message) => logged.push({ fields, message }),
      warn: (fields, message) => logged.push({ fields, message }),
      error: (fields, message) => logged.push({ fields, message }),
      debug: () => {},
    }
    const verifier = makeVerifier()
    const ctx = await createTestContext({
      env: { ...MAIL_ENV, GOOGLE_CLIENT_ID, AUTH_RATE_LIMIT_PER_IP: '1000' },
      googleVerifier: verifier,
      logger,
    })
    try {
      const ana = await createUser(ctx.db, {
        email: 'ana@exemplo.com',
        name: 'Ana',
        password: 'senha-ana-12345',
      })
      const credA = 'z'.repeat(118) + 'A1'
      const credB = 'z'.repeat(118) + 'B2'

      // 1º vínculo Google no e-mail da conta existente → 200 linked
      verifier.state.result = {
        ok: true,
        payload: { sub: 'google-A', email: 'ana@exemplo.com', email_verified: true, name: 'Ana' },
      }
      const linked = await call(ctx, 'POST', '/api/auth/google', { credential: credA })
      expect(linked.statusCode).toBe(200)
      expect(linked.json()).toMatchObject({ created: false, linked: true })
      const identitiesAfterFirst = ctx.db
        .prepare('SELECT provider_sub AS sub FROM user_identities WHERE user_id = ?')
        .all(ana.id)
      expect(identitiesAfterFirst).toEqual([{ sub: 'google-A' }])

      // 2º vínculo (outra conta Google, mesmo e-mail) → UNIQUE(user_id, provider)
      verifier.state.result = {
        ok: true,
        payload: { sub: 'google-B', email: 'ana@exemplo.com', email_verified: true, name: 'Ana' },
      }
      const conflict = await call(ctx, 'POST', '/api/auth/google', { credential: credB })
      expect(conflict.statusCode).toBe(401)
      expect(conflict.json()).toEqual({ error: 'google_token_invalid' })
      expect(conflict.headers['set-cookie']).toBeUndefined()
      // nada mudou: uma identidade só, usuário intacto
      expect(
        ctx.db.prepare('SELECT provider_sub AS sub FROM user_identities WHERE user_id = ?').all(ana.id),
      ).toEqual([{ sub: 'google-A' }])
      expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM users').get().n).toBe(1)
      // auditoria: auth.google outcome:link_conflict (sem e-mail/segredo no log)
      const conflictEvent = logged.find(
        (entry) => entry.fields?.event === 'auth.google' && entry.fields?.outcome === 'link_conflict',
      )
      expect(conflictEvent).toBeTruthy()
      expect(JSON.stringify(logged)).not.toContain('ana@exemplo.com')
      // senha antiga continua valendo
      expect(
        (
          await call(ctx, 'POST', '/api/auth/login', {
            email: 'ana@exemplo.com',
            password: 'senha-ana-12345',
          })
        ).statusCode,
      ).toBe(200)
    } finally {
      await ctx.cleanup()
    }
  })
})

describe('auth v2 — REV10-01: forgot-password uniforme (existente × inexistente)', () => {
  it('mesmo status, mesmo Retry-After e mesmo custo (Argon2id) nos dois lados', async () => {
    const clock = { now: Date.now() }
    const ctx = await createTestContext({
      env: MAIL_ENV,
      clock: () => clock.now,
    })
    let ipSeq = 0
    const forgot = (email) =>
      call(ctx, 'POST', '/api/auth/forgot-password', { email }, { remoteAddress: `10.77.0.${++ipSeq}` })
    try {
      const ana = await createUser(ctx.db, {
        email: 'existe@exemplo.com',
        name: 'Existe',
        password: 'senha-existe-123',
      })

      // 1) 1º POST em cada lado → 202 idêntico
      const existing1 = await forgot('existe@exemplo.com')
      const unknown1 = await forgot('sem-conta@exemplo.com')
      expect(existing1.statusCode).toBe(202)
      expect(unknown1.statusCode).toBe(202)
      expect(existing1.json()).toEqual({ status: 'link_sent' })
      expect(unknown1.json()).toEqual({ status: 'link_sent' })
      await flushMails()
      expect(lastMailTo(ctx.app, 'existe@exemplo.com').template).toBe('password_reset')
      expect(lastMailTo(ctx.app, 'sem-conta@exemplo.com')).toBeNull()

      // 2) 2º POST em <60 s → 429 nos DOIS lados, mesmo Retry-After
      clock.now += 500
      const existing2 = await forgot('existe@exemplo.com')
      const unknown2 = await forgot('sem-conta@exemplo.com')
      expect(existing2.statusCode).toBe(429)
      expect(unknown2.statusCode).toBe(429)
      expect(existing2.json()).toEqual({ error: 'too_many_requests' })
      expect(unknown2.json()).toEqual({ error: 'too_many_requests' })
      expect(existing2.headers['retry-after']).toBe(unknown2.headers['retry-after'])
      expect(existing2.headers['retry-after']).toBe('60')

      // 3) passado o cooldown (61 s + token envelhecido no banco) → 202 de novo nos dois
      clock.now += 61000
      ctx.db
        .prepare("UPDATE auth_tokens SET created_at = '2020-01-01T00:00:00.000Z' WHERE user_id = ?")
        .run(ana.id)
      expect((await forgot('existe@exemplo.com')).statusCode).toBe(202)
      expect((await forgot('sem-conta@exemplo.com')).statusCode).toBe(202)

      // 4) custo: Argon2id dummy é pago nos DOIS caminhos (não só no sem-conta).
      //    Antes: conta existente ~1–2 ms × inexistente ~13–15 ms. Agora ambos
      //    pagam o mesmo verify (mediana de 5 amostras com e-mails frescos —
      //    o bucket é 1 por e-mail a cada 60 s).
      const measure = async (email) => {
        const startedAt = performance.now()
        const res = await forgot(email)
        const elapsed = performance.now() - startedAt
        expect(res.statusCode, email).toBe(202)
        return elapsed
      }
      const existingTimes = []
      const unknownTimes = []
      for (let i = 0; i < 5; i += 1) {
        await createUser(ctx.db, {
          email: `custo-existe-${i}@exemplo.com`,
          name: `Existe ${i}`,
          password: 'senha-existe-123',
        })
        existingTimes.push(await measure(`custo-existe-${i}@exemplo.com`))
        unknownTimes.push(await measure(`custo-sem-conta-${i}@exemplo.com`))
      }
      const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]
      const existingMedian = median(existingTimes)
      const unknownMedian = median(unknownTimes)
      expect(existingMedian).toBeGreaterThanOrEqual(5)
      expect(unknownMedian).toBeGreaterThanOrEqual(5)
      const ratio =
        Math.max(existingMedian, unknownMedian) / Math.min(existingMedian, unknownMedian)
      expect(ratio).toBeLessThan(3)
    } finally {
      await ctx.cleanup()
    }
  })
})

describe('auth v2 — register/resend: uniformidade, cooldown e 3/min por IP (REV10-01/REV10-06)', () => {
  it('register/resend: 202/429 e Retry-After iguais para conta pendente × e-mail sem conta', async () => {
    const clock = { now: Date.now() }
    const ctx = await createTestContext({ env: MAIL_ENV, clock: () => clock.now })
    let ipSeq = 0
    const resend = (email) =>
      call(ctx, 'POST', '/api/auth/register/resend', { email }, { remoteAddress: `10.88.0.${++ipSeq}` })
    try {
      // e-mail sem conta: 1º 202 (noop), 2º em <60 s → 429
      const unknown1 = await resend('sem-conta@exemplo.com')
      expect(unknown1.statusCode).toBe(202)
      expect(unknown1.json()).toEqual({ status: 'link_sent' })
      clock.now += 500
      const unknown2 = await resend('sem-conta@exemplo.com')
      expect(unknown2.statusCode).toBe(429)
      expect(unknown2.headers['retry-after']).toBe('60')

      // conta pendente: cadastro consome o bucket; passado o cooldown (e o
      // token envelhecido no banco) o resend dá 202 e o 2º em <60 s → 429 '60'
      const reg = await call(ctx, 'POST', '/api/auth/register', {
        name: 'Pendente',
        email: 'pendente@exemplo.com',
        password: 'senha-pendente-123',
      })
      expect(reg.statusCode).toBe(202)
      const pendente = ctx.db.prepare('SELECT id FROM users WHERE email = ?').get('pendente@exemplo.com')
      clock.now += 61000
      ctx.db
        .prepare("UPDATE auth_tokens SET created_at = '2020-01-01T00:00:00.000Z' WHERE user_id = ?")
        .run(pendente.id)
      const pending1 = await resend('pendente@exemplo.com')
      expect(pending1.statusCode).toBe(202)
      expect(pending1.json()).toEqual({ status: 'link_sent' })
      await flushMails()
      expect(lastMailTo(ctx.app, 'pendente@exemplo.com').template).toBe('verify_email')
      clock.now += 500
      const pending2 = await resend('pendente@exemplo.com')
      expect(pending2.statusCode).toBe(429)
      expect(pending2.headers['retry-after']).toBe('60')
    } finally {
      await ctx.cleanup()
    }
  })

  it('3/min por IP em register/resend → 4ª 429 com Retry-After; outro IP passa', async () => {
    const ctx = await createTestContext({ env: MAIL_ENV })
    try {
      for (let i = 0; i < 3; i += 1) {
        const res = await call(ctx, 'POST', '/api/auth/register/resend', {
          email: `alguem-${i}@exemplo.com`,
        })
        expect(res.statusCode, `req ${i}`).toBe(202)
      }
      const limited = await call(ctx, 'POST', '/api/auth/register/resend', {
        email: 'alguem-x@exemplo.com',
      })
      expect(limited.statusCode).toBe(429)
      expect(limited.json()).toEqual({ error: 'too_many_requests' })
      expect(Number(limited.headers['retry-after'])).toBeGreaterThanOrEqual(1)
      const otherIp = await call(
        ctx,
        'POST',
        '/api/auth/register/resend',
        { email: 'alguem-y@exemplo.com' },
        { remoteAddress: '10.0.0.60' },
      )
      expect(otherIp.statusCode).toBe(202)
    } finally {
      await ctx.cleanup()
    }
  })
})
