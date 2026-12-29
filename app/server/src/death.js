// Fase B (ADR-0013) — teste de morte (1d20 puro, CD 10) e marcacao manual
// do GM, 5e 2024 como convencao de mesa (ux\10 §3). Tudo numa transacao
// IMMEDIATE na rota: sheet_json + updated_at + linha em `rolls` (auditoria)
// + evento publico `death_save` (+ evento `hp` se hp.current mudou).
import { randomUUID } from 'node:crypto'
import { appendEvent, getEventById } from './events.js'
import { cryptoRng, rollExpression } from './dice.js'
import { deriveSheet } from './sheet-calc.js'
import { getCharacterSheet, saveCharacterSheet } from './sheets.js'
import { buildHpEventPayload } from './hp.js'

export const DEATH_SAVE_DC = 10

export class DeathError extends Error {
  constructor(code, message) {
    super(message ?? code)
    this.name = 'DeathError'
    this.code = code
  }
}

// Regra pura do teste: d20 em 1..20 sobre o estado hp/deathSaves atual.
// Devolve o novo estado e o `outcome` persistido no payload do evento.
export function applyDeathRoll(hp, d20) {
  const before = hp?.deathSaves ?? { successes: 0, failures: 0 }
  let current = Number(hp?.current ?? 0)
  let successes = Number(before.successes ?? 0)
  let failures = Number(before.failures ?? 0)
  let outcome

  if (d20 === 20) {
    current = 1
    successes = 0
    failures = 0
    outcome = 'critical_success'
  } else if (d20 === 1) {
    failures = Math.min(3, failures + 2)
    outcome = failures >= 3 ? 'dead' : 'critical_failure'
  } else if (d20 >= 10) {
    successes = Math.min(3, successes + 1)
    outcome = successes >= 3 ? 'stable' : 'success'
  } else {
    failures = Math.min(3, failures + 1)
    outcome = failures >= 3 ? 'dead' : 'failure'
  }

  const deathState =
    current > 0 ? 'conscious' : failures >= 3 ? 'dead' : successes >= 3 ? 'stable' : 'dying'
  return { current, successes, failures, outcome, deathState }
}

// Regra pura da marcacao manual do GM.
export function applyManualMark(hp, mark) {
  let current = Number(hp?.current ?? 0)
  const before = hp?.deathSaves ?? { successes: 0, failures: 0 }
  let successes = Number(before.successes ?? 0)
  let failures = Number(before.failures ?? 0)

  if (mark === 'success') {
    successes = Math.min(3, successes + 1)
  } else if (mark === 'failure') {
    failures = Math.min(3, failures + 1)
  } else if (mark === 'stable') {
    successes = 3
  } else if (mark === 'dead') {
    failures = 3
    current = 0
  } else if (mark === 'dying') {
    successes = 0
    failures = 0
  } else {
    throw new DeathError('INVALID_MARK')
  }
  return { current, successes, failures }
}

export function manualMarkRequiresZeroHp(mark) {
  return mark !== 'dead'
}

function findDeathSaveEvent(db, { campaignId, actorUserId, requestId }) {
  if (!requestId) return null
  const row = db
    .prepare(
      `SELECT id FROM events
       WHERE campaign_id = ? AND actor_user_id = ? AND type = 'death_save' AND request_id = ?
       ORDER BY id ASC LIMIT 1`,
    )
    .get(campaignId, actorUserId, requestId)
  return row ? getEventById(db, row.id) : null
}

function findHpEventForRequest(db, { campaignId, actorUserId, requestId }) {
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

function rollDtoFor(db, rollId) {
  if (!rollId) return null
  const row = db
    .prepare('SELECT id, expression, result_json AS resultJson FROM rolls WHERE id = ?')
    .get(rollId)
  if (!row) return null
  return {
    id: row.id,
    expression: row.expression,
    result: JSON.parse(row.resultJson),
    dc: DEATH_SAVE_DC,
  }
}

function deathSaveRetry(db, { campaignId, actorUserId, requestId }) {
  const event = findDeathSaveEvent(db, { campaignId, actorUserId, requestId })
  if (!event) return null
  return {
    roll: rollDtoFor(db, event.payload?.rollId),
    event,
    hpEvent: findHpEventForRequest(db, { campaignId, actorUserId, requestId }),
  }
}

function assertCombatantInActiveCombat(db, campaignId, combatantId) {
  if (!combatantId) return
  const row = db
    .prepare(
      `SELECT cb.id FROM combatants cb
       JOIN combat_sessions cs ON cs.id = cb.combat_session_id
       WHERE cb.id = ? AND cs.campaign_id = ? AND cs.status = 'active'`,
    )
    .get(combatantId, campaignId)
  if (!row) throw new DeathError('INVALID_COMBATANT')
}

export function isDying(sheet) {
  const derived = deriveSheet(sheet)
  return sheet.hp.current === 0 && derived.hp?.deathState === 'dying'
}

// Executa o teste de morte dentro de uma transacao ja aberta pela rota.
export function rollDeathSave(
  db,
  { campaignId, character, actorUserId, combatantId = null, requestId = null, rng, now = new Date() } = {},
) {
  if (requestId) {
    const retry = deathSaveRetry(db, { campaignId, actorUserId, requestId })
    if (retry) {
      const current = getCharacterSheet(db, character.id)
      return {
        character: current.character,
        sheet: current.sheet,
        derived: deriveSheet(current.sheet),
        ...retry,
        replayed: true,
      }
    }
  }

  assertCombatantInActiveCombat(db, campaignId, combatantId)

  const record = getCharacterSheet(db, character.id)
  if (!record) throw new DeathError('NOT_FOUND')
  if (!isDying(record.sheet)) throw new DeathError('NOT_DYING')
  const beforeCurrent = record.sheet.hp.current

  const result = rollExpression('1d20', { rng: rng ?? cryptoRng })
  const d20 = result.total
  const applied = applyDeathRoll(record.sheet.hp, d20)
  const updated = saveCharacterSheet(db, character.id, {
    ...record.sheet,
    hp: {
      ...record.sheet.hp,
      current: applied.current,
      deathSaves: { successes: applied.successes, failures: applied.failures },
    },
  })
  const derived = deriveSheet(updated.sheet)
  const rollId = randomUUID()
  const createdAt = now.toISOString()

  const payload = {
    characterId: character.id,
    characterName: character.name,
    ...(combatantId ? { combatantId } : {}),
    rollId,
    d20,
    outcome: applied.outcome,
    successes: applied.successes,
    failures: applied.failures,
    deathState: derived.hp?.deathState ?? applied.deathState,
    manual: false,
    ...(requestId ? { requestId } : {}),
  }
  const event = appendEvent(db, {
    campaignId,
    type: 'death_save',
    visibility: 'public',
    actorUserId,
    payload,
    requestId,
    now,
  })
  db.prepare(
    `INSERT INTO rolls (id, campaign_id, user_id, expression, result_json, visibility, request_id, event_id, created_at)
     VALUES (?, ?, ?, '1d20', ?, 'public', ?, ?, ?)`,
  ).run(rollId, campaignId, actorUserId, JSON.stringify(result), requestId, event.id, createdAt)

  let hpEvent = null
  if (updated.sheet.hp.current !== beforeCurrent) {
    hpEvent = appendEvent(db, {
      campaignId,
      type: 'hp',
      visibility: 'public',
      actorUserId,
      payload: buildHpEventPayload({
        character: updated.character,
        sheet: updated.sheet,
        derived,
        before: beforeCurrent,
        after: updated.sheet.hp.current,
        cause: 'death_save',
        requestId,
      }),
      requestId,
      now,
    })
  }

  return {
    character: updated.character,
    sheet: updated.sheet,
    derived,
    roll: {
      id: rollId,
      expression: '1d20',
      result,
      dc: DEATH_SAVE_DC,
    },
    event,
    hpEvent,
    replayed: false,
  }
}

// Marcacao manual do GM (`mark` em success|failure|stable|dead|dying).
export function markDeathState(
  db,
  {
    campaignId,
    character,
    actorUserId,
    mark,
    reason = null,
    requestId = null,
    now = new Date(),
  } = {},
) {
  if (requestId) {
    const event = findDeathSaveEvent(db, { campaignId, actorUserId, requestId })
    if (event) {
      const current = getCharacterSheet(db, character.id)
      return {
        character: current.character,
        sheet: current.sheet,
        derived: deriveSheet(current.sheet),
        event,
        replayed: true,
      }
    }
  }

  const record = getCharacterSheet(db, character.id)
  if (!record) throw new DeathError('NOT_FOUND')
  if (manualMarkRequiresZeroHp(mark) && record.sheet.hp.current !== 0) {
    throw new DeathError('NOT_DYING')
  }
  const applied = applyManualMark(record.sheet.hp, mark)
  const updated = saveCharacterSheet(db, character.id, {
    ...record.sheet,
    hp: {
      ...record.sheet.hp,
      current: applied.current,
      deathSaves: { successes: applied.successes, failures: applied.failures },
    },
  })
  const derived = deriveSheet(updated.sheet)
  const event = appendEvent(db, {
    campaignId,
    type: 'death_save',
    visibility: 'public',
    actorUserId,
    payload: {
      characterId: character.id,
      characterName: character.name,
      rollId: null,
      d20: null,
      outcome: 'manual',
      mark,
      successes: applied.successes,
      failures: applied.failures,
      deathState: derived.hp?.deathState ?? null,
      manual: true,
      byUserId: actorUserId,
      ...(reason ? { reason } : {}),
      ...(requestId ? { requestId } : {}),
    },
    requestId,
    now,
  })
  return {
    character: updated.character,
    sheet: updated.sheet,
    derived,
    event,
    replayed: false,
  }
}
