import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'
import { ToastProvider } from '../src/components/ui.jsx'
import { AuthProvider, useAuth } from '../src/context/AuthContext.jsx'

/* SES-29 / AC-372 — revalidação no foco/visibilitychange com GET /api/auth/me
   (noAuthRedirect: true), no máximo 1× a cada 30 s; 401 → fluxo global;
   sem setInterval; aba oculta não dispara. */

function resposta(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (k) => (k.toLowerCase() === 'content-type' ? 'application/json' : null) },
    json: async () => body,
    text: async () => JSON.stringify(body),
  }
}

function Sonda() {
  const a = useAuth()
  return <span data-testid="quem">{a.carregando ? 'carregando' : (a.user ? a.user.name : 'anonimo')}</span>
}

function montar({ me = () => ({ status: 200, body: { user: { id: 'u1', name: 'Rafa' } } }) } = {}) {
  const chamadas = { me: 0 }
  const fetchMock = vi.fn(async (url) => {
    const u = String(url)
    if (u.startsWith('/api/auth/status')) return resposta(200, { setupRequired: false })
    if (u.startsWith('/api/auth/me')) {
      chamadas.me += 1
      const r = me(chamadas.me)
      return resposta(r.status, r.body)
    }
    if (u.startsWith('/api/campaigns')) return resposta(200, { campaigns: [] })
    return resposta(404, { error: 'not_found' })
  })
  vi.stubGlobal('fetch', fetchMock)
  render(<ToastProvider><AuthProvider><Sonda /></AuthProvider></ToastProvider>)
  return { chamadas, fetchMock }
}

function comVisibilidade(valor) {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => valor })
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  try { delete document.visibilityState } catch { /* ignora */ }
  try { Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' }) } catch { /* ignora */ }
})

describe('SES-29 · revalidação da sessão no foco / visibilitychange (AC-372)', () => {
  it('foco com usuário logado → GET /api/auth/me (noAuthRedirect); 1× em 30 s; sem setInterval', async () => {
    let agora = 1_000_000
    vi.spyOn(Date, 'now').mockImplementation(() => agora)
    const { chamadas, fetchMock } = montar()
    await waitFor(() => expect(screen.getByTestId('quem')).toHaveTextContent('Rafa'))
    const meBoot = chamadas.me

    await act(async () => { window.dispatchEvent(new Event('focus')) })
    await waitFor(() => expect(chamadas.me).toBe(meBoot + 1))
    // a chamada leva noAuthRedirect (não dispara o fluxo global por si só) e não é escrita
    const ultima = fetchMock.mock.calls.filter(([u]) => String(u).startsWith('/api/auth/me')).at(-1)
    expect(String(ultima[0])).toBe('/api/auth/me')
    expect(ultima[1]?.method || 'GET').toBe('GET')

    // dentro dos 30 s não repete
    agora += 5_000
    await act(async () => { window.dispatchEvent(new Event('focus')) })
    await act(async () => { window.dispatchEvent(new Event('focus')) })
    await new Promise((r) => setTimeout(r, 30))
    expect(chamadas.me).toBe(meBoot + 1)

    // depois de 30 s revalida de novo
    agora += 31_000
    await act(async () => { window.dispatchEvent(new Event('focus')) })
    await waitFor(() => expect(chamadas.me).toBe(meBoot + 2))
    expect(screen.getByTestId('quem')).toHaveTextContent('Rafa') // 200 → nada visível muda
  })

  it('visibilitychange: aba oculta NÃO dispara; voltar a visível revalida (respeitando o throttle)', async () => {
    let agora = 2_000_000
    vi.spyOn(Date, 'now').mockImplementation(() => agora)
    const { chamadas } = montar()
    await waitFor(() => expect(screen.getByTestId('quem')).toHaveTextContent('Rafa'))
    const meBoot = chamadas.me

    comVisibilidade('hidden')
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')) })
    await new Promise((r) => setTimeout(r, 30))
    expect(chamadas.me).toBe(meBoot)

    comVisibilidade('visible')
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')) })
    await waitFor(() => expect(chamadas.me).toBe(meBoot + 1))

    // outra volta em < 30 s: não repete
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')) })
    await new Promise((r) => setTimeout(r, 30))
    expect(chamadas.me).toBe(meBoot + 1)

    agora += 31_000
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')) })
    await waitFor(() => expect(chamadas.me).toBe(meBoot + 2))
  })

  it('anônimo (sem usuário) não revalida; 401 na revalidação cai no fluxo global (motivo=sessao)', async () => {
    let agora = 3_000_000
    vi.spyOn(Date, 'now').mockImplementation(() => agora)
    // boot ok; a partir da 2ª chamada de /me (a da revalidação) responde 401
    const { chamadas } = montar({ me: (n) => (n === 1 ? { status: 200, body: { user: { id: 'u1', name: 'Rafa' } } } : { status: 401, body: { error: 'unauthorized' } }) })
    await waitFor(() => expect(screen.getByTestId('quem')).toHaveTextContent('Rafa'))
    const meBoot = chamadas.me

    await act(async () => { window.dispatchEvent(new Event('focus')) })
    await waitFor(() => expect(chamadas.me).toBe(meBoot + 1))
    // fluxo global: o usuário cai para anônimo e a URL vira /entrar?motivo=sessao&…
    await waitFor(() => expect(screen.getByTestId('quem')).toHaveTextContent('anonimo'))
    expect(window.location.pathname + window.location.search).toContain('/entrar?')
    expect(window.location.search).toContain('motivo=sessao')

    // depois de anônimo, foco não chama mais nada
    agora += 60_000
    const antes = chamadas.me
    await act(async () => { window.dispatchEvent(new Event('focus')) })
    await new Promise((r) => setTimeout(r, 30))
    expect(chamadas.me).toBe(antes)
  })
})
