// ARQ-02 (MEL-25) · Política única de autorização de campanha.
//
// Antes, cada rota repetia à mão o par `getMembership` → 404
// `campaign_not_found` (não-membro) / 403 `forbidden` (papel insuficiente)
// — ~40 chamadas em 13 arquivos de rota. Hoje a decisão vive só aqui:
// - `getMembership` continua sendo a primitiva de leitura (o papel do
//   usuário na campanha, ou null);
// - `authorizeCampaignMember` decide o veredito (allowed/status/error);
// - `requireMember`/`requireGm` são preHandlers para rotas cujo
//   `:campaignId` vem em `request.params` — aplicam a política, decoram
//   `request.membership`/`request.campaignId` e encerram com 404/403;
// - `canManageOwnedResource` decide o recurso com dono (personagem/ficha/
//   retrato): GM gerencia tudo na mesa; jogador só o próprio.
//
// O contrato observável é o mesmo de antes: não-membro (ou campanha
// inexistente) → 404 `campaign_not_found`; membro sem o papel exigido →
// 403 `forbidden`. Rotas cujo recurso não está sob `:campaignId`
// (ex.: /api/uploads/:id, /api/characters/:id/sheet) usam o veredito de
// `authorizeCampaignMember` e mantêm o 404 `not_found` local.
export function getMembership(db, campaignId, userId) {
  const row = db
    .prepare('SELECT role FROM memberships WHERE campaign_id = ? AND user_id = ?')
    .get(campaignId, userId)
  return row ? { role: row.role } : null
}

export const MEMBERSHIP_ROLES = Object.freeze(['gm', 'player'])

// Veredito único. `role` ausente = qualquer membro; `missing` permite que a
// rota preserve um 404 diferente de `campaign_not_found` (ex.: recursos que
// escondem a existência). `membership` vai sempre que o usuário é membro.
export function authorizeCampaignMember(db, campaignId, userId, { role, missing = 'campaign_not_found' } = {}) {
  const membership = getMembership(db, campaignId, userId)
  if (!membership) {
    return { allowed: false, status: 404, error: missing, membership: null }
  }
  if (role && membership.role !== role) {
    return { allowed: false, status: 403, error: 'forbidden', membership }
  }
  return { allowed: true, status: 200, error: null, membership }
}

// PreHandler: política de campanha a partir de `request.params.campaignId`.
// Deve rodar depois de `requireAuth` (que resolve `request.user` e aplica a
// cota de escrita por sessão do MEL-24). Em 404/403 devolve a reply — o
// Fastify interrompe a rota. Em sucesso decora `request.campaignId` e
// `request.membership`.
export function requireMember(db, { role } = {}) {
  return async function campaignMemberPolicy(request, reply) {
    const campaignId = request.params?.campaignId
    const verdict =
      typeof campaignId === 'string' && campaignId !== ''
        ? authorizeCampaignMember(db, campaignId, request.user?.id, { role })
        : { allowed: false, status: 404, error: 'campaign_not_found', membership: null }
    if (!verdict.allowed) {
      return reply.code(verdict.status).send({ error: verdict.error })
    }
    request.campaignId = campaignId
    request.membership = verdict.membership
  }
}

export function requireGm(db) {
  return requireMember(db, { role: 'gm' })
}

// Recurso com dono dentro da campanha (personagem/ficha/retrato): GM
// gerencia qualquer recurso da mesa, jogador só o próprio.
export function canManageOwnedResource(db, campaignId, ownerUserId, userId) {
  const verdict = authorizeCampaignMember(db, campaignId, userId)
  if (!verdict.allowed) return false
  return verdict.membership.role === 'gm' || ownerUserId === userId
}
