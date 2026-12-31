/* FIX-SUI — pendências de UI do U8/R11: nonce do GIS (SA-04), reautenticação
   em /conta/definir-senha (SM-01) e /conta/excluir (SA2-01), erros 403 de
   convite (SA3-01/SA3-02), confirmação de e-mail com orientação de senha. */
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, waitFor, act, fireEvent } from '@testing-library/react'
import { ToastProvider } from '../src/components/ui.jsx'
import { AuthProvider } from '../src/context/AuthContext.jsx'
import { Entrar, ConfirmarEmail } from '../src/screens/Auth.jsx'
import { DefinirSenha, ExcluirConta } from '../src/screens/Conta.jsx'
import { Convite, ConviteAceitar } from '../src/screens/Publicas.jsx'
import { novoNonce, iniciarGoogle } from '../src/auth/gsi.js'

function resposta(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (k) => (k.toLowerCase() === 'content-type' ? 'application/json' : (k.toLowerCase() === 'retry-after' ? String(body?.retryAfter ?? '') : null)) },
    json: async () => body,
    text: async () => JSON.stringify(body),
  }
}

function stubBoot({ providers = { google: true, email: true }, user = null, extra } = {}) {
  const fetchMock = vi.fn(async (url, init) => {
    const u = String(url)
    if (u.startsWith('/api/auth/status')) return resposta(200, { setupRequired: false, providers })
    if (u.startsWith('/api/auth/me')) return user ? resposta(200, { user }) : resposta(401, { error: 'unauthorized' })
    if (u.startsWith('/api/campaigns')) return user ? resposta(200, { campaigns: [] }) : resposta(401, { error: 'unauthorized' })
    if (extra) { const r = await extra(u, init); if (r) return r }
    return resposta(404, { error: 'not_found' })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function stubGis() {
  const est = { init: null, prompts: 0 }
  window.__MESTRAL_CONFIG__ = { googleClientId: 'cid.apps.googleusercontent.com' }
  window.google = {
    accounts: {
      id: {
        initialize: vi.fn((cfg) => { est.init = cfg }),
        prompt: vi.fn((cb) => { est.prompts++; if (cb) cb({}) }),
      },
    },
  }
  return est
}

async function montar(ui) {
  await act(async () => { render(<ToastProvider><AuthProvider>{ui}</AuthProvider></ToastProvider>) })
}

function corpoDe(fetchMock, path) {
  const chamada = fetchMock.mock.calls.filter(([u]) => String(u) === path).slice(-1)[0]
  return chamada ? JSON.parse(chamada[1].body) : null
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  delete window.google
  delete window.__MESTRAL_CONFIG__
  window.history.replaceState(null, '', '/')
})

describe('SA-04 — nonce do GIS', () => {
  it('novoNonce gera valor aleatório no intervalo aceito pelo servidor (16..256)', () => {
    const a = novoNonce()
    const b = novoNonce()
    expect(a.length).toBeGreaterThanOrEqual(16)
    expect(a.length).toBeLessThanOrEqual(256)
    expect(a).not.toBe(b)
  })

  it('iniciarGoogle manda nonce ao initialize e entrega (credential, nonce) ao callback; tentativa nova = nonce novo', async () => {
    const est = stubGis()
    const recebidas = []
    await iniciarGoogle({ onCredential: (c, n) => recebidas.push({ c, n }) })
    const cfg = est.init
    expect(typeof cfg.nonce).toBe('string')
    expect(cfg.nonce.length).toBeGreaterThanOrEqual(16)
    expect(cfg.nonce.length).toBeLessThanOrEqual(256)
    act(() => { cfg.callback({ credential: 'x'.repeat(120) }) })
    expect(recebidas).toEqual([{ c: 'x'.repeat(120), n: cfg.nonce }])
    await iniciarGoogle({ onCredential: () => {} })
    expect(est.init.nonce).not.toBe(cfg.nonce)
  })

  it('useGoogle envia { credential, nonce } para POST /api/auth/google e o 401 de nonce usa a mensagem existente', async () => {
    const est = stubGis()
    let corpo = null
    const fetchMock = stubBoot({
      extra: (u, init) => {
        if (u === '/api/auth/google') { corpo = JSON.parse(init.body); return resposta(401, { error: 'google_token_invalid' }) }
        return null
      },
    })
    await montar(<Entrar query={{}} />)
    await waitFor(() => expect(document.querySelector('h1')).toBeTruthy())
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Continuar com o Google/ })) })
    await waitFor(() => expect(est.init).toBeTruthy())
    expect(est.init.nonce.length).toBeGreaterThanOrEqual(16)
    await act(async () => { est.init.callback({ credential: 'c'.repeat(120) }) })
    expect(await screen.findByText('Não consegui concluir o acesso pelo Google. Tente de novo ou entre com e-mail e senha.')).toBeTruthy()
    expect(corpo).toEqual({ credential: 'c'.repeat(120), nonce: est.init.nonce })
    expect(fetchMock.mock.calls.some(([u]) => String(u) === '/api/auth/google')).toBe(true)
  })
})

describe('SM-01 — /conta/definir-senha exige reautenticação', () => {
  const SO_GOOGLE = { id: 'u1', name: 'Léo', email: 'leo@exemplo.com', hasPassword: false, hasGoogle: true }

  it('conta Google: só mostra o campo de senha depois de confirmar com o Google, e envia credential', async () => {
    const est = stubGis()
    const fetchMock = stubBoot({
      user: SO_GOOGLE,
      extra: (u, init) => {
        if (u === '/api/auth/set-password') {
          return resposta(200, { user: { ...SO_GOOGLE, hasPassword: true } })
        }
        return null
      },
    })
    await montar(<DefinirSenha />)
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Definir senha' })).toBeTruthy())
    expect(screen.queryByLabelText('Nova senha')).toBeNull()
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Confirmar com o Google' })) })
    await waitFor(() => expect(est.init).toBeTruthy())
    expect(est.init.nonce.length).toBeGreaterThanOrEqual(16)
    await act(async () => { est.init.callback({ credential: 'g'.repeat(120) }) })
    const campo = await screen.findByLabelText('Nova senha')
    expect(screen.getByText('Confirmado com o Google. Escolha a nova senha.')).toBeTruthy()
    fireEvent.change(campo, { target: { value: 'frase-nova-123' } })
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Salvar senha' })) })
    await waitFor(() => expect(window.location.pathname).toBe('/conta'))
    expect(corpoDe(fetchMock, '/api/auth/set-password')).toEqual({ newPassword: 'frase-nova-123', credential: 'g'.repeat(120) })
  })

  it('401 reauth_required limpa a confirmação e volta ao passo do Google (nada mudou)', async () => {
    const est = stubGis()
    stubBoot({
      user: SO_GOOGLE,
      extra: (u) => (u === '/api/auth/set-password' ? resposta(401, { error: 'reauth_required' }) : null),
    })
    await montar(<DefinirSenha />)
    await waitFor(() => expect(screen.getByRole('button', { name: 'Confirmar com o Google' })).toBeTruthy())
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Confirmar com o Google' })) })
    await waitFor(() => expect(est.init).toBeTruthy())
    await act(async () => { est.init.callback({ credential: 'h'.repeat(120) }) })
    fireEvent.change(await screen.findByLabelText('Nova senha'), { target: { value: 'frase-nova-123' } })
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Salvar senha' })) })
    expect(await screen.findByText('Confirme de novo com o Google')).toBeTruthy()
    expect(screen.queryByLabelText('Nova senha')).toBeNull()
    expect(screen.getByRole('button', { name: 'Confirmar com o Google' })).toBeTruthy()
    expect(window.location.pathname).toBe('/')
  })

  it('conta sem Google (convite por e-mail): oferece o link de confirmação no e-mail', async () => {
    const fetchMock = stubBoot({
      user: { id: 'u2', name: 'Nova', email: 'nova@exemplo.com', hasPassword: false, hasGoogle: false },
      extra: (u) => (u === '/api/auth/forgot-password' ? resposta(202, { status: 'link_sent' }) : null),
    })
    await montar(<DefinirSenha />)
    await waitFor(() => expect(screen.getByRole('button', { name: 'Enviar link para criar a senha' })).toBeTruthy())
    expect(screen.queryByLabelText('Nova senha')).toBeNull()
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Enviar link para criar a senha' })) })
    expect(await screen.findByText(/Mandamos um link para nova@exemplo\.com\. Abra o link para criar a sua senha/)).toBeTruthy()
    expect(corpoDe(fetchMock, '/api/auth/forgot-password')).toEqual({ email: 'nova@exemplo.com' })
  })
})

describe('SA2-01 — exclusão de conta só-Google exige reautenticação', () => {
  const SO_GOOGLE = { id: 'u1', name: 'Léo', email: 'leo@exemplo.com', hasPassword: false, hasGoogle: true }
  const IMPACT = { user: SO_GOOGLE, memberships: [], onlyUser: false }

  it('botão exige confirmação Google + EXCLUIR, envia credential (sem email) e trata 401 reauth_required', async () => {
    const est = stubGis()
    let chamadas = 0
    const fetchMock = stubBoot({
      user: SO_GOOGLE,
      extra: (u) => {
        if (u === '/api/auth/account/impact') return resposta(200, IMPACT)
        if (u === '/api/auth/account/delete') { chamadas++; return chamadas === 1 ? resposta(401, { error: 'reauth_required' }) : resposta(200, { deleted: true }) }
        return null
      },
    })
    await montar(<ExcluirConta />)
    const submit = await screen.findByRole('button', { name: 'Excluir minha conta' })
    expect(submit.disabled).toBe(true)
    expect(document.querySelector('.ms-falta').textContent).toContain('confirmar com o Google')
    expect(screen.queryByLabelText('E-mail da conta')).toBeNull()
    fireEvent.change(screen.getByLabelText('Digite EXCLUIR'), { target: { value: 'EXCLUIR' } })
    expect(submit.disabled).toBe(true)
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Confirmar com o Google' })) })
    await waitFor(() => expect(est.init).toBeTruthy())
    await act(async () => { est.init.callback({ credential: 'd'.repeat(120) }) })
    expect(await screen.findByText('Confirmado com o Google. Digite EXCLUIR para liberar o botão.')).toBeTruthy()
    await waitFor(() => expect(screen.getByRole('button', { name: 'Excluir minha conta' }).disabled).toBe(false))

    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Excluir minha conta' })) })
    expect(await screen.findByText('Confirme de novo com o Google')).toBeTruthy()
    expect(corpoDe(fetchMock, '/api/auth/account/delete')).toEqual({ confirm: 'EXCLUIR', credential: 'd'.repeat(120) })
    // o comprovante é de uso único: volta ao passo de confirmação
    await waitFor(() => expect(screen.getByRole('button', { name: 'Excluir minha conta' }).disabled).toBe(true))
    expect(screen.getByRole('button', { name: 'Confirmar com o Google' })).toBeTruthy()
    expect(window.location.pathname).toBe('/')

    // nova confirmação → credencial nova → exclui
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Confirmar com o Google' })) })
    await waitFor(() => expect(window.google.accounts.id.initialize.mock.calls.length).toBe(2))
    await act(async () => { est.init.callback({ credential: 'e'.repeat(120) }) })
    await waitFor(() => expect(screen.getByRole('button', { name: 'Excluir minha conta' }).disabled).toBe(false))
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Excluir minha conta' })) })
    await waitFor(() => expect(window.location.pathname).toBe('/conta/excluida'))
  })
})

describe('SA3-01 / SA3-02 — convites e confirmação de e-mail', () => {
  const CONVITE = { campaignName: 'Mesa Teste', role: 'player', expiresAt: '2030-01-01T00:00:00.000Z', inviterName: 'Mestra', emailMasked: 'c•••@exemplo.com', legacyLinkOnly: false, sessionEmailMatches: null, alreadyMember: null, campaignId: null }

  it('ConviteAceitar: 403 invite_email_mismatch mostra a mensagem clara e não cria nada', async () => {
    const fetchMock = stubBoot({
      providers: { google: false, email: true },
      extra: (u, init) => {
        if (u.startsWith('/api/invites/tok0000000001') && init?.method === 'POST') return resposta(403, { error: 'invite_email_mismatch' })
        if (u.startsWith('/api/invites/tok0000000001')) return resposta(200, CONVITE)
        return null
      },
    })
    await montar(<ConviteAceitar token="tok0000000001" />)
    await waitFor(() => expect(screen.getByRole('heading', { name: /Entrar em/ })).toBeTruthy())
    fireEvent.change(screen.getByLabelText('Seu nome'), { target: { value: 'Pessoa' } })
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'outro@exemplo.com' } })
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'frase-comprida-123' } })
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Aceitar convite e entrar' })) })
    expect(await screen.findByText('Este convite foi enviado para outro e-mail')).toBeTruthy()
    expect(screen.getByText(/Para aceitar, use o e-mail c•••@exemplo\.com/)).toBeTruthy()
    expect(window.location.pathname).toBe('/')
    expect(fetchMock.mock.calls.some(([u]) => String(u) === '/api/invites/tok0000000001/accept')).toBe(true)
  })

  it('ConviteAceitar com convite por e-mail: conta pendente → tela «Confirme seu e-mail» (não cai na Mesa)', async () => {
    stubBoot({
      providers: { google: false, email: true },
      extra: (u, init) => {
        if (u.startsWith('/api/invites/tok0000000002/accept') && init?.method === 'POST') return resposta(201, { user: { id: 'u9', name: 'Nova', email: 'nova@exemplo.com', hasPassword: true, hasGoogle: false }, campaignId: 'c1' })
        if (u.startsWith('/api/invites/tok0000000002')) return resposta(200, CONVITE)
        if (u.startsWith('/api/campaigns')) return resposta(200, { campaigns: [] })
        return null
      },
    })
    await montar(<ConviteAceitar token="tok0000000002" />)
    await waitFor(() => expect(screen.getByRole('heading', { name: /Entrar em/ })).toBeTruthy())
    fireEvent.change(screen.getByLabelText('Seu nome'), { target: { value: 'Nova' } })
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'nova@exemplo.com' } })
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'frase-comprida-123' } })
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Aceitar convite e entrar' })) })
    expect(await screen.findByRole('heading', { name: 'Confirme seu e-mail' })).toBeTruthy()
    expect(screen.getByText(/Sua conta fica pendente até você confirmar o e-mail/)).toBeTruthy()
    expect(screen.getByText(/defina a sua senha em «Sua conta» → «Definir senha»/)).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Ir para Minhas campanhas' })).toBeTruthy()
    expect(window.location.pathname).toBe('/')
  })

  it('Convite (join): 403 invite_email_mismatch explica e oferece «Sair e usar outra conta»', async () => {
    stubBoot({
      user: { id: 'u1', name: 'Outra', email: 'outra@exemplo.com', hasPassword: true, hasGoogle: false },
      extra: (u, init) => {
        if (u.startsWith('/api/invites/tok0000000003/join') && init?.method === 'POST') return resposta(403, { error: 'invite_email_mismatch' })
        if (u.startsWith('/api/invites/tok0000000003')) return resposta(200, { ...CONVITE, sessionEmailMatches: true, alreadyMember: false })
        return null
      },
    })
    await montar(<Convite token="tok0000000003" />)
    await waitFor(() => expect(screen.getByRole('button', { name: 'Entrar nesta mesa' })).toBeTruthy())
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Entrar nesta mesa' })) })
    expect(await screen.findByText('Este convite foi enviado para outro e-mail. Saia e entre com a conta do e-mail convidado para entrar nesta mesa.')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Sair e usar outra conta' })).toBeTruthy()
    expect(window.location.pathname).toBe('/')
  })

  it('ConfirmarEmail: conta confirmada sem senha orienta «Definir senha» (e leva a /conta/definir-senha)', async () => {
    stubBoot({
      extra: (u, init) => {
        if (u.startsWith('/api/auth/verify-email') && init?.method === 'POST') return resposta(200, { user: { id: 'u7', name: 'Nova', email: 'nova@exemplo.com', hasPassword: false, hasGoogle: false } })
        if (u.startsWith('/api/campaigns')) return resposta(200, { campaigns: [] })
        return null
      },
    })
    await montar(<ConfirmarEmail query={{ token: 't'.repeat(43) }} />)
    expect(await screen.findByRole('heading', { name: 'E-mail confirmado' })).toBeTruthy()
    expect(screen.getByText('Sua conta está confirmada. Agora defina a sua senha para entrar com e-mail e senha.')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Continuar para o Mestral' })).toBeTruthy()
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Definir senha' })) })
    await waitFor(() => expect(window.location.pathname).toBe('/conta/definir-senha'))
  })

  it('ConfirmarEmail: conta que já tem senha mantém o «Continuar» simples', async () => {
    stubBoot({
      extra: (u, init) => {
        if (u.startsWith('/api/auth/verify-email') && init?.method === 'POST') return resposta(200, { user: { id: 'u8', name: 'Antiga', email: 'antiga@exemplo.com', hasPassword: true, hasGoogle: false } })
        if (u.startsWith('/api/campaigns')) return resposta(200, { campaigns: [] })
        return null
      },
    })
    await montar(<ConfirmarEmail query={{ token: 't'.repeat(43) }} />)
    expect(await screen.findByRole('heading', { name: 'E-mail confirmado' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Definir senha' })).toBeNull()
  })
})
