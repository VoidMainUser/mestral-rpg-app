import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, waitFor, act, fireEvent, cleanup } from '@testing-library/react'
import { ToastProvider } from '../src/components/ui.jsx'
import { AuthProvider } from '../src/context/AuthContext.jsx'
import { Entrar, CriarConta, EsqueciSenha, RedefinirSenha } from '../src/screens/Auth.jsx'
import { extrairConvite } from '../src/screens/Publicas.jsx'
import { obterClientIdGoogle, iniciarGoogle, GIS_SRC } from '../src/auth/gsi.js'
import { Conta } from '../src/screens/Conta.jsx'

function resposta(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (k) => (k.toLowerCase() === 'content-type' ? 'application/json' : (k.toLowerCase() === 'retry-after' ? String(body?.retryAfter ?? '') : null)) },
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

async function montar(ui) {
  await act(async () => { render(<ToastProvider><AuthProvider>{ui}</AuthProvider></ToastProvider>) })
  await waitFor(() => expect(document.querySelector('h1')).toBeTruthy())
}

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); window.history.replaceState(null, '', '/') })

describe('Entrar (AV-01) — estados e acessibilidade', () => {
  it('mostra Google (desabilitado com razão quando providers.google=false), divisor e formulário', async () => {
    stubBoot()
    await montar(<Entrar query={{}} />)
    expect(screen.getByRole('heading', { name: 'Entrar na mesa' })).toBeTruthy()
    const g = screen.getByRole('button', { name: /Continuar com o Google/ })
    expect(g.disabled).toBe(true)
    expect(screen.getByText('O acesso pelo Google está indisponível agora. Entre com e-mail e senha.')).toBeTruthy()
    expect(screen.getByText('ou entre com e-mail e senha')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Esqueci minha senha' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Criar conta' })).toBeTruthy()
    expect(screen.queryByText(/não envia e-mail nem gera código/)).toBeNull()
  })

  it('erro de campo: e-mail vazio e senha vazia (sem alerta geral)', async () => {
    stubBoot()
    await montar(<Entrar query={{}} />)
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText('Digite seu e-mail.')).toBeTruthy()
    expect(screen.getByText('Digite sua senha.')).toBeTruthy()
  })

  it('mostrar/ocultar senha alterna type e aria-pressed', async () => {
    stubBoot()
    await montar(<Entrar query={{}} />)
    const campo = screen.getByLabelText('Senha')
    expect(campo.type).toBe('password')
    const btn = screen.getByRole('button', { name: 'Mostrar senha' })
    expect(btn.getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(btn)
    expect(campo.type).toBe('text')
    expect(screen.getByRole('button', { name: 'Ocultar senha' }).getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar senha' }))
    expect(campo.type).toBe('password')
  })

  it('401 invalid_credentials mostra o alerta legível', async () => {
    stubBoot((u) => (u === '/api/auth/login' ? resposta(401, { error: 'invalid_credentials' }) : null))
    await montar(<Entrar query={{}} />)
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'ana@x.com' } })
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'senha-errada-123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText('E-mail ou senha não conferem. Confira e tente de novo.')).toBeTruthy()
    expect(screen.getByText('Não foi possível entrar')).toBeTruthy()
  })

  it('429 mostra a mensagem e desabilita o envio', async () => {
    stubBoot((u) => (u === '/api/auth/login' ? resposta(429, { error: 'too_many_requests', retryAfter: 30 }) : null))
    await montar(<Entrar query={{}} />)
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'ana@x.com' } })
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'senha-qualquer-123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText(/Muitas tentativas\. Aguarde 30 s/)).toBeTruthy()
    expect(screen.getByRole('button', { name: /Entrar/ }).disabled).toBe(true)
  })

  it('403 email_not_verified mostra o aviso com botão de reenviar', async () => {
    stubBoot((u) => (u === '/api/auth/login' ? resposta(403, { error: 'email_not_verified' }) : null))
    await montar(<Entrar query={{}} />)
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'ana@x.com' } })
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'senha-qualquer-123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText('Falta confirmar seu e-mail')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Reenviar link de ativação' })).toBeTruthy()
  })

  it('motivo=sessao mostra o aviso com voltar e perdidos', async () => {
    stubBoot()
    await montar(<Entrar query={{ motivo: 'sessao', voltar: '/c/c1/mesa', perdidos: '2' }} />)
    expect(screen.getByText('Sua sessão expirou.')).toBeTruthy()
    expect(screen.getByText('Depois de entrar, você volta para onde estava.')).toBeTruthy()
    expect(screen.getByText('Você tinha 2 itens ainda não enviados — eles não foram entregues.')).toBeTruthy()
  })
})

describe('Criar conta / Esqueci / Redefinir', () => {
  it('Criar conta valida campos e navega para /criar-conta/enviado no 202 (sem denunciar conta existente)', async () => {
    stubBoot((u) => (u === '/api/auth/register' ? resposta(202, { status: 'link_sent' }) : null))
    await montar(<CriarConta />)
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(await screen.findByText('Digite seu nome.')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Seu nome'), { target: { value: 'Ana' } })
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'ana@exemplo.com' } })
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'frase-curta-123' } })
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Criar conta' })) })
    await waitFor(() => expect(window.location.pathname).toBe('/criar-conta/enviado'))
  })

  it('Esqueci: resposta 202 é sempre a mesma navegação', async () => {
    stubBoot((u) => (u === '/api/auth/forgot-password' ? resposta(202, { status: 'link_sent' }) : null))
    await montar(<EsqueciSenha />)
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'naoexiste@exemplo.com' } })
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Enviar link' })) })
    await waitFor(() => expect(window.location.pathname).toBe('/esqueci-senha/enviado'))
  })

  it('Redefinir sem token mostra Link incompleto', async () => {
    stubBoot()
    await montar(<RedefinirSenha query={{}} />)
    expect(screen.getByRole('heading', { name: 'Link incompleto' })).toBeTruthy()
  })

  it('Redefinir com token inválido (410) mostra «Este link não vale mais»', async () => {
    stubBoot((u) => (u === '/api/auth/reset-password' ? resposta(410, { error: 'link_invalid' }) : null))
    await montar(<RedefinirSenha query={{ token: 'x'.repeat(43) }} />)
    fireEvent.change(screen.getByLabelText('Nova senha'), { target: { value: 'frase-nova-123' } })
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Salvar nova senha' })) })
    expect(await screen.findByRole('heading', { name: 'Este link não vale mais' })).toBeTruthy()
  })

  /* U7-A1 — token lixo/curto: «não vale mais» ANTES de digitar (sem campo de senha). */
  it('Redefinir com token de formato inválido mostra «Este link não vale mais» sem o formulário', async () => {
    stubBoot()
    await montar(<RedefinirSenha query={{ token: 'lixo123' }} />)
    expect(screen.getByRole('heading', { name: 'Este link não vale mais' })).toBeTruthy()
    expect(screen.queryByLabelText('Nova senha')).toBeNull()
    expect(screen.getByRole('link', { name: 'Pedir novo link' })).toBeTruthy()
  })

  /* U7-A1 — link já usado neste aparelho: reabrir mostra «não vale mais» sem formulário. */
  it('Redefinir reaberto após sucesso mostra «Este link não vale mais» sem o formulário', async () => {
    stubBoot((u) => (u === '/api/auth/reset-password' ? resposta(200, { status: 'password_changed' }) : null))
    const token = 'y'.repeat(43)
    await montar(<RedefinirSenha query={{ token }} />)
    fireEvent.change(screen.getByLabelText('Nova senha'), { target: { value: 'frase-nova-123' } })
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Salvar nova senha' })) })
    await waitFor(() => expect(window.location.pathname).toBe('/entrar'))
    // reabre o mesmo link (F5/voltar)
    window.history.replaceState(null, '', '/')
    cleanup()
    await montar(<RedefinirSenha query={{ token }} />)
    expect(screen.getByRole('heading', { name: 'Este link não vale mais' })).toBeTruthy()
    expect(screen.queryByLabelText('Nova senha')).toBeNull()
  })
})

describe('Conta (CM-01)', () => {
  it('mostra seções, botão Sua conta e o estado só-Google com Definir senha', async () => {
    const fetchMock = stubBoot()
    fetchMock.mockImplementation(async (url) => {
      const u = String(url)
      if (u.startsWith('/api/auth/status')) return resposta(200, { setupRequired: false, providers: { google: true, email: true } })
      if (u.startsWith('/api/auth/me')) return resposta(200, { user: { id: 'u1', name: 'Léo', email: 'leo@exemplo.com', hasPassword: false, hasGoogle: true } })
      if (u.startsWith('/api/campaigns')) return resposta(200, { campaigns: [] })
      return resposta(404, { error: 'not_found' })
    })
    await act(async () => { render(<ToastProvider><AuthProvider><Conta /></AuthProvider></ToastProvider>) })
    expect(await screen.findByRole('heading', { name: 'Sua conta' })).toBeTruthy()
    expect(screen.getByText('leo@exemplo.com')).toBeTruthy()
    expect(screen.getByText('Você entra com o Google.')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Definir senha' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Excluir minha conta' })).toBeTruthy()
  })
})

describe('extrairConvite (L-03)', () => {
  it('aceita caminho e URL do domínio (ou mesmo host)', () => {
    const tok = 'a'.repeat(43)
    expect(extrairConvite('/convite/' + tok)).toEqual({ caminho: '/convite/' + tok })
    expect(extrairConvite('https://mestral-rpg.com.br/convite/' + tok)).toEqual({ caminho: '/convite/' + tok })
    expect(extrairConvite('/convite/curto')).toHaveProperty('erro')
    expect(extrairConvite('https://evil.example/convite/' + tok)).toHaveProperty('erro')
    expect(extrairConvite('')).toHaveProperty('erro')
  })
})

describe('GIS (gsi.js) — client_id em runtime e fluxo de credencial', () => {
  it('lê o client_id de /config.json (não do bundle)', async () => {
    const fetchMock = vi.fn(async () => resposta(200, { googleClientId: 'abc.apps.googleusercontent.com' }))
    vi.stubGlobal('fetch', fetchMock)
    const id = await obterClientIdGoogle()
    expect(id).toBe('abc.apps.googleusercontent.com')
    expect(fetchMock.mock.calls[0][0]).toBe('/config.json')
  })

  it('iniciarGoogle inicializa com o client_id e entrega a credencial do callback', async () => {
    window.__MESTRAL_CONFIG__ = { googleClientId: 'cid.apps.googleusercontent.com' }
    const init = vi.fn()
    const prompt = vi.fn((cb) => { if (cb) cb({}) })
    window.google = { accounts: { id: { initialize: init, prompt } } }
    let recebida = ''
    await iniciarGoogle({ onCredential: (c) => { recebida = c } })
    expect(init).toHaveBeenCalled()
    const cfg = init.mock.calls[0][0]
    expect(cfg.client_id).toBe('cid.apps.googleusercontent.com')
    act(() => { cfg.callback({ credential: 'x'.repeat(120) }) })
    expect(recebida).toBe('x'.repeat(120))
    delete window.google
    delete window.__MESTRAL_CONFIG__
    void GIS_SRC
  })
})
