import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createTestContext } from './helpers.js'

// 75 rotas do contrato-api.md §2 (69 herdadas) + §3 (6 novas).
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
  // Novas da Fase B (6)
  ['POST', '/api/invites/:token/join'],
  ['POST', '/api/campaigns/:campaignId/characters/:characterId/hp'],
  ['POST', '/api/campaigns/:campaignId/characters/:characterId/death-save'],
  ['POST', '/api/campaigns/:campaignId/characters/:characterId/death-state'],
  ['POST', '/api/campaigns/:campaignId/combat/skip-turn'],
  ['DELETE', '/api/campaigns/:campaignId/characters/:characterId/portrait'],
]

describe('contrato — 75 rotas HTTP registradas', () => {
  let ctx
  beforeAll(async () => {
    ctx = await createTestContext()
  })
  afterAll(async () => {
    await ctx.cleanup()
  })

  it('a lista do contrato tem 75 entradas (69 herdadas + 6 novas)', () => {
    expect(ROUTES).toHaveLength(75)
    const unique = new Set(ROUTES.map(([method, url]) => `${method} ${url}`))
    expect(unique.size).toBe(75)
  })

  it('todas as 75 rotas existem no Fastify registrado', () => {
    const missing = ROUTES.filter(([method, url]) => !ctx.app.hasRoute({ method, url }))
    expect(missing).toEqual([])
  })
})
