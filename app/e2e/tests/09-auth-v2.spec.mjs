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
    // FIX-SUI/SA-01: a confirmação zera a senha do cadastro → a tela orienta «Definir senha»
    // e o login com a senha antiga não entra mais (a pessoa cria a senha pelo link do e-mail).
    await expect(page.getByRole('button', { name: 'Continuar para o Mestral' })).toBeVisible()
    await page.getByRole('button', { name: 'Definir senha' }).click()
    await expect(page.getByRole('heading', { name: 'Definir senha' })).toBeVisible({ timeout: 15_000 })
    await expect(page.getByRole('button', { name: 'Enviar link para criar a senha' })).toBeVisible()

    await gotoRetry(page, '/conta', {})
    await dismissSplash(page)
    await expect(page.getByText('Sua conta ainda não tem senha.')).toBeVisible({ timeout: 15_000 })
    await page.getByRole('button', { name: /^Sair$/ }).click()
    await expect(page).toHaveURL(/\/entrar\?motivo=saiu/, { timeout: 15_000 })
    await dismissSplash(page)
    await expect(page.getByText('Você saiu.')).toBeVisible()
    await page.getByLabel('E-mail').fill(email)
    await page.getByLabel('Senha', { exact: true }).fill(senha)
    await page.getByRole('button', { name: /^Entrar$/ }).click()
    await expect(page.getByText('E-mail ou senha não conferem. Confira e tente de novo.')).toBeVisible({ timeout: 15_000 })
    await ctx.close()
  })

  /* FIX-R3(A): regressão do CI — `auth.sair()` esperava `navigator.serviceWorker.ready`,
     que NUNCA resolve com o SW bloqueado (`serviceWorkers: 'block'`) nem sem registro.
     Aqui o `ready` é substituído por uma promessa pendente para sempre e
     `getRegistration()` devolve undefined (navegador sem SW): o logout tem de chegar
     em /entrar?motivo=saiu sem depender do push. */
  test('Sair com SW bloqueado/sem registro (ready pendente): chega em /entrar?motivo=saiu', async ({ browser, request, state }, testInfo) => {
    const email = `semsw-${Date.now()}@e2e.local`
    const conta = await criarContaVerificada(request, state, { email, name: 'Conta Sem SW' })
    const ctx = await novoCtx(browser, state, testInfo.project.use.viewport)
    await ctx.addInitScript(() => {
      try { localStorage.setItem('mestral.push.id', 'ps-logout-sem-sw') } catch { /* ignora */ }
      try {
        const sw = navigator.serviceWorker
        if (!sw) return
        Object.defineProperty(sw, 'ready', { configurable: true, get: () => new Promise(() => {}) })
        try { sw.getRegistration = async () => undefined } catch { /* ignora */ }
      } catch { /* ignora */ }
    })
    await ctx.addCookies([{ name: 'mestral_sid', value: conta.cookie.split('=')[1], url: state.baseURL }])
    const page = await ctx.newPage()
    await gotoRetry(page, '/conta', {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'Sua conta', level: 1 })).toBeVisible({ timeout: 15_000 })
    await page.getByRole('button', { name: /^Sair$/ }).click()
    await expect(page).toHaveURL(/\/entrar\?motivo=saiu/, { timeout: 15_000 })
    await dismissSplash(page)
    await expect(page.getByText('Você saiu.')).toBeVisible()
    expect(await page.evaluate(() => localStorage.getItem('mestral.push.id'))).toBeNull()
    await ctx.close()
  })

  test('esqueci minha senha → link enviado uniforme → redefinir → login com a nova senha', async ({ browser, request, state }, testInfo) => {
    testInfo.setTimeout(180_000)
    const vp = testInfo.project.use.viewport
    const email = `reset-${Date.now()}@e2e.local`
    // FIX-S (SA3-01/SA-01) + REV10-01: o aceite por convite com e-mail cria conta
    // PENDENTE e emite um verify_email; a confirmação zera a senha do aceite (a pessoa
    // define a nova pelo link do e-mail) e o forgot-password respeita 60 s desde o último
    // auth_token emitido. Então: aceita → confirma pelo link do stub → espera o cooldown
    // → pede o link pela UI. (Antes do FIX-S o aceite nascia verificado e sem token.)
    const tmp = await request.post(`${state.baseURL}/api/campaigns`, {
      headers: { cookie: state.gm.cookie, 'content-type': 'application/json', origin: state.baseURL },
      data: { name: 'Mesa Reset ' + Date.now(), requestId: 'reset-camp-' + Date.now() },
    })
    expect(tmp.status(), await tmp.text()).toBe(201)
    const tmpId = (await tmp.json()).campaign.id
    const { path: convPath } = await convidarPorEmail(request, state, tmpId, email)
    const aceiteEm = Date.now()
    const acc = await request.post(`${state.baseURL}/api/invites/${convPath.split('/convite/')[1]}/accept`, {
      headers: { 'content-type': 'application/json', origin: state.baseURL },
      data: { email, name: 'Reset E2E', password: 'senha-antiga-e2e-123' },
    })
    expect(acc.status(), await acc.text()).toBe(201)
    const vmail = await esperarMail(request, state, { to: email, template: 'verify_email' })
    const ver = await request.post(`${state.baseURL}/api/auth/verify-email`, {
      headers: { 'content-type': 'application/json', origin: state.baseURL },
      data: { token: vmail.token },
    })
    expect(ver.status(), await ver.text()).toBe(200)
    const cooldown = Math.max(0, 62_000 - (Date.now() - aceiteEm))
    if (cooldown > 0) await new Promise((r) => setTimeout(r, cooldown))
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
    // U7-A1/FIX-W2: reabrir o mesmo link já usado mostra «não vale mais» sem formulário
    // (quem responde agora é o GET de verificação do FIX-W1, não o localStorage)
    await gotoRetry(page, '/conta', {})
    await dismissSplash(page)
    await page.getByRole('button', { name: /^Sair$/ }).click()
    await expect(page).toHaveURL(/\/entrar\?motivo=saiu/, { timeout: 15_000 })
    await gotoRetry(page, mail.path, {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'Este link não vale mais' })).toBeVisible({ timeout: 15_000 })
    await expect(page.getByLabel('Nova senha')).toHaveCount(0)
    await ctx.close()

    // U7-A1/FIX-W2: o MESMO link reaberto em OUTRO contexto (aparelho novo, sem localStorage
    // nem cookie) também cai em «Este link não vale mais» ANTES de qualquer campo de senha.
    const ctx2 = await novoCtx(browser, state, vp)
    const page2 = await ctx2.newPage()
    await gotoRetry(page2, mail.path, {})
    await dismissSplash(page2)
    await expect(page2.getByRole('heading', { name: 'Este link não vale mais' })).toBeVisible({ timeout: 15_000 })
    await expect(page2.getByLabel('Nova senha')).toHaveCount(0)
    await expect(page2.getByRole('link', { name: 'Pedir novo link' })).toBeVisible()
    await ctx2.close()
  })

  test('token inválido/expirado: redefinir e confirmar mostram a tela de link inválido', async ({ page }) => {
    // U7-A1/FIX-W2: token de formato inválido nem mostra o formulário (nem chama a verificação)
    await gotoRetry(page, '/redefinir-senha?token=lixo123', {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'Este link não vale mais' })).toBeVisible({ timeout: 15_000 })
    await expect(page.getByLabel('Nova senha')).toHaveCount(0)

    // Token de formato válido porém inexistente/expirado: o GET de verificação responde
    // { valido: false } na montagem → «Este link não vale mais» ANTES do formulário, sem campo de senha.
    await gotoRetry(page, '/redefinir-senha?token=' + 'a'.repeat(43), {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'Este link não vale mais' })).toBeVisible({ timeout: 15_000 })
    await expect(page.getByLabel('Nova senha')).toHaveCount(0)
    await page.getByRole('link', { name: 'Pedir novo link' }).first().click()
    await expect(page.getByRole('heading', { name: 'Esqueci minha senha' })).toBeVisible({ timeout: 15_000 })

    await gotoRetry(page, '/confirmar-email?token=' + 'b'.repeat(43), {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'Não deu para confirmar este e-mail' })).toBeVisible({ timeout: 15_000 })
  })

  test('redefinir: confere o link na montagem — «Conferindo o link…» (aria-busy) sem campo de senha', async ({ page }) => {
    // Segura a resposta da verificação para observar o estado de conferência (AX-29).
    let liberar
    const solta = new Promise((r) => { liberar = r })
    await page.route('**/api/auth/reset-password/*/verify', async (route) => {
      await solta
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ valido: false, motivo: 'expirado' }) })
    })
    await gotoRetry(page, '/redefinir-senha?token=' + 'a'.repeat(43), {})
    await dismissSplash(page)
    const status = page.getByRole('status').filter({ hasText: 'Conferindo o link…' })
    await expect(status).toBeVisible({ timeout: 10_000 })
    await expect(status).toHaveAttribute('aria-busy', 'true')
    await expect(status).toHaveAttribute('aria-live', 'polite')
    await expect(page.getByLabel('Nova senha')).toHaveCount(0)
    liberar()
    await expect(page.getByRole('heading', { name: 'Este link não vale mais' })).toBeVisible({ timeout: 15_000 })
    await expect(page.getByLabel('Nova senha')).toHaveCount(0)
    await expect(page.getByRole('link', { name: 'Pedir novo link' })).toBeVisible()
  })

  test('redefinir: erro de rede ao conferir o link mostra [Tentar de novo] e não abre o formulário', async ({ page }) => {
    await page.route('**/api/auth/reset-password/*/verify', (route) => route.abort('failed'))
    await gotoRetry(page, '/redefinir-senha?token=' + 'a'.repeat(43), {})
    await dismissSplash(page)
    await expect(page.getByText('Redefinir senha precisa de conexão.')).toBeVisible({ timeout: 15_000 })
    await expect(page.getByLabel('Nova senha')).toHaveCount(0)
    await page.unroute('**/api/auth/reset-password/*/verify')
    await page.getByRole('button', { name: 'Tentar de novo' }).click()
    await expect(page.getByRole('heading', { name: 'Este link não vale mais' })).toBeVisible({ timeout: 15_000 })
    await expect(page.getByLabel('Nova senha')).toHaveCount(0)
  })

  test('cadastro de e-mail que já tem conta é uniforme (mesma tela; e-mail existing_account sem link de ativação)', async ({ browser, request, state }, testInfo) => {
    testInfo.setTimeout(180_000)
    const ctx = await novoCtx(browser, state)
    const page = await ctx.newPage()
    const existente = `existente-${Date.now()}@e2e.local`
    const desde = Date.now()
    await criarContaVerificada(request, state, { email: existente, name: 'Ja Tem Conta' })
    // FIX-S (SA3-01/REV10-01): o aceite emite um verify_email e o cooldown de 60 s
    // por conta/e-mail responderia 429 ao `register` logo em seguida — espera o
    // cooldown para exercitar a resposta uniforme 202.
    const espera = Math.max(0, 62_000 - (Date.now() - desde))
    if (espera > 0) await new Promise((r) => setTimeout(r, espera))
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
