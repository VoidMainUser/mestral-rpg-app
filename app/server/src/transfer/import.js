// Importação de campanha: valida (v1 ou v2), normaliza para v2 e grava tudo
// em uma única transação SQLite com ids novos e remapeamento por e-mail/nome.
// Retrato é "upload referenciado": o JSON traz {mime,size,sha256}; o import
// localiza o upload existente pelo fingerprint e cria uma linha própria para
// o personagem novo. Com `config`, copia o arquivo para um storage_path novo
// (isolado); sem `config`, reutiliza o mesmo storage_path do upload achado.

import { createHash, randomUUID } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { TransferError, toDate } from './format.js'
import { parseCampaignImport } from './schema.js'
import { ALLOWED_IMAGE_MIMES, deleteUploadFile, resolveUploadPath } from '../uploads.js'

// BE-11 (MEL-24): idempotência por CONTEÚDO. O `requestId` do cliente cobre
// o retry voluntário da mesma tentativa; este hash cobre o caso "o mesmo
// arquivo importado de novo" (timeout/413/duplo clique sem id, ou com id
// novo), que antes criava uma segunda campanha inteira. O escopo inclui o
// importador: duas pessoas importando o mesmo arquivo recebem cada uma a sua
// campanha (a campanha é sempre do importador). JSON canônico (chaves
// ordenadas) para que a ordem das propriedades não mude a chave. Guardado em
// `campaigns.request_id` (slot único já existente da migração 010), com prefixo
// `import-` que não colide com requestId de cliente (formato A-Za-z0-9._-).
//
// FIX-RT (BETA-RT-02): o envelope do export traz `exportedAt`, gerado de novo
// a cada GET /export e sem relação com o conteúdo da campanha. Com o campo no
// hash, o MESMO export reexportado (só o carimbo mudava) nunca casava com a
// importação anterior e o retry criava outra campanha inteira (201+201). A
// chave canônica ignora apenas esse metadado volátil; nome, datas e coleções
// continuam no hash (mudar conteúdo = retrato novo, não retry).
function canonicalJson(value) {
  if (value === null || value === undefined) return 'null'
  if (Array.isArray(value)) return `[${value.map((item) => canonicalJson(item)).join(',')}]`
  if (typeof value === 'object') {
    const keys = Object.keys(value).sort()
    return `{${keys
      .map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`)
      .join(',')}}`
  }
  return JSON.stringify(value) ?? 'null'
}

function importKeyHash(userId, payload) {
  const hash = createHash('sha256')
  hash.update('mestral-campaign-import-v1\n')
  hash.update(String(userId ?? ''))
  hash.update('\n')
  hash.update(canonicalJson(payload))
  return `import-${hash.digest('hex')}`
}

// Envelope estável: só o carimbo de exportação (`exportedAt`, topo do arquivo)
// fica de fora do hash de conteúdo. Tudo o mais — formato, versão, campanha e
// coleções — é conteúdo e muda a chave.
function stableImportPayload(payload) {
  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) return payload
  if (!Object.hasOwn(payload, 'exportedAt')) return payload
  const { exportedAt: _exportedAt, ...rest } = payload
  return rest
}

// Chave canônica (gravada em `campaigns.request_id`): hash do conteúdo estável
// + importador. Mesmo export reexportado (exportedAt novo) → mesma chave.
export function campaignImportKey(userId, payload) {
  return importKeyHash(userId, stableImportPayload(payload))
}

// Chave legada (pré-FIX-RT): o hash do payload inteiro, incluindo `exportedAt`.
// Só existe para LEITURA: campanhas importadas antes da correção guardaram
// essa chave e continuam deduplicando o arquivo byte-idêntico. Nunca é gravada.
export function legacyCampaignImportKey(userId, payload) {
  return importKeyHash(userId, payload)
}

// Chaves a consultar no dedup, em ordem de preferência: a canônica e, se
// diferente, a legada (payload com `exportedAt` presente).
export function campaignImportKeys(userId, payload) {
  const canonical = campaignImportKey(userId, payload)
  const legacy = legacyCampaignImportKey(userId, payload)
  return legacy === canonical ? [canonical] : [canonical, legacy]
}

// REV14-01 (R13): quando o dedup acerta pela chave LEGADA (linha importada
// antes do FIX-RT, com `exportedAt` no hash), promove a linha para a chave
// canônica. Sem isso, o próximo reexport (exportedAt novo) não casaria nem a
// canônica nem a legada e criaria outra campanha. O índice único de
// `campaigns.request_id` protege a corrida: o UPDATE só toca a linha ainda
// com a chave legada; `changes === 1` confirma a promoção, `changes === 0` (ou
// constraint) significa que a linha já está na canônica — o dedup segue.
export function promoteLegacyImportKey(db, { campaignId, importKeys }) {
  const keys = (Array.isArray(importKeys) ? importKeys : [importKeys]).filter(
    (key) => typeof key === 'string' && key !== '',
  )
  if (keys.length < 2 || typeof campaignId !== 'string' || campaignId === '') return false
  const [canonical, ...legacy] = keys
  const legacyKeys = [...new Set(legacy.filter((key) => key !== canonical))]
  if (legacyKeys.length === 0) return false
  const placeholders = legacyKeys.map(() => '?').join(', ')
  try {
    const result = db
      .prepare(
        `UPDATE campaigns SET request_id = ?
         WHERE id = ? AND request_id IN (${placeholders})`,
      )
      .run(canonical, campaignId, ...legacyKeys)
    return result.changes === 1
  } catch (error) {
    if (typeof error?.code === 'string' && error.code.startsWith('SQLITE_CONSTRAINT')) {
      return false
    }
    throw error
  }
}

export function findImportedCampaign(db, importKey, userId = null) {
  const keys = (Array.isArray(importKey) ? importKey : [importKey]).filter(
    (key) => typeof key === 'string' && key !== '',
  )
  if (keys.length === 0) return null
  const placeholders = keys.map(() => '?').join(', ')
  // S-03/BF: além da chave derivada (que já inclui o importador), confirma a
  // participação do chamador na campanha encontrada para nunca devolver
  // recurso de outra conta.
  const row =
    typeof userId === 'string' && userId !== ''
      ? db
          .prepare(
            `SELECT c.id FROM campaigns c
             JOIN memberships m ON m.campaign_id = c.id AND m.user_id = ?
             WHERE c.request_id IN (${placeholders})`,
          )
          .get(userId, ...keys)
      : db.prepare(`SELECT id FROM campaigns WHERE request_id IN (${placeholders})`).get(...keys)
  return row ? { campaignId: row.id, deduped: true } : null
}

export function importCampaignExport(db, {
  userId,
  payload,
  now = new Date(),
  config,
  importKeys = null,
} = {}) {
  const data = parseCampaignImport(payload)
  const iso = toDate(now).toISOString()
  const copiedStoragePaths = []
  // A chave canônica (índice 0: hash do conteúdo estável + importador) é a
  // que vive em `campaigns.request_id`. `importKeys` pode trazer também a
  // legada (pré-FIX-RT, com `exportedAt`), usada só para LEITURA: campanhas
  // importadas antes da correção continuam deduplicando o arquivo exato.
  const keys =
    Array.isArray(importKeys) && importKeys.length > 0
      ? importKeys
      : campaignImportKeys(userId, payload)
  const idempotencyKey = keys[0]
  const lookupKeys = keys

  const execute = db.transaction(() => {
    const existing = findImportedCampaign(db, lookupKeys, userId)
    if (existing) {
      // REV14-01: acerto pela chave legada grava a canônica na mesma linha,
      // dentro da transação, para o próximo reexport casar pela canônica.
      promoteLegacyImportKey(db, { campaignId: existing.campaignId, importKeys: lookupKeys })
      return existing
    }
    const campaignId = randomUUID()
    db.prepare(
      `INSERT INTO campaigns (id, name, system, status, created_at, updated_at, request_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      campaignId,
      data.campaign.name,
      data.campaign.system,
      data.campaign.status,
      iso,
      iso,
      idempotencyKey,
    )
    db.prepare(
      `INSERT INTO memberships (campaign_id, user_id, role, joined_at)
       VALUES (?, ?, 'gm', ?)`,
    ).run(campaignId, userId, iso)

    const findUserByEmail = db.prepare('SELECT id FROM users WHERE email = ? COLLATE NOCASE')
    const userCache = new Map()
    const resolveUser = (email) => {
      if (typeof email !== 'string' || email === '') return null
      const normalized = email.trim().toLowerCase()
      if (userCache.has(normalized)) return userCache.get(normalized)
      const row = findUserByEmail.get(normalized)
      const id = row?.id ?? null
      userCache.set(normalized, id)
      return id
    }

    // S-04/BF: o import NÃO cria memberships para terceiros (a única porta de
    // entrada de membro é convite/join; antes qualquer autenticado vinculava
    // até 500 e-mails existentes sem consentimento e usava a contagem como
    // oráculo). O importador é o único GM e assume os personagens.
    const ownerByEmail = new Map()
    const importerRow = db.prepare('SELECT email FROM users WHERE id = ?').get(userId)
    if (typeof importerRow?.email === 'string') {
      ownerByEmail.set(importerRow.email.toLowerCase(), userId)
    }
    const membersIgnored = data.members.length

    const insertCharacter = db.prepare(
      `INSERT INTO characters (
         id, campaign_id, owner_user_id, name, portrait_upload_id, sheet_json,
         created_at, updated_at
       ) VALUES (?, ?, ?, ?, NULL, ?, ?, ?)`,
    )
    // S-10/BF: a referência opaca de retrato só resolve contra uploads de
    // campanhas em que o importador é GM ou que ele mesmo criou. Antes um
    // fingerprint obtido em outra campanha copiava o arquivo para o atacante.
    const findUploadByFingerprint = db.prepare(
      `SELECT u.id, u.filename, u.mime, u.size, u.sha256, u.storage_path AS storagePath
       FROM uploads u
       WHERE u.sha256 = ? AND u.size = ? AND u.mime = ?
         AND (
           u.created_by = ?
           OR EXISTS (
             SELECT 1 FROM memberships m
             WHERE m.campaign_id = u.campaign_id AND m.user_id = ? AND m.role = 'gm'
           )
         )
       ORDER BY u.created_at ASC, u.id ASC
       LIMIT 1`,
    )
    const insertUpload = db.prepare(
      `INSERT INTO uploads (
         id, campaign_id, character_id, filename, mime, size, sha256, storage_path,
         created_by, created_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    const setPortrait = db.prepare('UPDATE characters SET portrait_upload_id = ? WHERE id = ?')

    const linkPortrait = (characterId, portrait) => {
      if (!portrait) return null
      const source = findUploadByFingerprint.get(
        portrait.sha256,
        portrait.size,
        portrait.mime,
        userId,
        userId,
      )
      if (!source) return null
      const extension = ALLOWED_IMAGE_MIMES[portrait.mime]
      if (!extension) return null
      let storagePath = source.storagePath
      if (config) {
        const sourcePath = resolveUploadPath(config, source.storagePath)
        if (!existsSync(sourcePath)) return null
        storagePath = `${characterId}/${randomUUID()}.${extension}`
        const destinationPath = resolveUploadPath(config, storagePath)
        mkdirSync(dirname(destinationPath), { recursive: true })
        copyFileSync(sourcePath, destinationPath)
        copiedStoragePaths.push(storagePath)
      }
      const uploadId = randomUUID()
      insertUpload.run(
        uploadId,
        campaignId,
        characterId,
        source.filename,
        source.mime,
        source.size,
        source.sha256,
        storagePath,
        userId,
        iso,
      )
      return uploadId
    }

    let charactersInserted = 0
    let portraitsLinked = 0
    // AR-10: nome -> id importado (primeiro com o nome vence), para religar
    // os combatentes vinculados do export.
    const characterIdByName = new Map()
    for (const character of data.characters) {
      const ownerUserId = ownerByEmail.get(character.ownerEmail) ?? userId
      const newId = randomUUID()
      insertCharacter.run(
        newId,
        campaignId,
        ownerUserId,
        character.name,
        JSON.stringify(character.sheet),
        character.createdAt,
        character.updatedAt,
      )
      if (!characterIdByName.has(character.name)) characterIdByName.set(character.name, newId)
      const uploadId = linkPortrait(newId, character.portrait)
      if (uploadId) {
        setPortrait.run(uploadId, newId)
        portraitsLinked += 1
      }
      charactersInserted += 1
    }

    const insertSession = db.prepare(
      `INSERT INTO campaign_sessions (
         id, campaign_id, title, date, summary, created_by, created_at, updated_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    const sessionIds = data.sessions.map((session) => {
      const id = randomUUID()
      insertSession.run(
        id,
        campaignId,
        session.title,
        session.date,
        session.summary,
        userId,
        session.createdAt,
        session.updatedAt,
      )
      return id
    })

    const insertNote = db.prepare(
      `INSERT INTO notes (
         id, campaign_id, session_id, title, body, visibility, tags_json, position,
         created_by, created_at, updated_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    let notesInserted = 0
    for (const note of data.notes) {
      const sessionId = note.sessionIndex === null ? null : sessionIds[note.sessionIndex] ?? null
      insertNote.run(
        randomUUID(),
        campaignId,
        sessionId,
        note.title,
        note.body,
        note.visibility,
        JSON.stringify(note.tags),
        note.position,
        userId,
        note.createdAt,
        note.updatedAt,
      )
      notesInserted += 1
    }

    const insertCombat = db.prepare(
      `INSERT INTO combat_sessions (
         id, campaign_id, title, status, round, current_turn, created_by,
         created_at, updated_at, ended_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    const insertCombatant = db.prepare(
      `INSERT INTO combatants (
         id, combat_session_id, name, initiative, position, character_id, created_at, updated_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    const insertCondition = db.prepare(
      `INSERT INTO combat_conditions (
         combatant_id, condition_id, label, summary, level, duration, created_at, updated_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    let combatsInserted = 0
    for (const combat of data.combats) {
      const combatId = randomUUID()
      insertCombat.run(
        combatId,
        campaignId,
        combat.title,
        combat.status,
        combat.round,
        combat.currentTurn,
        userId,
        combat.createdAt,
        combat.updatedAt,
        combat.endedAt,
      )
      for (const combatant of combat.combatants) {
        const combatantId = randomUUID()
        insertCombatant.run(
          combatantId,
          combatId,
          combatant.name,
          combatant.initiative,
          combatant.position,
          // AR-10: religa pelo nome quando a ficha existe na importação;
          // export antigo (sem characterName) ou nome sem ficha = manual.
          combatant.characterName ? (characterIdByName.get(combatant.characterName) ?? null) : null,
          iso,
          iso,
        )
        for (const condition of combatant.conditions) {
          insertCondition.run(
            combatantId,
            condition.conditionId,
            condition.label,
            condition.summary,
            condition.level,
            condition.duration,
            condition.createdAt,
            condition.updatedAt,
          )
        }
      }
      combatsInserted += 1
    }

    const insertStatblock = db.prepare(
      `INSERT INTO statblocks (id, owner_user_id, name, data_json, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    const insertShare = db.prepare(
      `INSERT INTO statblock_shares (
         statblock_id, campaign_id, fields_json, shared_by, shared_at, updated_at
       ) VALUES (?, ?, ?, ?, ?, ?)`,
    )
    let statblocksInserted = 0
    for (const statblock of data.statblocks) {
      const statblockId = randomUUID()
      insertStatblock.run(
        statblockId,
        userId,
        statblock.name,
        JSON.stringify(statblock.data),
        statblock.createdAt,
        statblock.updatedAt,
      )
      insertShare.run(
        statblockId,
        campaignId,
        JSON.stringify(statblock.fields),
        userId,
        iso,
        iso,
      )
      statblocksInserted += 1
    }

    const insertEvent = db.prepare(
      `INSERT INTO events (campaign_id, type, visibility, actor_user_id, payload_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    let eventsInserted = 0
    for (const event of data.events) {
      const actorUserId = event.actorEmail === null ? null : resolveUser(event.actorEmail)
      insertEvent.run(
        campaignId,
        event.type,
        event.visibility,
        actorUserId,
        JSON.stringify(event.payload),
        event.createdAt,
      )
      eventsInserted += 1
    }

    return {
      campaign: {
        id: campaignId,
        name: data.campaign.name,
        system: data.campaign.system,
        status: data.campaign.status,
        createdAt: iso,
        updatedAt: iso,
      },
      summary: {
        // S-04/BF: nenhum vínculo é criado a partir do arquivo; o campo
        // permanece por compatibilidade do formato e é sempre 0 (sem oráculo
        // de quais e-mails do arquivo têm conta).
        members: 0,
        membersIgnored,
        characters: charactersInserted,
        notes: notesInserted,
        sessions: sessionIds.length,
        combats: combatsInserted,
        statblocks: statblocksInserted,
        events: eventsInserted,
        portraits: portraitsLinked,
      },
    }
  })

  try {
    return execute.immediate()
  } catch (error) {
    if (config) {
      for (const storagePath of copiedStoragePaths) {
        deleteUploadFile(config, storagePath)
      }
    }
    // Corrida entre duas importações iguais: o índice único de
    // `campaigns.request_id` barra a segunda; devolve a campanha da primeira
    // em vez de 500 (os arquivos copiados já foram limpos acima).
    if (typeof error?.code === 'string' && error.code.startsWith('SQLITE_CONSTRAINT')) {
      const existing = findImportedCampaign(db, lookupKeys, userId)
      if (existing) return existing
    }
    if (error instanceof TransferError) throw error
    throw error
  }
}
