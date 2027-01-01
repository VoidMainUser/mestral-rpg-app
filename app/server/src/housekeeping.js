// BE-06 (MEL-21) · Higiene de dados: expurgo de sessões revogadas/expiradas
// e poda de eventos segundo TTL/contadores configuráveis. Substitui o antigo
// "nada é apagado": antes, sessões revogadas ficavam para sempre (51 linhas
// para 50 criadas + 20 revogadas) e `events` crescia sem política.
//
// Princípios:
// - Poda de `events` é OPT-IN (EVENT_RETENTION_DAYS=0 e
//   EVENT_RETENTION_MAX_PER_CAMPAIGN=0 por padrão): atualizar não muda o
//   histórico de ninguém sem o operador pedir.
// - `sessions` tem retenção ligada por padrão (7 dias após revogar/expirar):
//   é lixo operacional, não dado de mesa.
// - Tudo roda numa transação; `messages`/`rolls` legados (duplicatas da era
//   pré-MEL-21, ver docs/higiene-dados-mel21.md) são podados junto para não
//   ficarem órfãos quando o evento some.
const DAY_MS = 86400000
import { purgeAuthTokens } from './auth-tokens.js'

function toMs(now) {
  if (now instanceof Date) return now.getTime()
  const parsed = Date.parse(now)
  return Number.isFinite(parsed) ? parsed : Date.now()
}

function safeDays(value, fallback) {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback
}

// PU4 (Web Push) + REV24-04: assinaturas revogadas ficam retidas
// `retentionDays` (padrão 7) para o cliente distinguir "revogado" de
// "ausente" em GET /api/push/status; depois disso a linha sai (vira ausente e
// o aparelho re-sincroniza). Assinatura ativa nunca é tocada. 0 = expurgo
// imediato.
export function purgePushSubscriptions(db, { now = new Date(), retentionDays = 7 } = {}) {
  const days = safeDays(retentionDays, 7)
  const cutoff = new Date(toMs(now) - days * DAY_MS).toISOString()
  const result = db
    .prepare('DELETE FROM push_subscriptions WHERE revoked_at IS NOT NULL AND revoked_at <= ?')
    .run(cutoff)
  return result.changes
}

// Remove sessões revogadas há mais de `retentionDays` e sessões expiradas há
// mais de `retentionDays`. Sessão ativa e dentro do TTL nunca é tocada.
export function purgeSessions(db, { now = new Date(), retentionDays = 7 } = {}) {
  const days = safeDays(retentionDays, 7)
  const cutoff = new Date(toMs(now) - days * DAY_MS).toISOString()
  const result = db
    .prepare(
      `DELETE FROM sessions
        WHERE (revoked_at IS NOT NULL AND revoked_at <= ?)
           OR (expires_at <= ?)`,
    )
    .run(cutoff, cutoff)
  return result.changes
}

// Poda `events` por idade (retentionDays > 0) e/ou por teto de eventos por
// campanha (maxPerCampaign > 0, mantém os N mais recentes por id). Devolve os
// contadores do que foi removido. `messages`/`rolls` legados seguem o mesmo
// recorte para não sobrar cópia sem evento.
export function pruneEvents(db, { now = new Date(), retentionDays = 0, maxPerCampaign = 0 } = {}) {
  const days = safeDays(retentionDays, 0)
  const cap = Math.trunc(safeDays(maxPerCampaign, 0))
  let eventsPruned = 0
  let messagesPruned = 0
  let rollsPruned = 0

  const run = db.transaction(() => {
    if (days > 0) {
      const cutoff = new Date(toMs(now) - days * DAY_MS).toISOString()
      // Filhas legadas primeiro (FK event_id ON DELETE SET NULL): apaga as
      // que apontam para eventos que vão sumir e as órfãs antigas.
      messagesPruned += db
        .prepare(
          `DELETE FROM messages
            WHERE event_id IN (SELECT id FROM events WHERE created_at < ?)
               OR created_at < ?`,
        )
        .run(cutoff, cutoff).changes
      rollsPruned += db
        .prepare(
          `DELETE FROM rolls
            WHERE event_id IN (SELECT id FROM events WHERE created_at < ?)
               OR created_at < ?`,
        )
        .run(cutoff, cutoff).changes
      eventsPruned += db.prepare('DELETE FROM events WHERE created_at < ?').run(cutoff).changes
    }

    if (cap > 0) {
      const campaignIds = db
        .prepare('SELECT id FROM campaigns ORDER BY id')
        .all()
        .map((row) => row.id)
      const findCutoff = db.prepare(
        'SELECT id FROM events WHERE campaign_id = ? ORDER BY id DESC LIMIT 1 OFFSET ?',
      )
      const deleteMessages = db.prepare(
        'DELETE FROM messages WHERE event_id IN (SELECT id FROM events WHERE campaign_id = ? AND id < ?)',
      )
      const deleteRolls = db.prepare(
        'DELETE FROM rolls WHERE event_id IN (SELECT id FROM events WHERE campaign_id = ? AND id < ?)',
      )
      const deleteEvents = db.prepare(
        'DELETE FROM events WHERE campaign_id = ? AND id < ?',
      )
      for (const campaignId of campaignIds) {
        const boundary = findCutoff.get(campaignId, cap - 1)
        if (!boundary) continue
        messagesPruned += deleteMessages.run(campaignId, boundary.id).changes
        rollsPruned += deleteRolls.run(campaignId, boundary.id).changes
        eventsPruned += deleteEvents.run(campaignId, boundary.id).changes
      }
    }
  })
  run.immediate()

  return { eventsPruned, messagesPruned, rollsPruned }
}

// SEC B-03 (MEL-24): retenção do sussurro em repouso. O corpo do sussurro
// vive só no payload do evento `whisper` (AR-19/REV B11) e, sem isto, ficava
// para sempre no SQLite/backup. Diferente da poda geral de `events` (opt-in
// em EVENT_RETENTION_DAYS=0), o sussurro tem TTL LIGADO por padrão
// (WHISPER_RETENTION_DAYS=30; 0 desliga). Apaga o evento `visibility='whisper'`
// mais antigo que o cutoff e também linhas legadas de `messages` ligadas a
// ele (pré-MEL-21), antes do DELETE (FK event_id ON DELETE SET NULL). Não toca
// evento público/gm nem sussurro dentro do TTL.
export function pruneWhispers(db, { now = new Date(), retentionDays = 30 } = {}) {
  const days = safeDays(retentionDays, 30)
  if (days <= 0) return 0
  const cutoff = new Date(toMs(now) - days * DAY_MS).toISOString()
  let whispersPruned = 0
  const run = db.transaction(() => {
    db.prepare(
      `DELETE FROM messages
        WHERE event_id IN (
          SELECT id FROM events WHERE visibility = 'whisper' AND created_at < ?
        )`,
    ).run(cutoff)
    whispersPruned = db
      .prepare("DELETE FROM events WHERE visibility = 'whisper' AND created_at < ?")
      .run(cutoff).changes
  })
  run.immediate()
  return whispersPruned
}

export function runHousekeeping(db, config = {}, { now = new Date() } = {}) {
  const sessionsPurged = purgeSessions(db, {
    now,
    retentionDays: config.sessionRetentionDays ?? 7,
  })
  const pruned = pruneEvents(db, {
    now,
    retentionDays: config.eventRetentionDays ?? 0,
    maxPerCampaign: config.eventRetentionMaxPerCampaign ?? 0,
  })
  const whispersPruned = pruneWhispers(db, {
    now,
    retentionDays: config.whisperRetentionDays ?? 30,
  })
  // Auth v2: tokens de e-mail (verificação/reset) expirados há mais de 7 dias
  // (ou já usados/revogados antigos) são lixo operacional — sem PII.
  const tokensPurged = purgeAuthTokens(db, { now, retentionDays: 7 })
  // PU4: assinaturas de push revogadas (retidas 7 dias para o cliente ver
  // `revogado:true` em /api/push/status; depois viram "ausente").
  const pushSubscriptionsPurged = purgePushSubscriptions(db, {
    now,
    retentionDays: config.pushRetentionDays ?? 7,
  })
  return {
    sessionsPurged,
    ...pruned,
    whispersPruned,
    tokensPurged,
    pushSubscriptionsPurged,
  }
}

// Agendador interno: uma passada no boot + timer (unref, não segura o
// processo) a cada `housekeepingIntervalMinutes` (0 desliga o timer).
// Falha de higiene nunca derruba o servidor: loga `housekeeping_failed`.
export function startHousekeeping(db, config = {}, { logger = null } = {}) {
  let stopped = false
  let timer = null

  function run(now = new Date()) {
    if (stopped || !db?.open) return null
    try {
      const counts = runHousekeeping(db, config, { now })
      logger?.info?.({ ...counts }, 'housekeeping')
      return counts
    } catch (error) {
      try {
        logger?.error?.(
          { err: { name: error?.name ?? 'Error', message: error?.message ?? String(error) } },
          'housekeeping_failed',
        )
      } catch {
        // log nunca derruba a higiene
      }
      return null
    }
  }

  run()
  const intervalMinutes = safeDays(config.housekeepingIntervalMinutes, 60)
  if (intervalMinutes > 0) {
    timer = setInterval(() => run(), intervalMinutes * 60000)
    timer.unref?.()
  }

  return {
    run,
    stop() {
      stopped = true
      if (timer) {
        clearInterval(timer)
        timer = null
      }
    },
  }
}
