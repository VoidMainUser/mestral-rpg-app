import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

/* =====================================================================
   PU5 · push.js — unidade (sem navegador de verdade):
   Notification / PushManager / serviceWorker stubados, /api/push/* por fetch.
   ===================================================================== */

function resposta(status, body, headers = {}) {
  const h = { 'content-type': 'application/json' }
  for (const [k, v] of Object.entries(headers || {})) h[k.toLowerCase()] = String(v)
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (k) => (h[k.toLowerCase()] === undefined ? null : h[k.toLowerCase()]) },
    json: async () => body,
    text: async () => (body === null || body === undefined ? '' : JSON.stringify(body)),
  }
}

const VAPID = 'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U'

function criarAmbiente({ permission = 'default', reply = 'granted', assinaturaLocal = null, ua = 'Mozilla/5.0 (Windows NT 10.0) Chrome/140.0 Safari/537.36' } = {}) {
  const estado = { perm: permission, reply, sub: assinaturaLocal }
  const chamadas = { requestPermission: 0, subscribe: [], getSubscription: 0, unsubscribe: 0 }
  const reg = { pushManager: { getSubscription: null, subscribe: null } }

  function novaSub(endpoint = 'https://fcm.googleapis.com/fcm/send/cliente-1') {
    const obj = {
      endpoint,
      expirationTime: null,
      toJSON() { return { endpoint, expirationTime: null, keys: { p256dh: 'p256dh-cliente', auth: 'auth-cliente' } } },
      unsubscribe: vi.fn(async () => { chamadas.unsubscribe += 1; if (reg.pushManager._sub === obj) reg.pushManager._sub = null; return true }),
    }
    return obj
  }
  reg.pushManager._sub = assinaturaLocal
  reg.pushManager.getSubscription = vi.fn(async () => { chamadas.getSubscription += 1; return reg.pushManager._sub || null })
  reg.pushManager.subscribe = vi.fn(async (opcoes) => {
    chamadas.subscribe.push(opcoes)
    if (estado.falhaSubscribe) throw Object.assign(new Error('boom'), { name: 'NotAllowedError' })
    reg.pushManager._sub = novaSub()
    return reg.pushManager._sub
  })

  const rotas = { GET: {}, POST: {}, PUT: {}, DEL: {} }
  const fetchMock = vi.fn(async (url, init = {}) => {
    const metodo = String(init.method || 'GET').toUpperCase()
    const path = String(url).split('?')[0]
    const m = metodo === 'DELETE' ? 'DEL' : metodo
    const entrada = rotas[m] && rotas[m][path]
    if (!entrada) return resposta(404, { error: 'not_found' })
    const r = typeof entrada === 'function' ? await entrada(init) : entrada
    if (!r) return resposta(500, { error: 'internal_error' })
    return resposta(r.status, r.body === undefined ? (r.status === 204 ? null : {}) : r.body, r.headers || {})
  })

  class NotificationFake {
    static get permission() { return estado.perm }
    static requestPermission() { chamadas.requestPermission += 1; estado.perm = estado.reply; return Promise.resolve(estado.reply) }
  }
  const swOuvintes = {}
  const fakeSW = {
    ready: Promise.resolve(reg),
    addEventListener(tipo, cb) { (swOuvintes[tipo] ||= []).push(cb) },
    removeEventListener() {},
  }

  function instalar() {
    vi.stubGlobal('fetch', fetchMock)
    vi.stubGlobal('Notification', NotificationFake)
    vi.stubGlobal('PushManager', function PushManager() {})
    vi.stubGlobal('isSecureContext', true)
    Object.defineProperty(window.navigator, 'userAgent', { configurable: true, value: ua })
    Object.defineProperty(window.navigator, 'platform', { configurable: true, value: 'Win32' })
    Object.defineProperty(window.navigator, 'maxTouchPoints', { configurable: true, value: 0 })
    Object.defineProperty(window.navigator, 'serviceWorker', { configurable: true, value: fakeSW })
  }

  return { estado, chamadas, reg, rotas, fetchMock, instalar, novaSub, swOuvintes }
}

let P
let amb

async function preparar(opts) {
  amb = criarAmbiente(opts)
  amb.instalar()
  vi.resetModules()
  P = await import('../src/push.js')
  return amb
}

beforeEach(() => { localStorage.clear() })
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })

describe('suporte (R2) e chave VAPID', () => {
  it('detectarSuporte: ok no desktop com SW + PushManager + Notification; sem-suporte sem PushManager', async () => {
    await preparar()
    expect(P.detectarSuporte()).toBe('ok')
    expect(P.detectarSuporte(window.navigator, { isSecureContext: true })).toBe('sem-suporte')
  })

  it('contexto sem HTTPS → inseguro (variante E curta)', async () => {
    await preparar()
    expect(P.detectarSuporte(window.navigator, { isSecureContext: false })).toBe('inseguro')
  })

  it('iPhone fora do PWA → ios-sem-pwa; iPad com UA de computador (MacIntel + toque) também', async () => {
    await preparar({ ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15' })
    expect(P.detectarSuporte()).toBe('ios-sem-pwa')
    const navMac = { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605', platform: 'MacIntel', maxTouchPoints: 5 }
    expect(P.detectarSuporte(navMac, { isSecureContext: true, PushManager: function () {} })).toBe('ios-sem-pwa')
  })

  it('chaveParaBytes decodifica base64url (sem padding) em Uint8Array', async () => {
    await preparar()
    const bytes = P.chaveParaBytes(VAPID)
    expect(bytes).toBeInstanceOf(Uint8Array)
    expect(bytes.length).toBe(65)
    expect(bytes[0]).toBe(0x04)
  })
})

describe('ativar() — F-01/F-02 (A/C → B)', () => {
  it('happy path: requestPermission → subscribe(userVisibleOnly, applicationServerKey) → POST → PUT 3×true → grava id/ativou', async () => {
    await preparar()
    amb.rotas.POST['/api/push/subscriptions'] = { status: 201, body: { id: 'ps-1' } }
    amb.rotas.PUT['/api/push/prefs'] = (init) => ({ status: 200, body: { prefs: JSON.parse(init.body) } })

    const r = await P.ativar({ vapidPublicKey: VAPID })

    expect(r.resultado).toBe('ativo')
    expect(r.id).toBe('ps-1')
    expect(amb.chamadas.requestPermission).toBe(1)
    expect(amb.chamadas.subscribe).toHaveLength(1)
    expect(amb.chamadas.subscribe[0].userVisibleOnly).toBe(true)
    expect(Array.from(amb.chamadas.subscribe[0].applicationServerKey)).toEqual(Array.from(P.chaveParaBytes(VAPID)))
    const post = amb.fetchMock.mock.calls.find(([u, i]) => String(u) === '/api/push/subscriptions' && i.method === 'POST')
    expect(JSON.parse(post[1].body)).toEqual({ endpoint: 'https://fcm.googleapis.com/fcm/send/cliente-1', expirationTime: null, keys: { p256dh: 'p256dh-cliente', auth: 'auth-cliente' } })
    const put = amb.fetchMock.mock.calls.find(([u]) => String(u) === '/api/push/prefs')
    expect(JSON.parse(put[1].body)).toEqual({ convites: true, vez: true, sessao: true })
    expect(localStorage.getItem('mestral.push.id')).toBe('ps-1')
    expect(localStorage.getItem('mestral.push.ativou')).toBe('1')
  })

  it('banner com prefs:null envia só o tipo do momento true (PM-2 → vez)', async () => {
    await preparar()
    amb.rotas.POST['/api/push/subscriptions'] = { status: 201, body: { id: 'ps-2' } }
    amb.rotas.PUT['/api/push/prefs'] = (init) => ({ status: 200, body: { prefs: JSON.parse(init.body) } })
    const r = await P.ativar({ tipoDoMomento: 'vez', prefsAtuais: null, vapidPublicKey: VAPID })
    expect(r.resultado).toBe('ativo')
    const put = amb.fetchMock.mock.calls.find(([u]) => String(u) === '/api/push/prefs')
    expect(JSON.parse(put[1].body)).toEqual({ convites: false, vez: true, sessao: false })
  })

  it('banner com prefs existentes mantém e liga só o tipo do momento', async () => {
    await preparar()
    amb.rotas.POST['/api/push/subscriptions'] = { status: 200, body: { id: 'ps-3' } }
    amb.rotas.PUT['/api/push/prefs'] = (init) => ({ status: 200, body: { prefs: JSON.parse(init.body) } })
    await P.ativar({ tipoDoMomento: 'sessao', prefsAtuais: { convites: true, vez: false, sessao: false }, vapidPublicKey: VAPID })
    const put = amb.fetchMock.mock.calls.find(([u]) => String(u) === '/api/push/prefs')
    expect(JSON.parse(put[1].body)).toEqual({ convites: true, vez: false, sessao: true })
  })

  it('permissão negada no prompt → negado; nenhum subscribe/POST/PUT', async () => {
    await preparar({ reply: 'denied' })
    const r = await P.ativar({ vapidPublicKey: VAPID })
    expect(r.resultado).toBe('negado')
    expect(amb.chamadas.subscribe).toHaveLength(0)
    expect(amb.fetchMock).not.toHaveBeenCalled()
  })

  it('prompt fechado sem escolher → fechou; nada muda', async () => {
    await preparar({ reply: 'default' })
    const r = await P.ativar({ vapidPublicKey: VAPID })
    expect(r.resultado).toBe('fechou')
    expect(amb.chamadas.subscribe).toHaveLength(0)
    expect(localStorage.getItem('mestral.push.id')).toBeNull()
  })

  it('subscribe() rejeita → erro; nenhum POST/PUT', async () => {
    await preparar()
    amb.estado.falhaSubscribe = true
    const r = await P.ativar({ vapidPublicKey: VAPID })
    expect(r.resultado).toBe('erro')
    expect(amb.fetchMock).not.toHaveBeenCalled()
  })

  it('POST falha (500) depois do subscribe → desfaz com unsubscribe() e nada é gravado', async () => {
    await preparar()
    amb.rotas.POST['/api/push/subscriptions'] = { status: 500, body: { error: 'internal_error' } }
    const r = await P.ativar({ vapidPublicKey: VAPID })
    expect(r.resultado).toBe('erro')
    expect(amb.chamadas.unsubscribe).toBe(1)
    expect(localStorage.getItem('mestral.push.id')).toBeNull()
    expect(localStorage.getItem('mestral.push.ativou')).toBeNull()
  })

  it('POST ok e PUT /prefs falha → prefs-falhou; id/ativou gravados, prefs segue null no servidor', async () => {
    await preparar()
    amb.rotas.POST['/api/push/subscriptions'] = { status: 201, body: { id: 'ps-4' } }
    amb.rotas.PUT['/api/push/prefs'] = { status: 500, body: { error: 'internal_error' } }
    const r = await P.ativar({ vapidPublicKey: VAPID })
    expect(r.resultado).toBe('prefs-falhou')
    expect(localStorage.getItem('mestral.push.id')).toBe('ps-4')
    expect(localStorage.getItem('mestral.push.ativou')).toBe('1')
  })

  it('estado C (permissão já granted) não chama requestPermission', async () => {
    await preparar({ permission: 'granted' })
    amb.rotas.POST['/api/push/subscriptions'] = { status: 201, body: { id: 'ps-5' } }
    amb.rotas.PUT['/api/push/prefs'] = { status: 200, body: { prefs: { convites: true, vez: true, sessao: true } } }
    const r = await P.ativar({ vapidPublicKey: VAPID })
    expect(r.resultado).toBe('ativo')
    expect(amb.chamadas.requestPermission).toBe(0)
  })

  it('vapidPublicKey ausente → indisponivel (sem prompt)', async () => {
    await preparar()
    const r = await P.ativar({ vapidPublicKey: null })
    expect(r.resultado).toBe('indisponivel')
    expect(amb.chamadas.requestPermission).toBe(0)
  })
})

describe('desativarEste() / desativarOutros() / pendência (F-05/F-06)', () => {
  it('B → C online: unsubscribe + DELETE /subscriptions/:id; apaga id, mantém ativou; prefs intactas', async () => {
    await preparar({ permission: 'granted' })
    localStorage.setItem('mestral.push.id', 'ps-9')
    localStorage.setItem('mestral.push.ativou', '1')
    amb.reg.pushManager._sub = amb.novaSub()
    amb.rotas.DEL['/api/push/subscriptions/ps-9'] = { status: 204 }

    const r = await P.desativarEste()
    expect(r).toMatchObject({ resultado: 'ok', pendente: false })
    expect(amb.chamadas.unsubscribe).toBe(1)
    expect(localStorage.getItem('mestral.push.id')).toBeNull()
    expect(localStorage.getItem('mestral.push.ativou')).toBe('1')
    expect(amb.fetchMock.mock.calls.some(([u]) => String(u) === '/api/push/prefs')).toBe(false)
  })

  it('DELETE offline → C na hora + pendenteRemocao; ao voltar a conexão reenvia e limpa', async () => {
    await preparar({ permission: 'granted' })
    localStorage.setItem('mestral.push.id', 'ps-10')
    amb.reg.pushManager._sub = amb.novaSub()
    amb.rotas.DEL['/api/push/subscriptions/ps-10'] = { status: 503, body: { error: 'internal_error' } }

    const r = await P.desativarEste()
    expect(r).toMatchObject({ resultado: 'ok', pendente: true })
    expect(localStorage.getItem('mestral.push.pendenteRemocao')).toBe('ps-10')

    amb.rotas.DEL['/api/push/subscriptions/ps-10'] = { status: 204 }
    expect(await P.processarPendencia()).toBe(true)
    expect(localStorage.getItem('mestral.push.pendenteRemocao')).toBeNull()
  })

  it('DELETE 404 → sucesso silencioso', async () => {
    await preparar({ permission: 'granted' })
    localStorage.setItem('mestral.push.id', 'ps-x')
    amb.rotas.DEL['/api/push/subscriptions/ps-x'] = { status: 404, body: { error: 'not_found' } }
    expect(await P.desativarEste()).toMatchObject({ resultado: 'ok', pendente: false })
  })

  it('desativarOutros manda { keep } e devolve a contagem', async () => {
    await preparar()
    amb.rotas.POST['/api/push/subscriptions/revoke-others'] = (init) => ({ status: 200, body: { revogadas: JSON.parse(init.body).keep ? 1 : 2 } })
    expect(await P.desativarOutros('ps-1')).toEqual({ revogadas: 1 })
    expect(await P.desativarOutros(null)).toEqual({ revogadas: 2 })
  })

  it('REV35-05: DELETE 429 guarda mestral.push.pendenteRemocao (o id não some) e processarPendencia reenvia', async () => {
    await preparar({ permission: 'granted' })
    localStorage.setItem('mestral.push.id', 'ps-429')
    amb.reg.pushManager._sub = amb.novaSub()
    amb.rotas.DEL['/api/push/subscriptions/ps-429'] = { status: 429, headers: { 'retry-after': '30' }, body: { error: 'too_many_requests' } }

    const r = await P.desativarEste()
    expect(r).toMatchObject({ resultado: 'rate', pendente: true })
    expect(r.erro.retryAfter).toBe(30)
    expect(localStorage.getItem('mestral.push.id')).toBeNull()
    expect(localStorage.getItem('mestral.push.pendenteRemocao')).toBe('ps-429')

    amb.rotas.DEL['/api/push/subscriptions/ps-429'] = { status: 204 }
    expect(await P.processarPendencia()).toBe(true)
    expect(localStorage.getItem('mestral.push.pendenteRemocao')).toBeNull()
  })
})

describe('sincronizar() — reparo silencioso do boot (F-08/F-14, PU-58/59)', () => {
  it('nunca ativou → nada (0 subscribe/POST/PUT)', async () => {
    await preparar({ permission: 'granted' })
    const r = await P.sincronizar()
    expect(r.resultado).toBe('nunca-ativou')
    expect(amb.chamadas.subscribe).toHaveLength(0)
    expect(amb.fetchMock).not.toHaveBeenCalled()
  })

  it('ativou=1 mas sem mestral.push.id (estado C legítimo) → nada', async () => {
    await preparar({ permission: 'granted' })
    localStorage.setItem('mestral.push.ativou', '1')
    const r = await P.sincronizar()
    expect(r.resultado).toBe('sem-id')
    expect(amb.chamadas.subscribe).toHaveLength(0)
    expect(amb.fetchMock).not.toHaveBeenCalled()
  })

  it('permissão default → sem-permissao (não pede)', async () => {
    await preparar({ permission: 'default' })
    localStorage.setItem('mestral.push.ativou', '1')
    localStorage.setItem('mestral.push.id', 'ps-1')
    expect((await P.sincronizar()).resultado).toBe('sem-permissao')
    expect(amb.chamadas.requestPermission).toBe(0)
  })

  it('id local em itens com revogado:true → unsubscribe local, apaga id e ativou, mantém dispensado, NÃO re-assina', async () => {
    await preparar({ permission: 'granted' })
    localStorage.setItem('mestral.push.ativou', '1')
    localStorage.setItem('mestral.push.id', 'ps-rev')
    localStorage.setItem('mestral.push.dispensado', '1')
    amb.reg.pushManager._sub = amb.novaSub()
    amb.rotas.GET['/api/push/status'] = { status: 200, body: { configurado: true, vapidPublicKey: VAPID, prefs: null, aparelhos: { total: 1, itens: [{ id: 'ps-rev', revogado: true }] } } }

    const r = await P.sincronizar()
    expect(r.resultado).toBe('revogado')
    expect(amb.chamadas.unsubscribe).toBe(1)
    expect(localStorage.getItem('mestral.push.id')).toBeNull()
    expect(localStorage.getItem('mestral.push.ativou')).toBeNull()
    expect(localStorage.getItem('mestral.push.dispensado')).toBe('1')
    expect(amb.chamadas.subscribe).toHaveLength(0)
    expect(amb.fetchMock.mock.calls.some(([u, i]) => String(u) === '/api/push/subscriptions' && i.method === 'POST')).toBe(false)
  })

  it('id local in itens revogado:false + assinatura local presente → saudável, nada muda', async () => {
    await preparar({ permission: 'granted' })
    localStorage.setItem('mestral.push.ativou', '1')
    localStorage.setItem('mestral.push.id', 'ps-ok')
    amb.reg.pushManager._sub = amb.novaSub()
    amb.rotas.GET['/api/push/status'] = { status: 200, body: { configurado: true, vapidPublicKey: VAPID, prefs: null, aparelhos: { total: 1, itens: [{ id: 'ps-ok', revogado: false }] } } }
    expect((await P.sincronizar()).resultado).toBe('saudavel')
    expect(amb.chamadas.subscribe).toHaveLength(0)
  })

  it('id local revogado:false e getSubscription() nula → subscribe + POST (sem requestPermission) e grava o novo id', async () => {
    await preparar({ permission: 'granted' })
    localStorage.setItem('mestral.push.ativou', '1')
    localStorage.setItem('mestral.push.id', 'ps-ok')
    amb.rotas.GET['/api/push/status'] = { status: 200, body: { configurado: true, vapidPublicKey: VAPID, prefs: null, aparelhos: { total: 1, itens: [{ id: 'ps-ok', revogado: false }] } } }
    amb.rotas.POST['/api/push/subscriptions'] = { status: 201, body: { id: 'ps-nova' } }

    expect((await P.sincronizar()).resultado).toBe('reparado')
    expect(amb.chamadas.requestPermission).toBe(0)
    expect(amb.chamadas.subscribe).toHaveLength(1)
    expect(localStorage.getItem('mestral.push.id')).toBe('ps-nova')
  })

  it('id local ausente de itens (410/404 do serviço) com assinatura local → re-POST (upsert) e grava o id devolvido', async () => {
    await preparar({ permission: 'granted' })
    localStorage.setItem('mestral.push.ativou', '1')
    localStorage.setItem('mestral.push.id', 'ps-sumiu')
    amb.reg.pushManager._sub = amb.novaSub()
    amb.rotas.GET['/api/push/status'] = { status: 200, body: { configurado: true, vapidPublicKey: VAPID, prefs: null, aparelhos: { total: 0, itens: [] } } }
    amb.rotas.POST['/api/push/subscriptions'] = { status: 200, body: { id: 'ps-reupsert' } }

    expect((await P.sincronizar()).resultado).toBe('reparado')
    expect(amb.chamadas.subscribe).toHaveLength(0)
    expect(localStorage.getItem('mestral.push.id')).toBe('ps-reupsert')
    expect(amb.fetchMock.mock.calls.some(([u]) => String(u) === '/api/push/prefs')).toBe(false)
  })

  it('falha no reparo → faixa «parou de receber» (NP-05)', async () => {
    await preparar({ permission: 'granted' })
    localStorage.setItem('mestral.push.ativou', '1')
    localStorage.setItem('mestral.push.id', 'ps-sumiu')
    amb.rotas.GET['/api/push/status'] = { status: 200, body: { configurado: true, vapidPublicKey: VAPID, prefs: null, aparelhos: { total: 0, itens: [] } } }
    amb.rotas.POST['/api/push/subscriptions'] = { status: 500, body: { error: 'internal_error' } }

    expect((await P.sincronizar()).resultado).toBe('erro')
    expect(P.lerFaixaPush()).toBe('parou')
  })

  it('configurado:false → indisponivel (nada é assinado)', async () => {
    await preparar({ permission: 'granted' })
    localStorage.setItem('mestral.push.ativou', '1')
    localStorage.setItem('mestral.push.id', 'ps-1')
    amb.rotas.GET['/api/push/status'] = { status: 200, body: { configurado: false, vapidPublicKey: null, prefs: null, aparelhos: { total: 0, itens: [] } } }
    expect((await P.sincronizar()).resultado).toBe('indisponivel')
    expect(amb.chamadas.subscribe).toHaveLength(0)
  })

  it('reativar() pela faixa assina + POST e limpa a faixa', async () => {
    await preparar({ permission: 'granted' })
    localStorage.setItem('mestral.push.ativou', '1')
    localStorage.setItem('mestral.push.id', 'ps-sumiu')
    amb.rotas.GET['/api/push/status'] = { status: 200, body: { configurado: true, vapidPublicKey: VAPID, prefs: null, aparelhos: { total: 0, itens: [] } } }
    amb.rotas.POST['/api/push/subscriptions'] = { status: 500, body: { error: 'internal_error' } }
    await P.sincronizar()
    expect(P.lerFaixaPush()).toBe('parou')

    amb.rotas.POST['/api/push/subscriptions'] = { status: 201, body: { id: 'ps-voltou' } }
    const r = await P.reativar()
    expect(r.resultado).toBe('reativado')
    expect(P.lerFaixaPush()).toBeNull()
    expect(localStorage.getItem('mestral.push.id')).toBe('ps-voltou')
  })
})

describe('limparPushLocal() — F-13 (logout/exclusão depois do 2xx)', () => {
  it('desassina e apaga id, ativou, dispensado, visto.PM-1..3 e pendenteRemocao', async () => {
    await preparar({ permission: 'granted' })
    amb.reg.pushManager._sub = amb.novaSub()
    for (const [k, v] of Object.entries({ 'mestral.push.id': 'ps-1', 'mestral.push.ativou': '1', 'mestral.push.dispensado': '1', 'mestral.push.visto.PM-1': '1', 'mestral.push.visto.PM-2': '1', 'mestral.push.visto.PM-3': '1', 'mestral.push.pendenteRemocao': 'ps-2' })) localStorage.setItem(k, v)

    await P.limparPushLocal({ desinscrever: true })
    expect(amb.chamadas.unsubscribe).toBe(1)
    for (const k of ['mestral.push.id', 'mestral.push.ativou', 'mestral.push.dispensado', 'mestral.push.visto.PM-1', 'mestral.push.visto.PM-2', 'mestral.push.visto.PM-3', 'mestral.push.pendenteRemocao']) {
      expect(localStorage.getItem(k), k).toBeNull()
    }
    expect(amb.fetchMock).not.toHaveBeenCalled()
  })

  it('REV35-16: libera o lock do boot — entrar de novo com a mesma conta na mesma aba re-sincroniza', async () => {
    await preparar({ permission: 'granted' })
    localStorage.setItem('mestral.push.ativou', '1')
    localStorage.setItem('mestral.push.id', 'ps-1')
    amb.reg.pushManager._sub = amb.novaSub()
    amb.rotas.GET['/api/push/status'] = { status: 200, body: { configurado: true, vapidPublicKey: VAPID, prefs: null, aparelhos: { total: 1, itens: [{ id: 'ps-1', revogado: false }] } } }
    const gets = () => amb.fetchMock.mock.calls.filter(([u]) => String(u) === '/api/push/status').length

    P.iniciarPush('u-1')
    await new Promise((r) => setTimeout(r, 20))
    expect(gets()).toBe(1)
    P.iniciarPush('u-1')
    await new Promise((r) => setTimeout(r, 20))
    expect(gets()).toBe(1) /* lock por boot: a mesma conta não re-sincroniza */

    await P.limparPushLocal({ desinscrever: false })
    localStorage.setItem('mestral.push.ativou', '1')
    localStorage.setItem('mestral.push.id', 'ps-1')
    amb.reg.pushManager._sub = amb.novaSub()
    P.iniciarPush('u-1')
    await new Promise((r) => setTimeout(r, 20))
    expect(gets()).toBe(2)
  })

  /* FIX-R3(A): `navigator.serviceWorker.ready` nunca resolve com o SW bloqueado
     (`serviceWorkers: 'block'` no e2e) ou sem registro — o logout ficava preso. */
  it('FIX-R3(A): ready que nunca resolve + sem registro — limparPushLocal termina no teto e apaga as chaves', async () => {
    await preparar({ permission: 'granted' })
    Object.defineProperty(window.navigator, 'serviceWorker', {
      configurable: true,
      value: { ready: new Promise(() => {}), getRegistration: async () => undefined, addEventListener() {}, removeEventListener() {} },
    })
    localStorage.setItem('mestral.push.id', 'ps-1')
    localStorage.setItem('mestral.push.ativou', '1')
    const t0 = Date.now()
    await P.limparPushLocal({ desinscrever: true })
    expect(Date.now() - t0).toBeLessThan(1500)
    expect(localStorage.getItem('mestral.push.id')).toBeNull()
    expect(localStorage.getItem('mestral.push.ativou')).toBeNull()
  })

  it('FIX-R3(A): obterAssinatura devolve null sem SW registrado (não espera ready indefinidamente)', async () => {
    await preparar({ permission: 'granted' })
    Object.defineProperty(window.navigator, 'serviceWorker', {
      configurable: true,
      value: { ready: new Promise(() => {}), getRegistration: async () => undefined },
    })
    const t0 = Date.now()
    expect(await P.obterAssinatura(30)).toBeNull()
    expect(Date.now() - t0).toBeLessThan(1000)
  })

  it('FIX-R3(A): navegador sem navigator.serviceWorker — limparPushLocal termina na hora', async () => {
    await preparar({ permission: 'granted' })
    Object.defineProperty(window.navigator, 'serviceWorker', { configurable: true, value: undefined })
    localStorage.setItem('mestral.push.id', 'ps-1')
    await P.limparPushLocal({ desinscrever: true })
    expect(localStorage.getItem('mestral.push.id')).toBeNull()
  })
})

describe('REV35-01 · fallback do notificationclick: mensagem NAVEGAR do SW', () => {
  it('iniciarPush escuta { type: NAVEGAR, url } e navega o roteador (e ignora URL externa/protocol-relative)', async () => {
    await preparar({ permission: 'granted' })
    const navegou = []
    const ouvir = (ev) => navegou.push(ev.detail && ev.detail.url)
    window.addEventListener('mestral:navegar', ouvir)
    try {
      P.iniciarPush('u-nav')
      expect(amb.swOuvintes.message).toHaveLength(1)
      amb.swOuvintes.message[0]({ data: { type: 'NAVEGAR', url: '/c/cr/combate' } })
      expect(window.location.pathname).toBe('/c/cr/combate')
      expect(navegou).toEqual(['/c/cr/combate'])

      amb.swOuvintes.message[0]({ data: { type: 'NAVEGAR', url: '//outro.host/x' } })
      amb.swOuvintes.message[0]({ data: { type: 'NAVEGAR', url: 'https://outro.host/x' } })
      amb.swOuvintes.message[0]({ data: null })
      expect(window.location.pathname).toBe('/c/cr/combate')
      expect(navegou).toHaveLength(1)
    } finally {
      window.removeEventListener('mestral:navegar', ouvir)
    }
  })

  it('PUSH_RESUBSCRITO continua gravando o id novo', async () => {
    await preparar({ permission: 'granted' })
    P.iniciarPush('u-resub')
    amb.swOuvintes.message[0]({ data: { type: 'PUSH_RESUBSCRITO', id: 'ps-novo' } })
    expect(localStorage.getItem('mestral.push.id')).toBe('ps-novo')
  })
})
