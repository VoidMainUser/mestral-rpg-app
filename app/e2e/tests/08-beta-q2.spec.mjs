// Q2 · regressões dos achados do beta (frontend/PWA).
// Roda nos dois projetos (desktop-1280x720 e mobile-360x800).
import { test, expect, dismissSplash, gotoRetry, expectNoHorizontalOverflow } from '../helpers/fixtures.mjs'

const isMobile = (testInfo) => testInfo.project.name.startsWith('mobile')
const cookieValue = (cookie) => cookie.split('=')[1]

async function novoContexto(browser, state, testInfo, { role = 'gm', serviceWorkers = 'block' } = {}) {
  const vp = testInfo.project.use.viewport
  const ctx = await browser.newContext({
    baseURL: state.baseURL,
    viewport: vp,
    isMobile: isMobile(testInfo),
    hasTouch: isMobile(testInfo),
    serviceWorkers,
  })
  const persona = role ? state[role] : null
  if (persona?.cookie) await ctx.addCookies([{ name: 'mestral_sid', value: cookieValue(persona.cookie), url: state.baseURL }])
  const page = await ctx.newPage()
  return { ctx, page }
}

/* Simula o limite do canal ao vivo do servidor (Q1/BETA-J1-03): o WS entrega o frame
   `error too_many_connections` e fecha 4408 — mas o HTTP segue 100% saudável. */
async function limitarCanalAoVivo(page) {
  await page.addInitScript(() => {
    class FakeWS {
      constructor() {
        this.readyState = 0
        setTimeout(() => {
          this.readyState = 1
          if (this.onopen) this.onopen()
          if (this.onmessage) this.onmessage({ data: JSON.stringify({ type: 'error', code: 'too_many_connections', scope: 'user', limit: 12, retryable: true }) })
          this.readyState = 3
          if (this.onclose) this.onclose({ code: 4408 })
        }, 20)
      }
      send() {}
      close() { this.readyState = 3 }
    }
    window.WebSocket = FakeWS
  })
}

async function reloadRetry(page) {
  for (let i = 0; i < 3; i++) {
    try { await page.reload({ waitUntil: 'domcontentloaded' }); return } catch (e) {
      if (!/ERR_ABORTED|frame was detached/i.test(String(e.message))) throw e
      await page.waitForTimeout(500)
    }
  }
}

async function esperarSWPronto(page) {
  await page.waitForFunction(() => !!(navigator.serviceWorker && navigator.serviceWorker.controller), null, { timeout: 25_000 })
  await page.waitForFunction(async () => {
    const keys = await caches.keys()
    return keys.some((k) => k.startsWith('mestral-shell-')) && keys.some((k) => k.startsWith('mestral-api-'))
  }, null, { timeout: 25_000 })
}

async function encerrarCombate(request, state) {
  await request.post(`${state.baseURL}/api/campaigns/${state.campaignId}/combat/end`, {
    headers: { cookie: state.gm.cookie, 'content-type': 'application/json', origin: state.baseURL },
    data: {},
  }).catch(() => {})
}

async function navegarSPA(page, path) {
  await page.evaluate((p) => {
    window.history.pushState(null, '', p)
    window.dispatchEvent(new CustomEvent('mestral:navegar'))
  }, path)
}

test.describe('Q2 · achados do beta (frontend/PWA)', () => {
  test('BETA-J5-01/J2-02/J4-03: limite do canal ao vivo não é «Sem conexão» e não bloqueia Salvar nota nem Gerar convite', async ({ browser, state }, testInfo) => {
    const { ctx, page } = await novoContexto(browser, state, testInfo)
    await limitarCanalAoVivo(page)
    try {
      await gotoRetry(page, `/c/${state.campaignId}/caderno/notas/nova`, {})
      await dismissSplash(page)
      await expect(page.getByRole('heading', { name: /Nova nota/i })).toBeVisible({ timeout: 20_000 })
      // banner de LIMITE (WS) aparece; o de «Sem conexão» (rede) não
      await expect(page.locator('[data-banner="limite"]')).toBeVisible({ timeout: 20_000 })
      await expect(page.locator('[data-banner="limite"]').getByRole('button', { name: /Tentar de novo/ })).toBeVisible()
      await expect(page.locator('[data-banner="sem-rede"]')).toHaveCount(0)
      await expect(page.getByText(/Sem conexão\./)).toHaveCount(0)

      const titulo = `Q2 nota ${Date.now()}`
      await page.getByLabel(/Título/).fill(titulo)
      await page.getByLabel(/Texto/).fill('conteúdo salvo com o canal ao vivo limitado')
      const salvar = page.getByRole('button', { name: /^Salvar$/ })
      await expect(salvar).toBeEnabled()
      await salvar.click()
      await expect(page.getByRole('heading', { name: titulo })).toBeVisible({ timeout: 20_000 })

      await gotoRetry(page, `/c/${state.campaignId}/campanha/convites`, {})
      await expect(page.getByRole('heading', { name: 'Convites', level: 1 })).toBeVisible({ timeout: 20_000 })
      await page.getByLabel('E-mail do jogador').fill(`q2-limite-${Date.now()}@e2e.local`)
      const enviar = page.getByRole('button', { name: /Enviar convite/ })
      await expect(enviar).toBeEnabled()
      await enviar.click()
      await expect(page.getByText(/Convite enviado para/)).toBeVisible({ timeout: 20_000 })
      await expectNoHorizontalOverflow(page)
    } finally {
      await ctx.close()
    }
  })

  test('BETA-J5-02/BETA-J1-04: reload offline a frio abre a Mesa do cache (sem splash preso, sem «não configurada») e Convites mantém a lista', async ({ browser, state }, testInfo) => {
    test.setTimeout(120_000)
    const { ctx, page } = await novoContexto(browser, state, testInfo, { serviceWorkers: 'allow' })
    try {
      await gotoRetry(page, `/c/${state.campaignId}/mesa`, {})
      await dismissSplash(page)
      await expect(page.getByRole('log', { name: /Feed da mesa/ })).toBeVisible({ timeout: 25_000 })
      await esperarSWPronto(page)

      // guarda a lista de convites no aparelho antes de a rede cair
      await gotoRetry(page, `/c/${state.campaignId}/campanha/convites`, {})
      await expect(page.getByRole('heading', { name: 'Convites', level: 1 })).toBeVisible({ timeout: 20_000 })
      await page.getByLabel('E-mail do jogador').fill(`q2-offline-${Date.now()}@e2e.local`)
      await page.getByRole('button', { name: /Enviar convite/ }).click()
      await expect(page.getByText(/Convite enviado para/)).toBeVisible({ timeout: 20_000 })
      await expect(page.locator('.convite-linha').first()).toBeVisible({ timeout: 20_000 })

      // volta à Mesa (DEVE estar com o feed carregado e o SW controlando) e corta a rede
      await gotoRetry(page, `/c/${state.campaignId}/mesa`, {})
      await expect(page.getByRole('log', { name: /Feed da mesa/ })).toBeVisible({ timeout: 25_000 })
      await esperarSWPronto(page)

      const cdp = await ctx.newCDPSession(page)
      await cdp.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 })
      await reloadRetry(page)

      // continua na mesa, splash não fica preso e nunca pede setup
      await expect(page).toHaveURL(new RegExp('/c/' + state.campaignId + '/mesa'))
      await expect(page.locator('#splash')).toBeHidden({ timeout: 8_000 })
      await expect(page.getByRole('log', { name: /Feed da mesa/ })).toBeVisible({ timeout: 25_000 })
      await expect(page.getByText(new RegExp(state.campaignName)).first()).toBeVisible({ timeout: 20_000 })
      await expect(page.locator('[data-banner="sem-rede"]')).toBeVisible({ timeout: 20_000 })
      await expect(page.locator('[data-banner="sem-rede"]').getByRole('button', { name: /Tentar reconectar/ })).toBeVisible()
      await expect(page.getByText(/A mesa ainda não foi configurada/i)).toHaveCount(0)
      await expect(page).not.toHaveURL(/\/entrar/)

      // BETA-J1-04: offline, Convites mostra a última lista guardada e não some com tudo
      await navegarSPA(page, `/c/${state.campaignId}/campanha/convites`)
      await expect(page.getByRole('heading', { name: 'Convites', level: 1 })).toBeVisible({ timeout: 20_000 })
      await expect(page.locator('[data-offline="convites"]')).toBeVisible()
      await expect(page.locator('.convite-linha').first()).toBeVisible({ timeout: 20_000 })
      await expect(page.getByRole('button', { name: /Enviar convite/ })).toBeDisabled()

      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 })
    } finally {
      await ctx.close()
    }
  })

  test('J3-03: «Rolar iniciativas e começar» recebe o toque/clique no centro e inicia o combate', async ({ browser, request, state }, testInfo) => {
    await encerrarCombate(request, state)
    const { ctx, page } = await novoContexto(browser, state, testInfo)
    try {
      await gotoRetry(page, `/c/${state.campaignId}/combate/iniciar`, {})
      await dismissSplash(page)
      await expect(page.getByRole('heading', { name: 'Iniciar combate' })).toBeVisible({ timeout: 20_000 })
      const botao = page.getByRole('button', { name: /Rolar iniciativas e começar/ })
      await botao.scrollIntoViewIfNeeded()
      await expect(botao).toBeVisible()
      await expect(botao).toBeEnabled()
      // o ponto central do botão precisa resolver para o próprio botão (sem camada por cima)
      const caixa = await botao.boundingBox()
      expect(caixa && caixa.width > 0 && caixa.height > 0).toBe(true)
      const noCentro = await page.evaluate(([x, y]) => {
        const el = document.elementFromPoint(x, y)
        return el && el.closest('button') ? el.closest('button').textContent : (el ? el.tagName : null)
      }, [caixa.x + caixa.width / 2, caixa.y + caixa.height / 2])
      expect(String(noCentro)).toMatch(/Rolar iniciativas e começar/)
      if (isMobile(testInfo)) await botao.tap()
      else await botao.click()
      await expect(page.getByText(/Rodada|Combate ativo/).first()).toBeVisible({ timeout: 25_000 })
      await expect(page.getByRole('list', { name: /Ordem de iniciativa/ })).toBeVisible({ timeout: 20_000 })
    } finally {
      await encerrarCombate(request, state)
      await ctx.close()
    }
  })

  test('J3-01: Vantagem + Desvantagem marcadas se cancelam (1d20 normal) com aviso visível', async ({ gmPage, state }) => {
    test.skip(!state.characterId, 'ficha não semeada')
    await gotoRetry(gmPage, `/c/${state.campaignId}/ficha/${state.characterId}`, {})
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('heading', { name: state.characterName })).toBeVisible({ timeout: 20_000 })
    const v = gmPage.locator('[data-vd="vantagem"]')
    const d = gmPage.locator('[data-vd="desvantagem"]')
    const normal = gmPage.locator('[data-vd="normal"]')
    await v.click()
    await expect(v).toHaveAttribute('aria-pressed', 'true')
    await d.click()
    await expect(d).toHaveAttribute('aria-pressed', 'true')
    await expect(v).toHaveAttribute('aria-pressed', 'true')
    await expect(gmPage.locator('[data-vd-status="cancelado"]')).toBeVisible()
    await expect(gmPage.locator('[data-vd-status="cancelado"]')).toContainText(/se cancelam/i)
    // a expressão anunciada volta a ser 1d20 (sem kh1/kl1)
    const label = await gmPage.getByRole('button', { name: /Rolar Salvaguarda de Força/ }).getAttribute('aria-label')
    expect(label).toMatch(/\(1d20[+-]?\d*\)/)
    expect(label).not.toMatch(/2d20k/)
    await normal.click()
    await expect(v).toHaveAttribute('aria-pressed', 'false')
    await expect(d).toHaveAttribute('aria-pressed', 'false')
    await expect(gmPage.locator('[data-vd-status="cancelado"]')).toHaveCount(0)
  })

  test('J3-02/J3-04: ficha Morta não oferece teste de morte e curar pede confirmação (e volta consciente)', async ({ request, state, browser }, testInfo) => {
    test.skip(!state.characterId, 'ficha não semeada')
    const h = { cookie: state.gm.cookie, 'content-type': 'application/json', origin: state.baseURL }
    // leva a ficha a Morta (excedente ≥ PV máx → morte direta) pela API
    const morte = await request.post(`${state.baseURL}/api/campaigns/${state.campaignId}/characters/${state.characterId}/hp`, {
      headers: h, data: { op: 'damage', amount: 999, requestId: `q2-morte-${Date.now()}` },
    })
    expect(morte.ok()).toBe(true)
    const { ctx, page } = await novoContexto(browser, state, testInfo)
    try {
      await gotoRetry(page, `/c/${state.campaignId}/ficha/${state.characterId}`, {})
      await dismissSplash(page)
      await expect(page.getByRole('heading', { name: state.characterName })).toBeVisible({ timeout: 20_000 })
      await expect(page.getByText(/Morta \(3 falhas\)/).first()).toBeVisible({ timeout: 20_000 })
      // J3-02: estado terminal não oferece «Rolar teste de morte»
      await expect(page.getByRole('button', { name: /Rolar teste de morte/ })).toHaveCount(0)
      // J3-04: curar uma morta pede confirmação antes de aplicar
      await page.getByRole('button', { name: /Cuidar · PV/ }).click()
      const dlgPv = page.getByRole('dialog')
      await expect(dlgPv).toBeVisible({ timeout: 15_000 })
      await dlgPv.getByLabel(/Quanto/).fill('5')
      await dlgPv.getByRole('button', { name: /^Curar$/ }).click()
      const confirma = dlgPv.locator('[data-confirm="heal"]')
      await expect(confirma).toBeVisible({ timeout: 15_000 })
      await expect(confirma).toContainText(/zera os testes de morte/i)
      // cancelar não muda nada
      await confirma.getByRole('button', { name: /^Cancelar$/ }).click()
      await expect(confirma).toHaveCount(0)
      await expect(page.getByText(/Morta \(3 falhas\)/).first()).toBeVisible()
      // confirmar traz de volta (consciente)
      await dlgPv.getByRole('button', { name: /^Curar$/ }).click()
      await expect(confirma).toBeVisible({ timeout: 15_000 })
      await confirma.getByRole('button', { name: /Curar e trazer de volta/ }).click()
      await expect(page.locator('.ficha-morte')).toHaveCount(0, { timeout: 20_000 })
      await expect(page.locator('.ficha-kpis').getByText(/^5\//).first()).toBeVisible({ timeout: 20_000 })
    } finally {
      // restaura PV cheio para os demais testes
      await request.post(`${state.baseURL}/api/campaigns/${state.campaignId}/characters/${state.characterId}/hp`, {
        headers: h, data: { op: 'heal', amount: 999, requestId: `q2-cura-${Date.now()}` },
      }).catch(() => {})
      await ctx.close()
    }
  })

  test('BETA-J4-01/BETA-J4-02: monstro guardado do catálogo abre com CA/PV/atributos e etiquetas compartilhadas mantêm separação', async ({ gmPage, playerPage, request, state }) => {
    // 1) catálogo → guardar → Minha biblioteca → editar (CA/PV/atributos preenchidos)
    await gotoRetry(gmPage, `/c/${state.campaignId}/biblioteca`, {})
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('heading', { name: 'Catálogo' })).toBeVisible({ timeout: 20_000 })
    await gmPage.getByPlaceholder(/Nome em inglês/).fill('goblin')
    await gmPage.getByRole('button', { name: /^Buscar$/ }).click()
    await expect(gmPage.getByText(/Goblin Boss/).first()).toBeVisible({ timeout: 20_000 })
    await gmPage.getByText(/Goblin Boss/).first().click()
    await expect(gmPage.getByRole('heading', { name: /Goblin Boss/ })).toBeVisible({ timeout: 20_000 })
    const guardar = gmPage.getByRole('button', { name: /Guardar na minha biblioteca/ })
    if (await guardar.isVisible().catch(() => false)) await guardar.click()
    await expect(gmPage.getByText(/Já está na sua biblioteca|Abrir na Minha biblioteca/).first()).toBeVisible({ timeout: 20_000 })
    await gmPage.getByRole('link', { name: /Abrir na Minha biblioteca/ }).click()
    await expect(gmPage.getByRole('heading', { name: /Goblin/ })).toBeVisible({ timeout: 20_000 })
    await expect(gmPage.locator('.npc-dl').getByText(/^CA$/)).toBeVisible()
    await gmPage.getByRole('link', { name: /^Editar$/ }).first().click()
    await expect(gmPage.getByRole('button', { name: /Salvar NPC/ })).toBeVisible({ timeout: 20_000 })
    const ac = await gmPage.locator('input[name="ac"]').inputValue()
    const hp = await gmPage.locator('input[name="hp"]').inputValue()
    const str = await gmPage.locator('input[aria-label="FOR"]').inputValue()
    expect(Number(ac)).toBeGreaterThan(0)
    expect(Number(hp)).toBeGreaterThan(0)
    expect(Number(str)).toBeGreaterThan(0)

    // 2) NPC com etiquetas compartilhadas: projeção do jogador separa as etiquetas no texto
    const h = { cookie: state.gm.cookie, 'content-type': 'application/json', origin: state.baseURL }
    const nome = `NPC Tags ${Date.now()}`
    const criar = await request.post(`${state.baseURL}/api/statblocks`, {
      headers: h,
      data: {
        requestId: `q2-npc-${Date.now()}`,
        statblock: {
          schemaVersion: 1, name: nome, description: 'npc de etiquetas', ac: 12, hp: 7, hitDice: '2d8', speed: '9 m',
          abilities: { str: 10, dex: 12, con: 10, int: 8, wis: 10, cha: 8 },
          savingThrows: '', skills: '', senses: '', languages: '', challengeRating: '1/4',
          traits: [], actions: [], reactions: [], legendaryActions: [], spellcasting: '', privateNotes: '',
          tags: ['mata', 'emboscada'],
        },
      },
    })
    expect(criar.status()).toBe(201)
    const sbId = (await criar.json()).statblock.id
    const share = await request.put(`${state.baseURL}/api/campaigns/${state.campaignId}/statblocks/${sbId}/share`, {
      headers: h, data: { fields: ['name', 'tags'] },
    })
    expect(share.ok()).toBe(true)
    await gotoRetry(playerPage, `/c/${state.campaignId}/biblioteca/npcs-da-mesa/${sbId}`, {})
    await dismissSplash(playerPage)
    await expect(playerPage.getByRole('heading', { name: nome })).toBeVisible({ timeout: 20_000 })
    const ddTexto = await playerPage.locator('.npc-dl dd').first().textContent()
    expect(ddTexto).toMatch(/mata\s+emboscada/)
  })

  test('BETA-J5-04: Aparência (tema) alcançável sem sessão em /entrar', async ({ page }) => {
    await gotoRetry(page, '/entrar', {})
    await dismissSplash(page)
    const botao = page.getByRole('button', { name: /Mudar para o tema claro/ })
    await expect(botao).toBeVisible({ timeout: 15_000 })
    await botao.click()
    await expect(page.locator('html')).toHaveAttribute('data-tema', 'claro')
    await expect(page.getByRole('button', { name: /Mudar para o tema escuro/ })).toBeVisible()
    await page.getByRole('button', { name: /Mudar para o tema escuro/ }).click()
    await expect(page.locator('html')).not.toHaveAttribute('data-tema', 'claro')
  })
})