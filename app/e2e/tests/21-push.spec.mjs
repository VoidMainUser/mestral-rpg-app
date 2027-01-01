// PU5 · Web Push no app — e2e com STUBS (sem push real, sem VAPID no servidor):
// Notification / PushManager / serviceWorker falsos via addInitScript e as rotas
// /api/push/* interceptadas por um servidor de mentira em memória.
// Cobre: AC-392 (nada no load), AC-393/404/405/411 (A→B em Sua conta),
// AC-415/428 (prefs + desconectar), AC-400/401 (sem suporte / indisponível),
// AC-402/403 (negado + Como desbloquear), AC-407 (C granted sem assinatura),
// AC-395/420-423/426/427 (banner PM-2 em Combate), AC-394 (banner PM-1 em Convites),
// AC-448 (faixa NP-05 + Reativar) e AC-451 (logout com { pushId }).
import { test, expect, dismissSplash, gotoRetry, criarContaVerificada } from '../helpers/fixtures.mjs'

const VAPID = 'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U'
const ENDPOINT_FIXO = 'https://fcm.googleapis.com/fcm/send/e2e-push-fixo'

/* --------- stubs de navegador (antes de qualquer script da página) --------- */
async function stubPush(page, { permission = 'default', reply = 'granted', semSuporte = false, endpoint = ENDPOINT_FIXO, comAssinatura = false } = {}) {
  await page.addInitScript(({ permission, reply, semSuporte, endpoint, comAssinatura }) => {
    const b64url = (bytes) => {
      let s = ''
      for (const b of bytes) s += String.fromCharCode(b)
      return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
    }
    const P256DH = b64url([4, ...Array.from({ length: 64 }, (_, i) => (i * 7 + 13) % 256)])
    const AUTH = b64url(Array.from({ length: 16 }, (_, i) => (i * 3 + 1) % 256))
    const estado = { perm: permission, reply, chamadas: { requestPermission: 0, subscribe: 0, unsubscribe: 0 }, sub: null, opcoes: null, endpoint }
    window.__pushStub = estado

    const criarSub = (ep) => ({
      endpoint: ep,
      expirationTime: null,
      toJSON() { return { endpoint: ep, expirationTime: null, keys: { p256dh: P256DH, auth: AUTH } } },
      async unsubscribe() { estado.chamadas.unsubscribe += 1; if (estado.sub && estado.sub.endpoint === ep) estado.sub = null; return true },
    })

    if (semSuporte) {
      /* tira o serviceWorker do Navigator de verdade: `'serviceWorker' in navigator` fica false
         (pwa.js não tenta registrar) e detectarSuporte() cai em E */
      try { delete Navigator.prototype.serviceWorker } catch (e) { /* ignora */ }
      try { delete window.PushManager } catch (e) { /* ignora */ }
      return
    }

    class PushManagerStub {}
    Object.defineProperty(window, 'PushManager', { configurable: true, writable: true, value: PushManagerStub })
    class NotificationStub {
      static get permission() { return estado.perm }
      static requestPermission() {
        estado.chamadas.requestPermission += 1
        estado.perm = estado.reply
        return Promise.resolve(estado.reply)
      }
    }
    Object.defineProperty(window, 'Notification', { configurable: true, writable: true, value: NotificationStub })
    if (comAssinatura) estado.sub = criarSub(endpoint)

    const reg = {
      waiting: null, installing: null,
      update: async () => {},
      addEventListener() {},
      pushManager: {
        async getSubscription() { return estado.sub },
        async subscribe(opcoes) {
          estado.chamadas.subscribe += 1
          estado.opcoes = {
            userVisibleOnly: !!opcoes.userVisibleOnly,
            tamanhoChave: opcoes.applicationServerKey && opcoes.applicationServerKey.length,
            primeiroByte: opcoes.applicationServerKey && opcoes.applicationServerKey[0],
          }
          estado.sub = criarSub(estado.endpoint)
          return estado.sub
        },
      },
    }
    const fakeSW = { controller: null, register: async () => reg, addEventListener() {}, removeEventListener() {}, ready: Promise.resolve(reg) }
    try { Object.defineProperty(Navigator.prototype, 'serviceWorker', { configurable: true, get() { return fakeSW } }) }
    catch (e) { try { Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: fakeSW }) } catch (e2) { /* ignora */ } }
  }, { permission, reply, semSuporte, endpoint, comAssinatura })
}

/* --------- /api/push/* falso e com estado (em memória, no processo do teste) --------- */
function criarApiPush(inicial = {}) {
  const estado = { configurado: true, vapidPublicKey: VAPID, prefs: null, itens: [], seq: 0, falhaStatus: 0, falhaStatusRetry: 30, falhaPost: 0, falhaPut: 0, falhaPutRetry: 30, chamadas: [], ...inicial }
  const ativos = () => estado.itens.filter((i) => !i.revogado).length
  const corpoStatus = () => ({
    configurado: estado.configurado,
    vapidPublicKey: estado.configurado ? estado.vapidPublicKey : null,
    prefs: estado.prefs,
    aparelhos: { total: ativos(), itens: estado.itens.map((i) => ({ id: i.id, criadoEm: '2027-01-01T00:00:00.000Z', ultimoUsoEm: null, revogado: !!i.revogado })) },
  })
  const json = (route, code, body, headers = {}) => route.fulfill({ status: code, contentType: 'application/json', body: JSON.stringify(body), headers })
  async function instalar(page) {
    await page.route('**/api/push/**', async (route) => {
      const req = route.request()
      const p = new URL(req.url()).pathname
      const m = req.method()
      let corpo = null
      try { corpo = req.postData() ? JSON.parse(req.postData()) : null } catch { corpo = null }
      estado.chamadas.push({ metodo: m, caminho: p, corpo })
      if (p === '/api/push/status' && m === 'GET') {
        if (estado.falhaStatus) {
          const h = estado.falhaStatus === 429 ? { 'retry-after': String(estado.falhaStatusRetry || 30) } : {}
          return json(route, estado.falhaStatus, { error: estado.falhaStatus === 429 ? 'too_many_requests' : 'internal_error' }, h)
        }
        return json(route, 200, corpoStatus())
      }
      if (p === '/api/push/subscriptions' && m === 'POST') {
        if (estado.falhaPost) return json(route, estado.falhaPost, { error: 'internal_error' })
        const b = corpo || {}
        if (!b.endpoint || !b.keys || !b.keys.p256dh || !b.keys.auth) return json(route, 400, { error: 'invalid_input' })
        let item = estado.itens.find((i) => i.endpoint === b.endpoint)
        let novo = false
        if (!item) { item = { id: 'ps-' + (++estado.seq), endpoint: b.endpoint, revogado: false }; estado.itens.push(item); novo = true } else item.revogado = false
        return json(route, novo ? 201 : 200, { id: item.id })
      }
      if (p === '/api/push/prefs' && m === 'PUT') {
        const b = corpo || {}
        if (typeof b.convites !== 'boolean' || typeof b.vez !== 'boolean' || typeof b.sessao !== 'boolean') return json(route, 400, { error: 'invalid_input' })
        if (estado.falhaPut) {
          const h = estado.falhaPut === 429 ? { 'retry-after': String(estado.falhaPutRetry || 30) } : {}
          return json(route, estado.falhaPut, { error: estado.falhaPut === 429 ? 'too_many_requests' : 'internal_error' }, h)
        }
        estado.prefs = { convites: b.convites, vez: b.vez, sessao: b.sessao }
        return json(route, 200, { prefs: estado.prefs })
      }
      if (p === '/api/push/subscriptions/revoke-others' && m === 'POST') {
        const b = corpo || {}
        let n = 0
        for (const i of estado.itens) if (!i.revogado && i.id !== b.keep) { i.revogado = true; n += 1 }
        return json(route, 200, { revogadas: n })
      }
      const mm = /^\/api\/push\/subscriptions\/([^/]+)$/.exec(p)
      if (mm && m === 'DELETE') {
        const item = estado.itens.find((i) => i.id === mm[1])
        if (!item) return json(route, 404, { error: 'not_found' })
        item.revogado = true
        return route.fulfill({ status: 204, body: '' })
      }
      return json(route, 404, { error: 'not_found' })
    })
    return estado
  }
  return { estado, instalar, corpoStatus }
}

const blocoNotif = (page) => page.locator('#conta-notificacoes')

test.describe('PU5 · Web Push (stub, sem push real)', () => {
  test('AC-392: permissão default e configurado — abrir as rotas e esperar NÃO chama requestPermission nem subscribe', async ({ gmPage, state }) => {
    test.setTimeout(150_000)
    await stubPush(gmPage, { permission: 'default' })
    const api = await criarApiPush().instalar(gmPage)
    const rotas = ['/', '/entrar', '/campanhas', `/c/${state.campaignId}/mesa`, `/c/${state.campaignId}/combate`, `/c/${state.campaignId}/caderno/sessoes`]
    for (const r of rotas) {
      await gotoRetry(gmPage, r)
      await dismissSplash(gmPage)
      /* AC-392 (REV35-15): 5 s de janela em TODAS as rotas (não só /campanhas) */
      await gmPage.waitForTimeout(5000)
    }
    const stub = await gmPage.evaluate(() => window.__pushStub.chamadas)
    expect(stub.requestPermission).toBe(0)
    expect(stub.subscribe).toBe(0)
    expect(api.chamadas.filter((c) => c.metodo !== 'GET')).toEqual([])
  })

  test('AC-393/404/405/411: Sua conta → Notificações — ordem Senha→Notificações→Sair, estado A e ativar → B', async ({ gmPage }) => {
    test.setTimeout(90_000)
    await stubPush(gmPage, { permission: 'default', reply: 'granted' })
    const api = await criarApiPush().instalar(gmPage)
    await gotoRetry(gmPage, '/conta')
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('heading', { name: 'Notificações' })).toBeVisible({ timeout: 20_000 })

    /* AC-404: a seção vem depois de «Senha» e antes de «Sair» */
    const titulos = (await gmPage.locator('.conta-sec__titulo').allTextContents()).map((t) => t.trim())
    const iSenha = titulos.indexOf('Senha')
    const iNotif = titulos.indexOf('Notificações')
    const iSair = titulos.indexOf('Sair')
    expect(iSenha).toBeGreaterThanOrEqual(0)
    expect(iNotif).toBe(iSenha + 1)
    expect(iSair).toBeGreaterThan(iNotif)
    await expect(blocoNotif(gmPage)).toHaveAttribute('aria-labelledby', 'conta-notif-t')

    /* AC-405: estado A */
    const bloco = blocoNotif(gmPage)
    await expect(bloco).toHaveAttribute('data-variante', 'A')
    const mestre = gmPage.locator('#conta-notif-mestre')
    await expect(mestre).toHaveAttribute('role', 'switch')
    await expect(mestre).toHaveAttribute('aria-checked', 'false')
    await expect(mestre).toHaveAttribute('aria-describedby', 'conta-notif-estado')
    await expect(gmPage.locator('#conta-notif-estado')).toHaveText('Avisos desligados neste aparelho.')
    await expect(gmPage.locator('#conta-notif-estado')).toHaveCount(1)
    const tipos = bloco.locator('.push-tipo__btn')
    await expect(tipos).toHaveCount(3)
    for (let i = 0; i < 3; i += 1) {
      await expect(tipos.nth(i)).toHaveAttribute('aria-checked', 'false')
      await expect(tipos.nth(i)).toBeDisabled()
    }
    await expect(bloco.getByText('Ative as notificações em um aparelho para escolher.')).toBeVisible()
    await expect(gmPage.getByRole('button', { name: 'Ativar notificações neste aparelho' })).toHaveCount(0)
    await expect(bloco.locator('#conta-notif-feedback')).toHaveAttribute('role', 'status')
    await expect(bloco.locator('#conta-notif-feedback')).toHaveText('')
    /* nada pedido até aqui (o e2e só abriu /conta e leu o status) */
    let stub = await gmPage.evaluate(() => window.__pushStub.chamadas)
    expect(stub.requestPermission).toBe(0)
    expect(stub.subscribe).toBe(0)

    /* AC-393/411: clicar o interruptor-mestre (único controle) pede a permissão na hora */
    await mestre.click()
    await expect(bloco).toHaveAttribute('data-variante', 'B', { timeout: 20_000 })
    stub = await gmPage.evaluate(() => window.__pushStub)
    expect(stub.chamadas.requestPermission).toBe(1)
    expect(stub.chamadas.subscribe).toBe(1)
    expect(stub.opcoes).toEqual({ userVisibleOnly: true, tamanhoChave: 65, primeiroByte: 4 })
    await expect(mestre).toHaveAttribute('aria-checked', 'true')
    await expect(gmPage.locator('#conta-notif-estado')).toHaveText('Avisos ativos neste aparelho.')
    await expect(bloco.locator('#conta-notif-feedback')).toHaveText('Avisos ativados neste aparelho.')
    for (let i = 0; i < 3; i += 1) await expect(tipos.nth(i)).toHaveAttribute('aria-checked', 'true')
    const post = api.chamadas.find((c) => c.metodo === 'POST' && c.caminho === '/api/push/subscriptions')
    expect(post.corpo.endpoint).toBe(ENDPOINT_FIXO)
    expect(post.corpo.keys.p256dh).toBeTruthy()
    expect(post.corpo.keys.auth).toBeTruthy()
    const put = api.chamadas.find((c) => c.metodo === 'PUT' && c.caminho === '/api/push/prefs')
    expect(put.corpo).toEqual({ convites: true, vez: true, sessao: true })
    expect(await gmPage.evaluate(() => localStorage.getItem('mestral.push.id'))).toBe('ps-1')
    expect(await gmPage.evaluate(() => localStorage.getItem('mestral.push.ativou'))).toBe('1')
    /* foco continua no controle que iniciou a ação (nunca salta para o role=status) */
    expect(await gmPage.evaluate(() => document.activeElement && document.activeElement.id)).toBe('conta-notif-mestre')
  })

  test('AC-415/428: preferências por tipo (PUT objeto completo) e «desconectar este aparelho» (DELETE) levam B → C', async ({ gmPage }) => {
    test.setTimeout(90_000)
    await stubPush(gmPage, { permission: 'granted', endpoint: ENDPOINT_FIXO, comAssinatura: true })
    await gmPage.addInitScript(() => {
      localStorage.setItem('mestral.push.id', 'ps-1')
      localStorage.setItem('mestral.push.ativou', '1')
    })
    const api = await criarApiPush({ prefs: { convites: true, vez: true, sessao: true }, itens: [{ id: 'ps-1', endpoint: ENDPOINT_FIXO, revogado: false }], seq: 1 }).instalar(gmPage)

    await gotoRetry(gmPage, '/conta')
    await dismissSplash(gmPage)
    const bloco = blocoNotif(gmPage)
    await expect(bloco).toHaveAttribute('data-variante', 'B', { timeout: 20_000 })
    const tipos = bloco.locator('.push-tipo__btn')
    await expect(tipos.nth(0)).toHaveAttribute('aria-checked', 'true')

    /* AC-428: tipo alternado → PUT com o objeto completo + feedback */
    await tipos.nth(1).click() /* «Sessão marcada pelo mestre» */
    await expect(bloco.locator('#conta-notif-feedback')).toHaveText('«Sessão marcada» desligado.')
    const put = api.chamadas.find((c) => c.metodo === 'PUT' && c.caminho === '/api/push/prefs')
    expect(put.corpo).toEqual({ convites: true, vez: true, sessao: false })
    await expect(tipos.nth(1)).toHaveAttribute('aria-checked', 'false')
    await expect(tipos.nth(0)).toHaveAttribute('aria-checked', 'true')

    /* AC-415: desligar o interruptor-mestre → C, DELETE, id apagado, ativou mantido, prefs intactas */
    await gmPage.locator('#conta-notif-mestre').click()
    await expect(bloco).toHaveAttribute('data-variante', 'C', { timeout: 20_000 })
    await expect(bloco.locator('#conta-notif-feedback')).toHaveText('Avisos desativados neste aparelho.')
    await expect(gmPage.locator('#conta-notif-estado')).toHaveText('Os avisos já estão liberados neste navegador. Ligue para voltar a receber.')
    const del = api.chamadas.find((c) => c.metodo === 'DELETE')
    expect(del.caminho).toBe('/api/push/subscriptions/ps-1')
    const stub = await gmPage.evaluate(() => window.__pushStub)
    expect(stub.chamadas.unsubscribe).toBe(1)
    expect(await gmPage.evaluate(() => localStorage.getItem('mestral.push.id'))).toBeNull()
    expect(await gmPage.evaluate(() => localStorage.getItem('mestral.push.ativou'))).toBe('1')
    expect(api.chamadas.filter((c) => c.metodo === 'PUT')).toHaveLength(1)
    /* C78: sem este aparelho ativo e total 0 → a linha some */
    await expect(bloco.locator('.push-outros')).toHaveCount(0)
  })

  test('AC-402/403: permissão negada no prompt → D (role=alert, interruptor disabled) + [Como desbloquear] + [Já desbloqueei, verificar]', async ({ gmPage }) => {
    await stubPush(gmPage, { permission: 'default', reply: 'denied' })
    const api = await criarApiPush().instalar(gmPage)
    await gotoRetry(gmPage, '/conta')
    await dismissSplash(gmPage)
    const bloco = blocoNotif(gmPage)
    await expect(bloco).toHaveAttribute('data-variante', 'A', { timeout: 20_000 })

    await gmPage.locator('#conta-notif-mestre').click()
    await expect(bloco).toHaveAttribute('data-variante', 'D', { timeout: 20_000 })
    await expect(bloco.locator('.ms-alerta[role="alert"]')).toContainText('Os avisos estão bloqueados neste navegador.')
    await expect(gmPage.locator('#conta-notif-mestre')).toBeDisabled()
    await expect(gmPage.locator('#conta-notif-mestre')).toHaveAttribute('aria-checked', 'false')
    await expect(gmPage.locator('#conta-notif-estado')).toHaveCount(1)
    const como = gmPage.getByRole('button', { name: /Como desbloquear/ })
    await expect(como).toHaveAttribute('aria-expanded', 'false')
    await expect(gmPage.locator('#push-desbloq-p')).toBeHidden()
    await como.click()
    await expect(como).toHaveAttribute('aria-expanded', 'true')
    await expect(gmPage.locator('#push-desbloq-p')).toBeVisible()
    await expect(gmPage.locator('#push-desbloq-p')).toContainText('cadeado ao lado do endereço')
    /* ainda negado → «Ainda está bloqueado. …» em role=alert, sem pedir permissão */
    await gmPage.getByRole('button', { name: 'Já desbloqueei, verificar' }).click()
    await expect(bloco.getByText(/Ainda está bloqueado\./)).toBeVisible()
    const stub = await gmPage.evaluate(() => window.__pushStub.chamadas)
    expect(stub.requestPermission).toBe(1)
    expect(stub.subscribe).toBe(0)
    expect(api.chamadas.filter((c) => c.metodo !== 'GET')).toEqual([])
  })

  test('AC-400: sem PushManager (E) — frase de navegador sem suporte, sem interruptor nem botões', async ({ gmPage }) => {
    await stubPush(gmPage, { semSuporte: true })
    await criarApiPush().instalar(gmPage)
    await gotoRetry(gmPage, '/conta')
    await dismissSplash(gmPage)
    await expect(blocoNotif(gmPage)).toHaveAttribute('data-variante', 'E', { timeout: 20_000 })
    await expect(blocoNotif(gmPage)).toContainText('Este navegador não recebe notificações do Mestral. Tente no Chrome, Edge, Firefox ou Safari atualizados.')
    await expect(gmPage.locator('#conta-notif-mestre')).toHaveCount(0)
  })

  test('AC-401: configurado:false (G) — «As notificações estão indisponíveis no momento.», sem interruptor', async ({ gmPage }) => {
    await stubPush(gmPage, { permission: 'default' })
    await criarApiPush({ configurado: false, vapidPublicKey: null }).instalar(gmPage)
    await gotoRetry(gmPage, '/conta')
    await dismissSplash(gmPage)
    await expect(blocoNotif(gmPage)).toHaveAttribute('data-variante', 'G', { timeout: 20_000 })
    await expect(blocoNotif(gmPage)).toContainText('As notificações estão indisponíveis no momento.')
    await expect(gmPage.locator('#conta-notif-mestre')).toHaveCount(0)
    await expect(blocoNotif(gmPage).getByRole('button')).toHaveCount(0)
  })

  test('AC-407: C (granted sem assinatura) — acionar o interruptor não pede permissão e vai para B', async ({ gmPage }) => {
    await stubPush(gmPage, { permission: 'granted' })
    const api = await criarApiPush({ prefs: { convites: true, vez: true, sessao: true } }).instalar(gmPage)
    await gotoRetry(gmPage, '/conta')
    await dismissSplash(gmPage)
    const bloco = blocoNotif(gmPage)
    await expect(bloco).toHaveAttribute('data-variante', 'C', { timeout: 20_000 })
    await expect(gmPage.locator('#conta-notif-estado')).toHaveText('Os avisos já estão liberados neste navegador. Ligue para voltar a receber.')
    await expect(gmPage.locator('#conta-notif-mestre')).toHaveAttribute('aria-checked', 'false')
    await gmPage.locator('#conta-notif-mestre').click()
    await expect(bloco).toHaveAttribute('data-variante', 'B', { timeout: 20_000 })
    const stub = await gmPage.evaluate(() => window.__pushStub.chamadas)
    expect(stub.requestPermission).toBe(0)
    expect(stub.subscribe).toBe(1)
    const put = api.chamadas.find((c) => c.metodo === 'PUT')
    expect(put.corpo).toEqual({ convites: true, vez: true, sessao: true })
  })

  test('AC-395/420-423/427: jogador em Combate com personagem na luta → banner PM-2; ativar salva só «vez» e leva o foco ao h1', async ({ playerPage, request, state }) => {
    test.setTimeout(120_000)
    test.skip(!state.characterId, 'ficha não semeada')
    const H = { cookie: state.gm.cookie, 'content-type': 'application/json', origin: state.baseURL }
    await request.post(`${state.baseURL}/api/campaigns/${state.campaignId}/combat/end`, { headers: H, data: {} }).catch(() => {})
    const ini = await request.post(`${state.baseURL}/api/campaigns/${state.campaignId}/combat/from-sheets`, {
      headers: H, data: { title: 'Combate push e2e', characterIds: [state.characterId], requestId: 'e2e-push-comb-' + Date.now() },
    })
    expect([200, 201], await ini.text()).toContain(ini.status())

    try {
      await stubPush(playerPage, { permission: 'default', reply: 'granted' })
      const api = await criarApiPush().instalar(playerPage)
      await gotoRetry(playerPage, `/c/${state.campaignId}/combate`)
      await dismissSplash(playerPage)
      const banner = playerPage.locator('.push-banner[data-pm="PM-2"]')
      await expect(banner).toBeVisible({ timeout: 20_000 })
      await expect(banner).toHaveAttribute('role', 'region')
      await expect(banner.getByRole('heading', { name: 'Avisar quando for sua vez?' })).toBeVisible()
      await expect(banner).toContainText('Se você sair da mesa, mandamos um aviso quando o turno chegar ao seu personagem. Dá para desligar depois em Sua conta.')
      await expect(banner.getByRole('button')).toHaveCount(2)
      expect(await banner.evaluate((el) => el.hasAttribute('aria-live'))).toBe(false)
      expect(await playerPage.evaluate(() => !!document.querySelector('dialog, [aria-modal="true"]'))).toBe(false)
      expect(await playerPage.evaluate(() => localStorage.getItem('mestral.push.visto.PM-2'))).toBe('1')

      await banner.getByRole('button', { name: 'Ativar avisos neste aparelho' }).click()
      await expect(banner).toHaveCount(0, { timeout: 20_000 })
      await expect(playerPage.locator('.push-banner-feedback')).toHaveText('Avisos ativados neste aparelho.')
      const put = api.chamadas.find((c) => c.metodo === 'PUT' && c.caminho === '/api/push/prefs')
      expect(put.corpo).toEqual({ convites: false, vez: true, sessao: false })
      expect(await playerPage.evaluate(() => localStorage.getItem('mestral.push.ativou'))).toBe('1')
      /* AC-427: o foco foi a um elemento estável do conteúdo (nunca body) */
      const foco = await playerPage.evaluate(() => ({ tag: document.activeElement && document.activeElement.tagName, tab: document.activeElement && document.activeElement.getAttribute('tabindex') }))
      expect(foco.tag).not.toBe('BODY')
      expect(foco.tag).toBe('H1')
      expect(foco.tab).toBe('-1')

      /* recarregar → o banner não reaparece (ativou='1') */
      await gotoRetry(playerPage, `/c/${state.campaignId}/combate`)
      await dismissSplash(playerPage)
      await expect(playerPage.getByRole('heading', { name: /Combate push e2e/ })).toBeVisible({ timeout: 20_000 })
      await playerPage.waitForTimeout(1200)
      await expect(playerPage.locator('.push-banner[data-pm="PM-2"]')).toHaveCount(0)
    } finally {
      await request.post(`${state.baseURL}/api/campaigns/${state.campaignId}/combat/end`, { headers: H, data: {} }).catch(() => {})
    }
  })

  test('AC-394: mestre em Convites — banner PM-1 só depois do envio; [Agora não] dispensa e grava dispensado', async ({ gmPage, state }) => {
    test.setTimeout(90_000)
    await stubPush(gmPage, { permission: 'default', reply: 'granted' })
    await criarApiPush().instalar(gmPage)
    await gotoRetry(gmPage, `/c/${state.campaignId}/campanha/convites`)
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('heading', { name: 'Convites', level: 1 })).toBeVisible({ timeout: 20_000 })
    await gmPage.waitForTimeout(800)
    /* antes de enviar: nenhum banner */
    await expect(gmPage.locator('.push-banner')).toHaveCount(0)

    await gmPage.getByLabel('E-mail do jogador').fill(`push-pm1-${Date.now()}@e2e.local`)
    await gmPage.getByRole('button', { name: /Enviar convite/ }).click()
    await expect(gmPage.getByText('Convite enviado para')).toBeVisible({ timeout: 20_000 })
    const banner = gmPage.locator('.push-banner[data-pm="PM-1"]')
    await expect(banner).toBeVisible({ timeout: 20_000 })
    await expect(banner.getByRole('heading', { name: 'Avisar quando aceitarem o convite?' })).toBeVisible()
    await expect(banner).toContainText('Mandamos um aviso neste aparelho quando alguém que você convidou entrar na mesa. Dá para desligar depois em Sua conta.')
    await expect(banner.getByRole('button')).toHaveCount(2)
    expect(await gmPage.evaluate(() => localStorage.getItem('mestral.push.visto.PM-1'))).toBe('1')

    await banner.getByRole('button', { name: /Agora, não/ }).click()
    await expect(gmPage.locator('.push-banner')).toHaveCount(0)
    expect(await gmPage.evaluate(() => localStorage.getItem('mestral.push.dispensado'))).toBe('1')
  })

  test('AC-448: faixa NP-05 na campanha quando a re-sincronização do boot falha; [Reativar] assina de novo', async ({ gmPage, state }) => {
    test.setTimeout(90_000)
    await stubPush(gmPage, { permission: 'granted' })
    await gmPage.addInitScript(() => {
      localStorage.setItem('mestral.push.id', 'ps-faixa')
      localStorage.setItem('mestral.push.ativou', '1')
    })
    const api = await criarApiPush({ falhaPost: 500 }).instalar(gmPage)
    await gotoRetry(gmPage, `/c/${state.campaignId}/mesa`)
    await dismissSplash(gmPage)
    const faixa = gmPage.locator('[data-banner="push-reativar"]')
    await expect(faixa).toBeVisible({ timeout: 20_000 })
    await expect(faixa).toContainText('Este aparelho parou de receber avisos.')
    await expect(faixa).toHaveAttribute('role', 'status')
    await expect(gmPage.getByRole('button', { name: 'Reativar avisos neste aparelho' })).toBeVisible()
    await expect(gmPage.getByRole('button', { name: 'Fechar aviso' })).toBeVisible()

    api.falhaPost = 0
    await gmPage.getByRole('button', { name: 'Reativar avisos neste aparelho' }).click()
    await expect(faixa).toHaveCount(0, { timeout: 20_000 })
    await expect(gmPage.locator('[data-banner="push-reativado"]')).toContainText('Avisos reativados neste aparelho.')
    /* REV35-04: o botão focado sumiu com a faixa — o foco vai ao conteúdo, nunca ao body */
    await expect.poll(async () => gmPage.evaluate(() => document.activeElement && document.activeElement.tagName)).not.toBe('BODY')
    const post = api.chamadas.find((c) => c.metodo === 'POST' && c.caminho === '/api/push/subscriptions')
    expect(post).toBeTruthy()
  })

  test('AC-451: [Sair] com mestral.push.id envia { pushId } no logout e limpa as chaves depois do 204', async ({ browser, request, state }, testInfo) => {
    test.setTimeout(90_000)
    const conta = await criarContaVerificada(request, state, { email: `push-logout-${Date.now()}@e2e.local`, name: 'Conta Push' })
    const vp = testInfo.project.use.viewport
    const ctx = await browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block', viewport: vp, isMobile: testInfo.project.name.startsWith('mobile'), hasTouch: testInfo.project.name.startsWith('mobile') })
    await ctx.addCookies([{ name: 'mestral_sid', value: conta.cookie.split('=')[1], url: state.baseURL }])
    const p = await ctx.newPage()
    let corpoLogout = null
    try {
      await stubPush(p, { permission: 'granted', endpoint: ENDPOINT_FIXO, comAssinatura: true })
      await p.addInitScript(() => {
        localStorage.setItem('mestral.push.id', 'ps-logout')
        localStorage.setItem('mestral.push.ativou', '1')
        localStorage.setItem('mestral.push.dispensado', '1')
        localStorage.setItem('mestral.push.visto.PM-1', '1')
        localStorage.setItem('mestral.push.pendenteRemocao', 'ps-velho')
      })
      const api = await criarApiPush({ prefs: { convites: true, vez: true, sessao: true }, itens: [{ id: 'ps-logout', endpoint: ENDPOINT_FIXO, revogado: false }], seq: 1 }).instalar(p)
      await p.route('**/api/auth/logout', async (route) => {
        corpoLogout = route.request().postData()
        await route.continue()
      })
      await gotoRetry(p, '/conta')
      await dismissSplash(p)
      await expect(blocoNotif(p)).toHaveAttribute('data-variante', 'B', { timeout: 20_000 })

      await p.getByRole('button', { name: /^Sair$/ }).click()
      await expect(p).toHaveURL(/\/entrar\?motivo=saiu/, { timeout: 20_000 })
      expect(JSON.parse(corpoLogout)).toEqual({ pushId: 'ps-logout' })
      const depois = await p.evaluate(() => ({
        chaves: Object.keys(localStorage).filter((k) => k.startsWith('mestral.push.')),
        unsub: window.__pushStub.chamadas.unsubscribe,
      }))
      expect(depois.chaves).toEqual([])
      expect(depois.unsub).toBe(1)
      /* nenhum DELETE desta assinatura depois do 204 (o servidor já revogou na mesma requisição) */
      expect(api.chamadas.filter((c) => c.metodo === 'DELETE' && c.caminho.includes('ps-logout'))).toEqual([])
    } finally {
      await ctx.close()
    }
  })
})

/* =====================================================================
   FIX-PU5 · REV35-08 — boot (AC-449/AC-450), 429 (AC-431), 401 (AC-432),
   B com prefs:null reaberto (AC-414) e religar em /conta (§5.2.1 passo 6).
   ===================================================================== */
test.describe('PU5 · FIX-PU5 (REV35-08): boot, 429, 401, prefs null e religar', () => {
  test('AC-449/AC-450 (boot C): ativou=1 sem mestral.push.id — 0 chamadas a /api/push/* e 0 subscribe', async ({ gmPage, state }) => {
    test.setTimeout(90_000)
    await stubPush(gmPage, { permission: 'granted', comAssinatura: false })
    await gmPage.addInitScript(() => {
      localStorage.setItem('mestral.push.ativou', '1')
      localStorage.removeItem('mestral.push.id')
    })
    const api = await criarApiPush().instalar(gmPage)
    await gotoRetry(gmPage, `/c/${state.campaignId}/mesa`)
    await dismissSplash(gmPage)
    await gmPage.waitForTimeout(2500)
    const stub = await gmPage.evaluate(() => window.__pushStub.chamadas)
    expect(stub.requestPermission).toBe(0)
    expect(stub.subscribe).toBe(0)
    /* estado C legítimo: o boot não consulta nem escreve /api/push/* */
    expect(api.chamadas.filter((c) => c.caminho.startsWith('/api/push/'))).toEqual([])
  })

  test('AC-450 (boot revogado): id em itens com revogado:true — limpa chaves, unsubscribe 1 e 0 POST', async ({ gmPage, state }) => {
    test.setTimeout(90_000)
    await stubPush(gmPage, { permission: 'granted', comAssinatura: true })
    await gmPage.addInitScript(() => {
      localStorage.setItem('mestral.push.id', 'ps-rev')
      localStorage.setItem('mestral.push.ativou', '1')
    })
    const api = await criarApiPush({ itens: [{ id: 'ps-rev', endpoint: ENDPOINT_FIXO, revogado: true }], seq: 1 }).instalar(gmPage)
    await gotoRetry(gmPage, `/c/${state.campaignId}/mesa`)
    await dismissSplash(gmPage)
    await expect.poll(async () => gmPage.evaluate(() => localStorage.getItem('mestral.push.id')), { timeout: 20_000 }).toBeNull()
    const depois = await gmPage.evaluate(() => ({ ativou: localStorage.getItem('mestral.push.ativou'), unsub: window.__pushStub.chamadas.unsubscribe }))
    expect(depois.ativou).toBeNull()
    expect(depois.unsub).toBe(1)
    expect(api.chamadas.some((c) => c.metodo === 'GET' && c.caminho === '/api/push/status')).toBe(true)
    expect(api.chamadas.filter((c) => c.metodo === 'POST')).toEqual([])
  })

  test('AC-449 (boot reparo): getSubscription() nula — 1 subscribe + 1 POST e 0 requestPermission', async ({ gmPage, state }) => {
    test.setTimeout(90_000)
    await stubPush(gmPage, { permission: 'granted', comAssinatura: false })
    await gmPage.addInitScript(() => {
      localStorage.setItem('mestral.push.id', 'ps-ok')
      localStorage.setItem('mestral.push.ativou', '1')
    })
    const api = await criarApiPush({ itens: [{ id: 'ps-ok', endpoint: ENDPOINT_FIXO, revogado: false }], seq: 1 }).instalar(gmPage)
    await gotoRetry(gmPage, `/c/${state.campaignId}/mesa`)
    await dismissSplash(gmPage)
    await expect.poll(async () => api.chamadas.filter((c) => c.metodo === 'POST' && c.caminho === '/api/push/subscriptions').length, { timeout: 20_000 }).toBe(1)
    const stub = await gmPage.evaluate(() => window.__pushStub.chamadas)
    expect(stub.requestPermission).toBe(0)
    expect(stub.subscribe).toBe(1)
    await expect.poll(async () => gmPage.evaluate(() => localStorage.getItem('mestral.push.id'))).toBe('ps-ok')
    expect(api.chamadas.some((c) => c.caminho === '/api/push/prefs')).toBe(false)
  })

  test('AC-431: 429 com Retry-After no PUT de um tipo — alerta fora do role=status e 3 tipos + mestre indisponíveis na contagem', async ({ gmPage }) => {
    test.setTimeout(90_000)
    await stubPush(gmPage, { permission: 'granted', comAssinatura: true })
    await gmPage.addInitScript(() => {
      localStorage.setItem('mestral.push.id', 'ps-1')
      localStorage.setItem('mestral.push.ativou', '1')
    })
    const api = await criarApiPush({ prefs: { convites: true, vez: true, sessao: true }, itens: [{ id: 'ps-1', endpoint: ENDPOINT_FIXO, revogado: false }], seq: 1 }).instalar(gmPage)
    await gotoRetry(gmPage, '/conta')
    await dismissSplash(gmPage)
    const bloco = blocoNotif(gmPage)
    await expect(bloco).toHaveAttribute('data-variante', 'B', { timeout: 20_000 })
    api.falhaPut = 429
    api.falhaPutRetry = 30
    const tipos = bloco.locator('.push-tipo__btn')
    await tipos.nth(0).click()
    await expect(bloco.locator('.ms-alerta[role="alert"]')).toContainText('Muitas tentativas. Aguarde 30 s e tente de novo.')
    for (let i = 0; i < 3; i += 1) await expect(tipos.nth(i)).toBeDisabled()
    await expect(gmPage.locator('#conta-notif-mestre')).toHaveAttribute('aria-disabled', 'true')
    /* AC-431: o 429 nunca aparece no role=status */
    await expect(bloco.locator('#conta-notif-feedback')).toHaveText('')
    await expect(bloco.locator('#conta-notif-feedback')).not.toContainText('Muitas tentativas')
  })

  test('AC-432: 401 em /api/push/status — o bloco não cria alerta próprio (fluxo global de sessão cuida)', async ({ gmPage }) => {
    test.setTimeout(60_000)
    await stubPush(gmPage, { permission: 'default' })
    await criarApiPush({ falhaStatus: 401 }).instalar(gmPage)
    await gotoRetry(gmPage, '/conta')
    await dismissSplash(gmPage)
    await gmPage.waitForTimeout(2000)
    await expect(gmPage.getByText('Não consegui abrir suas notificações')).toHaveCount(0)
    await expect(gmPage.locator('#conta-notificacoes [role="alert"]')).toHaveCount(0)
  })

  test('AC-414 (REV35-06): B com prefs:null reaberto em /conta mostra o alerta e [Tentar de novo] salva os 3 tipos', async ({ gmPage }) => {
    test.setTimeout(90_000)
    await stubPush(gmPage, { permission: 'granted', comAssinatura: true })
    await gmPage.addInitScript(() => {
      localStorage.setItem('mestral.push.id', 'ps-1')
      localStorage.setItem('mestral.push.ativou', '1')
    })
    const api = await criarApiPush({ prefs: null, itens: [{ id: 'ps-1', endpoint: ENDPOINT_FIXO, revogado: false }], seq: 1 }).instalar(gmPage)
    await gotoRetry(gmPage, '/conta')
    await dismissSplash(gmPage)
    const bloco = blocoNotif(gmPage)
    await expect(bloco).toHaveAttribute('data-variante', 'B', { timeout: 20_000 })
    await expect(bloco.locator('.ms-alerta[role="alert"]')).toContainText('Os avisos foram ativados, mas não consegui salvar o que você quer receber.')
    const tipos = bloco.locator('.push-tipo__btn')
    for (let i = 0; i < 3; i += 1) await expect(tipos.nth(i)).toBeDisabled()
    await bloco.getByRole('button', { name: 'Tentar de novo' }).click()
    await expect(tipos.nth(0)).toBeEnabled({ timeout: 20_000 })
    await expect(bloco.locator('.ms-alerta[role="alert"]')).toHaveCount(0)
    await expect(tipos.nth(0)).toHaveAttribute('aria-checked', 'true')
    const put = api.chamadas.find((c) => c.metodo === 'PUT' && c.caminho === '/api/push/prefs')
    expect(put.corpo).toEqual({ convites: true, vez: true, sessao: true })
  })

  test('AC-449/§5.2.1 passo 6 (REV35-07): reparo do boot falhou e a conta abre /conta — «Não consegui religar…» + [Tentar de novo] religa', async ({ gmPage }) => {
    test.setTimeout(90_000)
    await stubPush(gmPage, { permission: 'granted', comAssinatura: false })
    await gmPage.addInitScript(() => {
      localStorage.setItem('mestral.push.id', 'ps-sumiu')
      localStorage.setItem('mestral.push.ativou', '1')
    })
    const api = await criarApiPush({ prefs: { convites: true, vez: true, sessao: true }, falhaPost: 500 }).instalar(gmPage)
    await gotoRetry(gmPage, '/conta')
    await dismissSplash(gmPage)
    const bloco = blocoNotif(gmPage)
    await expect(bloco).toHaveAttribute('data-variante', 'C', { timeout: 20_000 })
    await expect(bloco.locator('.ms-alerta[role="alert"]')).toContainText('Não consegui religar os avisos deste aparelho. Tente de novo.')
    api.falhaPost = 0
    await bloco.getByRole('button', { name: 'Tentar de novo' }).click()
    await expect(bloco).toHaveAttribute('data-variante', 'B', { timeout: 20_000 })
    await expect(bloco.locator('.ms-alerta[role="alert"]')).toHaveCount(0)
    await expect(bloco.locator('.push-tipo__btn').nth(0)).toBeEnabled()
  })

  test('AC-418 (REV35-02): [Desativar nos outros aparelhos] — a linha C78 some e o foco fica no bloco (switch mestre)', async ({ gmPage }) => {
    test.setTimeout(90_000)
    await stubPush(gmPage, { permission: 'granted', comAssinatura: true })
    await gmPage.addInitScript(() => {
      localStorage.setItem('mestral.push.id', 'ps-1')
      localStorage.setItem('mestral.push.ativou', '1')
    })
    const api = await criarApiPush({
      prefs: { convites: true, vez: true, sessao: true },
      itens: [
        { id: 'ps-1', endpoint: ENDPOINT_FIXO, revogado: false },
        { id: 'ps-2', endpoint: 'https://fcm.googleapis.com/fcm/send/e2e-push-outro', revogado: false },
      ],
      seq: 2,
    }).instalar(gmPage)
    await gotoRetry(gmPage, '/conta')
    await dismissSplash(gmPage)
    const bloco = blocoNotif(gmPage)
    await expect(bloco).toHaveAttribute('data-variante', 'B', { timeout: 20_000 })
    const btn = bloco.getByRole('button', { name: 'Desativar avisos nos outros aparelhos' })
    await expect(btn).toBeVisible()
    await btn.focus()
    await btn.click()
    await expect(bloco.locator('.push-outros')).toHaveCount(0, { timeout: 20_000 })
    await expect.poll(async () => gmPage.evaluate(() => document.activeElement && document.activeElement.id), { timeout: 20_000 }).toBe('conta-notif-mestre')
    expect(await gmPage.evaluate(() => document.activeElement === document.body)).toBe(false)
    const revoke = api.chamadas.find((c) => c.metodo === 'POST' && c.caminho === '/api/push/subscriptions/revoke-others')
    expect(revoke.corpo).toEqual({ keep: 'ps-1' })
  })

  test('AC-414/AC-427 (REV35-03): banner com PUT /prefs falhando — alerta com [Tentar de novo] e o foco vai ao conteúdo (nunca ao body)', async ({ playerPage, request, state }) => {
    test.setTimeout(120_000)
    test.skip(!state.characterId, 'ficha não semeada')
    const H = { cookie: state.gm.cookie, 'content-type': 'application/json', origin: state.baseURL }
    await request.post(`${state.baseURL}/api/campaigns/${state.campaignId}/combat/end`, { headers: H, data: {} }).catch(() => {})
    const ini = await request.post(`${state.baseURL}/api/campaigns/${state.campaignId}/combat/from-sheets`, {
      headers: H, data: { title: 'Combate push prefs-falhou', characterIds: [state.characterId], requestId: 'e2e-push-prefsf-' + Date.now() },
    })
    expect([200, 201], await ini.text()).toContain(ini.status())
    try {
      await stubPush(playerPage, { permission: 'default', reply: 'granted' })
      const api = await criarApiPush({ falhaPut: 500 }).instalar(playerPage)
      await gotoRetry(playerPage, `/c/${state.campaignId}/combate`)
      await dismissSplash(playerPage)
      const banner = playerPage.locator('.push-banner[data-pm="PM-2"]')
      await expect(banner).toBeVisible({ timeout: 20_000 })
      const botao = banner.getByRole('button', { name: 'Ativar avisos neste aparelho' })
      await botao.focus()
      await botao.click()
      await expect(banner).toHaveCount(0, { timeout: 20_000 })
      await expect(playerPage.locator('.push-banner-erro[role="alert"]')).toContainText('Os avisos foram ativados, mas não consegui salvar o que você quer receber. Tente de novo.')
      await expect.poll(async () => playerPage.evaluate(() => document.activeElement && document.activeElement.tagName), { timeout: 20_000 }).toBe('H1')
      expect(await playerPage.evaluate(() => document.activeElement === document.body)).toBe(false)
      api.falhaPut = 0
      await playerPage.locator('.push-banner-erro[role="alert"]').getByRole('button', { name: 'Tentar de novo' }).click()
      await expect(playerPage.locator('.push-banner-erro[role="alert"]')).toHaveCount(0, { timeout: 20_000 })
      await expect(playerPage.locator('.push-banner-feedback')).toHaveText('Avisos ativados neste aparelho.')
    } finally {
      await request.post(`${state.baseURL}/api/campaigns/${state.campaignId}/combat/end`, { headers: H, data: {} }).catch(() => {})
    }
  })
})
