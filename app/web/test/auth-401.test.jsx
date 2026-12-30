import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'
import { ToastProvider } from '../src/components/ui.jsx'
import { AuthProvider, useAuth } from '../src/context/AuthContext.jsx'
import { outboxKey, enfileirar } from '../src/outbox.js'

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

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })

describe('401 (sessão expirada) — limpa o aparelho como o logout (R2-14/S-07 + R2-06/S-02)', () => {
  it('remove cache de leitura, fila da conta, fila legada e ajuda; e volta o usuário a anônimo', async () => {
    const fetchMock = vi.fn(async (url) => {
      if (String(url).startsWith('/api/auth/status')) return resposta(200, { setupRequired: false })
      if (String(url).startsWith('/api/auth/me')) return resposta(200, { user: { id: 'u1', name: 'Rafa' } })
      if (String(url).startsWith('/api/campaigns')) return resposta(200, { campaigns: [] })
      return resposta(404, { error: 'not_found' })
    })
    vi.stubGlobal('fetch', fetchMock)

    localStorage.setItem('mestral.cache.v1.u1', JSON.stringify({ 'events:c1': { data: {}, em: 'x' } }))
    localStorage.setItem('mestral.ajuda.v1.u1', JSON.stringify({ apontamentos: { mesa: true } }))
    enfileirar({ id: 'r1', campaignId: 'c1', tipo: 'mensagem', payload: { body: 'oi' }, autorId: 'u1', autorNome: 'Rafa', hora: '21:00' })
    localStorage.setItem('mestral:outbox:v1', JSON.stringify([{ id: 'legado', autorId: 'outro' }]))

    render(<ToastProvider><AuthProvider><Sonda /></AuthProvider></ToastProvider>)
    await waitFor(() => expect(screen.getByTestId('quem')).toHaveTextContent('Rafa'))
    expect(localStorage.getItem(outboxKey('u1'))).not.toBeNull()

    await act(async () => { window.dispatchEvent(new CustomEvent('mestral:nao-autorizado')) })
    await waitFor(() => expect(screen.getByTestId('quem')).toHaveTextContent('anonimo'))
    expect(localStorage.getItem('mestral.cache.v1.u1')).toBeNull()
    expect(localStorage.getItem('mestral.ajuda.v1.u1')).toBeNull()
    expect(localStorage.getItem(outboxKey('u1'))).toBeNull()
    expect(localStorage.getItem('mestral:outbox:v1')).toBeNull()
  })
})
