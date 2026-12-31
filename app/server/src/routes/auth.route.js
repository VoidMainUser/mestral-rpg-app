// Fase B / Auth v2 (ADR-0016…0018, 0022) — rotas de autenticação e conta.
// Ver app\docs\fase-b\auth-v2\contrato-auth.md §3.1–§3.13.
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { createFixedWindowLimiter } from '../ratelimit.js'
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH, hashPassword } from '../passwords.js'
import {
  SESSION_COOKIE,
  authenticate,
  clearSessionCookie,
  createFirstUser,
  createSession,
  equalizeAuthTiming,
  isOriginAllowed,
  normalizeEmail,
  publicUser,
  requireAuth,
  revokeAllSessions,
  revokeSession,
  setSessionCookie,
  sha256Hex,
} from '../auth.js'
import {
  VERIFY_TTL_MS,
  RESET_TTL_MS,
  consumeAuthToken,
  emailCooldownSeconds,
  mintAuthToken,
  revokeAllOpenTokens,
} from '../auth-tokens.js'
import { enforceAuthRate, enforceIpLimit, retryAfterReply } from '../auth-rate.js'
import { parseBody } from '../validation.js'
import {
  renderExistingAccount,
  renderPasswordReset,
  renderVerifyEmail,
} from '../mail-templates.js'

// E-mail de entrada: aceita espaços nas pontas (normaliza trim + lower na
// escrita, contrato-auth §1) antes de validar o formato.
const emailInput = z.string().trim().pipe(z.email())

const setupSchema = z.strictObject({
  email: z.email(),
  name: z.string().trim().min(2).max(80),
  password: z.string().min(PASSWORD_MIN_LENGTH).max(PASSWORD_MAX_LENGTH),
})

const loginSchema = z.strictObject({
  email: emailInput,
  password: z.string().min(1).max(200),
})

const registerSchema = z.strictObject({
  name: z.string().trim().min(2).max(80),
  email: emailInput,
  password: z.string().min(PASSWORD_MIN_LENGTH).max(PASSWORD_MAX_LENGTH),
})

const emailOnlySchema = z.strictObject({
  email: emailInput,
})

const verifyEmailSchema = z.strictObject({
  token: z.string().min(20).max(200),
})

const resetPasswordSchema = z.strictObject({
  token: z.string().min(20).max(200),
  newPassword: z.string().min(PASSWORD_MIN_LENGTH).max(PASSWORD_MAX_LENGTH),
})

const googleSchema = z.strictObject({
  credential: z.string().min(100).max(8192),
})

const setPasswordSchema = z.strictObject({
  newPassword: z.string().min(PASSWORD_MIN_LENGTH).max(PASSWORD_MAX_LENGTH),
})

function safeAudit(logger, fields, event) {
  try {
    logger?.info?.({ ...fields, event }, event)
  } catch {
    // auditoria nunca derruba a requisição
  }
}

function findUserByEmail(db, email) {
  return db
    .prepare(
      `SELECT id, email, name, email_verified_at AS emailVerifiedAt
       FROM users WHERE email = ? COLLATE NOCASE`,
    )
    .get(normalizeEmail(email))
}

function deriveDisplayName(rawName, email) {
  let name = typeof rawName === 'string' ? rawName.trim() : ''
  if (name.length < 2) name = email.split('@')[0].trim()
  if (name.length < 2) name = 'Usuário'
  return name.slice(0, 80)
}

export default async function authRoutes(app, { ctx }) {
  const { db, config, logger = null, mailer, googleVerifier } = ctx
  const loginLimiter = createFixedWindowLimiter({ windowMs: 60000, max: 5 })
  const registerLimiter = createFixedWindowLimiter({ windowMs: 60000, max: 10 })
  const registerResendLimiter = createFixedWindowLimiter({ windowMs: 60000, max: 3 })
  const forgotLimiter = createFixedWindowLimiter({ windowMs: 60000, max: 10 })
  const verifyLimiter = createFixedWindowLimiter({ windowMs: 60000, max: 10 })
  const resetLimiter = createFixedWindowLimiter({ windowMs: 60000, max: 10 })
  const googleLimiter = createFixedWindowLimiter({ windowMs: 60000, max: 20 })
  // REV10-01: cooldown de 60 s por e-mail UNIFORME (exista ou não conta).
  // Bucket em memória com chave `sha256(emailNormalizado)` — contrato-auth
  // §1.2: nunca guarda o e-mail em claro; morre no restart (aceito, o teto
  // por IP cobre a rajada). `auth_tokens.created_at` segue como reforço.
  const emailCooldownNow = typeof ctx?.clock === 'function' ? ctx.clock : () => Date.now()
  const emailCooldownLimiter = createFixedWindowLimiter({
    windowMs: 60000,
    max: 1,
    ipWindowMs: 60000,
    ipMax: 1,
    now: emailCooldownNow,
  })

  // Devolve a reply 429 (com `Retry-After`) já enviada, ou null quando o
  // e-mail pode prosseguir. Consome o bucket nos dois lados (conta sim/não).
  function enforceEmailCooldown(email, reply) {
    const verdict = emailCooldownLimiter.consume(sha256Hex(normalizeEmail(email)))
    if (verdict.allowed) return null
    return retryAfterReply(reply, Math.max(1, Math.ceil(verdict.retryAfterMs / 1000)))
  }

  function scheduleMail(message) {
    setImmediate(() => {
      Promise.resolve(mailer?.send(message)).catch(() => {})
    })
  }

  async function registerFlow({ request, reply, mode, data }) {
    if (!mailer?.enabled) return reply.code(503).send({ error: 'mail_unavailable' })
    const now = new Date()
    const email = normalizeEmail(data.email)
    // REV10-01: cooldown uniforme por e-mail — bucket em memória consultado
    // antes da transação, exista ou não a conta. O cooldown derivado de
    // `auth_tokens.created_at` fica como reforço.
    const cooled = enforceEmailCooldown(email, reply)
    if (cooled) return cooled
    const existingRow = findUserByEmail(db, email)
    if (existingRow) {
      const wait = emailCooldownSeconds(db, existingRow.id, { now })
      if (wait > 0) return retryAfterReply(reply, wait)
    }
    // Trabalho computacional comparável exista ou não a conta (Argon2id).
    let passwordHash = null
    if (mode === 'register') passwordHash = await hashPassword(data.password)
    else await equalizeAuthTiming('register-resend')

    let outcome = 'noop'
    let userId = existingRow?.id ?? null
    let mail = null
    const run = db.transaction(() => {
      const row = findUserByEmail(db, email)
      const nowIso = now.toISOString()
      if (!row) {
        if (mode !== 'register') {
          outcome = 'noop'
          return
        }
        const id = randomUUID()
        db.prepare(
          `INSERT INTO users (id, email, name, password_hash, email_verified_at, created_at)
           VALUES (?, ?, ?, ?, NULL, ?)`,
        ).run(id, email, data.name, passwordHash, nowIso)
        const minted = mintAuthToken(db, {
          userId: id,
          purpose: 'email_verify',
          ttlMs: VERIFY_TTL_MS,
          now,
        })
        outcome = 'created_pending'
        userId = id
        mail = {
          to: email,
          template: 'verify_email',
          ...renderVerifyEmail({ base: config.mailLinkBase, token: minted.token }),
        }
        return
      }
      if (row.emailVerifiedAt == null) {
        const minted = mintAuthToken(db, {
          userId: row.id,
          purpose: 'email_verify',
          ttlMs: VERIFY_TTL_MS,
          now,
        })
        outcome = 'resent_pending'
        userId = row.id
        mail = {
          to: row.email,
          template: 'verify_email',
          ...renderVerifyEmail({ base: config.mailLinkBase, token: minted.token }),
        }
        return
      }
      outcome = 'existing'
      userId = row.id
      mail = {
        to: row.email,
        template: 'existing_account',
        ...renderExistingAccount({ base: config.mailLinkBase }),
      }
    })
    run.immediate()
    safeAudit(
      logger,
      {
        outcome,
        user_id: userId,
        template: mail?.template ?? null,
        request_id: request.id,
      },
      mode === 'register' ? 'auth.register' : 'auth.register_resend',
    )
    if (mail) scheduleMail(mail)
    return reply.code(202).send({ status: 'link_sent' })
  }

  app.get('/api/auth/status', async () => {
    const { total } = db.prepare('SELECT COUNT(*) AS total FROM users').get()
    return {
      setupRequired: total === 0,
      providers: {
        google: config.googleEnabled === true,
        email: config.emailEnabled === true,
      },
    }
  })

  app.post('/api/auth/setup', async (request, reply) => {
    if (!isOriginAllowed(request)) return reply.code(403).send({ error: 'forbidden' })
    const limited = enforceAuthRate(app, request, reply)
    if (limited) return limited
    const data = parseBody(setupSchema, request.body)
    if (!data) return reply.code(400).send({ error: 'invalid_input' })
    const user = await createFirstUser(db, data)
    if (!user) return reply.code(409).send({ error: 'setup_closed' })
    const session = createSession(db, user.id, { ttlDays: config.sessionTtlDays })
    setSessionCookie(reply, config, session.token)
    return reply.code(201).send({ user: publicUser(db, user.id) })
  })

  app.post('/api/auth/login', async (request, reply) => {
    if (!isOriginAllowed(request)) return reply.code(403).send({ error: 'forbidden' })
    const limited = enforceAuthRate(app, request, reply)
    if (limited) return limited
    const data = parseBody(loginSchema, request.body)
    if (!data) return reply.code(400).send({ error: 'invalid_input' })
    const key = `${request.ip}:${normalizeEmail(data.email)}`
    const verdict = loginLimiter.consume(key)
    if (!verdict.allowed) {
      reply.header('retry-after', String(Math.max(1, Math.ceil(verdict.retryAfterMs / 1000))))
      return reply.code(429).send({ error: 'too_many_requests' })
    }
    const result = await authenticate(db, { email: data.email, password: data.password })
    if (result.outcome === 'invalid') {
      safeAudit(logger, { outcome: 'invalid', user_id: null, request_id: request.id }, 'auth.login')
      return reply.code(401).send({ error: 'invalid_credentials' })
    }
    if (result.outcome === 'unverified') {
      safeAudit(
        logger,
        { outcome: 'unverified', user_id: result.user.id, request_id: request.id },
        'auth.login',
      )
      return reply.code(403).send({ error: 'email_not_verified' })
    }
    const session = createSession(db, result.user.id, { ttlDays: config.sessionTtlDays })
    setSessionCookie(reply, config, session.token)
    safeAudit(logger, { outcome: 'ok', user_id: result.user.id, request_id: request.id }, 'auth.login')
    return { user: publicUser(db, result.user.id) }
  })

  app.post('/api/auth/logout', async (request, reply) => {
    const token = request.cookies?.[SESSION_COOKIE]
    if (token) revokeSession(db, token)
    clearSessionCookie(reply, config)
    return reply.code(204).send()
  })

  app.get('/api/auth/me', { preHandler: requireAuth(db) }, async (request) => ({
    user: publicUser(db, request.user.id),
  }))

  // ------------------------------------------------------------------ cadastro/ativação
  app.post('/api/auth/register', async (request, reply) => {
    if (!isOriginAllowed(request)) return reply.code(403).send({ error: 'forbidden' })
    const limited = enforceAuthRate(app, request, reply)
    if (limited) return limited
    const ipLimited = enforceIpLimit(registerLimiter, request, reply, 'register')
    if (ipLimited) return ipLimited
    const data = parseBody(registerSchema, request.body)
    if (!data) return reply.code(400).send({ error: 'invalid_input' })
    return registerFlow({ request, reply, mode: 'register', data })
  })

  app.post('/api/auth/register/resend', async (request, reply) => {
    if (!isOriginAllowed(request)) return reply.code(403).send({ error: 'forbidden' })
    const limited = enforceAuthRate(app, request, reply)
    if (limited) return limited
    const ipLimited = enforceIpLimit(registerResendLimiter, request, reply, 'register-resend')
    if (ipLimited) return ipLimited
    const data = parseBody(emailOnlySchema, request.body)
    if (!data) return reply.code(400).send({ error: 'invalid_input' })
    return registerFlow({ request, reply, mode: 'resend', data })
  })

  app.post('/api/auth/verify-email', async (request, reply) => {
    if (!isOriginAllowed(request)) return reply.code(403).send({ error: 'forbidden' })
    const limited = enforceAuthRate(app, request, reply)
    if (limited) return limited
    const ipLimited = enforceIpLimit(verifyLimiter, request, reply, 'verify-email')
    if (ipLimited) return ipLimited
    const data = parseBody(verifyEmailSchema, request.body)
    if (!data) return reply.code(400).send({ error: 'invalid_input' })
    const now = new Date()
    const nowIso = now.toISOString()
    let userId = null
    let session = null
    try {
      db.transaction(() => {
        const consumed = consumeAuthToken(db, {
          token: data.token,
          purpose: 'email_verify',
          now,
        })
        if (!consumed) throw Object.assign(new Error('link_invalid'), { code: 'LINK_INVALID' })
        userId = consumed.userId
        db.prepare(
          'UPDATE users SET email_verified_at = COALESCE(email_verified_at, ?) WHERE id = ?',
        ).run(nowIso, userId)
        revokeAllOpenTokens(db, userId, nowIso)
        session = createSession(db, userId, { ttlDays: config.sessionTtlDays, now })
      }).immediate()
    } catch (error) {
      if (error?.code === 'LINK_INVALID') return reply.code(410).send({ error: 'link_invalid' })
      throw error
    }
    setSessionCookie(reply, config, session.token)
    safeAudit(
      logger,
      { outcome: 'ok', user_id: userId, request_id: request.id },
      'auth.verify_email',
    )
    return reply.code(200).send({ user: publicUser(db, userId) })
  })

  // ------------------------------------------------------------------ recuperação de senha
  app.post('/api/auth/forgot-password', async (request, reply) => {
    if (!isOriginAllowed(request)) return reply.code(403).send({ error: 'forbidden' })
    const limited = enforceAuthRate(app, request, reply)
    if (limited) return limited
    const ipLimited = enforceIpLimit(forgotLimiter, request, reply, 'forgot-password')
    if (ipLimited) return ipLimited
    const data = parseBody(emailOnlySchema, request.body)
    if (!data) return reply.code(400).send({ error: 'invalid_input' })
    if (!mailer?.enabled) return reply.code(503).send({ error: 'mail_unavailable' })
    const now = new Date()
    const email = normalizeEmail(data.email)
    // REV10-01: cooldown 60 s uniforme por e-mail (existente ou não) —
    // bucket em memória por sha256(e-mail), consumido antes da transação.
    const cooled = enforceEmailCooldown(email, reply)
    if (cooled) return cooled
    const existingRow = findUserByEmail(db, email)
    if (existingRow) {
      const wait = emailCooldownSeconds(db, existingRow.id, { now })
      if (wait > 0) return retryAfterReply(reply, wait)
    }
    let outcome = 'noop'
    let userId = existingRow?.id ?? null
    let mail = null
    db.transaction(() => {
      const row = findUserByEmail(db, email)
      if (!row) {
        outcome = 'noop'
        return
      }
      if (row.emailVerifiedAt == null) {
        const minted = mintAuthToken(db, {
          userId: row.id,
          purpose: 'email_verify',
          ttlMs: VERIFY_TTL_MS,
          now,
        })
        mail = {
          to: row.email,
          template: 'verify_email',
          ...renderVerifyEmail({ base: config.mailLinkBase, token: minted.token }),
        }
      } else {
        const minted = mintAuthToken(db, {
          userId: row.id,
          purpose: 'password_reset',
          ttlMs: RESET_TTL_MS,
          now,
        })
        mail = {
          to: row.email,
          template: 'password_reset',
          ...renderPasswordReset({ base: config.mailLinkBase, token: minted.token }),
        }
      }
      outcome = 'sent'
      userId = row.id
    }).immediate()
    // REV10-01: o custo computacional (Argon2id dummy) é pago em TODOS os
    // caminhos — conta existente ou não — antes do 202. Antes só o caminho
    // sem conta pagava, o que tornava a existência mensurável pelo tempo.
    await equalizeAuthTiming('forgot-password')
    safeAudit(
      logger,
      { outcome, user_id: userId, template: mail?.template ?? null, request_id: request.id },
      'auth.forgot',
    )
    if (mail) scheduleMail(mail)
    return reply.code(202).send({ status: 'link_sent' })
  })

  app.post('/api/auth/reset-password', async (request, reply) => {
    if (!isOriginAllowed(request)) return reply.code(403).send({ error: 'forbidden' })
    const limited = enforceAuthRate(app, request, reply)
    if (limited) return limited
    const ipLimited = enforceIpLimit(resetLimiter, request, reply, 'reset-password')
    if (ipLimited) return ipLimited
    const data = parseBody(resetPasswordSchema, request.body)
    if (!data) return reply.code(400).send({ error: 'invalid_input' })
    const now = new Date()
    const nowIso = now.toISOString()
    const passwordHash = await hashPassword(data.newPassword)
    let userId = null
    try {
      db.transaction(() => {
        const consumed = consumeAuthToken(db, {
          token: data.token,
          purpose: 'password_reset',
          now,
        })
        if (!consumed) throw Object.assign(new Error('link_invalid'), { code: 'LINK_INVALID' })
        userId = consumed.userId
        revokeAllOpenTokens(db, userId, nowIso)
        db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(passwordHash, userId)
        revokeAllSessions(db, userId, nowIso)
      }).immediate()
    } catch (error) {
      if (error?.code === 'LINK_INVALID') return reply.code(410).send({ error: 'link_invalid' })
      throw error
    }
    safeAudit(logger, { outcome: 'ok', user_id: userId, request_id: request.id }, 'auth.reset')
    return reply.code(200).send({ status: 'password_changed' })
  })

  // ------------------------------------------------------------------ Google (GIS ID token)
  app.post('/api/auth/google', async (request, reply) => {
    if (!isOriginAllowed(request)) return reply.code(403).send({ error: 'forbidden' })
    const limited = enforceAuthRate(app, request, reply)
    if (limited) return limited
    const ipLimited = enforceIpLimit(googleLimiter, request, reply, 'google')
    if (ipLimited) return ipLimited
    const data = parseBody(googleSchema, request.body)
    if (!data) return reply.code(400).send({ error: 'invalid_input' })
    if (!config.googleEnabled || !googleVerifier) {
      return reply.code(503).send({ error: 'google_unavailable' })
    }
    const verified = await googleVerifier.verify(data.credential)
    if (!verified.ok) {
      if (verified.error === 'google_unavailable') {
        return reply.code(503).send({ error: 'google_unavailable' })
      }
      return reply.code(401).send({ error: 'google_token_invalid' })
    }
    const payload = verified.payload
    if (payload.email_verified !== true) {
      return reply.code(403).send({ error: 'google_email_unverified' })
    }
    const email = normalizeEmail(payload.email)
    const sub = String(payload.sub)
    const displayName = deriveDisplayName(payload.name, email)
    const now = new Date()
    const nowIso = now.toISOString()
    let outcome = null
    let userId = null
    try {
      db.transaction(() => {
        const identity = db
          .prepare(
            `SELECT user_id AS userId FROM user_identities
             WHERE provider = 'google' AND provider_sub = ?`,
          )
          .get(sub)
        if (identity) {
          const user = db
            .prepare('SELECT id, email_verified_at AS emailVerifiedAt FROM users WHERE id = ?')
            .get(identity.userId)
          if (user) {
            if (user.emailVerifiedAt == null) {
              db.prepare('UPDATE users SET email_verified_at = ? WHERE id = ?').run(nowIso, user.id)
            }
            outcome = 'existing'
            userId = user.id
            return
          }
        }
        const byEmail = db
          .prepare(
            'SELECT id, email_verified_at AS emailVerifiedAt FROM users WHERE email = ? COLLATE NOCASE',
          )
          .get(email)
        if (byEmail) {
          // REV10-03: `UNIQUE (user_id, provider)` — um e-mail já vinculado a
          // outra conta Google (alias/renomeação) não pode virar 500; vira
          // `401 google_token_invalid` (já tratado pela UI) + auditoria.
          try {
            db.prepare(
              `INSERT INTO user_identities (id, user_id, provider, provider_sub, email, created_at)
               VALUES (?, ?, 'google', ?, ?, ?)`,
            ).run(randomUUID(), byEmail.id, sub, email, nowIso)
          } catch (error) {
            if (typeof error?.code === 'string' && error.code.startsWith('SQLITE_CONSTRAINT')) {
              throw Object.assign(new Error('google_link_conflict'), { code: 'GOOGLE_LINK_CONFLICT' })
            }
            throw error
          }
          if (byEmail.emailVerifiedAt == null) {
            db.prepare('UPDATE users SET email_verified_at = ? WHERE id = ?').run(nowIso, byEmail.id)
          }
          outcome = 'linked'
          userId = byEmail.id
          return
        }
        const id = randomUUID()
        db.prepare(
          `INSERT INTO users (id, email, name, password_hash, email_verified_at, created_at)
           VALUES (?, ?, ?, NULL, ?, ?)`,
        ).run(id, email, displayName, nowIso, nowIso)
        db.prepare(
          `INSERT INTO user_identities (id, user_id, provider, provider_sub, email, created_at)
           VALUES (?, ?, 'google', ?, ?, ?)`,
        ).run(randomUUID(), id, sub, email, nowIso)
        outcome = 'created'
        userId = id
      }).immediate()
    } catch (error) {
      if (error?.code === 'GOOGLE_LINK_CONFLICT') {
        safeAudit(
          logger,
          { outcome: 'link_conflict', user_id: null, request_id: request.id },
          'auth.google',
        )
        return reply.code(401).send({ error: 'google_token_invalid' })
      }
      throw error
    }
    const session = createSession(db, userId, { ttlDays: config.sessionTtlDays, now })
    setSessionCookie(reply, config, session.token)
    safeAudit(logger, { outcome, user_id: userId, request_id: request.id }, 'auth.google')
    return reply.code(200).send({
      user: publicUser(db, userId),
      created: outcome === 'created',
      linked: outcome === 'linked',
    })
  })

  // ------------------------------------------------------------------ definir senha (conta só-Google)
  app.post('/api/auth/set-password', { preHandler: requireAuth(db) }, async (request, reply) => {
    if (!isOriginAllowed(request)) return reply.code(403).send({ error: 'forbidden' })
    const data = parseBody(setPasswordSchema, request.body)
    if (!data) return reply.code(400).send({ error: 'invalid_input' })
    const row = db
      .prepare('SELECT password_hash AS passwordHash FROM users WHERE id = ?')
      .get(request.user.id)
    if (!row) return reply.code(401).send({ error: 'unauthorized' })
    if (row.passwordHash != null) return reply.code(409).send({ error: 'password_set' })
    const passwordHash = await hashPassword(data.newPassword)
    const now = new Date()
    const nowIso = now.toISOString()
    let session = null
    db.transaction(() => {
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(
        passwordHash,
        request.user.id,
      )
      revokeAllSessions(db, request.user.id, nowIso)
      session = createSession(db, request.user.id, { ttlDays: config.sessionTtlDays, now })
    }).immediate()
    setSessionCookie(reply, config, session.token)
    safeAudit(
      logger,
      { outcome: 'ok', user_id: request.user.id, request_id: request.id },
      'auth.set_password',
    )
    return reply.code(200).send({ user: publicUser(db, request.user.id) })
  })
}
