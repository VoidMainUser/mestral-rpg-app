// Convite por e-mail: GM convida pela UI (sem link na tela), lê o link do
// mailer stub, prévia pública, revogar → inválido, aceite logado (/join) e
// aceite com conta nova (/accept → Mesa).
import { test, expect, dismissSplash, gotoRetry, convidarPorEmail, esperarMail } from '../helpers/fixtures.mjs'

test.describe('convites por e-mail', () => {
  test('GM convida por e-mail e a prévia pública mostra mesa/papel — sem link na tela', async ({ gmPage, request, state }) => {
    const email = `convite-${Date.now()}@e2e.local`
    await gotoRetry(gmPage, `/c/${state.campaignId}/campanha/convites`, {})
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('heading', { name: 'Convites', level: 1 })).toBeVisible({ timeout: 15_000 })
    await gmPage.getByLabel('E-mail do jogador').fill(email)
    await gmPage.getByLabel('Nome ou apelido (opcional)').fill('Bruno')
    await gmPage.getByRole('button', { name: /Enviar convite/ }).click()
    await expect(gmPage.getByText('Convite enviado para ' + email)).toBeVisible({ timeout: 15_000 })
    await expect(gmPage.getByText(email).first()).toBeVisible({ timeout: 15_000 })
    await expect(gmPage.getByText('Pendente').first()).toBeVisible()
    await expect(gmPage.locator('#invite-link')).toHaveCount(0)
    const m = await esperarMail(request, state, { to: email, template: 'invite' })
    expect(m.mail.subject).toContain('convidou você para a mesa')
    const anon = await gmPage.context().browser().newContext({ baseURL: state.baseURL, serviceWorkers: 'block' })
    const p = await anon.newPage()
    await gotoRetry(p, m.path, {})
    await dismissSplash(p)
    await expect(p.getByRole('heading', { name: new RegExp(state.campaignName) })).toBeVisible({ timeout: 15_000 })
    await expect(p.getByText(email.replace(/^(.{1}).*@/, '$1•••@'))).toBeVisible()
    await anon.close()
  })

  test('revogar invalida o link (prévia vira “não vale mais”)', async ({ request, state, page }) => {
    const email = `rev-${Date.now()}@e2e.local`
    const { invite, path } = await convidarPorEmail(request, state, state.campaignId, email)
    const del = await request.delete(`${state.baseURL}/api/campaigns/${state.campaignId}/invites/${invite.id}`, {
      headers: { cookie: state.gm.cookie, origin: state.baseURL },
    })
    expect([200, 204]).toContain(del.status())
    await gotoRetry(page, path, {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: /não vale mais/i }).first()).toBeVisible({ timeout: 15_000 })
  })

  test('aceite logado de outra conta entra na mesa (/join)', async ({ visitorPage, request, state }) => {
    test.skip(!state.visitor?.cookie, 'visitante não semeado — ver global-setup')
    const email = `join-${Date.now()}@e2e.local`
    const { path } = await convidarPorEmail(request, state, state.campaignId, email)
    await gotoRetry(visitorPage, path, {})
    await dismissSplash(visitorPage)
    // No 2º projeto (mobile) o visitante já entrou na Mesa E2E no projeto desktop:
    // nesse caso a prévia mostra «Você já está nesta mesa» (já membro) — os dois caminhos valem.
    const jaMembro = visitorPage.getByRole('heading', { name: 'Você já está nesta mesa' })
    const entrar = visitorPage.getByRole('button', { name: /Entrar nesta mesa/ })
    await expect(jaMembro.or(entrar)).toBeVisible({ timeout: 15_000 })
    if (await entrar.isVisible().catch(() => false)) await entrar.click()
    else await visitorPage.getByRole('link', { name: 'Ir para a mesa' }).click()
    await expect(visitorPage.getByRole('log', { name: /Feed da mesa/ })).toBeVisible({ timeout: 20_000 })
    await expect(visitorPage).toHaveURL(new RegExp(`/c/${state.campaignId}/mesa`))
  })

  test('aceite com conta nova a partir do link cai direto na Mesa', async ({ request, state, browser }) => {
    const email = `novo-${Date.now()}@e2e.local`
    const { path } = await convidarPorEmail(request, state, state.campaignId, email)
    const ctx = await browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block' })
    const p = await ctx.newPage()
    await gotoRetry(p, path, {})
    await dismissSplash(p)
    await p.getByRole('link', { name: /Aceitar convite/ }).click()
    await expect(p.getByRole('heading', { name: /Entrar em/ })).toBeVisible({ timeout: 15_000 })
    await p.getByLabel(/Seu nome/).fill('Novo Jogador E2E')
    await p.getByLabel(/E-mail/).fill(email)
    await p.getByLabel(/Senha/).first().fill('senha-novo-e2e-123')
    await p.getByRole('button', { name: /Aceitar convite e entrar/ }).click()
    await expect(p.getByRole('log', { name: /Feed da mesa/ })).toBeVisible({ timeout: 20_000 })
    await expect(p).toHaveURL(new RegExp(`/c/${state.campaignId}/mesa`))
    await ctx.close()
  })
})
