import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, waitFor, act, cleanup, fireEvent } from '@testing-library/react'
import { ToastProvider } from '../src/components/ui.jsx'
import { AuthProvider, useAuth, comTeto, TETO_BOOT_MS } from '../src/context/AuthContext.jsx'
import { Entrar } from '../src/screens/Auth.jsx'
import { Landing } from '../src/screens/Landing.jsx'
import { CampoTexto, CampoSenha } from '../src/components/auth.jsx'
import { iniciarGoogle, tipoNotificacaoGoogle } from '../src/auth/gsi.js'
import { textoMeusPersonagens, textoJogadorSaindo } from '../src/screens/Campanha.jsx'

function resposta(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (k) => (k.toLowerCase() === 'content-type' ? 'application/json' : null) },
    json: async () => body,
    text: async () => JSON.stringify(body),
  }
}

function stubBoot(extra) {
  const fetchMock = vi.fn(async (url, init) => {
    const u = String(url)
    if (u.startsWith('/api/auth/status')) return resposta(200, { setupRequired: false, providers: { google: false, email: true } })
    if (u.startsWith('/api/auth/me')) return resposta(401, { error: 'unauthorized' })
    if (u.startsWith('/api/campaigns')) return resposta(401, { error: 'unauthorized' })
    if (extra) { const r = await extra(u, init); if (r) return r }
    return resposta(404, { error: 'not_found' })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  delete window.google
  delete window.__MESTRAL_CONFIG__
  window.history.replaceState(null, '', '/')
})

/* REV11-01 — «Sair da campanha» do jogador: frases completas, sem placeholder literal. */
describe('REV11-01 — copy de «Sair da campanha» do jogador', () => {
  it('1 personagem: «Seu personagem X … editá-lo … apagá-la»', () => {
    const t = textoJogadorSaindo(['Lira'])
    expect(t).toContain('Seu personagem Lira fica na mesa — você não vai poder editá-lo; o mestre continua vendo a ficha e pode apagá-la.')
    expect(t).not.toMatch(/[{}]/)
    expect(t).not.toContain('editá-ele')
    expect(t).not.toContain('apagá-{as}')
    expect(t).toContain('Se voltar com um convite novo, usando a mesma conta, seus personagens voltam a ser seus.')
  })

  it('2 e 3+ personagens: plural correto', () => {
    const dois = textoJogadorSaindo(['Lira', 'Bram'])
    expect(dois).toContain('Seus personagens Lira e Bram ficam na mesa — você não vai poder editá-los; o mestre continua vendo as fichas e pode apagá-las.')
    const tres = textoJogadorSaindo(['Lira', 'Bram', 'Nina'])
    expect(tres).toContain('Seus personagens Lira, Bram e mais 1 ficam na mesa — você não vai poder editá-los; o mestre continua vendo as fichas e pode apagá-las.')
    expect(textoMeusPersonagens([])).toBeNull()
  })

  it('sem personagens: bloco sem promessa de personagens', () => {
    const t = textoJogadorSaindo([])
    expect(t).toBe('Você deixa de ver esta mesa e de receber as mensagens dela. As mensagens e rolagens que você já mandou ficam no feed. Para voltar, precisa de um convite novo.')
  })
})

/* REV11-03 — aria-describedby aponta só ids reais existentes ([ajuda, erro] filtrados). */
describe('REV11-03 — aria-describedby de CampoTexto/CampoSenha', () => {
  it('CampoTexto sem dica e com erro aponta para o span do erro existente', () => {
    render(<CampoTexto rotulo="Apelido" erro="Erro de exemplo">{(p) => <input {...p} />}</CampoTexto>)
    const campo = screen.getByLabelText('Apelido')
    const ids = (campo.getAttribute('aria-describedby') || '').split(' ').filter(Boolean)
    expect(ids.length).toBe(1)
    const alvo = document.getElementById(ids[0])
    expect(alvo).toBeTruthy()
    expect(alvo.textContent).toContain('Erro de exemplo')
  })

  it('CampoTexto com dica e erro referencia os dois ids existentes', () => {
    render(<CampoTexto rotulo="E-mail" dica="Dica aqui" erro="Erro aqui">{(p) => <input {...p} />}</CampoTexto>)
    const campo = screen.getByLabelText('E-mail')
    const ids = (campo.getAttribute('aria-describedby') || '').split(' ').filter(Boolean)
    expect(ids.length).toBe(2)
    for (const id of ids) expect(document.getElementById(id)).toBeTruthy()
    expect(screen.getByText('Dica aqui').id).toBe(ids[0])
    expect(screen.getByText('Erro aqui').id).toBe(ids[1])
  })

  it('CamposSenha sem ajuda e com erro aponta para o erro; com requisitos referencia os dois', () => {
    const { unmount } = render(<CampoSenha rotulo="Senha" value="" onChange={() => {}} erro="Senha inválida" />)
    const campo = screen.getByLabelText('Senha')
    const ids = (campo.getAttribute('aria-describedby') || '').split(' ').filter(Boolean)
    expect(ids.length).toBe(1)
    const alvo = document.getElementById(ids[0])
    expect(alvo).toBeTruthy()
    expect(alvo.textContent).toContain('Senha inválida')
    unmount()
    render(<CampoSenha rotulo="Nova senha" value="" onChange={() => {}} requisitos erro="Senha curta" />)
    const campo2 = screen.getByLabelText('Nova senha')
    const ids2 = (campo2.getAttribute('aria-describedby') || '').split(' ').filter(Boolean)
    expect(ids2.length).toBe(2)
    for (const id of ids2) expect(document.getElementById(id)).toBeTruthy()
  })
})

/* REV11-05 — motivo/perdidos saem da URL após o anúncio (replaceState), preservando voltar. */
describe('REV11-05 — motivo/perdidos não persistem no reload', () => {
  it('remove só motivo e perdidos da URL, preserva voltar e mantém o aviso na tela', async () => {
    stubBoot()
    window.history.replaceState(null, '', '/entrar?motivo=sessao&voltar=%2Fc%2Fc1%2Fmesa&perdidos=2')
    await act(async () => { render(<ToastProvider><AuthProvider><Entrar query={{ motivo: 'sessao', voltar: '/c/c1/mesa', perdidos: '2' }} /></AuthProvider></ToastProvider>) })
    await waitFor(() => expect(document.querySelector('h1')).toBeTruthy())
    expect(screen.getByText('Sua sessão expirou.')).toBeTruthy()
    expect(screen.getByText('Você tinha 2 itens ainda não enviados — eles não foram entregues.')).toBeTruthy()
    const params = new URLSearchParams(window.location.search)
    expect(params.get('motivo')).toBeNull()
    expect(params.get('perdidos')).toBeNull()
    expect(params.get('voltar')).toBe('/c/c1/mesa')
    // «F5»: recarrega com a URL limpa → o aviso não se repete
    cleanup()
    await act(async () => { render(<ToastProvider><AuthProvider><Entrar query={{ voltar: '/c/c1/mesa' }} /></AuthProvider></ToastProvider>) })
    await waitFor(() => expect(document.querySelector('h1')).toBeTruthy())
    expect(screen.queryByText('Sua sessão expirou.')).toBeNull()
  })
})

/* REV11-02 — teto de 10 s (AbortController) no boot e em carregarCampanhas. */
describe('REV11-02 — teto de 10 s (LA-15/AX-14)', () => {
  it('comTeto aborta o signal e rejeita com tempo_esgotado ao estourar o prazo', async () => {
    vi.useFakeTimers()
    let recebido = null
    const p = comTeto(10_000, (signal) => { recebido = signal; return new Promise(() => {}) }).catch((e) => e)
    await vi.advanceTimersByTimeAsync(0)
    expect(recebido).toBeTruthy()
    expect(recebido.aborted).toBe(false)
    await vi.advanceTimersByTimeAsync(10_000)
    const erro = await p
    expect(recebido.aborted).toBe(true)
    expect(erro.code).toBe('tempo_esgotado')
    expect(TETO_BOOT_MS).toBe(10_000)
  })

  it('boot pendurado cai na faixa de erro com [Tentar de novo] após 10 s (nunca spinner infinito)', async () => {
    vi.useFakeTimers()
    const fetchMock = vi.fn((url, init) => new Promise((_, reject) => {
      const s = init && init.signal
      if (s) s.addEventListener('abort', () => { const e = new Error('aborted'); e.name = 'AbortError'; reject(e) })
    }))
    vi.stubGlobal('fetch', fetchMock)
    await act(async () => { render(<ToastProvider><AuthProvider><Landing /></AuthProvider></ToastProvider>) })
    expect(fetchMock.mock.calls[0][0]).toBe('/api/auth/status')
    const sinal = fetchMock.mock.calls[0][1].signal
    expect(sinal).toBeTruthy()
    expect(sinal.aborted).toBe(false)
    await act(async () => { await vi.advanceTimersByTimeAsync(10_000) })
    expect(sinal.aborted).toBe(true)
    expect(screen.getByText('Não consegui falar com o servidor agora. Tente de novo em instantes.')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeTruthy()
  })

  it('carregarCampanhas também tem teto de 10 s', async () => {
    vi.useFakeTimers()
    stubBoot()
    let promessa = null
    function Probe() {
      const auth = useAuth()
      return <button type="button" onClick={() => { promessa = auth.carregarCampanhas().catch((e) => e) }}>recarregar</button>
    }
    await act(async () => { render(<ToastProvider><AuthProvider><Probe /></AuthProvider></ToastProvider>) })
    await act(async () => { await vi.advanceTimersByTimeAsync(0) })
    const fetchMock = vi.fn((url, init) => new Promise((_, reject) => {
      const s = init && init.signal
      if (s) s.addEventListener('abort', () => { const e = new Error('aborted'); e.name = 'AbortError'; reject(e) })
    }))
    vi.stubGlobal('fetch', fetchMock)
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'recarregar' })) })
    expect(fetchMock.mock.calls[0][1].signal).toBeTruthy()
    await act(async () => { await vi.advanceTimersByTimeAsync(10_000) })
    const erro = await promessa
    expect(fetchMock.mock.calls[0][1].signal.aborted).toBe(true)
    expect(erro.code).toBe('tempo_esgotado')
  })
})

/* REV11-06 — cancelamento do prompt do Google avisa onCancel; cancel → literal google_cancelado. */
describe('REV11-06 — dispensa/cancelamento do prompt do Google', () => {
  it('tipoNotificacaoGoogle lê moment.type (e type direto); callback avisa cancel/skipped', async () => {
    expect(tipoNotificacaoGoogle({ moment: { type: 'cancel' } })).toBe('cancel')
    expect(tipoNotificacaoGoogle({ moment: { type: 'skipped' } })).toBe('skipped')
    expect(tipoNotificacaoGoogle({})).toBe('')
    window.__MESTRAL_CONFIG__ = { googleClientId: 'cid.apps.googleusercontent.com' }
    for (const notif of [{ moment: { type: 'cancel' } }, { moment: { type: 'skipped' } }, {}]) {
      const prompt = vi.fn((cb) => { if (cb) cb(notif) })
      window.google = { accounts: { id: { initialize: vi.fn(), prompt } } }
      const onCancel = vi.fn()
      const onCredential = vi.fn()
      await iniciarGoogle({ onCredential, onCancel })
      if (notif.moment) expect(onCancel).toHaveBeenCalledWith(notif.moment.type)
      else expect(onCancel).not.toHaveBeenCalled()
      expect(onCredential).not.toHaveBeenCalled()
    }
  })

  it('useGoogle: cancelar o prompt mostra o literal google_cancelado e destrava o botão', async () => {
    const fetchMock = vi.fn(async (url) => {
      const u = String(url)
      if (u.startsWith('/api/auth/status')) return resposta(200, { setupRequired: false, providers: { google: true, email: true } })
      if (u.startsWith('/api/auth/me')) return resposta(401, { error: 'unauthorized' })
      if (u.startsWith('/api/campaigns')) return resposta(401, { error: 'unauthorized' })
      if (u.startsWith('/config.json')) return resposta(200, { googleClientId: 'cid.apps.googleusercontent.com' })
      return resposta(404, { error: 'not_found' })
    })
    vi.stubGlobal('fetch', fetchMock)
    const prompt = vi.fn((cb) => { if (cb) cb({ moment: { type: 'cancel' } }) })
    window.google = { accounts: { id: { initialize: vi.fn(), prompt } } }
    await act(async () => { render(<ToastProvider><AuthProvider><Entrar query={{}} /></AuthProvider></ToastProvider>) })
    await waitFor(() => expect(document.querySelector('h1')).toBeTruthy())
    const botao = screen.getByRole('button', { name: /Continuar com o Google/ })
    await act(async () => { fireEvent.click(botao) })
    expect(await screen.findByText('Você cancelou o acesso pelo Google. Tente de novo ou entre com e-mail e senha.')).toBeTruthy()
    await waitFor(() => expect(screen.getByRole('button', { name: /Continuar com o Google/ }).disabled).toBe(false))
  })
})
