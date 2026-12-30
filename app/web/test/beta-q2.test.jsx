/* Q2 · regressões dos achados do beta (frontend/PWA):
   - BETA-J5-02: boot offline usa a última sessão local e nunca diz «não configurada»;
   - BETA-J5-01/J2-02/J4-03: escrita não depende do canal ao vivo (WS);
   - Q1/BETA-J1-03: frame `error too_many_connections` vira aviso de LIMITE, não «sem conexão»;
   - SW serve /tema.js do precache (splash não prende offline);
   - J3-01: V+D se cancelam (1d20 normal) com aviso. */
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, waitFor, act, renderHook } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ToastProvider } from '../src/components/ui.jsx'
import { AuthProvider, useAuth } from '../src/context/AuthContext.jsx'
import { CampaignProvider, useCampanha } from '../src/context/CampaignContext.jsx'
import { conectarWS } from '../src/ws.js'
import { guardarSessaoLocal, lerSessaoLocal } from '../src/api.js'
import { modoDado, exprD20 } from '../src/ficha/dados.js'

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), '..')

function resposta(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (k) => (k.toLowerCase() === 'content-type' ? 'application/json' : null) },
    json: async () => body,
    text: async () => JSON.stringify(body),
  }
}

function SondaAuth() {
  const a = useAuth()
  if (a.carregando) return <span data-testid="quem">carregando</span>
  return (
    <span data-testid="quem" data-setup={String(a.setupRequired)} data-offline={String(!!a.offlineBoot)} data-erro={String(!!a.erro)}>
      {a.user ? a.user.name : 'anonimo'}
    </span>
  )
}

function SondaCamp() {
  const c = useCampanha()
  return (
    <span
      data-testid="camp"
      data-ws={c.ws}
      data-online={String(c.online)}
      data-escrita={String(c.onlineParaEscrita)}
      data-aviso={c.wsAviso?.code || ''}
      data-aviso-limite={String(c.wsAviso?.limit ?? '')}
    >
      <button type="button" onClick={() => c.reconectar()}>reconectar-sonda</button>
    </span>
  )
}

class FakeWS {
  constructor(url) {
    this.url = url
    this.readyState = 0
    this.send = vi.fn()
    this.close = vi.fn()
    FakeWS.instancias.push(this)
  }
  static instancias = []
  static reset() { FakeWS.instancias = [] }
  static ultima() { return FakeWS.instancias[FakeWS.instancias.length - 1] }
}

function derrubar(ws, code = 1006) {
  ws.readyState = 3
  if (ws.onclose) ws.onclose({ code })
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  FakeWS.reset()
})

describe('BETA-J5-02 · boot offline não confunde erro de rede com «mesa não configurada»', () => {
  it('sem snapshot: rede fora → setupRequired=false (nunca pede setup) e erro offline marcado', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch') }))
    render(<ToastProvider><AuthProvider><SondaAuth /></AuthProvider></ToastProvider>)
    const el = await screen.findByTestId('quem')
    expect(el).toHaveTextContent('anonimo')
    expect(el.getAttribute('data-setup')).toBe('false')
    expect(el.getAttribute('data-erro')).toBe('true')
    expect(el.getAttribute('data-offline')).toBe('true')
    expect(lerSessaoLocal()).toBeNull()
  })

  it('com snapshot: rede fora → reabre o último usuário/campanhas do aparelho', async () => {
    guardarSessaoLocal({ setupRequired: false, user: { id: 'u1', name: 'Rafa' }, campanhas: [{ id: 'c1', role: 'gm' }] })
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch') }))
    render(<ToastProvider><AuthProvider><SondaAuth /></AuthProvider></ToastProvider>)
    const el = await screen.findByTestId('quem')
    expect(el).toHaveTextContent('Rafa')
    expect(el.getAttribute('data-setup')).toBe('false')
    expect(el.getAttribute('data-offline')).toBe('true')
    expect(el.getAttribute('data-erro')).toBe('true')
  })

  it('online: salva o snapshot de sessão; 401/limpeza apaga o snapshot', async () => {
    const fetchMock = vi.fn(async (url) => {
      if (String(url).startsWith('/api/auth/status')) return resposta(200, { setupRequired: false })
      if (String(url).startsWith('/api/auth/me')) return resposta(200, { user: { id: 'u1', name: 'Rafa' } })
      if (String(url).startsWith('/api/campaigns')) return resposta(200, { campaigns: [{ id: 'c1', role: 'gm' }] })
      return resposta(404, { error: 'not_found' })
    })
    vi.stubGlobal('fetch', fetchMock)
    render(<ToastProvider><AuthProvider><SondaAuth /></AuthProvider></ToastProvider>)
    await waitFor(() => expect(screen.getByTestId('quem')).toHaveTextContent('Rafa'))
    const snap = lerSessaoLocal()
    expect(snap).toMatchObject({ setupRequired: false, user: { id: 'u1', name: 'Rafa' }, campanhas: [{ id: 'c1', role: 'gm' }] })
    await act(async () => { window.dispatchEvent(new CustomEvent('mestral:nao-autorizado')) })
    await waitFor(() => expect(lerSessaoLocal()).toBeNull())
  })
})

describe('BETA-J5-01/J2-02/J4-03 · escrita não é bloqueada pelo canal ao vivo (WS)', () => {
  const fetchMock = vi.fn(async (url) => {
    const u = String(url)
    if (u.startsWith('/api/auth/status')) return resposta(200, { setupRequired: false })
    if (u.startsWith('/api/auth/me')) return resposta(200, { user: { id: 'u1', name: 'Rafa' } })
    if (u === '/api/campaigns') return resposta(200, { campaigns: [{ id: 'c1', role: 'gm' }] })
    if (u === '/api/campaigns/c1') return resposta(200, { campaign: { id: 'c1', name: 'Mesa' }, members: [] })
    if (u === '/api/campaigns/c1/characters') return resposta(200, { characters: [] })
    if (u === '/api/campaigns/c1/combat') return resposta(200, { combat: null })
    if (u.startsWith('/api/campaigns/c1/events')) return resposta(200, { events: [], lastSeq: 0 })
    return resposta(404, { error: 'not_found' })
  })

  it('WS em reconexão: onlineParaEscrita continua true e o aviso de limite do servidor vira wsAviso', async () => {
    vi.stubGlobal('fetch', fetchMock)
    vi.stubGlobal('WebSocket', FakeWS)
    render(
      <ToastProvider>
        <AuthProvider>
          <CampaignProvider cid="c1"><SondaCamp /></CampaignProvider>
        </AuthProvider>
      </ToastProvider>
    )
    const el = await screen.findByTestId('camp')
    await waitFor(() => expect(el.getAttribute('data-ws')).toBe('conectando'))

    // socket morre → reconectando (backoff); a escrita NÃO é bloqueada e não há «sem conexão»
    await act(async () => { derrubar(FakeWS.ultima(), 1006) })
    expect(el.getAttribute('data-ws')).toBe('reconectando')
    expect(el.getAttribute('data-online')).toBe('true')
    expect(el.getAttribute('data-escrita')).toBe('true')

    // Q1/BETA-J1-03: frame de erro do servidor antes do 4408 → limite (não «sem rêde»)
    const ws2 = FakeWS.ultima()
    await act(async () => {
      ws2.readyState = 1
      ws2.onmessage({ data: JSON.stringify({ type: 'error', code: 'too_many_connections', scope: 'user', limit: 12, retryable: true }) })
    })
    expect(el.getAttribute('data-aviso')).toBe('too_many_connections')
    expect(el.getAttribute('data-aviso-limite')).toBe('12')
    await act(async () => { derrubar(ws2, 4408) })
    expect(el.getAttribute('data-ws')).toBe('limite')
    expect(el.getAttribute('data-online')).toBe('true')
    expect(el.getAttribute('data-escrita')).toBe('true')

    // «Tentar reconectar»: abre um socket novo na hora
    const antes = FakeWS.instancias.length
    await act(async () => { screen.getByText('reconectar-sonda').click() })
    expect(FakeWS.instancias.length).toBe(antes + 1)
    expect(el.getAttribute('data-aviso')).toBe('')
  })
})

describe('ws.js · frame de erro e close 4408 (contrato Q1)', () => {
  it('too_many_connections dispara onError com escopo/limite e status «limite»', () => {
    vi.stubGlobal('WebSocket', FakeWS)
    const onStatus = vi.fn()
    const onError = vi.fn()
    const conn = conectarWS({ campaignId: 'c1', onStatus, onError })
    const ws = FakeWS.ultima()
    ws.onopen()
    ws.onmessage({ data: JSON.stringify({ type: 'error', code: 'too_many_connections', scope: 'ip', limit: 50, retryable: true }) })
    expect(onStatus).toHaveBeenCalledWith('limite', expect.objectContaining({ code: 'too_many_connections', scope: 'ip', limit: 50 }))
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ code: 'too_many_connections' }))
    ws.onclose({ code: 4408 })
    expect(onStatus.mock.calls[onStatus.mock.calls.length - 1][0]).toBe('limite')
    conn.fechar()
  })
})

describe('SW · /tema.js servido do precache (splash sai offline)', () => {
  it('o bypass de fetch cobre só /sw.js; /tema.js cai no cache-first do precache', () => {
    const sw = readFileSync(resolve(WEB, 'sw', 'sw-template.js'), 'utf8')
    expect(sw).not.toContain("url.pathname === '/tema.js'")
    expect(sw).toContain("if (url.pathname === '/sw.js') return")
    const cacheFirst = sw.slice(sw.indexOf('async function cacheFirst'), sw.indexOf("self.addEventListener('fetch'"))
    expect(cacheFirst).toContain('cache.match(req')
    expect(sw).toContain("PRECACHE.includes(url.pathname)")
  })
})

describe('J3-01 · Vantagem + Desvantagem se cancelam (1d20 normal)', () => {
  it('modoDado: V+D = normal com cancelado=true; isolados seguem kh/kl', () => {
    expect(modoDado({ v: true, d: true })).toEqual({ modo: 'normal', cancelado: true })
    expect(modoDado({ v: true, d: false })).toEqual({ modo: 'vantagem', cancelado: false })
    expect(modoDado({ v: false, d: true })).toEqual({ modo: 'desvantagem', cancelado: false })
    expect(modoDado({ v: false, d: false })).toEqual({ modo: 'normal', cancelado: false })
    expect(exprD20(3, modoDado({ v: true, d: true }).modo)).toBe('1d20+3')
    renderHook(() => null)
  })
})
