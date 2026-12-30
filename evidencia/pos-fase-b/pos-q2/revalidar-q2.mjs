/* Revalidação Q2 — Chromium real (Playwright/Node) nos dois viewports.
   Sobe app/server (NODE_ENV=production, servindo app/web/dist) em porta local com
   DATA_DIR temporário, semeia via API, executa os cenários dos achados do beta e
   grava prints + results-<view>.json em evidencia/pos-fase-b/pos-q2/.
   Uso (de qualquer pasta): node evidencia/pos-fase-b/pos-q2/revalidar-q2.mjs 1280|360 */
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import net from 'node:net'

const HERE = dirname(fileURLToPath(import.meta.url))
const REPO = resolve(HERE, '../../..')
const E2E = join(REPO, 'app', 'e2e')
const require = createRequire(join(E2E, 'package.json'))
const { chromium } = require('@playwright/test')

const tag = process.argv[2] === '360' ? '360x800' : '1280x720'
const mobile = tag === '360x800'
const SHOTS = join(HERE, tag)
mkdirSync(SHOTS, { recursive: true })

const R = { viewport: tag, checks: [], shots: [], consoleErrors: [], pageErrors: [] }
let shotN = 0
function check(id, name, ok, evidence = '') {
  R.checks.push({ id, name, ok: ok === 'NV' ? 'NV' : ok ? 'OK' : 'FALHA', evidence: String(evidence).slice(0, 500) })
  console.log((ok === 'NV' ? 'NV   ' : ok ? 'OK   ' : 'FALHA') + ' ' + id + ' ' + name + ' :: ' + String(evidence).slice(0, 160))
}
async function shot(page, slug) {
  shotN += 1
  const name = tag + '-' + String(shotN).padStart(2, '0') + '-' + slug + '.png'
  try { await page.screenshot({ path: join(SHOTS, name) }) } catch { /* ignora */ }
  R.shots.push(name)
  return name
}

function freePort() {
  return new Promise((res, rej) => {
    const s = net.createServer(); s.on('error', rej)
    s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => res(port)) })
  })
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function waitHealth(base) {
  const fim = Date.now() + 30000
  while (Date.now() < fim) {
    try { const r = await fetch(base + '/api/health'); if (r.ok) return } catch { /* segue */ }
    await sleep(200)
  }
  throw new Error('health timeout')
}
function cookieOf(res) {
  const all = res.headers.getSetCookie?.() ?? []
  const raw = all.find((v) => v.startsWith('mestral_sid='))
  if (!raw) throw new Error('cookie ausente')
  return raw.split(';')[0]
}
async function api(base, path, { method = 'GET', body, cookie } = {}) {
  const headers = {}
  if (body !== undefined) headers['content-type'] = 'application/json'
  if (cookie) headers.cookie = cookie
  if (method !== 'GET') headers.origin = base
  const res = await fetch(base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
  const text = await res.text()
  let json = null
  try { json = JSON.parse(text) } catch { /* sem corpo */ }
  return { status: res.status, json, text }
}

async function rodar() {
  const port = await freePort()
  const base = 'http://127.0.0.1:' + port
  const dataDir = mkdtempSync(join(tmpdir(), 'mestral-q2-'))
  const server = spawn(process.execPath, [join(REPO, 'app', 'server', 'src', 'server.js')], {
    env: { ...process.env, NODE_ENV: 'production', PORT: String(port), HOST: '127.0.0.1', DATA_DIR: dataDir },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  let serverErr = ''
  server.stderr.on('data', (c) => { serverErr += String(c) })
  let browser = null
  try {
    await waitHealth(base)
    const setupRes = await fetch(base + '/api/auth/setup', { method: 'POST', headers: { 'content-type': 'application/json', origin: base }, body: JSON.stringify({ email: 'mestra@q2.local', name: 'Mestra Q2', password: 'senha-q2-mestra-123' }) })
    if (setupRes.status !== 201) throw new Error('setup ' + setupRes.status + ' ' + (await setupRes.text()))
    const gmCookie = cookieOf(setupRes)
    const campRes = await api(base, '/api/campaigns', { method: 'POST', cookie: gmCookie, body: { name: 'Q2 Mesa', requestId: 'q2-camp-1' } })
    const cid = campRes.json.campaign.id
    const invRes = await api(base, '/api/campaigns/' + cid + '/invites', { method: 'POST', cookie: gmCookie, body: { expiresInHours: 72, requestId: 'q2-inv-1' } })
    const invite = invRes.json.invite
    // ficha via template do app web
    const dados = await import(pathToFileURL(join(REPO, 'app', 'web', 'src', 'ficha', 'dados.js')).href)
    const { sheet } = dados.montarFichaTemplate({ nome: 'Q2 Heroína', classeId: 'fighter', especieId: 'human', subespecie: '', antecedenteId: 'criminal', pericias: ['athletics', 'perception'] })
    const chRes = await api(base, '/api/campaigns/' + cid + '/characters', { method: 'POST', cookie: gmCookie, body: { name: 'Q2 Heroína', requestId: 'q2-char-1' } })
    const fid = chRes.json.character.id
    const putRes = await api(base, '/api/characters/' + fid + '/sheet', { method: 'PUT', cookie: gmCookie, body: { sheet, expectedUpdatedAt: chRes.json.character.updatedAt } })
    if (putRes.status !== 200) throw new Error('sheet ' + putRes.status + ' ' + putRes.text)

    browser = await chromium.launch({ headless: true })
    const vp = mobile ? { width: 360, height: 800 } : { width: 1280, height: 720 }
    const mkCtx = async ({ cookie, serviceWorkers = 'block', init } = {}) => {
      const ctx = await browser.newContext({ baseURL: base, viewport: vp, isMobile: mobile, hasTouch: mobile, serviceWorkers })
      if (cookie) await ctx.addCookies([{ name: 'mestral_sid', value: cookie.split('=')[1], url: base }])
      if (init) await ctx.addInitScript(init)
      const page = await ctx.newPage()
      page.on('console', (m) => { if (m.type() === 'error') R.consoleErrors.push(String(m.text()).slice(0, 200)) })
      page.on('pageerror', (e) => R.pageErrors.push(String(e.message).slice(0, 200)))
      return { ctx, page }
    }
    const esconderSplash = async (page) => {
      await page.locator('#splash').waitFor({ state: 'hidden', timeout: 6000 }).catch(() => {})
      await page.evaluate(() => { const el = document.getElementById('splash'); if (el) el.hidden = true }).catch(() => {})
    }
    const ir = async (page, path) => {
      await page.goto(path, { waitUntil: 'domcontentloaded', timeout: 30000 })
      await esconderSplash(page)
    }
    const esperarSW = async (page) => {
      await page.waitForFunction(() => !!(navigator.serviceWorker && navigator.serviceWorker.controller), null, { timeout: 25000 })
      await page.waitForFunction(async () => {
        const keys = await caches.keys()
        return keys.some((k) => k.startsWith('mestral-shell-')) && keys.some((k) => k.startsWith('mestral-api-'))
      }, null, { timeout: 25000 })
    }

    // ---------- A) sessão online com SW (mestre)
    const A = await mkCtx({ cookie: gmCookie, serviceWorkers: 'allow' })
    const p = A.page
    await ir(p, `/c/${cid}/mesa`)
    await p.getByRole('log', { name: /Feed da mesa/ }).waitFor({ timeout: 25000 })
    await esperarSW(p)
    await shot(p, 'mesa-online-sw')
    check('A1', 'Mesa online abre com SW controlando e sem banner offline', !(await p.locator('[data-banner="sem-rede"]').count()), await p.locator('[data-behavior]').count())

    // ficha V+D cancelado
    await ir(p, `/c/${cid}/ficha/${fid}`)
    await p.getByRole('heading', { name: 'Q2 Heroína' }).waitFor({ timeout: 20000 })
    await p.locator('[data-vd="vantagem"]').click()
    await p.locator('[data-vd="desvantagem"]').click()
    const cancelado = await p.locator('[data-vd-status="cancelado"]').isVisible().catch(() => false)
    const labelSalv = await p.getByRole('button', { name: /Rolar Salvaguarda de Força/ }).getAttribute('aria-label')
    check('J3-01', 'V+D marcadas se cancelam (1d20 normal) com aviso visível', cancelado && /\(1d20/.test(labelSalv || '') && !/2d20k/.test(labelSalv || ''), labelSalv)
    await shot(p, 'ficha-vd-cancelado')
    await p.locator('[data-vd="normal"]').click()

    // ficha Morta: sem botão de teste + confirmação de cura
    await api(base, '/api/campaigns/' + cid + '/characters/' + fid + '/hp', { method: 'POST', cookie: gmCookie, body: { op: 'damage', amount: 999, requestId: 'q2-morte-1' } })
    await ir(p, `/c/${cid}/ficha/${fid}`)
    await p.getByText(/Morta \(3 falhas\)/).first().waitFor({ timeout: 20000 })
    const botaoTeste = await p.getByRole('button', { name: /Rolar teste de morte/ }).count()
    check('J3-02', 'Ficha Morta não oferece «Rolar teste de morte»', botaoTeste === 0, 'botões=' + botaoTeste)
    await shot(p, 'ficha-morta-sem-teste')
    await p.getByRole('button', { name: /Cuidar · PV/ }).click()
    const dlg = p.getByRole('dialog')
    await dlg.waitFor({ timeout: 15000 })
    await dlg.getByLabel(/Quanto/).fill('5')
    await dlg.getByRole('button', { name: /^Curar$/ }).click()
    const conf = dlg.locator('[data-confirm="heal"]')
    const confVis = await conf.isVisible().catch(() => false)
    check('J3-04', 'Curar ficha Morta pede confirmação (não ressuscita direto)', confVis, await conf.textContent().catch(() => ''))
    await shot(p, 'ficha-morta-confirmar-cura')
    await conf.getByRole('button', { name: /Curar e trazer de volta/ }).click()
    await p.waitForFunction(() => document.querySelectorAll('.ficha-morte').length === 0, null, { timeout: 20000 }).catch(() => {})
    const voltou = await p.locator('.ficha-morte').count() === 0
    check('J3-04b', 'Confirmar a cura traz de volta (consciente)', voltou, (await p.locator('.ficha-kpis').innerText().catch(() => '')).slice(0, 60))
    await api(base, '/api/campaigns/' + cid + '/characters/' + fid + '/hp', { method: 'POST', cookie: gmCookie, body: { op: 'heal', amount: 999, requestId: 'q2-cura-1' } }).catch(() => {})

    // biblioteca: guardar Goblin Boss e abrir editor com CA/PV/atributos
    await ir(p, `/c/${cid}/biblioteca`)
    await p.getByRole('heading', { name: 'Catálogo' }).waitFor({ timeout: 20000 })
    await p.getByPlaceholder(/Nome em inglês/).fill('goblin')
    await p.getByRole('button', { name: /^Buscar$/ }).click()
    await p.getByText(/Goblin Boss/).first().waitFor({ timeout: 20000 })
    await p.getByText(/Goblin Boss/).first().click()
    await p.getByRole('heading', { name: /Goblin Boss/ }).waitFor({ timeout: 20000 })
    const bGuardar = p.getByRole('button', { name: /Guardar na minha biblioteca/ })
    if (await bGuardar.isVisible().catch(() => false)) await bGuardar.click()
    await p.getByText(/Já está na sua biblioteca|Abrir na Minha biblioteca/).first().waitFor({ timeout: 20000 })
    await p.getByRole('link', { name: /Abrir na Minha biblioteca/ }).click()
    await p.getByRole('heading', { name: /Goblin/ }).waitFor({ timeout: 20000 })
    const detalheTxt = await p.locator('.npc-dl').innerText().catch(() => '')
    check('J4-01a', 'Detalhe do NPC guardado mostra CA/PV/atributos', /CA/.test(detalheTxt) && /PV/.test(detalheTxt) && /Força|FOR|STR/i.test(detalheTxt), detalheTxt.replace(/\s+/g, ' ').slice(0, 100))
    await shot(p, 'biblioteca-npc-detalhe')
    await p.getByRole('link', { name: /^Editar$/ }).first().click()
    await p.getByRole('button', { name: /Salvar NPC/ }).waitFor({ timeout: 20000 })
    const acV = await p.locator('input[name="ac"]').inputValue()
    const hpV = await p.locator('input[name="hp"]').inputValue()
    const strV = await p.locator('input[aria-label="FOR"]').inputValue()
    check('J4-01b', 'Editor abre com CA/PV/atributos preenchidos do monstro guardado', Number(acV) > 0 && Number(hpV) > 0 && Number(strV) > 0, `ac=${acV} hp=${hpV} for=${strV}`)
    await shot(p, 'biblioteca-npc-editar-preenchido')

    // convites online (lista + gerar link)
    await ir(p, `/c/${cid}/campanha/convites`)
    await p.getByRole('heading', { name: 'Convites' }).waitFor({ timeout: 20000 })
    await p.locator('.convite-linha').first().waitFor({ timeout: 20000 })
    await shot(p, 'convites-online')

    // iniciar combate (botão)
    await ir(p, `/c/${cid}/combate/iniciar`)
    await p.getByRole('heading', { name: 'Iniciar combate' }).waitFor({ timeout: 20000 })
    await shot(p, 'iniciar-combate')
    const botaoIniciar = p.getByRole('button', { name: /Rolar iniciativas e começar/ })
    const box = await botaoIniciar.boundingBox()
    const noCentro = await p.evaluate(([x, y]) => { const el = document.elementFromPoint(x, y); const b = el && el.closest('button'); return b ? b.textContent : (el ? el.tagName : null) }, [box.x + box.width / 2, box.y + box.height / 2])
    check('J3-03', `Centro do botão resolve para o próprio botão (${tag})`, /Rolar iniciativas e começar/.test(String(noCentro)), String(noCentro))

    // ---------- B) limite do canal ao vivo (WS 4408) com HTTP saudável
    const B = await mkCtx({
      cookie: gmCookie,
      init: () => {
        class FakeWS {
          constructor() {
            this.readyState = 0
            setTimeout(() => {
              this.readyState = 1
              if (this.onopen) this.onopen()
              if (this.onmessage) this.onmessage({ data: JSON.stringify({ type: 'error', code: 'too_many_connections', scope: 'user', limit: 12, retryable: true }) })
              this.readyState = 3
              if (this.onclose) this.onclose({ code: 4408 })
            }, 20)
          }
          send() {}
          close() { this.readyState = 3 }
        }
        window.WebSocket = FakeWS
      },
    })
    const q = B.page
    await ir(q, `/c/${cid}/caderno/notas/nova`)
    await q.getByRole('heading', { name: /Nova nota/i }).waitFor({ timeout: 20000 })
    const bannerLim = q.locator('[data-banner="limite"]')
    await bannerLim.waitFor({ timeout: 20000 })
    const semRede = await q.locator('[data-banner="sem-rede"]').count()
    check('J5-01a', 'Limite do canal ao vivo mostra banner de LIMITE (não «Sem conexão»)', (await bannerLim.isVisible()) && semRede === 0, (await bannerLim.innerText()).replace(/\s+/g, ' ').slice(0, 140))
    const titulo = 'Q2 nota limite ' + tag
    await q.getByLabel(/Título/).fill(titulo)
    await q.getByLabel(/Texto/).fill('salva com o canal ao vivo limitado')
    const salvar = q.getByRole('button', { name: /^Salvar$/ })
    check('J5-01b', '«Salvar nota» habilitado mesmo com o canal ao vivo limitado', await salvar.isEnabled(), 'enabled=' + (await salvar.isEnabled()))
    await shot(q, 'nota-editor-banner-limite')
    await salvar.click()
    await q.getByRole('heading', { name: titulo }).waitFor({ timeout: 20000 })
    check('J5-01c', 'Nota salva (HTTP ok) com o canal ao vivo limitado', true, 'heading=' + titulo)
    await shot(q, 'nota-salva-banner-limite')
    await ir(q, `/c/${cid}/campanha/convites`)
    await q.getByRole('heading', { name: 'Convites' }).waitFor({ timeout: 20000 })
    const gerar = q.getByRole('button', { name: /Gerar link de convite/ })
    const gerarOk = await gerar.isEnabled()
    await gerar.click()
    await q.locator('#invite-link').waitFor({ timeout: 20000 })
    check('J5-01d', '«Gerar convite» funciona e mostra o link com o canal ao vivo limitado', gerarOk && (await q.locator('#invite-link').inputValue()).includes('/convite/'), await q.locator('#invite-link').inputValue())
    await shot(q, 'convite-gerado-banner-limite')
    await B.ctx.close()

    // ---------- C) reload offline a frio (SW + cache) na sessão A
    await ir(p, `/c/${cid}/mesa`)
    await p.getByRole('log', { name: /Feed da mesa/ }).waitFor({ timeout: 25000 })
    await esperarSW(p)
    const cdp = await A.ctx.newCDPSession(p)
    await cdp.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 })
    let reloadOk = false
    for (let i = 0; i < 3 && !reloadOk; i++) {
      try { await p.reload({ waitUntil: 'domcontentloaded' }); reloadOk = true } catch { await sleep(400) }
    }
    await p.getByRole('log', { name: /Feed da mesa/ }).waitFor({ timeout: 25000 }).catch(() => {})
    const urlOff = p.url()
    const splashHidden = await p.locator('#splash').isHidden().catch(() => false)
    const feedVis = await p.getByRole('log', { name: /Feed da mesa/ }).isVisible().catch(() => false)
    const bannerOff = await p.locator('[data-banner="sem-rede"]').isVisible().catch(() => false)
    const botaoRecon = await p.locator('[data-banner="sem-rede"]').getByRole('button', { name: /Tentar reconectar/ }).isVisible().catch(() => false)
    const textoSetup = await p.getByText(/A mesa ainda não foi configurada/i).count()
    check('J5-02a', 'Reload offline a frio mantém a Mesa (splash sai, feed do cache)', radialOk({ reloadOk, splashHidden, feedVis, urlOk: urlOff.includes('/c/' + cid + '/mesa') }), `url=${urlOff}`)
    check('J5-02b', 'Boot offline mostra o banner com aviso e «Tentar reconectar» (sem texto de setup)', bannerOff && botaoRecon && textoSetup === 0, `banner=${bannerOff} botao=${botaoRecon} setup=${textoSetup}`)
    await shot(p, 'mesa-offline-reload-frio')

    // J1-04: convites offline mantêm a lista guardada
    await p.evaluate((path) => { window.history.pushState(null, '', path); window.dispatchEvent(new CustomEvent('mestral:navegar')) }, `/c/${cid}/campanha/convites`)
    await p.getByRole('heading', { name: 'Convites' }).waitFor({ timeout: 20000 })
    const notaOff = await p.locator('[data-offline="convites"]').isVisible().catch(() => false)
    const linhasConv = await p.locator('.convite-linha').count()
    const gerarDis = await p.getByRole('button', { name: /Gerar link de convite/ }).isDisabled().catch(() => false)
    check('J1-04', 'Convites offline mantêm a lista guardada e só bloqueiam gerar/revogar', notaOff && linhasConv > 0 && gerarDis, `linhas=${linhasConv} nota=${notaOff} gerarDisabled=${gerarDis}`)
    await shot(p, 'convites-offline-lista')
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 })
    await A.ctx.close()

    // ---------- D) tema alcançável sem sessão
    const D = await mkCtx({})
    const d = D.page
    await ir(d, '/entrar')
    const botaoTema = d.getByRole('button', { name: /Mudar para o tema claro/ })
    await botaoTema.waitFor({ timeout: 15000 })
    await botaoTema.click()
    const claro = await d.locator('html').getAttribute('data-tema')
    check('J5-04', 'Aparência (tema claro) alcançável sem sessão em /entrar', claro === 'claro', 'data-tema=' + claro)
    await shot(d, 'entrar-tema-claro')
    await D.ctx.close()
  } finally {
    try { await browser?.close() } catch { /* ignora */ }
    try { server.kill() } catch { /* ignora */ }
    await sleep(300)
    try { rmSync(dataDir, { recursive: true, force: true }) } catch { /* ignora */ }
    if (serverErr) R.serverStderr = serverErr.slice(-800)
  }
}

function radialOk(o) { return o.reloadOk && o.splashHidden && o.feedVis && o.urlOk }

rodar().then(() => {
  const total = R.checks.length
  const ok = R.checks.filter((c) => c.ok === 'OK').length
  const falhas = R.checks.filter((c) => c.ok === 'FALHA').length
  R.summary = { total, ok, falhas }
  writeFileSync(join(HERE, 'results-' + tag + '.json'), JSON.stringify(R, null, 2))
  console.log(`== ${tag}: ${ok}/${total} OK · ${falhas} falhas · ${R.shots.length} prints · pageErrors=${R.pageErrors.length}`)
  if (falhas) process.exitCode = 2
}).catch((e) => {
  console.error('ERRO', e)
  writeFileSync(join(HERE, 'results-' + tag + '.json'), JSON.stringify({ ...R, fatal: String(e.stack || e) }, null, 2))
  process.exit(1)
})