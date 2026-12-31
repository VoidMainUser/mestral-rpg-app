// Fase B / Auth v2 · Bucket próprio de auth pública (contrato-auth §1.1):
// todas as escritas públicas de auth (setup, login, register, register/resend,
// verify-email, forgot-password, reset-password, google) consomem 30/min por
// IP (além do teto global de 600/min do write-limit e dos limites por rota).
// 429 sempre com Retry-After (segundos).
import { createFixedWindowLimiter } from './ratelimit.js'

export function createAuthRateLimiter(config = {}) {
  const windowMs = config.authRateLimitWindowMs ?? 60000
  const max = config.authRateLimitPerIp ?? 30
  return createFixedWindowLimiter({ windowMs, max, ipWindowMs: windowMs, ipMax: max })
}

// Retorna a reply 429 já enviada, ou null quando liberado.
export function enforceAuthRate(app, request, reply) {
  const limiter = app?.authRateLimiter
  if (!limiter) return null
  const verdict = limiter.consume(`${request.ip ?? 'unknown'}:auth`)
  if (verdict.allowed) return null
  reply.header('retry-after', String(Math.max(1, Math.ceil(verdict.retryAfterMs / 1000))))
  return reply.code(429).send({ error: 'too_many_requests' })
}

// Limite por rota (IP) — devolve reply 429 ou null.
export function enforceIpLimit(limiter, request, reply, suffix) {
  if (!limiter) return null
  const verdict = limiter.consume(`${request.ip ?? 'unknown'}:${suffix}`)
  if (verdict.allowed) return null
  reply.header('retry-after', String(Math.max(1, Math.ceil(verdict.retryAfterMs / 1000))))
  return reply.code(429).send({ error: 'too_many_requests' })
}

export function retryAfterReply(reply, seconds) {
  reply.header('retry-after', String(Math.max(1, Math.ceil(seconds))))
  return reply.code(429).send({ error: 'too_many_requests' })
}
