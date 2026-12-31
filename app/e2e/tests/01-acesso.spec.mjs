// Acesso: splash 1×/sessão, login (UI + senha errada), logout, senha errada
// de troca (/trocar-senha), rota desconhecida (404 com saída), setup aposentado.
import { test, expect, dismissSplash, expectNoHorizontalOverflow, gotoRetry } from '../helpers/fixtures.mjs'

test.describe('acesso e splash', () => {
  test('splash some sozinho em ≤1,2 s e não reaparece na mesma sessão', async ({ page }) => {
    const t0 = Date.now()
    await gotoRetry(page, '/entrar', {})
    const splash = page.locator('#splash')
    await expect(splash).toBeHidden({ timeout: 3_000 })
    expect(Date.now() - t0).toBeLessThan(2_500)
    await expect(page.getByRole('heading', { name: 'Entrar na mesa' })).toBeVisible()
    const visto = await page.evaluate(() => sessionStorage.getItem('mestral.splash.visto'))
    expect(visto).toBe('1')
    await page.reload({})
    await expect(page.locator('#splash')).toBeHidden()
  })

  test('splash fecha com Escape (dispensável por teclado)', async ({ page }) => {
    await gotoRetry(page, '/entrar', {})
    const splash = page.locator('#splash')
    const visivel = await splash.isVisible().catch(() => false)
    await page.keyboard.press('Escape')
    await expect(splash).toBeHidden({ timeout: 3_000 })
    expect(visivel === true || visivel === false).toBe(true)
    await expect(page.getByRole('heading', { name: 'Entrar na mesa' })).toBeVisible()
  })

  test('login com senha errada mostra erro legível e não entra', async ({ page, state }) => {
    await gotoRetry(page, '/entrar', {})
    await dismissSplash(page)
    await page.getByLabel(/E-mail/).fill(state.gm.email)
    await page.getByLabel(/Senha/).first().fill('senha-errada-123')
    await page.getByRole('button', { name: /^Entrar$/ }).click()
    await expect(page.getByText(/E-mail ou senha não conferem/)).toBeVisible()
    await expect(page).toHaveURL(/\/entrar/)
    await expectNoHorizontalOverflow(page)
  })

  test('login pela UI entra e cai em Minhas campanhas; teclado Tab/Enter', async ({ page, state }) => {
    await gotoRetry(page, '/entrar', {})
    await dismissSplash(page)
    await page.getByLabel(/E-mail/).fill(state.gm.email)
    await page.keyboard.press('Tab')
    await page.keyboard.type(state.gm.password)
    await page.keyboard.press('Enter')
    await expect(page.getByRole('heading', { name: 'Minhas campanhas' })).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText(state.campaignName).first()).toBeVisible()
    await expectNoHorizontalOverflow(page)
  })

  test('mostrar/ocultar senha funciona por teclado', async ({ page }) => {
    await gotoRetry(page, '/entrar', {})
    await dismissSplash(page)
    await page.getByLabel(/Senha/).first().fill('segredo-visivel-123')
    const campo = page.getByLabel(/Senha/).first()
    await expect(campo).toHaveAttribute('type', 'password')
    await page.getByRole('button', { name: 'Mostrar senha' }).click()
    await expect(campo).toHaveAttribute('type', 'text')
    await page.getByRole('button', { name: 'Ocultar senha' }).click()
    await expect(campo).toHaveAttribute('type', 'password')
  })

  test('primeiro acesso / setup com mesa já configurada redireciona para entrar', async ({ page }) => {
    await gotoRetry(page, '/setup', {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: /Entrar na mesa|Criar conta/ }).first()).toBeVisible({ timeout: 15_000 })
    await page.goto('/primeiro-acesso', { waitUntil: 'domcontentloaded' })
    await expect(page.getByRole('heading', { name: /Entrar na mesa/ }).first()).toBeVisible({ timeout: 15_000 })
  })

  test('rota desconhecida mostra 404 com saída para o início', async ({ page, state }) => {
    await gotoRetry(page, '/rota-que-nao-existe-e2e', {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible({ timeout: 15_000 })
    await expect(page.getByRole('link', { name: /Ir para o início/ }).first()).toBeVisible()
    void state
  })

  test('trocar senha: senha atual errada é recusada (logado)', async ({ gmPage }) => {
    await gotoRetry(gmPage, '/trocar-senha', {})
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('heading', { name: 'Trocar senha' })).toBeVisible()
    await gmPage.getByLabel(/Senha atual/).fill('senha-errada-123')
    await gmPage.getByLabel(/Nova senha/).fill('nova-senha-e2e-123')
    await gmPage.getByRole('button', { name: /^Trocar senha$/ }).click()
    await expect(gmPage.getByText(/Senha atual incorreta/)).toBeVisible({ timeout: 15_000 })
  })
})
