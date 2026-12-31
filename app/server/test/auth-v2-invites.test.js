import { randomUUID } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import {
  authHeaders,
  createTestContext,
  extractInviteToken,
  extractToken,
  flushMails,
  jsonHeaders,
  lastMailTo,
  outbox,
  seedCampaign,
  seedUser,
  sessionFor,
} from './helpers.js'
import { sha256Hex } from '../src/auth.js'

const MAIL_ENV = {
  MAIL_FROM: 'Mestral RPG <nao-responda@mestral-rpg.com.br>',
  MAIL_LINK_BASE: 'https://mestral-rpg.com.br',
  AUTH_RATE_LIMIT_PER_IP: '1000',
}

function call(ctx, method, url, payload, extra = {}) {
  const headers = extra.token
    ? payload !== undefined
      ? jsonHeaders(extra.token)
      : authHeaders(extra.token)
    : payload !== undefined
      ? jsonHeaders(null)
      : {}
  return ctx.app.inject({
    method,
    url,
    headers: { ...headers, ...(extra.headers ?? {}) },
    ...(payload !== undefined ? { payload } : {}),
    ...(extra.remoteAddress ? { remoteAddress: extra.remoteAddress } : {}),
  })
}

async function setup() {
  const ctx = await createTestContext({ env: MAIL_ENV })
  const gm = seedUser(ctx.db, { name: 'Ana Mestre' })
  const p1 = seedUser(ctx.db, { name: 'Bruno' })
  const outsider = seedUser(ctx.db, { name: 'Fora' })
  const gmTok = sessionFor(ctx.db, gm.id).token
  const p1Tok = sessionFor(ctx.db, p1.id).token
  const outTok = sessionFor(ctx.db, outsider.id).token
  const campaignId = seedCampaign(ctx.db, { name: 'Mesa da Terça', gmId: gm.id, players: [p1] })
  return { ctx, gm, p1, outsider, gmTok, p1Tok, outTok, campaignId }
}

async function inviteTo(ctx, campaignId, gmTok, email, extra = {}) {
  const res = await call(ctx, 'POST', `/api/campaigns/${campaignId}/invites`, { email, ...extra }, { token: gmTok })
  return res
}

describe('auth v2 — convite por e-mail (ADR-0020)', () => {
  it('criar (sem token na resposta), e-mail com link, duplicado, lista, prévia, cooldown/rotação do reenvio e revogação', async () => {
    const { ctx, gm, p1Tok, outTok, campaignId, gmTok } = await setup()
    try {
      const created = await inviteTo(ctx, campaignId, gmTok, ' Jogador@Exemplo.com ', {
        note: 'Bruno',
        expiresInDays: 3,
      })
      expect(created.statusCode).toBe(201)
      const invite = created.json().invite
      expect(created.json().duplicate).toBe(false)
      expect(invite).toMatchObject({
        email: 'jogador@exemplo.com',
        note: 'Bruno',
        role: 'player',
        status: 'pending',
        emailSent: true,
        emailSentLast: true,
        acceptedAt: null,
        acceptedByName: null,
        legacyLinkOnly: false,
      })
      expect(invite).not.toHaveProperty('token')
      expect(invite).not.toHaveProperty('tokenHash')
      const ttlDays = (Date.parse(invite.expiresAt) - Date.now()) / 86400000
      expect(ttlDays).toBeGreaterThan(2.9)
      expect(ttlDays).toBeLessThanOrEqual(3.01)
      const cooldownMs = Date.parse(invite.resendAvailableAt) - Date.now()
      expect(cooldownMs).toBeGreaterThan(55000)
      expect(cooldownMs).toBeLessThanOrEqual(60000)

      const mail = outbox(ctx.app).filter((m) => m.to === 'jogador@exemplo.com').pop()
      expect(mail.template).toBe('invite')
      expect(mail.subject).toBe('Ana Mestre convidou você para a mesa «Mesa da Terça»')
      expect(mail.text).toContain('https://mestral-rpg.com.br/convite/')
      expect(mail.text).toContain('Aceite o convite aqui')
      expect(mail.text).not.toMatch(/token/i)
      expect(mail.text).not.toContain('clique aqui')
      expect(mail.html).toContain('Aceitar convite')
      const token = extractInviteToken(mail)
      expect(token).toBeTruthy()
      const tokenRow = ctx.db
        .prepare('SELECT token_hash AS hash, email, last_email_status AS status FROM invites WHERE id = ?')
        .get(invite.id)
      expect(tokenRow.hash).toBe(sha256Hex(token))
      expect(tokenRow.hash).not.toBe(token)
      expect(tokenRow.status).toBe('sent')

      // mesmo e-mail pendente → 200 duplicate (sem novo e-mail)
      const mailsBefore = outbox(ctx.app).length
      const dup = await inviteTo(ctx, campaignId, gmTok, 'jogador@exemplo.com')
      expect(dup.statusCode).toBe(200)
      expect(dup.json().duplicate).toBe(true)
      expect(dup.json().invite.id).toBe(invite.id)
      expect(outbox(ctx.app).length).toBe(mailsBefore)

      // lista (GM) com status derivado
      const list = await call(ctx, 'GET', `/api/campaigns/${campaignId}/invites`, undefined, { token: gmTok })
      expect(list.statusCode).toBe(200)
      const row = list.json().invites.find((i) => i.id === invite.id)
      expect(row).toMatchObject({
        email: 'jogador@exemplo.com',
        note: 'Bruno',
        status: 'pending',
        emailSentLast: true,
        acceptedAt: null,
        acceptedByName: null,
        legacyLinkOnly: false,
      })
      // autorização: jogador 403; não-membro 404
      expect((await call(ctx, 'GET', `/api/campaigns/${campaignId}/invites`, undefined, { token: p1Tok })).statusCode).toBe(403)
      expect((await call(ctx, 'GET', `/api/campaigns/${campaignId}/invites`, undefined, { token: outTok })).statusCode).toBe(404)
      expect((await inviteTo(ctx, campaignId, p1Tok, 'x@exemplo.com')).statusCode).toBe(403)
      expect((await inviteTo(ctx, campaignId, outTok, 'x@exemplo.com')).statusCode).toBe(404)

      // prévia pública
      const preview = await call(ctx, 'GET', `/api/invites/${token}`)
      expect(preview.statusCode).toBe(200)
      expect(preview.json()).toMatchObject({
        campaignName: 'Mesa da Terça',
        role: 'player',
        inviterName: 'Ana Mestre',
        emailMasked: 'j•••@exemplo.com',
        legacyLinkOnly: false,
        sessionEmailMatches: null,
        alreadyMember: null,
        campaignId: null,
      })
      // prévia com sessão de membro
      const memberPreview = await call(ctx, 'GET', `/api/invites/${token}`, undefined, { token: p1Tok })
      expect(memberPreview.json()).toMatchObject({
        sessionEmailMatches: false,
        alreadyMember: true,
        campaignId,
      })
      // prévia com sessão de não-membro
      const outPreview = await call(ctx, 'GET', `/api/invites/${token}`, undefined, { token: outTok })
      expect(outPreview.json()).toMatchObject({
        sessionEmailMatches: false,
        alreadyMember: false,
        campaignId: null,
      })

      // reenvio dentro do cooldown → 429 + Retry-After
      const cooled = await call(
        ctx,
        'POST',
        `/api/campaigns/${campaignId}/invites/${invite.id}/resend`,
        undefined,
        { token: gmTok },
      )
      expect(cooled.statusCode).toBe(429)
      expect(cooled.json().error).toBe('too_many_requests')
      expect(Number(cooled.headers['retry-after'])).toBeGreaterThanOrEqual(1)

      // passado o cooldown: reenvio rotaciona o token e mantém expiresAt
      ctx.db
        .prepare("UPDATE invites SET resend_available_at = '2020-01-01T00:00:00.000Z' WHERE id = ?")
        .run(invite.id)
      const resent = await call(
        ctx,
        'POST',
        `/api/campaigns/${campaignId}/invites/${invite.id}/resend`,
        undefined,
        { token: gmTok },
      )
      expect(resent.statusCode).toBe(200)
      expect(resent.json().emailSent).toBe(true)
      expect(resent.json().invite.expiresAt).toBe(invite.expiresAt)
      expect(resent.json().invite.status).toBe('pending')
      expect(resent.json().resendAvailableAt).toBeTruthy()
      const mail2 = outbox(ctx.app).filter((m) => m.to === 'jogador@exemplo.com').pop()
      const token2 = extractInviteToken(mail2)
      expect(token2).not.toBe(token)
      // link antigo deixa de valer
      expect((await call(ctx, 'GET', `/api/invites/${token}`)).statusCode).toBe(404)
      expect((await call(ctx, 'GET', `/api/invites/${token2}`)).statusCode).toBe(200)

      // revogar → 204, idempotente, prévia 404, reenvio 409
      const revoked = await call(
        ctx,
        'DELETE',
        `/api/campaigns/${campaignId}/invites/${invite.id}`,
        undefined,
        { token: gmTok },
      )
      expect(revoked.statusCode).toBe(204)
      const revokedAgain = await call(
        ctx,
        'DELETE',
        `/api/campaigns/${campaignId}/invites/${invite.id}`,
        undefined,
        { token: gmTok },
      )
      expect(revokedAgain.statusCode).toBe(204)
      expect((await call(ctx, 'GET', `/api/invites/${token2}`)).statusCode).toBe(404)
      const resendRevoked = await call(
        ctx,
        'POST',
        `/api/campaigns/${campaignId}/invites/${invite.id}/resend`,
        undefined,
        { token: gmTok },
      )
      expect(resendRevoked.statusCode).toBe(409)
      expect(resendRevoked.json().error).toBe('invite_not_pending')
      expect(
        (
          await call(ctx, 'POST', `/api/invites/${token2}/accept`, {
            email: 'jogador@exemplo.com',
            name: 'Jogador',
            password: 'senha-jogador-123',
          })
        ).statusCode,
      ).toBe(404)
      const listAfter = await call(ctx, 'GET', `/api/campaigns/${campaignId}/invites`, undefined, { token: gmTok })
      expect(listAfter.json().invites.find((i) => i.id === invite.id).status).toBe('revoked')
      expect(gm.id).toBeTruthy()
    } finally {
      await ctx.cleanup()
    }
  })

  it('aceite: cria conta pendente (não verificada) só no e-mail convidado, 403 invite_email_mismatch, 409 email_taken, /join existente, expirado, legado e inválido', async () => {
    const { ctx, gm, gmTok, campaignId } = await setup()
    try {
      // convite novo → aceite com senha curta/extra → 400; aceite feliz → 201
      const created = await inviteTo(ctx, campaignId, gmTok, 'novo@exemplo.com')
      const token = extractInviteToken(outbox(ctx.app).filter((m) => m.to === 'novo@exemplo.com').pop())
      const shortPass = await call(ctx, 'POST', `/api/invites/${token}/accept`, {
        email: 'novo@exemplo.com',
        name: 'Novo',
        password: 'curta',
      })
      expect(shortPass.statusCode).toBe(400)
      // FIX-S/SA3-01 (P3 do U8): outro e-mail → 403 invite_email_mismatch, zero usuário criado
      const mismatch = await call(ctx, 'POST', `/api/invites/${token}/accept`, {
        email: 'outro@exemplo.com',
        name: 'Outro',
        password: 'senha-outro-123',
      })
      expect(mismatch.statusCode).toBe(403)
      expect(mismatch.json().error).toBe('invite_email_mismatch')
      expect(
        ctx.db.prepare('SELECT COUNT(*) AS n FROM users WHERE email = ?').get('outro@exemplo.com').n,
      ).toBe(0)
      const accepted = await call(ctx, 'POST', `/api/invites/${token}/accept`, {
        email: 'novo@exemplo.com',
        name: 'Novo',
        password: 'senha-nova-123',
      })
      expect(accepted.statusCode).toBe(201)
      expect(accepted.json().campaignId).toBe(campaignId)
      expect(accepted.json().user).toMatchObject({
        email: 'novo@exemplo.com',
        name: 'Novo',
        hasPassword: true,
        hasGoogle: false,
      })
      expect(accepted.headers['set-cookie']).toContain('mestral_sid=')
      const novo = ctx.db
        .prepare('SELECT id, email_verified_at AS verified FROM users WHERE email = ?')
        .get('novo@exemplo.com')
      // FIX-S/SA3-01: convite com e-mail NÃO cria conta já verificada
      expect(novo.verified).toBeNull()
      // e-mail de verificação é enviado para a caixa convidada
      await flushMails()
      const verifyMail = lastMailTo(ctx.app, 'novo@exemplo.com')
      expect(verifyMail.template).toBe('verify_email')
      // login por senha antes de confirmar o e-mail → 403 email_not_verified
      const loginPending = await call(ctx, 'POST', '/api/auth/login', {
        email: 'novo@exemplo.com',
        password: 'senha-nova-123',
      })
      expect(loginPending.statusCode).toBe(403)
      expect(loginPending.json().error).toBe('email_not_verified')
      // confirma o e-mail pelo token recebido
      const verifyNew = await call(ctx, 'POST', '/api/auth/verify-email', {
        token: extractToken(verifyMail),
      })
      expect(verifyNew.statusCode).toBe(200)
      expect(
        ctx.db.prepare('SELECT email_verified_at AS verified FROM users WHERE id = ?').get(novo.id)
          .verified,
      ).toBeTruthy()
      const membership = ctx.db
        .prepare('SELECT role FROM memberships WHERE campaign_id = ? AND user_id = ?')
        .get(campaignId, novo.id)
      expect(membership).toEqual({ role: 'player' })
      const usedRow = ctx.db
        .prepare('SELECT used_by AS usedBy, used_at AS usedAt FROM invites WHERE id = ?')
        .get(created.json().invite.id)
      expect(usedRow.usedBy).toBe(novo.id)
      expect(usedRow.usedAt).toBeTruthy()
      const list = await call(ctx, 'GET', `/api/campaigns/${campaignId}/invites`, undefined, { token: gmTok })
      const acceptedRow = list.json().invites.find((i) => i.id === created.json().invite.id)
      expect(acceptedRow.status).toBe('accepted')
      expect(acceptedRow.acceptedByName).toBe('Novo')
      expect(acceptedRow.acceptedAt).toBeTruthy()

      // reutilizar convite aceito → 404; revogar/reenviar aceito → 409 invite_not_pending
      expect(
        (
          await call(ctx, 'POST', `/api/invites/${token}/accept`, {
            email: 'outro@exemplo.com',
            name: 'Outro',
            password: 'senha-outro-123',
          })
        ).statusCode,
      ).toBe(404)
      expect(
        (
          await call(ctx, 'DELETE', `/api/campaigns/${campaignId}/invites/${created.json().invite.id}`, undefined, {
            token: gmTok,
          })
        ).statusCode,
      ).toBe(409)
      expect(
        (
          await call(
            ctx,
            'POST',
            `/api/campaigns/${campaignId}/invites/${created.json().invite.id}/resend`,
            undefined,
            { token: gmTok },
          )
        ).statusCode,
      ).toBe(409)

      // aceite com e-mail de conta existente → 409 email_taken
      await inviteTo(ctx, campaignId, gmTok, gm.email)
      const tokenExisting = extractInviteToken(outbox(ctx.app).filter((m) => m.to === gm.email).pop())
      const taken = await call(ctx, 'POST', `/api/invites/${tokenExisting}/accept`, {
        email: gm.email,
        name: 'Duplicado',
        password: 'senha-boa-1234',
      })
      expect(taken.statusCode).toBe(409)
      expect(taken.json().error).toBe('email_taken')
      // conta existente usa /join (ADR-0012); FIX-S/SA3-02: convite com
      // e-mail só entra a sessão desse e-mail.
      const existente = seedUser(ctx.db, { email: 'existente@exemplo.com', name: 'Existente' })
      const existenteTok = sessionFor(ctx.db, existente.id).token
      // token do convite do gm (outro e-mail) → 403 invite_email_mismatch
      const joinMismatch = await call(ctx, 'POST', `/api/invites/${tokenExisting}/join`, {}, { token: existenteTok })
      expect(joinMismatch.statusCode).toBe(403)
      expect(joinMismatch.json().error).toBe('invite_email_mismatch')
      await inviteTo(ctx, campaignId, gmTok, 'existente@exemplo.com')
      const tokenExistente = extractInviteToken(
        outbox(ctx.app).filter((m) => m.to === 'existente@exemplo.com').pop(),
      )
      const joined = await call(ctx, 'POST', `/api/invites/${tokenExistente}/join`, {}, { token: existenteTok })
      expect(joined.statusCode).toBe(200)
      expect(joined.json()).toMatchObject({ campaignId, role: 'player', alreadyMember: false })
      expect(
        ctx.db
          .prepare('SELECT role FROM memberships WHERE campaign_id = ? AND user_id = ?')
          .get(campaignId, existente.id),
      ).toEqual({ role: 'player' })

      // convite expirado → list status expired, prévia/aceite 404; novo convite mesmo e-mail revoga o expirado
      const expCreated = await inviteTo(ctx, campaignId, gmTok, 'expira@exemplo.com')
      const expId = expCreated.json().invite.id
      const expToken = extractInviteToken(outbox(ctx.app).filter((m) => m.to === 'expira@exemplo.com').pop())
      ctx.db
        .prepare("UPDATE invites SET expires_at = '2020-01-01T00:00:00.000Z' WHERE id = ?")
        .run(expId)
      // FIX-S/SA3-03: cooldown persistido por (campanha, e-mail) — o convite
      // expirado "de dias atrás" também tem last_sent_at antigo.
      ctx.db
        .prepare("UPDATE invites SET last_sent_at = '2020-01-01T00:00:00.000Z' WHERE id = ?")
        .run(expId)
      expect((await call(ctx, 'GET', `/api/invites/${expToken}`)).statusCode).toBe(404)
      expect(
        (
          await call(ctx, 'POST', `/api/invites/${expToken}/accept`, {
            email: 'expira@exemplo.com',
            name: 'Expira',
            password: 'senha-expira-123',
          })
        ).statusCode,
      ).toBe(404)
      const listExp = await call(ctx, 'GET', `/api/campaigns/${campaignId}/invites`, undefined, { token: gmTok })
      expect(listExp.json().invites.find((i) => i.id === expId).status).toBe('expired')
      const renewed = await inviteTo(ctx, campaignId, gmTok, 'expira@exemplo.com')
      expect(renewed.statusCode).toBe(201)
      const renewedInvite = renewed.json().invite
      expect(renewedInvite.status).toBe('pending')
      const oldRow = ctx.db
        .prepare('SELECT revoked_at AS revokedAt FROM invites WHERE id = ?')
        .get(expId)
      expect(oldRow.revokedAt).toBeTruthy()

      // convite legado (email NULL) → legacy_link_only; prévia e reenvio
      const legacyToken = 'token-legado-do-convite-123'
      ctx.db
        .prepare(
          `INSERT INTO invites (id, campaign_id, created_by, role, token_hash, expires_at, created_at)
           VALUES (?, ?, ?, 'player', ?, ?, ?)`,
        )
        .run(
          'legacy-1',
          campaignId,
          gm.id,
          sha256Hex(legacyToken),
          new Date(Date.now() + 86400000).toISOString(),
          new Date().toISOString(),
        )
      const legacyPreview = await call(ctx, 'GET', `/api/invites/${legacyToken}`)
      expect(legacyPreview.statusCode).toBe(200)
      expect(legacyPreview.json()).toMatchObject({
        campaignName: 'Mesa da Terça',
        inviterName: 'Ana Mestre',
        emailMasked: null,
        legacyLinkOnly: true,
        sessionEmailMatches: null,
      })
      const listLegacy = await call(ctx, 'GET', `/api/campaigns/${campaignId}/invites`, undefined, { token: gmTok })
      const legacyRow = listLegacy.json().invites.find((i) => i.id === 'legacy-1')
      expect(legacyRow.status).toBe('legacy_link_only')
      expect(legacyRow.email).toBeNull()
      expect(
        (
          await call(ctx, 'POST', `/api/campaigns/${campaignId}/invites/legacy-1/resend`, undefined, {
            token: gmTok,
          })
        ).statusCode,
      ).toBe(409)

      // token inválido → 404 invite_invalid
      const invalid = await call(ctx, 'POST', '/api/invites/nao-existe/accept', {
        email: 'x@exemplo.com',
        name: 'X',
        password: 'senha-boa-1234',
      })
      expect(invalid.statusCode).toBe(404)
      expect(invalid.json().error).toBe('invite_invalid')
    } finally {
      await ctx.cleanup()
    }
  })

  it('limite de 50 pendentes → 409 invite_limit; duplicado continua 200', async () => {
    const { ctx, gm, gmTok, campaignId } = await setup()
    try {
      const nowIso = new Date().toISOString()
      const insert = ctx.db.prepare(
        `INSERT INTO invites (id, campaign_id, created_by, role, token_hash, expires_at, created_at, email, last_sent_at, resend_available_at, last_email_status)
         VALUES (?, ?, ?, 'player', ?, ?, ?, ?, ?, ?, 'sent')`,
      )
      for (let i = 0; i < 50; i += 1) {
        insert.run(
          randomUUID(),
          campaignId,
          gm.id,
          sha256Hex(`token-${i}-${randomUUID()}`),
          new Date(Date.now() + 7 * 86400000).toISOString(),
          nowIso,
          `pendente-${i}@exemplo.com`,
          nowIso,
          new Date(Date.now() + 60000).toISOString(),
        )
      }
      const blocked = await inviteTo(ctx, campaignId, gmTok, 'novo-51@exemplo.com')
      expect(blocked.statusCode).toBe(409)
      expect(blocked.json().error).toBe('invite_limit')
      expect(
        ctx.db.prepare("SELECT COUNT(*) AS n FROM invites WHERE email = 'novo-51@exemplo.com'").get().n,
      ).toBe(0)
      // já pendente → 200 duplicate (não gasta cota nem envia)
      const dup = await inviteTo(ctx, campaignId, gmTok, 'pendente-0@exemplo.com')
      expect(dup.statusCode).toBe(200)
      expect(dup.json().duplicate).toBe(true)
    } finally {
      await ctx.cleanup()
    }
  })

  it('mail_unavailable sem provedor (503, sem criar convite); falha de envio registra emailSent:false', async () => {
    const noMail = await createTestContext({ env: { AUTH_RATE_LIMIT_PER_IP: '1000' } })
    try {
      const gm = seedUser(noMail.db, { name: 'GM' })
      const gmTok = sessionFor(noMail.db, gm.id).token
      const campaignId = seedCampaign(noMail.db, { name: 'Mesa', gmId: gm.id })
      const res = await call(noMail, 'POST', `/api/campaigns/${campaignId}/invites`, {
        email: 'jogador@exemplo.com',
      }, { token: gmTok })
      expect(res.statusCode).toBe(503)
      expect(res.json().error).toBe('mail_unavailable')
      expect(noMail.db.prepare('SELECT COUNT(*) AS n FROM invites').get().n).toBe(0)
      const resend = await call(
        noMail,
        'POST',
        `/api/campaigns/${campaignId}/invites/qualquer/resend`,
        undefined,
        { token: gmTok },
      )
      expect(resend.statusCode).toBe(503)
    } finally {
      await noMail.cleanup()
    }

    const failingMailer = {
      enabled: true,
      transport: 'memory',
      send: async () => ({ ok: false, status: 500, stub: true }),
      outbox: () => [],
      clearOutbox: () => {},
    }
    const failing = await createTestContext({
      env: { ...MAIL_ENV },
      mailer: failingMailer,
    })
    try {
      const gm = seedUser(failing.db, { name: 'Ana Mestre' })
      const gmTok = sessionFor(failing.db, gm.id).token
      const campaignId = seedCampaign(failing.db, { name: 'Mesa', gmId: gm.id })
      const created = await call(failing, 'POST', `/api/campaigns/${campaignId}/invites`, {
        email: 'jogador@exemplo.com',
      }, { token: gmTok })
      expect(created.statusCode).toBe(201)
      expect(created.json().invite.emailSent).toBe(false)
      expect(created.json().invite.emailSentLast).toBe(false)
      const row = failing.db
        .prepare('SELECT last_email_status AS status FROM invites WHERE id = ?')
        .get(created.json().invite.id)
      expect(row.status).toBe('failed')
    } finally {
      await failing.cleanup()
    }
  })

  it('REV10-06b: idempotência por requestId — repetir o POST devolve o mesmo convite (200, emailSent:false) sem reenviar e-mail', async () => {
    const { ctx, gmTok, campaignId } = await setup()
    try {
      const first = await inviteTo(ctx, campaignId, gmTok, 'idem@exemplo.com', {
        requestId: 'req-convite-1',
      })
      expect(first.statusCode).toBe(201)
      expect(first.json().invite.emailSent).toBe(true)
      expect(outbox(ctx.app).filter((m) => m.to === 'idem@exemplo.com')).toHaveLength(1)
      const inviteId = first.json().invite.id

      // mesmo requestId no corpo → 200 com o convite existente, sem e-mail novo
      const second = await inviteTo(ctx, campaignId, gmTok, 'idem@exemplo.com', {
        requestId: 'req-convite-1',
      })
      expect(second.statusCode).toBe(200)
      expect(second.json()).toMatchObject({ duplicate: false, emailSent: false })
      expect(second.json().invite.id).toBe(inviteId)

      // mesmo requestId pelo header x-request-id → mesma deduplicação
      const viaHeader = await call(
        ctx,
        'POST',
        `/api/campaigns/${campaignId}/invites`,
        { email: 'outro-idem@exemplo.com' },
        { token: gmTok, headers: { 'x-request-id': 'req-convite-1' } },
      )
      expect(viaHeader.statusCode).toBe(200)
      expect(viaHeader.json().invite.id).toBe(inviteId)
      expect(outbox(ctx.app).filter((m) => m.to === 'outro-idem@exemplo.com')).toHaveLength(0)

      // um convite só no banco e um só e-mail para o e-mail pedido
      expect(
        ctx.db.prepare("SELECT COUNT(*) AS n FROM invites WHERE email = 'idem@exemplo.com'").get().n,
      ).toBe(1)
      expect(outbox(ctx.app).filter((m) => m.to === 'idem@exemplo.com')).toHaveLength(1)

      // requestId novo com e-mail já pendente → 200 duplicate (regra de pendente)
      const other = await inviteTo(ctx, campaignId, gmTok, 'idem@exemplo.com', {
        requestId: 'req-convite-2',
      })
      expect(other.statusCode).toBe(200)
      expect(other.json().duplicate).toBe(true)
      expect(other.json().invite.id).toBe(inviteId)

      // mesmo requestId em outra campanha/outro GM não colide (escopo campanha + dono)
      const outroGm = seedUser(ctx.db, { name: 'Outro GM' })
      const outroTok = sessionFor(ctx.db, outroGm.id).token
      const outraCampanha = seedCampaign(ctx.db, { name: 'Mesa do Outro', gmId: outroGm.id })
      const otherScope = await inviteTo(ctx, outraCampanha, outroTok, 'idem@exemplo.com', {
        requestId: 'req-convite-1',
      })
      expect(otherScope.statusCode).toBe(201)
      expect(otherScope.json().invite.id).not.toBe(inviteId)
    } finally {
      await ctx.cleanup()
    }
  })
})
