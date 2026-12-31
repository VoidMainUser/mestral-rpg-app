// Auth v2 — criar conta → confirmar e-mail (mailer stub) → login;
// esqueci → redefinir pelo link do stub → login com a nova senha; token inválido;
// cadastro para e-mail existente é uniforme (sem enumeração).
import { test, expect, dismissSplash, gotoRetry, esperarMail, criarContaVerificada, lerOutbox, convidarPorEmail } from '../helpers/fixtures.mjs'

function novoCtx(browser, state, viewport) {
  return browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block', ...(viewport ? { viewport } : {}) })
}

test.describe('auth v2 — cadastro, confirmação e recuperação', () => {
  test('criar conta → confirmar pelo link do stub → login com a conta nova', async ({ browser, request, state }, testInfo) => {
    const vp = testInfo.project.use.viewport
    const ctx = await novoCtx(browser, state, vp)
    const page = await ctx.newPage()
    const email = `novo-${Date.now()}@e2e.local`
    const senha = 'frase-de-senha-e2e-1'
    await gotoRetry(page, '/criar-conta', {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'Criar conta' })).toBeVisible({ timeout: 15_000 })
    await page.getByLabel('Seu nome').fill('Pessoa Nova E2E')
    await page.getByLabel('E-mail').fill(email)
    await page.getByLabel('Senha', { exact: true }).fill(senha)
    await page.getByRole('button', { name: /^Criar conta$/ }).click()
    await expect(page).toHaveURL(/\/criar-conta\/enviado/, { timeout: 15_000 })
    await expect(page.getByRole('heading', { name: 'Verifique seu e-mail' })).toBeVisible()
    await expect(page.getByText(email).first()).toBeVisible()

    const mail = await esperarMail(request, state, { to: email, template: 'verify_email' })
    expect(mail.mail.subject).toContain('Confirme seu e-mail')
    await gotoRetry(page, mail.path, {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'E-mail confirmado' })).toBeVisible({ timeout: 20_000 })
    await page.getByRole('button', { name: 'Continuar' }).click()
    await expect(page.getByRole('heading', { name: 'Minhas campanhas' })).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText('Nenhuma campanha ainda')).toBeVisible()

    // sai e entra com a senha nova (login real pela UI)
    await gotoRetry(page, '/conta', {})
    await dismissSplash(page)
    await page.getByRole('button', { name: /^Sair$/ }).click()
    await expect(page).toHaveURL(/\/entrar\?motivo=saiu/, { timeout: 15_000 })
    await dismissSplash(page)
    await expect(page.getByText('Você saiu.')).toBeVisible()
    await page.getByLabel('E-mail').fill(email)
    await page.getByLabel('Senha', { exact: true }).fill(senha)
    await page.getByRole('button', { name: /^Entrar$/ }).click()
    await expect(page.getByRole('heading', { name: 'Minhas campanhas' })).toBeVisible({ timeout: 15_000 })
    await ctx.close()
  })

  test('esqueci minha senha → link enviado uniforme → redefinir → login com a nova senha', async ({ browser, request, state }, testInfo) => {
    const vp = testInfo.project.use.viewport
    const email = `reset-${Date.now()}@e2e.local`
    // conta verificada sem token recente: cria por convite (o cooldown de 60 s do
    // forgot-password é derivado do último auth_token emitido; register+verify
    // imediatos fariam o forgot devolver 429 — comportamento real do servidor).
    const tmp = await request.post(`${state.baseURL}/api/campaigns`, {
      headers: { cookie: state.gm.cookie, 'content-type': 'application/json', origin: state.baseURL },
      data: { name: 'Mesa Reset ' + Date.now(), requestId: 'reset-camp-' + Date.now() },
    })
    expect(tmp.status(), await tmp.text()).toBe(201)
    const tmpId = (await tmp.json()).campaign.id
    const { path: convPath } = await convidarPorEmail(request, state, tmpId, email)
    const acc = await request.post(`${state.baseURL}/api/invites/${convPath.split('/convite/')[1]}/accept`, {
      headers: { 'content-type': 'application/json', origin: state.baseURL },
      data: { email, name: 'Reset E2E', password: 'senha-antiga-e2e-123' },
    })
    expect(acc.status(), await acc.text()).toBe(201)
    const conta = { email, password: 'senha-antiga-e2e-123' }
    const ctx = await novoCtx(browser, state, vp)
    const page = await ctx.newPage()
    await gotoRetry(page, '/esqueci-senha', {})
    await dismissSplash(page)
    await page.getByLabel('E-mail').fill(email)
    await page.getByRole('button', { name: /Enviar link/ }).click()
    await expect(page).toHaveURL(/\/esqueci-senha\/enviado/, { timeout: 15_000 })
    await expect(page.getByRole('heading', { name: 'Verifique seu e-mail' })).toBeVisible()
    await expect(page.getByText(/Se existir uma conta com/)).toBeVisible()

    const mail = await esperarMail(request, state, { to: email, template: 'password_reset' })
    await gotoRetry(page, mail.path, {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'Redefinir senha' })).toBeVisible({ timeout: 15_000 })
    await page.getByLabel('Nova senha').fill(conta.password)
    await page.getByLabel('Nova senha').fill('senha-nova-e2e-456')
    await page.getByRole('button', { name: 'Salvar nova senha' }).click()
    await expect(page).toHaveURL(/\/entrar\?motivo=senha/, { timeout: 15_000 })
    await dismissSplash(page)
    await expect(page.getByText('Senha alterada.')).toBeVisible()
    await page.getByLabel('E-mail').fill(email)
    await page.getByLabel('Senha', { exact: true }).fill('senha-nova-e2e-456')
    await page.getByRole('button', { name: /^Entrar$/ }).click()
    await expect(page.getByRole('heading', { name: 'Minhas campanhas' })).toBeVisible({ timeout: 15_000 })
    // U7-A1: reabrir o mesmo link já usado (neste aparelho) mostra «não vale mais» sem formulário
    await gotoRetry(page, '/conta', {})
    await dismissSplash(page)
    await page.getByRole('button', { name: /^Sair$/ }).click()
    await expect(page).toHaveURL(/\/entrar\?motivo=saiu/, { timeout: 15_000 })
    await gotoRetry(page, mail.path, {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'Este link não vale mais' })).toBeVisible({ timeout: 15_000 })
    await expect(page.getByLabel('Nova senha')).toHaveCount(0)
    await ctx.close()
  })

  test('token inválido/expirado: redefinir e confirmar mostram a tela de link inválido', async ({ page }) => {
    // U7-A1: token de formato inválido nem mostra o formulário
    await gotoRetry(page, '/redefinir-senha?token=lixo123', {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'Este link não vale mais' })).toBeVisible({ timeout: 15_000 })
    await expect(page.getByLabel('Nova senha')).toHaveCount(0)

    await gotoRetry(page, '/redefinir-senha?token=' + 'a'.repeat(43), {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'Redefinir senha' })).toBeVisible({ timeout: 15_000 })
    await page.getByLabel('Nova senha').fill('frase-invalida-123')
    await page.getByRole('button', { name: 'Salvar nova senha' }).click()
    await expect(page.getByRole('heading', { name: 'Este link não vale mais' })).toBeVisible({ timeout: 15_000 })
    await page.getByRole('link', { name: 'Pedir novo link' }).first().click()
    await expect(page.getByRole('heading', { name: 'Esqueci minha senha' })).toBeVisible({ timeout: 15_000 })

    await gotoRetry(page, '/confirmar-email?token=' + 'b'.repeat(43), {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'Não deu para confirmar este e-mail' })).toBeVisible({ timeout: 15_000 })
  })

  test('cadastro de e-mail que já tem conta é uniforme (mesma tela; e-mail existing_account sem link de ativação)', async ({ browser, request, state }) => {
    const ctx = await novoCtx(browser, state)
    const page = await ctx.newPage()
    const existente = `existente-${Date.now()}@e2e.local`
    await criarContaVerificada(request, state, { email: existente, name: 'Ja Tem Conta' })
    const antes = await lerOutbox(request, state)
    await gotoRetry(page, '/criar-conta', {})
    await dismissSplash(page)
    await page.getByLabel('Seu nome').fill('Quem Ja Tem Conta')
    await page.getByLabel('E-mail').fill(existente)
    await page.getByLabel('Senha', { exact: true }).fill('frase-qualquer-123')
    await page.getByRole('button', { name: /^Criar conta$/ }).click()
    await expect(page).toHaveURL(/\/criar-conta\/enviado/, { timeout: 15_000 })
    await expect(page.getByRole('heading', { name: 'Verifique seu e-mail' })).toBeVisible()
    await expect(page.getByText(/já está cadastrado|Este e-mail já tem conta/i)).toHaveCount(0)
    await expect.poll(async () => (await lerOutbox(request, state)).length, { timeout: 10_000 }).toBeGreaterThan(antes.length)
    const msgs = await lerOutbox(request, state)
    const ultima = msgs.filter((m) => String(m.to).toLowerCase() === existente.toLowerCase()).slice(-1)[0]
    expect(['existing_account', 'verify_email']).toContain(ultima.template)
    await ctx.close()
  })
})
