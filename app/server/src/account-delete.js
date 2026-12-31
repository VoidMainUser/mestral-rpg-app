// Fase B / Auth v2 (ADR-0019) · Exclusão da própria conta em transação única.
// Ver contrato-auth.md §3.14–§3.15 e modelo-auth.md §4 (matriz R1–R7).
//
// Ordem importa:
//  1. relê memberships e valida `transfers`;
//  2. mesas em que é GM com outros membros: alvo vira GM, membership do
//     chamador sai (mesa fica; autoria vira «Conta excluída» via SET NULL);
//  3. mesas em que é GM único: campanha é apagada (cascata);
//  4. mesas em que é jogador: apaga events (actor) e rolls dele; em TODAS as
//     campanhas apaga sussurros enviados/recebidos;
//  5. coleta uploads (arquivos apagados após o commit), apaga o usuário
//     (CASCADE + SET NULL da 014);
//  6. commit. Arquivos e e-mail de aviso ficam com a rota (após o commit).
export function listAccountMemberships(db, userId) {
  return db
    .prepare(
      `SELECT m.campaign_id AS campaignId, m.role, c.name, c.status,
              (SELECT COUNT(*) FROM memberships x WHERE x.campaign_id = m.campaign_id) AS memberCount,
              m.joined_at AS joinedAt
         FROM memberships m
         JOIN campaigns c ON c.id = m.campaign_id
        WHERE m.user_id = ?
        ORDER BY m.joined_at ASC, m.rowid ASC`,
    )
    .all(userId)
}

function codedError(code) {
  return Object.assign(new Error(code), { code })
}

export function buildAccountImpact(db, userId) {
  const user = db
    .prepare(
      `SELECT id, email, name,
              (password_hash IS NOT NULL) AS hasPassword,
              EXISTS(SELECT 1 FROM user_identities i WHERE i.user_id = users.id AND i.provider = 'google') AS hasGoogle
         FROM users WHERE id = ?`,
    )
    .get(userId)
  if (!user) return null
  const { total } = db.prepare('SELECT COUNT(*) AS total FROM users').get()
  const memberships = listAccountMemberships(db, userId).map((m) => {
    const willDeleteCampaign = m.role === 'gm' && m.memberCount === 1
    const transferCandidates =
      m.role === 'gm' && m.memberCount > 1
        ? db
            .prepare(
              `SELECT u.id, u.name
                 FROM memberships x
                 JOIN users u ON u.id = x.user_id
                WHERE x.campaign_id = ? AND x.role = 'player' AND x.user_id != ?
                ORDER BY x.joined_at ASC, x.rowid ASC`,
            )
            .all(m.campaignId, userId)
        : []
    const myCharacters = db
      .prepare(
        `SELECT id, name FROM characters
          WHERE campaign_id = ? AND owner_user_id = ?
          ORDER BY created_at ASC, rowid ASC`,
      )
      .all(m.campaignId, userId)
    return {
      campaignId: m.campaignId,
      name: m.name,
      role: m.role,
      status: m.status,
      memberCount: m.memberCount,
      willDeleteCampaign,
      transferCandidates,
      myCharacters,
    }
  })
  return {
    user: {
      name: user.name,
      email: user.email,
      hasPassword: user.hasPassword === 1 || user.hasPassword === true,
      hasGoogle: user.hasGoogle === 1 || user.hasGoogle === true,
    },
    onlyUser: total === 1,
    memberships,
  }
}

export function deleteAccount(db, { userId, transfers = {}, now = new Date() } = {}) {
  const nowIso = (now instanceof Date ? now : new Date(now)).toISOString()
  const run = db.transaction(() => {
    const user = db
      .prepare('SELECT id, email, name FROM users WHERE id = ?')
      .get(userId)
    if (!user) throw codedError('ACCOUNT_NOT_FOUND')

    const memberships = listAccountMemberships(db, userId)
    const gmMulti = memberships.filter((m) => m.role === 'gm' && m.memberCount > 1)
    const gmSingle = memberships.filter((m) => m.role === 'gm' && m.memberCount === 1)
    const playerCampaignIds = memberships.filter((m) => m.role !== 'gm').map((m) => m.campaignId)
    const gmMultiIds = new Set(gmMulti.map((m) => m.campaignId))

    // 1) validação de transfers (contrato §3.15)
    for (const m of gmMulti) {
      if (!Object.prototype.hasOwnProperty.call(transfers, m.campaignId)) {
        throw codedError('TRANSFER_REQUIRED')
      }
    }
    for (const m of gmMulti) {
      const target = transfers[m.campaignId]
      const targetRow = db
        .prepare('SELECT role FROM memberships WHERE campaign_id = ? AND user_id = ?')
        .get(m.campaignId, target)
      if (!targetRow || targetRow.role !== 'player' || target === userId) {
        throw codedError('TRANSFER_INVALID')
      }
    }
    for (const key of Object.keys(transfers)) {
      if (!gmMultiIds.has(key)) throw codedError('MEMBERSHIP_CHANGED')
    }

    const uploadPaths = new Set()

    const collectUploads = (rows) => {
      for (const row of rows) {
        if (typeof row.storagePath === 'string' && row.storagePath !== '') {
          uploadPaths.add(row.storagePath)
        }
      }
    }

    // 2) GM com outros membros: transfere e sai da mesa
    for (const m of gmMulti) {
      const target = transfers[m.campaignId]
      db.prepare(
        "UPDATE memberships SET role = 'gm' WHERE campaign_id = ? AND user_id = ?",
      ).run(m.campaignId, target)
      db.prepare('DELETE FROM memberships WHERE campaign_id = ? AND user_id = ?').run(
        m.campaignId,
        userId,
      )
    }

    // 3) GM único: apaga a campanha (cascata) — coleta arquivos antes
    for (const m of gmSingle) {
      collectUploads(
        db
          .prepare('SELECT storage_path AS storagePath FROM uploads WHERE campaign_id = ?')
          .all(m.campaignId),
      )
      db.prepare('DELETE FROM campaigns WHERE id = ?').run(m.campaignId)
    }

    // 4) jogador: apaga events (ator) e rolls dele nas mesas de que participa
    if (playerCampaignIds.length > 0) {
      const placeholders = playerCampaignIds.map(() => '?').join(', ')
      db.prepare(
        `DELETE FROM events WHERE actor_user_id = ? AND campaign_id IN (${placeholders})`,
      ).run(userId, ...playerCampaignIds)
      db.prepare(
        `DELETE FROM rolls WHERE user_id = ? AND campaign_id IN (${placeholders})`,
      ).run(userId, ...playerCampaignIds)
    }
    // sussurros (enviados ou recebidos) em TODAS as campanhas
    db.prepare(
      "DELETE FROM events WHERE visibility = 'whisper' AND (actor_user_id = ? OR recipient_user_id = ?)",
    ).run(userId, userId)

    // 5) uploads: criados pelo usuário, de campanhas apagadas e retratos de
    //    personagens dele (inclusive criados por outro GM)
    collectUploads(
      db
        .prepare(
          `SELECT storage_path AS storagePath FROM uploads
            WHERE created_by = ?
               OR campaign_id IN (${gmSingle.length > 0 ? gmSingle.map(() => '?').join(', ') : "''"})
               OR character_id IN (SELECT id FROM characters WHERE owner_user_id = ?)`,
        )
        .all(userId, ...gmSingle.map((m) => m.campaignId), userId),
    )
    db.prepare(
      'DELETE FROM uploads WHERE character_id IN (SELECT id FROM characters WHERE owner_user_id = ?)',
    ).run(userId)

    // apaga a conta: CASCADE (sessions, memberships, characters, uploads,
    // statblocks/shares, invites criados, auth_tokens, user_identities,
    // messages) + SET NULL (events, rolls, notes, sessions, combat_sessions,
    // invites.used_by) — só possível com a migração 014.
    db.prepare('DELETE FROM users WHERE id = ?').run(userId)

    return {
      deletedAt: nowIso,
      uploadPaths: [...uploadPaths],
      user: { name: user.name, email: user.email },
    }
  })
  return run.immediate()
}
