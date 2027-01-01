import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createTestContext } from './helpers.js'

// 96 rotas HTTP registradas no Fastify (75 pré-auth-v2 + 12 do auth v2, U4
// contrato-auth.md §2 + 1 do FIX-W1/U7-A1: `GET /api/auth/reset-password/:token/verify`
// — contrato-auth.md §3.12.1 + 5 do PU4/Web Push: `/api/push/status`,
// `/api/push/subscriptions`, `/api/push/subscriptions/:id`,
// `/api/push/subscriptions/revoke-others`, `/api/push/prefs` — contrato-api.md §11
// + 3 do SES4/Sessoes ativas: `GET /api/auth/sessions`,
// `/api/auth/sessions/:id`, `/api/auth/sessions/revoke-others` — contrato-api.md §12).
// O asset estático `/og/mestral-rpg-1200x630.png` não é rota do Fastify
// (servido por @fastify/static a partir do build do web, U6).
// BF/S-01: as 2 rotas de reset delegado saíram e entrou 1 troca autenticada
// (`POST /api/auth/change-password`).
const ROUTES = [
  // Acesso (5)
  ['GET', '/api/auth/status'],
  ['POST', '/api/auth/setup'],
  ['POST', '/api/auth/login'],
  ['POST', '/api/auth/logout'],
  ['GET', '/api/auth/me'],
  // Campanhas (6)
  ['POST', '/api/campaigns'],
  ['GET', '/api/campaigns'],
  ['GET', '/api/campaigns/:campaignId'],
  ['PATCH', '/api/campaigns/:campaignId'],
  ['DELETE', '/api/campaigns/:campaignId'],
  ['DELETE', '/api/campaigns/:campaignId/members/:userId'],
  // Convites (5)
  ['POST', '/api/campaigns/:campaignId/invites'],
  ['GET', '/api/campaigns/:campaignId/invites'],
  ['DELETE', '/api/campaigns/:campaignId/invites/:inviteId'],
  ['GET', '/api/invites/:token'],
  ['POST', '/api/invites/:token/accept'],
  // Catalogo (4)
  ['GET', '/api/catalog/search'],
  ['GET', '/api/catalog/types'],
  ['GET', '/api/catalog/entries/:type/:index'],
  ['GET', '/api/catalog/license'],
  // Personagens (4)
  ['GET', '/api/campaigns/:campaignId/characters'],
  ['POST', '/api/campaigns/:campaignId/characters'],
  ['PATCH', '/api/characters/:characterId'],
  ['DELETE', '/api/characters/:characterId'],
  // Ficha (2)
  ['GET', '/api/characters/:characterId/sheet'],
  ['PUT', '/api/characters/:characterId/sheet'],
  // Retrato (2)
  ['POST', '/api/campaigns/:campaignId/characters/:characterId/portrait'],
  ['GET', '/api/uploads/:uploadId'],
  // Rolagem (1)
  ['POST', '/api/campaigns/:campaignId/rolls'],
  // Mesa (3)
  ['GET', '/api/campaigns/:campaignId/events'],
  ['POST', '/api/campaigns/:campaignId/messages'],
  ['POST', '/api/campaigns/:campaignId/whispers'],
  // Handout (1)
  ['POST', '/api/campaigns/:campaignId/handouts'],
  // Notas (5)
  ['GET', '/api/campaigns/:campaignId/notes'],
  ['GET', '/api/campaigns/:campaignId/notes/:noteId'],
  ['POST', '/api/campaigns/:campaignId/notes'],
  ['PATCH', '/api/campaigns/:campaignId/notes/:noteId'],
  ['DELETE', '/api/campaigns/:campaignId/notes/:noteId'],
  // Sessoes (5)
  ['GET', '/api/campaigns/:campaignId/sessions'],
  ['GET', '/api/campaigns/:campaignId/sessions/:sessionId'],
  ['POST', '/api/campaigns/:campaignId/sessions'],
  ['PATCH', '/api/campaigns/:campaignId/sessions/:sessionId'],
  ['DELETE', '/api/campaigns/:campaignId/sessions/:sessionId'],
  // Combate (11)
  ['GET', '/api/campaigns/:campaignId/combat'],
  ['POST', '/api/campaigns/:campaignId/combat'],
  ['POST', '/api/campaigns/:campaignId/combat/from-sheets'],
  ['POST', '/api/campaigns/:campaignId/combat/roll-initiatives'],
  ['POST', '/api/campaigns/:campaignId/combat/combatants'],
  ['PATCH', '/api/campaigns/:campaignId/combat/combatants/:combatantId'],
  ['DELETE', '/api/campaigns/:campaignId/combat/combatants/:combatantId'],
  ['POST', '/api/campaigns/:campaignId/combat/combatants/:combatantId/conditions'],
  ['DELETE', '/api/campaigns/:campaignId/combat/combatants/:combatantId/conditions/:conditionId'],
  ['POST', '/api/campaigns/:campaignId/combat/advance'],
  ['POST', '/api/campaigns/:campaignId/combat/end'],
  // NPCs (10)
  ['GET', '/api/statblocks'],
  ['POST', '/api/statblocks'],
  ['POST', '/api/statblocks/from-catalog'],
  ['GET', '/api/statblocks/:statblockId'],
  ['PUT', '/api/statblocks/:statblockId'],
  ['DELETE', '/api/statblocks/:statblockId'],
  ['POST', '/api/statblocks/:statblockId/duplicate'],
  ['GET', '/api/campaigns/:campaignId/statblocks'],
  ['PUT', '/api/campaigns/:campaignId/statblocks/:statblockId/share'],
  ['DELETE', '/api/campaigns/:campaignId/statblocks/:statblockId/share'],
  // Transferencia (2)
  ['GET', '/api/campaigns/:campaignId/export'],
  ['POST', '/api/campaigns/import'],
  // Saude (2)
  ['GET', '/api/health'],
  ['GET', '/api/metrics'],
  // Troca de senha (1) — S-01/BF (reset delegado removido)
  ['POST', '/api/auth/change-password'],
  // Auth v2 (U4/U5) — 12 rotas novas
  ['POST', '/api/auth/set-password'],
  ['POST', '/api/auth/register'],
  ['POST', '/api/auth/register/resend'],
  ['POST', '/api/auth/verify-email'],
  ['POST', '/api/auth/forgot-password'],
  ['POST', '/api/auth/reset-password'],
  ['GET', '/api/auth/reset-password/:token/verify'],
  ['POST', '/api/auth/google'],
  ['GET', '/api/auth/account/impact'],
  ['POST', '/api/auth/account/delete'],
  ['POST', '/api/campaigns/:campaignId/invites/:inviteId/resend'],
  ['POST', '/api/campaigns/:campaignId/transfer-gm'],
  ['DELETE', '/api/campaigns/:campaignId/memberships/me'],
  // Novas da Fase B (6)
  ['POST', '/api/invites/:token/join'],
  ['POST', '/api/campaigns/:campaignId/characters/:characterId/hp'],
  ['POST', '/api/campaigns/:campaignId/characters/:characterId/death-save'],
  ['POST', '/api/campaigns/:campaignId/characters/:characterId/death-state'],
  ['POST', '/api/campaigns/:campaignId/combat/skip-turn'],
  ['DELETE', '/api/campaigns/:campaignId/characters/:characterId/portrait'],
  // Web Push (PU4) — 5 rotas novas (contrato-api.md §11)
  ['GET', '/api/push/status'],
  ['POST', '/api/push/subscriptions'],
  ['DELETE', '/api/push/subscriptions/:id'],
  ['POST', '/api/push/subscriptions/revoke-others'],
  ['PUT', '/api/push/prefs'],
  // Sessoes ativas (SES4) — 3 rotas novas (contrato-api.md §12)
  ['GET', '/api/auth/sessions'],
  ['DELETE', '/api/auth/sessions/:id'],
  ['POST', '/api/auth/sessions/revoke-others'],
]

describe('contrato — 96 rotas HTTP registradas', () => {
  let ctx
  beforeAll(async () => {
    ctx = await createTestContext()
  })
  afterAll(async () => {
    await ctx.cleanup()
  })

  it('a lista do contrato tem 96 entradas (75 herdadas + 12 do auth v2 + 1 verify + 5 do PU4 + 3 do SES4)', () => {
    expect(ROUTES).toHaveLength(96)
    const unique = new Set(ROUTES.map(([method, url]) => `${method} ${url}`))
    expect(unique.size).toBe(96)
  })

  it('todas as 96 rotas existem no Fastify registrado', () => {
    const missing = ROUTES.filter(([method, url]) => !ctx.app.hasRoute({ method, url }))
    expect(missing).toEqual([])
  })
})
