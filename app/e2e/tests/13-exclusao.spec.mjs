// Exclusão da própria conta (E1/E2): /conta → /conta/excluir (blocos, confirmação
// forte com senha + EXCLUIR, Cancelar antes do destrutivo) → /conta/excluida;
// login depois falha (conta realmente apagada) e sessões invalidadas.
import { test, expect, dismissSplash, gotoRetry, criarContaVerificada } from '../helpers/fixtures.mjs'

test.describe('excluir minha conta', () => {
  test('conta por senha: zona de perigo → confirmação forte → conta excluída → login falha', async ({ browser, request, state }, testInfo) => {
    const email = `excluir-${Date.now()}@e2e.local`
    const conta = await criarContaVerificada(request, state, { email, name: 'Vai Sair E2E' })
    const ctx = await browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block', viewport: testInfo.project.use.viewport })
    await ctx.addCookies([{ name: 'mestral_sid', value: conta.cookie.split('=')[1], url: state.baseURL }])
    const page = await ctx.newPage()
    await gotoRetry(page, '/conta', {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'Sua conta', level: 1 })).toBeVisible({ timeout: 15_000 })
    await page.getByRole('link', { name: 'Excluir minha conta' }).click()
    await expect(page.getByRole('heading', { name: 'Excluir minha conta', level: 1 })).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText('O que é apagado')).toBeVisible()
    await expect(page.getByText('Você não está em nenhuma mesa. Só a sua conta e seus personagens serão apagados.')).toBeVisible()
    await expect(page.getByText('O que não é apagado')).toBeVisible()

    const submit = page.getByRole('button', { name: 'Excluir minha conta' })
    await expect(submit).toBeDisabled()
    await expect(page.locator('.ms-falta')).toContainText('Falta:')
    await expect(page.locator('.ms-falta')).toContainText('digitar a senha atual')
    await page.getByLabel('Senha atual').fill(conta.password)
    await page.getByLabel('Digite EXCLUIR').fill('EXCLUIR')
    await expect(page.locator('.ms-falta')).toHaveText('')
    await expect(submit).toBeEnabled()
    // Cancelar (link) vem antes do botão destrutivo no DOM
    const ordem = await page.evaluate(() => {
      const a = [...document.querySelectorAll('a,button')].find((el) => el.textContent.trim() === 'Cancelar')
      const b = [...document.querySelectorAll('button')].filter((el) => el.textContent.trim() === 'Excluir minha conta').slice(-1)[0]
      return a && b ? (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0 : false
    })
    expect(ordem).toBe(true)
    await submit.click()
    await expect(page).toHaveURL(/\/conta\/excluida/, { timeout: 20_000 })
    await expect(page.getByRole('heading', { name: 'Sua conta foi excluída' })).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText('Apagamos sua conta e o que era seu.')).toBeVisible()
    await ctx.close()

    // a conta não existe mais: login falha com a credencial genérica
    const ctx2 = await browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block', viewport: testInfo.project.use.viewport })
    const p2 = await ctx2.newPage()
    await gotoRetry(p2, '/entrar', {})
    await dismissSplash(p2)
    await p2.getByLabel('E-mail').fill(email)
    await p2.getByLabel('Senha', { exact: true }).fill(conta.password)
    await p2.getByRole('button', { name: /^Entrar$/ }).click()
    await expect(p2.getByText('E-mail ou senha não conferem. Confira e tente de novo.')).toBeVisible({ timeout: 15_000 })
    await expect(p2).toHaveURL(/\/entrar/)
    await ctx2.close()
  })

  test('senha errada na confirmação mostra erro inline e não apaga nada', async ({ browser, request, state }, testInfo) => {
    const email = `excluir-erro-${Date.now()}@e2e.local`
    const conta = await criarContaVerificada(request, state, { email, name: 'Erro Senha E2E' })
    const ctx = await browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block', viewport: testInfo.project.use.viewport })
    await ctx.addCookies([{ name: 'mestral_sid', value: conta.cookie.split('=')[1], url: state.baseURL }])
    const page = await ctx.newPage()
    await gotoRetry(page, '/conta/excluir', {})
    await dismissSplash(page)
    await page.getByLabel('Senha atual').fill('senha-errada-999')
    await page.getByLabel('Digite EXCLUIR').fill('EXCLUIR')
    await page.getByRole('button', { name: 'Excluir minha conta' }).click()
    await expect(page.getByText('Senha atual incorreta.')).toBeVisible({ timeout: 15_000 })
    await expect(page).toHaveURL(/\/conta\/excluir/)
    // a conta continua existindo
    const me = await request.get(`${state.baseURL}/api/auth/me`, { headers: { cookie: conta.cookie } })
    expect(me.status()).toBe(200)
    await ctx.close()
  })
})
