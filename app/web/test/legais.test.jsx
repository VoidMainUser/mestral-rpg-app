/* PR · Páginas públicas de Privacidade (/privacidade) e Termos (/termos):
   conteúdo obrigatório (LGPD, SRD/WotC, contacto pendente sem e-mail falso),
   hierarquia de títulos, links de volta e índice Documentos. */
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { ToastProvider } from '../src/components/ui.jsx'
import { AuthProvider } from '../src/context/AuthContext.jsx'
import { Privacidade, Termos, Documentos, VIGENCIA } from '../src/screens/Legais.jsx'
import { casarRota, checarAcesso } from '../src/router.js'

function resposta(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (k) => (k.toLowerCase() === 'content-type' ? 'application/json' : null) },
    json: async () => body,
    text: async () => JSON.stringify(body),
  }
}

function montar(ui) {
  const fetchMock = vi.fn(async (url) => {
    if (String(url).startsWith('/api/auth/status')) return resposta(200, { setupRequired: false })
    return resposta(401, { error: 'unauthorized' })
  })
  vi.stubGlobal('fetch', fetchMock)
  return render(<ToastProvider><AuthProvider>{ui}</AuthProvider></ToastProvider>)
}

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })

describe('páginas legais públicas', () => {
  it('rotas /privacidade, /termos e /documentos são públicas (sem sessão)', () => {
    const anon = { setupRequired: false, user: null, campanhas: [] }
    for (const p of ['/privacidade', '/termos', '/documentos']) {
      const r = casarRota(p)
      expect(r.nome, p).toBe(p.slice(1))
      expect(checarAcesso(r, anon), p).toBeNull()
    }
  })

  it('Privacidade: h1 único, seções h2, LGPD e subprocessadores', async () => {
    const { container } = montar(<Privacidade />)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Política de Privacidade'))
    expect(container.querySelectorAll('h1')).toHaveLength(1)
    const h2 = [...container.querySelectorAll('h2')].map((e) => e.textContent)
    expect(h2.length).toBeGreaterThanOrEqual(8)
    const texto = container.textContent
    for (const termo of ['LGPD', 'Fly.io', 'Google', 'Resend', 'mestral_sid', 'Argon2id', 'hash', '30 dias', 'Vigente em ' + VIGENCIA, 'Seus direitos', 'Sua conta → Excluir minha conta', '90 dias', 'excluir a sua conta pelo próprio app']) {
      expect(texto, termo).toContain(termo)
    }
    expect(screen.getByRole('heading', { level: 1 }).closest('main')).not.toBeNull()
    expect(container.querySelector('a[href="/entrar"]')).not.toBeNull()
  })

  it('Privacidade: contato pendente registrado e nenhum e-mail inventado', async () => {
    const { container } = montar(<Privacidade />)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toBeTruthy())
    expect(container.textContent).toContain('pendente de definição')
    const emails = (container.textContent.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || [])
    expect(emails).toEqual([])
  })

  it('Termos: uso aceitável, conteúdo do usuário, SRD 5.2.1 não afiliado à WotC e «como está»', async () => {
    const { container } = montar(<Termos />)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Termos de Serviço'))
    expect(container.querySelectorAll('h1')).toHaveLength(1)
    const texto = container.textContent
    for (const termo of ['Uso aceitável', 'seu', 'System Reference Document 5.2.1', 'CC BY 4.0', 'não é afiliado', 'Wizards of the Coast', 'como está', 'Alterações', 'Vigente em ' + VIGENCIA, 'Excluir minha conta']) {
      expect(texto, termo).toContain(termo)
    }
    expect(container.querySelector('a[href="/privacidade"]')).not.toBeNull()
    expect(container.querySelector('a[href="/licenca"]')).not.toBeNull()
  })

  it('Documentos: índice com os três documentos linkados', async () => {
    const { container } = montar(<Documentos />)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Documentos'))
    for (const href of ['/privacidade', '/termos', '/licenca']) {
      expect(container.querySelector('a[href="' + href + '"]'), href).not.toBeNull()
    }
  })
})
