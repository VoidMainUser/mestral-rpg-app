import { randomUUID } from 'node:crypto'
import { nextTimestamp } from './concurrency.js'
import { deriveSheet } from './sheet-calc.js'
import { rollExpression } from './dice.js'
import { normalizeSheet } from './sheet-schema.js'
import { CONDITIONS } from './srd2024.js'

export const COMBAT_EVENT_TYPE = 'combat'

export class CombatError extends Error {
  constructor(code) {
    super(code)
    this.name = 'CombatError'
    this.code = code
  }
}

const COMBAT_SELECT = `
  SELECT id, campaign_id AS campaignId, title, status, round,
         current_turn AS currentTurn, created_by AS createdBy,
         created_at AS createdAt, updated_at AS updatedAt, ended_at AS endedAt
  FROM combat_sessions
`

function toTimestamp(now) {
  return (now instanceof Date ? now : new Date(now)).toISOString()
}

// AR-10/C1 (B2): vínculo opcional combatente↔personagem (`character_id`,
// migração 007). PV/CA/condições NÃO são copiados: derivam da ficha a cada
// leitura (`characters.sheet_json` -> `deriveSheet`), então atualizar a ficha
// reflete no tracker na próxima leitura e no próximo `GET /combat` — sem
// escrita cruzada (a ficha salva PV próprios; o tracker não tem campo de PV).
// O dono (`ownerUserId`) sustenta o selo "Sua vez" no cliente; nenhum dado da
// ficha trafega além de PV/CA/condições derivados (docs/combat-link-ar10.md).
function finiteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function linkedSheetSummary(db, characterId) {
  if (!characterId) return null
  const row = db
    .prepare(
      `SELECT c.id, c.campaign_id AS campaignId, c.owner_user_id AS ownerUserId,
              c.name, c.sheet_json AS sheetJson
       FROM characters c
       WHERE c.id = ?`,
    )
    .get(characterId)
  if (!row) return null
  const normalized = normalizeSheet(row.sheetJson)
  const derived = deriveSheet(normalized)
  const hp = derived.hp ?? {}
  const conditions = Array.isArray(derived.conditions)
    ? derived.conditions
        .filter(
          (condition) =>
            condition &&
            typeof condition.id === 'string' &&
            typeof condition.label === 'string',
        )
        .map((condition) => ({ id: condition.id, label: condition.label }))
    : []
  return {
    characterId: row.id,
    campaignId: row.campaignId,
    ownerUserId: row.ownerUserId,
    characterName: row.name,
    ac: finiteNumber(derived.ac?.value),
    hp: {
      current: finiteNumber(hp.current) ?? 0,
      max: finiteNumber(hp.max?.value) ?? 0,
      temp: finiteNumber(hp.temp) ?? 0,
    },
    // Fase B (ADR-0013): morte derivada da ficha — nada copiado para combatants
    deathState: hp.deathState ?? null,
    deathSaves: {
      successes: finiteNumber(normalized.hp?.deathSaves?.successes) ?? 0,
      failures: finiteNumber(normalized.hp?.deathSaves?.failures) ?? 0,
    },
    conditions,
  }
}

// Personagem elegível ao vínculo: existe e pertence À MESMA campanha do
// combate. Personagem de outra campanha é "não encontrado" (não vaza nada
// sobre fichas alheias) — mesmo espírito do GET de ficha entre mesas.
function resolveLinkedCharacter(db, campaignId, characterId) {
  if (characterId === null || characterId === undefined) return null
  const row = db
    .prepare('SELECT id, campaign_id AS campaignId, name FROM characters WHERE id = ?')
    .get(characterId)
  if (!row || row.campaignId !== campaignId) throw new CombatError('CHARACTER_NOT_FOUND')
  return row
}

// AR-12/C3 (B4): condições do TRACKER por combatente (tabela
// `combat_conditions`, migração 008) — separadas de propósito do
// `linked.conditions` da ficha (AR-10): a ficha é a fonte dela; o tracker é
// a mesa. Um combatente vinculado pode ter as duas listas ao mesmo tempo
// (a UI mostra as duas, com origens distintas). O catálogo é o FIXO do
// sistema (`CONDITIONS` de srd2024.js: id + rótulo pt-BR + sumário de
// efeito); rótulo/sumário são gravados como snapshot na aplicação.
// `conditions` viaja em TODOS os combatentes (lista vazia sem condição),
// para o cliente nunca precisar adivinhar ausência.
const CONDITION_BY_ID = new Map(CONDITIONS.map((condition) => [condition.id, condition]))

function listCombatConditions(db, combatantId) {
  return db
    .prepare(
      `SELECT condition_id AS conditionId, label, summary, level, duration,
              created_at AS createdAt, updated_at AS updatedAt
       FROM combat_conditions
       WHERE combatant_id = ?
       ORDER BY created_at ASC, condition_id ASC`,
    )
    .all(combatantId)
}

function withCombatConditions(db, row) {
  const linked = row.characterId ? linkedSheetSummary(db, row.characterId) : null
  const base = linked ? { ...row, linked } : row
  return {
    ...base,
    // Fase B (ADR-0013): atalho derivado; null para combatente avulso
    deathState: linked?.deathState ?? null,
    conditions: listCombatConditions(db, row.id),
  }
}

function listCombatants(db, combatId) {
  return db
    .prepare(
      `SELECT id, name, initiative, position, character_id AS characterId
       FROM combatants
       WHERE combat_session_id = ?
       ORDER BY initiative DESC, position ASC, id ASC`,
    )
    .all(combatId)
    .map((row) => withCombatConditions(db, row))
}

function getCombatRow(db, id) {
  return db.prepare(`${COMBAT_SELECT} WHERE id = ?`).get(id) ?? null
}

function getActiveRow(db, campaignId) {
  return (
    db.prepare(`${COMBAT_SELECT} WHERE campaign_id = ? AND status = 'active'`).get(campaignId) ??
    null
  )
}

function requireActiveRow(db, campaignId) {
  const row = getActiveRow(db, campaignId)
  if (!row) throw new CombatError('NO_ACTIVE_COMBAT')
  return row
}

function toCombat(db, row) {
  const combatants = listCombatants(db, row.id)
  const maxTurn = Math.max(0, combatants.length - 1)
  const currentTurn = Math.min(Math.max(row.currentTurn, 0), maxTurn)
  return {
    id: row.id,
    campaignId: row.campaignId,
    title: row.title,
    status: row.status,
    round: row.round,
    currentTurn,
    currentCombatantId: combatants[currentTurn]?.id ?? null,
    combatants,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    endedAt: row.endedAt ?? null,
  }
}

function getCombatant(db, combatId, combatantId) {
  const row =
    db
      .prepare(
        `SELECT id, name, initiative, position, character_id AS characterId
         FROM combatants
         WHERE combat_session_id = ? AND id = ?`,
      )
      .get(combatId, combatantId) ?? null
  if (!row) return null
  return withCombatConditions(db, row)
}

function currentTurnFor(db, combatId, currentId) {
  if (!currentId) return 0
  const combatants = listCombatants(db, combatId)
  const index = combatants.findIndex((row) => row.id === currentId)
  return index === -1 ? 0 : index
}

export function getActiveCombat(db, campaignId) {
  const row = getActiveRow(db, campaignId)
  return row ? toCombat(db, row) : null
}

// AR-11/C2 (B3): modificador de iniciativa derivado da ficha (mesma fonte
// de `linkedSheetSummary`: `sheet_json` -> `deriveSheet`). Sem vínculo
// válido ou sem valor finito, null — o chamador decide (manual fica fora
// do lote). O modificador é clampado à faixa da coluna (1d20+mod cabe em
// -99..999 com folga) para nunca estourar o CHECK.
function derivedInitiativeModifier(db, characterId) {
  if (!characterId) return null
  const row = db
    .prepare('SELECT sheet_json AS sheetJson FROM characters WHERE id = ?')
    .get(characterId)
  if (!row) return null
  const value = deriveSheet(normalizeSheet(row.sheetJson))?.initiative?.value
  if (typeof value !== 'number' || !Number.isFinite(value)) return null
  return Math.min(99, Math.max(-50, Math.trunc(value)))
}

function signedModifier(value) {
  return value >= 0 ? `+${value}` : `-${Math.abs(value)}`
}

// `1d20 + Mod` rolado no servidor (B3): devolve o total da iniciativa e o
// dado bruto, para o evento `combat` visível no feed carregar a auditoria
// (`die` + `modifier`) sem gravar evento `roll` gm invisível — o lote
// front sequencial da AR-2 virou ruído de eventos privados no servidor.
export function rollInitiativeByModifier(modifier, { rng } = {}) {
  const expression = `1d20${signedModifier(modifier)}`
  const result = rollExpression(expression, { rng })
  const die = result.groups[0]?.dice[0]?.value
  return { total: result.total, die, modifier, expression }
}

export function createCombat(db, campaignId, userId, { title, now = new Date(), requestId = null } = {}) {
  if (getActiveRow(db, campaignId)) throw new CombatError('COMBAT_ACTIVE')
  const id = randomUUID()
  const ts = toTimestamp(now)
  try {
    db.prepare(
      `INSERT INTO combat_sessions (
         id, campaign_id, title, status, round, current_turn, created_by,
         created_at, updated_at, ended_at, request_id
       ) VALUES (?, ?, ?, 'active', 1, 0, ?, ?, ?, NULL, ?)`,
    ).run(id, campaignId, title, userId, ts, ts, requestId)
  } catch (error) {
    if (
      error?.code === 'SQLITE_CONSTRAINT_UNIQUE' ||
      /UNIQUE constraint failed: combat_sessions/.test(error?.message ?? '')
    ) {
      throw new CombatError('COMBAT_ACTIVE')
    }
    throw error
  }
  return toCombat(db, getCombatRow(db, id))
}

export function addCombatant(
  db,
  campaignId,
  { name, initiative, characterId = null, now = new Date(), requestId = null },
) {
  const row = requireActiveRow(db, campaignId)
  const linked = resolveLinkedCharacter(db, campaignId, characterId)
  const before = toCombat(db, row)
  const ts = toTimestamp(now)
  const id = randomUUID()
  const finalName = linked ? linked.name : name
  const position = db
    .prepare(
      `SELECT COALESCE(MAX(position), -1) + 1 AS position
       FROM combatants WHERE combat_session_id = ?`,
    )
    .get(row.id).position
  db.prepare(
    `INSERT INTO combatants (id, combat_session_id, name, initiative, position, character_id, created_at, updated_at, request_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(id, row.id, finalName, initiative, position, linked?.id ?? null, ts, ts, requestId)
  const currentTurn = before.currentCombatantId
    ? currentTurnFor(db, row.id, before.currentCombatantId)
    : 0
  db.prepare('UPDATE combat_sessions SET current_turn = ?, updated_at = ? WHERE id = ?').run(
    currentTurn,
    ts,
    row.id,
  )
  return {
    combat: toCombat(db, getCombatRow(db, row.id)),
    combatant: getCombatant(db, row.id, id),
  }
}

export function updateCombatant(db, campaignId, combatantId, patch = {}, { now = new Date() } = {}) {
  const row = requireActiveRow(db, campaignId)
  const before = toCombat(db, row)
  const existing = getCombatant(db, row.id, combatantId)
  if (!existing) throw new CombatError('COMBATANT_NOT_FOUND')
  // MEL-23/BE-08: a versão do combate (ETag) é o `updated_at` da sessão;
  // monotônico para que a edição protegida por If-Match sempre gere versão nova.
  const ts = nextTimestamp(now, row.updatedAt)
  const fields = []
  const params = []
  let linkedCharacter = null
  if (Object.prototype.hasOwnProperty.call(patch, 'characterId')) {
    linkedCharacter = resolveLinkedCharacter(db, campaignId, patch.characterId)
    fields.push('character_id = ?')
    params.push(linkedCharacter?.id ?? null)
    if (linkedCharacter) {
      fields.push('name = ?')
      params.push(linkedCharacter.name)
    }
  }
  if (Object.prototype.hasOwnProperty.call(patch, 'name') && !linkedCharacter) {
    fields.push('name = ?')
    params.push(patch.name)
  }
  if (Object.prototype.hasOwnProperty.call(patch, 'initiative')) {
    fields.push('initiative = ?')
    params.push(patch.initiative)
  }
  fields.push('updated_at = ?')
  params.push(ts, row.id, combatantId)
  db.prepare(
    `UPDATE combatants SET ${fields.join(', ')} WHERE combat_session_id = ? AND id = ?`,
  ).run(...params)
  const currentTurn = before.currentCombatantId
    ? currentTurnFor(db, row.id, before.currentCombatantId)
    : 0
  db.prepare('UPDATE combat_sessions SET current_turn = ?, updated_at = ? WHERE id = ?').run(
    currentTurn,
    ts,
    row.id,
  )
  return {
    combat: toCombat(db, getCombatRow(db, row.id)),
    combatant: getCombatant(db, row.id, combatantId),
  }
}

export function removeCombatant(db, campaignId, combatantId, { now = new Date() } = {}) {
  const row = requireActiveRow(db, campaignId)
  const before = toCombat(db, row)
  const existing = getCombatant(db, row.id, combatantId)
  if (!existing) throw new CombatError('COMBATANT_NOT_FOUND')
  const ts = toTimestamp(now)
  const wasCurrent = before.currentCombatantId === combatantId
  const removedIndex = before.combatants.findIndex((item) => item.id === combatantId)
  db.prepare('DELETE FROM combatants WHERE combat_session_id = ? AND id = ?').run(
    row.id,
    combatantId,
  )
  const remaining = listCombatants(db, row.id)
  let currentTurn = 0
  if (remaining.length > 0) {
    if (wasCurrent || !before.currentCombatantId) {
      currentTurn = Math.min(Math.max(removedIndex, 0), remaining.length - 1)
    } else {
      const index = remaining.findIndex((item) => item.id === before.currentCombatantId)
      currentTurn = index === -1 ? Math.min(before.currentTurn, remaining.length - 1) : index
    }
  }
  db.prepare('UPDATE combat_sessions SET current_turn = ?, updated_at = ? WHERE id = ?').run(
    currentTurn,
    ts,
    row.id,
  )
  return {
    combat: toCombat(db, getCombatRow(db, row.id)),
    combatant: existing,
  }
}

export function advanceTurn(db, campaignId, direction = 'next', { now = new Date() } = {}) {
  if (direction !== 'next' && direction !== 'previous') {
    throw new RangeError('invalid_direction')
  }
  const row = requireActiveRow(db, campaignId)
  const before = toCombat(db, row)
  const total = before.combatants.length
  if (total === 0) throw new CombatError('NO_COMBATANTS')
  const turn = before.currentTurn
  let round = before.round
  let nextTurn
  if (direction === 'next') {
    if (turn + 1 >= total) {
      nextTurn = 0
      round += 1
    } else {
      nextTurn = turn + 1
    }
  } else if (turn > 0) {
    nextTurn = turn - 1
  } else if (round > 1) {
    round -= 1
    nextTurn = total - 1
  } else {
    return { combat: before, changed: false }
  }
  const ts = toTimestamp(now)
  db.prepare(
    'UPDATE combat_sessions SET round = ?, current_turn = ?, updated_at = ? WHERE id = ?',
  ).run(round, nextTurn, ts, row.id)
  return { combat: toCombat(db, getCombatRow(db, row.id)), changed: true }
}

// Fase B (ADR-0013) — pular turno: mesma aritmetica de advanceTurn('next')
// sem cobrar teste de morte; a rota registra o evento `turn_skipped`.
export function skipTurn(db, campaignId, { now = new Date() } = {}) {
  const row = requireActiveRow(db, campaignId)
  const before = toCombat(db, row)
  if (before.combatants.length === 0) throw new CombatError('NO_COMBATANTS')
  const skipped = before.combatants[before.currentTurn] ?? null
  const { combat } = advanceTurn(db, campaignId, 'next', { now })
  return { combat, skippedCombatantId: skipped?.id ?? null, skippedName: skipped?.name ?? null }
}

export function endCombat(db, campaignId, { now = new Date() } = {}) {
  const row = requireActiveRow(db, campaignId)
  const ts = toTimestamp(now)
  db.prepare(
    `UPDATE combat_sessions
     SET status = 'ended', ended_at = ?, updated_at = ?
     WHERE id = ?`,
  ).run(ts, ts, row.id)
  return { combat: toCombat(db, getCombatRow(db, row.id)) }
}

// AR-11/C2 (B3): fichas elegíveis ao "iniciar das fichas" — personagens da
// campanha (id + nome), em ordem estável de campanha (created_at, id).
// Sem filtro de dono: NPC/ficha do GM conta como qualquer outra (a ficha
// já é visível aos membros; o vínculo é o que importa).
export function listCampaignCharacters(db, campaignId) {
  return db
    .prepare(
      `SELECT id, name FROM characters
       WHERE campaign_id = ?
       ORDER BY created_at ASC, id ASC`,
    )
    .all(campaignId)
}

// AR-11/C2 (B3): inicia o combate a partir das fichas escolhidas. Cria a
// sessão (mesma regra de `createCombat`: 409 COMBAT_ACTIVE se já há um
// ativo — a re-chamada é idempotente no sentido de NÃO duplicar: erro
// claro e nada gravado) e um combatente VINCULADO (`character_id`, nome
// derivado da ficha — AR-10) por ficha, com a iniciativa rolada no
// servidor (`1d20 + Mod` derivado). `characterIds` vazio/ausente =
// TODAS as fichas da campanha; ids são deduplicados preservando a ordem
// do pedido; id inexistente/de outra campanha -> CHARACTER_NOT_FOUND e a
// transação inteira é desfeita (sem sessão órfã). Devolve `rolled` com a
// auditoria por combatente ({ combatantId, characterId, name, die,
// modifier, initiative }) para os eventos visíveis no feed.
export function startCombatFromSheets(
  db,
  campaignId,
  userId,
  { title, characterIds, rng, now = new Date(), requestId = null } = {},
) {
  const requested =
    Array.isArray(characterIds) && characterIds.length > 0
      ? [...new Set(characterIds)]
      : listCampaignCharacters(db, campaignId).map((character) => character.id)
  if (requested.length === 0) throw new CombatError('NO_CHARACTERS')
  // Validação ANTES de criar a sessão: nada é gravado com id inválido.
  const resolved = requested.map((characterId) => {
    const linked = resolveLinkedCharacter(db, campaignId, characterId)
    const modifier = derivedInitiativeModifier(db, linked.id)
    if (modifier === null) throw new CombatError('CHARACTER_NOT_FOUND')
    return { characterId: linked.id, name: linked.name, modifier }
  })
  const combat = createCombat(db, campaignId, userId, { title, now, requestId })
  const rolled = []
  for (const entry of resolved) {
    const roll = rollInitiativeByModifier(entry.modifier, { rng })
    const { combatant } = addCombatant(db, campaignId, {
      name: entry.name,
      initiative: roll.total,
      characterId: entry.characterId,
      now,
    })
    rolled.push({
      combatantId: combatant.id,
      characterId: entry.characterId,
      name: entry.name,
      die: roll.die,
      modifier: entry.modifier,
      initiative: roll.total,
    })
  }
  return { combat: toCombat(db, getCombatRow(db, combat.id)), rolled }
}

// AR-11/C2 (B3/T7): rola a iniciativa de TODOS os combatentes vinculados
// do combate ativo de uma vez (lote no servidor). Combatente manual (sem
// `character_id`) fica com a iniciativa que tem — nunca ganha dado
// inventado. Sem nenhum vinculado -> NO_LINKED_COMBATANTS (409 claro).
// Cada entrada de `rolled` alimenta um evento `combatant_updated` com a
// auditoria do dado no feed.
export function rollInitiativesForActiveCombat(db, campaignId, { rng, now = new Date() } = {}) {
  const row = requireActiveRow(db, campaignId)
  const before = toCombat(db, row)
  const targets = before.combatants.filter((combatant) => combatant.characterId)
  if (targets.length === 0) throw new CombatError('NO_LINKED_COMBATANTS')
  const ts = toTimestamp(now)
  const rolled = []
  for (const combatant of targets) {
    const modifier = derivedInitiativeModifier(db, combatant.characterId)
    if (modifier === null) continue
    const roll = rollInitiativeByModifier(modifier, { rng })
    db.prepare(
      `UPDATE combatants SET initiative = ?, updated_at = ?
       WHERE combat_session_id = ? AND id = ?`,
    ).run(roll.total, ts, row.id, combatant.id)
    rolled.push({
      combatantId: combatant.id,
      characterId: combatant.characterId,
      name: combatant.name,
      die: roll.die,
      modifier,
      initiative: roll.total,
    })
  }
  if (rolled.length === 0) throw new CombatError('NO_LINKED_COMBATANTS')
  const currentTurn = before.currentCombatantId
    ? currentTurnFor(db, row.id, before.currentCombatantId)
    : 0
  db.prepare('UPDATE combat_sessions SET current_turn = ?, updated_at = ? WHERE id = ?').run(
    currentTurn,
    ts,
    row.id,
  )
  return { combat: toCombat(db, getCombatRow(db, row.id)), rolled }
}

// AR-12/C3 (B4): aplicar/atualizar uma condição do tracker. A condição
// precisa existir no catálogo fixo (`CONDITIONS`); id fora do catálogo ->
// CONDITION_NOT_FOUND (404 — é o "não encontrado" do domínio, não erro de
// formato: quem monta o corpo é a rota/zod). Reaplicar a mesma condição
// SUBSTITUI nível/duração (upsert pela PK composta) em vez de duplicar;
// `created_at` da linha original é preservado. Sem combatente válido ->
// COMBATANT_NOT_FOUND. Devolve a condição gravada (snapshot do catálogo).
export function addCombatCondition(
  db,
  campaignId,
  combatantId,
  { conditionId, level = null, duration = null, now = new Date() } = {},
) {
  const row = requireActiveRow(db, campaignId)
  if (!getCombatant(db, row.id, combatantId)) throw new CombatError('COMBATANT_NOT_FOUND')
  const condition = CONDITION_BY_ID.get(conditionId)
  if (!condition) throw new CombatError('CONDITION_NOT_FOUND')
  const ts = toTimestamp(now)
  db.prepare(
    `INSERT INTO combat_conditions (
       combatant_id, condition_id, label, summary, level, duration, created_at, updated_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (combatant_id, condition_id) DO UPDATE SET
       label = excluded.label,
       summary = excluded.summary,
       level = excluded.level,
       duration = excluded.duration,
       updated_at = excluded.updated_at`,
  ).run(combatantId, condition.id, condition.label, condition.summary, level, duration, ts, ts)
  db.prepare('UPDATE combat_sessions SET updated_at = ? WHERE id = ?').run(ts, row.id)
  const applied = listCombatConditions(db, combatantId).find(
    (item) => item.conditionId === condition.id,
  )
  return { combat: toCombat(db, getCombatRow(db, row.id)), condition: applied }
}

// AR-12/C3 (B4): remover UMA condição do combatente (1 gesto na UI). Sem a
// condição aplicada -> CONDITION_NOT_FOUND (404 claro: o cliente lê de
// novo e a UI se reconcilia). Devolve a condição removida (snapshot que
// estava gravado) para o evento público do feed.
export function removeCombatCondition(
  db,
  campaignId,
  combatantId,
  conditionId,
  { now = new Date() } = {},
) {
  const row = requireActiveRow(db, campaignId)
  if (!getCombatant(db, row.id, combatantId)) throw new CombatError('COMBATANT_NOT_FOUND')
  const existing = listCombatConditions(db, combatantId).find(
    (item) => item.conditionId === conditionId,
  )
  if (!existing) throw new CombatError('CONDITION_NOT_FOUND')
  const ts = toTimestamp(now)
  db.prepare(
    'DELETE FROM combat_conditions WHERE combatant_id = ? AND condition_id = ?',
  ).run(combatantId, conditionId)
  db.prepare('UPDATE combat_sessions SET updated_at = ? WHERE id = ?').run(ts, row.id)
  return { combat: toCombat(db, getCombatRow(db, row.id)), condition: existing }
}
