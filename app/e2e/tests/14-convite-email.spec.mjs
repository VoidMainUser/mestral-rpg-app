// Convite por e-mail (G1/G2): lista com status, duplicado uniforme, cooldown de
// reenvio, revogação inline, «Convidar de novo», e aceite com conta existente
// (prévia com sessão → Entrar nesta mesa).
import { test, expect, dismissSplash, gotoRetry, convidarPorEmail, esperarMail } from '../helpers/fixtures.mjs'

async function novaCampanha(request, state, nome) {
  const r = await request.post(`${state.baseURL}/api/campaigns`, {
    headers: { cookie: state.gm.cookie, 'content-type': 'application/json', origin: state.baseURL },
    data: { name: nome, requestId: 'c-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6) },
  })
  expect(r.status(), await r.text()).toBe(201)
  return (await r.json()).campaign.id
}

test.describe('convite por e-mail — UI do mestre', () => {
  test('convidar, duplicado pendente, cooldown de reenvio, revogar inline e convidar de novo', async ({ gmPage, request, state }) => {
    const cid = await novaCampanha(request, state, 'Mesa Convites UI ' + Date.now())
    const email = `uiconv-${Date.now()}@e2e.local`
    await gotoRetry(gmPage, `/c/${cid}/campanha/convites`, {})
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('heading', { name: 'Convites', level: 1 })).toBeVisible({ timeout: 20_000 })
    await expect(gmPage.getByText('Nenhum convite ainda')).toBeVisible()
    // campo vazio → erro inline
    await gmPage.getByRole('button', { name: /Enviar convite/ }).click()
    await expect(gmPage.getByText('Digite o e-mail do jogador.')).toBeVisible()
    await gmPage.getByLabel('E-mail do jogador').fill(email)
    await gmPage.getByLabel('Nome ou apelido (opcional)').fill('Carla')
    await gmPage.getByRole('button', { name: /Enviar convite/ }).click()
    await expect(gmPage.getByText('Convite enviado para ' + email)).toBeVisible({ timeout: 15_000 })
    await expect(gmPage.getByText(email).first()).toBeVisible()
    await expect(gmPage.getByText('«Carla»')).toBeVisible()
    await expect(gmPage.getByText('Pendente').first()).toBeVisible()
    // cooldown de 60 s: Reenviar desabilitado mostrando «Reenviar em m:ss»
    const reenviar = gmPage.getByRole('button', { name: 'Reenviar convite para ' + email })
    await expect(reenviar).toBeDisabled()
    await expect(reenviar).toContainText(/Reenviar em \d:\d\d/)
    // duplicado pendente: mesmo e-mail → aviso uniforme e foco no Reenviar da linha
    await gmPage.getByLabel('E-mail do jogador').fill(email)
    await gmPage.getByRole('button', { name: /Enviar convite/ }).click()
    await expect(gmPage.getByText('Este e-mail já tem um convite pendente — ele está na lista abaixo.')).toBeVisible({ timeout: 15_000 })
    // revogar inline (Cancelar com foco; Esc cancela e devolve o foco; depois confirma)
    await gmPage.getByRole('button', { name: 'Revogar convite para ' + email }).click()
    const conf = gmPage.getByRole('group', { name: 'Revogar convite' })
    await expect(conf).toContainText('Revogar este convite? O link enviado por e-mail deixa de funcionar.')
    await expect(conf.getByRole('button', { name: 'Cancelar' })).toBeFocused()
    // REV11-04: Esc fecha a confirmação inline de revogar e devolve o foco ao botão Revogar
    await gmPage.keyboard.press('Escape')
    await expect(gmPage.getByRole('group', { name: 'Revogar convite' })).toHaveCount(0)
    await expect(gmPage.getByRole('button', { name: 'Revogar convite para ' + email })).toBeFocused()
    await gmPage.getByRole('button', { name: 'Revogar convite para ' + email }).click()
    const confRev = gmPage.getByRole('group', { name: 'Revogar convite' })
    await expect(confRev).toContainText('Revogar este convite? O link enviado por e-mail deixa de funcionar.')
    await expect(confRev.getByRole('button', { name: 'Cancelar' })).toBeFocused()
    await confRev.getByRole('button', { name: 'Revogar convite' }).click()
    await expect(gmPage.getByText('Convite revogado.')).toBeVisible({ timeout: 15_000 })
    await expect(gmPage.getByText('Revogado').first()).toBeVisible()
    // «Convidar de novo» preenche o e-mail
    await gmPage.getByRole('button', { name: 'Convidar de novo ' + email }).click()
    await expect(gmPage.getByLabel('E-mail do jogador')).toHaveValue(email)
  })

  test('aceite com conta existente: prévia reconhece a sessão → Entrar nesta mesa → membro', async ({ browser, request, state }, testInfo) => {
    const cid = await novaCampanha(request, state, 'Mesa Join E2E ' + Date.now())
    const { path } = await convidarPorEmail(request, state, cid, state.player.email)
    const ctx = await browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block', viewport: testInfo.project.use.viewport })
    await ctx.addCookies([{ name: 'mestral_sid', value: state.player.cookie.split('=')[1], url: state.baseURL }])
    const page = await ctx.newPage()
    await gotoRetry(page, path, {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: new RegExp('Você foi convidado para') })).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText('Você está conectado como Jogadora E2E')).toBeVisible()
    await page.getByRole('button', { name: 'Entrar nesta mesa' }).click()
    await expect(page).toHaveURL(new RegExp(`/c/${cid}/mesa`), { timeout: 20_000 })
    // o /join consome o convite (used_at): abrir o link de novo cai em «não vale mais»;
    // a pessoa continua membro da mesa (o estado «já membro» do GET só existe com convite ainda válido)
    await gotoRetry(page, path, {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'Este convite não vale mais' })).toBeVisible({ timeout: 15_000 })
    await gotoRetry(page, `/c/${cid}/campanha`, {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'Membros', level: 1 })).toBeVisible({ timeout: 15_000 })
    await ctx.close()
  })

  test('aceite com outro e-mail logado: aviso de destinatário diferente + Sair e usar outra conta', async ({ browser, request, state }, testInfo) => {
    const cid = await novaCampanha(request, state, 'Mesa Outro Email ' + Date.now())
    const email = `outro-${Date.now()}@e2e.local`
    const { path } = await convidarPorEmail(request, state, cid, email)
    const { criarContaVerificada } = await import('../helpers/fixtures.mjs')
    const conta = await criarContaVerificada(request, state, { email: `logada-${Date.now()}@e2e.local`, name: 'Outra Conta Logada' })
    const ctx = await browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block', viewport: testInfo.project.use.viewport })
    await ctx.addCookies([{ name: 'mestral_sid', value: conta.cookie.split('=')[1], url: state.baseURL }])
    const page = await ctx.newPage()
    await gotoRetry(page, path, {})
    await dismissSplash(page)
    await expect(page.getByText(/Este convite foi enviado para/)).toBeVisible({ timeout: 15_000 })
    await expect(page.getByRole('button', { name: 'Sair e usar outra conta' })).toBeVisible()
    await page.getByRole('button', { name: 'Sair e usar outra conta' }).click()
    await expect(page.getByRole('link', { name: 'Aceitar convite' })).toBeVisible({ timeout: 15_000 })
    await ctx.close()
    void esperarMail
  })

  test('convite enviado é uniforme para e-mail com e sem conta (mesmo assunto/corpo no stub)', async ({ request, state }) => {
    const cid = await novaCampanha(request, state, 'Mesa Uniforme ' + Date.now())
    const semConta = `semconta-${Date.now()}@e2e.local`
    const a = await convidarPorEmail(request, state, cid, semConta)
    const b = await convidarPorEmail(request, state, cid, state.player.email)
    const norm = (s) => String(s).replace(/https?:\/\/\S+\/convite\/[A-Za-z0-9_-]+/g, '/convite/<link>')
    expect(norm(a.mail.text)).toBe(norm(b.mail.text))
    expect(a.mail.subject).toContain('convidou você para a mesa')
    // o texto não muda conforme o endereço tenha ou não conta (uniformidade G1)
    expect(a.mail.text).toContain('como Jogador')
    expect(a.mail.text).toContain('/convite/')
  })
})
