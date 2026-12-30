// Fixtures e helpers de papel. A baseURL real (porta efêmera) vem do
// global-setup via .e2e-state.json — cada página é criada já apontando
// para ela, com cookie mestral_sid do papel quando aplicável.
import { test as base, expect } from '@playwright/test'
import { readFileSync, existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const STATE_PATH = join(resolve(HERE, '..'), '.e2e-state.json')

export function loadState() {
  if (!existsSync(STATE_PATH)) throw new Error(`[e2e] state ausente (${STATE_PATH}) — rode global-setup primeiro`)
  return JSON.parse(readFileSync(STATE_PATH, 'utf8'))
}

function cookieValue(cookie) {
  // 'mestral_sid=<valor>' → valor
  return cookie.split('=')[1]
}

async function pageFor(browser, browserContextOptions, role) {
  const s = loadState()
  // ignoreHTTPSErrors não; serviceWorkers block evita o shell cacheado
  // reaplicar em reload. O loop de ERR_ABORTED em goto de campanha vem do
  // WS em reconexão agressiva ao trocar de contexto — mitigado com
  // failImmediately no goto (ver readme/achados) e contexto por spec.
  const ctx = await browser.newContext({ baseURL: s.baseURL, serviceWorkers: 'block', ...browserContextOptions })
  const persona = role ? s[role] : null
  if (persona?.cookie) {
    await ctx.addCookies([{ name: 'mestral_sid', value: cookieValue(persona.cookie), url: s.baseURL }])
  }
  const page = await ctx.newPage()
  return { ctx, page }
}

export const test = base.extend({
  state: async ({}, use) => { await use(loadState()) },
  // página anônima (sem sessão) já com baseURL correta
  page: async ({ browser }, use, testInfo) => {
    const vp = testInfo.project.use.viewport
    const { ctx, page } = await pageFor(browser, {
      viewport: vp,
      isMobile: testInfo.project.name.startsWith('mobile'),
      hasTouch: testInfo.project.name.startsWith('mobile'),
    }, null)
    await use(page)
    await ctx.close()
  },
  gmPage: async ({ browser }, use, testInfo) => {
    const vp = testInfo.project.use.viewport
    const { ctx, page } = await pageFor(browser, {
      viewport: vp,
      isMobile: testInfo.project.name.startsWith('mobile'),
      hasTouch: testInfo.project.name.startsWith('mobile'),
    }, 'gm')
    await use(page)
    await ctx.close()
  },
  playerPage: async ({ browser }, use, testInfo) => {
    const vp = testInfo.project.use.viewport
    const { ctx, page } = await pageFor(browser, {
      viewport: vp,
      isMobile: testInfo.project.name.startsWith('mobile'),
      hasTouch: testInfo.project.name.startsWith('mobile'),
    }, 'player')
    await use(page)
    await ctx.close()
  },
  visitorPage: async ({ browser }, use, testInfo) => {
    const vp = testInfo.project.use.viewport
    const { ctx, page } = await pageFor(browser, {
      viewport: vp,
      isMobile: testInfo.project.name.startsWith('mobile'),
      hasTouch: testInfo.project.name.startsWith('mobile'),
    }, 'visitor')
    await use(page)
    await ctx.close()
  },
})

export { expect }

/** Espera o splash sumir (1×/sessão ≤1,2 s) sem falhar o teste. */
export async function dismissSplash(page) {
  const splash = page.locator('#splash')
  await splash.waitFor({ state: 'hidden', timeout: 5_000 }).catch(() => {})
  await page.evaluate(() => { const el = document.getElementById('splash'); if (el) el.hidden = true }).catch(() => {})
}

/** Navega tolerando o ERR_ABORTED transitório do Chromium com WS aberto
 *  (corrida longa): tenta de novo na mesma página até 3 vezes. */
export async function gotoRetry(page, url, { timeout = 20_000 } = {}) {
  let last = null
  for (let i = 0; i < 3; i++) {
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout })
      return
    } catch (e) {
      last = e
      if (!String(e.message).includes('ERR_ABORTED') && !String(e.message).includes('frame was detached')) throw e
      await page.waitForTimeout(800)
    }
  }
  throw last
}

/** Vai para a rota e espera o <h1> esperado (com retry do SPA). */
export async function gotoHeading(page, path, heading) {
  await gotoRetry(page, path)
  await dismissSplash(page)
  await expect(page.getByRole('heading', { name: heading })).toBeVisible({ timeout: 15_000 })
}

/** Login pela UI (comportamento real, não só cookie). */
export async function loginUI(page, { email, password }) {
  await page.goto('/entrar', { waitUntil: 'domcontentloaded' })
  await dismissSplash(page)
  await page.getByLabel(/E-mail/).fill(email)
  await page.getByLabel(/Senha/).first().fill(password)
  await page.getByRole('button', { name: /^Entrar$/ }).click()
}

/** Overflow horizontal (MED-360): scrollWidth não pode passar da viewport. */
export async function expectNoHorizontalOverflow(page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow, `overflow horizontal de ${overflow}px`).toBeLessThanOrEqual(1)
}
