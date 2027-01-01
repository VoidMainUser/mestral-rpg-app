import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react'
import { PushFaixa } from '../src/components/PushFaixa.jsx'
import { PushBanner } from '../src/components/PushBanner.jsx'
import * as P from '../src/push.js'

/* NP-05 (faixa de reativação, variantes parou/bloqueada) e NP-02 (banner
   contextual PM-1..PM-3) — com Notification/PushManager/serviceWorker stubados. */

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

function montarAmbiente({ permission = 'default', reply = 'granted' } = {}) {
  const estado = { perm: permission, reply }
  const chamadas = { requestPermission: 0, subscribe: 0, unsubscribe: 0 }
  const rotas = { GET: {}, POST: {}, PUT: {}, DEL: {} }
  const reg = {
    pushManager: {
      _sub: null,
      getSubscription: vi.fn(async () => reg.pushManager._sub),
      subscribe: vi.fn(async () => {
        chamadas.subscribe += 1
        reg.pushManager._sub = {
          endpoint: 'https://fcm.googleapis.com/fcm/send/x',
          expirationTime: null,
          toJSON() { return { endpoint: 'https://fcm.googleapis.com/fcm/send/x', expirationTime: null, keys: { p256dh: 'p', auth: 'a' } } },
          unsubscribe: vi.fn(async () => { chamadas.unsubscribe += 1; reg.pushManager._sub = null; return true }),
        }
        return reg.pushManager._sub
      }),
    },
  }
  const fetchMock = vi.fn(async (url, init = {}) => {
    const metodo = String(init.method || 'GET').toUpperCase()
    const path = String(url).split('?')[0]
    const m = metodo === 'DELETE' ? 'DEL' : metodo
    const entrada = rotas[m] && rotas[m][path]
    if (!entrada) return resposta(404, { error: 'not_found' })
    const r = typeof entrada === 'function' ? await entrada(init) : entrada
    if (!r) return resposta(500, { error: 'internal_error' })
    return resposta(r.status, r.body === undefined ? (r.status === 204 ? null : {}) : r.body)
  })
  class NotificationFake {
    static get permission() { return estado.perm }
    static requestPermission() { chamadas.requestPermission += 1; estado.perm = estado.reply; return Promise.resolve(estado.reply) }
  }
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal('Notification', NotificationFake)
  vi.stubGlobal('PushManager', function PushManager() {})
  vi.stubGlobal('isSecureContext', true)
  Object.defineProperty(window.navigator, 'userAgent', { configurable: true, value: 'Mozilla/5.0 (Windows NT 10.0) Chrome/140.0 Safari/537.36' })
  Object.defineProperty(window.navigator, 'platform', { configurable: true, value: 'Win32' })
  Object.defineProperty(window.navigator, 'maxTouchPoints', { configurable: true, value: 0 })
  Object.defineProperty(window.navigator, 'serviceWorker', { configurable: true, value: { ready: Promise.resolve(reg), addEventListener() {}, removeEventListener() {} } })
  return { estado, chamadas, rotas, fetchMock, reg }
}

beforeEach(() => { localStorage.clear(); P._reiniciarParaTestes() })
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.resetModules() })

describe('NP-05 · faixa «Este aparelho parou de receber avisos» (AC-448)', () => {
  it('variante bloqueada (ativou=1 + permissão denied): [Como desbloquear] aponta para um painel QUE EXISTE com [Já desbloqueei, verificar] e [Entendi] em .push-desbloq__acoes, sem [Reativar]', async () => {
    montarAmbiente({ permission: 'denied' })
    localStorage.setItem('mestral.push.ativou', '1')
    render(<PushFaixa />)
    const faixa = document.querySelector('[data-banner="push-bloqueado"]')
    expect(faixa).toBeTruthy()
    expect(faixa).toHaveAttribute('role', 'status')
    expect(faixa).toHaveTextContent('Os avisos estão bloqueados neste navegador.')
    expect(screen.queryByRole('button', { name: 'Reativar avisos neste aparelho' })).toBeNull()
    const btn = screen.getByRole('button', { name: /Como desbloquear/ })
    expect(btn).toHaveAttribute('aria-expanded', 'false')
    const painelId = btn.getAttribute('aria-controls')
    const painel = document.getElementById(painelId)
    expect(painel).toBeTruthy() /* o aria-controls NÃO aponta para o vazio */
    expect(painel).toHaveAttribute('hidden')
    fireEvent.click(btn)
    expect(btn).toHaveAttribute('aria-expanded', 'true')
    expect(painel).not.toHaveAttribute('hidden')
    const acoes = painel.querySelector('.push-desbloq__acoes')
    expect(acoes).toBeTruthy()
    expect(acoes).toContainElement(screen.getByRole('button', { name: 'Já desbloqueei, verificar' }))
    expect(acoes).toContainElement(screen.getByRole('button', { name: 'Entendi' }))
    /* [Entendi] dispensa só nesta sessão */
    fireEvent.click(screen.getByRole('button', { name: 'Entendi' }))
    expect(document.querySelector('[data-banner="push-bloqueado"]')).toBeNull()
  })

  it('variante reativar (sincronização do boot falhou): [Reativar] assina de novo e a faixa some com anúncio de sucesso', async () => {
    const amb = montarAmbiente({ permission: 'granted' })
    amb.rotas.GET['/api/push/status'] = { status: 200, body: { configurado: true, vapidPublicKey: VAPID, prefs: null, aparelhos: { total: 0, itens: [] } } }
    let postOk = false
    amb.rotas.POST['/api/push/subscriptions'] = () => (postOk ? { status: 201, body: { id: 'ps-voltou' } } : { status: 500, body: { error: 'internal_error' } })
    localStorage.setItem('mestral.push.ativou', '1')
    localStorage.setItem('mestral.push.id', 'ps-sumiu')

    expect((await P.sincronizar()).resultado).toBe('erro')
    render(<PushFaixa />)
    const faixa = document.querySelector('[data-banner="push-reativar"]')
    expect(faixa).toBeTruthy()
    expect(faixa).toHaveAttribute('role', 'status')
    expect(faixa).toHaveTextContent('Este aparelho parou de receber avisos.')

    postOk = true
    fireEvent.click(screen.getByRole('button', { name: 'Reativar avisos neste aparelho' }))
    await waitFor(() => expect(document.querySelector('[data-banner="push-reativado"]')).toBeTruthy())
    expect(document.querySelector('[data-banner="push-reativar"]')).toBeNull()
    expect(document.querySelector('[data-banner="push-reativado"]')).toHaveTextContent('Avisos reativados neste aparelho.')
    expect(localStorage.getItem('mestral.push.id')).toBe('ps-voltou')
  })

  it('nunca ativou → nenhuma faixa', async () => {
    montarAmbiente({ permission: 'denied' })
    render(<PushFaixa />)
    expect(document.querySelector('.push-faixa')).toBeNull()
  })
})

describe('NP-02 · banner contextual (AC-394..398, AC-420..427)', () => {
  function montarBanner(opts = {}, momento = 'PM-2') {
    const amb = montarAmbiente(opts)
    amb.rotas.GET['/api/push/status'] = { status: 200, body: { configurado: true, vapidPublicKey: VAPID, prefs: null, aparelhos: { total: 0, itens: [] } } }
    amb.rotas.POST['/api/push/subscriptions'] = { status: 201, body: { id: 'ps-1' } }
    amb.rotas.PUT['/api/push/prefs'] = (init) => ({ status: 200, body: { prefs: JSON.parse(init.body) } })
    return { amb, ...render(<PushBanner momento={momento} ativo />) }
  }

  it('PM-2: aparece uma vez (grava visto.PM-2), role=region com 2 botões, sem aria-live e sem dialog/aria-modal', async () => {
    const { amb } = montarBanner({ permission: 'default' })
    const regiao = await screen.findByRole('region', { name: 'Avisar quando for sua vez?' })
    expect(regiao).toHaveTextContent('Se você sair da mesa, mandamos um aviso quando o turno chegar ao seu personagem. Dá para desligar depois em Sua conta.')
    expect(regiao.querySelectorAll('button')).toHaveLength(2)
    expect(regiao).not.toHaveAttribute('aria-live')
    expect(document.querySelector('dialog, [aria-modal="true"]')).toBeNull()
    expect(localStorage.getItem('mestral.push.visto.PM-2')).toBe('1')
    expect(amb.chamadas.requestPermission).toBe(0)
    expect(amb.chamadas.subscribe).toBe(0)
  })

  it('não aparece com permissão negada, ativou=1, dispensado=1 ou momento já visto', async () => {
    montarAmbiente({ permission: 'denied' })
    const { unmount } = render(<PushBanner momento="PM-2" ativo />)
    await new Promise((r) => setTimeout(r, 30))
    expect(screen.queryByRole('region')).toBeNull()
    unmount()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    localStorage.clear()
    for (const [chave, valor] of [['mestral.push.ativou', '1'], ['mestral.push.dispensado', '1'], ['mestral.push.visto.PM-2', '1']]) {
      montarAmbiente({ permission: 'default' })
      localStorage.setItem(chave, valor)
      const r = render(<PushBanner momento="PM-2" ativo />)
      await new Promise((res) => setTimeout(res, 30))
      expect(screen.queryByRole('region'), chave).toBeNull()
      r.unmount()
      localStorage.clear()
    }
  })

  it('[Agora não] remove o banner e grava dispensado=1', async () => {
    montarBanner({ permission: 'default' }, 'PM-1')
    await screen.findByRole('region', { name: 'Avisar quando aceitarem o convite?' })
    expect(screen.getByText('Mandamos um aviso neste aparelho quando alguém que você convidou entrar na mesa. Dá para desligar depois em Sua conta.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Agora, não/ }))
    expect(screen.queryByRole('region')).toBeNull()
    expect(localStorage.getItem('mestral.push.dispensado')).toBe('1')
  })

  it('negação no prompt → o banner vira o estado bloqueado inline (role=alert) com [Como desbloquear] + [Entendi] no painel; [Entendi] grava dispensado', async () => {
    montarBanner({ permission: 'default', reply: 'denied' }, 'PM-3')
    const regiao = await screen.findByRole('region', { name: 'Avisar quando marcarem sessão?' })
    expect(regiao).toHaveTextContent('Mandamos um aviso quando o mestre marcar ou mudar uma sessão da mesa. Dá para desligar depois em Sua conta.')
    fireEvent.click(screen.getByRole('button', { name: 'Ativar avisos neste aparelho' }))
    await waitFor(() => expect(document.querySelector('.push-banner--bloqueado')).toBeTruthy())
    const bloq = document.querySelector('.push-banner--bloqueado')
    expect(bloq).toHaveAttribute('role', 'alert')
    expect(bloq).toHaveTextContent('Os avisos estão bloqueados neste navegador.')
    const como = screen.getByRole('button', { name: /Como desbloquear/ })
    expect(como).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(como)
    expect(como).toHaveAttribute('aria-expanded', 'true')
    const acoes = document.querySelector('.push-desbloq__acoes')
    expect(acoes).toContainElement(screen.getByRole('button', { name: 'Já desbloqueei, verificar' }))
    expect(acoes).toContainElement(screen.getByRole('button', { name: 'Entendi' }))
    fireEvent.click(screen.getByRole('button', { name: 'Entendi' }))
    expect(document.querySelector('.push-banner--bloqueado')).toBeNull()
    expect(localStorage.getItem('mestral.push.dispensado')).toBe('1')
  })

  it('ativar com prefs:null envia PUT só com o tipo do momento (PM-2 → vez) e o banner some com role=status', async () => {
    const { amb } = montarBanner({ permission: 'default', reply: 'granted' }, 'PM-2')
    await screen.findByRole('region', { name: 'Avisar quando for sua vez?' })
    fireEvent.click(screen.getByRole('button', { name: 'Ativar avisos neste aparelho' }))
    await waitFor(() => expect(screen.queryByRole('region')).toBeNull())
    const put = amb.fetchMock.mock.calls.find(([u]) => String(u) === '/api/push/prefs')
    expect(JSON.parse(put[1].body)).toEqual({ convites: false, vez: true, sessao: false })
    expect(document.querySelector('.push-banner-feedback')).toHaveTextContent('Avisos ativados neste aparelho.')
    expect(localStorage.getItem('mestral.push.ativou')).toBe('1')
  })
})

/* =====================================================================
   FIX-PU5 · REV35-03/04/13/14/17 — ajustes do R-PU5 (faixa e banner)
   ===================================================================== */
describe('FIX-PU5 · foco, regiões vivas e aria-disabled (REV35-03/04/13/14/17)', () => {
  function montarBannerH1(opts = {}, momento = 'PM-2') {
    const amb = montarAmbiente(opts)
    amb.rotas.GET['/api/push/status'] = { status: 200, body: { configurado: true, vapidPublicKey: VAPID, prefs: null, aparelhos: { total: 0, itens: [] } } }
    return { amb, ...render(<main><h1>Combate</h1><PushBanner momento={momento} ativo /></main>) }
  }

  it('REV35-03: banner com PUT /prefs falhando — o foco vai ao conteúdo (h1), nunca ao body; e [Tentar de novo] some com o alerta', async () => {
    const amb = montarAmbiente({ permission: 'default', reply: 'granted' })
    amb.rotas.GET['/api/push/status'] = { status: 200, body: { configurado: true, vapidPublicKey: VAPID, prefs: null, aparelhos: { total: 0, itens: [] } } }
    amb.rotas.POST['/api/push/subscriptions'] = { status: 201, body: { id: 'ps-1' } }
    let puts = 0
    amb.rotas.PUT['/api/push/prefs'] = () => {
      puts += 1
      if (puts === 1) return { status: 500, body: { error: 'internal_error' } }
      return { status: 200, body: { prefs: { convites: false, vez: true, sessao: false } } }
    }
    render(<main><h1>Combate</h1><PushBanner momento="PM-2" ativo /></main>)
    await screen.findByRole('region', { name: 'Avisar quando for sua vez?' })
    const botao = screen.getByRole('button', { name: 'Ativar avisos neste aparelho' })
    botao.focus()
    fireEvent.click(botao)
    await waitFor(() => expect(screen.getByText('Os avisos foram ativados, mas não consegui salvar o que você quer receber. Tente de novo.')).toBeInTheDocument())
    await waitFor(() => expect(document.activeElement && document.activeElement.tagName).toBe('H1'))
    expect(document.activeElement).not.toBe(document.body)
    /* o alerta de prefs-falhou sai quando o PUT finalmente salva */
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    await waitFor(() => expect(screen.queryByText('Os avisos foram ativados, mas não consegui salvar o que você quer receber. Tente de novo.')).toBeNull())
    expect(document.querySelector('.push-banner-erro')).toBeNull()
    expect(document.querySelector('.push-banner-feedback')).toHaveTextContent('Avisos ativados neste aparelho.')
  })

  it('REV35-04: [Fechar aviso] da faixa devolve o foco ao conteúdo (h1), nunca ao body', async () => {
    const amb = montarAmbiente({ permission: 'granted' })
    amb.rotas.GET['/api/push/status'] = { status: 200, body: { configurado: true, vapidPublicKey: VAPID, prefs: null, aparelhos: { total: 0, itens: [] } } }
    amb.rotas.POST['/api/push/subscriptions'] = { status: 500, body: { error: 'internal_error' } }
    localStorage.setItem('mestral.push.ativou', '1')
    localStorage.setItem('mestral.push.id', 'ps-sumiu')
    expect((await P.sincronizar()).resultado).toBe('erro')

    render(<main><h1>Mesa</h1><PushFaixa /></main>)
    const fechar = screen.getByRole('button', { name: 'Fechar aviso' })
    fechar.focus()
    fireEvent.click(fechar)
    await waitFor(() => expect(document.querySelector('[data-banner="push-reativar"]')).toBeNull())
    await waitFor(() => expect(document.activeElement && document.activeElement.tagName).toBe('H1'))
    expect(document.activeElement).not.toBe(document.body)
  })

  it('REV35-04: [Reativar] com sucesso devolve o foco ao conteúdo (h1), nunca ao body', async () => {
    const amb = montarAmbiente({ permission: 'granted' })
    amb.rotas.GET['/api/push/status'] = { status: 200, body: { configurado: true, vapidPublicKey: VAPID, prefs: null, aparelhos: { total: 0, itens: [] } } }
    let postOk = false
    amb.rotas.POST['/api/push/subscriptions'] = () => (postOk ? { status: 201, body: { id: 'ps-voltou' } } : { status: 500, body: { error: 'internal_error' } })
    localStorage.setItem('mestral.push.ativou', '1')
    localStorage.setItem('mestral.push.id', 'ps-sumiu')
    expect((await P.sincronizar()).resultado).toBe('erro')

    render(<main><h1>Mesa</h1><PushFaixa /></main>)
    postOk = true
    const reativar = screen.getByRole('button', { name: 'Reativar avisos neste aparelho' })
    reativar.focus()
    fireEvent.click(reativar)
    await waitFor(() => expect(document.querySelector('[data-banner="push-reativado"]')).toBeTruthy())
    await waitFor(() => expect(document.activeElement && document.activeElement.tagName).toBe('H1'))
    expect(document.activeElement).not.toBe(document.body)
  })

  it('REV35-13: no banner bloqueado o texto de alerta não é uma segunda região viva (sem role=status aninhado no role=alert)', async () => {
    montarBannerH1({ permission: 'default', reply: 'denied' })
    await screen.findByRole('region', { name: 'Avisar quando for sua vez?' })
    fireEvent.click(screen.getByRole('button', { name: 'Ativar avisos neste aparelho' }))
    await waitFor(() => expect(document.querySelector('.push-banner--bloqueado')).toBeTruthy())
    const bloq = document.querySelector('.push-banner--bloqueado')
    expect(bloq).toHaveAttribute('role', 'alert')
    fireEvent.click(screen.getByRole('button', { name: /Como desbloquear/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Já desbloqueei, verificar' }))
    await waitFor(() => expect(bloq.querySelector('.push-banner-erro')).toBeTruthy())
    const aviso = bloq.querySelector('.push-banner-erro')
    expect(aviso).toHaveTextContent(/Ainda está bloqueado\./)
    expect(aviso).not.toHaveAttribute('role')
    expect(aviso).toHaveAttribute('aria-live', 'off')
    expect(bloq.querySelector('[role="status"]')).toBeNull()
  })

  it('REV35-14: [Reativar] usa aria-busy + aria-disabled (sem disabled), mantém o foco e ignora o clique duplo', async () => {
    const amb = montarAmbiente({ permission: 'granted' })
    amb.rotas.GET['/api/push/status'] = { status: 200, body: { configurado: true, vapidPublicKey: VAPID, prefs: null, aparelhos: { total: 0, itens: [] } } }
    let soltar = null
    let primeiro = true
    amb.rotas.POST['/api/push/subscriptions'] = () => {
      if (primeiro) { primeiro = false; return { status: 500, body: { error: 'internal_error' } } }
      return new Promise((res) => { soltar = () => res({ status: 201, body: { id: 'ps-voltou' } }) })
    }
    localStorage.setItem('mestral.push.ativou', '1')
    localStorage.setItem('mestral.push.id', 'ps-sumiu')
    expect((await P.sincronizar()).resultado).toBe('erro')

    render(<PushFaixa />)
    const btn = screen.getByRole('button', { name: 'Reativar avisos neste aparelho' })
    expect(btn).not.toHaveAttribute('disabled')
    const posts = () => amb.fetchMock.mock.calls.filter(([u, i]) => String(u) === '/api/push/subscriptions' && i.method === 'POST').length
    const antes = posts()
    btn.focus()
    fireEvent.click(btn)
    await waitFor(() => expect(btn).toHaveAttribute('aria-busy', 'true'))
    expect(btn).toHaveAttribute('aria-disabled', 'true')
    expect(btn).not.toHaveAttribute('disabled')
    expect(document.activeElement).toBe(btn) /* o foco não cai no body ao desabilitar */
    fireEvent.click(btn)
    await act(async () => { soltar && soltar() })
    await waitFor(() => expect(document.querySelector('[data-banner="push-reativado"]')).toBeTruthy())
    expect(posts()).toBe(antes + 1)
  })

  it('REV35-17: suporte some entre o status e o clique — alerta «Este navegador não recebe notificações…» em vez de clique mudo', async () => {
    const { amb } = montarBannerH1({ permission: 'default' })
    await screen.findByRole('region', { name: 'Avisar quando for sua vez?' })
    vi.stubGlobal('PushManager', undefined)
    fireEvent.click(screen.getByRole('button', { name: 'Ativar avisos neste aparelho' }))
    await waitFor(() => expect(screen.getByText('Este navegador não recebe notificações do Mestral. Tente no Chrome, Edge, Firefox ou Safari atualizados.')).toBeInTheDocument())
    expect(amb.chamadas.requestPermission).toBe(0)
  })
})
