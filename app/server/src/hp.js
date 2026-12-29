// Fase B (ADR-0013) — operacoes de dano, cura e PV temporario (5e 2024)
// no servidor. A regra pura e aplicada em `applyHpOperation`; a persistencia
// (sheet_json + updated_at + evento `hp` estendido) roda numa transacao
// IMMEDIATE na rota POST .../hp.
//
// Regras (contrato-api.md §3.2; ux\10 §3):
// - `temp`: substitui hp.temp (nao soma); nao muda current nem contadores.
// - `damage`: absorve temp; o restante vai para current (min. 0).
//   - before > 0 e current === 0: se o excedente (dano - before) >= max ->
//     morte imediata (failures = 3, state dead); senao, `dying` com
//     contadores intactos (primeiro evento 0/0).
//   - before === 0 e dano > 0: 1 falha (2 se critico), exceto dano >= max
//     (excedente) -> failures = 3 (morte imediata); dano em `estavel` zera
//     successes (volta a `dying` e conta falha). 3 falhas -> dead.
// - `heal`: current = min(max, current + amount); current > 0 zera os
//   contadores e volta a `conscious`.
// `amount = 0` e rejeitado na rota com 400 invalid_input (contrato §3.2).
import { appendEvent, getEventById } from './events.js'
import { deriveSheet } from './sheet-calc.js'
import { normalizeSheet } from './sheet-schema.js'
import { getCharacterSheet, saveCharacterSheet } from './sheets.js'

export class HpError extends Error {
  constructor(code, message) {
    super(message ?? code)
    this.name = 'HpError'
    this.code = code
  }
}

export function buildHpEventPayload({
  character,
  sheet,
  derived,
  before,
  after,
  cause,
  note = null,
  requestId = null,
}) {
  const payload = {
    action: 'hp_changed',
    characterId: character.id,
    characterName: character.name,
    before,
    after,
    max: derived?.hp?.max?.value ?? null,
    deathState: derived?.hp?.deathState ?? null,
    deathSaves: {
      successes: sheet?.hp?.deathSaves?.successes ?? 0,
      failures: sheet?.hp?.deathSaves?.failures ?? 0,
    },
    cause,
  }
  if (note) payload.note = note
  if (requestId) payload.requestId = requestId
  return payload
}

// Regra pura. Recebe `hp` da ficha (current/temp/deathSaves) e `max` efetivo
// (derivado). Devolve o novo estado { current, temp, successes, failures,
// instantDeath }.
export function applyHpOperation(hp, { op, amount, critical = false, max = 0 } = {}) {
  const current = Number(hp?.current ?? 0)
  const temp = Number(hp?.temp ?? 0)
  const successes = Number(hp?.deathSaves?.successes ?? 0)
  const failures = Number(hp?.deathSaves?.failures ?? 0)
  const effectiveMax = Number.isFinite(max) && max > 0 ? max : 0

  if (op === 'temp') {
    return {
      current,
      temp: amount,
      successes,
      failures,
      instantDeath: false,
    }
  }

  if (op === 'heal') {
    const healed = Math.min(effectiveMax, current + amount)
    if (healed > 0) {
      return { current: healed, temp, successes: 0, failures: 0, instantDeath: false }
    }
    return { current: healed, temp, successes, failures, instantDeath: false }
  }

  if (op === 'damage') {
    const absorb = Math.min(temp, amount)
    const newTemp = temp - absorb
    const dano = amount - absorb
    const before = current
    const after = Math.max(0, before - dano)
    let nextSuccesses = successes
    let nextFailures = failures
    let instantDeath = false

    if (before > 0 && after === 0) {
      const leftover = dano - before
      if (effectiveMax > 0 && leftover >= effectiveMax) {
        nextFailures = 3
        instantDeath = true
      } else {
        // Caiu agora: volta a `dying` com contadores intactos (nao estava estavel)
        nextSuccesses = 0
      }
    } else if (before === 0 && dano > 0) {
      if (effectiveMax > 0 && dano >= effectiveMax) {
        nextFailures = 3
        instantDeath = true
      } else {
        // Dano em `estavel` tira a estabilidade; conta falha (2 se critico)
        nextSuccesses = 0
        nextFailures = Math.min(3, nextFailures + (critical ? 2 : 1))
      }
    }

    return {
      current: after,
      temp: newTemp,
      successes: nextSuccesses,
      failures: nextFailures,
      instantDeath,
    }
  }

  throw new HpError('INVALID_OPERATION')
}

export function findHpEventByRequest(db, { campaignId, actorUserId, requestId }) {
  if (!requestId) return null
  const row = db
    .prepare(
      `SELECT id FROM events
       WHERE campaign_id = ? AND actor_user_id = ? AND type = 'hp' AND request_id = ?
       ORDER BY id ASC LIMIT 1`,
    )
    .get(campaignId, actorUserId, requestId)
  return row ? getEventById(db, row.id) : null
}

// Persiste a operacao sobre a ficha (transacao IMMEDIATE feita pela rota) e
// devolve o estado atualizado + o evento `hp` gravado.
export function applyHpChange(
  db,
  { character, op, amount, critical = false, note = null, actorUserId, requestId = null, now = new Date() },
) {
  const record = getCharacterSheet(db, character.id)
  if (!record) throw new HpError('NOT_FOUND')
  const sheet = record.sheet
  const before = sheet.hp.current
  const derivedBefore = deriveSheet(sheet)
  const applied = applyHpOperation(sheet.hp, {
    op,
    amount,
    critical,
    max: derivedBefore.hp?.max?.value ?? 0,
  })
  const nextSheet = normalizeSheet({
    ...sheet,
    hp: {
      ...sheet.hp,
      current: applied.current,
      temp: applied.temp,
      deathSaves: { successes: applied.successes, failures: applied.failures },
    },
  })
  const updated = saveCharacterSheet(db, character.id, nextSheet)
  const derived = deriveSheet(updated.sheet)
  const event = appendEvent(db, {
    campaignId: character.campaignId,
    type: 'hp',
    visibility: 'public',
    actorUserId,
    payload: buildHpEventPayload({
      character: updated.character,
      sheet: updated.sheet,
      derived,
      before,
      after: updated.sheet.hp.current,
      cause: op,
      note,
      requestId,
    }),
    requestId,
    now,
  })
  return {
    character: updated.character,
    sheet: updated.sheet,
    derived,
    event,
  }
}

export const HP_CAUSES = Object.freeze(['damage', 'heal', 'temp', 'death_save', 'manual', 'sheet_save'])
