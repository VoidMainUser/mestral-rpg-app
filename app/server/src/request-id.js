// MEL-19/FE-11: idempotência das escritas por `requestId`.
//
// Contrato: o cliente gera um id por GESTO (um envio, um clique) e o
// reutiliza na MESMA tentativa — um retry após timeout/apagar-e-reenviar
// rápido OU uma segunda chamada idêntica do mesmo gesto carrega o mesmo
// id. O servidor deduplica por (escopo, dono, request_id): se já existe
// uma linha com esse id, a rota devolve o registro existente (200) SEM
// criar de novo e SEM publicar evento novo. Gestos distintos têm ids
// distintos e nunca colidem (UUID aleatório por gesto no cliente).
//
// O id viaja em DOIS lugares equivalentes (o que vier primeiro vale):
//   1. corpo JSON `requestId` (schema opcional das rotas de escrita);
//   2. header `x-request-id` (já resolvido pelo app como `request.id` —
//      genReqId ecoa ids válidos [A-Za-z0-9._-]{1,64}).
// Sem id (cliente antigo/manual), o comportamento é o de sempre: cria.
//
// Este helper é deliberadamente pequeno: valida o formato (o mesmo do
// rolls.route.js: string 1–64), resolve corpo→header e oferece as duas
// buscas genéricas (por linha completa / por id do evento) que as rotas
// usam antes de criar. A unicidade final é do índice parcial único da
// migração 010 — a busca é só o caminho feliz; uma corrida entre duas
// cópias resolve pelo índice (a segunda lê a linha da primeira).
import { z } from 'zod'

/**
 * Requisição mínima para resolver o id idempotente (corpo ou header).
 * @typedef {object} RequestBodyLike
 * @property {unknown} [requestId]
 *
 * @typedef {object} RequestLike
 * @property {RequestBodyLike} [body]
 * @property {Record<string, string|string[]|undefined>} [headers]
 *
 * Banco mínimo usado pelas buscas (better-sqlite3 satisfaz a forma).
 * @typedef {object} StatementLike
 * @property {(...args: unknown[]) => unknown} get
 *
 * @typedef {object} DatabaseLike
 * @property {(sql: string) => StatementLike} prepare
 *
 * @typedef {object} FindByRequestIdOptions
 * @property {string} table
 * @property {string} scopeColumn
 * @property {unknown} scopeValue
 * @property {string} ownerColumn
 * @property {unknown} ownerValue
 * @property {string|null|undefined} requestId
 * @property {string} [select]
 *
 * @typedef {object} FindByRequestIdOwnerOptions
 * @property {string} table
 * @property {string} ownerColumn
 * @property {unknown} ownerValue
 * @property {string|null|undefined} requestId
 * @property {string} [select]
 */

export const requestIdSchema = z.string().trim().min(1).max(64)

const REQUEST_ID_PATTERN = /^[A-Za-z0-9._-]{1,64}$/

/**
 * @param {unknown} value
 * @returns {value is string}
 */
export function isValidRequestId(value) {
  return typeof value === 'string' && REQUEST_ID_PATTERN.test(value)
}

// Resolve o id efetivo da requisição: corpo (`requestId`) primeiro;
// header `x-request-id` depois. NUNCA o `request.id` interno do app —
// o genReqId gera um id novo por requisição quando o cliente não envia
// header, e usá-lo aqui gravaria um `request_id` espúrio em toda
// escrita legada (quebrando contratos que leem a linha crua).
// Devolve `null` quando não há id explícito — a rota segue sem dedupe.
/**
 * @param {RequestLike|null|undefined} request
 * @returns {string|null}
 */
// S-03/BF: chave de armazenamento da idempotência escopada pelo dono. O
// índice da migração 010 é único em `campaigns(request_id)`; derivar a chave
// de (escopo, dono, requestId) impede que o id de uma conta colida ou
// devolva recurso de outra. `scope` é literal interno (`campaign`).
export function scopedRequestId(scope, ownerId, requestId) {
  if (!isValidRequestId(requestId)) return null
  return `${scope}-${ownerId}-${requestId}`
}

export function resolveRequestId(request) {
  const fromBody = request?.body?.requestId
  if (isValidRequestId(fromBody)) return fromBody
  const headerValue = request?.headers?.['x-request-id']
  const fromHeader = Array.isArray(headerValue) ? headerValue[0] : headerValue
  if (isValidRequestId(fromHeader)) return fromHeader
  return null
}

// Busca a linha já criada com este id no escopo (dono + tabela). `table`
// e `ownerColumn` são literais internos das rotas (nunca entrada do
// cliente) — o SQL é montado só com esses identificadores fixos e todos
// os valores vão como parâmetros.
/**
 * @param {DatabaseLike} db
 * @param {FindByRequestIdOptions} options
 * @returns {unknown}
 */
export function findByRequestId(db, { table, scopeColumn, scopeValue, ownerColumn, ownerValue, requestId, select = '*' }) {
  if (!requestId) return null
  const row = db
    .prepare(
      `SELECT ${select} FROM ${table} WHERE ${scopeColumn} = ? AND ${ownerColumn} = ? AND request_id = ?`,
    )
    .get(scopeValue, ownerValue, requestId)
  return row ?? null
}

// Mesmo princípio, escopo de duas colunas (statblocks: dono + id já é
// único global por usuário; mantido explícito para legibilidade).
/**
 * @param {DatabaseLike} db
 * @param {FindByRequestIdOwnerOptions} options
 * @returns {unknown}
 */
export function findByRequestIdOwner(db, { table, ownerColumn, ownerValue, requestId, select = '*' }) {
  if (!requestId) return null
  const row = db
    .prepare(`SELECT ${select} FROM ${table} WHERE ${ownerColumn} = ? AND request_id = ?`)
    .get(ownerValue, requestId)
  return row ?? null
}
