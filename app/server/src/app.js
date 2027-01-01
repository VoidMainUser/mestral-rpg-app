import Fastify from 'fastify'
import cookie from '@fastify/cookie'
import multipart from '@fastify/multipart'
import fastifyStatic from '@fastify/static'
import { randomUUID } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createMetrics } from './metrics.js'
import { createWriteLimiter, pathnameOf } from './write-limit.js'
import { createMailer } from './mailer.js'
import { createGoogleReplayGuard, createGoogleVerifier } from './google-auth.js'
import { createAuthRateLimiter } from './auth-rate.js'
import { createPushNotifier, createWebPushTransport } from './push.js'

const ROUTES_DIR = fileURLToPath(new URL('./routes/', import.meta.url))
const WS_MODULE_PATH = fileURLToPath(new URL('./ws.js', import.meta.url))
const REQUEST_ID_PATTERN = /^[A-Za-z0-9._-]{1,64}$/

async function createHub({ db, config, logger }) {
  if (existsSync(WS_MODULE_PATH)) {
    const mod = await import(pathToFileURL(WS_MODULE_PATH).href)
    return mod.createHub({ db, config, logger })
  }
  return {
    attach() {},
    publish() {},
    async close() {},
  }
}

function resolveRequestId(rawRequest) {
  const header = rawRequest?.headers?.['x-request-id']
  if (typeof header === 'string' && REQUEST_ID_PATTERN.test(header)) return header
  return randomUUID()
}

function activeLogger(logger) {
  if (!logger || typeof logger !== 'object') return null
  if (typeof logger.info !== 'function' || typeof logger.error !== 'function') return null
  return logger
}

function safeLog(logger, level, payload, message) {
  try {
    logger?.[level]?.(payload, message)
  } catch {
    // Falha de log nunca derruba a requisição.
  }
}

function errorName(error) {
  if (error instanceof Error) return error.name
  if (error && typeof error.name === 'string') return error.name
  return 'Error'
}

function errorMessage(error) {
  if (error instanceof Error) return error.message
  if (error && typeof error.message === 'string') return error.message
  if (typeof error === 'string') return error
  return 'unknown_error'
}

// MEL-22/BE-07: extrai o `code` do corpo JSON de erro (`{ error: "..." }`) para
// a linha `request` de 4xx/5xx e para as métricas (`...{status,code}`). Payload
// binário/stream ou grande demais é ignorado (não lê corpo de upload).
function errorCodeFromPayload(payload, statusCode) {
  if (!(statusCode >= 400) || payload === null || payload === undefined) return null
  let text = payload
  if (Buffer.isBuffer(text)) text = text.length <= 4096 ? text.toString('utf8') : ''
  if (typeof text !== 'string' || text.length > 4096 || !text.startsWith('{')) return null
  try {
    const parsed = JSON.parse(text)
    return typeof parsed?.error === 'string' ? parsed.error : null
  } catch {
    return null
  }
}

function routePath(request) {
  return request.routeOptions?.url ?? String(request.url ?? '').split('?')[0]
}

// BE-01: no Fly, o proxy do edge encerra a conexão e é o peer do socket; ele
// acrescenta o IP real do cliente ao FIM do X-Forwarded-For (XFF). O Fastify
// 5.12.10 ignora trustProxy numérico (fail-closed: request.ip vira o socket),
// e `trustProxy: true` leria a ponta ESQUERDA do XFF, que o cliente forja.
// Aqui confiamos só no salto 0 (o proxy) e paramos no primeiro XFF — o mais à
// direita, escrito pelo proxy — descartando qualquer XFF forjado à esquerda.
// Pressuposto: a porta interna do app só é alcançável pelo proxy do Fly
// (`[http_service] internal_port` no fly.toml); não há exposição direta.
function trustFlyProxy(_address, hop) {
  return hop === 0
}

// FE-03 (MEL-16): política de Cache-Control por classe. Antes o @fastify/static
// (cacheControl padrão) respondia `public, max-age=0` em tudo, inclusive nos
// assets hasheados pelo Vite, forçando revalidação
// a cada carregamento. Regras:
// - `/api` e `/api/*`: `no-store` (dados privados/dinâmicos); rota que já
//   definiu o próprio Cache-Control (ex.: upload privado com max-age=300)
//   prevalece porque o hook só preenche quando o header está ausente.
// - `/sw.js`, `/index.html`/`/` (e fallback da SPA), `manifest.webmanifest` e
//   demais estáticos sem hash (ex.: `/icons/*`): `no-cache` para o navegador
//   revalidar sempre via ETag e o service worker novo ser detectado (MEL-17).
// - `/assets/*` com hash do Vite no nome (`<nome>-<8 chars base64url>.<ext>`,
//   padrão `assets/[name]-[hash][extname]` do Rollup): imutável por 1 ano.
// O ETag é sempre preservado (`etag` padrão do @fastify/static + fallback).
const CACHE_IMMUTABLE = 'public, max-age=31536000, immutable'
const CACHE_REVALIDATE = 'no-cache'
const CACHE_NO_STORE = 'no-store'
const VITE_HASHED_ASSET = /^\/assets\/(?:.+\/)?[^/]+-[A-Za-z0-9_-]{8}\.[A-Za-z0-9]+$/

// Fase B (contrato-api.md §7) — CSRF por SameSite + verificacao de Origin em
// TODA escrita /api/* (sem CORS). Se Origin vem presente e diverge do Host ->
// 403 forbidden; em producao, Origin ausente -> 403. Em dev/teste a ausencia
// e aceita (ferramentas/smoke); GET/HEAD ficam isentos.
const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])
const API_SECURITY_HEADERS = Object.freeze({
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'same-origin',
  'x-frame-options': 'DENY',
  'content-security-policy':
    // Fase B / Auth v2 (ADR-0016 §5): exceção mínima para o GIS (script,
    // frame e connect em accounts.google.com/gsi) — nada mais muda.
    // FIX-S/SA-05: `style-src` inclui `https://accounts.google.com/gsi/style`
    // (CSS do One Tap/prompt do GIS) e `form-action 'self'` fecha POST de
    // formulário para outro destino.
    // U9 (smoke em prod, 31/12/2026): ao abrir o prompt o próprio GIS injeta um
    // <style> inline e o Chromium bloqueava por CSP (hash reportado pelo
    // console). O hash abaixo libera SÓ esse bloco (sem `unsafe-inline`);
    // se o Google mudar o CSS do GIS, volta a ser bloqueado (reextrair o hash).
    "default-src 'self'; script-src 'self' https://accounts.google.com/gsi/client; style-src 'self' https://accounts.google.com/gsi/style 'sha256-88QphsXJQwxKP9xXR175ZSMzpaq6Swzj9u3QQ+G2Wig='; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' https://accounts.google.com/gsi/; frame-src https://accounts.google.com/gsi/; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'",
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
})

function checkMutationOrigin(request, config) {
  const origin = request?.headers?.origin
  if (origin === undefined || origin === '') {
    return config?.nodeEnv === 'production' ? false : true
  }
  const host = request?.headers?.host
  if (typeof origin !== 'string' || typeof host !== 'string') return false
  let originHost
  try {
    originHost = new URL(origin).host
  } catch {
    return false
  }
  return originHost !== '' && originHost.toLowerCase() === host.toLowerCase()
}

function requestPathname(url) {
  return String(url ?? '').split('?')[0].split('#')[0] || '/'
}

function cacheControlFor(pathname) {
  if (pathname === '/api' || pathname.startsWith('/api/')) return CACHE_NO_STORE
  if (pathname === '/sw.js') return CACHE_REVALIDATE
  if (
    pathname === '/' ||
    pathname === '/index.html' ||
    pathname === '/manifest.webmanifest' ||
    pathname.endsWith('.html')
  ) {
    return CACHE_REVALIDATE
  }
  if (VITE_HASHED_ASSET.test(pathname)) return CACHE_IMMUTABLE
  return CACHE_REVALIDATE
}

function fileEtag(stat) {
  return `W/"${stat.size.toString(16)}-${stat.mtime.getTime().toString(16)}"`
}

function etagMatches(header, etag) {
  if (Array.isArray(header)) return header.some((value) => etagMatches(value, etag))
  if (typeof header !== 'string' || header.trim() === '') return false
  if (header.trim() === '*') return true
  const target = etag.startsWith('W/') ? etag.slice(2) : etag
  return header.split(',').some((candidate) => {
    const tag = candidate.trim()
    return (tag.startsWith('W/') ? tag.slice(2) : tag) === target
  })
}

export async function buildApp({
  db,
  config,
  logger = false,
  rng,
  mailer,
  googleVerifier,
  clock,
  pushTransport,
} = {}) {
  if (!db) throw new Error('buildApp requer db')
  if (!config) throw new Error('buildApp requer config')

  const log = activeLogger(logger)
  // MEL-22/BE-07/ARQ-11: contadores em memória para `/api/metrics` (nenhum dado
  // de usuário; só status HTTP, code de erro e latência agregada).
  const metrics = createMetrics()
  const app = Fastify({
    logger: false,
    bodyLimit: config.bodyLimit,
    genReqId: (rawRequest) => resolveRequestId(rawRequest),
    trustProxy: trustFlyProxy,
  })
  app.decorate('metrics', metrics)
  // MEL-24/SEC B-04: limitador de escritas HTTP (IP no onRequest + usuário no
  // requireAuth + cota de import). Leitura nunca é limitada.
  const writeLimiter = createWriteLimiter(config)
  app.decorate('writeLimiter', writeLimiter)
  // Auth v2: bucket próprio de auth pública (30/min por IP) + mailer + Google.
  const authRateLimiter = createAuthRateLimiter(config)
  app.decorate('authRateLimiter', authRateLimiter)
  const activeMailer = mailer ?? createMailer({ config, logger: log })
  app.decorate('mailer', activeMailer)
  const activeGoogleVerifier =
    googleVerifier ??
    createGoogleVerifier({ clientId: config.googleClientId, jwksUrl: config.googleJwksUrl })
  app.decorate('googleVerifier', activeGoogleVerifier)
  // FIX-S/SA-04: guarda de replay do ID token (uma credencial vale uma vez).
  const googleReplayGuard = createGoogleReplayGuard()
  app.decorate('googleReplayGuard', googleReplayGuard)

  // FIX-S/SA-09: em produção, base de link em localhost desliga o envio
  // (nunca manda link quebrado) e avisa no boot.
  if (config.mailLinkBaseMisconfigured && log) {
    safeLog(log, 'warn', { mail_link_base_misconfigured: true }, 'config_warning')
  }

  app.addHook('onRequest', async (request, reply) => {
    request.startTime = process.hrtime.bigint()
    reply.header('x-request-id', request.id)
    const pathname = pathnameOf(request.url)
    // D1 (dominio proprio): www.<apex> -> apex por 301 em GET/HEAD de
    // navegacao. /api e /ws NAO redirecionam: POST de API seguido de 301
    // quebraria a checagem de Origin (Host do apex x Origin do www) e o
    // handshake do WS. O host *.fly.dev tambem fica servindo direto (alias;
    // PWAs instalados e smoke/e2e apontam para ele).
    if (
      config.canonicalHost &&
      (request.method === 'GET' || request.method === 'HEAD') &&
      !pathname.startsWith('/api') &&
      pathname !== '/ws'
    ) {
      const rawHost = request.headers.host
      const reqHost =
        typeof rawHost === 'string' ? rawHost.split(':')[0].toLowerCase() : ''
      if (reqHost === `www.${config.canonicalHost}`) {
        reply.code(301).header('location', `${config.canonicalOrigin}${request.url}`)
        return reply.send()
      }
    }
    if (MUTATING_METHODS.has(request.method) && pathname.startsWith('/api')) {
      if (!checkMutationOrigin(request, config)) {
        return reply.code(403).send({ error: 'forbidden' })
      }
    }
    // Camada por IP (trustProxy do BE-01 já resolve request.ip atrás do Fly):
    // segura rajada anônima/inválida antes de auth/banco. A camada por
    // usuário/sessão roda em requireAuth. 429 sempre com Retry-After.
    const verdict = writeLimiter.checkIp({
      method: request.method,
      pathname,
      ip: request.ip,
    })
    if (!verdict.allowed) {
      reply.header('retry-after', String(verdict.retryAfterSec))
      return reply.code(429).send({ error: 'too_many_requests' })
    }
  })

  app.addHook('onSend', async (request, reply, payload) => {
    if (reply.statusCode >= 400) {
      // BE-07 (MEL-22): motivo do 4xx (ex.: invalid_credentials, too_many_requests,
      // payload_too_large) para o log estruturado e as métricas por código.
      request.errorCode = errorCodeFromPayload(payload, reply.statusCode)
    }
    if (reply.getHeader('cache-control') === undefined) {
      const policy =
        reply.statusCode >= 400
          ? CACHE_NO_STORE
          : cacheControlFor(requestPathname(request.url))
      reply.header('cache-control', policy)
    }
    // Fase B (contrato-api.md §7 item 5): headers basicos de seguranca em
    // toda resposta (nao sobrescreve o que a rota ja definiu).
    for (const [name, value] of Object.entries(API_SECURITY_HEADERS)) {
      if (reply.getHeader(name) === undefined) reply.header(name, value)
    }
    return payload
  })

  app.addHook('onResponse', async (request, reply) => {
    const started = request.startTime ?? process.hrtime.bigint()
    const ms = Number(process.hrtime.bigint() - started) / 1e6
    const durationMs = Number.isFinite(ms) ? Number(ms.toFixed(2)) : 0
    const errorCode = request.errorCode ?? null
    metrics.observeRequest({
      status: reply.statusCode,
      durationMs: Number.isFinite(ms) && ms >= 0 ? ms : 0,
      code: errorCode,
    })
    if (!log) return
    const fields = {
      request_id: request.id,
      user_id: request.user?.id ?? null,
      campaign_id: request.params?.campaignId ?? null,
      method: request.method,
      route: routePath(request),
      status: reply.statusCode,
      duration_ms: durationMs,
    }
    if (errorCode) fields.code = errorCode
    safeLog(log, 'info', fields, 'request')
  })

  app.setErrorHandler((error, request, reply) => {
    const statusCode = typeof error.statusCode === 'number' ? error.statusCode : 500
    if (statusCode >= 400 && statusCode < 500) {
      const code = statusCode === 413 ? 'payload_too_large' : 'invalid_input'
      return reply.code(statusCode).send({ error: code })
    }
    if (log) {
      safeLog(
        log,
        'error',
        {
          request_id: request.id,
          user_id: request.user?.id ?? null,
          campaign_id: request.params?.campaignId ?? null,
          method: request.method,
          route: routePath(request),
          status: 500,
          err: { name: errorName(error), message: errorMessage(error) },
        },
        'request_error',
      )
    }
    return reply.code(500).send({ error: 'internal_error' })
  })

  app.setNotFoundHandler((request, reply) => {
    const url = request.raw.url ?? ''
    if (url.startsWith('/api') || request.method !== 'GET') {
      return reply.code(404).send({ error: 'not_found' })
    }
    const indexPath = join(config.staticDir, 'index.html')
    if (existsSync(indexPath)) {
      const stat = statSync(indexPath)
      const etag = fileEtag(stat)
      reply.header('cache-control', CACHE_REVALIDATE)
      reply.header('etag', etag)
      reply.header('last-modified', stat.mtime.toUTCString())
      if (etagMatches(request.headers['if-none-match'], etag)) {
        return reply.code(304).send()
      }
      return reply
        .type('text/html; charset=utf-8')
        .send(readFileSync(indexPath))
    }
    return reply.code(404).send({ error: 'not_found' })
  })

  await app.register(cookie)
  await app.register(multipart, {
    limits: { fileSize: config.maxUploadBytes, files: 1 },
  })

  if (existsSync(config.staticDir)) {
    // cacheControl: false desliga o `public, max-age=0` padrão; o onSend acima
    // aplica a política por classe. ETag/Last-Modified continuam habilitados.
    await app.register(fastifyStatic, {
      root: config.staticDir,
      prefix: '/',
      cacheControl: false,
    })
  }

  const hub = await createHub({ db, config, logger: log })
  app.decorate('hub', hub)
  app.addHook('onReady', async () => {
    await app.hub.attach(app.server)
  })
  app.addHook('onClose', async () => {
    await app.hub.close()
  })

  // PU4 · Web Push: transporte real (web-push + VAPID) por padrao; testes
  // injetam um stub (`pushTransport`) para nada sair de verdade. Sem VAPID o
  // recurso fica desligado (configured=false) e o boot avisa uma vez.
  const activePushTransport =
    pushTransport !== undefined && pushTransport !== null
      ? pushTransport
      : createWebPushTransport({ config })
  const pushNotifier = createPushNotifier({
    db,
    config,
    logger: log,
    transport: activePushTransport,
    getOnlineUserIds: (campaignId) => {
      const online = app.hub?.presenceSnapshot?.(campaignId) ?? []
      return new Set(online.map((entry) => entry.userId))
    },
  })
  app.decorate('pushNotifier', pushNotifier)
  if (log && config.pushConfigWarning) {
    safeLog(log, 'warn', { push: true, issue: config.pushConfigIssue }, 'config_warning')
  }
  if (log && !config.pushEnabled && !config.pushConfigWarning) {
    safeLog(log, 'warn', { push: true, outcome: 'push_disabled' }, 'push.disabled')
  }

  const ctx = {
    db,
    config,
    rng,
    clock,
    logger: log,
    mailer: activeMailer,
    googleVerifier: activeGoogleVerifier,
    googleReplayGuard,
    pushNotifier,
  }
  const routeFiles = readdirSync(ROUTES_DIR)
    .filter((name) => name.endsWith('.route.js'))
    .sort()
  for (const file of routeFiles) {
    const mod = await import(pathToFileURL(join(ROUTES_DIR, file)).href)
    await app.register(mod.default, { ctx })
  }

  return app
}
