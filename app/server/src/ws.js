import { WebSocketServer } from 'ws'
import { SESSION_COOKIE, sha256Hex } from './auth.js'
import { canReadEvent } from './events.js'
import { redactHandoutForViewer } from './handout.js'

const WS_MAX_PAYLOAD = 64 * 1024
const MESSAGE_RATE_BURST = 30
const MESSAGE_RATE_WINDOW_MS = 1000

// MEL-20/BE-04: defaults do hub. Todos são sobrescrevíveis por
// `createHub({ db, config, wsOptions })` (testes usam intervalos curtos).
const DEFAULT_HEARTBEAT_INTERVAL_MS = 30000 // ping/pong do servidor por socket
const DEFAULT_MAX_BUFFERED_BYTES = 1024 * 1024 // fila de saída por socket (1 MiB)
const DEFAULT_MAX_DROPPED_FRAMES = 5 // quedas consecutivas antes de fechar o lento
const DEFAULT_CLOSE_GRACE_MS = 1000 // close() do lento → terminate() se não fechar
// S-06/BF: teto de conexões simultâneas por usuário e por IP no handshake.
// Q1/BETA-J1-03: 5 por usuário era baixo para uso real (abas + celular +
// tablet) e o beta (6 jornadas na mesma conta) fechava o mestre em 4408;
// o teto vira 12 por usuário (configurável) e o cliente recebe um frame
// de erro explicando limite/escopo antes do close. O IP do handshake
// passa a ser o cliente real atrás do proxy (X-Forwarded-For, BE-01).
const DEFAULT_MAX_SOCKETS_PER_USER = 12
const DEFAULT_MAX_SOCKETS_PER_IP = 50

// MEL-20/BE-04 + AR-19/SEC B-06: o sweep de acesso do publish resolve, numa
// ÚNICA consulta indexada, o papel de membership e a validade da sessão de
// TODOS os sockets da sala. A decisão de visibilidade é calculada uma vez por
// publish e vale para todos os sockets daquela sala (cache por evento). Não
// há cache entre eventos: QUALQUER revogação (membership removida/papel
// trocado, sessão revogada/expirada) invalida a entrega já no próximo evento,
// sem janela de staleness — mais forte que cache com invalidação explícita.
const SESSION_LOOKUP_SQL = `
  SELECT s.id AS sessionId, u.id AS id, u.email AS email, u.name AS name
  FROM sessions s
  JOIN users u ON u.id = s.user_id
  WHERE s.token_hash = ? AND s.revoked_at IS NULL AND s.expires_at > ?
`
const PUBLISH_ACCESS_SQL = `
  SELECT s.id AS sessionId, s.user_id AS userId,
         s.revoked_at AS revokedAt, s.expires_at AS expiresAt,
         m.role AS role
  FROM sessions s
  LEFT JOIN memberships m ON m.campaign_id = ? AND m.user_id = s.user_id
  WHERE s.id IN (SELECT value FROM json_each(?))
`
const MEMBERSHIP_BY_CAMPAIGN_SQL = `
  SELECT user_id AS userId, role FROM memberships WHERE campaign_id = ?
`
const MEMBERSHIP_SQL = `
  SELECT role FROM memberships WHERE campaign_id = ? AND user_id = ?
`

export function parseCookieHeader(header) {
  const cookies = {}
  if (typeof header !== 'string' || header.trim() === '') return cookies
  for (const part of header.split(';')) {
    const separator = part.indexOf('=')
    if (separator < 0) continue
    const name = part.slice(0, separator).trim()
    if (name === '') continue
    cookies[name] = part.slice(separator + 1).trim()
  }
  return cookies
}

function positiveNumberOr(value, fallback, { allowZero = false } = {}) {
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) return fallback
  if (parsed < 0 || (!allowZero && parsed === 0)) return fallback
  return parsed
}

// Q1/BETA-J1-03: IP do handshake para o teto por IP. No Fly o peer do socket
// é o proxy do edge e o IP real vem no FIM do X-Forwarded-For (mesma regra do
// `trustFlyProxy` em app.js:82-89 — BE-01). Sem XFF cai no peer do socket.
function clientIpFromRequest(request) {
  const header = request?.headers?.['x-forwarded-for']
  if (typeof header === 'string' && header.trim() !== '') {
    const parts = header.split(',')
    for (let index = parts.length - 1; index >= 0; index -= 1) {
      const candidate = parts[index].trim()
      if (candidate !== '') return candidate
    }
  }
  return request?.socket?.remoteAddress ?? 'unknown'
}

export function createHub({ db, config = {}, wsOptions = {}, logger = null } = {}) {
  let wss = null
  const clients = new Set()

  // MEL-22/BE-07: o hub passa a emitir no logger JSON do processo (mesmo
  // `LOG_LEVEL`, com `ts`/`level` e campos) em vez de `console.warn`. Nunca
  // registra token/cookie/e-mail; só ids internos, `code` e contadores.
  function logEvent(level, payload, msg) {
    try {
      logger?.[level]?.(payload, msg)
    } catch {
      // log nunca derruba o WebSocket
    }
  }
  // MEL-20/BE-04: índice de clientes POR SALA agrupado por usuário:
  // `rooms` = Map<campaignId, Map<userId, Set<socket>>>. É a mesma estrutura
  // que a presença (MEL-15/UX-07) expõe: `publish` e `broadcastPresence`
  // percorrem só os sockets da sala do evento — nunca todos os clientes do
  // servidor — e não fazem consulta de membership por socket/evento.
  // Zero persistência por desenho: presença é derivada dos sockets vivos.
  const rooms = new Map()

  const heartbeatIntervalMs = positiveNumberOr(
    wsOptions.heartbeatIntervalMs,
    DEFAULT_HEARTBEAT_INTERVAL_MS,
    { allowZero: true },
  )
  const maxBufferedBytes = positiveNumberOr(wsOptions.maxBufferedBytes, DEFAULT_MAX_BUFFERED_BYTES)
  const maxDroppedFrames = positiveNumberOr(wsOptions.maxDroppedFrames, DEFAULT_MAX_DROPPED_FRAMES)
  const closeGraceMs = positiveNumberOr(wsOptions.closeGraceMs, DEFAULT_CLOSE_GRACE_MS)
  const maxSocketsPerUser = positiveNumberOr(
    wsOptions.maxSocketsPerUser,
    positiveNumberOr(config?.wsMaxSocketsPerUser, DEFAULT_MAX_SOCKETS_PER_USER),
  )
  const maxSocketsPerIp = positiveNumberOr(
    wsOptions.maxSocketsPerIp,
    positiveNumberOr(config?.wsMaxSocketsPerIp, DEFAULT_MAX_SOCKETS_PER_IP),
  )

  let heartbeatTimer = null
  const counters = { droppedFrames: 0, slowClosed: 0, heartbeatTimeouts: 0, publishQueries: 0 }

  // MEL-20/BE-04: statements preparados uma vez por hub (db.prepare compila
  // SQL a cada chamada; getMembership fazia prepare+get por socket/evento).
  const stmtSessionLookup = db.prepare(SESSION_LOOKUP_SQL)
  const stmtPublishAccess = db.prepare(PUBLISH_ACCESS_SQL)
  const stmtMembershipByCampaign = db.prepare(MEMBERSHIP_BY_CAMPAIGN_SQL)
  const stmtMembership = db.prepare(MEMBERSHIP_SQL)

  function sendFrame(ws, frame) {
    if (ws.readyState !== 1) return false
    // MEL-20/BE-04: backpressure — fila de saída do socket acima do limite:
    // descarta o frame (o cliente ressincroniza pelo histórico/catch-up) e,
    // se o abuso persistir, fecha controlado (1013) com terminate após graça.
    const buffered = Number(ws.bufferedAmount) || 0
    if (buffered > maxBufferedBytes) {
      ws.droppedFrames = (ws.droppedFrames ?? 0) + 1
      counters.droppedFrames += 1
      if (ws.droppedFrames >= maxDroppedFrames || buffered > maxBufferedBytes * 4) {
        closeSlow(ws)
      }
      return false
    }
    try {
      ws.send(frame)
      ws.droppedFrames = 0
      return true
    } catch {
      closeSlow(ws)
      return false
    }
  }

  function send(ws, message) {
    return sendFrame(ws, JSON.stringify(message))
  }

  function closeSlow(ws) {
    if (ws.hubClosing) return
    ws.hubClosing = true
    counters.slowClosed += 1
    logEvent(
      'warn',
      { component: 'ws', user_id: ws.user?.id ?? null, code: 'backpressure', clients: clients.size },
      'ws_slow_closed',
    )
    try {
      ws.close(1013, 'backpressure')
    } catch {
      terminateQuietly(ws)
      return
    }
    const timer = setTimeout(() => {
      if (ws.readyState !== 3) terminateQuietly(ws)
    }, closeGraceMs)
    timer.unref?.()
    ws.closeGraceTimer = timer
  }

  function terminateQuietly(ws) {
    try {
      ws.terminate()
    } catch {
      // socket já encerrado
    }
  }

  function membershipRole(campaignId, userId) {
    const row = stmtMembership.get(campaignId, userId)
    return row ? row.role : null
  }

  function membershipRoles(campaignId) {
    const roles = new Map()
    for (const row of stmtMembershipByCampaign.all(campaignId)) {
      roles.set(row.userId, row.role)
    }
    return roles
  }

  function presenceSnapshot(campaignId) {
    const users = rooms.get(campaignId)
    if (!users) return []
    const roles = membershipRoles(campaignId)
    const online = []
    for (const userId of users.keys()) {
      const role = roles.get(userId)
      if (role) online.push({ userId, role })
    }
    return online.sort((a, b) => String(a.userId).localeCompare(String(b.userId)))
  }

  function broadcastPresence(campaignId, userId) {
    const users = rooms.get(campaignId)
    if (!users || users.size === 0) return
    const roles = membershipRoles(campaignId)
    const online = []
    for (const uid of users.keys()) {
      const role = roles.get(uid)
      if (role) online.push({ userId: uid, role })
    }
    online.sort((a, b) => String(a.userId).localeCompare(String(b.userId)))
    const frame = JSON.stringify({ type: 'presence', campaignId, userId, online })
    for (const [uid, sockets] of users) {
      if (!roles.get(uid)) continue
      for (const ws of sockets) sendFrame(ws, frame)
    }
  }

  function socketOnlineCount(campaignId, userId) {
    return rooms.get(campaignId)?.get(userId)?.size ?? 0
  }

  function joinRoom(ws, campaignId) {
    let users = rooms.get(campaignId)
    if (!users) {
      users = new Map()
      rooms.set(campaignId, users)
    }
    let sockets = users.get(ws.user.id)
    if (!sockets) {
      sockets = new Set()
      users.set(ws.user.id, sockets)
    }
    sockets.add(ws)
  }

  // Tira UM socket da sala/presença (unsubscribe/close): true quando era o
  // último socket daquele usuário na sala (transição online → offline).
  function leaveRoom(ws, campaignId) {
    const users = rooms.get(campaignId)
    if (!users) return false
    const sockets = users.get(ws.user?.id)
    if (!sockets?.has(ws)) return false
    sockets.delete(ws)
    if (sockets.size > 0) return false
    users.delete(ws.user.id)
    if (users.size === 0) rooms.delete(campaignId)
    return true
  }

  function handleMessage(ws, raw) {
    let message
    try {
      message = JSON.parse(String(raw))
    } catch {
      send(ws, { type: 'error', code: 'invalid_message' })
      return
    }
    if (!message || typeof message !== 'object' || Array.isArray(message)) {
      send(ws, { type: 'error', code: 'invalid_message' })
      return
    }

    if (message.type === 'subscribe') {
      const campaignId = typeof message.campaignId === 'string' ? message.campaignId : ''
      if (campaignId === '' || !membershipRole(campaignId, ws.user.id)) {
        send(ws, { type: 'error', code: 'forbidden' })
        return
      }
      // MEL-15/UX-07: inscrever = ficar presente. O socket entra no índice
      // ANTES do snapshot (quem chega já se vê) e o broadcast avisa a sala
      // que ele entrou. Socket repetido não duplica presença.
      const wasOnline = socketOnlineCount(campaignId, ws.user.id) > 0
      ws.rooms.add(campaignId)
      joinRoom(ws, campaignId)
      send(ws, { type: 'subscribed', campaignId })
      send(ws, {
        type: 'presence',
        campaignId,
        userId: ws.user.id,
        online: presenceSnapshot(campaignId),
      })
      if (!wasOnline) broadcastPresence(campaignId, ws.user.id)
      return
    }

    if (message.type === 'unsubscribe') {
      if (typeof message.campaignId === 'string') {
        const campaignId = message.campaignId
        ws.rooms.delete(campaignId)
        if (leaveRoom(ws, campaignId)) broadcastPresence(campaignId, ws.user.id)
      }
      return
    }

    if (message.type === 'ping') {
      send(ws, { type: 'pong' })
      return
    }

    send(ws, { type: 'error', code: 'invalid_message' })
  }

  function cleanupClient(ws) {
    if (ws?.cleanedUp) return
    if (ws) ws.cleanedUp = true
    if (ws?.closeGraceTimer) {
      clearTimeout(ws.closeGraceTimer)
      ws.closeGraceTimer = null
    }
    if (!ws) return
    const leftRooms = [...(ws.rooms ?? [])]
    ws.rooms?.clear()
    clients.delete(ws)
    if (ws.user) {
      logEvent(
        'info',
        { component: 'ws', user_id: ws.user.id, rooms: leftRooms.length, clients: clients.size },
        'ws_disconnected',
      )
    }
    for (const campaignId of leftRooms) {
      if (leaveRoom(ws, campaignId)) broadcastPresence(campaignId, ws.user.id)
    }
  }

  function heartbeatTick() {
    for (const ws of clients) {
      if (ws.isAlive === false) {
        counters.heartbeatTimeouts += 1
        logEvent(
          'warn',
          { component: 'ws', user_id: ws.user?.id ?? null, code: 'heartbeat_timeout' },
          'ws_heartbeat_timeout',
        )
        terminateQuietly(ws)
        cleanupClient(ws)
        continue
      }
      ws.isAlive = false
      try {
        ws.ping()
      } catch {
        terminateQuietly(ws)
        cleanupClient(ws)
      }
    }
  }

  function startHeartbeat() {
    if (heartbeatIntervalMs === 0 || heartbeatTimer) return
    heartbeatTimer = setInterval(heartbeatTick, heartbeatIntervalMs)
    heartbeatTimer.unref?.()
  }

  function stopHeartbeat() {
    if (!heartbeatTimer) return
    clearInterval(heartbeatTimer)
    heartbeatTimer = null
  }

  function attach(httpServer) {
    if (wss) return wss
    wss = new WebSocketServer({ server: httpServer, path: '/ws', maxPayload: WS_MAX_PAYLOAD })

    wss.on('connection', (ws, request) => {
      // Q1/BETA-J1-03: rejeição explícita — sempre com listener de erro (nada
      // de 'error' sem dono) e, no teto de conexões, um frame `error` antes do
      // close para o cliente avisar o usuário (limite + escopo) em vez de só
      // cair em «Sem conexão».
      const rejectHandshake = (code, reason, detail = null) => {
        ws.on('error', () => {})
        if (detail) {
          try {
            ws.send(JSON.stringify(detail))
          } catch {
            // socket já fechado: o close abaixo ainda informa o código
          }
        }
        try {
          ws.close(code, reason)
        } catch {
          terminateQuietly(ws)
        }
      }

      const cookies = parseCookieHeader(request.headers.cookie)
      const token = cookies[SESSION_COOKIE]
      const session = token ? stmtSessionLookup.get(sha256Hex(token), new Date().toISOString()) : null
      if (!session) {
        logEvent(
          'warn',
          { component: 'ws', code: 'unauthorized', clients: clients.size },
          'ws_connection_rejected',
        )
        rejectHandshake(4401, 'unauthorized')
        return
      }

      const origin = request.headers.origin
      if (origin) {
        let originHost
        try {
          originHost = new URL(origin).host
        } catch {
          originHost = null
        }
        if (!originHost || originHost !== request.headers.host) {
          logEvent(
            'warn',
            { component: 'ws', code: 'forbidden_origin', clients: clients.size },
            'ws_connection_rejected',
          )
          rejectHandshake(4403, 'forbidden_origin')
          return
        }
      }

      ws.user = { id: session.id, email: session.email, name: session.name }
      ws.sessionId = session.sessionId

      // S-06/BF: limita sockets simultâneos por usuário e por IP (fecha o
      // excedente com 4408). Rejeitar o novo é mais simples e não derruba a
      // sessão legítima que já estava conectada. Q1/BETA-J1-03: só contam
      // sockets ABERTOS (um socket em fechamento não segura vaga no teto).
      const remoteIp = clientIpFromRequest(request)
      let socketsOfUser = 0
      let socketsOfIp = 0
      for (const client of clients) {
        if (client.readyState !== 1) continue
        if (client.user?.id === session.id) socketsOfUser += 1
        if (client.remoteIp === remoteIp) socketsOfIp += 1
      }
      const userAtLimit = socketsOfUser >= maxSocketsPerUser
      const ipAtLimit = socketsOfIp >= maxSocketsPerIp
      if (userAtLimit || ipAtLimit) {
        const scope = userAtLimit ? 'user' : 'ip'
        const limit = userAtLimit ? maxSocketsPerUser : maxSocketsPerIp
        logEvent(
          'warn',
          {
            component: 'ws',
            user_id: session.id,
            code: 'too_many_connections',
            scope,
            limit,
            clients: clients.size,
          },
          'ws_connection_rejected',
        )
        rejectHandshake(4408, 'too_many_connections', {
          type: 'error',
          code: 'too_many_connections',
          scope,
          limit,
          // O cliente pode avisar «limite de conexões atingido» e reconectar
          // depois sem alarde; o close 4408 continua sendo o sinal canônico.
          retryable: true,
        })
        return
      }
      ws.remoteIp = remoteIp

      ws.rooms = new Set()
      ws.isAlive = true
      clients.add(ws)
      logEvent(
        'info',
        { component: 'ws', user_id: ws.user.id, clients: clients.size },
        'ws_connected',
      )

      ws.on('pong', () => {
        ws.isAlive = true
      })

      const bucket = { tokens: MESSAGE_RATE_BURST, updatedAt: Date.now() }
      ws.on('message', (data) => {
        const nowMs = Date.now()
        const elapsedMs = Math.max(0, nowMs - bucket.updatedAt)
        bucket.tokens = Math.min(
          MESSAGE_RATE_BURST,
          bucket.tokens + (elapsedMs * MESSAGE_RATE_BURST) / MESSAGE_RATE_WINDOW_MS,
        )
        bucket.updatedAt = nowMs
        if (bucket.tokens < 1) {
          logEvent(
            'warn',
            { component: 'ws', user_id: ws.user?.id ?? null, code: 'rate_limited', clients: clients.size },
            'ws_rate_limited',
          )
          ws.close(1008, 'rate_limited')
          return
        }
        bucket.tokens -= 1
        handleMessage(ws, data)
      })
      ws.on('close', () => cleanupClient(ws))
      ws.on('error', () => cleanupClient(ws))
    })

    startHeartbeat()
    return wss
  }

  // MEL-20/BE-04: sweep único por publish. Retorna Map<sessionId, {userId, role, valid}>.
  function sweepAccess(campaignId, sockets) {
    const sessionIds = []
    const seen = new Set()
    for (const ws of sockets) {
      if (!ws.sessionId || seen.has(ws.sessionId)) continue
      seen.add(ws.sessionId)
      sessionIds.push(ws.sessionId)
    }
    const nowIso = new Date().toISOString()
    const access = new Map()
    if (sessionIds.length === 0) return access
    counters.publishQueries += 1
    const rows = stmtPublishAccess.all(campaignId, JSON.stringify(sessionIds))
    for (const row of rows) {
      access.set(row.sessionId, {
        userId: row.userId,
        role: row.role ?? null,
        valid: row.revokedAt === null && row.expiresAt > nowIso,
      })
    }
    return access
  }

  function publish(event) {
    if (!event || typeof event.campaignId !== 'string') return
    const users = rooms.get(event.campaignId)
    if (!users || users.size === 0) return
    const sockets = []
    for (const set of users.values()) {
      for (const ws of set) {
        if (ws.readyState === 1) sockets.push(ws)
      }
    }
    if (sockets.length === 0) return

    // AR-19/SEC B-06: revalidação a cada publish, agora em UMA consulta para
    // a sala inteira (membership + sessão). Revogação de sessão encerra o
    // socket (4401); perda de membership/papel corta a entrega na hora.
    const access = sweepAccess(event.campaignId, sockets)
    // REV B8 (ADR-0011/MEL-42): o frame é serializado no máximo uma vez por
    // papel (GM × demais) porque o trecho de handout de nota `gm_only` só
    // pode chegar ao GM — o jogador recebe o mesmo evento com `excerpt: ''`.
    const frames = new Map()
    for (const ws of sockets) {
      const entry = access.get(ws.sessionId)
      // Sessão some da tabela (ex.: retenção apagou a linha) = revogada.
      if (!entry || !entry.valid) {
        logEvent(
          'warn',
          {
            component: 'ws',
            user_id: ws.user?.id ?? null,
            campaign_id: event.campaignId,
            code: entry ? 'session_revoked' : 'session_missing',
          },
          'ws_access_revoked',
        )
        cleanupClient(ws)
        try {
          ws.close(4401, 'session_revoked')
        } catch {
          terminateQuietly(ws)
        }
        continue
      }
      if (entry.userId !== ws.user.id) continue
      if (!entry.role) continue
      if (event.visibility === 'gm' && entry.role !== 'gm') continue
      // AR-19/REV B1: fonte única da leitura do sussurro é `canReadEvent`
      // (events.js) — a MESMA matriz do filtro SQL do histórico. Só o par
      // (ator/destinatário) recebe; o papel GM não basta e um terceiro
      // nunca recebe o frame (privacidade no servidor).
      if (!canReadEvent(event, ws.user.id)) continue
      // Frame serializado no máximo UMA vez por papel (antes: por socket).
      const audience = entry.role === 'gm' ? 'gm' : 'player'
      let frame = frames.get(audience)
      if (frame === undefined) {
        frame = JSON.stringify({ type: 'event', event: redactHandoutForViewer(event, entry.role) })
        frames.set(audience, frame)
      }
      sendFrame(ws, frame)
    }
  }

  async function close() {
    const server = wss
    wss = null
    stopHeartbeat()
    // MEL-15/UX-07: derrubar a presença explícita antes dos terminates —
    // os clientes recebem o snapshot vazio do hub antes do socket cair.
    for (const campaignId of [...rooms.keys()]) {
      broadcastPresence(campaignId, '')
    }
    rooms.clear()
    for (const ws of clients) {
      if (ws.closeGraceTimer) clearTimeout(ws.closeGraceTimer)
      ws.cleanedUp = true
      terminateQuietly(ws)
    }
    clients.clear()
    if (!server) return
    for (const ws of server.clients) {
      terminateQuietly(ws)
    }
    await new Promise((resolve) => {
      let settled = false
      const finish = () => {
        if (settled) return
        settled = true
        resolve()
      }
      try {
        server.close(finish)
      } catch {
        finish()
      }
    })
  }

  function clientCount() {
    return clients.size
  }

  function stats() {
    return {
      clients: clients.size,
      rooms: rooms.size,
      droppedFrames: counters.droppedFrames,
      slowClosed: counters.slowClosed,
      heartbeatTimeouts: counters.heartbeatTimeouts,
      publishQueries: counters.publishQueries,
    }
  }

  // PU4: o despachante de Web Push consulta `presenceSnapshot(campaignId)`
  // para nao notificar quem esta com a mesa aberta (mesma fonte da presenca).
  return { attach, publish, close, clientCount, stats, presenceSnapshot }
}
