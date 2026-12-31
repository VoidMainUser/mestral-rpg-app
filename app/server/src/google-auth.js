// Fase B / Auth v2 (ADR-0016) · Validação do ID token do Google Identity
// Services (GIS) sem dependência nova: só `node:crypto`.
//
// O navegador recebe o JWT (RS256) do Google e o envia em
// `POST /api/auth/google { credential }`. Aqui verificamos:
// - header `alg === 'RS256'` e `kid` presente (qualquer outro alg → 401);
// - assinatura com a chave pública do JWKS `https://www.googleapis.com/oauth2/v3/certs`
//   (cache honrando `Cache-Control: max-age`, piso 5 min / teto 24 h; refetch
//   por `kid` desconhecido no máximo 1×/min; timeout 3 s);
// - `iss` ∈ { https://accounts.google.com, accounts.google.com };
// - `aud === GOOGLE_CLIENT_ID` (e `azp` igual ao client id quando presente);
// - `exp` > agora; `iat` ≤ agora + 5 min; `sub` e `email` não vazios.
//
// Falha de token → `{ ok: false, error: 'google_token_invalid' }` (401).
// JWKS fora do ar/timeout → `{ ok: false, error: 'google_unavailable' }` (503,
// fail-closed). `email_verified !== true` NÃO é decidido aqui (a rota responde
// 403 google_email_unverified só depois da assinatura válida).
import { createHash, createPublicKey, verify as cryptoVerify } from 'node:crypto'

export const GOOGLE_ISSUERS = Object.freeze([
  'https://accounts.google.com',
  'accounts.google.com',
])
export const DEFAULT_GOOGLE_JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs'
const MIN_CACHE_MS = 5 * 60 * 1000
const MAX_CACHE_MS = 24 * 60 * 60 * 1000
const DEFAULT_CACHE_MS = 60 * 60 * 1000
const DEFAULT_REFETCH_MIN_INTERVAL_MS = 60 * 1000
const DEFAULT_TIMEOUT_MS = 3000
const IAT_SKEW_SECONDS = 5 * 60

function decodeJsonSegment(segment) {
  try {
    const json = Buffer.from(segment, 'base64url').toString('utf8')
    const value = JSON.parse(json)
    if (value === null || typeof value !== 'object' || Array.isArray(value)) return null
    return value
  } catch {
    return null
  }
}

function parseMaxAgeMs(cacheControl) {
  if (typeof cacheControl !== 'string') return DEFAULT_CACHE_MS
  const match = /(?:^|,)\s*max-age=(\d+)/i.exec(cacheControl)
  if (!match) return DEFAULT_CACHE_MS
  const seconds = Number(match[1])
  if (!Number.isFinite(seconds)) return DEFAULT_CACHE_MS
  return Math.min(MAX_CACHE_MS, Math.max(MIN_CACHE_MS, seconds * 1000))
}

function invalid() {
  return { ok: false, error: 'google_token_invalid' }
}

export function createGoogleVerifier({
  clientId,
  jwksUrl = DEFAULT_GOOGLE_JWKS_URL,
  fetchImpl = globalThis.fetch,
  now = () => Date.now(),
  timeoutMs = DEFAULT_TIMEOUT_MS,
  refetchMinIntervalMs = DEFAULT_REFETCH_MIN_INTERVAL_MS,
} = {}) {
  let keys = new Map()
  let cacheExpiresAt = 0
  let lastAttemptAt = null
  let inflight = null

  async function fetchJwks() {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    timer.unref?.()
    try {
      const res = await fetchImpl(jwksUrl, {
        method: 'GET',
        headers: { accept: 'application/json' },
        signal: controller.signal,
      })
      if (!res || res.ok !== true) throw new Error(`jwks_status_${res?.status ?? 'unknown'}`)
      const body = await res.json()
      if (!body || !Array.isArray(body.keys)) throw new Error('jwks_malformed')
      const nextKeys = new Map()
      for (const jwk of body.keys) {
        if (!jwk || typeof jwk.kid !== 'string' || typeof jwk.kty !== 'string') continue
        nextKeys.set(jwk.kid, jwk)
      }
      const maxAgeMs = parseMaxAgeMs(res.headers?.get?.('cache-control'))
      keys = nextKeys
      cacheExpiresAt = now() + maxAgeMs
    } finally {
      clearTimeout(timer)
    }
  }

  function cacheFresh() {
    return keys.size > 0 && now() < cacheExpiresAt
  }

  async function ensureKeys({ force = false } = {}) {
    const current = now()
    if (!force && cacheFresh()) return true
    // Throttle: no máximo uma tentativa de rede por refetchMinIntervalMs.
    if (lastAttemptAt !== null && current - lastAttemptAt < refetchMinIntervalMs) {
      return cacheFresh()
    }
    if (inflight) {
      try {
        await inflight
        return true
      } catch {
        return cacheFresh()
      }
    }
    lastAttemptAt = current
    inflight = fetchJwks()
    try {
      await inflight
      return true
    } catch {
      return false
    } finally {
      inflight = null
    }
  }

  async function findKey(kid) {
    if (cacheFresh() && keys.has(kid)) return keys.get(kid)
    // kid desconhecido ou cache vencido: refetch (throttled a 1×/min).
    const ok = await ensureKeys({ force: true })
    if (!ok) return { unavailable: true }
    return keys.get(kid) ?? null
  }

  async function verify(credential) {
    if (typeof clientId !== 'string' || clientId === '') {
      return { ok: false, error: 'google_unavailable' }
    }
    if (typeof credential !== 'string') return invalid()
    const parts = credential.split('.')
    if (parts.length !== 3) return invalid()
    const [headerSegment, payloadSegment, signatureSegment] = parts
    const header = decodeJsonSegment(headerSegment)
    const payload = decodeJsonSegment(payloadSegment)
    if (!header || !payload) return invalid()
    if (header.alg !== 'RS256') return invalid()
    if (typeof header.kid !== 'string' || header.kid === '') return invalid()

    const keyOrFlag = await findKey(header.kid)
    if (keyOrFlag && keyOrFlag.unavailable === true) {
      return { ok: false, error: 'google_unavailable' }
    }
    if (!keyOrFlag) return invalid()

    let publicKey
    try {
      publicKey = createPublicKey({ key: keyOrFlag, format: 'jwk' })
    } catch {
      return invalid()
    }
    let signatureOk = false
    try {
      signatureOk = cryptoVerify(
        'RSA-SHA256',
        Buffer.from(`${headerSegment}.${payloadSegment}`),
        publicKey,
        Buffer.from(signatureSegment, 'base64url'),
      )
    } catch {
      signatureOk = false
    }
    if (!signatureOk) return invalid()

    const nowSeconds = Math.floor(now() / 1000)
    if (!GOOGLE_ISSUERS.includes(payload.iss)) return invalid()
    if (typeof payload.aud !== 'string' || payload.aud !== clientId) return invalid()
    if (payload.azp !== undefined && payload.azp !== clientId) return invalid()
    if (typeof payload.exp !== 'number' || !Number.isFinite(payload.exp)) return invalid()
    if (payload.exp <= nowSeconds) return invalid()
    if (typeof payload.iat !== 'number' || !Number.isFinite(payload.iat)) return invalid()
    if (payload.iat > nowSeconds + IAT_SKEW_SECONDS) return invalid()
    if (typeof payload.sub !== 'string' || payload.sub.trim() === '') return invalid()
    if (typeof payload.email !== 'string' || payload.email.trim() === '') return invalid()

    return { ok: true, payload }
  }

  return { verify, _cacheSize: () => keys.size }
}

// FIX-S/SA-04: guarda de replay do ID token (anti-reuso). A chave é `jti`
// quando o token traz; senão `sub + iat` (um token novo do GIS tem outro
// `iat`); sem `iat` (payloads sintéticos de teste) cai no sha256 da
// credencial. TTL = até `exp` do token (teto 24 h; padrão 1 h). Uma
// credencial só é aceita UMA vez no processo (instância única).
const DEFAULT_REPLAY_TTL_MS = 60 * 60 * 1000
const MAX_REPLAY_TTL_MS = 24 * 60 * 60 * 1000
const REPLAY_PRUNE_THRESHOLD = 2048

export function createGoogleReplayGuard({ now = () => Date.now(), ttlMs = DEFAULT_REPLAY_TTL_MS } = {}) {
  const seen = new Map()

  function prune(currentMs) {
    for (const [key, expiresAt] of seen) {
      if (expiresAt <= currentMs) seen.delete(key)
    }
  }

  function keyFor(payload, credential) {
    if (typeof payload?.jti === 'string' && payload.jti !== '') return `jti:${payload.jti}`
    if (
      typeof payload?.sub === 'string' &&
      typeof payload?.iat === 'number' &&
      Number.isFinite(payload.iat)
    ) {
      return `sub:${payload.sub}:iat:${payload.iat}`
    }
    return `cred:${createHash('sha256').update(String(credential ?? '')).digest('hex')}`
  }

  function consume({ payload, credential } = {}) {
    const current = now()
    if (seen.size >= REPLAY_PRUNE_THRESHOLD) prune(current)
    const key = keyFor(payload, credential)
    const existing = seen.get(key)
    if (existing !== undefined && existing > current) return false
    let expiresAt = current + ttlMs
    if (payload && typeof payload.exp === 'number' && Number.isFinite(payload.exp)) {
      const expMs = payload.exp * 1000
      if (expMs > current) expiresAt = Math.min(expMs, current + MAX_REPLAY_TTL_MS)
    }
    seen.set(key, expiresAt)
    return true
  }

  return {
    consume,
    size: () => seen.size,
    clear: () => seen.clear(),
  }
}
