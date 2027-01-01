// Ficha/template + V/D: 5 escolhas → ficha jogável e editável; rolar da ficha
// (vantagem 2d20kh1 com descartado), cancelamento V+D = 1d20, cancelamento do ato.
import { test, expect, dismissSplash, gotoRetry } from '../helpers/fixtures.mjs'

test.describe('ficha, template e V/D', () => {
  test('template de 5 escolhas cria ficha jogável (GM) e editável', async ({ gmPage, state }) => {
    const nome = `Herói E2E ${Date.now()}`
    await gotoRetry(gmPage, `/c/${state.campaignId}/ficha/novo`, {})
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('heading', { name: 'Criar personagem' })).toBeVisible({ timeout: 15_000 })
    await gmPage.getByLabel(/Nome do personagem/).fill(nome)
    await gmPage.getByLabel(/^Classe/).selectOption('fighter')
    await gmPage.getByLabel(/^Espécie/).selectOption('human')
    await gmPage.getByLabel(/^Antecedente/).selectOption('criminal')
    // perícias da classe (Guerreiro: 2) — clica nos labels reais
    await gmPage.getByText('Atletismo').first().click()
    await gmPage.getByText('Percepção').first().click()
    await gmPage.getByRole('button', { name: /Salvar personagem/ }).click()
    await expect(gmPage.getByRole('heading', { name: nome })).toBeVisible({ timeout: 20_000 })
    // editável: abre Editar e salva sem mudar nada crashando
    await gmPage.getByRole('link', { name: /^Editar$/ }).first().click()
    await expect(gmPage.getByRole('heading', { name: new RegExp(nome) })).toBeVisible({ timeout: 15_000 })
    await expect(gmPage.getByRole('button', { name: /Salvar ficha/ })).toBeVisible()
  })

  test('ficha semeada abre com PV/CA/atributos e rola da folha', async ({ playerPage, state }) => {
    test.skip(!state.characterId, 'ficha não semeada — ver global-setup')
    await gotoRetry(playerPage, `/c/${state.campaignId}/ficha/${state.characterId}`, {})
    await dismissSplash(playerPage)
    await expect(playerPage.getByRole('heading', { name: state.characterName })).toBeVisible({ timeout: 15_000 })
    await expect(playerPage.getByText(/PV/).first()).toBeVisible()
    await expect(playerPage.getByRole('heading', { name: 'Atributos' })).toBeVisible()
    // rolar salvaguarda a partir da folha
    await playerPage.getByRole('button', { name: /Rolar Salvaguarda/ }).first().click()
    await gotoRetry(playerPage, `/c/${state.campaignId}/mesa`, {})
    await dismissSplash(playerPage)
    await expect(playerPage.getByRole('log', { name: /Feed da mesa/ })).toBeVisible({ timeout: 15_000 })
    // RL2: o botão da ficha manda o rótulo (nome da perícia/salvaguarda) no POST …/rolls e o feed mostra o rótulo.
    // FIX-R3(E): o retry do Playwright reexecuta o teste contra o MESMO banco — a rolagem
    // da tentativa anterior já está no feed (2 eventos legítimos com o mesmo rótulo).
    // O critério é o cartão de rolagem mais recente do feed trazer o rótulo (em vez de
    // exigir um único `getByText`, que vira strict-mode violation na 2ª tentativa).
    const feed = playerPage.getByRole('log', { name: /Feed da mesa/ })
    const ultimaDoRotulo = feed.locator('article.ms-evento--rolagem .ms-evento__titulo.ms-rolagem__rotulo', { hasText: 'Salvaguarda de Força' }).last()
    await expect(ultimaDoRotulo).toBeVisible({ timeout: 15_000 })
    await expect(ultimaDoRotulo).toHaveText('Salvaguarda de Força')
  })

  test('Vantagem na Mesa (2d20kh1) mostra o dado descartado', async ({ playerPage, state }) => {
    await gotoRetry(playerPage, `/c/${state.campaignId}/mesa`, {})
    await dismissSplash(playerPage)
    await playerPage.getByRole('button', { name: /Expressão:/ }).click()
    const dlg = playerPage.getByRole('dialog')
    await dlg.getByLabel(/Expressão/).fill('2d20kh1')
    await dlg.getByRole('button', { name: /^Usar$/ }).click()
    await playerPage.getByRole('button', { name: /^Rolar$/ }).click()
    await expect(playerPage.getByText(/Vantagem/).first()).toBeVisible({ timeout: 15_000 })
    await expect(playerPage.getByText(/descartado/).first()).toBeVisible({ timeout: 15_000 })
    // RL2: rolagem manual do Compositor (sem origem com contexto) continua SEM rótulo
    const ultima = playerPage.getByRole('log', { name: /Feed da mesa/ }).locator('article.ms-evento--rolagem').last()
    await expect(ultima).toBeVisible({ timeout: 15_000 })
    await expect(ultima.locator('.ms-rolagem__rotulo')).toHaveCount(0)
    await expect(ultima.getByText(/descartado/)).toBeVisible()
  })

  test('cancelar diálogo de expressão não rola nada (V+D = 1d20 fica para o ato)', async ({ playerPage, state }) => {
    await gotoRetry(playerPage, `/c/${state.campaignId}/mesa`, {})
    await dismissSplash(playerPage)
    const antes = await playerPage.getByRole('log', { name: /Feed da mesa/ }).innerText()
    await playerPage.getByRole('button', { name: /Expressão:/ }).click()
    await playerPage.getByRole('dialog').getByRole('button', { name: /^Cancelar$/ }).click()
    await expect(playerPage.getByRole('textbox', { name: 'Mensagem' })).toBeVisible()
    const depois = await playerPage.getByRole('log', { name: /Feed da mesa/ }).innerText()
    expect(depois.length).toBe(antes.length)
  })

  test('fichaDefines: ficha alheia é leitura para quem não é dono nem GM (via API negada ao visitante)', async ({ request, state }) => {
    test.skip(!state.characterId || !state.visitor?.cookie, 'pré-condições do seed')
    const r = await request.put(`${state.baseURL}/api/characters/${state.characterId}/sheet`, {
      headers: { cookie: state.visitor.cookie, 'content-type': 'application/json', origin: state.baseURL },
      data: { sheet: {} },
    })
    expect([401, 403, 404]).toContain(r.status())
  })
})
