// PU4 · Web Push — rotas do proprio usuario (escopo estrito, nada de IDOR).
//
// - GET  /api/push/status                -> suporte/config + chave publica + prefs + aparelhos
// - POST /api/push/subscriptions         -> upsert pelo endpoint (201 novo / 200 re-assinado); NAO grava prefs
// - DELETE /api/push/subscriptions/:id   -> 204 (idempotente) / 404 quando nao e do usuario
// - POST /api/push/subscriptions/revoke-others -> 200 { revogadas }
// - PUT  /api/push/prefs                 -> 200 { prefs }
//
// Todas autenticadas (`requireAuth`), sem `:campaignId` (nao ha papel de mesa);
// id de outro usuario responde 404 (nunca 403: nao da oraculo). CSRF e limitador
// de escrita sao os globais (Origin no hook de app.js; familia `push` em
// write-limit.js = 120/min por usuario alem do balde geral). GET /status NUNCA
// devolve endpoint/p256dh/auth (segredo de entrega).
import { z } from 'zod'
import { requireAuth } from '../auth.js'
import { parseBody } from '../validation.js'
import {
  PUSH_DEVICES_ITENS_FACTOR,
  PUSH_MAX_SUBSCRIPTIONS_PER_USER,
  PUSH_TYPES,
  countActiveDevices,
  getPrefs,
  listDevices,
  revokeOtherSubscriptions,
  revokeSubscription,
  savePrefs,
  upsertSubscription,
} from '../push.js'

const BASE64URL_RE = /^[A-Za-z0-9_-]+$/
const IPV4_RE = /^\d{1,3}(\.\d{1,3}){3}$/

// p256dh = ponto nao comprimido P-256 (65 bytes, 0x04); auth = segredo de 16
// bytes. Validar o formato aqui evita guardar assinatura que nunca vai
// descriptografar no servico de push.
function isBase64UrlBytes(value, bytes, prefixByte = null) {
  if (typeof value !== 'string' || !BASE64URL_RE.test(value)) return false
  const buffer = Buffer.from(value, 'base64url')
  if (buffer.length !== bytes) return false
  if (prefixByte !== null && buffer[0] !== prefixByte) return false
  return true
}

function hostAllowed(host, suffixes) {
  if (suffixes.includes('*')) return true
  return suffixes.some((suffix) => host === suffix || host.endsWith(`.${suffix}`))
}

// Endpoint e para onde o servidor faz POST: https, porta padrao, sem
// credenciais, host de um servico de push conhecido (ou lista de
// PUSH_ALLOWED_HOSTS) e nunca IP literal/localhost (defesa de SSRF).
export function endpointProblem(value, allowedSuffixes = []) {
  if (typeof value !== 'string' || value.length === 0 || value.length > 2048) return 'invalid'
  if (/\s/.test(value)) return 'invalid'
  let url
  try {
    url = new URL(value)
  } catch {
    return 'invalid'
  }
  if (url.protocol !== 'https:') return 'invalid'
  if (url.port !== '') return 'invalid'
  if (url.username !== '' || url.password !== '') return 'invalid'
  const host = url.hostname.toLowerCase()
  if (host === '' || IPV4_RE.test(host) || host.includes(':') || host.startsWith('[')) return 'invalid'
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal')) {
    return 'invalid'
  }
  if (!hostAllowed(host, allowedSuffixes)) return 'invalid'
  return null
}

export default async function pushRoutes(app, { ctx }) {
  const { db, config, pushNotifier } = ctx
  const nowIso = () => new Date().toISOString()
  const allowedHosts = config.pushAllowedHostSuffixes ?? []
  // REV30-04 (FIX-PU4): teto de assinaturas ATIVAS por usuario (env
  // `PUSH_MAX_SUBSCRIPTIONS_PER_USER`, padrao 10). `itens` do /status e
  // limitado a `2 x teto` (teto de ativas + teto de revogadas retidas).
  const maxSubscriptions = Number.isFinite(config.pushMaxSubscriptionsPerUser) && config.pushMaxSubscriptionsPerUser >= 1
    ? Math.floor(config.pushMaxSubscriptionsPerUser)
    : PUSH_MAX_SUBSCRIPTIONS_PER_USER
  const maxDevicesItens = maxSubscriptions * PUSH_DEVICES_ITENS_FACTOR

  const endpointSchema = z
    .string()
    .min(1)
    .max(2048)
    .refine((value) => endpointProblem(value, allowedHosts) === null)

  const keysSchema = z.strictObject({
    p256dh: z
      .string()
      .min(1)
      .max(512)
      .refine((value) => isBase64UrlBytes(value, 65, 4)),
    auth: z
      .string()
      .min(1)
      .max(512)
      .refine((value) => isBase64UrlBytes(value, 16)),
  })

  const prefsSchema = z.strictObject({
    convites: z.boolean(),
    vez: z.boolean(),
    sessao: z.boolean(),
  })

  // Contrato do PU1/FIX-PU1: o POST da assinatura NAO grava prefs — a linha
  // de `notification_prefs` nasce no `PUT /api/push/prefs` (sem linha = nenhum
  // tipo ligado; se o PUT falhar o usuario fica assinado mas nao recebe nada).
  const subscriptionSchema = z.strictObject({
    endpoint: endpointSchema,
    expirationTime: z.number().finite().nullable().optional(),
    keys: keysSchema,
  })

  const revokeOthersSchema = z.strictObject({
    keep: z
      .string()
      .min(1)
      .max(64)
      .regex(/^[A-Za-z0-9._-]+$/)
      .nullable()
      .optional(),
  })

  // REV24-01/REV24-04 (FIX-PU1): `prefs` e `null` quando o usuario ainda nao
  // tem linha — o servidor NAO inventa {true,true,true}; sem linha = nenhum
  // tipo ligado no envio. `aparelhos.total` conta so os ativos; `itens` traz
  // ativos e revogados (revogado:boolean) — id fora da lista = ausente.
  // REV30-04 (FIX-PU4): `total` <= teto e `itens` limitado a `2 x teto`.
  app.get('/api/push/status', { preHandler: requireAuth(db) }, async (request) => {
    const configured = pushNotifier?.configured === true
    return {
      configurado: configured,
      vapidPublicKey: configured ? pushNotifier.vapidPublicKey : null,
      prefs: getPrefs(db, request.user.id),
      aparelhos: {
        total: countActiveDevices(db, request.user.id),
        itens: listDevices(db, request.user.id, maxDevicesItens),
      },
    }
  })

  app.post(
    '/api/push/subscriptions',
    { preHandler: requireAuth(db) },
    async (request, reply) => {
      const data = parseBody(subscriptionSchema, request.body)
      if (!data) return reply.code(400).send({ error: 'invalid_input' })
      const result = upsertSubscription(
        db,
        request.user.id,
        {
          endpoint: data.endpoint,
          p256dh: data.keys.p256dh,
          auth: data.keys.auth,
        },
        nowIso(),
        { maxActive: maxSubscriptions },
      )
      return reply.code(result.created ? 201 : 200).send({ id: result.id })
    },
  )

  // Rota estatica registrada antes da parametrica (mesmo metodo nao colide,
  // mas a ordem deixa claro que `revoke-others` nunca e lido como `:id`).
  app.post(
    '/api/push/subscriptions/revoke-others',
    { preHandler: requireAuth(db) },
    async (request, reply) => {
      const data = parseBody(revokeOthersSchema, request.body ?? {})
      if (!data) return reply.code(400).send({ error: 'invalid_input' })
      const keep = data.keep ?? null
      const revogadas = revokeOtherSubscriptions(db, request.user.id, keep, nowIso())
      return { revogadas }
    },
  )

  app.delete(
    '/api/push/subscriptions/:id',
    { preHandler: requireAuth(db) },
    async (request, reply) => {
      const id = request.params?.id
      if (typeof id !== 'string' || id.length === 0 || id.length > 64) {
        return reply.code(404).send({ error: 'not_found' })
      }
      const outcome = revokeSubscription(db, request.user.id, id, nowIso())
      if (outcome === 'not_found') return reply.code(404).send({ error: 'not_found' })
      return reply.code(204).send()
    },
  )

  app.put('/api/push/prefs', { preHandler: requireAuth(db) }, async (request, reply) => {
    const data = parseBody(prefsSchema, request.body)
    if (!data) return reply.code(400).send({ error: 'invalid_input' })
    const prefs = savePrefs(
      db,
      request.user.id,
      { convites: data.convites, vez: data.vez, sessao: data.sessao },
      nowIso(),
    )
    return { prefs }
  })

  // Sanidade: os 3 tipos do contrato (PU1) sao exatamente os campos das prefs.
  if (PUSH_TYPES.join(',') !== Object.keys(prefsSchema.shape).join(',')) {
    throw new Error('push_types_mismatch')
  }
}
