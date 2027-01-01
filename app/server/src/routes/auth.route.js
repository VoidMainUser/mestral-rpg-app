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
  getSessionUser,
  isOriginAllowed,
  normalizeEmail,
  publicUser,
  requireAuth,
  revokeAllSessions,
  revokeSession,
  setSessionCookie,
  sha256Hex,
  uaDaRequisicao,
} from '../auth.js'
import {
  VERIFY_TTL_MS,
  RESET_TTL_MS,
  consumeAuthToken,
  emailCooldownSeconds,
  inspectAuthToken,
  mintAuthToken,
  revokeAllOpenTokens,
} from '../auth-tokens.js'
import { enforceAuthRate, enforceIpLimit, retryAfterReply } from '../auth-rate.js'
import { parseBody } from '../validation.js'
import { consumeReauthToken, verifyReauth } from '../reauth.js'
import { revokeSubscription } from '../push.js'
import {
  renderExistingAccount,
  renderPasswordReset,
  renderVerifyEmail,
} from '../mail-templates.js'

// FIX-S/SA3-04: nome exibido (vai para assunto de e-mail de convite) não
// aceita caracteres de controle (CR/LF/TAB/NUL/C1).
const CONTROL_CHARS = /[\u0000-\u001f\u007f-\u009f]/
const displayNameSchema = z
  .string()
  .trim()
  .min(2)
  .max(80)
  .regex(/^[^\u0000-\u001f\u007f-\u009f]+$/, { message: 'control_chars' })

// E-mail de entrada: aceita espaços nas pontas (normaliza trim + lower na
// escrita, contrato-auth §1) antes de validar o formato. FIX-S/SA-08: teto de
// 254 chars (RFC 5321) também na entrada.
const emailInput = z.string().trim().max(254).pipe(z.email())

const setupSchema = z.strictObject({
  email: emailInput,
  name: displayNameSchema,
  password: z.string().min(PASSWORD_MIN_LENGTH).max(PASSWORD_MAX_LENGTH),
})

const loginSchema = z.strictObject({
  email: emailInput,
  password: z.string().min(1).max(200),
})

const registerSchema = z.strictObject({
  name: displayNameSchema,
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
  // FIX-S/SA-04: nonce opcional do GIS (`initialize({ nonce })`); quando o
  // token traz `nonce`, o valor precisa bater com o enviado aqui.
  nonce: z.string().min(16).max(256).optional(),
})

// FIX-S/SM-01: definir senha exige reautenticação (ID token Google fresco
// ou token de confirmação por e-mail) — ver `src/reauth.js`.
const setPasswordSchema = z.strictObject({
  newPassword: z.string().min(PASSWORD_MIN_LENGTH).max(PASSWORD_MAX_LENGTH),
  credential: z.string().min(100).max(8192).optional(),
  token: z.string().min(20).max(200).optional(),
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
  // FIX-S/SA3-04: nome vindo do token Google também perde controles.
  let name = typeof rawName === 'string' ? rawName.replace(new RegExp(CONTROL_CHARS, 'g'), ' ').trim() : ''
  if (name.length < 2) name = email.split('@')[0].trim()
  if (name.length < 2) name = 'Usuário'
  return name.slice(0, 80)
}

// FIX-S/SA-02: freio por CONTA no login (independente do IP). Conta o e-mail
// só como sha256 (nunca em claro) e guarda a janela em memória — instância
// única. 10 falhas em 15 min → 429 + Retry-After até a mais antiga expirar;
// sucesso limpa o histórico.
const LOGIN_ACCOUNT_WINDOW_MS = 15 * 60 * 1000
const LOGIN_ACCOUNT_MAX_FAILURES = 10
const LOGIN_ACCOUNT_MAX_KEYS = 10000

// PU4/REV24-03: corpo opcional do logout (revoga a assinatura de push do aparelho).
const logoutSchema = z.strictObject({
  pushId: z
    .string()
    .min(1)
    .max(64)
    .regex(/^[A-Za-z0-9._-]+$/)
    .nullable()
    .optional(),
})

export default async function authRoutes(app, { ctx }) {
  const { db, config, logger = null, mailer, googleVerifier } = ctx
  const googleReplayGuard = ctx.googleReplayGuard ?? null
  // 5/min por ip+e-mail (FIX-S/SA-02); `authLoginRateLimitPerKey` só sobe no
  // harness e2e (default 5 = produção).
  const loginLimiter = createFixedWindowLimiter({
    windowMs: 60000,
    max: config.authLoginRateLimitPerKey ?? 5,
  })
  const registerLimiter = createFixedWindowLimiter({ windowMs: 60000, max: 10 })
  const registerResendLimiter = createFixedWindowLimiter({ windowMs: 60000, max: 3 })
  const forgotLimiter = createFixedWindowLimiter({ windowMs: 60000, max: 10 })
  const verifyLimiter = createFixedWindowLimiter({ windowMs: 60000, max: 10 })
  const resetLimiter = createFixedWindowLimiter({ windowMs: 60000, max: 10 })
  const googleLimiter = createFixedWindowLimiter({ windowMs: 60000, max: 20 })
  // FIX-W1/U7-A1: `GET /api/auth/reset-password/:token/verify` — leitura pública,
  // sem consumo. Limites próprios (não entra no bucket de auth de 30/min, que é
  // só das escritas): 20/min por IP e 20/min por token (chave = sha256, nunca o
  // token em claro).
  const resetVerifyLimiter = createFixedWindowLimiter({ windowMs: 60000, max: 20 })
  const resetVerifyTokenLimiter = createFixedWindowLimiter({ windowMs: 60000, max: 20 })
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
  // FIX-S/SA-02: histórico de falhas de login por conta (sha256 do e-mail).
  const loginFailures = new Map()
  function loginAccountLockMs(emailHash) {
    const current = emailCooldownNow()
    const list = loginFailures.get(emailHash)
    if (!list || list.length === 0) return 0
    const recent = list.filter((at) => current - at < LOGIN_ACCOUNT_WINDOW_MS)
    if (recent.length === 0) {
      loginFailures.delete(emailHash)
      return 0
    }
    loginFailures.set(emailHash, recent)
    if (recent.length < LOGIN_ACCOUNT_MAX_FAILURES) return 0
    return Math.max(1, recent[0] + LOGIN_ACCOUNT_WINDOW_MS - current)
  }
  function recordLoginFailure(emailHash) {
    const current = emailCooldownNow()
    if (loginFailures.size >= LOGIN_ACCOUNT_MAX_KEYS) {
      for (const [key, list] of loginFailures) {
        const recent = list.filter((at) => current - at < LOGIN_ACCOUNT_WINDOW_MS)
        if (recent.length === 0) loginFailures.delete(key)
        else loginFailures.set(key, recent)
      }
    }
    const list = loginFailures.get(emailHash) ?? []
    list.push(current)
    // Mantém só a janela recente (limita memória por chave).
    loginFailures.set(
      emailHash,
      list.filter((at) => current - at < LOGIN_ACCOUNT_WINDOW_MS).slice(-LOGIN_ACCOUNT_MAX_FAILURES - 5),
    )
  }
  function clearLoginFailures(emailHash) {
    loginFailures.delete(emailHash)
  }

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
    if (!isOriginAllowed(request, config)) return reply.code(403).send({ error: 'forbidden' })
    const limited = enforceAuthRate(app, request, reply)
    if (limited) return limited
    const data = parseBody(setupSchema, request.body)
    if (!data) return reply.code(400).send({ error: 'invalid_input' })
    const user = await createFirstUser(db, data)
    if (!user) return reply.code(409).send({ error: 'setup_closed' })
    const session = createSession(db, user.id, {
      ttlDays: config.sessionTtlDays,
      ua: uaDaRequisicao(request),
    })
    setSessionCookie(reply, config, session.token)
    return reply.code(201).send({ user: publicUser(db, user.id) })
  })

  app.post('/api/auth/login', async (request, reply) => {
    if (!isOriginAllowed(request, config)) return reply.code(403).send({ error: 'forbidden' })
    const limited = enforceAuthRate(app, request, reply)
    if (limited) return limited
    const data = parseBody(loginSchema, request.body)
    if (!data) return reply.code(400).send({ error: 'invalid_input' })
    const normalizedEmail = normalizeEmail(data.email)
    const key = `${request.ip}:${normalizedEmail}`
    const verdict = loginLimiter.consume(key)
    if (!verdict.allowed) {
      reply.header('retry-after', String(Math.max(1, Math.ceil(verdict.retryAfterMs / 1000))))
      return reply.code(429).send({ error: 'too_many_requests' })
    }
    // FIX-S/SA-02: freio por conta (independente do IP) — 10 falhas em 15 min
    // bloqueiam o e-mail com 429 + Retry-After; sucesso limpa o histórico.
    const accountKey = sha256Hex(normalizedEmail)
    const accountLockMs = loginAccountLockMs(accountKey)
    if (accountLockMs > 0) {
      reply.header('retry-after', String(Math.max(1, Math.ceil(accountLockMs / 1000))))
      return reply.code(429).send({ error: 'too_many_requests' })
    }
    const result = await authenticate(db, { email: data.email, password: data.password })
    if (result.outcome === 'invalid') {
      recordLoginFailure(accountKey)
      safeAudit(logger, { outcome: 'invalid', user_id: null, request_id: request.id }, 'auth.login')
      return reply.code(401).send({ error: 'invalid_credentials' })
    }
    clearLoginFailures(accountKey)
    if (result.outcome === 'unverified') {
      safeAudit(
        logger,
        { outcome: 'unverified', user_id: result.user.id, request_id: request.id },
        'auth.login',
      )
      return reply.code(403).send({ error: 'email_not_verified' })
    }
    const session = createSession(db, result.user.id, {
      ttlDays: config.sessionTtlDays,
      ua: uaDaRequisicao(request),
    })
    setSessionCookie(reply, config, session.token)
    safeAudit(logger, { outcome: 'ok', user_id: result.user.id, request_id: request.id }, 'auth.login')
    return { user: publicUser(db, result.user.id) }
  })

  // PU4 (Web Push) + REV24-03 (FIX-PU1): o corpo `{ pushId }` e OPCIONAL —
  // quando vem, a assinatura DESTE aparelho do proprio usuario e revogada na
  // mesma requisicao do logout (o cliente nao depende de um DELETE separado
  // depois do 204). Corpo ausente/vazio = 204 exatamente como antes.
  // `pushId` de outro usuario/inexistente -> ignorado (204, sem oraculo);
  // corpo invalido -> ignorado e o logout segue normal (204).
  app.post('/api/auth/logout', async (request, reply) => {
    const token = request.cookies?.[SESSION_COOKIE]
    const rawBody = request.body
    const hasBody =
      rawBody !== undefined &&
      rawBody !== null &&
      !(typeof rawBody === 'string' && rawBody.trim() === '')
    // Contrato (UX §4.1): corpo ausente OU invalido = comportamento atual
    // (204, so a sessao e revogada; nada de 400 no logout).
    let pushId = null
    if (hasBody) {
      const data = parseBody(logoutSchema, rawBody)
      pushId = data?.pushId ?? null
    }
    const user = pushId && token ? getSessionUser(db, token) : null
    if (token) revokeSession(db, token)
    if (pushId && user) revokeSubscription(db, user.id, pushId, new Date().toISOString())
    clearSessionCookie(reply, config)
    return reply.code(204).send()
  })

  app.get('/api/auth/me', { preHandler: requireAuth(db) }, async (request) => ({
    user: publicUser(db, request.user.id),
  }))

  // ------------------------------------------------------------------ cadastro/ativação
  app.post('/api/auth/register', async (request, reply) => {
    if (!isOriginAllowed(request, config)) return reply.code(403).send({ error: 'forbidden' })
    const limited = enforceAuthRate(app, request, reply)
    if (limited) return limited
    const ipLimited = enforceIpLimit(registerLimiter, request, reply, 'register')
    if (ipLimited) return ipLimited
    const data = parseBody(registerSchema, request.body)
    if (!data) return reply.code(400).send({ error: 'invalid_input' })
    return registerFlow({ request, reply, mode: 'register', data })
  })

  app.post('/api/auth/register/resend', async (request, reply) => {
    if (!isOriginAllowed(request, config)) return reply.code(403).send({ error: 'forbidden' })
    const limited = enforceAuthRate(app, request, reply)
    if (limited) return limited
    const ipLimited = enforceIpLimit(registerResendLimiter, request, reply, 'register-resend')
    if (ipLimited) return ipLimited
    const data = parseBody(emailOnlySchema, request.body)
    if (!data) return reply.code(400).send({ error: 'invalid_input' })
    return registerFlow({ request, reply, mode: 'resend', data })
  })

  app.post('/api/auth/verify-email', async (request, reply) => {
    if (!isOriginAllowed(request, config)) return reply.code(403).send({ error: 'forbidden' })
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
        // FIX-S/SA-01: ativar conta PENDENTE zera a senha definida antes da
        // verificação (podia ser de quem só pediu o cadastro no e-mail da
        // vítima). A vítima define a própria senha depois via `set-password`
        // (com reautenticação) ou pelo link de `forgot-password`.
        db.prepare(
          `UPDATE users
              SET email_verified_at = COALESCE(email_verified_at, ?),
                  password_hash = CASE WHEN email_verified_at IS NULL THEN NULL ELSE password_hash END
            WHERE id = ?`,
        ).run(nowIso, userId)
        revokeAllOpenTokens(db, userId, nowIso)
        session = createSession(db, userId, {
          ttlDays: config.sessionTtlDays,
          now,
          ua: uaDaRequisicao(request),
        })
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
    if (!isOriginAllowed(request, config)) return reply.code(403).send({ error: 'forbidden' })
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
    if (!isOriginAllowed(request, config)) return reply.code(403).send({ error: 'forbidden' })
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

  // FIX-W1/U7-A1: confere o token de redefinição SEM consumir (só SELECT por
  // sha256) — o front chama na montagem de /redefinir-senha e esconde o
  // formulário quando `valido:false`. Resposta sempre 200 e uniforme; o
  // `motivo` vem só do próprio token (invalido/expirado/usado), nunca da conta.
  // Pública (sem Origin: não é escrita); nunca loga o token.
  app.get('/api/auth/reset-password/:token/verify', async (request, reply) => {
    const ip = request.ip ?? 'unknown'
    const ipVerdict = resetVerifyLimiter.consume(`${ip}:reset-password-verify`)
    if (!ipVerdict.allowed) {
      return retryAfterReply(reply, Math.max(1, Math.ceil(ipVerdict.retryAfterMs / 1000)))
    }
    const token = request.params?.token
    const tokenHash = sha256Hex(typeof token === 'string' ? token : '')
    const tokenVerdict = resetVerifyTokenLimiter.consume(`${tokenHash}:reset-password-verify-token`)
    if (!tokenVerdict.allowed) {
      return retryAfterReply(reply, Math.max(1, Math.ceil(tokenVerdict.retryAfterMs / 1000)))
    }
    const verdict = inspectAuthToken(db, {
      token,
      purpose: 'password_reset',
      now: new Date(),
    })
    const valido = verdict === 'valido'
    safeAudit(logger, { outcome: verdict, user_id: null, request_id: request.id }, 'auth.reset_verify')
    if (valido) return reply.code(200).send({ valido: true })
    return reply.code(200).send({ valido: false, motivo: verdict })
  })

  // ------------------------------------------------------------------ Google (GIS ID token)
  app.post('/api/auth/google', async (request, reply) => {
    if (!isOriginAllowed(request, config)) return reply.code(403).send({ error: 'forbidden' })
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
    // FIX-S/SA-04: `nonce` (GIS) — quando o token traz, precisa bater com o
    // enviado pela rota; se o cliente mandou nonce e o token não tem, rejeita.
    if (payload.nonce !== undefined) {
      if (
        typeof payload.nonce !== 'string' ||
        typeof data.nonce !== 'string' ||
        payload.nonce !== data.nonce
      ) {
        return reply.code(401).send({ error: 'google_token_invalid' })
      }
    } else if (data.nonce !== undefined) {
      return reply.code(401).send({ error: 'google_token_invalid' })
    }
    // FIX-S/SA-04: anti-replay — a mesma credencial só vale uma vez.
    if (googleReplayGuard && !googleReplayGuard.consume({ payload, credential: data.credential })) {
      safeAudit(
        logger,
        { outcome: 'replay', user_id: null, request_id: request.id },
        'auth.google',
      )
      return reply.code(401).send({ error: 'google_token_invalid' })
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
              // FIX-S/SA-01: ativar conta pendente via Google zera a senha
              // definida antes da verificação.
              db.prepare(
                'UPDATE users SET email_verified_at = ?, password_hash = NULL WHERE id = ?',
              ).run(nowIso, user.id)
              revokeAllOpenTokens(db, user.id, nowIso)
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
            // FIX-S/SA-01: conta pendente vinculada ao Google perde a senha
            // definida antes da verificação (pré-sequestro).
            db.prepare(
              'UPDATE users SET email_verified_at = ?, password_hash = NULL WHERE id = ?',
            ).run(nowIso, byEmail.id)
            revokeAllOpenTokens(db, byEmail.id, nowIso)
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
    const session = createSession(db, userId, {
      ttlDays: config.sessionTtlDays,
      now,
      ua: uaDaRequisicao(request),
    })
    setSessionCookie(reply, config, session.token)
    safeAudit(logger, { outcome, user_id: userId, request_id: request.id }, 'auth.google')
    return reply.code(200).send({
      user: publicUser(db, userId),
      created: outcome === 'created',
      linked: outcome === 'linked',
    })
  })

  // ------------------------------------------------------------------ definir senha (conta só-Google / sem senha)
  app.post('/api/auth/set-password', { preHandler: requireAuth(db) }, async (request, reply) => {
    if (!isOriginAllowed(request, config)) return reply.code(403).send({ error: 'forbidden' })
    const data = parseBody(setPasswordSchema, request.body)
    if (!data) return reply.code(400).send({ error: 'invalid_input' })
    const row = db
      .prepare('SELECT password_hash AS passwordHash FROM users WHERE id = ?')
      .get(request.user.id)
    if (!row) return reply.code(401).send({ error: 'unauthorized' })
    if (row.passwordHash != null) return reply.code(409).send({ error: 'password_set' })
    const now = new Date()
    // FIX-S/SM-01: cookie roubado não basta para definir senha persistente —
    // exige reautenticação (ID token Google fresco ou confirmação por e-mail).
    const reauth = await verifyReauth({
      db,
      config,
      googleVerifier,
      googleReplayGuard,
      userId: request.user.id,
      credential: data.credential,
      token: data.token,
      now,
    })
    if (!reauth.ok) return reply.code(reauth.status).send({ error: reauth.error })
    const passwordHash = await hashPassword(data.newPassword)
    const nowIso = now.toISOString()
    let session = null
    try {
      db.transaction(() => {
        const fresh = db
          .prepare('SELECT password_hash AS passwordHash FROM users WHERE id = ?')
          .get(request.user.id)
        if (!fresh) throw Object.assign(new Error('unauthorized'), { code: 'UNAUTHORIZED' })
        if (fresh.passwordHash != null) {
          throw Object.assign(new Error('password_set'), { code: 'PASSWORD_SET' })
        }
        if (reauth.method === 'email') {
          if (!consumeReauthToken(db, reauth.tokenId, nowIso)) {
            throw Object.assign(new Error('reauth_required'), { code: 'REAUTH_REQUIRED' })
          }
          revokeAllOpenTokens(db, request.user.id, nowIso)
        }
        db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(
          passwordHash,
          request.user.id,
        )
        revokeAllSessions(db, request.user.id, nowIso)
        session = createSession(db, request.user.id, {
          ttlDays: config.sessionTtlDays,
          now,
          ua: uaDaRequisicao(request),
        })
      }).immediate()
    } catch (error) {
      if (error?.code === 'UNAUTHORIZED') return reply.code(401).send({ error: 'unauthorized' })
      if (error?.code === 'PASSWORD_SET') return reply.code(409).send({ error: 'password_set' })
      if (error?.code === 'REAUTH_REQUIRED') {
        return reply.code(401).send({ error: 'reauth_required' })
      }
      throw error
    }
    setSessionCookie(reply, config, session.token)
    safeAudit(
      logger,
      { outcome: 'ok', user_id: request.user.id, request_id: request.id },
      'auth.set_password',
    )
    return reply.code(200).send({ user: publicUser(db, request.user.id) })
  })
}
