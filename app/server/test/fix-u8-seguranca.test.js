// FIX-S (U8) — correções de segurança do auth v2:
// SA-01 (pré-sequestro), SA3-01 (convite/e-mail), SA-02 (freio por conta),
// SA-03 (change-password 5/min), SA-04 (replay/nonce), SA2-01 (exclusão
// só-Google com reauth), SA3-02 (join travado no e-mail), SA3-03 (cooldown
// persistido + teto diário), SA3-04 (CR/LF em assunto/nome), SM-01
// (set-password com reauth), SA-05 (CSP), SA-06 (Origin em prod), SA-08
// (e-mail ≤254), SM-03 (role relido na transação).
import { describe, expect, it } from 'vitest'
import {
  createTestContext,
  extractInviteToken,
  extractToken,
  flushMails,
  lastMailTo,
  outbox,
  seedCampaign,
  seedUser,
  sessionFor,
} from './helpers.js'
import { createUser, isOriginAllowed, sha256Hex } from '../src/auth.js'
import { renderInviteEmail } from '../src/mail-templates.js'
import { createMailer } from '../src/mailer.js'
import { loadConfig } from '../src/config.js'
import { createGoogleReplayGuard } from '../src/google-auth.js'
import { assertGmInTransaction } from '../src/routes/campaigns.route.js'

const MAIL_ENV = {
  MAIL_FROM: 'Mestral RPG <nao-responda@mestral-rpg.com.br>',
  MAIL_LINK_BASE: 'https://mestral-rpg.com.br',
  AUTH_RATE_LIMIT_PER_IP: '1000',
}
const GOOGLE_CLIENT_ID = 'test-client-id.apps.googleusercontent.com'

function call(ctx, method, url, payload, extra = {}) {
  const headers = { ...(extra.headers ?? {}) }
  if (payload !== undefined) headers['content-type'] = 'application/json'
  if (extra.token) headers.cookie = `mestral_sid=${extra.token}`
  return ctx.app.inject({
    method,
    url,
    headers,
    ...(payload !== undefined ? { payload } : {}),
    ...(extra.remoteAddress ? { remoteAddress: extra.remoteAddress } : {}),
  })
}

function cookieOf(res) {
  return res.headers['set-cookie']?.split(';')[0] ?? null
}

function makeVerifier() {
  const state = { result: { ok: false, error: 'google_token_invalid' } }
  return {
    state,
    async verify() {
      return state.result
    },
  }
}

let credSeq = 0
function freshCredential() {
  credSeq += 1
  return `cred-${String(credSeq).padStart(4, '0')}-` + 'x'.repeat(110)
}

describe('FIX-S/SA-01 — pré-sequestro via cadastro pendente (P1/P2)', () => {
  it('P1: verify-email de conta pendente zera a senha do registrante (login 401)', async () => {
    const ctx = await createTestContext({ env: MAIL_ENV })
    try {
      const reg = await call(ctx, 'POST', '/api/auth/register', {
        name: 'Vitima',
        email: 'vitima1@exemplo.com',
        password: 'senha-do-atacante-1',
      })
      expect(reg.statusCode).toBe(202)
      await flushMails()
      const token = extractToken(lastMailTo(ctx.app, 'vitima1@exemplo.com'))
      const verify = await call(ctx, 'POST', '/api/auth/verify-email', { token })
      expect(verify.statusCode).toBe(200)
      const row = ctx.db
        .prepare('SELECT password_hash AS hash, email_verified_at AS verified FROM users WHERE email = ?')
        .get('vitima1@exemplo.com')
      expect(row.verified).toBeTruthy()
      expect(row.hash).toBeNull()
      const login = await call(ctx, 'POST', '/api/auth/login', {
        email: 'vitima1@exemplo.com',
        password: 'senha-do-atacante-1',
      })
      expect(login.statusCode).toBe(401)
      expect(login.json().error).toBe('invalid_credentials')
    } finally {
      await ctx.cleanup()
    }
  })

  it('P2: vincular Google a conta pendente zera a senha do registrante (login 401)', async () => {
    const verifier = makeVerifier()
    const ctx = await createTestContext({
      env: { ...MAIL_ENV, GOOGLE_CLIENT_ID },
      googleVerifier: verifier,
    })
    try {
      const reg = await call(ctx, 'POST', '/api/auth/register', {
        name: 'Vitima Dois',
        email: 'vitima2@exemplo.com',
        password: 'senha-do-atacante-2',
      })
      expect(reg.statusCode).toBe(202)
      verifier.state.result = {
        ok: true,
        payload: {
          sub: 'g-vitima2',
          email: 'vitima2@exemplo.com',
          email_verified: true,
          name: 'Vitima Dois',
        },
      }
      const linked = await call(ctx, 'POST', '/api/auth/google', {
        credential: freshCredential(),
      })
      expect(linked.statusCode).toBe(200)
      expect(linked.json()).toMatchObject({ created: false, linked: true })
      expect(linked.json().user).toMatchObject({ hasPassword: false, hasGoogle: true })
      const row = ctx.db
        .prepare('SELECT password_hash AS hash, email_verified_at AS verified FROM users WHERE email = ?')
        .get('vitima2@exemplo.com')
      expect(row.verified).toBeTruthy()
      expect(row.hash).toBeNull()
      const login = await call(ctx, 'POST', '/api/auth/login', {
        email: 'vitima2@exemplo.com',
        password: 'senha-do-atacante-2',
      })
      expect(login.statusCode).toBe(401)
    } finally {
      await ctx.cleanup()
    }
  })
})

describe('FIX-S/SA3-01 — accept exige o e-mail convidado e não nasce verificado (P3)', () => {
  it('P3: outro e-mail → 403 invite_email_mismatch; convidado certo → conta pendente; legado continua verificado', async () => {
    const ctx = await createTestContext({ env: MAIL_ENV })
    try {
      const gm = seedUser(ctx.db, { name: 'GM' })
      const gmTok = sessionFor(ctx.db, gm.id).token
      const campaignId = seedCampaign(ctx.db, { name: 'Mesa', gmId: gm.id })
      const created = await call(
        ctx,
        'POST',
        `/api/campaigns/${campaignId}/invites`,
        { email: 'convidado@exemplo.com' },
        { token: gmTok },
      )
      expect(created.statusCode).toBe(201)
      const token = extractInviteToken(
        outbox(ctx.app).filter((m) => m.to === 'convidado@exemplo.com').pop(),
      )
      // P3: e-mail arbitrário → rejeitado, zero usuário criado
      const mismatch = await call(ctx, 'POST', `/api/invites/${token}/accept`, {
        email: 'outro@exemplo.com',
        name: 'Outro',
        password: 'senha-outro-1234',
      })
      expect(mismatch.statusCode).toBe(403)
      expect(mismatch.json().error).toBe('invite_email_mismatch')
      expect(
        ctx.db.prepare('SELECT COUNT(*) AS n FROM users WHERE email = ?').get('outro@exemplo.com').n,
      ).toBe(0)
      // e-mail do convite → conta criada PENDENTE (não verificada) + verify email
      const accepted = await call(ctx, 'POST', `/api/invites/${token}/accept`, {
        email: 'convidado@exemplo.com',
        name: 'Convidado',
        password: 'senha-convidado-123',
      })
      expect(accepted.statusCode).toBe(201)
      const row = ctx.db
        .prepare('SELECT id, email_verified_at AS verified FROM users WHERE email = ?')
        .get('convidado@exemplo.com')
      expect(row.verified).toBeNull()
      await flushMails()
      expect(lastMailTo(ctx.app, 'convidado@exemplo.com').template).toBe('verify_email')
      // login por senha antes de verificar → 403 email_not_verified
      const loginPending = await call(ctx, 'POST', '/api/auth/login', {
        email: 'convidado@exemplo.com',
        password: 'senha-convidado-123',
      })
      expect(loginPending.statusCode).toBe(403)
      expect(loginPending.json().error).toBe('email_not_verified')

      // convite legado (email IS NULL) → aceita qualquer e-mail e nasce verificado
      const legacyToken = 'token-legado-fix-s-123'
      ctx.db
        .prepare(
          `INSERT INTO invites (id, campaign_id, created_by, role, token_hash, expires_at, created_at)
           VALUES ('legacy-fixs', ?, ?, 'player', ?, ?, ?)`,
        )
        .run(
          campaignId,
          gm.id,
          sha256Hex(legacyToken),
          new Date(Date.now() + 86400000).toISOString(),
          new Date().toISOString(),
        )
      const legacyAccept = await call(ctx, 'POST', `/api/invites/${legacyToken}/accept`, {
        email: 'legado@exemplo.com',
        name: 'Legado',
        password: 'senha-legado-1234',
      })
      expect(legacyAccept.statusCode).toBe(201)
      expect(
        ctx.db
          .prepare('SELECT email_verified_at AS verified FROM users WHERE email = ?')
          .get('legado@exemplo.com').verified,
      ).toBeTruthy()
    } finally {
      await ctx.cleanup()
    }
  })
})

describe('FIX-S/SA-02 — freio de login por conta (além de ip:email)', () => {
  it('10 falhas em 15 min (IPs variados) bloqueiam o e-mail → 429 + Retry-After; depois passa', async () => {
    const clock = { now: Date.now() }
    const ctx = await createTestContext({ env: MAIL_ENV, clock: () => clock.now })
    try {
      await createUser(ctx.db, {
        email: 'alvo@exemplo.com',
        name: 'Alvo',
        password: 'senha-alvo-1234',
      })
      let ipSeq = 0
      for (let i = 0; i < 10; i += 1) {
        ipSeq += 1
        const res = await call(
          ctx,
          'POST',
          '/api/auth/login',
          { email: 'alvo@exemplo.com', password: 'senha-errada-xx' },
          { remoteAddress: `10.20.0.${ipSeq}` },
        )
        expect(res.statusCode, `req ${i}`).toBe(401)
      }
      // 11ª tentativa, IP novo, senha CERTA → ainda bloqueado pela conta
      const locked = await call(
        ctx,
        'POST',
        '/api/auth/login',
        { email: 'alvo@exemplo.com', password: 'senha-alvo-1234' },
        { remoteAddress: '10.20.1.99' },
      )
      expect(locked.statusCode).toBe(429)
      expect(locked.json().error).toBe('too_many_requests')
      expect(Number(locked.headers['retry-after'])).toBeGreaterThanOrEqual(1)
      // passada a janela de 15 min, o login volta a funcionar
      clock.now += 15 * 60 * 1000 + 1000
      const ok = await call(
        ctx,
        'POST',
        '/api/auth/login',
        { email: 'alvo@exemplo.com', password: 'senha-alvo-1234' },
        { remoteAddress: '10.20.1.100' },
      )
      expect(ok.statusCode).toBe(200)
    } finally {
      await ctx.cleanup()
    }
  })
})

describe('FIX-S/SA-03 — change-password 5/min por usuário', () => {
  it('5 tentativas da senha atual por minuto → 6ª 429 com Retry-After', async () => {
    const ctx = await createTestContext({ env: MAIL_ENV })
    try {
      const user = await createUser(ctx.db, {
        email: 'troca@exemplo.com',
        name: 'Troca',
        password: 'senha-atual-1234',
      })
      const tok = sessionFor(ctx.db, user.id).token
      for (let i = 0; i < 5; i += 1) {
        const res = await call(
          ctx,
          'POST',
          '/api/auth/change-password',
          { currentPassword: 'senha-errada-xx', newPassword: 'nova-senha-1234' },
          { token: tok, remoteAddress: `10.21.0.${i + 1}` },
        )
        expect(res.statusCode, `req ${i}`).toBe(401)
      }
      const limited = await call(
        ctx,
        'POST',
        '/api/auth/change-password',
        { currentPassword: 'senha-atual-1234', newPassword: 'nova-senha-1234' },
        { token: tok, remoteAddress: '10.21.1.50' },
      )
      expect(limited.statusCode).toBe(429)
      expect(limited.json().error).toBe('too_many_requests')
      expect(Number(limited.headers['retry-after'])).toBeGreaterThanOrEqual(1)
    } finally {
      await ctx.cleanup()
    }
  })
})

describe('FIX-S/SA-04 — anti-replay e nonce do ID token Google', () => {
  it('mesma credencial 2× → 401; nonce divergente → 401; nonce igual → 200', async () => {
    const verifier = makeVerifier()
    const ctx = await createTestContext({
      env: { ...MAIL_ENV, GOOGLE_CLIENT_ID },
      googleVerifier: verifier,
    })
    try {
      verifier.state.result = {
        ok: true,
        payload: {
          sub: 'g-replay',
          email: 'replay@exemplo.com',
          email_verified: true,
          name: 'Replay',
        },
      }
      const cred = freshCredential()
      const first = await call(ctx, 'POST', '/api/auth/google', { credential: cred })
      expect(first.statusCode).toBe(200)
      // P4 do U8: replay da mesma credencial → 401
      const second = await call(ctx, 'POST', '/api/auth/google', { credential: cred })
      expect(second.statusCode).toBe(401)
      expect(second.json().error).toBe('google_token_invalid')
      // credencial nova do GIS → ok
      const third = await call(ctx, 'POST', '/api/auth/google', { credential: freshCredential() })
      expect(third.statusCode).toBe(200)

      // nonce: token com nonce exige o mesmo nonce na requisição
      verifier.state.result = {
        ok: true,
        payload: {
          sub: 'g-nonce',
          email: 'nonce@exemplo.com',
          email_verified: true,
          name: 'Nonce',
          nonce: 'nonce-abc-1234567890',
        },
      }
      const wrongNonce = await call(ctx, 'POST', '/api/auth/google', {
        credential: freshCredential(),
        nonce: 'nonce-outro-1234567890',
      })
      expect(wrongNonce.statusCode).toBe(401)
      const noNonce = await call(ctx, 'POST', '/api/auth/google', {
        credential: freshCredential(),
      })
      expect(noNonce.statusCode).toBe(401)
      const goodNonce = await call(ctx, 'POST', '/api/auth/google', {
        credential: freshCredential(),
        nonce: 'nonce-abc-1234567890',
      })
      expect(goodNonce.statusCode).toBe(200)
      // token SEM nonce + nonce na requisição → 401
      verifier.state.result = {
        ok: true,
        payload: { sub: 'g-sem-nonce', email: 'sem@exemplo.com', email_verified: true, name: 'Sem' },
      }
      const unexpectedNonce = await call(ctx, 'POST', '/api/auth/google', {
        credential: freshCredential(),
        nonce: 'nonce-abc-1234567890',
      })
      expect(unexpectedNonce.statusCode).toBe(401)
    } finally {
      await ctx.cleanup()
    }
  })

  it('createGoogleReplayGuard: uma vez por chave, expira com TTL e aceita iat novo', () => {
    let now = 1_000_000
    const guard = createGoogleReplayGuard({ now: () => now, ttlMs: 60_000 })
    const payload = { sub: 'sub-1', iat: 10, exp: Math.floor((now + 60_000) / 1000) }
    expect(guard.consume({ payload, credential: 'a' })).toBe(true)
    expect(guard.consume({ payload, credential: 'a' })).toBe(false)
    // token novo do GIS (iat novo) passa
    expect(guard.consume({ payload: { ...payload, iat: 11 }, credential: 'b' })).toBe(true)
    // depois do TTL a chave antiga expira
    now += 61_000
    expect(guard.consume({ payload, credential: 'a' })).toBe(true)
  })
})

describe('FIX-S/SA2-01 e SM-01 — reautenticação (Google fresco ou confirmação por e-mail)', () => {
  it('exclusão só-Google aceita token de confirmação por e-mail (password_reset) como reauth', async () => {
    const ctx = await createTestContext({ env: MAIL_ENV })
    try {
      const gina = await createUser(ctx.db, {
        email: 'gina@exemplo.com',
        name: 'Gina',
        password: null,
      })
      ctx.db
        .prepare(
          `INSERT INTO user_identities (id, user_id, provider, provider_sub, email, created_at)
           VALUES ('ident-g', ?, 'google', 'sub-gina', 'gina@exemplo.com', ?)`,
        )
        .run(gina.id, new Date().toISOString())
      const tok = sessionFor(ctx.db, gina.id).token
      const forgot = await call(ctx, 'POST', '/api/auth/forgot-password', {
        email: 'gina@exemplo.com',
      })
      expect(forgot.statusCode).toBe(202)
      await flushMails()
      const resetToken = extractToken(lastMailTo(ctx.app, 'gina@exemplo.com'))
      expect(resetToken).toBeTruthy()
      // token de OUTRO usuário não serve: outro = só-Google sem senha
      const outro = await createUser(ctx.db, {
        email: 'outro@exemplo.com',
        name: 'Outro',
        password: null,
      })
      ctx.db
        .prepare(
          `INSERT INTO user_identities (id, user_id, provider, provider_sub, email, created_at)
           VALUES ('ident-o', ?, 'google', 'sub-outro', 'outro@exemplo.com', ?)`,
        )
        .run(outro.id, new Date().toISOString())
      const outroTok = sessionFor(ctx.db, outro.id).token
      const deleteOutro = await call(
        ctx,
        'POST',
        '/api/auth/account/delete',
        { confirm: 'EXCLUIR', token: resetToken },
        { token: outroTok },
      )
      expect(deleteOutro.statusCode).toBe(401)
      expect(deleteOutro.json().error).toBe('reauth_required')
      expect(
        ctx.db.prepare('SELECT COUNT(*) AS n FROM users WHERE id = ?').get(outro.id).n,
      ).toBe(1)
      const deleted = await call(
        ctx,
        'POST',
        '/api/auth/account/delete',
        { confirm: 'EXCLUIR', token: resetToken },
        { token: tok },
      )
      expect(deleted.statusCode).toBe(200)
      expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM users WHERE id = ?').get(gina.id).n).toBe(0)
    } finally {
      await ctx.cleanup()
    }
  })

  it('SM-01: set-password sem reauth → 401; com token de e-mail (próprio) → 200 e single-use', async () => {
    const ctx = await createTestContext({ env: MAIL_ENV })
    try {
      await createUser(ctx.db, {
        email: 'sem-senha@exemplo.com',
        name: 'Sem Senha',
        password: null,
      })
      // account hasPassword=false e sem Google → reauth por e-mail
      const row = ctx.db
        .prepare('SELECT id FROM users WHERE email = ?')
        .get('sem-senha@exemplo.com')
      const tok = sessionFor(ctx.db, row.id).token
      const noReauth = await call(
        ctx,
        'POST',
        '/api/auth/set-password',
        { newPassword: 'senha-nova-1234' },
        { token: tok },
      )
      expect(noReauth.statusCode).toBe(401)
      expect(noReauth.json().error).toBe('reauth_required')

      const forgot = await call(ctx, 'POST', '/api/auth/forgot-password', {
        email: 'sem-senha@exemplo.com',
      })
      expect(forgot.statusCode).toBe(202)
      await flushMails()
      const mail = lastMailTo(ctx.app, 'sem-senha@exemplo.com')
      expect(mail.template).toBe('password_reset')
      const confirmToken = extractToken(mail)
      const set = await call(
        ctx,
        'POST',
        '/api/auth/set-password',
        { newPassword: 'senha-nova-1234', token: confirmToken },
        { token: tok },
      )
      expect(set.statusCode).toBe(200)
      expect(set.json().user).toMatchObject({ hasPassword: true })
      const tokenRow = ctx.db
        .prepare('SELECT used_at AS usedAt FROM auth_tokens WHERE token_hash = ?')
        .get(sha256Hex(confirmToken))
      expect(tokenRow.usedAt).toBeTruthy()
      // a senha definida funciona no login
      const login = await call(ctx, 'POST', '/api/auth/login', {
        email: 'sem-senha@exemplo.com',
        password: 'senha-nova-1234',
      })
      expect(login.statusCode).toBe(200)
    } finally {
      await ctx.cleanup()
    }
  })
})

describe('FIX-S/SA3-03 — cooldown persistido por (campanha, e-mail) e teto diário', () => {
  it('revogar e recriar em <60 s → 429 + Retry-After; depois do cooldown → 201', async () => {
    const ctx = await createTestContext({ env: MAIL_ENV })
    try {
      const gm = seedUser(ctx.db, { name: 'GM' })
      const gmTok = sessionFor(ctx.db, gm.id).token
      const campaignId = seedCampaign(ctx.db, { name: 'Mesa', gmId: gm.id })
      const first = await call(
        ctx,
        'POST',
        `/api/campaigns/${campaignId}/invites`,
        { email: 'spam@exemplo.com' },
        { token: gmTok },
      )
      expect(first.statusCode).toBe(201)
      const inviteId = first.json().invite.id
      const revoked = await call(
        ctx,
        'DELETE',
        `/api/campaigns/${campaignId}/invites/${inviteId}`,
        undefined,
        { token: gmTok },
      )
      expect(revoked.statusCode).toBe(204)
      // revogar + recriar não burla o cooldown de 60 s (persistido)
      const burst = await call(
        ctx,
        'POST',
        `/api/campaigns/${campaignId}/invites`,
        { email: 'Spam@Exemplo.com' },
        { token: gmTok },
      )
      expect(burst.statusCode).toBe(429)
      expect(burst.json().error).toBe('too_many_requests')
      expect(Number(burst.headers['retry-after'])).toBeGreaterThanOrEqual(1)
      // passado o cooldown (last_sent_at antigo) → novo convite permitido
      ctx.db
        .prepare("UPDATE invites SET last_sent_at = '2020-01-01T00:00:00.000Z' WHERE id = ?")
        .run(inviteId)
      const again = await call(
        ctx,
        'POST',
        `/api/campaigns/${campaignId}/invites`,
        { email: 'spam@exemplo.com' },
        { token: gmTok },
      )
      expect(again.statusCode).toBe(201)
    } finally {
      await ctx.cleanup()
    }
  })

  it('teto diário: 20 convites novos/dia por campanha e 50 por criador → 429 + Retry-After', async () => {
    const ctx = await createTestContext({ env: MAIL_ENV })
    try {
      const gm = seedUser(ctx.db, { name: 'GM' })
      const gmTok = sessionFor(ctx.db, gm.id).token
      const campaignId = seedCampaign(ctx.db, { name: 'Mesa', gmId: gm.id })
      const nowIso = new Date().toISOString()
      const insert = ctx.db.prepare(
        `INSERT INTO invites (id, campaign_id, created_by, role, token_hash, expires_at, created_at, email, last_sent_at, resend_available_at)
         VALUES (?, ?, ?, 'player', ?, ?, ?, ?, ?, ?)`,
      )
      for (let i = 0; i < 20; i += 1) {
        insert.run(
          `inv-day-${i}`,
          campaignId,
          gm.id,
          sha256Hex(`tok-day-${i}`),
          new Date(Date.now() + 7 * 86400000).toISOString(),
          nowIso,
          `dia-${i}@exemplo.com`,
          '2020-01-01T00:00:00.000Z',
          nowIso,
        )
      }
      const blocked = await call(
        ctx,
        'POST',
        `/api/campaigns/${campaignId}/invites`,
        { email: 'dia-21@exemplo.com' },
        { token: gmTok },
      )
      expect(blocked.statusCode).toBe(429)
      expect(blocked.json().error).toBe('too_many_requests')
      expect(Number(blocked.headers['retry-after'])).toBeGreaterThan(60000)

      // teto por criador (50/dia) em outra mesa: 50 convites em 3 mesas
      const gm2 = seedUser(ctx.db, { name: 'GM2' })
      const gm2Tok = sessionFor(ctx.db, gm2.id).token
      const c1 = seedCampaign(ctx.db, { name: 'M1', gmId: gm2.id })
      const c2 = seedCampaign(ctx.db, { name: 'M2', gmId: gm2.id })
      const c3 = seedCampaign(ctx.db, { name: 'M3', gmId: gm2.id })
      const c4 = seedCampaign(ctx.db, { name: 'M4', gmId: gm2.id })
      let n = 0
      for (const cid of [c1, c2, c3]) {
        const count = cid === c3 ? 16 : 17
        for (let i = 0; i < count; i += 1) {
          n += 1
          insert.run(
            `inv-user-${n}`,
            cid,
            gm2.id,
            sha256Hex(`tok-user-${n}`),
            new Date(Date.now() + 7 * 86400000).toISOString(),
            nowIso,
            `user-${n}@exemplo.com`,
            '2020-01-01T00:00:00.000Z',
            nowIso,
          )
        }
      }
      const userBlocked = await call(
        ctx,
        'POST',
        `/api/campaigns/${c4}/invites`,
        { email: 'user-51@exemplo.com' },
        { token: gm2Tok },
      )
      expect(userBlocked.statusCode).toBe(429)
      expect(Number(userBlocked.headers['retry-after'])).toBeGreaterThan(60000)
    } finally {
      await ctx.cleanup()
    }
  })
})

describe('FIX-S/SA3-04 — CR/LF em nome/assunto', () => {
  it('Zod rejeita controle em nome de usuário/campanha; assunto e mailer sanitizam', async () => {
    const ctx = await createTestContext({ env: MAIL_ENV })
    try {
      const crlf = 'Ana\r\nBcc: evil@x.com'
      const cfg = loadConfig({
        NODE_ENV: 'test',
        MAIL_FROM: 'Mestral RPG <nao-responda@mestral-rpg.com.br>',
        MAIL_LINK_BASE: 'https://mestral-rpg.com.br',
      })
      // setup/register com CRLF no nome → 400
      const setup = await call(ctx, 'POST', '/api/auth/setup', {
        email: 'a@exemplo.com',
        name: crlf,
        password: 'senha-forte-123',
      })
      expect(setup.statusCode).toBe(400)
      const reg = await call(ctx, 'POST', '/api/auth/register', {
        name: crlf,
        email: 'b@exemplo.com',
        password: 'senha-forte-123',
      })
      expect(reg.statusCode).toBe(400)

      const gm = seedUser(ctx.db, { name: 'GM' })
      const gmTok = sessionFor(ctx.db, gm.id).token
      // campanha com CRLF no nome → 400
      const campaign = await call(
        ctx,
        'POST',
        '/api/campaigns',
        { name: 'Mesa\r\nBcc: evil@x.com' },
        { token: gmTok },
      )
      expect(campaign.statusCode).toBe(400)

      // template: assunto nunca leva CR/LF mesmo com dado legado sujo
      const rendered = renderInviteEmail({
        base: 'https://mestral-rpg.com.br',
        token: 'tok',
        campaignName: 'Mesa\r\nBcc: evil@x.com',
        inviterName: crlf,
        expiresAt: new Date().toISOString(),
      })
      expect(rendered.subject).not.toMatch(/[\r\n]/)
      expect(rendered.subject).not.toContain('\t')
      // mailer: defesa final no último ponto
      const mailer = createMailer({ config: cfg })
      await mailer.send({
        to: 'dest@exemplo.com',
        template: 'invite',
        subject: 'Ana\r\nBcc: evil@x.com convidou você',
        text: 't',
        html: '<p>h</p>',
      })
      expect(mailer.outbox().at(-1).subject).toBe('Ana Bcc: evil@x.com convidou você')
    } finally {
      await ctx.cleanup()
    }
  })
})

describe('FIX-S/SA-05/SA-06/SA-08/SA-09/SM-03 — polimentos baratos', () => {
  it('SA-05: CSP inclui gsi/style no style-src e form-action self', async () => {
    const ctx = await createTestContext({ env: MAIL_ENV })
    try {
      const health = await call(ctx, 'GET', '/api/health')
      const csp = health.headers['content-security-policy']
      expect(csp).toContain("style-src 'self' https://accounts.google.com/gsi/style")
      expect(csp).toContain("form-action 'self'")
    } finally {
      await ctx.cleanup()
    }
  })

  it('SA-06: isOriginAllowed rejeita Origin ausente em produção', () => {
    const req = { headers: { host: 'mesa.example' } }
    expect(isOriginAllowed(req, { nodeEnv: 'production' })).toBe(false)
    expect(isOriginAllowed(req, { nodeEnv: 'test' })).toBe(true)
    expect(
      isOriginAllowed({ headers: { host: 'mesa.example', origin: 'https://mesa.example' } }, { nodeEnv: 'production' }),
    ).toBe(true)
  })

  it('SA-08: e-mail acima de 254 chars → 400 invalid_input', async () => {
    const ctx = await createTestContext({ env: MAIL_ENV })
    try {
      const big = `${'a'.repeat(250)}@exemplo.com`
      expect(big.length).toBeGreaterThan(254)
      const login = await call(ctx, 'POST', '/api/auth/login', {
        email: big,
        password: 'senha-qualquer-123',
      })
      expect(login.statusCode).toBe(400)
      expect(login.json().error).toBe('invalid_input')
      const gm = seedUser(ctx.db, { name: 'GM' })
      const gmTok = sessionFor(ctx.db, gm.id).token
      const campaignId = seedCampaign(ctx.db, { name: 'Mesa', gmId: gm.id })
      const invite = await call(
        ctx,
        'POST',
        `/api/campaigns/${campaignId}/invites`,
        { email: big },
        { token: gmTok },
      )
      expect(invite.statusCode).toBe(400)
    } finally {
      await ctx.cleanup()
    }
  })

  it('SA-09: produção sem CANONICAL_ORIGIN/MAIL_LINK_BASE desliga o provedor de e-mail', () => {
    const bad = loadConfig({
      NODE_ENV: 'production',
      MAIL_FROM: 'Mestral RPG <nao-responda@mestral-rpg.com.br>',
      RESEND_API_KEY: 're_x',
    })
    expect(bad.mailLinkBaseMisconfigured).toBe(true)
    expect(bad.emailEnabled).toBe(false)
    const good = loadConfig({
      NODE_ENV: 'production',
      CANONICAL_ORIGIN: 'https://mestral-rpg.com.br',
      MAIL_FROM: 'Mestral RPG <nao-responda@mestral-rpg.com.br>',
      RESEND_API_KEY: 're_x',
    })
    expect(good.mailLinkBaseMisconfigured).toBe(false)
    expect(good.emailEnabled).toBe(true)
  })

  it('SM-03: assertGmInTransaction relê o papel (gm ok, player 403, não-membro 404)', async () => {
    const ctx = await createTestContext({ env: MAIL_ENV })
    try {
      const gm = seedUser(ctx.db, { name: 'GM' })
      const player = seedUser(ctx.db, { name: 'P' })
      const outsider = seedUser(ctx.db, { name: 'Fora' })
      const campaignId = seedCampaign(ctx.db, { name: 'Mesa', gmId: gm.id, players: [player] })
      expect(() => assertGmInTransaction(ctx.db, campaignId, gm.id)).not.toThrow()
      let errPlayer = null
      try {
        assertGmInTransaction(ctx.db, campaignId, player.id)
      } catch (error) {
        errPlayer = error
      }
      expect(errPlayer?.code).toBe('FORBIDDEN')
      let errOutsider = null
      try {
        assertGmInTransaction(ctx.db, campaignId, outsider.id)
      } catch (error) {
        errOutsider = error
      }
      expect(errOutsider?.code).toBe('CAMPAIGN_NOT_FOUND')
    } finally {
      await ctx.cleanup()
    }
  })
})

// U9 — o freio de login por ip+e-mail (FIX-S/SA-02, 5/min) é a fonte do flake
// 01-acesso no e2e (5+ logins do mesmo gm em <60 s entre specs). O limite
// ganhou override por env só para o harness; o default precisa continuar 5.
describe('U9 · login 5/min por ip+e-mail e override do harness e2e', () => {
  it('5 tentativas do mesmo ip+e-mail → 6ª 429 com Retry-After; outro IP passa', async () => {
    const ctx = await createTestContext({ env: MAIL_ENV })
    try {
      await createUser(ctx.db, {
        email: 'limite@exemplo.com',
        name: 'Limite',
        password: 'senha-limite-1234',
      })
      for (let i = 0; i < 5; i += 1) {
        const res = await call(
          ctx,
          'POST',
          '/api/auth/login',
          { email: 'limite@exemplo.com', password: 'senha-errada-xx' },
          { remoteAddress: '10.22.0.1' },
        )
        expect(res.statusCode, `req ${i}`).toBe(401)
      }
      const limited = await call(
        ctx,
        'POST',
        '/api/auth/login',
        { email: 'limite@exemplo.com', password: 'senha-limite-1234' },
        { remoteAddress: '10.22.0.1' },
      )
      expect(limited.statusCode).toBe(429)
      expect(limited.json().error).toBe('too_many_requests')
      expect(Number(limited.headers['retry-after'])).toBeGreaterThanOrEqual(1)
      const outroIp = await call(
        ctx,
        'POST',
        '/api/auth/login',
        { email: 'limite@exemplo.com', password: 'senha-limite-1234' },
        { remoteAddress: '10.22.0.2' },
      )
      expect(outroIp.statusCode).toBe(200)
    } finally {
      await ctx.cleanup()
    }
  })

  it('AUTH_LOGIN_RATE_LIMIT_PER_KEY sobe o limite (harness e2e); default segue 5', async () => {
    expect(loadConfig({ NODE_ENV: 'production' }).authLoginRateLimitPerKey).toBe(5)
    expect(
      loadConfig({ NODE_ENV: 'e2e', AUTH_LOGIN_RATE_LIMIT_PER_KEY: '100000' }).authLoginRateLimitPerKey,
    ).toBe(100000)
    const ctx = await createTestContext({ env: { ...MAIL_ENV, AUTH_LOGIN_RATE_LIMIT_PER_KEY: '100000' } })
    try {
      await createUser(ctx.db, {
        email: 'limite2@exemplo.com',
        name: 'Limite Dois',
        password: 'senha-limite-1234',
      })
      for (let i = 0; i < 6; i += 1) {
        const res = await call(
          ctx,
          'POST',
          '/api/auth/login',
          { email: 'limite2@exemplo.com', password: 'senha-errada-xx' },
          { remoteAddress: '10.22.0.3' },
        )
        expect(res.statusCode, `req ${i}`).toBe(401)
      }
    } finally {
      await ctx.cleanup()
    }
  })

  it('CSP libera o <style> inline que o GIS injeta ao abrir o prompt (hash do smoke de prod) e mantém unsafe-inline fora', async () => {
    const ctx = await createTestContext({ env: MAIL_ENV })
    try {
      const health = await call(ctx, 'GET', '/api/health')
      const csp = health.headers['content-security-policy']
      expect(csp).toContain("style-src 'self' https://accounts.google.com/gsi/style 'sha256-")
      expect(csp).not.toContain('unsafe-inline')
      expect(csp).not.toContain('unsafe-eval')
    } finally {
      await ctx.cleanup()
    }
  })
})
