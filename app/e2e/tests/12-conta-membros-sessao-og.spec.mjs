// Minha conta, Membros (remover/sair/transferir/GM único), sessão expirada
// (401 → aviso em /entrar → volta) e meta/OG (tags + og:image 1200×630).
import { test, expect, dismissSplash, gotoRetry, convidarPorEmail, criarContaVerificada, esperarMail } from '../helpers/fixtures.mjs'

async function novaCampanha(request, state, cookie, nome) {
  const r = await request.post(`${state.baseURL}/api/campaigns`, {
    headers: { cookie, 'content-type': 'application/json', origin: state.baseURL },
    data: { name: nome, requestId: 'm-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6) },
  })
  expect(r.status(), await r.text()).toBe(201)
  return (await r.json()).campaign.id
}

test.describe('conta, membros, sessão e OG', () => {
  test('meta/OG na landing + og:image 1200×630 servida', async ({ page, request, state }) => {
    await gotoRetry(page, '/', {})
    await dismissSplash(page)
    const og = await page.evaluate(() => ({
      title: document.title,
      ogTitle: document.querySelector('meta[property="og:title"]')?.content,
      ogImage: document.querySelector('meta[property="og:image"]')?.content,
      ogW: document.querySelector('meta[property="og:image:width"]')?.content,
      ogH: document.querySelector('meta[property="og:image:height"]')?.content,
      canonical: document.querySelector('link[rel="canonical"]')?.href,
      desc: document.querySelector('meta[name="description"]')?.content,
    }))
    expect(og.title).toContain('Mestral RPG')
    expect(og.ogTitle).toContain('Mestral RPG')
    expect(og.ogImage).toBe('https://mestral-rpg.com.br/og/mestral-rpg-1200x630.png')
    expect(og.ogW).toBe('1200')
    expect(og.ogH).toBe('630')
    expect(og.canonical).toBe('https://mestral-rpg.com.br/')
    expect(og.desc).toContain('Chat e rolagem em tempo real')
    const img = await request.get(`${state.baseURL}/og/mestral-rpg-1200x630.png`)
    expect(img.status()).toBe(200)
    expect(img.headers()['content-type']).toContain('image/png')
    expect((await img.body()).length).toBeGreaterThan(10_000)
  })

  test('Minha conta: e-mail, método de login, sair e links legais', async ({ browser, state, request }, testInfo) => {
    const email = `conta-${Date.now()}@e2e.local`
    const conta = await criarContaVerificada(request, state, { email, name: 'Conta CM' })
    const ctx = await browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block', viewport: testInfo.project.use.viewport })
    await ctx.addCookies([{ name: 'mestral_sid', value: conta.cookie.split('=')[1], url: state.baseURL }])
    const page = await ctx.newPage()
    await gotoRetry(page, '/conta', {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'Sua conta', level: 1 })).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText(email)).toBeVisible()
    await expect(page.getByText('Você entra com e-mail e senha.')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Trocar senha' })).toHaveAttribute('href', '/trocar-senha')
    await expect(page.getByRole('link', { name: 'Excluir minha conta' })).toHaveAttribute('href', '/conta/excluir')
    await expect(page.getByRole('link', { name: 'Política de Privacidade' })).toHaveAttribute('href', '/privacidade')
    await expect(page.getByRole('link', { name: 'Termos de Serviço' })).toHaveAttribute('href', '/termos')
    await page.getByRole('button', { name: /^Sair$/ }).click()
    await expect(page).toHaveURL(/\/entrar\?motivo=saiu/, { timeout: 15_000 })
    await ctx.close()
  })

  test('Membros (mestre): remover jogador com confirmação inline; jogador sai com confirmação', async ({ browser, request, state, gmPage }, testInfo) => {
    const cid = await novaCampanha(request, state, state.gm.cookie, 'Mesa Membros ' + Date.now())
    const email = `memb-${Date.now()}@e2e.local`
    const { path } = await convidarPorEmail(request, state, cid, email)
    const conta = await (async () => {
      const ctx = await browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block' })
      const p = await ctx.newPage()
      await gotoRetry(p, path, {})
      await dismissSplash(p)
      await p.getByRole('link', { name: 'Aceitar convite' }).click()
      await p.getByLabel('Seu nome').fill('Jogadora Nova')
      await p.getByLabel('E-mail').fill(email)
      await p.getByLabel('Senha', { exact: true }).fill('senha-memb-e2e-123')
      await p.getByRole('button', { name: 'Aceitar convite e entrar' }).click()
      // FIX-SUI/SA3-01: convite com e-mail nasce PENDENTE → tela «Confirme seu e-mail»
      // (a sessão já vale para o resto; o cookie segue sendo o que importa aqui)
      await expect(p.getByRole('heading', { name: 'Confirme seu e-mail' })).toBeVisible({ timeout: 20_000 })
      const cookies = await ctx.cookies()
      const sid = cookies.find((c) => c.name === 'mestral_sid')
      await ctx.close()
      return { email, cookie: 'mestral_sid=' + sid.value }
    })()

    await gotoRetry(gmPage, `/c/${cid}/campanha`, {})
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('heading', { name: 'Membros', level: 1 })).toBeVisible({ timeout: 20_000 })
    await expect(gmPage.getByText('Jogadora Nova')).toBeVisible()
    await gmPage.getByRole('button', { name: 'Remover Jogadora Nova da mesa' }).click()
    const conf = gmPage.getByRole('group', { name: /Remover Jogadora Nova da mesa/ })
    await expect(conf.getByRole('button', { name: 'Cancelar' })).toBeFocused()
    // REV11-04: Esc cancela a confirmação inline e devolve o foco ao botão que abriu
    await gmPage.keyboard.press('Escape')
    await expect(gmPage.getByRole('group', { name: /Remover Jogadora Nova da mesa/ })).toHaveCount(0)
    await expect(gmPage.getByRole('button', { name: 'Remover Jogadora Nova da mesa' })).toBeFocused()
    await gmPage.getByRole('button', { name: 'Remover Jogadora Nova da mesa' }).click()
    const confRem = gmPage.getByRole('group', { name: /Remover Jogadora Nova da mesa/ })
    await expect(confRem.getByRole('button', { name: 'Cancelar' })).toBeFocused()
    await confRem.getByRole('button', { name: 'Remover da mesa' }).click()
    await expect(gmPage.getByText(/Jogadora Nova não está mais na mesa/)).toBeVisible({ timeout: 15_000 })
    await expect(gmPage.getByRole('button', { name: 'Remover Jogadora Nova da mesa' })).toHaveCount(0)

    // jogador (novo membro) sai da campanha: vê Membros sem sub-abas e «Sair da campanha»
    // SA3-03: convidar o MESMO e-mail de novo para a mesma mesa em <60 s dá 429
    // (cooldown persistido); a parte do jogador que sai usa uma conta nova.
    const conta2 = await criarContaVerificada(request, state, { email: `memb-sai-${Date.now()}@e2e.local`, name: 'Jogador Que Sai' })
    const { path: path2 } = await convidarPorEmail(request, state, cid, conta2.email)
    const ctx2 = await browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block', viewport: testInfo.project.use.viewport })
    await ctx2.addCookies([{ name: 'mestral_sid', value: conta2.cookie.split('=')[1], url: state.baseURL }])
    const p2 = await ctx2.newPage()
    await gotoRetry(p2, path2, {})
    await dismissSplash(p2)
    await p2.getByRole('button', { name: /Entrar nesta mesa/ }).click()
    await expect(p2).toHaveURL(new RegExp(`/c/${cid}/mesa`), { timeout: 20_000 })
    // REV11-01: jogador com 1 personagem vê a frase completa (sem «editá-ele»/«{as}» literal)
    const ficha = await request.post(`${state.baseURL}/api/campaigns/${cid}/characters`, {
      headers: { cookie: conta2.cookie, 'content-type': 'application/json', origin: state.baseURL },
      data: { name: 'Lira da Mesa', requestId: 'f-' + Date.now() },
    })
    expect(ficha.status(), await ficha.text()).toBe(201)
    await gotoRetry(p2, `/c/${cid}/campanha`, {})
    await dismissSplash(p2)
    await expect(p2.getByRole('heading', { name: 'Membros', level: 1 })).toBeVisible({ timeout: 15_000 })
    await expect(p2.getByRole('tab', { name: 'Convites' })).toHaveCount(0)
    await expect(p2.getByText('Seu personagem Lira da Mesa fica na mesa — você não vai poder editá-lo; o mestre continua vendo a ficha e pode apagá-la.', { exact: false })).toBeVisible()
    const textoMembros = await p2.locator('body').innerText()
    expect(textoMembros).not.toMatch(/editá-ele|apagá-\{as\}|\{as\}/)
    await p2.getByRole('button', { name: 'Sair da campanha' }).click()
    const conf2 = p2.getByRole('group', { name: /Sair de/ })
    await expect(conf2.getByRole('button', { name: 'Cancelar' })).toBeFocused()
    // REV11-04: Esc fecha a confirmação de sair e devolve o foco ao botão «Sair da campanha»
    await p2.keyboard.press('Escape')
    await expect(p2.getByRole('group', { name: /Sair de/ })).toHaveCount(0)
    await expect(p2.getByRole('button', { name: 'Sair da campanha' })).toBeFocused()
    await p2.getByRole('button', { name: 'Sair da campanha' }).click()
    const confSair = p2.getByRole('group', { name: /Sair de/ })
    await expect(confSair.getByRole('button', { name: 'Cancelar' })).toBeFocused()
    await confSair.getByRole('button', { name: 'Sair da campanha' }).click()
    await expect(p2).toHaveURL(/\/campanhas/, { timeout: 20_000 })
    await ctx2.close()
  })

  test('Membros: GM único não sai; transferir mestre troca os papéis', async ({ browser, request, state, gmPage }, testInfo) => {
    const cid = await novaCampanha(request, state, state.gm.cookie, 'Mesa Unica ' + Date.now())
    await gotoRetry(gmPage, `/c/${cid}/campanha`, {})
    await dismissSplash(gmPage)
    await expect(gmPage.getByText('Você é o único membro desta mesa.')).toBeVisible({ timeout: 20_000 })
    await expect(gmPage.getByRole('link', { name: 'Abrir Ajustes' })).toBeVisible()
    await expect(gmPage.getByRole('button', { name: 'Sair da mesa' })).toHaveCount(0)

    // convida a jogadora (seed player@e2e.local) e transfere para ela
    const emailJog = `transf-${Date.now()}@e2e.local`
    const { path } = await convidarPorEmail(request, state, cid, emailJog)
    const acc = await request.post(`${state.baseURL}/api/invites/${path.split('/convite/')[1]}/accept`, {
      headers: { 'content-type': 'application/json', origin: state.baseURL },
      data: { email: emailJog, name: 'Nova Mestre', password: 'senha-transf-e2e-123' },
    })
    expect(acc.status(), await acc.text()).toBe(201)
    await gmPage.reload()
    await dismissSplash(gmPage)
    await gmPage.getByRole('button', { name: 'Transferir mestre para Nova Mestre' }).click()
    const conf = gmPage.getByRole('group', { name: /Transferir mestre para Nova Mestre/ })
    await expect(conf.getByRole('button', { name: 'Cancelar' })).toBeFocused()
    await conf.getByRole('button', { name: 'Transferir mestre' }).click()
    await expect(gmPage.getByText(/Agora Nova Mestre é o mestre desta mesa/)).toBeVisible({ timeout: 15_000 })
    await expect(gmPage.getByRole('button', { name: 'Sair da campanha' })).toBeVisible({ timeout: 15_000 })
  })

  test('sessão expirada no boot: sessão revogada no servidor → guard leva motivo=sessao e avisa', async ({ browser, request, state }, testInfo) => {
    /* SA-01/SA3-01: conta criada por aceite de convite fica PENDENTE (login por
       senha dá 403 email_not_verified), então este fluxo de login usa uma sessão
       nova do GM (conta verificada no setup) — revogar não afeta state.gm.cookie. */
    const conta = await (async () => {
      const r = await request.post(`${state.baseURL}/api/auth/login`, {
        headers: { 'content-type': 'application/json', origin: state.baseURL },
        data: { email: state.gm.email, password: state.gm.password },
      })
      expect(r.status(), await r.text()).toBe(200)
      return { email: state.gm.email, password: state.gm.password, cookie: (r.headers()['set-cookie'] || '').split(';')[0] }
    })()
    const email = conta.email
    const ctx = await browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block', viewport: testInfo.project.use.viewport })
    await ctx.addCookies([{ name: 'mestral_sid', value: conta.cookie.split('=')[1], url: state.baseURL }])
    const page = await ctx.newPage()
    await gotoRetry(page, '/campanhas', {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'Minhas campanhas' })).toBeVisible({ timeout: 15_000 })
    // outra sessão encerra a sua no servidor
    const out = await request.post(`${state.baseURL}/api/auth/logout`, { headers: { cookie: conta.cookie, origin: state.baseURL } })
    expect(out.status()).toBe(204)
    // navegação direta (boot): /me 401 + havia sessão guardada → mesmo caminho do 401
    await gotoRetry(page, '/campanhas', {})
    await dismissSplash(page)
    await expect(page.getByText('Sua sessão expirou.')).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText('Entre de novo para continuar.')).toBeVisible()
    await expect(page).not.toHaveURL(/motivo=/)
    expect(new URL(page.url()).searchParams.get('voltar')).toBe('/campanhas')
    await page.getByLabel('E-mail').fill(email)
    await page.getByLabel('Senha', { exact: true }).fill(conta.password)
    await page.getByRole('button', { name: /^Entrar$/ }).click()
    await expect(page.getByRole('heading', { name: 'Minhas campanhas' })).toBeVisible({ timeout: 15_000 })
    await ctx.close()
  })

  test('sessão expirada: 401 → /entrar?motivo=sessao com aviso → login → volta à rota', async ({ browser, request, state }, testInfo) => {
    /* SA-01/SA3-01: login por senha só vale para conta já verificada — usa uma
       sessão nova do GM (verificada no setup) sem tocar em state.gm.cookie. */
    const login = await request.post(`${state.baseURL}/api/auth/login`, {
      headers: { 'content-type': 'application/json', origin: state.baseURL },
      data: { email: state.gm.email, password: state.gm.password },
    })
    expect(login.status(), await login.text()).toBe(200)
    const email = state.gm.email
    const conta = { password: state.gm.password, cookie: (login.headers()['set-cookie'] || '').split(';')[0] }
    const ctx = await browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block', viewport: testInfo.project.use.viewport })
    await ctx.addCookies([{ name: 'mestral_sid', value: conta.cookie.split('=')[1], url: state.baseURL }])
    const page = await ctx.newPage()
    await gotoRetry(page, '/campanhas', {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'Minhas campanhas' })).toBeVisible({ timeout: 15_000 })
    // revoga a sessão no servidor (simula expiração)
    const out = await request.post(`${state.baseURL}/api/auth/logout`, { headers: { cookie: conta.cookie, origin: state.baseURL } })
    expect(out.status()).toBe(204)
    // recarrega: boot vê 401 no /api/auth/me → campanhas não exige motivo; força um 401 de sessão numa rota autenticada
    await page.getByRole('button', { name: /Criar minha primeira campanha|Criar campanha/ }).first().click()
    await page.getByLabel('Nome da campanha').fill('Vai falhar')
    await page.getByRole('button', { name: /^Criar campanha$/ }).last().click()
    await expect(page).toHaveURL(/\/entrar\?/, { timeout: 15_000 })
    await dismissSplash(page)
    await expect(page.getByText('Sua sessão expirou.')).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText('Entre de novo para continuar.')).toBeVisible()
    // REV11-05: motivo/perdidos saem da URL após o anúncio (replaceState); voltar fica
    await expect(page).not.toHaveURL(/motivo=/)
    await expect(page).not.toHaveURL(/perdidos=/)
    expect(new URL(page.url()).searchParams.get('voltar')).toBe('/campanhas')
    // F5 não repete o aviso
    await page.reload({ waitUntil: 'domcontentloaded' })
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'Entrar na mesa' })).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText('Sua sessão expirou.')).toHaveCount(0)
    await page.getByLabel('E-mail').fill(email)
    await page.getByLabel('Senha', { exact: true }).fill(conta.password)
    await page.getByRole('button', { name: /^Entrar$/ }).click()
    await expect(page).toHaveURL(/\/campanhas/, { timeout: 15_000 })
    await ctx.close()
  })
})
