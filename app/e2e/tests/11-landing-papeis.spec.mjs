// Landing `/` + modelo de papéis por campanha (H1/H3): landing deslogada com
// CTAs; `/` logado → Mesa (1 ativa) ou campanhas (0/≥2); `/campanhas` vazia com
// os dois caminhos («Criar minha primeira campanha» / «Tenho um convite»);
// criar campanha torna a conta mestre dela; `/setup` aposentado redireciona.
import { test, expect, dismissSplash, gotoRetry, expectNoHorizontalOverflow } from '../helpers/fixtures.mjs'

function ctxComCookie(browser, state, cookie, viewport) {
  return browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block', viewport, extraHTTPHeaders: { cookie } })
}

test.describe('landing e papéis', () => {
  test('landing deslogada: hero, CTAs, blocos e rodapé legal; sem overflow', async ({ page }) => {
    await gotoRetry(page, '/', {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'Mestral RPG', level: 1 })).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText('A mesa do seu grupo de D&D 5e 2024, no celular: chat e rolagem em tempo real, fichas que se calculam sozinhas.')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Criar conta' }).first()).toHaveAttribute('href', '/criar-conta')
    await expect(page.getByRole('link', { name: 'Entrar' }).first()).toHaveAttribute('href', '/entrar')
    await expect(page.getByRole('heading', { name: 'O que tem na mesa' })).toBeVisible()
    await expect(page.getByText('Mesa ao vivo')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Comece a sua mesa' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Privacidade' })).toHaveAttribute('href', '/privacidade')
    await expect(page.getByRole('link', { name: 'Termos' })).toHaveAttribute('href', '/termos')
    await expectNoHorizontalOverflow(page)
    const txt = await page.locator('body').innerText()
    expect(txt).not.toMatch(/conta de mestre|conta de jogador|Primeiro acesso|0 usuários/i)
  })

  test('landing → Criar conta → cadastro → confirmar → campanhas vazia → criar campanha (vira mestre)', async ({ browser, request, state }, testInfo) => {
    const vp = testInfo.project.use.viewport
    const ctx = await browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block', viewport: vp })
    const page = await ctx.newPage()
    const email = `landing-${Date.now()}@e2e.local`
    await gotoRetry(page, '/', {})
    await dismissSplash(page)
    await page.getByRole('link', { name: 'Criar conta' }).first().click()
    await expect(page.getByRole('heading', { name: 'Criar conta' })).toBeVisible({ timeout: 15_000 })
    await page.getByLabel('Seu nome').fill('Mestre Nova E2E')
    await page.getByLabel('E-mail').fill(email)
    await page.getByLabel('Senha', { exact: true }).fill('frase-landing-e2e-1')
    await page.getByRole('button', { name: /^Criar conta$/ }).click()
    await expect(page).toHaveURL(/\/criar-conta\/enviado/, { timeout: 15_000 })
    const { esperarMail } = await import('../helpers/fixtures.mjs')
    const mail = await esperarMail(request, state, { to: email, template: 'verify_email' })
    await gotoRetry(page, mail.path, {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'E-mail confirmado' })).toBeVisible({ timeout: 20_000 })
    await page.getByRole('button', { name: 'Continuar' }).click()
    await expect(page.getByRole('heading', { name: 'Minhas campanhas' })).toBeVisible({ timeout: 15_000 })
    await expect(page.getByRole('heading', { name: 'Nenhuma campanha ainda' })).toBeVisible()
    await expect(page.getByText('Você vira mestre da campanha que criar')).toBeVisible()
    // L-03: Tenho um convite expande, foca o campo e fecha com Esc
    await page.getByRole('button', { name: 'Tenho um convite' }).click()
    await expect(page.getByLabel('Cole o link do convite')).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(page.getByLabel('Cole o link do convite')).toHaveCount(0)
    // criar minha primeira campanha → vira mestre dela
    await page.getByRole('button', { name: 'Criar minha primeira campanha' }).click()
    const nome = 'Crônicas da Landing ' + Date.now()
    await page.getByLabel('Nome da campanha').fill(nome)
    await page.getByRole('button', { name: /^Criar campanha$/ }).last().click()
    await expect(page).toHaveURL(/\/c\/[^/]+\/mesa/, { timeout: 20_000 })
    await gotoRetry(page, '/campanhas', {})
    await dismissSplash(page)
    await expect(page.getByText(nome).first()).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText(/Mestre ·/).first()).toBeVisible()
    await ctx.close()
  })

  test('landing → Entrar → Mesa; e `/` com sessão vai para a Mesa (1 campanha ativa)', async ({ page, request, state }, testInfo) => {
    await gotoRetry(page, '/', {})
    await dismissSplash(page)
    await page.getByRole('link', { name: 'Entrar' }).first().click()
    await expect(page.getByRole('heading', { name: 'Entrar na mesa' })).toBeVisible({ timeout: 15_000 })
    await page.getByLabel('E-mail').fill(state.gm.email)
    await page.getByLabel('Senha', { exact: true }).fill(state.gm.password)
    await page.getByRole('button', { name: /^Entrar$/ }).click()
    await expect(page.getByRole('heading', { name: 'Minhas campanhas' })).toBeVisible({ timeout: 15_000 })

    // usuário isolado com exatamente 1 campanha ativa: `/` → Mesa dessa campanha
    const { criarContaVerificada } = await import('../helpers/fixtures.mjs')
    const email = `umacamp-${Date.now()}@e2e.local`
    const conta = await criarContaVerificada(request, state, { email, name: 'Uma Campanha' })
    const camp = await request.post(`${state.baseURL}/api/campaigns`, {
      headers: { cookie: conta.cookie, 'content-type': 'application/json', origin: state.baseURL },
      data: { name: 'Mesa Única', requestId: 'uma-' + Date.now() },
    })
    expect(camp.status(), await camp.text()).toBe(201)
    const cid = (await camp.json()).campaign.id
    const ctx = await ctxComCookie(page.context().browser(), state, conta.cookie, testInfo.project.use.viewport)
    const p2 = await ctx.newPage()
    await gotoRetry(p2, '/', {})
    await dismissSplash(p2)
    await expect(p2).toHaveURL(new RegExp(`/c/${cid}/mesa`), { timeout: 15_000 })
    // REV11-08 (LA-34): logado com 1 ativa, a marca do topo (to="/") também resolve para a Mesa
    await gotoRetry(p2, '/campanhas', {})
    await dismissSplash(p2)
    await expect(p2.getByRole('heading', { name: 'Minhas campanhas' })).toBeVisible({ timeout: 15_000 })
    await expect(p2.getByRole('link', { name: 'Mestral — início' })).toHaveAttribute('href', '/')
    await p2.getByRole('link', { name: 'Mestral — início' }).click()
    await expect(p2).toHaveURL(new RegExp(`/c/${cid}/mesa`), { timeout: 15_000 })
    await ctx.close()
  })

  test('/setup e /primeiro-acesso são aposentados: só redirecionam', async ({ page }) => {
    await gotoRetry(page, '/setup', {})
    await dismissSplash(page)
    await expect(page).toHaveURL(/\/entrar/)
    await expect(page.getByRole('heading', { name: 'Entrar na mesa' })).toBeVisible({ timeout: 15_000 })
    await gotoRetry(page, '/primeiro-acesso', {})
    await expect(page).toHaveURL(/\/entrar/)
    await page.goto('/setup', { waitUntil: 'domcontentloaded' })
    await expect(page.getByRole('heading', { name: 'Entrar na mesa' })).toBeVisible({ timeout: 15_000 })
  })
})
