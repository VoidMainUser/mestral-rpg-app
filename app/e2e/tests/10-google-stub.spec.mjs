// Google (GIS) — stub de teste: intercepta o script oficial e o POST /api/auth/google
// (nunca depende de conta Google real). Verifica carregamento sob demanda, client_id
// vindo de /config.json, callback → POST, erro mapeado e sucesso com sessão.
import { test, expect, dismissSplash, gotoRetry } from '../helpers/fixtures.mjs'

const GIS_STUB = `
  window.__gis = { init: null, prompted: 0 };
  window.google = { accounts: { id: {
    initialize: function (cfg) { window.__gis.init = cfg; },
    prompt: function (cb) { window.__gis.prompted++; if (cb) cb({}); }
  } } };
`

async function stubGis(page) {
  await page.route('https://accounts.google.com/gsi/client', (route) => route.fulfill({ status: 200, contentType: 'application/javascript', body: GIS_STUB }))
  await page.route('**/config.json', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ googleClientId: 'e2e-gis-client.apps.googleusercontent.com' }) }))
}

test.describe('google (GIS stub)', () => {
  test('carrega o GIS só nas telas de entrada, usa o client_id de /config.json e mapeia 401 google_token_invalid', async ({ page }) => {
    await stubGis(page)
    await page.route('**/api/auth/google', (route) => route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'google_token_invalid' }) }))
    await gotoRetry(page, '/entrar', {})
    await dismissSplash(page)
    const botao = page.getByRole('button', { name: /Continuar com o Google/ })
    await expect(botao).toBeEnabled()
    // script oficial só é carregado ao clicar (sob demanda)
    await expect(page.locator('script[src="https://accounts.google.com/gsi/client"]')).toHaveCount(0)
    await botao.click()
    await expect.poll(async () => page.evaluate(() => window.__gis && window.__gis.init && window.__gis.init.client_id)).toBe('e2e-gis-client.apps.googleusercontent.com')
    expect(await page.evaluate(() => window.__gis.prompted)).toBeGreaterThanOrEqual(1)
    await page.evaluate(() => window.__gis.init.callback({ credential: 'x'.repeat(120) }))
    await expect(page.getByText('Não consegui concluir o acesso pelo Google. Tente de novo ou entre com e-mail e senha.')).toBeVisible({ timeout: 15_000 })
    await expect(page).toHaveURL(/\/entrar/)
  })

  test('credencial aceita cria a sessão e leva para Minhas campanhas', async ({ page }) => {
    await stubGis(page)
    await page.route('**/api/auth/google', (route) => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ user: { id: 'u-google-e2e', email: 'google@e2e.local', name: 'Google E2E', hasPassword: false, hasGoogle: true }, created: true, linked: false }),
    }))
    await page.route('**/api/campaigns', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ campaigns: [] }) }))
    await gotoRetry(page, '/entrar', {})
    await dismissSplash(page)
    await page.getByRole('button', { name: /Continuar com o Google/ }).click()
    await expect.poll(async () => page.evaluate(() => !!(window.__gis && window.__gis.init))).toBe(true)
    await page.evaluate(() => window.__gis.init.callback({ credential: 'y'.repeat(120) }))
    await expect(page.getByRole('heading', { name: 'Minhas campanhas' })).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText('Nenhuma campanha ainda')).toBeVisible()
  })
})
