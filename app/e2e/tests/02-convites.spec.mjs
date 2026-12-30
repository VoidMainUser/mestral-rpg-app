// Convites: criar (token 1×), prévia pública sem conteúdo, revogar→inválido,
// visitante não-membro, aceite logado (/join) e aceite com conta nova (/accept → Mesa).
import { test, expect, dismissSplash } from '../helpers/fixtures.mjs'

async function novoConvite(request, state) {
  const r = await request.post(`${state.baseURL}/api/campaigns/${state.campaignId}/invites`, {
    headers: { cookie: state.gm.cookie, 'content-type': 'application/json', origin: state.baseURL },
    data: { expiresInHours: 72, requestId: 'e2e-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) },
  })
  expect(r.status(), await r.text()).toBe(201)
  return (await r.json()).invite
}

test.describe('convites', () => {
  test('GM gera link (token 1×), prévia pública mostra mesa/papel sem feed', async ({ gmPage, state }) => {
    await gmPage.goto(`/c/${state.campaignId}/campanha/convites`, { waitUntil: 'domcontentloaded' })
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('heading', { name: 'Convites' })).toBeVisible({ timeout: 15_000 })
    await gmPage.getByRole('button', { name: /Gerar link de convite/ }).click()
    await expect(gmPage.locator('#invite-link')).toHaveValue(/\/convite\//, { timeout: 15_000 })
    const link = await gmPage.locator('#invite-link').inputValue()
    expect(link).toContain(state.campaignName === 'Mesa E2E' ? '/convite/' : '/convite/')
    // visitante (sem sessão) vê só a prévia
    const anon = await gmPage.context().browser().newContext({ baseURL: state.baseURL, serviceWorkers: 'block' })
    const p = await anon.newPage()
    await p.goto(link, { waitUntil: 'domcontentloaded' })
    await dismissSplash(p)
    await expect(p.getByRole('heading', { name: new RegExp(state.campaignName) })).toBeVisible({ timeout: 15_000 })
    await expect(p.getByText(/prévia|convidado/i).first()).toBeVisible()
    await expect(p.getByText(/Escreva para a mesa|Feed da mesa/)).toHaveCount(0)
    await anon.close()
  })

  test('revogar invalida o token (prévia vira “não vale mais”)', async ({ request, state, page }) => {
    const inv = await novoConvite(request, state)
    const del = await request.delete(`${state.baseURL}/api/campaigns/${state.campaignId}/invites/${inv.id}`, {
      headers: { cookie: state.gm.cookie, origin: state.baseURL },
    })
    expect([200, 204]).toContain(del.status())
    await page.goto(`/convite/${inv.token}`, { waitUntil: 'domcontentloaded' })
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: /não vale mais|inválido/i }).first()).toBeVisible({ timeout: 15_000 })
  })

  test('aceite logado de outra conta entra na mesa (/join)', async ({ visitorPage, request, state }) => {
    test.skip(!state.visitor?.cookie, 'visitante não semeado — ver global-setup')
    const inv = await novoConvite(request, state)
    await visitorPage.goto(`/convite/${inv.token}`, { waitUntil: 'domcontentloaded' })
    await dismissSplash(visitorPage)
    await expect(visitorPage.getByRole('button', { name: /Entrar nesta mesa/ })).toBeVisible({ timeout: 15_000 })
    await visitorPage.getByRole('button', { name: /Entrar nesta mesa/ }).click()
    await expect(visitorPage.getByRole('log', { name: /Feed da mesa/ })).toBeVisible({ timeout: 20_000 })
    await expect(visitorPage).toHaveURL(new RegExp(`/c/${state.campaignId}/mesa`))
  })

  test('aceite com conta nova a partir do link cai direto na Mesa', async ({ request, state, browser }) => {
    const inv = await novoConvite(request, state)
    const ctx = await browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block' })
    const p = await ctx.newPage()
    await p.goto(`/convite/${inv.token}`, { waitUntil: 'domcontentloaded' })
    await dismissSplash(p)
    await p.getByRole('link', { name: /Aceitar convite/ }).click()
    await expect(p.getByRole('heading', { name: /Entrar em/ })).toBeVisible({ timeout: 15_000 })
    const email = `novo-${Date.now()}@e2e.local`
    await p.getByLabel(/Seu nome/).fill('Novo Jogador E2E')
    await p.getByLabel(/E-mail/).fill(email)
    await p.getByLabel(/Senha/).first().fill('senha-novo-e2e-123')
    await p.getByRole('button', { name: /Aceitar convite e entrar/ }).click()
    await expect(p.getByRole('log', { name: /Feed da mesa/ })).toBeVisible({ timeout: 20_000 })
    await expect(p).toHaveURL(new RegExp(`/c/${state.campaignId}/mesa`))
    await ctx.close()
  })
})
