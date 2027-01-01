import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react'
import { Notificacoes } from '../src/components/Notificacoes.jsx'
import * as P from '../src/push.js'

/* =====================================================================
   C77 · NP-01 — bloco «Notificações» (A–I) com Notification/PushManager/
   serviceWorker stubados e /api/push/* por fetch. Sem push real.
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
const STATUS_BASE = { configurado: true, vapidPublicKey: VAPID, prefs: null, aparelhos: { total: 0, itens: [] } }

function criarAmbiente({ permission = 'default', reply = 'granted', ua = 'Mozilla/5.0 (Windows NT 10.0) Chrome/140.0 Safari/537.36' } = {}) {
  const estado = { perm: permission, reply }
  const chamadas = { requestPermission: 0, subscribe: [], unsubscribe: 0, puts: [] }
  const reg = {
    pushManager: {
      _sub: null,
      getSubscription: vi.fn(async () => reg.pushManager._sub),
      subscribe: vi.fn(async (opcoes) => {
        chamadas.subscribe.push(opcoes)
        reg.pushManager._sub = {
          endpoint: 'https://fcm.googleapis.com/fcm/send/cliente-1',
          expirationTime: null,
          toJSON() { return { endpoint: 'https://fcm.googleapis.com/fcm/send/cliente-1', expirationTime: null, keys: { p256dh: 'p256dh-cli', auth: 'auth-cli' } } },
          unsubscribe: vi.fn(async () => { chamadas.unsubscribe += 1; reg.pushManager._sub = null; return true }),
        }
        return reg.pushManager._sub
      }),
    },
  }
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
  const fakeSW = { ready: Promise.resolve(reg), addEventListener() {}, removeEventListener() {} }
  const instalar = () => {
    vi.stubGlobal('fetch', fetchMock)
    vi.stubGlobal('Notification', NotificationFake)
    vi.stubGlobal('PushManager', function PushManager() {})
    vi.stubGlobal('isSecureContext', true)
    Object.defineProperty(window.navigator, 'userAgent', { configurable: true, value: ua })
    Object.defineProperty(window.navigator, 'platform', { configurable: true, value: 'Win32' })
    Object.defineProperty(window.navigator, 'maxTouchPoints', { configurable: true, value: 0 })
    Object.defineProperty(window.navigator, 'serviceWorker', { configurable: true, value: fakeSW })
  }
  return { estado, chamadas, reg, rotas, fetchMock, instalar }
}

let amb
function montar(opts) {
  amb = criarAmbiente(opts)
  amb.instalar()
  return render(<Notificacoes />)
}
const bloco = () => document.getElementById('conta-notificacoes')
const variante = () => bloco().getAttribute('data-variante')
const switchMestre = () => document.getElementById('conta-notif-mestre')
const switchesTipo = () => Array.from(document.querySelectorAll('.push-tipo__btn'))
const linhaEstado = () => document.getElementById('conta-notif-estado')

beforeEach(() => { localStorage.clear(); P._reiniciarParaTestes() })
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })

describe('NP-01 · carregamento e estados de suporte (AC-392/399/400/401/408/409/410)', () => {
  it('H: enquanto o status não resolve mostra «Carregando notificações» (role=status, aria-busy) e não mostra A/B/C', async () => {
    let soltar
    amb = criarAmbiente(); amb.instalar()
    amb.rotas.GET['/api/push/status'] = () => new Promise((res) => { soltar = () => res({ status: 200, body: STATUS_BASE }) })
    render(<Notificacoes />)
    await waitFor(() => expect(variante()).toBe('H'))
    expect(screen.getByRole('status', { name: 'Carregando notificações' })).toHaveAttribute('aria-busy', 'true')
    expect(switchMestre()).toBeNull()
    await act(async () => { soltar && soltar() })
    await waitFor(() => expect(variante()).toBe('A'))
  })

  it('G: configurado:false → «As notificações estão indisponíveis no momento.» sem interruptor nem botões', async () => {
    amb = criarAmbiente(); amb.instalar()
    amb.rotas.GET['/api/push/status'] = { status: 200, body: { configurado: false, vapidPublicKey: null, prefs: null, aparelhos: { total: 0, itens: [] } } }
    render(<Notificacoes />)
    await waitFor(() => expect(variante()).toBe('G'))
    expect(screen.getByText('As notificações estão indisponíveis no momento.')).toBeInTheDocument()
    expect(switchMestre()).toBeNull()
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('E: sem PushManager → frase de navegador sem suporte, sem interruptor', async () => {
    amb = criarAmbiente(); amb.instalar()
    vi.stubGlobal('PushManager', undefined)
    amb.rotas.GET['/api/push/status'] = { status: 200, body: STATUS_BASE }
    render(<Notificacoes />)
    await waitFor(() => expect(variante()).toBe('E'))
    expect(screen.getByText('Este navegador não recebe notificações do Mestral. Tente no Chrome, Edge, Firefox ou Safari atualizados.')).toBeInTheDocument()
    expect(switchMestre()).toBeNull()
  })

  it('F: iPhone fora do app instalado → «No iPhone e iPad, é preciso instalar o app» + instrução + sem interruptor', async () => {
    amb = criarAmbiente({ ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15' }); amb.instalar()
    amb.rotas.GET['/api/push/status'] = { status: 200, body: STATUS_BASE }
    render(<Notificacoes />)
    await waitFor(() => expect(variante()).toBe('F'))
    expect(screen.getByText('No iPhone e iPad, é preciso instalar o app')).toBeInTheDocument()
    expect(screen.getByText(/Adicionar à Tela de Início/)).toBeInTheDocument()
    expect(switchMestre()).toBeNull()
  })

  it('I offline: «Sem conexão» + «Abrir as notificações precisa de conexão.» + [Tentar de novo] refaz o GET', async () => {
    amb = criarAmbiente(); amb.instalar()
    let tentativas = 0
    amb.rotas.GET['/api/push/status'] = () => { tentativas += 1; if (tentativas === 1) throw Object.assign(new Error('offline'), { name: 'TypeError' }); return { status: 200, body: STATUS_BASE } }
    render(<Notificacoes />)
    await waitFor(() => expect(variante()).toBe('I'))
    expect(screen.getByText('Sem conexão')).toBeInTheDocument()
    expect(screen.getByText('Abrir as notificações precisa de conexão.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    await waitFor(() => expect(variante()).toBe('A'))
    expect(tentativas).toBe(2)
  })

  it('I 500: «Não consegui abrir suas notificações» + «Tente de novo em instantes.»', async () => {
    amb = criarAmbiente(); amb.instalar()
    amb.rotas.GET['/api/push/status'] = { status: 500, body: { error: 'internal_error' } }
    render(<Notificacoes />)
    await waitFor(() => expect(variante()).toBe('I'))
    expect(screen.getByText('Não consegui abrir suas notificações')).toBeInTheDocument()
    expect(screen.getByText('Tente de novo em instantes.')).toBeInTheDocument()
  })
})

describe('NP-01 · estado A → B pelo interruptor (AC-393/405/411/412/413/414/415)', () => {
  it('A: interruptor-mestre é o ÚNICO controle; 3 tipos desligados e desabilitados; nota; sem prompt no load (AC-392)', async () => {
    amb = criarAmbiente(); amb.instalar()
    amb.rotas.GET['/api/push/status'] = { status: 200, body: STATUS_BASE }
    render(<Notificacoes />)
    await waitFor(() => expect(variante()).toBe('A'))
    expect(amb.chamadas.requestPermission).toBe(0)
    expect(amb.chamadas.subscribe).toHaveLength(0)
    const mestre = switchMestre()
    expect(mestre).toHaveAttribute('role', 'switch')
    expect(mestre).toHaveAttribute('aria-checked', 'false')
    expect(mestre).toHaveAttribute('aria-describedby', 'conta-notif-estado')
    expect(linhaEstado()).toHaveTextContent('Avisos desligados neste aparelho.')
    for (const s of switchesTipo()) {
      expect(s).toHaveAttribute('aria-checked', 'false')
      expect(s).toBeDisabled()
    }
    expect(screen.getByText('Ative as notificações em um aparelho para escolher.')).toBeInTheDocument()
    expect(screen.queryByText('Ativar notificações neste aparelho')).toBeNull()
    expect(screen.getByRole('group', { name: 'O que você recebe' })).toBeInTheDocument()
    /* uma única região role=status (feedback) e a linha persistente NÃO é live */
    const feedback = document.getElementById('conta-notif-feedback')
    expect(feedback).toHaveAttribute('role', 'status')
    expect(feedback).toHaveAttribute('aria-live', 'polite')
    expect(feedback).toHaveTextContent('')
    expect(linhaEstado()).not.toHaveAttribute('role')
    expect(document.querySelectorAll('#conta-notif-estado')).toHaveLength(1)
  })

  it('A → B: clique chama requestPermission na hora, subscribe com userVisibleOnly+applicationServerKey, POST, PUT 3×true; B ativo + feedback', async () => {
    amb = criarAmbiente(); amb.instalar()
    amb.rotas.GET['/api/push/status'] = (() => {
      let n = 0
      return () => {
        n += 1
        return { status: 200, body: n === 1 ? STATUS_BASE : { ...STATUS_BASE, prefs: { convites: true, vez: true, sessao: true }, aparelhos: { total: 1, itens: [{ id: 'ps-1', revogado: false }] } } }
      }
    })()
    amb.rotas.POST['/api/push/subscriptions'] = { status: 201, body: { id: 'ps-1' } }
    amb.rotas.PUT['/api/push/prefs'] = (init) => ({ status: 200, body: { prefs: JSON.parse(init.body) } })
    render(<Notificacoes />)
    await waitFor(() => expect(variante()).toBe('A'))

    fireEvent.click(switchMestre())

    await waitFor(() => expect(variante()).toBe('B'))
    expect(amb.chamadas.requestPermission).toBe(1)
    expect(amb.chamadas.subscribe).toHaveLength(1)
    expect(amb.chamadas.subscribe[0].userVisibleOnly).toBe(true)
    expect(Array.from(amb.chamadas.subscribe[0].applicationServerKey).length).toBe(65)
    expect(localStorage.getItem('mestral.push.id')).toBe('ps-1')
    expect(localStorage.getItem('mestral.push.ativou')).toBe('1')
    const put = amb.fetchMock.mock.calls.find(([u]) => String(u) === '/api/push/prefs')
    expect(JSON.parse(put[1].body)).toEqual({ convites: true, vez: true, sessao: true })
    expect(switchMestre()).toHaveAttribute('aria-checked', 'true')
    expect(linhaEstado()).toHaveTextContent('Avisos ativos neste aparelho.')
    expect(document.getElementById('conta-notif-feedback')).toHaveTextContent('Avisos ativados neste aparelho.')
    for (const s of switchesTipo()) expect(s).toHaveAttribute('aria-checked', 'true')
  })

  it('negação no prompt → D com role=alert; [Como desbloquear] aria-expanded=false → expande + [Já desbloqueei, verificar]', async () => {
    amb = criarAmbiente({ reply: 'denied' }); amb.instalar()
    amb.rotas.GET['/api/push/status'] = { status: 200, body: STATUS_BASE }
    render(<Notificacoes />)
    await waitFor(() => expect(variante()).toBe('A'))
    fireEvent.click(switchMestre())
    await waitFor(() => expect(variante()).toBe('D'))
    expect(amb.chamadas.subscribe).toHaveLength(0)
    const alerta = bloco().querySelector('.ms-alerta[role="alert"]')
    expect(alerta).toHaveTextContent('Os avisos estão bloqueados neste navegador.')
    expect(switchMestre()).toBeDisabled()
    expect(switchMestre()).toHaveAttribute('aria-checked', 'false')
    const btn = screen.getByRole('button', { name: /Como desbloquear/ })
    expect(btn).toHaveAttribute('aria-expanded', 'false')
    expect(document.getElementById('push-desbloq-p')).toHaveAttribute('hidden')
    fireEvent.click(btn)
    expect(btn).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText(/cadeado ao lado do endereço/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Já desbloqueei, verificar' })).toBeInTheDocument()
    /* o id #conta-notif-estado vive num lugar só (no alerta, em D) */
    expect(document.querySelectorAll('#conta-notif-estado')).toHaveLength(1)
  })

  it('D estático na carga (permission denied): sem role=alert no aviso estático, interruptor disabled, sem botão de pedir permissão', async () => {
    amb = criarAmbiente({ permission: 'denied' }); amb.instalar()
    amb.rotas.GET['/api/push/status'] = { status: 200, body: { ...STATUS_BASE, aparelhos: { total: 2, itens: [{ id: 'outro', revogado: false }] } } }
    render(<Notificacoes />)
    await waitFor(() => expect(variante()).toBe('D'))
    expect(switchMestre()).toBeDisabled()
    expect(bloco().querySelector('.ms-alerta[role="alert"]')).toBeNull()
    expect(linhaEstado()).toHaveTextContent('Os avisos estão bloqueados neste navegador.')
    expect(screen.getByText('Você recebe avisos em 2 aparelhos.')).toBeInTheDocument()
  })

  it('subscribe() rejeita → alerta «Não consegui ativar os avisos agora. Nada mudou. Tente de novo.» + [Tentar de novo]; fica em A; nenhum POST', async () => {
    amb = criarAmbiente(); amb.instalar()
    amb.rotas.GET['/api/push/status'] = { status: 200, body: STATUS_BASE }
    render(<Notificacoes />)
    await waitFor(() => expect(variante()).toBe('A'))
    amb.reg.pushManager.subscribe.mockRejectedValueOnce(new Error('NotAllowedError'))
    fireEvent.click(switchMestre())
    await waitFor(() => expect(screen.getByText('Não consegui ativar os avisos agora. Nada mudou. Tente de novo.')).toBeInTheDocument())
    expect(variante()).toBe('A')
    expect(amb.fetchMock.mock.calls.some(([u]) => String(u) === '/api/push/subscriptions')).toBe(false)
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument()
  })

  it('POST falha depois do subscribe → unsubscribe() e volta a A com o alerta', async () => {
    amb = criarAmbiente(); amb.instalar()
    amb.rotas.GET['/api/push/status'] = { status: 200, body: STATUS_BASE }
    amb.rotas.POST['/api/push/subscriptions'] = { status: 500, body: { error: 'internal_error' } }
    render(<Notificacoes />)
    await waitFor(() => expect(variante()).toBe('A'))
    fireEvent.click(switchMestre())
    await waitFor(() => expect(screen.getByText('Não consegui ativar os avisos agora. Nada mudou. Tente de novo.')).toBeInTheDocument())
    expect(variante()).toBe('A')
    expect(amb.chamadas.unsubscribe).toBe(1)
    expect(localStorage.getItem('mestral.push.id')).toBeNull()
  })

  it('B com prefs:null (POST ok + PUT falhou): tipos desabilitados + alerta que repete SÓ o PUT', async () => {
    amb = criarAmbiente(); amb.instalar()
    let statusN = 0
    amb.rotas.GET['/api/push/status'] = () => {
      statusN += 1
      return { status: 200, body: statusN === 1 ? STATUS_BASE : { ...STATUS_BASE, prefs: statusN >= 3 ? { convites: true, vez: true, sessao: true } : null, aparelhos: { total: 1, itens: [{ id: 'ps-1', revogado: false }] } } }
    }
    amb.rotas.POST['/api/push/subscriptions'] = { status: 201, body: { id: 'ps-1' } }
    let puts = 0
    amb.rotas.PUT['/api/push/prefs'] = (init) => { puts += 1; if (puts === 1) return { status: 500, body: { error: 'internal_error' } }; return { status: 200, body: { prefs: JSON.parse(init.body) } } }
    render(<Notificacoes />)
    await waitFor(() => expect(variante()).toBe('A'))
    fireEvent.click(switchMestre())
    await waitFor(() => expect(variante()).toBe('B'))
    expect(screen.getByText('Os avisos foram ativados, mas não consegui salvar o que você quer receber. Tente de novo.')).toBeInTheDocument()
    for (const s of switchesTipo()) { expect(s).toBeDisabled(); expect(s).toHaveAttribute('aria-checked', 'false') }
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    await waitFor(() => expect(puts).toBe(2))
    await waitFor(() => expect(switchesTipo()[0]).not.toBeDisabled())
    expect(amb.fetchMock.mock.calls.filter(([u]) => String(u) === '/api/push/subscriptions')).toHaveLength(1)
  })

  it('B → C: desligar o interruptor desassina, faz DELETE, apaga o id, mantém ativou e anuncia «Avisos desativados neste aparelho.»', async () => {
    amb = criarAmbiente({ permission: 'granted' }); amb.instalar()
    localStorage.setItem('mestral.push.id', 'ps-1')
    localStorage.setItem('mestral.push.ativou', '1')
    amb.reg.pushManager._sub = { toJSON: () => ({ endpoint: 'https://fcm.googleapis.com/fcm/send/cliente-1', expirationTime: null, keys: { p256dh: 'a', auth: 'b' } }), unsubscribe: vi.fn(async () => { amb.chamadas.unsubscribe += 1; amb.reg.pushManager._sub = null; return true }) }
    let n = 0
    amb.rotas.GET['/api/push/status'] = () => { n += 1; return { status: 200, body: { ...STATUS_BASE, prefs: { convites: true, vez: true, sessao: true }, aparelhos: n === 1 ? { total: 1, itens: [{ id: 'ps-1', revogado: false }] } : { total: 0, itens: [{ id: 'ps-1', revogado: true }] } } } }
    amb.rotas.DEL['/api/push/subscriptions/ps-1'] = { status: 204 }
    render(<Notificacoes />)
    await waitFor(() => expect(variante()).toBe('B'))
    fireEvent.click(switchMestre())
    await waitFor(() => expect(variante()).toBe('C'))
    expect(amb.chamadas.unsubscribe).toBe(1)
    expect(amb.fetchMock.mock.calls.some(([u, i]) => String(u) === '/api/push/subscriptions/ps-1' && i.method === 'DELETE')).toBe(true)
    expect(localStorage.getItem('mestral.push.id')).toBeNull()
    expect(localStorage.getItem('mestral.push.ativou')).toBe('1')
    expect(document.getElementById('conta-notif-feedback')).toHaveTextContent('Avisos desativados neste aparelho.')
    expect(linhaEstado()).toHaveTextContent('Os avisos já estão liberados neste navegador. Ligue para voltar a receber.')
  })
})

describe('NP-01 · preferências e outros aparelhos (AC-417/418/428/429/430)', () => {
  function montarB({ prefs = { convites: true, vez: false, sessao: true }, total = 1, itens = [{ id: 'ps-1', revogado: false }] } = {}) {
    amb = criarAmbiente({ permission: 'granted' }); amb.instalar()
    localStorage.setItem('mestral.push.id', 'ps-1')
    localStorage.setItem('mestral.push.ativou', '1')
    amb.rotas.GET['/api/push/status'] = { status: 200, body: { ...STATUS_BASE, prefs, aparelhos: { total, itens } } }
    render(<Notificacoes />)
  }

  it('B: aria-checked dos tipos = prefs; alternar envia o objeto completo e anuncia ««É sua vez» ligado.»', async () => {
    montarB()
    await waitFor(() => expect(variante()).toBe('B'))
    const [vez, sessao, convites] = switchesTipo()
    expect(vez).toHaveAttribute('aria-checked', 'false')
    expect(sessao).toHaveAttribute('aria-checked', 'true')
    expect(convites).toHaveAttribute('aria-checked', 'true')
    amb.rotas.PUT['/api/push/prefs'] = (init) => ({ status: 200, body: { prefs: JSON.parse(init.body) } })
    fireEvent.click(vez)
    await waitFor(() => expect(document.getElementById('conta-notif-feedback')).toHaveTextContent('«É sua vez» ligado.'))
    const put = amb.fetchMock.mock.calls.find(([u]) => String(u) === '/api/push/prefs')
    expect(JSON.parse(put[1].body)).toEqual({ convites: true, vez: true, sessao: true })
    expect(vez).toHaveAttribute('aria-checked', 'true')
  })

  it('PUT de um tipo falha → aria-checked NÃO muda (volta ao anterior) + role=alert «Não consegui salvar. Nada mudou. Tente de novo.»', async () => {
    montarB()
    await waitFor(() => expect(variante()).toBe('B'))
    amb.rotas.PUT['/api/push/prefs'] = { status: 500, body: { error: 'internal_error' } }
    const [vez] = switchesTipo()
    fireEvent.click(vez)
    await waitFor(() => expect(screen.getByText('Não consegui salvar. Nada mudou. Tente de novo.')).toBeInTheDocument())
    expect(vez).toHaveAttribute('aria-checked', 'false')
  })

  it('dois cliques rápidos: o 2º interruptor fica disabled até o 1º PUT resolver', async () => {
    montarB()
    await waitFor(() => expect(variante()).toBe('B'))
    let soltar
    amb.rotas.PUT['/api/push/prefs'] = (init) => new Promise((res) => { soltar = () => res({ status: 200, body: { prefs: JSON.parse(init.body) } }) })
    const [vez, sessao] = switchesTipo()
    fireEvent.click(vez)
    await waitFor(() => expect(vez).toHaveAttribute('aria-busy', 'true'))
    expect(sessao).toBeDisabled()
    await act(async () => { soltar && soltar() })
    await waitFor(() => expect(sessao).not.toBeDisabled())
  })

  it('C78 com este aparelho ativo e total 2: «…em 1 outro aparelho.» + [Desativar nos outros aparelhos] → revoke-others { keep: ps-1 }', async () => {
    montarB({ total: 2, itens: [{ id: 'ps-1', revogado: false }, { id: 'ps-2', revogado: false }] })
    await waitFor(() => expect(variante()).toBe('B'))
    expect(screen.getByText('Você também recebe avisos em 1 outro aparelho.')).toBeInTheDocument()
    amb.rotas.POST['/api/push/subscriptions/revoke-others'] = (init) => ({ status: 200, body: { revogadas: JSON.parse(init.body).keep ? 1 : 2 } })
    fireEvent.click(screen.getByRole('button', { name: 'Desativar avisos nos outros aparelhos' }))
    await waitFor(() => expect(document.getElementById('conta-notif-feedback')).toHaveTextContent('Avisos desativados nos outros aparelhos.'))
    const post = amb.fetchMock.mock.calls.find(([u]) => String(u) === '/api/push/subscriptions/revoke-others')
    expect(JSON.parse(post[1].body)).toEqual({ keep: 'ps-1' })
  })

  it('C com total 1 sem id local: «Você recebe avisos em 1 aparelho.» + [Desativar em todos os aparelhos] → keep null; 0 revogadas → «Não havia outros aparelhos com avisos.»', async () => {
    amb = criarAmbiente({ permission: 'granted' }); amb.instalar()
    amb.rotas.GET['/api/push/status'] = { status: 200, body: { ...STATUS_BASE, prefs: { convites: true, vez: false, sessao: false }, aparelhos: { total: 1, itens: [{ id: 'outro', revogado: false }] } } }
    amb.rotas.POST['/api/push/subscriptions/revoke-others'] = { status: 200, body: { revogadas: 0 } }
    render(<Notificacoes />)
    await waitFor(() => expect(variante()).toBe('C'))
    expect(screen.getByText('Você recebe avisos em 1 aparelho.')).toBeInTheDocument()
    const tipos = switchesTipo()
    expect(tipos[0]).not.toBeDisabled() /* total > 0 e prefs !== null → tipos habilitados em C */
    fireEvent.click(screen.getByRole('button', { name: 'Desativar avisos em todos os aparelhos' }))
    await waitFor(() => expect(document.getElementById('conta-notif-feedback')).toHaveTextContent('Não havia outros aparelhos com avisos.'))
    const post = amb.fetchMock.mock.calls.find(([u]) => String(u) === '/api/push/subscriptions/revoke-others')
    expect(JSON.parse(post[1].body)).toEqual({ keep: null })
  })
})

describe('NP-01 · F-09 (AC-403/AC-452) e ordem do bloco (AC-404)', () => {
  it('[Já desbloqueei, verificar] com permissão ainda negada → «Ainda está bloqueado. …» em role=alert, sem recarregar', async () => {
    amb = criarAmbiente({ permission: 'denied' }); amb.instalar()
    amb.rotas.GET['/api/push/status'] = { status: 200, body: STATUS_BASE }
    render(<Notificacoes />)
    await waitFor(() => expect(variante()).toBe('D'))
    fireEvent.click(screen.getByRole('button', { name: /Como desbloquear/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Já desbloqueei, verificar' }))
    await waitFor(() => expect(screen.getByText(/Ainda está bloqueado\./)).toBeInTheDocument())
    expect(amb.chamadas.requestPermission).toBe(0)
  })

  it('[Já desbloqueei, verificar] com permissão granted → assina e vai a B sem chamar requestPermission', async () => {
    amb = criarAmbiente({ permission: 'denied' }); amb.instalar()
    let n = 0
    amb.rotas.GET['/api/push/status'] = () => { n += 1; return { status: 200, body: n === 1 ? STATUS_BASE : { ...STATUS_BASE, prefs: { convites: true, vez: true, sessao: true }, aparelhos: { total: 1, itens: [{ id: 'ps-1', revogado: false }] } } } }
    amb.rotas.POST['/api/push/subscriptions'] = { status: 201, body: { id: 'ps-1' } }
    amb.rotas.PUT['/api/push/prefs'] = (init) => ({ status: 200, body: { prefs: JSON.parse(init.body) } })
    render(<Notificacoes />)
    await waitFor(() => expect(variante()).toBe('D'))
    fireEvent.click(screen.getByRole('button', { name: /Como desbloquear/ }))
    amb.estado.perm = 'granted' /* o usuário desbloqueou no navegador */
    fireEvent.click(screen.getByRole('button', { name: 'Já desbloqueei, verificar' }))
    await waitFor(() => expect(variante()).toBe('B'))
    expect(amb.chamadas.requestPermission).toBe(0)
    expect(document.getElementById('conta-notif-feedback')).toHaveTextContent('Avisos ativados neste aparelho.')
  })

  it('AC-452: visibilitychange → visible com a permissão agora granted troca D → C sem recarregar e sem requestPermission', async () => {
    amb = criarAmbiente({ permission: 'denied' }); amb.instalar()
    amb.rotas.GET['/api/push/status'] = { status: 200, body: { ...STATUS_BASE, prefs: { convites: true, vez: false, sessao: false }, aparelhos: { total: 1, itens: [{ id: 'outro', revogado: false }] } } }
    render(<Notificacoes />)
    await waitFor(() => expect(variante()).toBe('D'))
    amb.estado.perm = 'granted'
    await act(async () => {
      Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' })
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await waitFor(() => expect(variante()).toBe('C'))
    expect(amb.chamadas.requestPermission).toBe(0)
    expect(switchMestre()).not.toBeDisabled()
    expect(switchesTipo()[0]).not.toBeDisabled()
  })

  it('AC-404: a <section> «Notificações» tem aria-labelledby do h2 «Notificações»', async () => {
    amb = criarAmbiente(); amb.instalar()
    amb.rotas.GET['/api/push/status'] = { status: 200, body: STATUS_BASE }
    render(<Notificacoes />)
    await waitFor(() => expect(variante()).toBe('A'))
    const sec = screen.getByRole('region', { name: 'Notificações' })
    expect(sec).toHaveAttribute('aria-labelledby', 'conta-notif-t')
    expect(screen.getByRole('heading', { level: 2, name: 'Notificações' })).toBeInTheDocument()
  })
})

/* =====================================================================
   FIX-PU5 · REV35-02/06/07/10/17 e AC-432 (401) — ajustes do R-PU5
   ===================================================================== */
describe('NP-01 · FIX-PU5 (REV35-02/06/07/10/17, AC-431/AC-432)', () => {
  it('REV35-02: ao revogar nos outros e a linha C78 sumir, o foco vai ao switch mestre (nunca ao body)', async () => {
    amb = criarAmbiente({ permission: 'granted' }); amb.instalar()
    localStorage.setItem('mestral.push.id', 'ps-1')
    localStorage.setItem('mestral.push.ativou', '1')
    let n = 0
    amb.rotas.GET['/api/push/status'] = () => {
      n += 1
      return {
        status: 200,
        body: {
          ...STATUS_BASE,
          prefs: { convites: true, vez: true, sessao: true },
          aparelhos: n === 1
            ? { total: 2, itens: [{ id: 'ps-1', revogado: false }, { id: 'ps-2', revogado: false }] }
            : { total: 1, itens: [{ id: 'ps-1', revogado: false }] },
        },
      }
    }
    amb.rotas.POST['/api/push/subscriptions/revoke-others'] = { status: 200, body: { revogadas: 1 } }
    render(<Notificacoes />)
    await waitFor(() => expect(variante()).toBe('B'))
    const botao = screen.getByRole('button', { name: 'Desativar avisos nos outros aparelhos' })
    botao.focus()
    expect(document.activeElement).toBe(botao)
    fireEvent.click(botao)
    await waitFor(() => expect(document.querySelector('.push-outros')).toBeNull())
    await waitFor(() => expect(document.activeElement).toBe(switchMestre()))
    expect(document.activeElement).not.toBe(document.body)
  })

  it('REV35-06: B com prefs:null reaberto mostra o alerta de AC-414 derivado do estado + [Tentar de novo] salva os 3 tipos', async () => {
    amb = criarAmbiente({ permission: 'granted' }); amb.instalar()
    localStorage.setItem('mestral.push.id', 'ps-1')
    localStorage.setItem('mestral.push.ativou', '1')
    let prefs = null
    amb.rotas.GET['/api/push/status'] = () => ({ status: 200, body: { ...STATUS_BASE, prefs, aparelhos: { total: 1, itens: [{ id: 'ps-1', revogado: false }] } } })
    amb.rotas.PUT['/api/push/prefs'] = (init) => { prefs = JSON.parse(init.body); return { status: 200, body: { prefs } } }
    render(<Notificacoes />)
    await waitFor(() => expect(variante()).toBe('B'))
    expect(screen.getByText('Os avisos foram ativados, mas não consegui salvar o que você quer receber. Tente de novo.')).toBeInTheDocument()
    for (const s of switchesTipo()) { expect(s).toBeDisabled(); expect(s).toHaveAttribute('aria-checked', 'false') }
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    await waitFor(() => expect(switchesTipo()[0]).not.toBeDisabled())
    const put = amb.fetchMock.mock.calls.find(([u]) => String(u) === '/api/push/prefs')
    expect(JSON.parse(put[1].body)).toEqual({ convites: true, vez: true, sessao: true })
    expect(screen.queryByText('Os avisos foram ativados, mas não consegui salvar o que você quer receber. Tente de novo.')).toBeNull()
    expect(switchesTipo()[0]).toHaveAttribute('aria-checked', 'true')
  })

  it('REV35-07: C com faixa «parou» (reparo do boot falhou) — role=alert com religarFalhou + [Tentar de novo] religa o aparelho', async () => {
    amb = criarAmbiente({ permission: 'granted' }); amb.instalar()
    localStorage.setItem('mestral.push.ativou', '1')
    localStorage.setItem('mestral.push.id', 'ps-sumiu')
    let postOk = false
    let temVoltou = false
    amb.rotas.GET['/api/push/status'] = () => ({
      status: 200,
      body: {
        ...STATUS_BASE,
        prefs: { convites: true, vez: true, sessao: true },
        aparelhos: temVoltou ? { total: 1, itens: [{ id: 'ps-voltou', revogado: false }] } : { total: 0, itens: [] },
      },
    })
    amb.rotas.POST['/api/push/subscriptions'] = () => {
      if (!postOk) return { status: 500, body: { error: 'internal_error' } }
      temVoltou = true
      return { status: 201, body: { id: 'ps-voltou' } }
    }
    expect((await P.sincronizar()).resultado).toBe('erro')
    expect(P.lerFaixaPush()).toBe('parou')

    render(<Notificacoes />)
    await waitFor(() => expect(variante()).toBe('C'))
    await waitFor(() => expect(screen.getByText('Não consegui religar os avisos deste aparelho. Tente de novo.')).toBeInTheDocument())
    expect(bloco().querySelector('.ms-alerta[role="alert"]')).toHaveTextContent('Não consegui religar os avisos deste aparelho. Tente de novo.')

    postOk = true
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    await waitFor(() => expect(variante()).toBe('B'))
    expect(document.getElementById('conta-notif-feedback')).toHaveTextContent('Avisos reativados neste aparelho.')
    expect(screen.queryByText('Não consegui religar os avisos deste aparelho. Tente de novo.')).toBeNull()
    expect(P.lerFaixaPush()).toBeNull()
    expect(amb.chamadas.requestPermission).toBe(0)
  })

  it('REV35-10 (AC-431): 429 no PUT de um tipo — alerta role=alert com taxaMsg, 3 tipos disabled, feedback vazio', async () => {
    amb = criarAmbiente({ permission: 'granted' }); amb.instalar()
    localStorage.setItem('mestral.push.id', 'ps-1')
    localStorage.setItem('mestral.push.ativou', '1')
    amb.rotas.GET['/api/push/status'] = { status: 200, body: { ...STATUS_BASE, prefs: { convites: true, vez: true, sessao: true }, aparelhos: { total: 1, itens: [{ id: 'ps-1', revogado: false }] } } }
    amb.rotas.PUT['/api/push/prefs'] = { status: 429, headers: { 'retry-after': '30' }, body: { error: 'too_many_requests' } }
    render(<Notificacoes />)
    await waitFor(() => expect(variante()).toBe('B'))
    fireEvent.click(switchesTipo()[0])
    await waitFor(() => expect(screen.getByText('Muitas tentativas. Aguarde 30 s e tente de novo.')).toBeInTheDocument())
    for (const s of switchesTipo()) { expect(s).toBeDisabled(); expect(s).toHaveAttribute('aria-disabled', 'true') }
    expect(switchMestre()).toHaveAttribute('aria-disabled', 'true')
    /* AC-431: o 429 vive no role=alert, nunca no role=status */
    expect(document.getElementById('conta-notif-feedback')).toHaveTextContent('')
    expect(bloco().querySelector('.ms-alerta[role="alert"]')).toHaveTextContent('Muitas tentativas. Aguarde 30 s e tente de novo.')
  })

  it('REV35-17: ativar() devolve indisponivel (status sem vapidPublicKey) — o clique mostra alerta em vez de ficar mudo', async () => {
    amb = criarAmbiente({ permission: 'default' }); amb.instalar()
    amb.rotas.GET['/api/push/status'] = { status: 200, body: { configurado: true, vapidPublicKey: null, prefs: null, aparelhos: { total: 0, itens: [] } } }
    render(<Notificacoes />)
    await waitFor(() => expect(variante()).toBe('A'))
    fireEvent.click(switchMestre())
    await waitFor(() => expect(screen.getByText('As notificações estão indisponíveis no momento.')).toBeInTheDocument())
    expect(amb.chamadas.requestPermission).toBe(0)
    expect(amb.chamadas.subscribe).toHaveLength(0)
  })

  it('AC-432 (401 no GET /api/push/status): o bloco não cria alerta próprio e não dispara o logout global (FIX-R3(B))', async () => {
    const evento = vi.fn()
    window.addEventListener('mestral:nao-autorizado', evento)
    amb = criarAmbiente({ permission: 'default' }); amb.instalar()
    amb.rotas.GET['/api/push/status'] = { status: 401, body: { error: 'unauthorized' } }
    render(<Notificacoes />)
    await waitFor(() => expect(bloco()).toBeNull())
    await new Promise((r) => setTimeout(r, 20))
    expect(bloco()).toBeNull()
    expect(evento).not.toHaveBeenCalled()
    expect(screen.queryByText('Não consegui abrir suas notificações')).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
    window.removeEventListener('mestral:nao-autorizado', evento)
  })
})
