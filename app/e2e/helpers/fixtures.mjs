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

/** Lê o outbox do mailer stub (só existe em NODE_ENV=test|e2e). */
export async function lerOutbox(request, state) {
  const r = await request.get(`${state.baseURL}/api/test/mail-outbox`)
  expect(r.status(), await r.text()).toBe(200)
  return (await r.json()).messages || []
}

/** Espera um e-mail para `to` (template opcional) e devolve { mail, token, link, path }. */
export async function esperarMail(request, state, { to, template }, timeoutMs = 15_000) {
  const alvo = String(to || '').toLowerCase()
  const fim = Date.now() + timeoutMs
  let visto = null
  while (Date.now() < fim) {
    const msgs = await lerOutbox(request, state)
    const m = msgs.filter((x) => (!alvo || String(x.to || '').toLowerCase() === alvo) && (!template || x.template === template)).slice(-1)[0]
    if (m) {
      visto = m
      const texto = String(m.text || '')
      const conv = /\/convite\/([A-Za-z0-9_-]+)/.exec(texto)
      const tok = /[?&]token=([A-Za-z0-9_-]+)/.exec(texto)
      const code = conv && (conv[1].length >= 10) ? conv[1] : (tok ? tok[1] : '')
      if (code) {
        const ehConvite = !!(conv && conv[1].length >= 10)
        return {
          mail: m,
          token: code,
          link: ehConvite ? `${state.baseURL}/convite/${code}` : (tok ? `${state.baseURL}${/\/confirmar-email|\/redefinir-senha/.exec(texto)?.[0] || ''}?token=${code}` : ''),
          path: ehConvite ? `/convite/${code}` : (/\/confirmar-email/.test(texto) ? `/confirmar-email?token=${code}` : `/redefinir-senha?token=${code}`),
        }
      }
    }
    await new Promise((r) => setTimeout(r, 200))
  }
  throw new Error(`nenhum e-mail com link para ${to} (${template || 'qualquer'}) — ${visto ? 'assunto: ' + visto.subject : 'outbox sem mensagem'}`)
}

/** Cria convite por e-mail via API (GM) e devolve { invite, token, path }. */
export async function convidarPorEmail(request, state, cid, email, requestId) {
  const r = await request.post(`${state.baseURL}/api/campaigns/${cid}/invites`, {
    headers: { cookie: state.gm.cookie, 'content-type': 'application/json', origin: state.baseURL },
    data: { email, expiresInDays: 7, requestId: requestId || ('e2e-inv-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8)) },
  })
  expect([200, 201], await r.text()).toContain(r.status())
  const invite = (await r.json()).invite
  const m = await esperarMail(request, state, { to: email, template: 'invite' })
  return { invite, token: m.token, path: m.path, mail: m.mail }
}

/** Cria conta via convite por e-mail (não consome os buckets de
 *  register/verify do IP). Pós-FIX-S (SA3-01) o aceite nasce PENDENTE
 *  (`email_verified_at = NULL`) com a senha informada — a sessão devolvida já
 *  vale para o app e o login por senha só funciona depois de verificar o
 *  e-mail (e a verificação zera a senha, SA-01). Devolve
 *  { email, password, name, cookie, id } e o cookie de sessão. */
export async function criarContaVerificada(request, state, { email, password = 'senha-e2e-nova-123', name = 'Conta E2E' }) {
  const camp = await request.post(`${state.baseURL}/api/campaigns`, {
    headers: { cookie: state.gm.cookie, 'content-type': 'application/json', origin: state.baseURL },
    data: { name: 'Mesa Conta ' + Date.now() + '-' + Math.random().toString(36).slice(2, 6), requestId: 'conta-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6) },
  })
  expect(camp.status(), await camp.text()).toBe(201)
  const cid = (await camp.json()).campaign.id
  const { token } = await convidarPorEmail(request, state, cid, email)
  const acc = await request.post(`${state.baseURL}/api/invites/${token}/accept`, {
    headers: { 'content-type': 'application/json', origin: state.baseURL },
    data: { email, name, password },
  })
  expect(acc.status(), await acc.text()).toBe(201)
  const raw = (acc.headers()['set-cookie'] || '').split(';')[0]
  const user = (await acc.json()).user
  // apaga a mesa temporária (GM) para a conta nova ficar sem campanhas
  const del = await request.delete(`${state.baseURL}/api/campaigns/${cid}`, { headers: { cookie: state.gm.cookie, origin: state.baseURL } })
  expect([200, 204], await del.text()).toContain(del.status())
  return { email, password, name, cookie: raw, id: user.id }
}

/** Overflow horizontal (MED-360): scrollWidth não pode passar da viewport. */
export async function expectNoHorizontalOverflow(page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow, `overflow horizontal de ${overflow}px`).toBeLessThanOrEqual(1)
}
