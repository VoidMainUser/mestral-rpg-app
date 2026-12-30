import { z } from 'zod'
import { createFixedWindowLimiter } from '../ratelimit.js'
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '../passwords.js'
import {
  SESSION_COOKIE,
  authenticate,
  clearSessionCookie,
  createFirstUser,
  createSession,
  isOriginAllowed,
  requireAuth,
  revokeSession,
  setSessionCookie,
} from '../auth.js'

const setupSchema = z.strictObject({
  email: z.email(),
  name: z.string().trim().min(2).max(80),
  password: z.string().min(PASSWORD_MIN_LENGTH).max(PASSWORD_MAX_LENGTH),
})

const loginSchema = z.strictObject({
  email: z.email(),
  password: z.string().min(1).max(200),
})

function parseBody(schema, body) {
  const result = schema.safeParse(body ?? {})
  return result.success ? result.data : null
}

function publicUser(user) {
  return { id: user.id, email: user.email, name: user.name }
}

export default async function authRoutes(app, { ctx }) {
  const { db, config } = ctx
  const loginLimiter = createFixedWindowLimiter({ windowMs: 60000, max: 5 })

  app.get('/api/auth/status', async () => {
    const { total } = db.prepare('SELECT COUNT(*) AS total FROM users').get()
    return { setupRequired: total === 0 }
  })

  app.post('/api/auth/setup', async (request, reply) => {
    if (!isOriginAllowed(request)) return reply.code(403).send({ error: 'forbidden' })
    const data = parseBody(setupSchema, request.body)
    if (!data) return reply.code(400).send({ error: 'invalid_input' })
    const user = await createFirstUser(db, data)
    if (!user) return reply.code(409).send({ error: 'setup_closed' })
    const session = createSession(db, user.id, { ttlDays: config.sessionTtlDays })
    setSessionCookie(reply, config, session.token)
    return reply.code(201).send({ user: publicUser(user) })
  })

  app.post('/api/auth/login', async (request, reply) => {
    if (!isOriginAllowed(request)) return reply.code(403).send({ error: 'forbidden' })
    const data = parseBody(loginSchema, request.body)
    if (!data) return reply.code(400).send({ error: 'invalid_input' })
    const key = `${request.ip}:${data.email.toLowerCase()}`
    const verdict = loginLimiter.consume(key)
    if (!verdict.allowed) {
      reply.header('retry-after', String(Math.max(1, Math.ceil(verdict.retryAfterMs / 1000))))
      return reply.code(429).send({ error: 'too_many_requests' })
    }
    const user = await authenticate(db, { email: data.email, password: data.password })
    if (!user) return reply.code(401).send({ error: 'invalid_credentials' })
    const session = createSession(db, user.id, { ttlDays: config.sessionTtlDays })
    setSessionCookie(reply, config, session.token)
    return { user: publicUser(user) }
  })

  app.post('/api/auth/logout', async (request, reply) => {
    const token = request.cookies?.[SESSION_COOKIE]
    if (token) revokeSession(db, token)
    clearSessionCookie(reply, config)
    return reply.code(204).send()
  })

  app.get('/api/auth/me', { preHandler: requireAuth(db) }, async (request) => ({
    user: publicUser(request.user),
  }))
}
