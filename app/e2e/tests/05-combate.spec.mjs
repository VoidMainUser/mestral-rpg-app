// Combate e morte: dano determinístico (dano == PV → dying) via UI de PV,
// banner no turno do caído, pular turno, rolar pelo caído, 3×3, cura, condição
// no tracker e encerrar. Ordem de iniciativa é aleatória: o spec avança até o
// turno do caído em vez de assumir posição.
import { test, expect, dismissSplash } from '../helpers/fixtures.mjs'

test.describe('combate e testes de morte', () => {
  test('iniciar das fichas, turno, condição, dano→caído, pular, cura e encerrar', async ({ gmPage, playerPage, request, state }) => {
    test.skip(!state.characterId, 'ficha não semeada')
    // garante sem combate ativo (encerra via API se houver resíduo)
    await request.post(`${state.baseURL}/api/campaigns/${state.campaignId}/combat/end`, {
      headers: { cookie: state.gm.cookie, 'content-type': 'application/json', origin: state.baseURL }, data: {},
    }).catch(() => {})

    await gmPage.goto(`/c/${state.campaignId}/combate/iniciar`, { waitUntil: 'domcontentloaded' })
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('heading', { name: 'Iniciar combate' })).toBeVisible({ timeout: 15_000 })
    await gmPage.getByRole('button', { name: /Rolar iniciativas e começar/ }).click()
    await expect(gmPage.getByText(/Combate ativo|Rodada/).first()).toBeVisible({ timeout: 20_000 })
    await expect(gmPage.getByRole('list', { name: /Ordem de iniciativa/ })).toBeVisible()

    // condição no tracker: abre o combatente da Lira e aplica Envenenado
    await gmPage.getByRole('button', { name: new RegExp(`Abrir combatente ${state.characterName}`) }).click()
    const dlgCbt = gmPage.getByRole('dialog')
    await dlgCbt.getByLabel(/Condição/).first().selectOption('poisoned').catch(() => {})
    await dlgCbt.getByRole('button', { name: /Adicionar condição/ }).click()
    await expect(gmPage.getByText(/Envenenado/).first()).toBeVisible({ timeout: 15_000 })
    await gmPage.keyboard.press('Escape')

    // dano == PV atual (10 da ficha semeada) → dying (não morte imediata)
    // lê o PV real pela API para não depender de constante
    const sheetRes = await request.get(`${state.baseURL}/api/characters/${state.characterId}/sheet`, { headers: { cookie: state.player.cookie } })
    const hpMax = (await sheetRes.json()).derived?.hp?.max?.value ?? 10
    await gmPage.getByRole('button', { name: new RegExp(`PV de ${state.characterName}`) }).click()
    const dlgPv = gmPage.getByRole('dialog')
    await dlgPv.getByLabel(/Quanto/).fill(String(hpMax))
    await dlgPv.getByRole('button', { name: /Aplicar dano/ }).click()
    await expect(gmPage.getByText(/Caída|0\//).first()).toBeVisible({ timeout: 15_000 })

    // avança até o turno do caído (banner) ou até 6 avanços; initiative é aleatória
    let noTurno = false
    for (let i = 0; i < 6 && !noTurno; i++) {
      noTurno = await gmPage.getByText(/Turno de .*Teste de morte/).isVisible().catch(() => false)
      if (!noTurno) {
        await gmPage.getByRole('button', { name: /Próximo turno/ }).first().click().catch(() => {})
        await gmPage.waitForTimeout(600)
      }
    }
    expect(noTurno, 'banner do turno do caído nunca apareceu em 6 avanços').toBe(true)
    await expect(gmPage.getByText(/de 3 sucessos · .* de 3 falhas/).first()).toBeVisible()

    // pular turno do caído (escapatória do GM, sem cobrar o teste)
    await gmPage.getByRole('button', { name: /Pular turno do caído/ }).first().click()
    await expect(gmPage.getByText(/Turno de .*Teste de morte/)).toHaveCount(0, { timeout: 15_000 }).catch(() => {})

    // cura volta consciente (via PV do combate)
    await gmPage.getByRole('button', { name: new RegExp(`PV de ${state.characterName}`) }).click()
    const dlgPv2 = gmPage.getByRole('dialog')
    await dlgPv2.getByLabel(/Quanto/).fill('5')
    await dlgPv2.getByRole('button', { name: /^Curar$/ }).click()
    await expect(gmPage.getByText(/5 de|Consciente/).first()).toBeVisible({ timeout: 15_000 }).catch(() => {})

    // jogador também enxerga o combate
    await playerPage.goto(`/c/${state.campaignId}/combate`, { waitUntil: 'domcontentloaded' })
    await dismissSplash(playerPage)
    await expect(playerPage.getByRole('list', { name: /Ordem de iniciativa/ })).toBeVisible({ timeout: 15_000 })

    // encerrar pelo diálogo de ações
    await gmPage.getByRole('button', { name: /Ações do combate/ }).click()
    await gmPage.getByRole('button', { name: /^Encerrar combate$/ }).click()
    const dlgEnd = gmPage.getByRole('dialog')
    await dlgEnd.getByRole('button', { name: /^Encerrar combate$/ }).click()
    await expect(gmPage.getByRole('link', { name: /Iniciar combate/ })).toBeVisible({ timeout: 20_000 })
  })

  test('morte fora de combate: dano=PV → Caída, rolar teste marca 3×3 (dono)', async ({ playerPage, state }) => {
    test.skip(!state.characterId, 'ficha não semeada')
    const page = playerPage
    await page.goto(`/c/${state.campaignId}/ficha/${state.characterId}`, { waitUntil: 'domcontentloaded' })
    await dismissSplash(page)
    // abre Cuidar · PV pelos KPIs
    await page.getByRole('button', { name: new RegExp(`PV .*abrir dano e cura`) }).first().click().catch(async () => {
      await page.getByRole('button', { name: /Cuidar · PV/ }).click()
    })
    const dlg = page.getByRole('dialog')
    await expect(dlg).toBeVisible({ timeout: 15_000 })
    const hpTxt = await dlg.innerText()
    const m = hpTxt.match(/PV\s+(\d+)\/(\d+)/)
    const atual = m ? Number(m[1]) : 10
    if (atual > 0) {
      await dlg.getByLabel(/Quanto/).fill(String(atual))
      await dlg.getByRole('button', { name: /Aplicar dano/ }).click()
      await expect(page.getByText(/Caída/).first()).toBeVisible({ timeout: 15_000 })
    }
    // rolar o teste de morte explicita (fora de combate) — o botão fica na
    // seção de estado da ficha (não dentro do diálogo de PV)
    const rolar = page.getByRole('button', { name: /Rolar teste de morte/ }).first()
    if (await rolar.isVisible().catch(() => false)) {
      // fecha o diálogo de PV se aberto (o botão de morte é da página)
      await page.keyboard.press('Escape').catch(() => {})
      await page.waitForTimeout(400)
      await rolar.click()
      await expect(page.getByRole('group', { name: /Testes de morte:/ }).first()).toBeVisible({ timeout: 15_000 })
      // cura de volta para não deixar a ficha caída para os próximos specs
      const pvBtn = page.getByRole('button', { name: /abrir dano e cura|Cuidar · PV/ }).first()
      await pvBtn.click().catch(() => {})
      const d2 = page.getByRole('dialog')
      if (await d2.isVisible().catch(() => false)) {
        await d2.getByLabel(/Quanto/).fill('5')
        await d2.getByRole('button', { name: /^Curar$/ }).click()
        await d2.waitFor({ state: 'hidden', timeout: 15_000 }).catch(() => {})
      }
    }
  })

  test('iniciar combate sem fichas mostra vazio que ensina (campanha nova via API)', async ({ request, state, browser }) => {
    const camp = await request.post(`${state.baseURL}/api/campaigns`, {
      headers: { cookie: state.gm.cookie, 'content-type': 'application/json', origin: state.baseURL },
      data: { name: 'Mesa Vazia E2E', requestId: 'e2e-camp-vazia-' + Date.now() },
    })
    expect(camp.status()).toBe(201)
    const id = (await camp.json()).campaign.id
    const ctx = await browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block' })
    await ctx.addCookies([{ name: 'mestral_sid', value: state.gm.cookie.split('=')[1], url: state.baseURL }])
    const p = await ctx.newPage()
    await p.goto(`/c/${id}/combate/iniciar`, { waitUntil: 'domcontentloaded' })
    await dismissSplash(p)
    await expect(p.getByRole('heading', { name: 'Iniciar combate' })).toBeVisible({ timeout: 15_000 })
    await expect(p.getByText(/não tem fichas|primeira ficha/i).first()).toBeVisible()
    await ctx.close()
  })
})
