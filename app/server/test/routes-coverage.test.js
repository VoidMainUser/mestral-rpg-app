import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { defaultStatblock } from '../src/statblock-schema.js'
import { searchCatalog } from '../src/catalog.js'
import {
  authHeaders,
  createTestContext,
  jsonHeaders,
  seedCampaign,
  seedCharacter,
  seedUser,
  sessionFor,
} from './helpers.js'

describe('cobertura das rotas herdadas restantes (sucesso + erro)', () => {
  let ctx
  let gm, p1, outsider
  let gmTok, p1Tok, outTok
  let campaignId

  beforeAll(async () => {
    ctx = await createTestContext()
    gm = seedUser(ctx.db, { name: 'GM' })
    p1 = seedUser(ctx.db, { name: 'P1' })
    outsider = seedUser(ctx.db, { name: 'Fora' })
    gmTok = sessionFor(ctx.db, gm.id).token
    p1Tok = sessionFor(ctx.db, p1.id).token
    outTok = sessionFor(ctx.db, outsider.id).token
    campaignId = seedCampaign(ctx.db, { name: 'Mesa Cobertura', gmId: gm.id, players: [p1] })
  })

  afterAll(async () => {
    await ctx.cleanup()
  })

  const call = (method, url, token, payload) =>
    ctx.app.inject({
      method,
      url,
      headers: token ? (payload !== undefined ? jsonHeaders(token) : authHeaders(token)) : {},
      ...(payload !== undefined ? { payload } : {}),
    })

  it('campanhas: criar idempotente, listar, detalhe, PATCH, remover membro e apagar campanha', async () => {
    const create = await call('POST', '/api/campaigns', p1Tok, { name: 'Nova Mesa', requestId: 'camp-1' })
    expect(create.statusCode).toBe(201)
    const id = create.json().campaign.id
    const retry = await call('POST', '/api/campaigns', p1Tok, { name: 'Nova Mesa', requestId: 'camp-1' })
    expect(retry.statusCode).toBe(200)
    expect(retry.json().campaign.id).toBe(id)
    expect((await call('POST', '/api/campaigns', p1Tok, { name: '' })).statusCode).toBe(400)

    const list = await call('GET', '/api/campaigns', p1Tok)
    expect(list.statusCode).toBe(200)
    expect(list.json().campaigns.some((c) => c.id === id && c.role === 'gm')).toBe(true)

    const detail = await call('GET', `/api/campaigns/${id}`, p1Tok)
    expect(detail.statusCode).toBe(200)
    expect(detail.json().members).toHaveLength(1)
    expect(detail.json().members[0]).toMatchObject({ userId: p1.id, role: 'gm' })

    // PATCH: GM; jogador (p1 é gm aqui) -> adicionar outsider como player e testar 403
    const patchGm = await call('PATCH', `/api/campaigns/${id}`, p1Tok, { status: 'archived' })
    expect(patchGm.statusCode).toBe(200)
    expect(patchGm.json().campaign.status).toBe('archived')
    ctx.db
      .prepare("INSERT INTO memberships (campaign_id, user_id, role, joined_at) VALUES (?, ?, 'player', ?)")
      .run(id, outsider.id, new Date().toISOString())
    expect((await call('PATCH', `/api/campaigns/${id}`, outTok, { name: 'X' })).statusCode).toBe(403)
    expect((await call('PATCH', `/api/campaigns/${id}`, p1Tok, {})).statusCode).toBe(400)

    // remover membro: self -> 400; inexistente -> 404; player -> 204
    expect((await call('DELETE', `/api/campaigns/${id}/members/${p1.id}`, p1Tok)).statusCode).toBe(400)
    expect((await call('DELETE', `/api/campaigns/${id}/members/nao-existe`, p1Tok)).statusCode).toBe(404)
    expect((await call('DELETE', `/api/campaigns/${id}/members/${p1.id}`, outTok)).statusCode).toBe(403)
    const removed = await call('DELETE', `/api/campaigns/${id}/members/${outsider.id}`, p1Tok)
    expect(removed.statusCode).toBe(204)

    // apagar campanha: player 403 (outsider removido = 404), GM 204
    expect((await call('DELETE', `/api/campaigns/${id}`, p1Tok)).statusCode).toBe(204)
    expect((await call('GET', `/api/campaigns/${id}`, p1Tok)).statusCode).toBe(404)
  })

  it('convites: lista/revoga/previa/aceite (novo usuario, email_taken e erros)', async () => {
    const created = await call('POST', `/api/campaigns/${campaignId}/invites`, gmTok, {
      expiresInHours: 24,
      requestId: 'inv-idem-1',
    })
    expect(created.statusCode).toBe(201)
    const invite = created.json().invite
    expect(invite.role).toBe('player')
    expect(invite.token).toBeTruthy()
    const retry = await call('POST', `/api/campaigns/${campaignId}/invites`, gmTok, {
      expiresInHours: 24,
      requestId: 'inv-idem-1',
    })
    expect(retry.statusCode).toBe(200)
    expect(retry.json().invite.id).toBe(invite.id)
    expect(retry.json().invite.token).toBeNull()

    const list = await call('GET', `/api/campaigns/${campaignId}/invites`, gmTok)
    expect(list.statusCode).toBe(200)
    expect(list.json().invites.some((i) => i.id === invite.id)).toBe(true)
    expect((await call('GET', `/api/campaigns/${campaignId}/invites`, p1Tok)).statusCode).toBe(403)

    const revoke = await call('DELETE', `/api/campaigns/${campaignId}/invites/${invite.id}`, gmTok)
    expect(revoke.statusCode).toBe(204)
    const afterRevoke = await call('GET', `/api/invites/${invite.token}`, null)
    expect(afterRevoke.statusCode).toBe(404)
    expect(afterRevoke.json().error).toBe('invite_invalid')
    expect((await call('DELETE', `/api/campaigns/${campaignId}/invites/nao-existe`, gmTok)).statusCode).toBe(404)

    const second = await call('POST', `/api/campaigns/${campaignId}/invites`, gmTok, {})
    const token = second.json().invite.token
    const preview = await call('GET', `/api/invites/${token}`, null)
    expect(preview.statusCode).toBe(200)
    expect(preview.json()).toMatchObject({ campaignName: 'Mesa Cobertura', role: 'player' })

    const badAccept = await call('POST', `/api/invites/${token}/accept`, null, {
      email: 'nao-e-email',
      name: 'A',
      password: 'curta',
    })
    expect(badAccept.statusCode).toBe(400)

    // email ja existente (gm) -> 409 email_taken
    const taken = await call('POST', `/api/invites/${token}/accept`, null, {
      email: gm.email,
      name: 'Duplicado',
      password: 'senha-boa-1234',
    })
    expect(taken.statusCode).toBe(409)
    expect(taken.json().error).toBe('email_taken')

    const accept = await call('POST', `/api/invites/${token}/accept`, null, {
      email: `novo-${Date.now()}@example.com`,
      name: 'Novo Jogador',
      password: 'senha-boa-1234',
    })
    expect(accept.statusCode).toBe(201)
    expect(accept.json().campaignId).toBe(campaignId)
    expect(accept.headers['set-cookie']).toContain('mestral_sid=')
    expect(accept.json().user.email).toContain('@example.com')

    const invalidToken = await call('POST', '/api/invites/invalido/accept', null, {
      email: 'x@example.com',
      name: 'X',
      password: 'senha-boa-1234',
    })
    expect(invalidToken.statusCode).toBe(404)
    expect(invalidToken.json().error).toBe('invite_invalid')
  })

  it('personagens: DELETE apaga o personagem e uploads', async () => {
    const characterId = seedCharacter(ctx.db, { campaignId, ownerUserId: p1.id, name: 'Apagavel' })
    expect((await call('DELETE', `/api/characters/${characterId}`, gmTok)).statusCode).toBe(204)
    expect((await call('DELETE', '/api/characters/nao-existe', gmTok)).statusCode).toBe(404)
    expect(
      (
        await call('POST', `/api/campaigns/${campaignId}/characters`, p1Tok, {
          name: 'Sem Nome?',
        })
      ).statusCode,
    ).toBe(201)
  })

  it('notas: PATCH publicado/despublicado com eventos e DELETE com evento', async () => {
    const created = await call('POST', `/api/campaigns/${campaignId}/notes`, gmTok, {
      title: 'Nota Viva',
      body: 'corpo inicial',
      visibility: 'public',
      tags: ['mesa'],
      position: 1,
      requestId: 'note-1',
    })
    expect(created.statusCode).toBe(201)
    const noteId = created.json().note.id
    expect(created.json().event.payload.action).toBe('published')

    const retry = await call('POST', `/api/campaigns/${campaignId}/notes`, gmTok, {
      title: 'Nota Viva',
      body: 'corpo inicial',
      visibility: 'public',
      requestId: 'note-1',
    })
    expect(retry.statusCode).toBe(200)
    expect(retry.json().event).toBeNull()

    const got = await call('GET', `/api/campaigns/${campaignId}/notes/${noteId}`, p1Tok)
    expect(got.statusCode).toBe(200)
    expect(got.headers.etag).toBeTruthy()

    const patch = await call('PATCH', `/api/campaigns/${campaignId}/notes/${noteId}`, gmTok, {
      title: 'Nota Atualizada',
      expectedUpdatedAt: got.json().note.updatedAt,
    })
    expect(patch.statusCode).toBe(200)
    expect(patch.json().note.title).toBe('Nota Atualizada')
    expect(patch.json().event.payload.action).toBe('updated')

    const unpublished = await call('PATCH', `/api/campaigns/${campaignId}/notes/${noteId}`, gmTok, {
      visibility: 'gm_only',
    })
    expect(unpublished.statusCode).toBe(200)
    expect(unpublished.json().event.payload.action).toBe('unpublished')
    expect((await call('GET', `/api/campaigns/${campaignId}/notes/${noteId}`, p1Tok)).statusCode).toBe(404)

    const conflict = await call('PATCH', `/api/campaigns/${campaignId}/notes/${noteId}`, gmTok, {
      title: 'Conflito',
      expectedUpdatedAt: '2000-01-01T00:00:00.000Z',
    })
    expect(conflict.statusCode).toBe(409)
    expect(conflict.json().error).toBe('conflict')

    expect((await call('PATCH', `/api/campaigns/${campaignId}/notes/${noteId}`, p1Tok, { title: 'X' })).statusCode).toBe(403)
    expect((await call('DELETE', `/api/campaigns/${campaignId}/notes/nao-existe`, gmTok)).statusCode).toBe(404)
    expect((await call('DELETE', `/api/campaigns/${campaignId}/notes/${noteId}`, gmTok)).statusCode).toBe(204)
    expect((await call('GET', `/api/campaigns/${campaignId}/notes/${noteId}`, gmTok)).statusCode).toBe(404)
  })

  it('sessoes: CRUD com eventos e validacao de data', async () => {
    const invalid = await call('POST', `/api/campaigns/${campaignId}/sessions`, gmTok, {
      title: 'Sessao',
      date: '2026-02-30',
    })
    expect(invalid.statusCode).toBe(400)
    const created = await call('POST', `/api/campaigns/${campaignId}/sessions`, gmTok, {
      title: 'Sessao Zero',
      date: '2026-12-29',
      summary: 'inicio',
      requestId: 'sess-1',
    })
    expect(created.statusCode).toBe(201)
    const sessionId = created.json().session.id
    expect(created.json().event.payload.action).toBe('created')

    const list = await call('GET', `/api/campaigns/${campaignId}/sessions`, p1Tok)
    expect(list.statusCode).toBe(200)
    expect(list.json().sessions.some((s) => s.id === sessionId)).toBe(true)

    const one = await call('GET', `/api/campaigns/${campaignId}/sessions/${sessionId}`, p1Tok)
    expect(one.statusCode).toBe(200)
    expect(one.json().session.title).toBe('Sessao Zero')

    const patch = await call('PATCH', `/api/campaigns/${campaignId}/sessions/${sessionId}`, gmTok, {
      summary: 'atualizado',
    })
    expect(patch.statusCode).toBe(200)
    expect(patch.json().event.payload.action).toBe('updated')

    expect((await call('POST', `/api/campaigns/${campaignId}/sessions`, p1Tok, { title: 'X', date: '2026-01-01' })).statusCode).toBe(403)
    expect((await call('PATCH', `/api/campaigns/${campaignId}/sessions/${sessionId}`, gmTok, {})).statusCode).toBe(400)
    expect((await call('DELETE', `/api/campaigns/${campaignId}/sessions/nao-existe`, gmTok)).statusCode).toBe(404)
    const del = await call('DELETE', `/api/campaigns/${campaignId}/sessions/${sessionId}`, gmTok)
    expect(del.statusCode).toBe(204)
    expect((await call('GET', `/api/campaigns/${campaignId}/sessions/${sessionId}`, gmTok)).statusCode).toBe(404)
  })

  it('combate: combatentes, condicoes, roll-initiatives, encerrar e 304', async () => {
    const charA = seedCharacter(ctx.db, { campaignId, ownerUserId: p1.id, name: 'Guerreiro' })
    const create = await call('POST', `/api/campaigns/${campaignId}/combat`, gmTok, { title: 'Duelo' })
    expect(create.statusCode).toBe(201)
    expect((await call('POST', `/api/campaigns/${campaignId}/combat`, gmTok, { title: 'Outro' })).statusCode).toBe(409)

    const added = await call('POST', `/api/campaigns/${campaignId}/combat/combatants`, gmTok, {
      name: 'Goblin',
      initiative: 12,
    })
    expect(added.statusCode).toBe(201)
    const goblinId = added.json().combat.combatants[0].id

    // vincula personagem via PATCH (e testa conflito)
    const patched = await call(
      'PATCH',
      `/api/campaigns/${campaignId}/combat/combatants/${goblinId}`,
      gmTok,
      { characterId: charA, expectedUpdatedAt: added.json().combat.updatedAt },
    )
    expect(patched.statusCode).toBe(200)
    expect(patched.json().combat.combatants[0].characterId).toBe(charA)
    const conflict = await call(
      'PATCH',
      `/api/campaigns/${campaignId}/combat/combatants/${goblinId}`,
      gmTok,
      { initiative: 3, expectedUpdatedAt: '2000-01-01T00:00:00.000Z' },
    )
    expect(conflict.statusCode).toBe(409)

    // condicoes: aplicar, idempotencia por requestId, erro de catalogo, remover
    const cond = await call(
      'POST',
      `/api/campaigns/${campaignId}/combat/combatants/${goblinId}/conditions`,
      gmTok,
      { conditionId: 'poisoned', duration: '3 turnos', requestId: 'cond-1' },
    )
    expect(cond.statusCode).toBe(201)
    expect(cond.json().condition).toMatchObject({ conditionId: 'poisoned' })
    const condRetry = await call(
      'POST',
      `/api/campaigns/${campaignId}/combat/combatants/${goblinId}/conditions`,
      gmTok,
      { conditionId: 'poisoned', requestId: 'cond-1' },
    )
    expect(condRetry.statusCode).toBe(200)
    const badCond = await call(
      'POST',
      `/api/campaigns/${campaignId}/combat/combatants/${goblinId}/conditions`,
      gmTok,
      { conditionId: 'inexistente' },
    )
    expect(badCond.statusCode).toBe(400)
    const missingCond = await call(
      'POST',
      `/api/campaigns/${campaignId}/combat/combatants/nao-existe/conditions`,
      gmTok,
      { conditionId: 'poisoned' },
    )
    expect(missingCond.statusCode).toBe(404)

    const removedCond = await call(
      'DELETE',
      `/api/campaigns/${campaignId}/combat/combatants/${goblinId}/conditions/poisoned`,
      gmTok,
    )
    expect(removedCond.statusCode).toBe(200)
    expect(removedCond.json().event.payload.action).toBe('condition_removed')
    expect(
      (
        await call(
          'DELETE',
          `/api/campaigns/${campaignId}/combat/combatants/${goblinId}/conditions/poisoned`,
          gmTok,
        )
      ).statusCode,
    ).toBe(404)

    // roll-initiatives (vinculado)
    const rolled = await call('POST', `/api/campaigns/${campaignId}/combat/roll-initiatives`, gmTok, {})
    expect(rolled.statusCode).toBe(200)
    expect(rolled.json().rolled).toHaveLength(1)
    expect(rolled.json().events.length).toBeGreaterThan(0)

    // GET 200 + 304 condicional
    const combat = await call('GET', `/api/campaigns/${campaignId}/combat`, p1Tok)
    expect(combat.statusCode).toBe(200)
    const etag = combat.headers.etag
    expect(etag).toBeTruthy()
    const notModified = await call('GET', `/api/campaigns/${campaignId}/combat`, p1Tok)
    expect(notModified.statusCode).toBe(200)
    const cond304 = await ctx.app.inject({
      method: 'GET',
      url: `/api/campaigns/${campaignId}/combat`,
      headers: { ...authHeaders(p1Tok), 'if-none-match': etag },
    })
    expect(cond304.statusCode).toBe(304)

    // remover combatente -> 204
    const removed = await call(
      'DELETE',
      `/api/campaigns/${campaignId}/combat/combatants/${goblinId}`,
      gmTok,
    )
    expect(removed.statusCode).toBe(204)

    // sem vinculados -> 409 no_linked_combatants
    const noLinked = await call('POST', `/api/campaigns/${campaignId}/combat/roll-initiatives`, gmTok, {})
    expect(noLinked.statusCode).toBe(409)
    expect(noLinked.json().error).toBe('no_linked_combatants')

    // encerrar
    const end = await call('POST', `/api/campaigns/${campaignId}/combat/end`, gmTok)
    expect(end.statusCode).toBe(200)
    expect(end.json().event.payload.action).toBe('ended')
    expect((await call('GET', `/api/campaigns/${campaignId}/combat`, p1Tok)).json().combat).toBeNull()
    expect((await call('POST', `/api/campaigns/${campaignId}/combat/end`, gmTok)).statusCode).toBe(404)
  })

  it('biblioteca de NPCs: CRUD, from-catalog, duplicate, shares e projecao', async () => {
    const doc = defaultStatblock('Lobo')
    const created = await call('POST', '/api/statblocks', gmTok, doc)
    expect(created.statusCode).toBe(201)
    const id = created.json().statblock.id

    const list = await call('GET', '/api/statblocks', gmTok)
    expect(list.statusCode).toBe(200)
    expect(list.json().statblocks.some((s) => s.id === id)).toBe(true)
    expect((await call('GET', '/api/statblocks', p1Tok)).statusCode).toBe(403)

    const one = await call('GET', `/api/statblocks/${id}`, gmTok)
    expect(one.statusCode).toBe(200)
    expect((await call('GET', '/api/statblocks/nao-existe', gmTok)).statusCode).toBe(404)

    const put = await call('PUT', `/api/statblocks/${id}`, gmTok, {
      ...doc,
      name: 'Lobo Alfa',
      ac: 14,
    })
    expect(put.statusCode).toBe(200)
    expect(put.json().statblock.name).toBe('Lobo Alfa')
    expect((await call('PUT', `/api/statblocks/${id}`, gmTok, { name: 'Sem schema' })).statusCode).toBe(400)

    const monster = searchCatalog({ q: 'goblin', type: 'monsters', limit: 5 })
    const index = monster.results[0]?.index
    expect(index).toBeTruthy()
    const fromCatalog = await call('POST', '/api/statblocks/from-catalog', gmTok, { index })
    expect(fromCatalog.statusCode).toBe(201)
    expect(fromCatalog.json().statblock.statblock.tags).toContain('SRD 5.2.1')
    expect(
      (await call('POST', '/api/statblocks/from-catalog', gmTok, { index: 'nao-existe-xyz' })).statusCode,
    ).toBe(404)

    const duplicate = await call('POST', `/api/statblocks/${id}/duplicate`, gmTok)
    expect(duplicate.statusCode).toBe(201)
    expect(duplicate.json().statblock.name).toContain('Cópia')

    const share = await call(
      'PUT',
      `/api/campaigns/${campaignId}/statblocks/${id}/share`,
      gmTok,
      { fields: ['name', 'ac', 'hp'] },
    )
    expect(share.statusCode).toBe(200)
    const projected = await call('GET', `/api/campaigns/${campaignId}/statblocks`, p1Tok)
    expect(projected.statusCode).toBe(200)
    const entry = projected.json().statblocks.find((s) => s.id === id)
    expect(entry).toBeTruthy()
    expect(entry.fields).toEqual(['name', 'ac', 'hp'])
    expect(entry.statblock.name).toBe('Lobo Alfa')
    expect(entry.statblock).not.toHaveProperty('skills')

    const unshare = await call(
      'DELETE',
      `/api/campaigns/${campaignId}/statblocks/${id}/share`,
      gmTok,
    )
    expect(unshare.statusCode).toBe(204)
    expect(
      (
        await call('GET', `/api/campaigns/${campaignId}/statblocks`, p1Tok)
      ).json().statblocks.some((s) => s.id === id),
    ).toBe(false)

    expect((await call('DELETE', `/api/statblocks/${id}`, gmTok)).statusCode).toBe(204)
    expect((await call('GET', `/api/statblocks/${id}`, gmTok)).statusCode).toBe(404)
  })

  it('reset de senha: GM gera codigo, usuario troca (200 + cookie) e codigo invalido -> 404', async () => {
    const reset = await call(
      'POST',
      `/api/campaigns/${campaignId}/members/${p1.id}/password-reset`,
      gmTok,
      {},
    )
    expect(reset.statusCode).toBe(201)
    const token = reset.json().passwordReset.token
    expect(token).toBeTruthy()
    // alvo GM -> 400
    expect(
      (
        await call(
          'POST',
          `/api/campaigns/${campaignId}/members/${gm.id}/password-reset`,
          gmTok,
          {},
        )
      ).statusCode,
    ).toBe(400)
    // jogador gerando -> 403
    expect(
      (
        await call(
          'POST',
          `/api/campaigns/${campaignId}/members/${p1.id}/password-reset`,
          p1Tok,
          {},
        )
      ).statusCode,
    ).toBe(403)

    const applied = await call('POST', '/api/auth/password-reset', null, {
      token,
      password: 'nova-senha-forte-1',
    })
    expect(applied.statusCode).toBe(200)
    expect(applied.headers['set-cookie']).toContain('mestral_sid=')
    expect(applied.json().user.id).toBe(p1.id)

    const reused = await call('POST', '/api/auth/password-reset', null, {
      token,
      password: 'outra-senha-forte-2',
    })
    expect(reused.statusCode).toBe(404)
    expect(reused.json().error).toBe('reset_invalid')

    const invalid = await call('POST', '/api/auth/password-reset', null, {
      token: 'codigo-errado',
      password: 'curta',
    })
    expect(invalid.statusCode).toBe(400)
  })
})
