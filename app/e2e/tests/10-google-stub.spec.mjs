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
  test('carrega o GIS só nas telas de entrada, usa o client_id de /config.json, manda nonce (SA-04) e mapeia 401 google_token_invalid', async ({ page }) => {
    await stubGis(page)
    let corpoGoogle = null
    await page.route('**/api/auth/google', (route) => {
      corpoGoogle = JSON.parse(route.request().postData() || 'null')
      return route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'google_token_invalid' }) })
    })
    await gotoRetry(page, '/entrar', {})
    await dismissSplash(page)
    const botao = page.getByRole('button', { name: /Continuar com o Google/ })
    await expect(botao).toBeEnabled()
    // script oficial só é carregado ao clicar (sob demanda)
    await expect(page.locator('script[src="https://accounts.google.com/gsi/client"]')).toHaveCount(0)
    await botao.click()
    await expect.poll(async () => page.evaluate(() => window.__gis && window.__gis.init && window.__gis.init.client_id)).toBe('e2e-gis-client.apps.googleusercontent.com')
    // FIX-SUI/SA-04: nonce aleatório por tentativa no initialize (16..256 chars)
    const nonce = await page.evaluate(() => window.__gis.init.nonce)
    expect(typeof nonce).toBe('string')
    expect(nonce.length).toBeGreaterThanOrEqual(16)
    expect(nonce.length).toBeLessThanOrEqual(256)
    expect(await page.evaluate(() => window.__gis.prompted)).toBeGreaterThanOrEqual(1)
    await page.evaluate(() => window.__gis.init.callback({ credential: 'x'.repeat(120) }))
    await expect(page.getByText('Não consegui concluir o acesso pelo Google. Tente de novo ou entre com e-mail e senha.')).toBeVisible({ timeout: 15_000 })
    // o corpo do POST leva a credencial e o MESMO nonce do initialize
    await expect.poll(() => corpoGoogle).toEqual({ credential: 'x'.repeat(120), nonce })
    await expect(page).toHaveURL(/\/entrar/)
  })

  test('cancelar o prompt do Google mostra o literal google_cancelado e destrava o botão', async ({ page }) => {
    const STUB_CANCEL = `
      window.__gis = { init: null, prompted: 0 };
      window.google = { accounts: { id: {
        initialize: function (cfg) { window.__gis.init = cfg; },
        prompt: function (cb) { window.__gis.prompted++; if (cb) cb({ moment: { type: 'cancel' } }); }
      } } };
    `
    await page.route('https://accounts.google.com/gsi/client', (route) => route.fulfill({ status: 200, contentType: 'application/javascript', body: STUB_CANCEL }))
    await page.route('**/config.json', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ googleClientId: 'e2e-gis-client.apps.googleusercontent.com' }) }))
    await gotoRetry(page, '/entrar', {})
    await dismissSplash(page)
    const botao = page.getByRole('button', { name: /Continuar com o Google/ })
    await expect(botao).toBeEnabled()
    await botao.click()
    await expect(page.getByText('Você cancelou o acesso pelo Google. Tente de novo ou entre com e-mail e senha.')).toBeVisible({ timeout: 15_000 })
    // não fica ocupado: o botão volta a «Continuar com o Google» e habilitado
    await expect(page.getByRole('button', { name: /Continuar com o Google/ })).toBeEnabled()
    await expect(page.getByRole('button', { name: /Continuar com o Google/ })).toHaveText(/Continuar com o Google/)
  })

  test('conta só-Google → /conta → Definir senha → reautentica no Google (SM-01) → salvar → aviso em /conta', async ({ page }) => {
    await stubGis(page)
    await page.route('**/api/auth/google', (route) => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ user: { id: 'u-so-google', email: 'so-google@e2e.local', name: 'Só Google', hasPassword: false, hasGoogle: true }, created: false, linked: false }),
    }))
    await page.route('**/api/campaigns', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ campaigns: [] }) }))
    let corpoSetPassword = null
    await page.route('**/api/auth/set-password', (route) => {
      corpoSetPassword = JSON.parse(route.request().postData() || 'null')
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ user: { id: 'u-so-google', email: 'so-google@e2e.local', name: 'Só Google', hasPassword: true, hasGoogle: true } }),
      })
    })
    await gotoRetry(page, '/entrar', {})
    await dismissSplash(page)
    await page.getByRole('button', { name: /Continuar com o Google/ }).click()
    await expect.poll(async () => page.evaluate(() => !!(window.__gis && window.__gis.init))).toBe(true)
    await page.evaluate(() => window.__gis.init.callback({ credential: 'z'.repeat(120) }))
    await expect(page.getByRole('heading', { name: 'Minhas campanhas' })).toBeVisible({ timeout: 15_000 })
    // navegação SPA para /conta (a sessão só-Google vive no contexto; sem reload)
    await page.evaluate(() => { window.history.pushState(null, '', '/conta'); window.dispatchEvent(new CustomEvent('mestral:navegar')) })
    await expect(page.getByRole('heading', { name: 'Sua conta', level: 1 })).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText('Você entra com o Google.')).toBeVisible()
    await expect(page.getByText('Sua conta entra pelo Google e ainda não tem senha.', { exact: false })).toBeVisible()
    await page.getByRole('link', { name: 'Definir senha' }).click()
    await expect(page.getByRole('heading', { name: 'Definir senha', level: 1 })).toBeVisible({ timeout: 15_000 })
    // FIX-SUI/SM-01: campo de senha só depois de confirmar com o Google (credencial nova + nonce)
    await expect(page.getByLabel('Nova senha')).toHaveCount(0)
    await page.evaluate(() => { window.__gis.init = null })
    await page.getByRole('button', { name: 'Confirmar com o Google' }).click()
    await expect.poll(async () => page.evaluate(() => !!(window.__gis && window.__gis.init && window.__gis.init.nonce))).toBe(true)
    await page.evaluate(() => window.__gis.init.callback({ credential: 's'.repeat(120) }))
    await expect(page.getByText('Confirmado com o Google. Escolha a nova senha.')).toBeVisible({ timeout: 15_000 })
    await page.getByLabel('Nova senha').fill('frase-google-e2e-123')
    await page.getByRole('button', { name: 'Salvar senha' }).click()
    await expect(page).toHaveURL(/\/conta$/, { timeout: 15_000 })
    expect(corpoSetPassword).toEqual({ newPassword: 'frase-google-e2e-123', credential: 's'.repeat(120) })
    await expect(page.getByText('Senha criada. Agora você também entra com e-mail e senha.')).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText('Você entra com e-mail e senha e com o Google.')).toBeVisible()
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
