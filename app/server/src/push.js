// PU4 · Web Push (notificacoes no SO) — armazenamento, texto e envio.
//
// Peças:
// - Tabelas (migracao 016): `push_subscriptions` (assinaturas de navegador) e
//   `notification_prefs` (tipos ligados/desligados por usuario).
// - Texto da notificacao montado AQUI (nao no service worker): title/body/tag
//   seguem a copy aprovada da UX (`ux\26-push\02-analysis\03-copy-pt-br.md`
//   §3); limites title <= 60 e body <= 120, com «…» e sem quebrar palavra no
//   titulo.
// - Despacho: best-effort, depois do commit, chamado pelos eventos que ja
//   existem (convite aceito, turno do combate, sessao criada/alterada).
//   Regras do destinatario (UX 01 §2 / 09 §4): nunca o ator; membro ativo da
//   campanha; nunca quem esta online naquela campanha (`presenceSnapshot` do
//   hub); precisa de >= 1 assinatura ativa e o tipo LIGADO nas prefs; teto por
//   usuario por minuto; dedupe de `vez` por (combate, rodada, combatente) em
//   janela configuravel.
// - Falhas: `404`/`410` do servico de push -> APAGA a assinatura; `429`/`5xx`/
//   erro de rede -> registra e descarta (sem retry, sem retry infinito).
//   NUNCA loga endpoint inteiro, `p256dh`, `auth` nem as chaves VAPID — no
//   maximo o id interno da assinatura e o status.
// - Ausencia de VAPID (`VAPID_PUBLIC_KEY`/`VAPID_PRIVATE_KEY`/`VAPID_SUBJECT`):
//   recurso DESLIGADO (`configured=false`), nao quebra nada, loga uma vez.
import * as webpush from 'web-push'
import { randomUUID } from 'node:crypto'
import { createFixedWindowLimiter } from './ratelimit.js'

export const PUSH_TYPES = Object.freeze(['convites', 'vez', 'sessao'])
// REV24-01 (FIX-PU1): usuario SEM linha em `notification_prefs` nao recebe
// NADA — "default ausente = nenhum tipo ligado". As prefs nascem SO de um
// `PUT /api/push/prefs` (o `POST /subscriptions` nao grava prefs), nunca por
// omissao implicita nos tres tipos.
export const PUSH_NO_PREFS = Object.freeze({ convites: false, vez: false, sessao: false })
export const PUSH_ICON = '/icons/icon-192.png'
// REV30-04 (FIX-PU4): teto de assinaturas ATIVAS por usuario. Ao passar do
// teto (POST de um endpoint novo, ou re-POST que revive uma revogada), a
// ativa mais antiga (`created_at ASC, id ASC`) e revogada — determinista.
// As revogadas retidas tambem ficam limitadas ao teto (as mais antigas por
// `revoked_at` sao apagadas), entao a tabela fica em no maximo `2 x teto`
// linhas por usuario e `GET /api/push/status` nunca devolve mais que isso.
export const PUSH_MAX_SUBSCRIPTIONS_PER_USER = 10
export const PUSH_DEVICES_ITENS_FACTOR = 2
// REV30-03 (FIX-PU4): teto de entradas do dedupe de `vez` em memoria.
export const VEZ_DEDUPE_MAX_ENTRIES = 1000

const TITLE_MAX = 60
const BODY_MAX = 120
const UNBOUNDED_IP = Number.MAX_SAFE_INTEGER

// ---------------------------------------------------------------- texto

export function truncate(text, max, { word = false } = {}) {
  const value = String(text ?? '')
  if (max <= 0) return ''
  if (value.length <= max) return value
  if (max === 1) return '…'
  const slice = value.slice(0, max - 1)
  if (!word) return `${slice.trimEnd()}…`
  const cut = slice.lastIndexOf(' ')
  const base = cut > 0 ? slice.slice(0, cut) : slice
  return `${base.trimEnd()}…`
}

function campaignName(value) {
  const name = typeof value === 'string' ? value.trim() : ''
  return name === '' ? 'Mestral' : name
}

// `template` traz `%s` no lugar do nome da campanha (dentro de «…»). O nome e
// truncado em fronteira de palavra para o titulo caber em TITLE_MAX sem
// perder o fechamento das aspas.
function campaignTitle(template, name) {
  const [before, after] = template.split('%s')
  const budget = TITLE_MAX - before.length - after.length
  return `${before}${truncate(campaignName(name), budget, { word: true })}${after}`
}

export function formatDateBR(value) {
  if (typeof value !== 'string') return ''
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return ''
  return `${match[3]}/${match[2]}/${match[1]}`
}

function sessionBody(titulo, data) {
  const title = typeof titulo === 'string' && titulo.trim() !== '' ? titulo.trim() : 'Sessão'
  const date = formatDateBR(data)
  if (date === '') return truncate(title, BODY_MAX, { word: true })
  const suffix = ` · ${date}`
  const budget = BODY_MAX - suffix.length
  return `${truncate(title, budget, { word: true })}${suffix}`
}

function inviteBody(nome) {
  const who = typeof nome === 'string' && nome.trim() !== '' ? nome.trim() : 'Alguém'
  const suffix = ' entrou na mesa.'
  return `${truncate(who, BODY_MAX - suffix.length, { word: true })}${suffix}`
}

export function buildConviteNotification({ campaignId, campanha, nome, inviteId }) {
  return {
    title: campaignTitle('Convite aceito em «%s»', campanha),
    body: inviteBody(nome),
    tag: `convite-${inviteId ?? ''}`,
    icon: PUSH_ICON,
    data: {
      url: `/c/${campaignId}/campanha`,
      tipo: 'convites',
      campanhaId: campaignId,
      inviteId: inviteId ?? null,
    },
  }
}

export function buildVezNotification({ campaignId, campanha, personagem, rodada }) {
  const name =
    typeof personagem === 'string' && personagem.trim() !== '' ? personagem.trim() : 'Seu personagem'
  const round = Number.isFinite(Number(rodada)) ? Number(rodada) : 1
  return {
    title: campaignTitle('É sua vez em «%s»', campanha),
    body: truncate(`${name} · rodada ${round}`, BODY_MAX, { word: true }),
    tag: `vez-${campaignId}`,
    icon: PUSH_ICON,
    data: { url: `/c/${campaignId}/combate`, tipo: 'vez', campanhaId: campaignId },
  }
}

export function buildSessaoNotification({ campaignId, campanha, session, action }) {
  const created = action !== 'updated'
  return {
    title: campaignTitle(
      created ? 'Sessão marcada em «%s»' : 'Sessão alterada em «%s»',
      campanha,
    ),
    body: sessionBody(session?.title, session?.date),
    tag: `sessao-${campaignId}-${session?.id ?? ''}`,
    icon: PUSH_ICON,
    data: { url: `/c/${campaignId}/caderno/sessoes`, tipo: 'sessao', campanhaId: campaignId },
  }
}

// ---------------------------------------------------------------- dados

export function listActiveSubscriptions(db, userId) {
  return db
    .prepare(
      `SELECT id, endpoint, p256dh, auth,
              created_at AS createdAt, last_seen_at AS lastSeenAt
         FROM push_subscriptions
        WHERE user_id = ? AND revoked_at IS NULL
        ORDER BY created_at ASC, id ASC`,
    )
    .all(userId)
}

// DTO publico de aparelho (nunca endpoint/p256dh/auth — segredo de entrega).
// REV24-04 (FIX-PU1): lista TODAS as linhas do usuario (ativas e revogadas)
// com `revogado` — o cliente distingue "revogado" (`revogado:true`) de
// "ausente" (id fora da lista: a linha foi apagada por 404/410) e so faz
// re-POST no ausente. `countActiveDevices` e o numero de aparelhos ativos.
// REV30-04 (FIX-PU4): `limit` (o cap de linhas por usuario = `2 x teto`) —
// a lista nunca cresce sem limite (`LIMIT -1` = sem limite, so para chamadas
// internas). As linhas ativas e as revogadas retidas cabem no teto.
export function listDevices(db, userId, limit = null) {
  return db
    .prepare(
      `SELECT id, created_at AS criadoEm, last_seen_at AS ultimoUsoEm,
              CASE WHEN revoked_at IS NULL THEN 0 ELSE 1 END AS revogado
         FROM push_subscriptions
        WHERE user_id = ?
        ORDER BY created_at ASC, id ASC
        LIMIT ?`,
    )
    .all(userId, Number.isFinite(limit) && limit >= 0 ? Math.floor(limit) : -1)
    .map((row) => ({
      id: row.id,
      criadoEm: row.criadoEm,
      ultimoUsoEm: row.ultimoUsoEm,
      revogado: row.revogado === 1,
    }))
}

export function countActiveDevices(db, userId) {
  const row = db
    .prepare('SELECT COUNT(*) AS n FROM push_subscriptions WHERE user_id = ? AND revoked_at IS NULL')
    .get(userId)
  return Number(row?.n ?? 0)
}

// REV30-04 (FIX-PU4): aplica o teto de assinaturas ativas por usuario.
// - Ativas acima do teto: revoga as MAIS ANTIGAS (`created_at ASC, id ASC`),
//   nunca o `keepId` (a que acabou de ser assinada/revivida). Se nunca houver
//   como expulsar (teto <= 0), nao mexe.
// - Revogadas retidas: no maximo o teto (as mais antigas por `revoked_at ASC,
//   created_at ASC, id ASC` sao apagadas) — a tabela nao cresce sem limite.
// Devolve quantas ativas foram revogadas.
function enforceActiveCap(db, userId, nowIso, maxActive, keepId = null) {
  const activeIds = db
    .prepare(
      `SELECT id FROM push_subscriptions
        WHERE user_id = ? AND revoked_at IS NULL
        ORDER BY created_at ASC, id ASC`,
    )
    .all(userId)
    .map((row) => row.id)
  let revoked = 0
  const overflow = activeIds.length - maxActive
  if (overflow > 0) {
    const evictable = activeIds.filter((id) => id !== keepId)
    for (const id of evictable.slice(0, overflow)) {
      db.prepare('UPDATE push_subscriptions SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL').run(
        nowIso,
        id,
      )
      revoked += 1
    }
  }
  const revokedIds = db
    .prepare(
      `SELECT id FROM push_subscriptions
        WHERE user_id = ? AND revoked_at IS NOT NULL
        ORDER BY revoked_at ASC, created_at ASC, id ASC`,
    )
    .all(userId)
    .map((row) => row.id)
  const excess = revokedIds.length - maxActive
  if (excess > 0) {
    for (const id of revokedIds.slice(0, excess)) {
      db.prepare('DELETE FROM push_subscriptions WHERE id = ?').run(id)
    }
  }
  return revoked
}

// Upsert pelo `endpoint` (unico): o mesmo navegador re-assina -> mesma linha,
// mesmo id. Endpoint que existia revogado volta a valer. Endpoint que estava
// com outro usuario passa para o usuario atual (o portador da assinatura do
// navegador e quem esta logado nele) — nunca ha leitura cruzada. NAO grava
// prefs (a linha de `notification_prefs` nasce no `PUT /api/push/prefs`).
// REV30-04 (FIX-PU4): depois do upsert aplica o teto (`maxActive`, padrao
// `PUSH_MAX_SUBSCRIPTIONS_PER_USER`) — a assinatura nova/revivida nunca e a
// expulsa; a ativa mais antiga vira `revogado:true`.
export function upsertSubscription(
  db,
  userId,
  { endpoint, p256dh, auth },
  nowIso,
  { maxActive = PUSH_MAX_SUBSCRIPTIONS_PER_USER } = {},
) {
  const cap =
    Number.isFinite(maxActive) && maxActive >= 1 ? Math.floor(maxActive) : PUSH_MAX_SUBSCRIPTIONS_PER_USER
  const apply = db.transaction(() => {
    const existing = db.prepare('SELECT id FROM push_subscriptions WHERE endpoint = ?').get(endpoint)
    let id
    let created
    if (existing) {
      db.prepare(
        `UPDATE push_subscriptions
            SET user_id = ?, p256dh = ?, auth = ?, revoked_at = NULL, last_seen_at = ?
          WHERE id = ?`,
      ).run(userId, p256dh, auth, nowIso, existing.id)
      id = existing.id
      created = false
    } else {
      id = randomUUID()
      db.prepare(
        `INSERT INTO push_subscriptions
           (id, user_id, endpoint, p256dh, auth, created_at, last_seen_at, revoked_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, NULL)`,
      ).run(id, userId, endpoint, p256dh, auth, nowIso, nowIso)
      created = true
    }
    const revoked = enforceActiveCap(db, userId, nowIso, cap, id)
    return { id, created, revoked }
  })
  return apply.immediate()
}

// Id de outro usuario (ou inexistente) -> 'not_found' (404, sem oraculo).
export function revokeSubscription(db, userId, id, nowIso) {
  const row = db
    .prepare('SELECT id, revoked_at AS revokedAt FROM push_subscriptions WHERE id = ? AND user_id = ?')
    .get(id, userId)
  if (!row) return 'not_found'
  if (row.revokedAt == null) {
    db.prepare('UPDATE push_subscriptions SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL').run(
      nowIso,
      id,
    )
  }
  return 'revoked'
}

export function revokeOtherSubscriptions(db, userId, keepId, nowIso) {
  const result = keepId
    ? db
        .prepare(
          `UPDATE push_subscriptions SET revoked_at = ?
            WHERE user_id = ? AND revoked_at IS NULL AND id != ?`,
        )
        .run(nowIso, userId, keepId)
    : db
        .prepare('UPDATE push_subscriptions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL')
        .run(nowIso, userId)
  return result.changes
}

// REV24-01: `null` = usuario sem linha de prefs (nada ligado; o status expoe
// `prefs:null` em vez de inventar defaults).
export function getPrefs(db, userId) {
  const row = db
    .prepare('SELECT convites, vez, sessao FROM notification_prefs WHERE user_id = ?')
    .get(userId)
  if (!row) return null
  return { convites: row.convites === 1, vez: row.vez === 1, sessao: row.sessao === 1 }
}

// Prefs efetivas para o envio: sem linha = nenhum tipo ligado.
export function effectivePrefs(db, userId) {
  return getPrefs(db, userId) ?? { ...PUSH_NO_PREFS }
}

export function savePrefs(db, userId, prefs, nowIso) {
  db.prepare(
    `INSERT INTO notification_prefs (user_id, convites, vez, sessao, updated_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET
       convites = excluded.convites,
       vez = excluded.vez,
       sessao = excluded.sessao,
       updated_at = excluded.updated_at`,
  ).run(
    userId,
    prefs.convites ? 1 : 0,
    prefs.vez ? 1 : 0,
    prefs.sessao ? 1 : 0,
    nowIso,
  )
  return getPrefs(db, userId)
}

// ---------------------------------------------------------------- transporte

// Transporte real (web-push). `null` quando o recurso esta desligado.
export function createWebPushTransport({ config }) {
  if (config?.pushEnabled !== true) return null
  webpush.setVapidDetails(config.vapidSubject, config.vapidPublicKey, config.vapidPrivateKey)
  return {
    async send(subscription, payloadJson) {
      const result = await webpush.sendNotification(
        {
          endpoint: subscription.endpoint,
          keys: { p256dh: subscription.p256dh, auth: subscription.auth },
        },
        payloadJson,
        { TTL: config.pushTtlSeconds ?? 600, timeout: 5000, urgency: 'normal' },
      )
      return { statusCode: Number(result?.statusCode ?? 0) }
    },
  }
}

// ---------------------------------------------------------------- despachante

// REV30-03 (FIX-PU4): dedupe de `vez` em memoria COM poda. Antes o `Map`
// crescia para sempre (1 entrada por combate/rodada/combatente/usuario).
// Agora: (1) TTL por entrada — expirada e apagada no acesso; (2) varredura
// preguicosa no padrao do ratelimit.js (`maybePrune`, no maximo 1x por
// janela `ttlMs`); (3) teto de tamanho — acima de `maxEntries` saem as
// entradas mais antigas (o `Map` preserva a ordem de insercao; `mark`
// re-insere no fim, entao e um LRU por ordem de marcacao). `ttlMs <= 0`
// desliga o dedupe (`PUSH_VEZ_DEDUPE_SECONDS=0`) e nada e guardado.
export function createVezDedupe({ ttlMs = 30000, maxEntries = VEZ_DEDUPE_MAX_ENTRIES } = {}) {
  const entries = new Map()
  const sweepIntervalMs = Math.max(ttlMs, 1000)
  let lastPruneAt = null

  function pruneExpired(current) {
    for (const [key, until] of entries) {
      if (until <= current) entries.delete(key)
    }
  }

  function maybePrune(current) {
    if (ttlMs <= 0) return
    if (lastPruneAt !== null && current - lastPruneAt < sweepIntervalMs) return
    const shouldPrune = lastPruneAt !== null
    lastPruneAt = current
    if (shouldPrune) pruneExpired(current)
  }

  function isSuppressed(key, current) {
    maybePrune(current)
    const until = entries.get(key)
    if (until === undefined) return false
    if (until <= current) {
      entries.delete(key)
      return false
    }
    return true
  }

  function mark(key, current) {
    if (ttlMs <= 0) return
    entries.delete(key)
    entries.set(key, current + ttlMs)
    while (entries.size > maxEntries) {
      const oldest = entries.keys().next().value
      entries.delete(oldest)
    }
  }

  return {
    isSuppressed,
    mark,
    prune(current) {
      pruneExpired(current)
      lastPruneAt = current
    },
    size() {
      return entries.size
    },
  }
}

export function createPushNotifier({
  db,
  config = {},
  logger = null,
  transport = null,
  getOnlineUserIds = () => new Set(),
  now = () => new Date(),
} = {}) {
  const configured = config?.pushEnabled === true && transport !== null && transport !== undefined
  const vapidPublicKey = configured ? config.vapidPublicKey : null
  const maxPerUser = Number.isFinite(config?.pushMaxPerUserPerMinute)
    ? config.pushMaxPerUserPerMinute
    : 20
  const vezDedupeMs = (Number.isFinite(config?.pushVezDedupeSeconds) ? config.pushVezDedupeSeconds : 30) * 1000
  const limiter = createFixedWindowLimiter({
    windowMs: 60000,
    max: maxPerUser,
    ipWindowMs: 60000,
    ipMax: UNBOUNDED_IP,
  })
  const vezDedupe = createVezDedupe({ ttlMs: vezDedupeMs })
  const inFlight = new Set()
  let disabledLogged = false

  function nowMs() {
    const value = now()
    return value instanceof Date ? value.getTime() : Date.parse(value)
  }

  function nowIso() {
    const ms = nowMs()
    return new Date(Number.isFinite(ms) ? ms : Date.now()).toISOString()
  }

  function log(level, fields, msg) {
    try {
      logger?.[level]?.({ push: true, ...fields }, msg)
    } catch {
      // log nunca derruba o envio
    }
  }

  function logDisabled() {
    if (disabledLogged) return
    disabledLogged = true
    log('warn', { outcome: 'push_disabled' }, 'push.disabled')
  }

  function onlineSet(campaignId) {
    try {
      const value = getOnlineUserIds(campaignId)
      if (value instanceof Set) return value
      return new Set(Array.isArray(value) ? value : [])
    } catch {
      return new Set()
    }
  }

  // Regras do destinatario (produto): != ator, membro ativo, offline na mesa.
  function eligibleRecipients({ campaignId, actorUserId, candidateUserIds }) {
    const online = onlineSet(campaignId)
    const result = []
    for (const raw of candidateUserIds ?? []) {
      if (typeof raw !== 'string' || raw === '') continue
      if (raw === actorUserId) continue
      if (online.has(raw)) continue
      const member = db.prepare('SELECT 1 AS ok FROM memberships WHERE campaign_id = ? AND user_id = ?').get(campaignId, raw)
      if (!member) continue
      if (!result.includes(raw)) result.push(raw)
    }
    return result
  }

  async function sendOne(subscription, payloadJson, tipo) {
    try {
      const response = await transport.send(subscription, payloadJson)
      const status = Number(response?.statusCode ?? 0)
      if (status === 404 || status === 410) {
        db.prepare('DELETE FROM push_subscriptions WHERE id = ?').run(subscription.id)
        log('info', { subscription_id: subscription.id, tipo, status, outcome: 'gone' }, 'push.subscription_removed')
        return 'gone'
      }
      if (status >= 200 && status < 300) {
        db.prepare('UPDATE push_subscriptions SET last_seen_at = ? WHERE id = ?').run(nowIso(), subscription.id)
        log('info', { subscription_id: subscription.id, tipo, status, outcome: 'sent' }, 'push.sent')
        return 'sent'
      }
      // 429/5xx/outro: descarta sem retry (nunca retry infinito).
      log('warn', { subscription_id: subscription.id, tipo, status, outcome: 'failed' }, 'push.failed')
      return 'failed'
    } catch (error) {
      const status = Number(error?.statusCode ?? 0)
      if (status === 404 || status === 410) {
        db.prepare('DELETE FROM push_subscriptions WHERE id = ?').run(subscription.id)
        log('info', { subscription_id: subscription.id, tipo, status, outcome: 'gone' }, 'push.subscription_removed')
        return 'gone'
      }
      log(
        'warn',
        { subscription_id: subscription.id, tipo, status, outcome: 'error', err: error?.name ?? 'Error' },
        'push.failed',
      )
      return 'failed'
    }
  }

  async function deliver({ userId, tipo, notification, dedupeKey = null }) {
    const prefs = effectivePrefs(db, userId)
    if (prefs[tipo] !== true) return 0
    const current = nowMs()
    if (dedupeKey) {
      if (vezDedupe.isSuppressed(dedupeKey, current)) return 0
    }
    const subscriptions = listActiveSubscriptions(db, userId)
    if (subscriptions.length === 0) return 0
    const verdict = limiter.consume(`${userId}:push`)
    if (!verdict.allowed) {
      log('warn', { user_id: userId, tipo, outcome: 'rate_limited' }, 'push.skipped')
      return 0
    }
    if (dedupeKey) vezDedupe.mark(dedupeKey, current)
    const payloadJson = JSON.stringify(notification)
    let sent = 0
    for (const subscription of subscriptions) {
      const outcome = await sendOne(subscription, payloadJson, tipo)
      if (outcome === 'sent') sent += 1
    }
    return sent
  }

  function schedule(task) {
    if (!configured) {
      logDisabled()
      return Promise.resolve(0)
    }
    const promise = Promise.resolve()
      .then(task)
      .catch((error) => {
        log('warn', { outcome: 'error', err: error?.name ?? 'Error' }, 'push.failed')
        return 0
      })
    inFlight.add(promise)
    const untrack = () => {
      inFlight.delete(promise)
    }
    promise.then(untrack, untrack)
    return promise
  }

  function notifyInviteAccepted({ campaignId, actorUserId, inviterUserId, inviteId, acceptedByName }) {
    return schedule(async () => {
      const recipients = eligibleRecipients({
        campaignId,
        actorUserId,
        candidateUserIds: [inviterUserId],
      })
      if (recipients.length === 0) return 0
      const campaign = db.prepare('SELECT name FROM campaigns WHERE id = ?').get(campaignId)
      const notification = buildConviteNotification({
        campaignId,
        campanha: campaign?.name,
        nome: acceptedByName,
        inviteId: inviteId ?? null,
      })
      let total = 0
      for (const userId of recipients) {
        total += await deliver({ userId, tipo: 'convites', notification })
      }
      return total
    })
  }

  function notifyCombatTurn({ campaignId, actorUserId, combat }) {
    return schedule(async () => {
      const currentCombatantId = combat?.currentCombatantId ?? null
      if (!currentCombatantId) return 0
      const current = db
        .prepare(
          `SELECT cb.id AS combatantId, cb.name AS combatantName,
                  cb.character_id AS characterId,
                  ch.owner_user_id AS ownerUserId, ch.name AS characterName
             FROM combatants cb
             LEFT JOIN characters ch ON ch.id = cb.character_id
            WHERE cb.id = ? AND cb.combat_session_id = ?`,
        )
        .get(currentCombatantId, combat.id)
      // Combatente avulso (sem personagem de jogador) nao gera aviso de vez.
      if (!current || !current.characterId || !current.ownerUserId) return 0
      const recipients = eligibleRecipients({
        campaignId,
        actorUserId,
        candidateUserIds: [current.ownerUserId],
      })
      if (recipients.length === 0) return 0
      const campaign = db.prepare('SELECT name FROM campaigns WHERE id = ?').get(campaignId)
      const notification = buildVezNotification({
        campaignId,
        campanha: campaign?.name,
        personagem: current.characterName ?? current.combatantName,
        rodada: combat.round,
      })
      let total = 0
      for (const userId of recipients) {
        total += await deliver({
          userId,
          tipo: 'vez',
          notification,
          dedupeKey: `vez:${combat.id}:${combat.round}:${current.combatantId}:${userId}`,
        })
      }
      return total
    })
  }

  function notifySessionSaved({ campaignId, actorUserId, session, action }) {
    return schedule(async () => {
      if (action !== 'created' && action !== 'updated') return 0
      const members = db
        .prepare('SELECT user_id AS userId FROM memberships WHERE campaign_id = ?')
        .all(campaignId)
        .map((row) => row.userId)
      const recipients = eligibleRecipients({
        campaignId,
        actorUserId,
        candidateUserIds: members,
      })
      if (recipients.length === 0) return 0
      const campaign = db.prepare('SELECT name FROM campaigns WHERE id = ?').get(campaignId)
      const notification = buildSessaoNotification({
        campaignId,
        campanha: campaign?.name,
        session,
        action,
      })
      let total = 0
      for (const userId of recipients) {
        total += await deliver({ userId, tipo: 'sessao', notification })
      }
      return total
    })
  }

  // Espera o que esta em voo (testes deterministicos; nunca trava: cada
  // tarefa tem timeout proprio no transporte e nunca rejeita).
  async function idle() {
    while (inFlight.size > 0) {
      await Promise.allSettled([...inFlight])
    }
  }

  return {
    configured,
    vapidPublicKey,
    notifyInviteAccepted,
    notifyCombatTurn,
    notifySessionSaved,
    idle,
    // REV30-03 (FIX-PU4): tamanho do dedupe de `vez` (testes de poda).
    vezDedupeSize() {
      return vezDedupe.size()
    },
  }
}
