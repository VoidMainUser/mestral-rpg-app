import { redactHandoutForViewer } from './handout.js'

const EVENT_SELECT = `
  SELECT e.id, e.campaign_id AS campaignId, e.type, e.visibility,
         e.actor_user_id AS actorUserId, u.name AS actorName,
         e.payload_json AS payloadJson, e.created_at AS createdAt
  FROM events e
  LEFT JOIN users u ON u.id = e.actor_user_id
`

function toEvent(row) {
  return {
    id: Number(row.id),
    campaignId: row.campaignId,
    type: row.type,
    visibility: row.visibility,
    actor: { id: row.actorUserId ?? null, name: row.actorName ?? '' },
    payload: JSON.parse(row.payloadJson),
    createdAt: row.createdAt,
  }
}

export function getEventById(db, id) {
  const numericId = Number(id)
  if (!Number.isInteger(numericId)) return null
  const row = db.prepare(`${EVENT_SELECT} WHERE e.id = ?`).get(numericId)
  return row ? toEvent(row) : null
}

// MEL-21 (ARQ-04/BE-12/BE-14): duas colunas derivadas do payload, indexadas,
// para o filtro e o dedupe não dependerem de `json_extract` em varredura:
// - `recipient_user_id`: destinatário do sussurro (só `visibility='whisper'`),
//   alimenta o filtro de `listEvents` (ver `whisperFilter` abaixo);
// - `request_id`: id da tentativa (MEL-19/FE-11) de `message`/`whisper`,
//   alimenta o retry idempotente sem `messages` nem `json_extract`.
// O payload continua sendo a fonte do DTO; a coluna é derivada na escrita
// (e backfilled pela migração 011). Parâmetro explícito vence o payload.
function derivedRecipientUserId(visibility, payload) {
  if (visibility !== 'whisper') return null
  const value = payload?.recipientUserId
  return typeof value === 'string' && value !== '' ? value : null
}

function derivedRequestId(type, payload, explicit) {
  if (typeof explicit === 'string' && explicit !== '') return explicit
  if (type !== 'message' && type !== 'whisper') return null
  const value = payload?.requestId
  return typeof value === 'string' && value !== '' ? value : null
}

export function appendEvent(db, {
  campaignId,
  type,
  visibility = 'public',
  actorUserId = null,
  payload = {},
  requestId = null,
  now = new Date(),
}) {
  const createdAt = (now instanceof Date ? now : new Date(now)).toISOString()
  const safePayload = payload ?? {}
  const result = db
    .prepare(
      `INSERT INTO events (
         campaign_id, type, visibility, actor_user_id, payload_json, created_at,
         recipient_user_id, request_id
       )
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      campaignId,
      type,
      visibility,
      actorUserId ?? null,
      JSON.stringify(safePayload),
      createdAt,
      derivedRecipientUserId(visibility, safePayload),
      derivedRequestId(type, safePayload, requestId),
    )
  return getEventById(db, Number(result.lastInsertRowid))
}

// AR-8/B2 (parecer UX #7): o sussurro é o único evento cuja leitura depende
// do PAR (ator, destinatário). A visibilidade `whisper` carrega o
// `recipientUserId` no payload; só o ator e o destinatário leem o evento —
// o GM "vê tudo" não vale aqui (terceiro GM não lê sussurro alheio).
//
// AR-19/REV B1 + SEC B-05: ESTA função é a fonte única da regra de leitura
// de UM evento já carregado (o histórico a aplica em SQL — `whisperFilter`
// em `listEvents` abaixo — com a MESMA matriz ator/destinatário; o WS a
// consome direto em `publish`). Não reimplementar a comparação inline em
// outro lugar sem passar por aqui.
//
// SEC B-05 (risco ACEITO, documentado): `listEvents` devolve ids globais
// crescentes e `lastSeq` = último id VISÍVEL. Quem tem membership infere,
// pela lacuna entre ids visíveis, a EXISTÊNCIA e o timing de eventos
// invisíveis (sussurro de outro par, rolagem `gm`) — nunca conteúdo nem
// participantes. Aceito porque: (a) o cursor `after`/`lastSeq` é o
// contrato estável de paginação/reconexão do cliente (`appendEvent` por
// id); (b) um cursor opaco por audiência exigiria seq por campanha/
// audiência e quebraria esse contrato — fora do escopo sem migração;
// (c) a inferência já existia para rolagem `gm` antes do sussurro.
// Backlog: se o oráculo incomodar, trocar `id`/`lastSeq` por cursor opaco
// (ex.: seq por campanha reembalada na borda) — mudança de contrato.
export function canReadEvent(event, userId) {
  if (!event || !userId) return false
  if (event.visibility === 'whisper') {
    return (
      event.actor?.id === userId ||
      event.payload?.recipientUserId === userId
    )
  }
  return true
}

// BE-03/ARQ-01: o contrato de páginas do feed tem dois modos.
// - Padrão (`tail` falso): `after`/`limit` crescente — paginação histórica
//   (a crônica percorre o histórico inteiro por aqui). Resposta EXATA
//   `{ events, lastSeq }` em ordem cronológica, sem campos novos.
// - Cauda (`tail: true`): devolve os `limit` eventos VISÍVEIS MAIS NOVOS
//   (mais antigos primeiro na resposta, para o Timeline), `lastSeq` = o
//   mais novo visível (0 se nenhum) e `hasMore` = existe histórico visível
//   mais antigo antes do primeiro devolvido. A Sala abre direto no
//   presente mesmo em campanha longa.
// Os filtros de papel/sussurro (`visibilityFilter`/`whisperFilter`) são os
// MESMOS nos dois modos — a cauda não pode vazar rolagem `gm` nem sussurro
// de terceiros só porque mudou a direção do ORDER BY.
export function listEvents(db, { campaignId, after = 0, limit = 100, tail = false, role = 'player', userId = null } = {}) {
  const parsedAfter = Number(after)
  const safeAfter = Number.isFinite(parsedAfter) ? Math.max(0, Math.trunc(parsedAfter)) : 0
  const parsedLimit = Number(limit)
  const safeLimit = Number.isFinite(parsedLimit)
    ? Math.min(200, Math.max(1, Math.trunc(parsedLimit)))
    : 100

  // Sem userId (chamadas legadas/testes), comportamento anterior: GM vê
  // tudo menos o whisper de terceiros; jogador só o público. Com userId,
  // o filtro é exato por participante (whisper: ator ou destinatário).
  // O sussurro NÃO passa pelo filtro de papel acima — jogador participante
  // lê o seu par mesmo com visibility != 'public'.
  const visibilityFilter = role === 'gm'
    ? ''
    : ` AND (e.visibility = 'public' OR e.visibility = 'whisper')`
  // BE-12/ARQ-04 (MEL-21): o par do sussurro vem da coluna indexada
  // `recipient_user_id` (migração 011), derivada do payload no appendEvent —
  // o WHERE deixa de chamar json_extract em cada linha candidata. Mesma
  // matriz ator/destinatário de `canReadEvent` (fonte única da regra).
  const whisperFilter = userId
    ? ` AND (e.visibility != 'whisper' OR e.actor_user_id = ? OR e.recipient_user_id = ?)`
    : ` AND (e.visibility != 'whisper' OR e.actor_user_id IS NULL)`

  // REV B8 (ADR-0011/MEL-42): o trecho de handout de nota `gm_only` só chega
  // ao GM — a mesma projeção por papel vale para os dois modos de página
  // (histórico e cauda) e o WS aplica `redactHandoutForViewer` no publish.
  const visibleEvent = (row) => redactHandoutForViewer(toEvent(row), role)

  if (tail) {
    // Pede limit+1 para saber se existe algo visível mais antigo que a
    // página (hasMore) sem uma segunda contagem.
    const tailParams = userId
      ? [campaignId, userId, userId, safeLimit + 1]
      : [campaignId, safeLimit + 1]
    const rows = db
      .prepare(
        `${EVENT_SELECT}
         WHERE e.campaign_id = ?${visibilityFilter}${whisperFilter}
         ORDER BY e.id DESC
         LIMIT ?`,
      )
      .all(...tailParams)
    const hasMore = rows.length > safeLimit
    const page = rows.slice(0, safeLimit).reverse()
    const events = page.map(visibleEvent)
    const lastSeq = events.length > 0 ? events[events.length - 1].id : 0
    return { events, lastSeq, hasMore }
  }

  const params = userId
    ? [campaignId, safeAfter, userId, userId, safeLimit]
    : [campaignId, safeAfter, safeLimit]
  const rows = db
    .prepare(
      `${EVENT_SELECT}
       WHERE e.campaign_id = ? AND e.id > ?${visibilityFilter}${whisperFilter}
       ORDER BY e.id ASC
       LIMIT ?`,
    )
    .all(...params)

  const events = rows.map(visibleEvent)
  const lastSeq = events.length > 0 ? events[events.length - 1].id : safeAfter
  return { events, lastSeq }
}
