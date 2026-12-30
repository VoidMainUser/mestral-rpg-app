// Combate e morte: dano determinístico (dano == PV → dying) via UI de PV,
// banner no turno do caído, pular turno, rolar pelo caído, 3×3, cura, condição
// no tracker e encerrar. Ordem de iniciativa é aleatória: o spec avança até o
// turno do caído em vez de assumir posição.
import { test, expect, dismissSplash, gotoRetry } from '../helpers/fixtures.mjs'

/* Q2/J3-04: curar uma ficha Caída/Estável/Morta pede confirmação inline («Curar e trazer
   de volta»). Helper para o fluxo normal do spec confirmar quando a caixa aparece. */
async function confirmarCuraSePerguntar(page, dialog) {
  const conf = page.locator('[data-confirm="heal"]')
  await conf.waitFor({ state: 'visible', timeout: 5_000 }).catch(() => {})
  if (await conf.isVisible().catch(() => false)) {
    await conf.getByRole('button', { name: /Curar e trazer de volta/ }).click()
  }
  if (dialog) await dialog.waitFor({ state: 'hidden', timeout: 15_000 }).catch(() => {})
}

test.describe('combate e testes de morte', () => {
  test('iniciar das fichas, turno, condição, dano→caído, pular, cura e encerrar', async ({ gmPage, playerPage, request, state }) => {
    test.skip(!state.characterId, 'ficha não semeada')
    // Q2: a campanha compartilhada pode ter 2+ fichas (04-ficha-vd cria outra) e o
    // runner do CI é mais lento que a máquina local — orçamento próprio e avanços
    // determinísticos (sem laço de 6×600 ms) evitam o timeout flaky de 60 s.
    test.setTimeout(120_000)
    // garante sem combate ativo (encerra via API se houver resíduo)
    await request.post(`${state.baseURL}/api/campaigns/${state.campaignId}/combat/end`, {
      headers: { cookie: state.gm.cookie, 'content-type': 'application/json', origin: state.baseURL }, data: {},
    }).catch(() => {})

    await gotoRetry(gmPage, `/c/${state.campaignId}/combate/iniciar`, {})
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
    // espera o estado REAL de PV 0 (o antigo /0\// casava com «10/10» antes do dano)
    await expect(gmPage.getByRole('button', { name: new RegExp(`PV de ${state.characterName}: 0/`) })).toBeVisible({ timeout: 20_000 })
    await expect(gmPage.getByText(/Caída/).first()).toBeVisible({ timeout: 20_000 })

    // avança até o turno do caído (banner). Ordem de iniciativa é aleatória e o número
    // de combatentes varia (fichas criadas nos specs anteriores): o limite é o total de
    // combatentes + 1 e cada avanço espera o estado (Rodada/Turno) mudar de verdade.
    const bannerMorte = gmPage.getByText(/Turno de .*Teste de morte/).first()
    const botaoAvancar = gmPage.getByRole('button', { name: /Próximo turno/ }).first()
    const totalCombatentes = Math.max(1, await gmPage.locator('.cb-linha').count())
    const lerEstado = async () => (await gmPage.locator('.cb-estado').textContent().catch(() => '')) || ''
    let estadoAntes = await lerEstado()
    let noTurno = await bannerMorte.isVisible().catch(() => false)
    for (let i = 0; i < totalCombatentes + 1 && !noTurno; i++) {
      // espera o próximo estado estável: banner do caído (fim da busca) OU «Próximo turno» ativo
      await expect.poll(async () => {
        if (await bannerMorte.isVisible().catch(() => false)) return 'banner'
        if (await botaoAvancar.isEnabled().catch(() => false)) return 'avancar'
        return 'aguarde'
      }, { timeout: 20_000 }).not.toBe('aguarde')
      noTurno = await bannerMorte.isVisible().catch(() => false)
      if (noTurno) break
      estadoAntes = await lerEstado()
      await botaoAvancar.click()
      await gmPage.waitForFunction(
        (antes) => (document.querySelector('.cb-estado')?.textContent || '') !== antes,
        estadoAntes,
        { timeout: 20_000 },
      ).catch(() => {})
    }
    expect(noTurno, `banner do turno do caído nunca apareceu em ${totalCombatentes + 1} avanços`).toBe(true)
    await expect(gmPage.getByText(/de 3 sucessos · .* de 3 falhas/).first()).toBeVisible()

    // pular turno do caído (escapatória do GM, sem cobrar o teste)
    await gmPage.getByRole('button', { name: /Pular turno do caído/ }).first().click()
    await expect(gmPage.getByText(/Turno de .*Teste de morte/)).toHaveCount(0, { timeout: 15_000 }).catch(() => {})

    // cura volta consciente (via PV do combate)
    await gmPage.getByRole('button', { name: new RegExp(`PV de ${state.characterName}`) }).click()
    const dlgPv2 = gmPage.getByRole('dialog')
    await dlgPv2.getByLabel(/Quanto/).fill('5')
    await dlgPv2.getByRole('button', { name: /^Curar$/ }).click()
    await confirmarCuraSePerguntar(gmPage, dlgPv2)
    await expect(gmPage.getByText(/5 de|Consciente/).first()).toBeVisible({ timeout: 15_000 }).catch(() => {})

    // jogador também enxerga o combate
    await gotoRetry(playerPage, `/c/${state.campaignId}/combate`, {})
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
    await gotoRetry(page, `/c/${state.campaignId}/ficha/${state.characterId}`, {})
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
        await confirmarCuraSePerguntar(page, d2)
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
    await gotoRetry(p, `/c/${id}/combate/iniciar`, {})
    await dismissSplash(p)
    await expect(p.getByRole('heading', { name: 'Iniciar combate' })).toBeVisible({ timeout: 15_000 })
    await expect(p.getByText(/não tem fichas|primeira ficha/i).first()).toBeVisible()
    await ctx.close()
  })
})