import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import {
  authHeaders,
  createTestContext,
  jsonHeaders,
  seedCampaign,
  seedCharacter,
  seedUser,
  sessionFor,
  sheetWithHp,
} from './helpers.js'

function sheet(initiative, hp = 12) {
  return sheetWithHp({
    hp: { current: hp, temp: 0, deathSaves: { successes: 0, failures: 0 } },
    overrides: {
      ac: null,
      hpMax: 12,
      initiative,
      passivePerception: null,
      speed: null,
      preparedLimit: null,
      slotMax: null,
    },
  })
}

describe('combate, morte, hp e V/D — rotas da Fase B', () => {
  let ctx
  let gm, p1, p2
  let gmTok, p1Tok, p2Tok
  const rngQueue = []

  beforeAll(async () => {
    ctx = await createTestContext({
      rng: (sides) => {
        const value = rngQueue.length > 0 ? rngQueue.shift() : 10
        return Math.min(sides, Math.max(1, value))
      },
    })
    gm = seedUser(ctx.db, { name: 'GM' })
    p1 = seedUser(ctx.db, { name: 'P1' })
    p2 = seedUser(ctx.db, { name: 'P2' })
    gmTok = sessionFor(ctx.db, gm.id).token
    p1Tok = sessionFor(ctx.db, p1.id).token
    p2Tok = sessionFor(ctx.db, p2.id).token
  })

  afterAll(async () => {
    await ctx.cleanup()
  })

  beforeEach(() => {
    rngQueue.length = 0
  })

  function freshCampaign({ chars = [] } = {}) {
    const campaignId = seedCampaign(ctx.db, { name: 'Mesa', gmId: gm.id, players: [p1, p2] })
    const characters = chars.map((cfg) =>
      seedCharacter(ctx.db, {
        campaignId,
        ownerUserId: cfg.owner === 'gm' ? gm.id : cfg.owner === 'p2' ? p2.id : p1.id,
        name: cfg.name,
        sheet: cfg.sheet ?? sheet(0),
      }),
    )
    return { campaignId, characters }
  }

  const post = (url, token, payload) =>
    ctx.app.inject({
      method: 'POST',
      url,
      headers: jsonHeaders(token),
      payload: payload ?? {},
    })

  it('iniciar combate das fichas: iniciativa rolada no servidor, ordem e deathState no DTO', async () => {
    const { campaignId, characters } = freshCampaign({
      chars: [
        { name: 'Lira', sheet: sheet(3) },
        { name: 'Bram', sheet: sheet(0) },
      ],
    })
    // Lira: 1d20=8 +3 = 11; Bram: 1d20=15 +0 = 15 (ordem pedida explicita)
    rngQueue.push(8, 15)
    const start = await post(`/api/campaigns/${campaignId}/combat/from-sheets`, gmTok, {
      title: 'Emboscada',
      characterIds: [characters[0], characters[1]],
      requestId: 'combat-start-1',
    })
    expect(start.statusCode).toBe(201)
    const body = start.json()
    expect(body.combat.combatants.map((c) => c.name)).toEqual(['Bram', 'Lira'])
    expect(body.rolled).toHaveLength(2)
    expect(body.rolled[0]).toMatchObject({ name: 'Lira', die: 8, modifier: 3, initiative: 11 })
    expect(body.event.payload.action).toBe('created')

    const lira = body.combat.combatants.find((c) => c.name === 'Lira')
    expect(lira.deathState).toBe('conscious')
    expect(lira.linked.deathState).toBe('conscious')
    expect(lira.linked.deathSaves).toEqual({ successes: 0, failures: 0 })
    expect(lira.linked.hp).toEqual({ current: 12, max: 12, temp: 0 })

    // combatente avulso: deathState null e sem linked
    const add = await post(`/api/campaigns/${campaignId}/combat/combatants`, gmTok, {
      name: 'Goblin',
      initiative: 14,
    })
    expect(add.statusCode).toBe(201)
    const goblin = add.json().combat.combatants.find((c) => c.name === 'Goblin')
    expect(goblin.deathState).toBeNull()
    expect(goblin.linked).toBeUndefined()

    // idempotencia de created (retry nao duplica)
    const retry = await post(`/api/campaigns/${campaignId}/combat/from-sheets`, gmTok, {
      title: 'Emboscada',
      characterIds: [characters[0], characters[1]],
      requestId: 'combat-start-1',
    })
    expect(retry.statusCode).toBe(200)
    expect(retry.json().combat.combatants).toHaveLength(3)
    expect(characters).toHaveLength(2)
  })

  it('avancar/recuar turno e pular turno (skip-turn) com idempotencia skip-', async () => {
    const { campaignId, characters } = freshCampaign({
      chars: [{ name: 'Lira', sheet: sheet(2) }, { name: 'Bram', sheet: sheet(1) }],
    })
    rngQueue.push(10, 10) // Lira 12, Bram 11
    const start = await post(`/api/campaigns/${campaignId}/combat/from-sheets`, gmTok, {
      title: 'C',
      characterIds: [characters[0], characters[1]],
    })
    expect(start.statusCode).toBe(201)
    let combat = start.json().combat
    expect(combat.combatants.map((c) => c.name)).toEqual(['Lira', 'Bram'])
    expect(combat.currentTurn).toBe(0)
    expect(combat.currentCombatantId).toBe(combat.combatants[0].id)

    const adv = await post(`/api/campaigns/${campaignId}/combat/advance`, gmTok, {})
    expect(adv.statusCode).toBe(200)
    expect(adv.json().event.payload.action).toBe('turn_advanced')
    expect(adv.json().combat.currentTurn).toBe(1)

    const prev = await post(`/api/campaigns/${campaignId}/combat/advance`, gmTok, {
      direction: 'previous',
    })
    expect(prev.statusCode).toBe(200)
    expect(prev.json().event.payload.action).toBe('turn_retreated')
    expect(prev.json().combat.currentTurn).toBe(0)

    // skip-turn com requestId sem prefixo -> 400
    const bad = await post(`/api/campaigns/${campaignId}/combat/skip-turn`, gmTok, {
      requestId: 'sem-prefixo',
    })
    expect(bad.statusCode).toBe(400)
    expect(bad.json().error).toBe('invalid_input')

    // skip-turn valido: pula Lira (turno 0 -> 1)
    const skip = await post(`/api/campaigns/${campaignId}/combat/skip-turn`, gmTok, {
      requestId: 'skip-abc-123',
    })
    expect(skip.statusCode).toBe(200)
    const skipBody = skip.json()
    expect(skipBody.event.payload).toMatchObject({
      action: 'turn_skipped',
      skippedCombatantId: combat.combatants[0].id,
      skippedName: 'Lira',
      round: 1,
      currentTurn: 1,
      currentCombatantId: combat.combatants[1].id,
    })
    expect(skipBody.combat.currentTurn).toBe(1)

    // retry idempotente: mesmo evento, turno nao anda de novo
    const skipRetry = await post(`/api/campaigns/${campaignId}/combat/skip-turn`, gmTok, {
      requestId: 'skip-abc-123',
    })
    expect(skipRetry.statusCode).toBe(200)
    expect(skipRetry.json().event.id).toBe(skipBody.event.id)
    expect(skipRetry.json().combat.currentTurn).toBe(1)

    // pulou Bram (turno 1 -> volta ao 0, rodada 2)
    const skip2 = await post(`/api/campaigns/${campaignId}/combat/skip-turn`, gmTok, {})
    expect(skip2.statusCode).toBe(200)
    expect(skip2.json().event.payload).toMatchObject({
      skippedName: 'Bram',
      round: 2,
      currentTurn: 0,
    })
    // jogador nao pula
    const asPlayer = await post(`/api/campaigns/${campaignId}/combat/skip-turn`, p1Tok, {})
    expect(asPlayer.statusCode).toBe(403)

    // encerrar e depois skip -> 404 combat_not_found
    const end = await post(`/api/campaigns/${campaignId}/combat/end`, gmTok, {})
    expect(end.statusCode).toBe(200)
    const afterEnd = await post(`/api/campaigns/${campaignId}/combat/skip-turn`, gmTok, {})
    expect(afterEnd.statusCode).toBe(404)
    expect(afterEnd.json().error).toBe('combat_not_found')
    expect(characters).toHaveLength(2)
  })

  it('skip-turn sem combatentes -> 409 no_combatants', async () => {
    const { campaignId } = freshCampaign()
    const created = await post(`/api/campaigns/${campaignId}/combat`, gmTok, { title: 'Vazio' })
    expect(created.statusCode).toBe(201)
    const skip = await post(`/api/campaigns/${campaignId}/combat/skip-turn`, gmTok, {})
    expect(skip.statusCode).toBe(409)
    expect(skip.json().error).toBe('no_combatants')
  })

  it('POST /hp: dano, temp, absorcao, cura, critico, excedente e evento hp estendido', async () => {
    const { campaignId, characters } = freshCampaign({ chars: [{ name: 'Lira' }] })
    const [characterId] = characters
    const url = `/api/campaigns/${campaignId}/characters/${characterId}/hp`

    // temp substitui (nao soma)
    let res = await post(url, p1Tok, { op: 'temp', amount: 4 })
    expect(res.statusCode).toBe(200)
    expect(res.json().sheet.hp.temp).toBe(4)
    expect(res.json().event.payload).toMatchObject({
      action: 'hp_changed',
      before: 12,
      after: 12,
      max: 12,
      cause: 'temp',
      deathState: 'conscious',
      deathSaves: { successes: 0, failures: 0 },
    })
    res = await post(url, p1Tok, { op: 'temp', amount: 2 })
    expect(res.json().sheet.hp.temp).toBe(2)

    // dano absorve temp e reduz current; note entra no payload
    res = await post(url, p1Tok, { op: 'damage', amount: 7, note: 'espada' })
    expect(res.statusCode).toBe(200)
    expect(res.json().sheet.hp).toMatchObject({ current: 7, temp: 0 })
    expect(res.json().event.payload).toMatchObject({
      before: 12,
      after: 7,
      cause: 'damage',
      note: 'espada',
    })
    expect(res.json().character.updatedAt).toBeTruthy()

    // dano leva a 0 -> dying + evento deathSaves 0/0
    res = await post(url, p1Tok, { op: 'damage', amount: 7 })
    expect(res.json().sheet.hp.current).toBe(0)
    expect(res.json().derived.hp.deathState).toBe('dying')
    expect(res.json().event.payload).toMatchObject({
      before: 7,
      after: 0,
      deathState: 'dying',
      deathSaves: { successes: 0, failures: 0 },
    })

    // dano em 0 PV: 1 falha; critico: 2 falhas
    res = await post(url, p1Tok, { op: 'damage', amount: 2 })
    expect(res.json().sheet.hp.deathSaves).toEqual({ successes: 0, failures: 1 })
    res = await post(url, p1Tok, { op: 'damage', amount: 2, critical: true })
    expect(res.json().sheet.hp.deathSaves).toEqual({ successes: 0, failures: 3 })
    expect(res.json().derived.hp.deathState).toBe('dead')

    // cura > 0 volta consciente e zera contadores
    res = await post(url, p1Tok, { op: 'heal', amount: 4 })
    expect(res.statusCode).toBe(200)
    expect(res.json().sheet.hp.current).toBe(4)
    expect(res.json().sheet.hp.deathSaves).toEqual({ successes: 0, failures: 0 })
    expect(res.json().derived.hp.deathState).toBe('conscious')
    expect(res.json().event.payload).toMatchObject({ before: 0, after: 4, cause: 'heal' })

    // excedente >= max a partir de PV > 0 -> morte imediata
    const second = freshCampaign({ chars: [{ name: 'Bram' }] })
    const urlB = `/api/campaigns/${second.campaignId}/characters/${second.characters[0]}/hp`
    await post(urlB, p1Tok, { op: 'damage', amount: 9 }) // 12 -> 3
    res = await post(urlB, p1Tok, { op: 'damage', amount: 15 }) // leftover 12 >= 12
    expect(res.json().sheet.hp.current).toBe(0)
    expect(res.json().sheet.hp.deathSaves.failures).toBe(3)
    expect(res.json().derived.hp.deathState).toBe('dead')
  })

  it('POST /hp: validacao, autorizacao e idempotencia', async () => {
    const { campaignId, characters } = freshCampaign({
      chars: [{ name: 'Lira' }, { name: 'Bram', owner: 'p2' }],
    })
    const [lira, bram] = characters
    const url = `/api/campaigns/${campaignId}/characters/${lira}/hp`

    expect((await post(url, p1Tok, { op: 'damage', amount: 0 })).statusCode).toBe(400)
    expect((await post(url, p1Tok, { op: 'damage', amount: -1 })).statusCode).toBe(400)
    expect((await post(url, p1Tok, { op: 'voar', amount: 1 })).statusCode).toBe(400)
    expect((await post(url, p1Tok, { op: 'damage', amount: 1, extra: true })).statusCode).toBe(400)
    // p2 nao gerencia ficha de p1
    const other = await post(url, p2Tok, { op: 'damage', amount: 1 })
    expect(other.statusCode).toBe(404)
    expect(other.json().error).toBe('not_found')
    // nao-membro
    const outsider = seedUser(ctx.db, { name: 'Fora' })
    const outTok = sessionFor(ctx.db, outsider.id).token
    expect((await post(url, outTok, { op: 'damage', amount: 1 })).statusCode).toBe(404)
    // GM gerencia
    expect((await post(url, gmTok, { op: 'damage', amount: 1 })).statusCode).toBe(200)

    // idempotencia: mesmo requestId devolve o mesmo evento e nao aplica 2x
    const first = await post(url, p1Tok, { op: 'damage', amount: 3, requestId: 'hp-idem-1' })
    expect(first.statusCode).toBe(200)
    const after = first.json().sheet.hp.current
    const retry = await post(url, p1Tok, { op: 'damage', amount: 3, requestId: 'hp-idem-1' })
    expect(retry.statusCode).toBe(200)
    expect(retry.json().event.id).toBe(first.json().event.id)
    expect(retry.json().sheet.hp.current).toBe(after)
    const rows = ctx.db
      .prepare("SELECT COUNT(*) AS n FROM events WHERE campaign_id = ? AND type = 'hp' AND request_id = 'hp-idem-1'")
      .get(campaignId).n
    expect(rows).toBe(1)
    expect(bram).toBeTruthy()
  })

  it('death-save: 409 not_dying, nat 20, nat 1, 10+, 2-9, 3/3 e idempotencia', async () => {
    const { campaignId, characters } = freshCampaign({ chars: [{ name: 'Lira' }] })
    const [characterId] = characters
    const hpUrl = `/api/campaigns/${campaignId}/characters/${characterId}/hp`
    const saveUrl = `/api/campaigns/${campaignId}/characters/${characterId}/death-save`

    // PV > 0 -> 409 not_dying
    let res = await post(saveUrl, p1Tok, {})
    expect(res.statusCode).toBe(409)
    expect(res.json().error).toBe('not_dying')

    // leva a 0 PV
    await post(hpUrl, p1Tok, { op: 'damage', amount: 12 })

    // nat 20: volta com 1 PV, zera, emite hpEvent, grava roll auditavel
    rngQueue.push(20)
    res = await post(saveUrl, p1Tok, { requestId: 'ds-1' })
    expect(res.statusCode).toBe(201)
    const nat20 = res.json()
    expect(nat20.sheet.hp).toMatchObject({ current: 1, deathSaves: { successes: 0, failures: 0 } })
    expect(nat20.derived.hp.deathState).toBe('conscious')
    expect(nat20.roll).toMatchObject({ expression: '1d20', dc: 10 })
    expect(nat20.roll.result.total).toBe(20)
    expect(nat20.roll.result.groups[0].dice[0]).toEqual({ sides: 20, value: 20, kept: true })
    expect(nat20.event.type).toBe('death_save')
    expect(nat20.event.visibility).toBe('public')
    expect(nat20.event.payload).toMatchObject({
      characterId,
      characterName: 'Lira',
      d20: 20,
      outcome: 'critical_success',
      successes: 0,
      failures: 0,
      deathState: 'conscious',
      manual: false,
      requestId: 'ds-1',
    })
    expect(nat20.event.payload.rollId).toBe(nat20.roll.id)
    expect(nat20.hpEvent.type).toBe('hp')
    expect(nat20.hpEvent.payload).toMatchObject({
      cause: 'death_save',
      before: 0,
      after: 1,
      deathState: 'conscious',
    })
    const rollRow = ctx.db
      .prepare('SELECT event_id AS eventId, visibility, request_id AS requestId FROM rolls WHERE id = ?')
      .get(nat20.roll.id)
    expect(rollRow).toEqual({ eventId: nat20.event.id, visibility: 'public', requestId: 'ds-1' })

    // retry idempotente -> 200 com o mesmo evento/roll/hpEvent, sem nova rolagem
    const retry = await post(saveUrl, p1Tok, { requestId: 'ds-1' })
    expect(retry.statusCode).toBe(200)
    expect(retry.json().event.id).toBe(nat20.event.id)
    expect(retry.json().roll.id).toBe(nat20.roll.id)
    expect(retry.json().hpEvent.id).toBe(nat20.hpEvent.id)
    const countSave = ctx.db
      .prepare("SELECT COUNT(*) AS n FROM events WHERE campaign_id = ? AND type = 'death_save'")
      .get(campaignId).n
    expect(countSave).toBe(1)

    // volta a 0 PV para o resto da sequencia
    await post(hpUrl, p1Tok, { op: 'damage', amount: 1 })

    // nat 1 -> 2 falhas
    rngQueue.push(1)
    res = await post(saveUrl, gmTok, {})
    expect(res.statusCode).toBe(201)
    expect(res.json().sheet.hp.deathSaves).toEqual({ successes: 0, failures: 2 })
    expect(res.json().event.payload).toMatchObject({
      d20: 1,
      outcome: 'critical_failure',
      failures: 2,
      deathState: 'dying',
    })
    expect(res.json().hpEvent ?? null).toBeNull()

    // 2..9 -> +1 falha -> 3 falhas = dead
    rngQueue.push(6)
    res = await post(saveUrl, p1Tok, {})
    expect(res.statusCode).toBe(201)
    expect(res.json().sheet.hp.deathSaves).toEqual({ successes: 0, failures: 3 })
    expect(res.json().event.payload).toMatchObject({ outcome: 'dead', deathState: 'dead' })

    // morto -> 409 not_dying
    res = await post(saveUrl, p1Tok, {})
    expect(res.statusCode).toBe(409)
    expect(res.json().error).toBe('not_dying')

    // outra ficha: 10+ tres vezes -> stable
    const second = freshCampaign({ chars: [{ name: 'Bram' }] })
    const bram = second.characters[0]
    await post(`/api/campaigns/${second.campaignId}/characters/${bram}/hp`, p1Tok, {
      op: 'damage',
      amount: 12,
    })
    const bramSave = `/api/campaigns/${second.campaignId}/characters/${bram}/death-save`
    for (let i = 1; i <= 2; i += 1) {
      rngQueue.push(12)
      res = await post(bramSave, p1Tok, {})
      expect(res.json().sheet.hp.deathSaves.successes).toBe(i)
      expect(res.json().event.payload.outcome).toBe('success')
    }
    rngQueue.push(19)
    res = await post(bramSave, p1Tok, {})
    expect(res.json().sheet.hp.deathSaves).toEqual({ successes: 3, failures: 0 })
    expect(res.json().event.payload.outcome).toBe('stable')
    expect(res.json().derived.hp.deathState).toBe('stable')
    expect((await post(bramSave, p1Tok, {})).statusCode).toBe(409)

    // autorizacao: outro jogador 404; combatantId invalido 400
    rngQueue.push(15)
    const otherUser = seedUser(ctx.db, { name: 'Outro' })
    const otherTok = sessionFor(ctx.db, otherUser.id).token
    expect((await post(bramSave, otherTok, {})).statusCode).toBe(404)
    expect((await post(bramSave, p1Tok, { combatantId: 'nao-e-uuid' })).statusCode).toBe(400)
  })

  it('death-save com combatantId do combate ativo aparece no payload; DTO do combate traz deathState/deathSaves', async () => {
    const { campaignId, characters } = freshCampaign({ chars: [{ name: 'Lira' }] })
    const [characterId] = characters
    rngQueue.push(10)
    const start = await post(`/api/campaigns/${campaignId}/combat/from-sheets`, gmTok, { title: 'C' })
    const combatantId = start.json().combat.combatants[0].id
    await post(`/api/campaigns/${campaignId}/characters/${characterId}/hp`, p1Tok, {
      op: 'damage',
      amount: 12,
    })
    rngQueue.push(11)
    const save = await post(
      `/api/campaigns/${campaignId}/characters/${characterId}/death-save`,
      p1Tok,
      { combatantId },
    )
    expect(save.statusCode).toBe(201)
    expect(save.json().event.payload.combatantId).toBe(combatantId)

    const combat = await ctx.app.inject({
      method: 'GET',
      url: `/api/campaigns/${campaignId}/combat`,
      headers: authHeaders(p1Tok),
    })
    expect(combat.statusCode).toBe(200)
    const combatant = combat.json().combat.combatants[0]
    expect(combatant.deathState).toBe('dying')
    expect(combatant.linked.deathState).toBe('dying')
    expect(combatant.linked.deathSaves).toEqual({ successes: 1, failures: 0 })
    expect(combatant.linked.hp.current).toBe(0)

    // combatantId de outro combate/inexistente -> 400
    const bad = await post(
      `/api/campaigns/${campaignId}/characters/${characterId}/death-save`,
      p1Tok,
      { combatantId: '00000000-0000-4000-8000-000000000000' },
    )
    expect(bad.statusCode).toBe(400)
  })

  it('death-state (marcacao manual): GM apenas, 409 not_dying, payload manual e idempotencia', async () => {
    const { campaignId, characters } = freshCampaign({ chars: [{ name: 'Lira' }] })
    const [characterId] = characters
    const hpUrl = `/api/campaigns/${campaignId}/characters/${characterId}/hp`
    const stateUrl = `/api/campaigns/${campaignId}/characters/${characterId}/death-state`

    // jogador 403
    const asPlayer = await post(stateUrl, p1Tok, { mark: 'stable' })
    expect(asPlayer.statusCode).toBe(403)
    expect(asPlayer.json().error).toBe('forbidden')

    // PV > 0 -> 409 not_dying
    let res = await post(stateUrl, gmTok, { mark: 'success' })
    expect(res.statusCode).toBe(409)
    expect(res.json().error).toBe('not_dying')

    await post(hpUrl, p1Tok, { op: 'damage', amount: 12 })

    res = await post(stateUrl, gmTok, { mark: 'success', requestId: 'dsm-1' })
    expect(res.statusCode).toBe(200)
    expect(res.json().sheet.hp.deathSaves).toEqual({ successes: 1, failures: 0 })
    expect(res.json().event.type).toBe('death_save')
    expect(res.json().event.payload).toMatchObject({
      characterId,
      d20: null,
      rollId: null,
      outcome: 'manual',
      mark: 'success',
      successes: 1,
      failures: 0,
      deathState: 'dying',
      manual: true,
      byUserId: gm.id,
      requestId: 'dsm-1',
    })
    // idempotencia: retry devolve o mesmo evento sem incrementar de novo
    const retry = await post(stateUrl, gmTok, { mark: 'success', requestId: 'dsm-1' })
    expect(retry.statusCode).toBe(200)
    expect(retry.json().event.id).toBe(res.json().event.id)
    expect(retry.json().sheet.hp.deathSaves).toEqual({ successes: 1, failures: 0 })

    res = await post(stateUrl, gmTok, { mark: 'failure' })
    expect(res.json().sheet.hp.deathSaves).toEqual({ successes: 1, failures: 1 })
    res = await post(stateUrl, gmTok, { mark: 'stable' })
    expect(res.json().sheet.hp.deathSaves).toEqual({ successes: 3, failures: 1 })
    expect(res.json().derived.hp.deathState).toBe('stable')
    res = await post(stateUrl, gmTok, { mark: 'dead' })
    expect(res.json().sheet.hp.deathSaves).toEqual({ successes: 3, failures: 3 })
    expect(res.json().derived.hp.deathState).toBe('dead')
    res = await post(stateUrl, gmTok, { mark: 'dying' })
    expect(res.json().sheet.hp.deathSaves).toEqual({ successes: 0, failures: 0 })
    expect(res.json().derived.hp.deathState).toBe('dying')

    // nenhuma linha em rolls para marcacao manual
    const rolls = ctx.db
      .prepare('SELECT COUNT(*) AS n FROM rolls WHERE campaign_id = ?')
      .get(campaignId).n
    expect(rolls).toBe(0)

    // marca invalida -> 400; nao-membro -> 404 campaign_not_found
    expect((await post(stateUrl, gmTok, { mark: 'explodir' })).statusCode).toBe(400)
    const outsider = seedUser(ctx.db, { name: 'Fora' })
    const outTok = sessionFor(ctx.db, outsider.id).token
    const forbidden = await post(stateUrl, outTok, { mark: 'dead' })
    expect(forbidden.statusCode).toBe(404)
    expect(forbidden.json().error).toBe('campaign_not_found')
  })
})
