import { describe, it, expect, vi } from 'vitest'
import vm from 'node:vm'
import { readFileSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

/* =====================================================================
   SW push/notificationclick/pushsubscriptionchange — unidade do handler
   (o template rodado num sandbox com `self` falso, como o navegador faria).
   ===================================================================== */

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ORIGEM = 'https://mestral-rpg.com.br'
const VAPID = 'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U'

function carregarSW({ janelas = [], fetchImpl = null, mostradaRejeita = false } = {}) {
  const template = readFileSync(resolve(WEB, 'sw', 'sw-template.js'), 'utf8')
  const codigo = template.replace('__VERSION__', 'abc123abc123').replace('__PRECACHE__', JSON.stringify(['/', '/index.html']))
  const ouvintes = {}
  const mostradas = []
  const abertas = []
  const fetchMock = vi.fn(fetchImpl || (async () => ({ ok: false, status: 404, json: async () => null })))

  const self = {
    location: { origin: ORIGEM },
    addEventListener: (tipo, cb) => { (ouvintes[tipo] ||= []).push(cb) },
    skipWaiting: vi.fn(),
    registration: {
      showNotification: vi.fn(async (titulo, opcoes) => {
        if (mostradaRejeita) throw new Error('NotAllowedError')
        mostradas.push({ titulo, opcoes })
      }),
      pushManager: { subscribe: vi.fn(async (opcoes) => ({ toJSON: () => ({ endpoint: 'https://fcm.googleapis.com/fcm/send/novo', expirationTime: null, keys: { p256dh: 'p256dh-novo', auth: 'auth-novo' } }), opcoes })) },
    },
    clients: {
      matchAll: vi.fn(async () => janelas),
      openWindow: vi.fn(async (u) => { abertas.push(u); return null }),
      claim: vi.fn(),
    },
  }
  const sandbox = { self, fetch: fetchMock, URL, JSON, Promise, console, setTimeout, clearTimeout, Response }
  vm.runInNewContext(codigo, sandbox)

  function disparar(tipo, ev) {
    const esperas = []
    const evento = { ...ev, waitUntil: (p) => { esperas.push(p) } }
    for (const cb of ouvintes[tipo] || []) cb(evento)
    return Promise.all(esperas)
  }
  return { ouvintes, mostradas, abertas, fetchMock, self, disparar }
}

describe('SW — payloads de push (AC-434/AC-435)', () => {
  it("registra 'push', 'notificationclick' e 'pushsubscriptionchange' sem quebrar install/activate/message/fetch", () => {
    const sw = carregarSW()
    expect(sw.ouvintes.push).toBeTruthy()
    expect(sw.ouvintes.notificationclick).toBeTruthy()
    expect(sw.ouvintes.pushsubscriptionchange).toBeTruthy()
    expect(sw.ouvintes.install).toBeTruthy()
    expect(sw.ouvintes.activate).toBeTruthy()
    expect(sw.ouvintes.fetch).toBeTruthy()
    expect(sw.ouvintes.message).toBeTruthy()
  })

  it('vez → showNotification(title, { body, icon, tag, data, renotify:false, requireInteraction:false, silent:false })', async () => {
    const sw = carregarSW()
    const payload = {
      title: 'É sua vez em «Crônicas do Vale»',
      body: 'Lira · rodada 3',
      tag: 'vez-cr',
      icon: '/icons/icon-192.png',
      data: { url: '/c/cr/combate', tipo: 'vez', campanhaId: 'cr' },
    }
    await sw.disparar('push', { data: { json: () => payload } })
    expect(sw.mostradas).toHaveLength(1)
    const { titulo, opcoes } = sw.mostradas[0]
    expect(titulo).toBe('É sua vez em «Crônicas do Vale»')
    expect(titulo.length).toBeLessThanOrEqual(60)
    expect(opcoes.body).toBe('Lira · rodada 3')
    expect(opcoes.body.length).toBeLessThanOrEqual(120)
    expect(opcoes.tag).toBe('vez-cr')
    expect(opcoes.icon).toBe('/icons/icon-192.png')
    expect(opcoes.data).toEqual({ url: '/c/cr/combate', tipo: 'vez', campanhaId: 'cr' })
    expect(opcoes.renotify).toBe(false)
    expect(opcoes.requireInteraction).toBe(false)
    expect(opcoes.silent).toBe(false)
  })

  it('os 4 payloads exibem title/body do servidor (sessao created/updated, convites, vez) e o icon cai no default', async () => {
    const sw = carregarSW()
    await sw.disparar('push', { data: { json: () => ({ title: 'Sessão marcada em «Crônicas do Vale»', body: 'A ponte quebrada · 12/01/2027', tag: 'sessao-cr-s1', data: { url: '/c/cr/caderno/sessoes' } }) } })
    await sw.disparar('push', { data: { json: () => ({ title: 'Sessão alterada em «Crônicas do Vale»', body: 'A ponte quebrada · 12/01/2027', tag: 'sessao-cr-s1', data: { url: '/c/cr/caderno/sessoes' } }) } })
    await sw.disparar('push', { data: { json: () => ({ title: 'Convite aceito em «Crônicas do Vale»', body: 'Rafa entrou na mesa.', tag: 'convite-inv-1', data: { url: '/c/cr/campanha', inviteId: 'inv-1' } }) } })
    expect(sw.mostradas.map((m) => m.titulo)).toEqual([
      'Sessão marcada em «Crônicas do Vale»',
      'Sessão alterada em «Crônicas do Vale»',
      'Convite aceito em «Crônicas do Vale»',
    ])
    expect(sw.mostradas[0].opcoes.tag).toBe(sw.mostradas[1].opcoes.tag)
    for (const m of sw.mostradas) expect(m.opcoes.icon).toBe('/icons/icon-192.png')
  })

  it('payload inválido ou sem title → ignora (não mostra nada, não lança)', async () => {
    const sw = carregarSW()
    await sw.disparar('push', { data: { json: () => { throw new Error('json inválido') } } })
    await sw.disparar('push', { data: null })
    await sw.disparar('push', { data: { json: () => ({ body: 'sem título' }) } })
    expect(sw.mostradas).toHaveLength(0)
  })

  it('badge opcional só entra quando vem no payload', async () => {
    const sw = carregarSW()
    await sw.disparar('push', { data: { json: () => ({ title: 'Oi', badge: '/icons/badge-96.png' }) } })
    expect(sw.mostradas[0].opcoes.badge).toBe('/icons/badge-96.png')
    await sw.disparar('push', { data: { json: () => ({ title: 'Oi 2' }) } })
    expect(sw.mostradas[1].opcoes.badge).toBeUndefined()
  })

  it('REV35-11: showNotification rejeitando não vira unhandled rejection (waitUntil resolve)', async () => {
    const sw = carregarSW({ mostradaRejeita: true })
    await expect(sw.disparar('push', { data: { json: () => ({ title: 'Vai falhar', body: 'x' }) } })).resolves.toBeDefined()
    expect(sw.self.registration.showNotification).toHaveBeenCalledTimes(1)
    expect(sw.mostradas).toHaveLength(0)
  })
})

describe('SW — notificationclick (AC-437)', () => {
  it('sem aba aberta → clients.openWindow(data.url) e fecha a notificação', async () => {
    const sw = carregarSW({ janelas: [] })
    const fechada = vi.fn()
    await sw.disparar('notificationclick', { notification: { data: { url: '/c/cr/combate' }, close: fechada } })
    expect(fechada).toHaveBeenCalled()
    expect(sw.abertas).toEqual(['/c/cr/combate'])
  })

  it('com aba aberta em outra rota → foca a aba e navega para data.url', async () => {
    const janela = { url: ORIGEM + '/campanhas', focus: vi.fn(async () => {}), navigate: vi.fn(async () => {}), postMessage: vi.fn() }
    const sw = carregarSW({ janelas: [janela] })
    await sw.disparar('notificationclick', { notification: { data: { url: '/c/cr/combate' }, close: vi.fn() } })
    expect(janela.focus).toHaveBeenCalled()
    expect(janela.navigate).toHaveBeenCalledWith('/c/cr/combate')
    expect(sw.abertas).toEqual([])
  })

  it('aba já na rota → só foco, sem recarregar (não interrompe edição)', async () => {
    const janela = { url: ORIGEM + '/c/cr/combate', focus: vi.fn(async () => {}), navigate: vi.fn(async () => {}), postMessage: vi.fn() }
    const sw = carregarSW({ janelas: [janela] })
    await sw.disparar('notificationclick', { notification: { data: { url: '/c/cr/combate' }, close: vi.fn() } })
    expect(janela.focus).toHaveBeenCalled()
    expect(janela.navigate).not.toHaveBeenCalled()
  })

  it('sem data.url → abre a raiz; cliente de outra origem é ignorado', async () => {
    const outra = { url: 'https://outro.example/x', focus: vi.fn(async () => {}), navigate: vi.fn(async () => {}), postMessage: vi.fn() }
    const sw = carregarSW({ janelas: [outra] })
    await sw.disparar('notificationclick', { notification: { data: {}, close: vi.fn() } })
    expect(outra.focus).not.toHaveBeenCalled()
    expect(sw.abertas).toEqual(['/'])
  })

  it('REV35-12: data.url protocol-relative (//outro.host) ou absoluto externo é ignorado → abre a raiz', async () => {
    const sw = carregarSW({ janelas: [] })
    await sw.disparar('notificationclick', { notification: { data: { url: '//outro.host/x' }, close: vi.fn() } })
    await sw.disparar('notificationclick', { notification: { data: { url: 'https://outro.host/x' }, close: vi.fn() } })
    expect(sw.abertas).toEqual(['/', '/'])
    expect(sw.abertas.join('')).not.toContain('outro.host')
  })

  it('REV35-01: quando client.navigate() falha (aba não controlada), o SW manda { type: NAVEGAR, url } à página', async () => {
    const janela = { url: ORIGEM + '/campanhas', focus: vi.fn(async () => {}), navigate: vi.fn(async () => { throw new Error('InvalidStateError') }), postMessage: vi.fn() }
    const sw = carregarSW({ janelas: [janela] })
    await sw.disparar('notificationclick', { notification: { data: { url: '/c/cr/combate' }, close: vi.fn() } })
    expect(janela.focus).toHaveBeenCalled()
    expect(janela.postMessage).toHaveBeenCalledWith({ type: 'NAVEGAR', url: '/c/cr/combate' })
  })
})

describe('SW — pushsubscriptionchange (re-subscreve e avisa as abas)', () => {
  it('lê /api/push/status, assina com a chave, POSTa a assinatura nova e postMessage PUSH_RESUBSCRITO', async () => {
    const janela = { url: ORIGEM + '/conta', focus: vi.fn(), navigate: vi.fn(), postMessage: vi.fn() }
    const fetchImpl = vi.fn(async (url, init = {}) => {
      if (String(url) === '/api/push/status') return { ok: true, status: 200, json: async () => ({ configurado: true, vapidPublicKey: VAPID, prefs: null, aparelhos: { total: 1, itens: [] } }) }
      if (String(url) === '/api/push/subscriptions' && init.method === 'POST') return { ok: true, status: 201, json: async () => ({ id: 'ps-novo' }) }
      return { ok: false, status: 404, json: async () => null }
    })
    const sw = carregarSW({ janelas: [janela], fetchImpl })

    await sw.disparar('pushsubscriptionchange', { oldSubscription: null })

    expect(sw.self.registration.pushManager.subscribe).toHaveBeenCalledWith({ userVisibleOnly: true, applicationServerKey: VAPID })
    const chamadaPost = fetchImpl.mock.calls.find(([u]) => String(u) === '/api/push/subscriptions')
    expect(JSON.parse(chamadaPost[1].body)).toEqual({ endpoint: 'https://fcm.googleapis.com/fcm/send/novo', expirationTime: null, keys: { p256dh: 'p256dh-novo', auth: 'auth-novo' } })
    expect(janela.postMessage).toHaveBeenCalledWith({ type: 'PUSH_RESUBSCRITO', id: 'ps-novo' })
  })

  it('sem VAPID configurado → não assina nem POSTa', async () => {
    const fetchImpl = vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ configurado: false, vapidPublicKey: null, prefs: null, aparelhos: { total: 0, itens: [] } }) }))
    const sw = carregarSW({ fetchImpl })
    await sw.disparar('pushsubscriptionchange', { oldSubscription: null })
    expect(sw.self.registration.pushManager.subscribe).not.toHaveBeenCalled()
  })
})

describe('SW gerado pelo build (dist/sw.js)', () => {
  it('contém os handlers de push e mantém o ciclo de cache/PWA', () => {
    const p = resolve(WEB, 'dist', 'sw.js')
    if (!existsSync(p)) return
    const gerado = readFileSync(p, 'utf8')
    expect(gerado).toContain("addEventListener('push'")
    expect(gerado).toContain("addEventListener('notificationclick'")
    expect(gerado).toContain("addEventListener('pushsubscriptionchange'")
    expect(gerado).toContain('showNotification')
    expect(gerado).toContain('openWindow')
    /* o SW de cache/PWA continua intacto */
    expect(gerado).toContain("addEventListener('install'")
    expect(gerado).toContain("data.type === 'SKIP_WAITING'")
    expect(gerado).toContain('apiCacheavel')
    expect(gerado).not.toContain('__VERSION__')
  })
})
