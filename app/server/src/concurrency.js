// MEL-23 / BE-08 / ARQ-06 — concorrência otimista (ETag / If-Match / 409).
//
// Contrato:
//   - Todo recurso versionável expõe `ETag: "<updatedAt>"` (forte, derivado
//     do `updated_at` ISO-8601 já persistido) e `Last-Modified` no GET e nas
//     respostas de escrita bem-sucedidas.
//   - Escritas aceitam a pré-condição de duas formas equivalentes:
//       1. header `If-Match: "<updatedAt>"` (padrão HTTP; aceita lista,
//          `W/` fraco e `*` = qualquer versão);
//       2. campo `expectedUpdatedAt` no corpo JSON (conveniência quando o
//          cliente já carrega o DTO com `updatedAt`, ex.: PATCH de nota).
//     Se as duas vierem, `If-Match` vence.
//   - Sem pré-condição, a escrita segue como antes (clientes legados /
//     scripts não quebram): a proteção é opt-in do cliente.
//   - Com pré-condição divergente: 409 `{ error: 'conflict', message,
//     currentVersion, current }` + `ETag` da versão atual no header.
//   - `GET` com `If-None-Match` igual à versão atual devolve 304.
//
// Os `updated_at` são monotônicos por recurso (`nextTimestamp`): duas
// escritas no mesmo milissegundo nunca produzem a mesma versão.

export const CONFLICT_MESSAGE =
  'O recurso foi alterado por outra pessoa depois da sua última leitura. Recarregue a versão atual e refaça a alteração.'

// Próximo timestamp ISO estritamente maior que `previousIso` (quando há um):
// evita que duas escritas no mesmo milissegundo compartilhem a mesma versão.
export function nextTimestamp(now = new Date(), previousIso = null) {
  const iso = (now instanceof Date ? now : new Date(now)).toISOString()
  if (typeof previousIso === 'string' && previousIso !== '') {
    const previousMs = Date.parse(previousIso)
    const nextMs = Date.parse(iso)
    if (!Number.isNaN(previousMs) && !Number.isNaN(nextMs) && nextMs <= previousMs) {
      return new Date(previousMs + 1).toISOString()
    }
  }
  return iso
}

export function etagForVersion(version) {
  if (typeof version !== 'string' || version.trim() === '') return null
  return `"${version.trim()}"`
}

function normalizeEtagToken(token) {
  return String(token)
    .trim()
    .replace(/^W\//i, '')
    .trim()
    .replace(/^"+|"+$/g, '')
}

function splitEtags(headerValue) {
  const raw = Array.isArray(headerValue) ? headerValue.join(',') : headerValue
  if (typeof raw !== 'string') return []
  return raw
    .split(',')
    .map(normalizeEtagToken)
    .filter((token) => token !== '')
}

// Lê a pré-condição da requisição: `If-Match` (header) ou `expectedUpdatedAt`
// (corpo). Devolve `null` quando o cliente não pediu proteção de versão.
export function readPrecondition(request) {
  const header = request?.headers?.['if-match']
  const tokens = splitEtags(header)
  if (tokens.length > 0) {
    if (tokens.includes('*')) return { type: 'any' }
    return { type: 'match', versions: tokens }
  }
  const body = request?.body
  if (body && typeof body === 'object' && !Array.isArray(body)) {
    const expected = body.expectedUpdatedAt
    if (typeof expected === 'string' && expected.trim() !== '') {
      return { type: 'match', versions: [normalizeEtagToken(expected)] }
    }
  }
  return null
}

export function preconditionMatches(precondition, currentVersion) {
  if (!precondition) return true
  if (precondition.type === 'any') return true
  return precondition.versions.includes(currentVersion)
}

export function applyVersionHeaders(reply, version) {
  const etag = etagForVersion(version)
  if (etag) reply.header('ETag', etag)
  const ms = typeof version === 'string' ? Date.parse(version) : Number.NaN
  if (!Number.isNaN(ms)) reply.header('Last-Modified', new Date(ms).toUTCString())
  return reply
}

// `GET` condicional: `If-None-Match` casa com a versão atual → 304 com os
// headers de versão (sem corpo). Devolve `true` quando já respondeu.
export function sendNotModified(request, reply, version) {
  const header = request?.headers?.['if-none-match']
  const tokens = splitEtags(header)
  if (tokens.length === 0) return false
  if (!tokens.includes('*') && !tokens.includes(version)) return false
  applyVersionHeaders(reply, version)
  reply.code(304).send()
  return true
}

// 409 de conflito de versão: corpo claro + versão atual (com `current` para
// o cliente recarregar/mesclar sem outra ida ao servidor quando convier).
export function sendConflict(reply, { currentVersion, current, message } = {}) {
  applyVersionHeaders(reply, currentVersion)
  return reply.code(409).send({
    error: 'conflict',
    message: message ?? CONFLICT_MESSAGE,
    currentVersion: currentVersion ?? null,
    ...(current !== undefined ? { current } : {}),
  })
}
