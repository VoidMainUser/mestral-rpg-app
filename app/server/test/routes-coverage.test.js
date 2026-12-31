import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { defaultStatblock } from '../src/statblock-schema.js'
import { searchCatalog } from '../src/catalog.js'
import {
  authHeaders,
  createTestContext,
  extractInviteToken,
  jsonHeaders,
  outbox,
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
    ctx = await createTestContext({
      env: {
        MAIL_FROM: 'Mestral RPG <nao-responda@mestral-rpg.com.br>',
        MAIL_LINK_BASE: 'https://mestral-rpg.com.br',
      },
    })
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
    const email1 = 'convite-1@example.com'
    const created = await call('POST', `/api/campaigns/${campaignId}/invites`, gmTok, {
      email: 'Convite-1@Example.com',
      note: 'Bruno',
      expiresInDays: 2,
      requestId: 'inv-idem-1',
    })
    expect(created.statusCode).toBe(201)
    const invite = created.json().invite
    expect(invite.role).toBe('player')
    expect(invite.email).toBe(email1)
    expect(invite.note).toBe('Bruno')
    expect(invite.status).toBe('pending')
    // DI-01: o token NÃO volta na resposta — só no e-mail (mailer stub)
    expect(invite.token).toBeUndefined()
    expect(invite.emailSent).toBe(true)
    const mail1 = outbox(ctx.app).filter((m) => m.to === email1).pop()
    expect(mail1.subject).toContain('convidou você para a mesa «Mesa Cobertura»')
    expect(mail1.text).toContain('https://')
    const token1 = extractInviteToken(mail1)
    expect(token1).toBeTruthy()

    // retry idempotente (mesmo requestId) → 200, mesmo convite, sem novo e-mail
    const mailsBefore = outbox(ctx.app).length
    const retry = await call('POST', `/api/campaigns/${campaignId}/invites`, gmTok, {
      email: email1,
      requestId: 'inv-idem-1',
    })
    expect(retry.statusCode).toBe(200)
    expect(retry.json().invite.id).toBe(invite.id)
    expect(retry.json().emailSent).toBe(false)
    expect(outbox(ctx.app).length).toBe(mailsBefore)

    // mesmo e-mail pendente → 200 duplicate:true sem e-mail novo
    const dup = await call('POST', `/api/campaigns/${campaignId}/invites`, gmTok, {
      email: email1,
    })
    expect(dup.statusCode).toBe(200)
    expect(dup.json().duplicate).toBe(true)
    expect(dup.json().invite.id).toBe(invite.id)

    const list = await call('GET', `/api/campaigns/${campaignId}/invites`, gmTok)
    expect(list.statusCode).toBe(200)
    expect(list.json().invites.some((i) => i.id === invite.id && i.status === 'pending')).toBe(true)
    expect((await call('GET', `/api/campaigns/${campaignId}/invites`, p1Tok)).statusCode).toBe(403)

    const revoke = await call('DELETE', `/api/campaigns/${campaignId}/invites/${invite.id}`, gmTok)
    expect(revoke.statusCode).toBe(204)
    const afterRevoke = await call('GET', `/api/invites/${token1}`, null)
    expect(afterRevoke.statusCode).toBe(404)
    expect(afterRevoke.json().error).toBe('invite_invalid')
    expect((await call('DELETE', `/api/campaigns/${campaignId}/invites/nao-existe`, gmTok)).statusCode).toBe(404)

    const second = await call('POST', `/api/campaigns/${campaignId}/invites`, gmTok, {
      email: 'convite-2@example.com',
    })
    expect(second.statusCode).toBe(201)
    const token = extractInviteToken(
      outbox(ctx.app).filter((m) => m.to === 'convite-2@example.com').pop(),
    )
    expect(token).toBeTruthy()
    const preview = await call('GET', `/api/invites/${token}`, null)
    expect(preview.statusCode).toBe(200)
    expect(preview.json()).toMatchObject({
      campaignName: 'Mesa Cobertura',
      role: 'player',
      inviterName: 'GM',
      emailMasked: 'c•••@example.com',
      legacyLinkOnly: false,
      sessionEmailMatches: null,
      alreadyMember: null,
      campaignId: null,
    })

    const badAccept = await call('POST', `/api/invites/${token}/accept`, null, {
      email: 'nao-e-email',
      name: 'A',
      password: 'curta',
    })
    expect(badAccept.statusCode).toBe(400)

    // email ja existente (gm) em convite de outro email → 403 invite_email_mismatch (SA3-01)
    const taken = await call('POST', `/api/invites/${token}/accept`, null, {
      email: gm.email,
      name: 'Duplicado',
      password: 'senha-boa-1234',
    })
    expect(taken.statusCode).toBe(403)
    expect(taken.json().error).toBe('invite_email_mismatch')
    // convite para o e-mail do gm → 409 email_taken
    const gmInvite = await call('POST', `/api/campaigns/${campaignId}/invites`, gmTok, {
      email: gm.email,
    })
    expect(gmInvite.statusCode).toBe(201)
    const gmToken = extractInviteToken(
      outbox(ctx.app).filter((m) => m.to === gm.email).pop(),
    )
    const takenReal = await call('POST', `/api/invites/${gmToken}/accept`, null, {
      email: gm.email,
      name: 'Duplicado',
      password: 'senha-boa-1234',
    })
    expect(takenReal.statusCode).toBe(409)
    expect(takenReal.json().error).toBe('email_taken')

    const accept = await call('POST', `/api/invites/${token}/accept`, null, {
      email: 'convite-2@example.com',
      name: 'Novo Jogador',
      password: 'senha-boa-1234',
    })
    expect(accept.statusCode).toBe(201)
    expect(accept.json().campaignId).toBe(campaignId)
    expect(accept.headers['set-cookie']).toContain('mestral_sid=')
    expect(accept.json().user.email).toContain('@example.com')
    expect(accept.json().user).toMatchObject({ hasPassword: true, hasGoogle: false })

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

  it('troca de senha autenticada (S-01): 401 sem sessao, 401 atual errada, 200 + cookie novo revoga antigas, extra -> 400', async () => {
    const { createUser } = await import('../src/auth.js')
    const user = await createUser(ctx.db, {
      email: 'troca@example.com',
      name: 'Troca',
      password: 'senha-atual-123',
    })
    const s1 = sessionFor(ctx.db, user.id).token
    const s2 = sessionFor(ctx.db, user.id).token

    const noAuth = await call('POST', '/api/auth/change-password', null, {
      currentPassword: 'senha-atual-123',
      newPassword: 'nova-senha-forte-1',
    })
    expect(noAuth.statusCode).toBe(401)

    const extra = await call('POST', '/api/auth/change-password', s1, {
      currentPassword: 'senha-atual-123',
      newPassword: 'nova-senha-forte-1',
      extra: true,
    })
    expect(extra.statusCode).toBe(400)
    expect(extra.json().error).toBe('invalid_input')

    const wrong = await call('POST', '/api/auth/change-password', s1, {
      currentPassword: 'senha-errada-xx',
      newPassword: 'nova-senha-forte-1',
    })
    expect(wrong.statusCode).toBe(401)
    expect(wrong.json().error).toBe('invalid_credentials')
    expect((await call('GET', '/api/auth/me', s1)).statusCode).toBe(200)

    const ok = await call('POST', '/api/auth/change-password', s1, {
      currentPassword: 'senha-atual-123',
      newPassword: 'nova-senha-forte-1',
    })
    expect(ok.statusCode).toBe(200)
    expect(ok.json().user.id).toBe(user.id)
    expect(ok.headers['set-cookie']).toContain('mestral_sid=')
    const newCookie = ok.headers['set-cookie'].split(';')[0].replace('mestral_sid=', '')

    // sessões antigas (inclusive a que pediu a troca) revogadas
    expect((await call('GET', '/api/auth/me', s1)).statusCode).toBe(401)
    expect((await call('GET', '/api/auth/me', s2)).statusCode).toBe(401)
    expect((await call('GET', '/api/auth/me', newCookie)).statusCode).toBe(200)

    const oldLogin = await call('POST', '/api/auth/login', null, {
      email: 'troca@example.com',
      password: 'senha-atual-123',
    })
    expect(oldLogin.statusCode).toBe(401)
    const newLogin = await call('POST', '/api/auth/login', null, {
      email: 'troca@example.com',
      password: 'nova-senha-forte-1',
    })
    expect(newLogin.statusCode).toBe(200)

    // rotas do reset delegado removidas (S-01)
    expect(
      (
        await call('POST', `/api/campaigns/${campaignId}/members/${p1.id}/password-reset`, gmTok, {})
      ).statusCode,
    ).toBe(404)
    expect(
      (
        await call('POST', '/api/auth/password-reset', null, {
          token: 'codigo-errado',
          password: 'nova-senha-forte-1',
        })
      ).statusCode,
    ).toBe(404)
  })

  it('idempotencia de campanha escopada ao dono (S-03): GM nunca recebe campanha alheia com mesmo requestId', async () => {
    const c1 = await call('POST', '/api/campaigns', p1Tok, { name: 'Mesa P1', requestId: 'req-compartilhado' })
    expect(c1.statusCode).toBe(201)
    const id1 = c1.json().campaign.id
    const c2 = await call('POST', '/api/campaigns', outTok, { name: 'Mesa Fora', requestId: 'req-compartilhado' })
    expect(c2.statusCode).toBe(201)
    const id2 = c2.json().campaign.id
    expect(id2).not.toBe(id1)

    const r1 = await call('POST', '/api/campaigns', p1Tok, { name: 'Mesa P1', requestId: 'req-compartilhado' })
    expect(r1.statusCode).toBe(200)
    expect(r1.json().campaign.id).toBe(id1)
    const r2 = await call('POST', '/api/campaigns', outTok, { name: 'Mesa Fora', requestId: 'req-compartilhado' })
    expect(r2.statusCode).toBe(200)
    expect(r2.json().campaign.id).toBe(id2)

    // import com x-request-id igual ao id de outra conta não devolve a campanha alheia:
    // gm nunca criou campanha com esse requestId -> importa de verdade (201), nunca 200 com id1
    const exported = await call('GET', `/api/campaigns/${campaignId}/export`, gmTok)
    expect(exported.statusCode).toBe(200)
    const imported = await ctx.app.inject({
      method: 'POST',
      url: '/api/campaigns/import',
      headers: jsonHeaders(gmTok, { 'x-request-id': 'req-compartilhado' }),
      payload: exported.json(),
    })
    expect(imported.statusCode).toBe(201)
    expect(imported.json().campaign.id).not.toBe(id1)
    // out, que criou a própria campanha com esse requestId, deduplica só a dele (200 id2)
    const ownDedupe = await ctx.app.inject({
      method: 'POST',
      url: '/api/campaigns/import',
      headers: jsonHeaders(outTok, { 'x-request-id': 'req-compartilhado' }),
      payload: exported.json(),
    })
    expect(ownDedupe.statusCode).toBe(200)
    expect(ownDedupe.json()).toEqual({ campaignId: id2, deduped: true })
  })
})
