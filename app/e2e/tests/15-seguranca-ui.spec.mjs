// FIX-SUI · UI das pendências de segurança do U8/R11 (SA2-01): exclusão de
// conta só-Google exige reautenticação pelo Google — o botão não libera sem
// credencial, o corpo leva `credential` (e nunca o e-mail digitado), e o 401
// `reauth_required` volta ao passo de confirmação sem apagar nada.
import { test, expect, dismissSplash, gotoRetry } from '../helpers/fixtures.mjs'

const GIS_STUB = `
  window.__gis = { init: null, prompted: 0 };
  window.google = { accounts: { id: {
    initialize: function (cfg) { window.__gis.init = cfg; },
    prompt: function (cb) { window.__gis.prompted++; if (cb) cb({}); }
  } } };
`
const SO_GOOGLE = { id: 'u-so-google', email: 'so-google@e2e.local', name: 'Só Google', hasPassword: false, hasGoogle: true }
const IMPACT = { user: SO_GOOGLE, memberships: [], onlyUser: false }

test.describe('FIX-SUI — reautenticação da conta só-Google', () => {
  test('excluir conta: botão travado sem o Google, 401 reauth_required volta ao passo do Google e credencial nova exclui', async ({ page }) => {
    await page.route('https://accounts.google.com/gsi/client', (route) => route.fulfill({ status: 200, contentType: 'application/javascript', body: GIS_STUB }))
    await page.route('**/config.json', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ googleClientId: 'e2e-gis-client.apps.googleusercontent.com' }) }))
    await page.route('**/api/auth/me', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ user: SO_GOOGLE }) }))
    await page.route('**/api/campaigns', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ campaigns: [] }) }))
    await page.route('**/api/auth/account/impact', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(IMPACT) }))
    let chamadas = 0
    const corpos = []
    await page.route('**/api/auth/account/delete', (route) => {
      corpos.push(JSON.parse(route.request().postData() || 'null'))
      chamadas++
      if (chamadas === 1) return route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'reauth_required' }) })
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ deleted: true }) })
    })
    await gotoRetry(page, '/conta/excluir', {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'Excluir minha conta', level: 1 })).toBeVisible({ timeout: 15_000 })
    const submit = page.getByRole('button', { name: 'Excluir minha conta' })
    await expect(submit).toBeDisabled()
    await expect(page.locator('.ms-falta')).toContainText('confirmar com o Google')
    // FIX-SUI/SA2-01: digitar o e-mail visível não é mais prova de posse
    await expect(page.getByLabel('E-mail da conta')).toHaveCount(0)
    await page.getByLabel('Digite EXCLUIR').fill('EXCLUIR')
    await expect(submit).toBeDisabled()
    await page.getByRole('button', { name: 'Confirmar com o Google' }).click()
    await expect.poll(async () => page.evaluate(() => !!(window.__gis && window.__gis.init && window.__gis.init.nonce))).toBe(true)
    expect((await page.evaluate(() => window.__gis.init.nonce)).length).toBeGreaterThanOrEqual(16)
    await page.evaluate(() => window.__gis.init.callback({ credential: 'd'.repeat(120) }))
    await expect(page.getByText('Confirmado com o Google. Digite EXCLUIR para liberar o botão.')).toBeVisible({ timeout: 15_000 })
    await expect(submit).toBeEnabled()
    await submit.click()
    // o comprovante é de uso único: 401 reauth_required → volta ao passo do Google
    await expect(page.getByText('Confirme de novo com o Google', { exact: true })).toBeVisible({ timeout: 15_000 })
    expect(corpos[0]).toEqual({ confirm: 'EXCLUIR', credential: 'd'.repeat(120) })
    expect(corpos[0].email).toBeUndefined()
    await expect(submit).toBeDisabled()
    // segunda tentativa: credencial NOVA (nonce novo) → exclui
    const nonce1 = await page.evaluate(() => window.__gis.init.nonce)
    await page.getByRole('button', { name: 'Confirmar com o Google' }).click()
    await expect.poll(async () => page.evaluate((n) => !!(window.__gis && window.__gis.init && window.__gis.init.nonce !== n), nonce1)).toBe(true)
    await page.evaluate(() => window.__gis.init.callback({ credential: 'e'.repeat(120) }))
    await expect(submit).toBeEnabled({ timeout: 15_000 })
    await submit.click()
    await expect(page).toHaveURL(/\/conta\/excluida/, { timeout: 20_000 })
    await expect(page.getByRole('heading', { name: 'Sua conta foi excluída' })).toBeVisible({ timeout: 15_000 })
    expect(corpos[1]).toEqual({ confirm: 'EXCLUIR', credential: 'e'.repeat(120) })
  })
})
