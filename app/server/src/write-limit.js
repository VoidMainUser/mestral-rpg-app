// MEL-24/SEC B-04 · Rate limit HTTP de ESCRITA (POST/PUT/PATCH/DELETE).
//
// Antes só o login tinha limite (auth.route.js); sussurro/mensagem/rolagem/
// handout e importação aceitavam rajadas de um membro autenticado (o WS tinha
// token bucket, o HTTP não). Política:
// - Aplica só a métodos de escrita em `/api/*`; GET/HEAD/OPTIONS e estáticos
//   ficam de fora (leitura nunca é limitada).
// - `/api/auth/login|setup|logout` ficam de fora: login tem limitador próprio
//   por IP+e-mail (mais restrito) e setup/logout não são mesa.
// - Camada por IP (`checkIp`): roda no `onRequest` de `app.js` ANTES da auth,
//   atrás do `trustProxy` do MEL-6/BE-01 (`request.ip` é o IP real do cliente
//   no Fly); segura rajada anônima/inválida sem tocar o banco.
// - Camada por sessão/usuário (`checkWrite`, chamada em `requireAuth`): balde
//   generoso por usuário para o total de escritas da mesa + balde menor por
//   família sensível (sussurro, mensagem, rolagem, handout) — generoso para
//   uso normal (rolar dados, falar no chat), apertado para flood.
// - Importação tem janela própria e mais longa (`checkImport`), consumida na
//   rota DEPOIS do dedupe idempotente (BE-11): retry do mesmo arquivo devolve
//   a campanha existente sem gastar cota.
//
// 429 sempre com `Retry-After` em segundos (>=1) e corpo
// `{ error: 'too_many_requests' }` (mesmo contrato do login).
import { createFixedWindowLimiter } from './ratelimit.js'

const WRITE_METHOD_SET = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])
const AUTH_EXEMPT = new Set(['/api/auth/login', '/api/auth/setup', '/api/auth/logout'])
// S-05/BF: sondas públicas de leitura (`/api/health`, `/api/metrics`) entram
// no limitador por IP.
const PROBE_PATHS = new Set(['/api/health', '/api/metrics'])
const UNBOUNDED_IP = Number.MAX_SAFE_INTEGER

export function pathnameOf(url) {
  return String(url ?? '').split('?')[0].split('#')[0] || '/'
}

export function isApiWrite(method, pathname) {
  if (!WRITE_METHOD_SET.has(String(method ?? '').toUpperCase())) return false
  if (!pathname.startsWith('/api/')) return false
  if (AUTH_EXEMPT.has(pathname)) return false
  return true
}

export function isProbeRead(method, pathname) {
  const upper = String(method ?? '').toUpperCase()
  return (upper === 'GET' || upper === 'HEAD') && PROBE_PATHS.has(pathname)
}

// Famílias com cota própria (além do balde geral do usuário). Nome estável
// usado como parte da chave do limitador; rotas fora da lista só pagam o
// balde geral.
export function sensitiveFamily(pathname) {
  if (pathname === '/api/campaigns/import') return 'import'
  if (/^\/api\/campaigns\/[^/]+\/whispers$/.test(pathname)) return 'whisper'
  if (/^\/api\/campaigns\/[^/]+\/messages$/.test(pathname)) return 'message'
  if (/^\/api\/campaigns\/[^/]+\/rolls$/.test(pathname)) return 'roll'
  if (/^\/api\/campaigns\/[^/]+\/handouts$/.test(pathname)) return 'handout'
  // S-01/BF: troca de senha autenticada (senha atual) na família sensível
  if (pathname === '/api/auth/change-password') return 'password'
  // Auth v2 (contrato-auth §1.1): set-password (senha em conta só-Google) e
  // exclusão da conta na família sensível; convites (criação/reenvio) também.
  if (pathname === '/api/auth/set-password') return 'password'
  if (pathname === '/api/auth/account/delete') return 'account_delete'
  if (/^\/api\/campaigns\/[^/]+\/invites(\/[^/]+\/resend)?$/.test(pathname)) return 'invite'
  // Fase B (contrato-api.md §3.3): teste de morte na familia sensivel (120/min)
  if (/^\/api\/campaigns\/[^/]+\/characters\/[^/]+\/death-save$/.test(pathname)) return 'death_save'
  // PU4 (Web Push): assinaturas/preferencias na familia sensivel (120/min por
  // usuario, alem do balde geral de escritas).
  if (pathname === '/api/push' || pathname.startsWith('/api/push/')) return 'push'
  return null
}

function verdictFrom(result) {
  if (result.allowed) return { allowed: true, retryAfterSec: 0 }
  return {
    allowed: false,
    retryAfterSec: Math.max(1, Math.ceil(result.retryAfterMs / 1000)),
  }
}

const ALLOWED = Object.freeze({ allowed: true, retryAfterSec: 0 })

export function createWriteLimiter(config = {}) {
  const windowMs = config.writeRateLimitWindowMs ?? 60000
  const perUser = config.writeRateLimitPerUser ?? 300
  const perIp = config.writeRateLimitPerIp ?? 600
  const sensitivePerUser = config.sensitiveWriteRateLimitPerUser ?? 120
  const importWindowMs = config.importRateLimitWindowMs ?? 600000
  const importPerUser = config.importRateLimitPerUser ?? 20
  const importPerIp = config.importRateLimitPerIp ?? 40
  const probeWindowMs = config.probeRateLimitWindowMs ?? 60000
  const probePerIp = config.probeRateLimitPerIp ?? 120

  // Balde por IP puro: chave `${ip}:ip` garante que `ipFromKey` (último `:`)
  // recupere o IPv6 inteiro sem quebrar em endereços com `:`.
  const ipLimiter = createFixedWindowLimiter({
    windowMs,
    max: perIp,
    ipWindowMs: windowMs,
    ipMax: perIp,
  })
  // Baldes por usuário: a dimensão IP é ilimitada aqui porque o limite por IP
  // já é aplicado em `checkIp` (não contar duas vezes na mesma requisição).
  const userLimiter = createFixedWindowLimiter({
    windowMs,
    max: perUser,
    ipWindowMs: windowMs,
    ipMax: UNBOUNDED_IP,
  })
  const sensitiveLimiter = createFixedWindowLimiter({
    windowMs,
    max: sensitivePerUser,
    ipWindowMs: windowMs,
    ipMax: UNBOUNDED_IP,
  })
  const importLimiter = createFixedWindowLimiter({
    windowMs: importWindowMs,
    max: importPerUser,
    ipWindowMs: importWindowMs,
    ipMax: importPerIp,
  })
  // S-05/BF: cota de leitura para as sondas públicas (health/metrics).
  const probeLimiter = createFixedWindowLimiter({
    windowMs: probeWindowMs,
    max: probePerIp,
    ipWindowMs: probeWindowMs,
    ipMax: probePerIp,
  })

  return {
    limits() {
      return {
        windowMs,
        perUser,
        perIp,
        sensitivePerUser,
        importWindowMs,
        importPerUser,
        importPerIp,
        probeWindowMs,
        probePerIp,
      }
    },

    // Camada por IP (onRequest, antes da auth). Cobre escritas e as sondas
    // públicas de leitura (`/api/health`, `/api/metrics`).
    checkIp({ method, pathname, ip }) {
      const address = typeof ip === 'string' && ip !== '' ? ip : 'unknown'
      if (isProbeRead(method, pathname)) {
        return verdictFrom(probeLimiter.consume(`${address}:probe`))
      }
      if (!isApiWrite(method, pathname)) return ALLOWED
      return verdictFrom(ipLimiter.consume(`${address}:ip`))
    },

    // Camada por sessão/usuário (requireAuth, depois de resolver o usuário).
    checkWrite({ method, pathname, ip, userId }) {
      if (!isApiWrite(method, pathname)) return ALLOWED
      if (typeof userId !== 'string' || userId === '') return ALLOWED
      const address = typeof ip === 'string' && ip !== '' ? ip : 'unknown'
      const key = `${address}:${userId}`
      const general = userLimiter.consume(key)
      if (!general.allowed) return verdictFrom(general)
      const family = sensitiveFamily(pathname)
      if (family && family !== 'import') {
        const sensitive = sensitiveLimiter.consume(`${key}:${family}`)
        if (!sensitive.allowed) return verdictFrom(sensitive)
      }
      return ALLOWED
    },

    // Cota de importação (janela longa). Deve ser consumida só depois do
    // dedupe idempotente (retry do mesmo arquivo não gasta cota).
    checkImport({ ip, userId }) {
      if (typeof userId !== 'string' || userId === '') return ALLOWED
      const address = typeof ip === 'string' && ip !== '' ? ip : 'unknown'
      return verdictFrom(importLimiter.consume(`${address}:${userId}`))
    },
  }
}

export function retryAfterHeaders(verdict) {
  return { 'retry-after': String(verdict.retryAfterSec) }
}
