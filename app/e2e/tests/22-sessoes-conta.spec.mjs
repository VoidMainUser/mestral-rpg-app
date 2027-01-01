// SES5 · Sessões ativas em Sua conta (/conta) — bloco «Onde você está conectado».
// Fluxo REAL (servidor + banco): 2 sessões do MESMO usuário (2 cookies/aparelhos,
// user agents distintos) → lista com «Este aparelho» marcado → [Sair deste aparelho]
// (não derruba o atual) → [Sair dos outros aparelhos] (SS-02 inline) → a outra sessão
// cai (401 no próximo pedido) → 401 nas sessões leva a /entrar?motivo=sessao.
// Estados A/D/F e SS-02 com 2 outros ficam com stub de rede (page.route) — o número
// de sessões reais por usuário é 2 (o mínimo do card).
// REV36-05/07/08 (FIX-SES5): renumerado 21- → 22- (não colide com 21-push), SES-29 via
// visibilitychange real no Chromium, overflow/7 linhas/layout e salto A→B ≤ 8 px.
import { test, expect, dismissSplash, gotoRetry, convidarPorEmail, esperarMail, expectNoHorizontalOverflow } from '../helpers/fixtures.mjs'
import { request as pwRequest } from '@playwright/test'

const UA_ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.6336.0 Mobile Safari/537.36'
const UA_IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1'
const UA_WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'

const BLOCO = '#conta-sessoes'
const VIVA = '#conta-sessoes .ms-sr[role="status"]'

/** Cria uma conta NOVA (convite por e-mail do GM) e devolve os cookies das sessões,
 *  cada uma criada com o user agent informado (o aparelho é derivado do UA no
 *  servidor — SES4). uas[0] → aceite do convite; uas[1] → confirmação do e-mail. */
async function contaComSessoes(request, state, { uas, nome = 'Conta Sessões' }) {
  const email = `ses-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@e2e.local`
  const camp = await request.post(`${state.baseURL}/api/campaigns`, {
    headers: { cookie: state.gm.cookie, 'content-type': 'application/json', origin: state.baseURL },
    data: { name: 'Mesa Sessões ' + Date.now(), requestId: 'ses-camp-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6) },
  })
  expect(camp.status(), await camp.text()).toBe(201)
  const cid = (await camp.json()).campaign.id
  const { token } = await convidarPorEmail(request, state, cid, email)

  const req0 = await pwRequest.newContext({ baseURL: state.baseURL, userAgent: uas[0] })
  const acc = await req0.post(`/api/invites/${token}/accept`, {
    headers: { 'content-type': 'application/json', origin: state.baseURL },
    data: { email, name: nome, password: 'senha-ses-e2e-123' },
  })
  expect(acc.status(), await acc.text()).toBe(201)
  const cookies = [(acc.headers()['set-cookie'] || '').split(';')[0]]
  await req0.dispose()

  if (uas[1]) {
    const vmail = await esperarMail(request, state, { to: email, template: 'verify_email' })
    const req1 = await pwRequest.newContext({ baseURL: state.baseURL, userAgent: uas[1] })
    const ver = await req1.post('/api/auth/verify-email', {
      headers: { 'content-type': 'application/json', origin: state.baseURL },
      data: { token: vmail.token },
    })
    expect(ver.status(), await ver.text()).toBe(200)
    cookies.push((ver.headers()['set-cookie'] || '').split(';')[0])
    await req1.dispose()
  }

  // apaga a mesa temporária (o bloco só depende de sessões)
  await request.delete(`${state.baseURL}/api/campaigns/${cid}`, { headers: { cookie: state.gm.cookie, origin: state.baseURL } })
  return { email, cookies }
}

async function contextoComCookie(browser, state, cookie, testInfo) {
  const ctx = await browser.newContext({
    baseURL: state.baseURL,
    serviceWorkers: 'block',
    viewport: testInfo.project.use.viewport,
    isMobile: testInfo.project.name.startsWith('mobile'),
    hasTouch: testInfo.project.name.startsWith('mobile'),
  })
  await ctx.addCookies([{ name: 'mestral_sid', value: cookie.split('=')[1], url: state.baseURL }])
  const page = await ctx.newPage()
  return { ctx, page }
}

async function abrirConta(page) {
  await gotoRetry(page, '/conta', {})
  await dismissSplash(page)
  await expect(page.getByRole('heading', { name: 'Sua conta', level: 1 })).toBeVisible({ timeout: 15_000 })
  await expect(page.locator(BLOCO)).toBeVisible({ timeout: 15_000 })
}

test.describe('SES5 · sessões ativas em Sua conta', () => {
  test('lista real com 2 sessões: atual marcada, [Sair deste aparelho] revoga só a outra; o atual não cai e a lista recarrega', async ({ browser, request, state }, testInfo) => {
    const conta = await contaComSessoes(request, state, { uas: [UA_ANDROID, UA_IPHONE] })
    // confere no servidor que o UA de cada sessão virou o rótulo esperado
    const api1 = await pwRequest.newContext({ baseURL: state.baseURL })
    const g1 = await api1.get('/api/auth/sessions', { headers: { cookie: conta.cookies[0] } })
    expect(g1.status(), await g1.text()).toBe(200)
    const j1 = await g1.json()
    expect(j1.total).toBe(2)
    expect(j1.sessions.map((s) => s.rotulo)).toEqual(['Chrome · Android', 'Safari · iOS'])
    expect(j1.sessions.map((s) => s.atual)).toEqual([true, false])
    await api1.dispose()

    const { ctx, page } = await contextoComCookie(browser, state, conta.cookies[0], testInfo)
    const respostas = []
    page.on('response', (r) => {
      if (r.url().includes('/api/auth/sessions') && r.request().method() === 'GET') respostas.push(r.status())
    })
    await abrirConta(page)
    const bloco = page.locator(BLOCO)
    await expect(bloco.getByRole('heading', { name: 'Onde você está conectado' })).toBeVisible()
    await expect(page.getByRole('list', { name: 'Aparelhos conectados' }).locator('li.ses-linha')).toHaveCount(2)
    // aparelho atual marcado (texto + selo) e SEM botão; a outra linha tem o botão
    const atual = bloco.locator('li.ses-linha--atual')
    await expect(atual.locator('.ses-selo')).toHaveText('Este aparelho (onde você está agora)')
    await expect(atual.locator('.ses-linha__rotulo')).toHaveText('Chrome · Android')
    await expect(atual.locator('button')).toHaveCount(0)
    await expect(atual).toContainText('Para sair aqui, use Sair logo abaixo.')
    await expect(page.getByRole('button', { name: 'Sair deste aparelho — Safari · iOS' })).toBeVisible()
    // 1 outro → botão em massa sem contagem
    await expect(page.getByRole('button', { name: 'Sair dos outros aparelhos', exact: true })).toBeVisible()
    // notas TX-03 e TX-03c sempre visíveis (SES-46)
    await expect(bloco).toContainText('O aparelho onde você está agora só sai pelo botão Sair, logo abaixo.')
    await expect(bloco).toContainText('O último uso é atualizado a cada 5 minutos.')
    // sem `disabled` nativo no bloco (REV26-02) e sem destrutivo
    await expect(bloco.locator('button[disabled]')).toHaveCount(0)
    await expect(bloco.locator('[class*="destrutivo"]')).toHaveCount(0)
    // o bloco fica entre «Senha» e «Sair» (ordem do critério SES-01)
    const ordem = await page.evaluate(() => Array.from(document.querySelectorAll('.ms-auth__cartao--largo h2')).map((h) => h.textContent.trim()))
    expect(ordem.indexOf('Senha')).toBeLessThan(ordem.indexOf('Onde você está conectado'))
    expect(ordem.indexOf('Onde você está conectado')).toBeLessThan(ordem.indexOf('Sair'))

    const antes = respostas.length
    await page.getByRole('button', { name: 'Sair deste aparelho — Safari · iOS' }).click()
    // a linha some, anúncio na região viva e foco vai para o h2 do bloco (última outra linha)
    await expect(page.getByRole('button', { name: 'Sair deste aparelho — Safari · iOS' })).toHaveCount(0)
    await expect(bloco.locator('li.ses-linha')).toHaveCount(1)
    await expect(page.getByText('Você só está conectado neste aparelho.')).toBeVisible()
    await expect(page.locator(VIVA)).toHaveText('Você saiu de Safari · iOS. Esse aparelho vai precisar entrar de novo.')
    await expect(page.locator('#conta-sessoes-t')).toBeFocused()
    // a lista recarregou (GET depois do DELETE)
    await expect.poll(() => respostas.length).toBeGreaterThan(antes)
    await expect(bloco).toHaveAttribute('data-variante', 'C')

    // o aparelho atual NÃO caiu: sessão, /me e a tela continuam
    const api2 = await pwRequest.newContext({ baseURL: state.baseURL })
    const me = await api2.get('/api/auth/me', { headers: { cookie: conta.cookies[0] } })
    expect(me.status()).toBe(200)
    const sessoesDepois = await (await api2.get('/api/auth/sessions', { headers: { cookie: conta.cookies[0] } })).json()
    expect(sessoesDepois.total).toBe(1)
    // a sessão revogada não autentica mais (SLA = 1 requisição)
    const outro = await api2.get('/api/auth/me', { headers: { cookie: conta.cookies[1] } })
    expect(outro.status()).toBe(401)
    await api2.dispose()

    // recarregar a página continua em /conta (não vai para /entrar) e a lista persiste
    await page.reload({ waitUntil: 'domcontentloaded' })
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'Sua conta', level: 1 })).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText('Você só está conectado neste aparelho.')).toBeVisible({ timeout: 15_000 })
    await ctx.close()
  })

  test('sair dos outros aparelhos (SS-02): [Cancelar] focado, Esc devolve o foco ao gatilho, confirmar → só este aparelho + anúncio; a outra sessão cai', async ({ browser, request, state }, testInfo) => {
    const conta = await contaComSessoes(request, state, { uas: [UA_ANDROID, UA_IPHONE] })
    const { ctx, page } = await contextoComCookie(browser, state, conta.cookies[0], testInfo)
    await abrirConta(page)
    const bloco = page.locator(BLOCO)

    const gatilho = page.getByRole('button', { name: 'Sair dos outros aparelhos', exact: true })
    await gatilho.click()
    const grupo = page.getByRole('group', { name: 'Confirmar saída dos outros aparelhos' })
    await expect(grupo).toBeVisible()
    await expect(grupo).toContainText('Sair dos outros aparelhos?')
    await expect(grupo).toContainText('Você continua conectado neste aparelho. O outro aparelho (Safari · iOS) vai precisar entrar de novo.')
    await expect(grupo).not.toContainText('Se algum deles tiver coisa ainda não enviada na mesa')
    // os dois botões são secundários de 48 (nunca destrutivo); foco inicial em [Cancelar]
    await expect(grupo.getByRole('button', { name: 'Cancelar' })).toBeFocused()
    await expect(grupo.getByRole('button', { name: 'Sair do aparelho' })).toBeVisible()
    await expect(grupo.locator('[class*="destrutivo"]')).toHaveCount(0)
    for (const b of await grupo.locator('button').all()) {
      await expect(b).toHaveClass(/ms-btn--secundario/)
      await expect(b).toHaveClass(/ms-btn--48/)
      expect(boxHeight(await b.boundingBox())).toBeGreaterThanOrEqual(44)
    }
    // o gatilho sumiu enquanto o grupo está aberto
    await expect(gatilho).toHaveCount(0)
    // Esc fecha e devolve o foco ao gatilho
    await page.keyboard.press('Escape')
    await expect(grupo).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Sair dos outros aparelhos', exact: true })).toBeFocused()

    // abre de novo e confirma
    await page.getByRole('button', { name: 'Sair dos outros aparelhos', exact: true }).click()
    await page.getByRole('button', { name: 'Sair do aparelho' }).click()
    await expect(page.getByText('Você só está conectado neste aparelho.')).toBeVisible()
    await expect(page.locator(VIVA)).toHaveText('Você saiu do outro aparelho. Esse aparelho vai precisar entrar de novo.')
    await expect(page.locator('#conta-sessoes-t')).toBeFocused()
    await expect(bloco).toHaveAttribute('data-variante', 'C')

    // a outra sessão caiu; a atual segue
    const api = await pwRequest.newContext({ baseURL: state.baseURL })
    expect((await api.get('/api/auth/me', { headers: { cookie: conta.cookies[1] } })).status()).toBe(401)
    expect((await api.get('/api/auth/me', { headers: { cookie: conta.cookies[0] } })).status()).toBe(200)
    const lista = await (await api.get('/api/auth/sessions', { headers: { cookie: conta.cookies[0] } })).json()
    expect(lista.total).toBe(1)
    expect(lista.sessions[0].atual).toBe(true)
    await api.dispose()
    await ctx.close()
  })

  test('401 ao revogar (sessão já morta): o clique cai em /entrar?motivo=sessao (fluxo global, sem alerta do bloco)', async ({ browser, request, state }, testInfo) => {
    const conta = await contaComSessoes(request, state, { uas: [UA_ANDROID, UA_IPHONE] })
    // nesta aba o cookie é o do iPhone (Safari · iOS) → o outro aparelho é o Android
    const { ctx, page } = await contextoComCookie(browser, state, conta.cookies[1], testInfo)
    await abrirConta(page)
    await expect(page.locator(`${BLOCO} li.ses-linha--atual .ses-linha__rotulo`)).toHaveText('Safari · iOS')
    await expect(page.getByRole('button', { name: 'Sair deste aparelho — Chrome · Android' })).toBeVisible()

    // a sessão desta aba é encerrada em outro lugar (logout revoga só a sessão do cookie)
    const api = await pwRequest.newContext({ baseURL: state.baseURL })
    const out = await api.post('/api/auth/logout', { headers: { cookie: conta.cookies[1], origin: state.baseURL } })
    expect(out.status()).toBe(204)

    // a lista já está montada: o DELETE responde 401 → fluxo global (ADR-0022 §6)
    await page.getByRole('button', { name: 'Sair deste aparelho — Chrome · Android' }).click()
    await expect(page).toHaveURL(/\/entrar\?/, { timeout: 15_000 })
    await dismissSplash(page)
    // o aviso único de sessão expirada (CM-05) só aparece com motivo=sessao; depois o motivo
    // sai da URL (replaceState) e fica só `voltar`
    await expect(page.getByText('Sua sessão expirou.')).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText('Entre de novo para continuar.')).toBeVisible()
    await expect(page).not.toHaveURL(/motivo=/)
    expect(new URL(page.url()).searchParams.get('voltar')).toBe('/conta')
    await api.dispose()
    await ctx.close()
  })

  /* FIX-R3(B): o GET do bloco de sessões NÃO dispara o logout global em 401 (só a
     sessão principal, /api/auth/me, faz isso). Usuário stubado/inválido → o bloco some
     e a página /conta continua de pé. */
  test('401 no GET das sessões (usuário stubado/inválido): o bloco some e a sessão principal NÃO cai', async ({ browser, request, state }, testInfo) => {
    const conta = await contaComSessoes(request, state, { uas: [UA_WINDOWS] })
    const { ctx, page } = await contextoComCookie(browser, state, conta.cookies[0], testInfo)
    await page.route('**/api/auth/sessions', (route) => {
      if (route.request().method() === 'GET') return route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'unauthorized' }) })
      return route.continue()
    })
    await gotoRetry(page, '/conta', {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'Sua conta', level: 1 })).toBeVisible({ timeout: 15_000 })
    await expect(page.locator(BLOCO)).toHaveCount(0)
    await expect(page.locator(`${BLOCO} .ms-alerta`)).toHaveCount(0)
    await expect(page.locator(`${BLOCO} .ses-erro`)).toHaveCount(0)
    // não caiu para /entrar nem mostrou aviso de sessão expirada
    await page.waitForTimeout(600)
    await expect(page).toHaveURL(/\/conta$/)
    await expect(page.getByText('Sua sessão expirou.')).toHaveCount(0)
    await ctx.close()
  })

  test('estados A (carregando) e D (offline/5xx) com retry — a lista aparece ao refazer o GET', async ({ browser, request, state }, testInfo) => {
    const conta = await contaComSessoes(request, state, { uas: [UA_WINDOWS] })
    const { ctx, page } = await contextoComCookie(browser, state, conta.cookies[0], testInfo)
    let modo = 'pendente'
    let liberar = null
    const sessoesReais = []
    await page.route('**/api/auth/sessions', async (route) => {
      if (route.request().method() !== 'GET') return route.continue()
      if (modo === 'pendente') { liberar = route; return }
      if (modo === '500') return route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: 'internal_error' }) })
      if (modo === 'offline') return route.abort('internetdisconnected')
      if (modo === 'real') {
        const r = await route.fetch()
        sessoesReais.push(...((await r.json()).sessions || []))
        return route.fulfill({ response: r })
      }
      return route.continue()
    })

    await gotoRetry(page, '/conta', {})
    await dismissSplash(page)
    const bloco = page.locator(BLOCO)
    await expect(bloco).toBeVisible({ timeout: 15_000 })
    // A · carregando
    const esq = bloco.getByRole('status', { name: 'Carregando onde você está conectado' })
    await expect(esq).toBeVisible({ timeout: 15_000 })
    await expect(esq).toHaveAttribute('aria-busy', 'true')
    await expect(esq).toContainText('Carregando onde você está conectado…')
    await expect(bloco.locator('button')).toHaveCount(0)
    await expect(bloco).toContainText('O último uso é atualizado a cada 5 minutos.')
    await expect(page.locator(VIVA)).toHaveText('')
    await expect(bloco).toHaveAttribute('data-variante', 'A')

    // D · 500
    modo = '500'
    await liberar.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: 'internal_error' }) })
    const alerta = bloco.getByRole('alert')
    await expect(alerta).toContainText('Não consegui ver seus aparelhos')
    await expect(alerta).toContainText('Nada mudou. Tente de novo em instantes.')
    await expect(bloco).toHaveAttribute('data-variante', 'D')
    await expect(bloco).toContainText('O último uso é atualizado a cada 5 minutos.')
    // REV36-02: o foco vai para [Tentar de novo] do alerta (ux\28\04 §4)
    await expect(bloco.getByRole('button', { name: 'Tentar de novo' })).toBeFocused()

    // D · offline
    modo = 'offline'
    await bloco.getByRole('button', { name: 'Tentar de novo' }).click()
    await expect(alerta).toContainText('Sem conexão')
    await expect(alerta).toContainText('Ver os aparelhos conectados precisa de conexão. Nada mudou.')
    await expect(bloco).toHaveAttribute('data-variante', 'D')

    // retry com o servidor de verdade → B (1 sessão: só este aparelho → C)
    modo = 'real'
    await bloco.getByRole('button', { name: 'Tentar de novo' }).click()
    await expect(bloco.locator('li.ses-linha--atual')).toHaveCount(1)
    await expect(bloco.locator('.ses-selo')).toHaveText('Este aparelho (onde você está agora)')
    await expect(bloco).toContainText('Você só está conectado neste aparelho.')
    expect(sessoesReais.length).toBeGreaterThanOrEqual(1)
    await expect(bloco.locator('button[disabled]')).toHaveCount(0)
    await ctx.close()
  })

  test('429 com Retry-After: contagem visível NÃO-live desce 1×/s, anúncio sai UMA vez, botão aria-disabled (sem disabled) e reabilita ao zerar', async ({ browser, request, state }, testInfo) => {
    const conta = await contaComSessoes(request, state, { uas: [UA_WINDOWS] })
    const { ctx, page } = await contextoComCookie(browser, state, conta.cookies[0], testInfo)
    // 2 sessões enxertadas na lista (a atual + 1 outra) para habilitar a revogação
    const agora = new Date().toISOString()
    const idOutro = '22222222-2222-4222-8222-222222222222'
    const stub = {
      sessions: [
        { id: '11111111-1111-4111-8111-111111111111', atual: true, aparelho: 'computador', navegador: 'Chrome', sistema: 'Windows', rotulo: 'Chrome · Windows', criadaEm: agora, ultimoUsoEm: agora },
        { id: idOutro, atual: false, aparelho: 'celular', navegador: 'Safari', sistema: 'iOS', rotulo: 'Safari · iOS', criadaEm: agora, ultimoUsoEm: agora },
      ],
      total: 2,
    }
    let deletes = 0
    await page.route('**/api/auth/sessions', (route) => {
      if (route.request().method() === 'GET') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(stub) })
      return route.continue()
    })
    await page.route('**/api/auth/sessions/*', (route) => {
      if (route.request().method() === 'DELETE') {
        deletes += 1
        return route.fulfill({ status: 429, contentType: 'application/json', headers: { 'retry-after': '5' }, body: JSON.stringify({ error: 'too_many_requests' }) })
      }
      return route.continue()
    })
    await abrirConta(page)
    const bloco = page.locator(BLOCO)
    const btn = page.getByRole('button', { name: 'Sair deste aparelho — Safari · iOS' })
    await expect(btn).toBeVisible()
    await btn.click()
    await expect.poll(() => deletes).toBe(1)
    const espera = bloco.locator('.ses-espera')
    await expect(espera).toBeVisible()
    // a contagem visível NÃO tem role/aria-live; o número que muda está aria-hidden
    expect(await espera.getAttribute('role')).toBeNull()
    expect(await espera.getAttribute('aria-live')).toBeNull()
    expect(await espera.getAttribute('aria-hidden')).toBeNull()
    const n1 = Number((await espera.locator('.ms-alerta__texto span[aria-hidden="true"]').textContent()) || 0)
    expect(n1).toBeGreaterThanOrEqual(1)
    expect(n1).toBeLessThanOrEqual(5)
    await expect(espera).toContainText('Muitas tentativas. Aguarde ' + n1 + ' s e tente de novo.')
    // o anúncio único na região viva do bloco usa o N INICIAL (Retry-After: 5)
    await expect(page.locator(VIVA)).toHaveText('Muitas tentativas. Aguarde 5 s e tente de novo.')
    await expect(btn).toHaveAttribute('aria-disabled', 'true')
    await expect(btn).not.toHaveAttribute('disabled')
    await expect(btn).toBeFocused()
    await expect(bloco.locator('button[disabled]')).toHaveCount(0)
    // observa a região viva: a contagem (1×/s) não pode reanunciar
    await page.evaluate(() => {
      window.__mutViva = 0
      const el = document.querySelector('#conta-sessoes .ms-sr[role="status"]')
      new MutationObserver((ms) => { window.__mutViva += ms.length }).observe(el, { childList: true, characterData: true, subtree: true })
    })
    // durante a espera o clique no botão aria-disabled NÃO dispara requisição (guarda no onClick).
    // (clique por `el.click()`: o `click()` do Playwright espera o aria-disabled sumir — ele é
    //  tratado como desabilitado; aqui queremos o clique enquanto ainda está desabilitado.)
    const disNoClique = await page.evaluate(() => {
      const b = document.querySelector('#conta-sessoes .ses-acao')
      const antes = b.getAttribute('aria-disabled')
      b.click()
      return antes
    })
    expect(disNoClique).toBe('true')
    await page.waitForTimeout(250)
    expect(deletes).toBe(1)
    // a contagem visível desce 1×/s (não-live) até zerar e o botão reabilita sem recarregar
    await expect(espera).toContainText('Aguarde 1 s', { timeout: 10_000 })
    await expect(espera).toHaveCount(0, { timeout: 10_000 })
    await expect(btn).not.toHaveAttribute('aria-disabled')
    await expect(btn).toBeEnabled()
    expect(deletes).toBe(1)
    expect(await page.evaluate(() => window.__mutViva)).toBe(0)
    await expect(page.locator(VIVA)).toHaveText('Muitas tentativas. Aguarde 5 s e tente de novo.')
    await ctx.close()
  })

  test('SS-02 com 2 outros (stub): contagem no botão, TX-12b + TX-13; revogar a linha do meio devolve o foco ao próximo botão', async ({ browser, request, state }, testInfo) => {
    const conta = await contaComSessoes(request, state, { uas: [UA_WINDOWS] })
    const { ctx, page } = await contextoComCookie(browser, state, conta.cookies[0], testInfo)
    const agora = new Date().toISOString()
    const mk = (id, rotulo, atual) => ({ id, atual, aparelho: 'computador', navegador: 'Chrome', sistema: 'Windows', rotulo, criadaEm: agora, ultimoUsoEm: agora })
    let linhaStub = [
      mk('11111111-1111-4111-8111-111111111111', 'Chrome · Windows', true),
      mk('22222222-2222-4222-8222-222222222222', 'Chrome · Android', false),
      mk('33333333-3333-4333-8333-333333333333', 'Safari · iOS', false),
    ]
    await page.route('**/api/auth/sessions', (route) => {
      if (route.request().method() !== 'GET') return route.continue()
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ sessions: linhaStub, total: linhaStub.length }) })
    })
    await page.route('**/api/auth/sessions/*', (route) => {
      const m = route.request().method()
      const url = route.request().url()
      if (m === 'DELETE') {
        const id = url.split('/').pop()
        linhaStub = linhaStub.filter((s) => s.id !== id)
        return route.fulfill({ status: 204, body: '' })
      }
      if (m === 'POST' && url.endsWith('/revoke-others')) {
        linhaStub = linhaStub.filter((s) => s.atual)
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ revogadas: 1 }) })
      }
      return route.continue()
    })
    await abrirConta(page)
    const bloco = page.locator(BLOCO)
    // 3 linhas (atual + 2) → botão com contagem
    await expect(bloco.locator('li.ses-linha')).toHaveCount(3)
    await expect(page.getByRole('button', { name: 'Sair dos outros aparelhos (2)', exact: true })).toBeVisible()
    // ordem de Tab = ordem do DOM: linhas → ação em massa; alvos ≥ 44 px
    const ordem = await page.evaluate(() => Array.from(document.querySelectorAll('#conta-sessoes button')).map((b) => b.getAttribute('aria-label') || b.textContent))
    expect(ordem).toEqual(['Sair deste aparelho — Chrome · Android', 'Sair deste aparelho — Safari · iOS', 'Sair dos outros aparelhos (2)'])
    for (const b of await bloco.locator('button').all()) {
      expect(boxHeight(await b.boundingBox())).toBeGreaterThanOrEqual(44)
    }

    // SS-02 com 2 outros: TX-12b + TX-13 + botão «Sair dos outros aparelhos (2)»
    await page.getByRole('button', { name: 'Sair dos outros aparelhos (2)', exact: true }).click()
    const grupo = page.getByRole('group', { name: 'Confirmar saída dos outros aparelhos' })
    await expect(grupo).toBeVisible()
    await expect(grupo).toContainText('Você continua conectado neste aparelho. Os 2 outros aparelhos vão precisar entrar de novo.')
    await expect(grupo).toContainText('Se algum deles tiver coisa ainda não enviada na mesa, isso se perde.')
    await expect(grupo.getByRole('button', { name: 'Sair dos outros aparelhos (2)' })).toBeVisible()
    await expect(grupo.getByRole('button', { name: 'Cancelar' })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(grupo).toHaveCount(0)

    // revogar a linha do MEIO → foco no botão da PRÓXIMA linha de outro aparelho
    await page.getByRole('button', { name: 'Sair deste aparelho — Chrome · Android' }).click()
    await expect(page.getByRole('button', { name: 'Sair deste aparelho — Chrome · Android' })).toHaveCount(0)
    await expect(page.locator(VIVA)).toHaveText('Você saiu de Chrome · Android. Esse aparelho vai precisar entrar de novo.')
    await expect(page.getByRole('button', { name: 'Sair deste aparelho — Safari · iOS' })).toBeFocused()
    await expect(bloco.locator('li.ses-linha')).toHaveCount(2)

    // agora 1 outro: TX-12a (sem TX-13) e «Sair do aparelho»; confirmar → C + anúncio + foco no h2
    await page.getByRole('button', { name: 'Sair dos outros aparelhos', exact: true }).click()
    const grupo2 = page.getByRole('group', { name: 'Confirmar saída dos outros aparelhos' })
    await expect(grupo2).toContainText('Você continua conectado neste aparelho. O outro aparelho (Safari · iOS) vai precisar entrar de novo.')
    await expect(grupo2).not.toContainText('Se algum deles tiver coisa ainda não enviada na mesa')
    await grupo2.getByRole('button', { name: 'Sair do aparelho' }).click()
    await expect(page.getByText('Você só está conectado neste aparelho.')).toBeVisible()
    await expect(page.locator(VIVA)).toHaveText('Você saiu do outro aparelho. Esse aparelho vai precisar entrar de novo.')
    await expect(page.locator('#conta-sessoes-t')).toBeFocused()
    await expect(bloco.locator('li.ses-linha')).toHaveCount(1)
    await ctx.close()
  })

  /* REV36-05 · SES-29 (P0) — e2e real de `visibilitychange` no Chromium (antes só jsdom) */
  test('SES-29/REV36-05 · voltar o foco (visibilitychange) revalida GET /api/auth/me e refaz GET /api/auth/sessions; 1× em 30 s', async ({ browser, request, state }, testInfo) => {
    const conta = await contaComSessoes(request, state, { uas: [UA_ANDROID, UA_IPHONE] })
    const { ctx, page } = await contextoComCookie(browser, state, conta.cookies[0], testInfo)
    let me = 0
    let ses = 0
    page.on('response', (r) => {
      const u = new URL(r.url()).pathname
      if (r.request().method() !== 'GET') return
      if (u === '/api/auth/me') me += 1
      if (u === '/api/auth/sessions') ses += 1
    })
    await abrirConta(page)
    await expect(page.getByRole('list', { name: 'Aparelhos conectados' }).locator('li.ses-linha')).toHaveCount(2)
    await expect.poll(() => ses).toBe(1)
    const me0 = me
    const ses0 = ses
    expect(me0).toBeGreaterThanOrEqual(1) // o boot já chamou /me

    // voltar a aba (visible no Chromium): revalida a sessão e refaz a lista
    await page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')) })
    await expect.poll(() => me, { timeout: 10_000 }).toBe(me0 + 1)
    await expect.poll(() => ses, { timeout: 10_000 }).toBe(ses0 + 1)

    // dentro dos 30 s não repete (nem por visibilitychange, nem por focus)
    await page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')) })
    await page.evaluate(() => { window.dispatchEvent(new Event('focus')) })
    await page.waitForTimeout(500)
    expect(me, '/api/auth/me repetiu dentro do throttle de 30 s').toBe(me0 + 1)
    expect(ses, 'GET /api/auth/sessions repetiu dentro do throttle de 30 s').toBe(ses0 + 1)
    await ctx.close()
  })

  /* REV36-05 · SES-29 — 401 a partir do foco: sessão revogada em outro lugar → fluxo global */
  test('SES-29/REV36-05 · sessão revogada + visibilitychange (aba velha): /api/auth/me 401 → /entrar?motivo=sessao&voltar=%2Fconta', async ({ browser, request, state }, testInfo) => {
    const conta = await contaComSessoes(request, state, { uas: [UA_ANDROID, UA_IPHONE] })
    const { ctx, page } = await contextoComCookie(browser, state, conta.cookies[0], testInfo)
    await abrirConta(page)
    await expect(page.getByRole('list', { name: 'Aparelhos conectados' }).locator('li.ses-linha')).toHaveCount(2)

    // a sessão desta aba é encerrada em outro lugar (logout revoga só a sessão do cookie)
    const api = await pwRequest.newContext({ baseURL: state.baseURL })
    const out = await api.post('/api/auth/logout', { headers: { cookie: conta.cookies[0], origin: state.baseURL } })
    expect(out.status(), await out.text()).toBe(204)

    const pedidos = []
    page.on('request', (r) => {
      const u = new URL(r.url()).pathname
      if (r.method() === 'GET' && (u === '/api/auth/me' || u === '/api/auth/sessions')) pedidos.push(u)
    })
    // voltar a aba → /me e /sessions respondem 401 → fluxo global (sem alerta do bloco)
    await page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')) })
    await expect(page).toHaveURL(/\/entrar\?/, { timeout: 15_000 })
    await dismissSplash(page)
    await expect(page.getByText('Sua sessão expirou.')).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText('Entre de novo para continuar.')).toBeVisible()
    await expect(page).not.toHaveURL(/motivo=/)
    expect(new URL(page.url()).searchParams.get('voltar')).toBe('/conta')
    expect(pedidos).toContain('/api/auth/me')
    await api.dispose()
    await ctx.close()
  })

  /* REV36-08 · SES-04/SES-09 — 7 linhas com rótulo longo: overflow 0, coluna/2 colunas, alvos ≥ 44 */
  test('REV36-08 · 7 sessões com rótulo longo (stub): sem overflow horizontal, coluna a 360 / 2 colunas a 1280, botões ≥ 44 px, rótulo sem corte', async ({ browser, request, state }, testInfo) => {
    const conta = await contaComSessoes(request, state, { uas: [UA_WINDOWS] })
    const { ctx, page } = await contextoComCookie(browser, state, conta.cookies[0], testInfo)
    const agora = new Date().toISOString()
    const mk = (id, rotulo, atual = false) => ({ id, atual, aparelho: atual ? 'celular' : 'computador', navegador: 'Chrome', sistema: 'Windows', rotulo, criadaEm: agora, ultimoUsoEm: agora })
    const stub = [
      mk('10000000-0000-4000-8000-000000000001', 'Samsung Internet · Android', true),
      mk('10000000-0000-4000-8000-000000000002', 'Samsung Internet · Android'),
      mk('10000000-0000-4000-8000-000000000003', 'Aparelho desconhecido'),
      mk('10000000-0000-4000-8000-000000000004', 'Chrome · Windows'),
      mk('10000000-0000-4000-8000-000000000005', 'Firefox · Linux'),
      mk('10000000-0000-4000-8000-000000000006', 'Safari · iOS'),
      mk('10000000-0000-4000-8000-000000000007', 'Navegador de nome comprido · Sistema operacional de nome ainda mais comprido'),
    ]
    await page.route('**/api/auth/sessions', (route) => {
      if (route.request().method() !== 'GET') return route.continue()
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ sessions: stub, total: stub.length }) })
    })
    await abrirConta(page)
    const bloco = page.locator(BLOCO)
    await expect(bloco.locator('li.ses-linha')).toHaveCount(7)
    await expectNoHorizontalOverflow(page)
    await expect(page.getByRole('button', { name: 'Sair dos outros aparelhos (6)', exact: true })).toBeVisible()
    // rótulos quebram em vez de cortar/estourar
    const cortados = await page.evaluate(() => Array.from(document.querySelectorAll('#conta-sessoes .ses-linha__rotulo')).filter((e) => e.scrollWidth > e.clientWidth).length)
    expect(cortados).toBe(0)
    // linha em coluna a 360 e 2 colunas a 1280 (mesma media query do CSS)
    const vp = page.viewportSize().width
    const direcao = await bloco.locator('li.ses-linha').nth(1).evaluate((el) => getComputedStyle(el).flexDirection)
    expect(direcao).toBe(vp >= 768 ? 'row' : 'column')
    for (const b of await bloco.locator('button').all()) {
      expect(boxHeight(await b.boundingBox())).toBeGreaterThanOrEqual(44)
    }
    await ctx.close()
  })

  /* REV36-08 · SES-09 — a altura do bloco muda < 8 px de A (esqueleto) para B (lista com 1 outro) */
  test('REV36-08 · SES-09 · altura do bloco A → B muda < 8 px', async ({ browser, request, state }, testInfo) => {
    const conta = await contaComSessoes(request, state, { uas: [UA_WINDOWS] })
    const { ctx, page } = await contextoComCookie(browser, state, conta.cookies[0], testInfo)
    const agora = new Date().toISOString()
    const stub = {
      sessions: [
        { id: '20000000-0000-4000-8000-000000000001', atual: true, aparelho: 'computador', navegador: 'Chrome', sistema: 'Windows', rotulo: 'Chrome · Windows', criadaEm: agora, ultimoUsoEm: agora },
        { id: '20000000-0000-4000-8000-000000000002', atual: false, aparelho: 'celular', navegador: 'Safari', sistema: 'iOS', rotulo: 'Safari · iOS', criadaEm: agora, ultimoUsoEm: agora },
      ],
      total: 2,
    }
    let liberar = null
    await page.route('**/api/auth/sessions', (route) => {
      if (route.request().method() !== 'GET') return route.continue()
      if (!liberar) { liberar = route; return }
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(stub) })
    })
    await gotoRetry(page, '/conta', {})
    await dismissSplash(page)
    const bloco = page.locator(BLOCO)
    await expect(bloco).toBeVisible({ timeout: 15_000 })
    await expect(bloco).toHaveAttribute('data-variante', 'A')
    const hA = (await bloco.boundingBox()).height
    await liberar.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(stub) })
    await expect(bloco).toHaveAttribute('data-variante', 'B')
    await expect(bloco.locator('li.ses-linha')).toHaveCount(2)
    const hB = (await bloco.boundingBox()).height
    expect(Math.abs(hB - hA), `altura A=${hA}px, B=${hB}px`).toBeLessThanOrEqual(8)
    await ctx.close()
  })
})

function boxHeight(box) {
  return box ? Math.round(box.height) : 0
}
