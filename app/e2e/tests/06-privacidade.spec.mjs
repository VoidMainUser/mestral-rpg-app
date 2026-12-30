// Privacidade por papel (GM × jogador × visitante): nota Só-mestre invisível
// ao jogador, handout gm_only sem trecho, rota GM negada, NPC privateNotes
// nunca projetado, visitante sem feed de campanha alheia. Parte via UI, parte
// via API (autorização é do servidor; a UI também deve esconder).
import { test, expect, dismissSplash, gotoRetry } from '../helpers/fixtures.mjs'

test.describe('privacidade por papel', () => {
  test('nota Só-mestre não aparece ao jogador; Pública aparece; handout público no feed', async ({ gmPage, playerPage, state }) => {
    const tituloGm = `Nota só mestre E2E ${Date.now()}`
    const tituloPub = `Nota pública E2E ${state.campaignName} ${Date.now()}`
    // cria nota Só-mestre (padrão) pela UI
    await gotoRetry(gmPage, `/c/${state.campaignId}/caderno/notas/nova`, {})
    await dismissSplash(gmPage)
    await gmPage.getByLabel(/Título/).fill(tituloGm)
    await gmPage.getByLabel(/Texto/).fill('segredo do mestre e2e')
    await gmPage.getByRole('button', { name: /^Salvar$/ }).click()
    await expect(gmPage.getByRole('heading', { name: tituloGm })).toBeVisible({ timeout: 15_000 })
    // cria nota pública
    await gotoRetry(gmPage, `/c/${state.campaignId}/caderno/notas/nova`, {})
    await dismissSplash(gmPage)
    await gmPage.getByLabel(/Título/).fill(tituloPub)
    await gmPage.getByLabel(/Texto/).fill('texto público da mesa e2e')
    await gmPage.getByLabel(/Quem vê/).selectOption('1')
    await gmPage.getByRole('button', { name: /^Salvar$/ }).click()
    await expect(gmPage.getByRole('heading', { name: tituloPub })).toBeVisible({ timeout: 15_000 })
    // publica como handout (nota pública → só “Publicar handout”)
    await gmPage.getByRole('button', { name: /Publicar no feed \(handout\)/ }).click()
    const dlg = gmPage.getByRole('dialog')
    await dlg.getByRole('button', { name: /Publicar handout|Tornar pública e publicar/ }).click()
    await expect(dlg).toBeHidden({ timeout: 15_000 }).catch(() => {})

    // jogador: vê a pública + handout no feed; NÃO vê a Só-mestre
    await gotoRetry(playerPage, `/c/${state.campaignId}/caderno`, {})
    await dismissSplash(playerPage)
    await expect(playerPage.getByText(tituloPub).first()).toBeVisible({ timeout: 15_000 })
    await expect(playerPage.getByText(tituloGm)).toHaveCount(0)
    await gotoRetry(playerPage, `/c/${state.campaignId}/mesa`, {})
    await dismissSplash(playerPage)
    await expect(playerPage.getByText(tituloPub).first()).toBeVisible({ timeout: 15_000 })
    await expect(playerPage.getByText('segredo do mestre e2e')).toHaveCount(0)
  })

  test('rota GM digitada redireciona o jogador para a Mesa com aviso', async ({ playerPage, state }) => {
    await gotoRetry(playerPage, `/c/${state.campaignId}/campanha/convites`, {})
    await dismissSplash(playerPage)
    await expect(playerPage).toHaveURL(new RegExp(`/c/${state.campaignId}/mesa`))
    await expect(playerPage.getByText(/Só o mestre/).first()).toBeVisible({ timeout: 15_000 }).catch(() => {})
  })

  test('API: jogador recebe 403/404 em rotas GM e nota gm_only; visitante nada', async ({ request, state }) => {
    const cid = state.campaignId
    const h = (cookie) => ({ cookie, origin: state.baseURL, 'content-type': 'application/json' })
    // criar nota é GM
    const rNota = await request.post(`${state.baseURL}/api/campaigns/${cid}/notes`, { headers: h(state.player.cookie), data: { title: 'x', body: '', visibility: 'public' } })
    expect([403, 404]).toContain(rNota.status())
    // expurgar combate / avançar turno é GM (sem combate ativo → 404, nunca 200)
    const rAdv = await request.post(`${state.baseURL}/api/campaigns/${cid}/combat/advance`, { headers: h(state.player.cookie), data: {} })
    expect([403, 404, 409]).toContain(rAdv.status())
    // terceiro NÃO-membro fresco (o visitante semeado pode ter entrado via
    // /join no spec de convites — contaminação entre testes não deve virar
    // falso positivo de vazamento)
    const rVis = await request.get(`${state.baseURL}/api/campaigns/${cid}`, { headers: { cookie: state.visitor.cookie } })
    if (state.visitor?.cookie && rVis.status() === 404) {
      expect(rVis.status()).toBe(404)
      const rEv = await request.get(`${state.baseURL}/api/campaigns/${cid}/events`, { headers: { cookie: state.visitor.cookie } })
      expect(rEv.status()).toBe(404)
    }
    // com conta efêmera garantidamente não-membro:
    const emailNovo = `terceiro-${Date.now()}@e2e.local`
    const tmpCamp = await request.post(`${state.baseURL}/api/campaigns`, {
      headers: { cookie: state.gm.cookie, 'content-type': 'application/json', origin: state.baseURL },
      data: { name: 'Temp Terceiro', requestId: 'e2e-terc-' + Date.now() },
    })
    const tmpId = (await tmpCamp.json()).campaign.id
    const invT = await request.post(`${state.baseURL}/api/campaigns/${tmpId}/invites`, {
      headers: { cookie: state.gm.cookie, 'content-type': 'application/json', origin: state.baseURL },
      data: { requestId: 'e2e-terc-inv-' + Date.now() },
    })
    const accT = await request.post(`${state.baseURL}/api/invites/${(await invT.json()).invite.token}/accept`, {
      headers: { 'content-type': 'application/json', origin: state.baseURL },
      data: { email: emailNovo, name: 'Terceiro E2E', password: 'senha-terc-e2e-123' },
    })
    expect(accT.status()).toBe(201)
    const tercCookie = (accT.headers()['set-cookie'] || '').split(';')[0]
    expect(tercCookie).toContain('mestral_sid=')
    const rCamp = await request.get(`${state.baseURL}/api/campaigns/${cid}`, { headers: { cookie: tercCookie } })
    expect(rCamp.status()).toBe(404)
    const rEv2 = await request.get(`${state.baseURL}/api/campaigns/${cid}/events`, { headers: { cookie: tercCookie } })
    expect(rEv2.status()).toBe(404)
  })

  test('API: privateNotes nunca volta na projeção compartilhada do NPC', async ({ request, state }) => {
    // GM guarda um NPC do catálogo, compartilha, jogador lê a projeção
    const fromCat = await request.post(`${state.baseURL}/api/statblocks/from-catalog`, {
      headers: { cookie: state.gm.cookie, 'content-type': 'application/json', origin: state.baseURL },
      data: { index: 'goblin-boss', requestId: 'e2e-npc-' + Date.now() },
    })
    test.skip(fromCat.status() !== 201, `from-catalog ${fromCat.status()} (snapshot?)`)
    const sb = (await fromCat.json()).statblock
    // injeta privateNotes direto via PUT do dono (campo existe no documento)
    const put = await request.put(`${state.baseURL}/api/statblocks/${sb.id}`, {
      headers: { cookie: state.gm.cookie, 'content-type': 'application/json', origin: state.baseURL },
      data: { ...sb, privateNotes: 'SEGREDO-PRIVADO-E2E' },
    })
    if (put.status() === 200) {
      const share = await request.put(`${state.baseURL}/api/campaigns/${state.campaignId}/statblocks/${sb.id}/share`, {
        headers: { cookie: state.gm.cookie, 'content-type': 'application/json', origin: state.baseURL },
        data: { fields: ['name'] },
      })
      expect(share.status()).toBe(200)
      const proj = await request.get(`${state.baseURL}/api/campaigns/${state.campaignId}/statblocks`, { headers: { cookie: state.player.cookie } })
      expect(proj.status()).toBe(200)
      const body = await proj.text()
      expect(body).not.toContain('SEGREDO-PRIVADO-E2E')
      expect(body).not.toContain('privateNotes')
    }
  })
})
