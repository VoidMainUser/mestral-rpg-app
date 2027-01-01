/* FIX-A11Y · A11Y-01…04 da auditoria A11Y1 (evidencia/pos-fase-b/a11y-auditoria.md §3):
   - A11Y-01: chips de tipo do Catálogo — nome acessível contém o texto visível (WCAG 2.5.3)
   - A11Y-02: botão de destinatário do Compositor — idem («Para: …»)
   - A11Y-03: Mesa tem <h1> (só para leitor, sem duplicar título visível)
   - A11Y-04: Ajuda marca UM só destino como página atual (sem aba/dock marcados)
   O critério de «nome contém o texto visível» imita o axe-core
   (label-content-name-mismatch: tokens alfanuméricos em subsequência contígua). */
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { render, screen, cleanup, waitFor, fireEvent } from '@testing-library/react'
import { Catalogo } from '../src/screens/Biblioteca.jsx'
import { Compositor } from '../src/components/Compositor.jsx'
import { Mesa } from '../src/screens/Mesa.jsx'
import { Ajuda } from '../src/screens/Ajuda.jsx'
import { CampaignShell } from '../src/components/Shells.jsx'
import { ToastProvider } from '../src/components/ui.jsx'
import { AuthProvider } from '../src/context/AuthContext.jsx'

let campMock = {}
vi.mock('../src/context/CampaignContext.jsx', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useCampanha: () => campMock }
})
const authMock = { user: { name: 'Mestra', email: 'm@e.local' }, sair: async () => {} }
vi.mock('../src/context/AuthContext.jsx', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useAuth: () => authMock }
})

function campBase(extra = {}) {
  return {
    cid: 'c1', uid: 'u1', papel: 'gm', gm: true,
    campanha: { id: 'c1', name: 'Crônicas do Vale', system: 'D&D 5e 2024', status: 'active', createdAt: '2026-01-02T10:00:00Z' },
    membros: [{ userId: 'u1', name: 'Mestra', role: 'gm', joinedAt: '2026-01-02T10:00:00Z' }],
    personagens: [], combate: null, eventos: [], eventosVisiveis: [], fila: [],
    presenca: [], ws: 'online', online: true, onlineParaEscrita: true, carregando: false, erro: null,
    wsAviso: null, reconectadoAte: 0, cachedAt: null, hasMore: false, carregandoAnteriores: false,
    recarregar() {}, recarregarCampanha: async () => {}, reconectar() {},
    ...extra,
  }
}

/* Tokens como o axe-core (curateTokens): NFKD, não-alfanumérico vira espaço, minúsculas. */
function palavras(texto) {
  return String(texto || '')
    .normalize('NFKD')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim().toLowerCase()
    .split(/\s+/).filter(Boolean)
}
function nomeContemTextoVisivel(visivel, nome) {
  const v = palavras(visivel)
  const n = palavras(nome)
  if (!v.length) return true
  for (let i = 0; i + v.length <= n.length; i++) {
    if (v.every((p, j) => p === n[i + j])) return true
  }
  return false
}

const TIPOS = {
  types: [
    { type: 'conditions', label: 'Condições', count: 15 },
    { type: 'spells', label: 'Magias', count: 339 },
  ],
}

function resposta(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (k) => (k.toLowerCase() === 'content-type' ? 'application/json' : null) },
    json: async () => body,
    text: async () => JSON.stringify(body),
  }
}

beforeEach(() => {
  campMock = campBase()
  window.history.replaceState(null, '', '/c/c1/mesa')
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  try { localStorage.clear() } catch { /* ignora */ }
  try { sessionStorage.clear() } catch { /* ignora */ }
})

describe('A11Y-01 · chips de tipo do Catálogo — nome acessível × texto visível (WCAG 2.5.3)', () => {
  it('cada chip tem aria-label começando pelo texto visível «Tipo N», sem «:»', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url) => {
      if (String(url).startsWith('/api/catalog/types')) return resposta(200, TIPOS)
      return resposta(404, { error: 'not_found' })
    }))
    const { container } = render(<ToastProvider><AuthProvider><Catalogo /></AuthProvider></ToastProvider>)
    await waitFor(() => expect(container.querySelectorAll('.cat-tipo').length).toBe(TIPOS.types.length))
    const chips = [...container.querySelectorAll('.cat-tipo')]
    expect(chips.length).toBe(2)
    chips.forEach((chip, i) => {
      const t = TIPOS.types[i]
      const visivel = chip.textContent.replace(/\s+/g, ' ').trim()
      const nome = chip.getAttribute('aria-label')
      // texto visível = «Condições 15» etc. (o espaço entre <b> e <span> existe no DOM)
      expect(visivel).toBe(t.label + ' ' + t.count)
      expect(nome).toBe(t.label + ' ' + t.count + ' registros no catálogo')
      expect(nome).not.toContain(':')
      expect(nome.startsWith(visivel)).toBe(true)
      expect(nomeContemTextoVisivel(visivel, nome)).toBe(true)
      // nome acessível de fato usado pelo leitor = o aria-label
      expect(screen.getByRole('button', { name: nome })).toBe(chip)
    })
    // clicar em «Magias 339» continua filtrando pelo tipo
    fireEvent.click(chips[1])
    await waitFor(() => expect(String(vi.mocked(fetch).mock.calls.map((c) => String(c[0])).find((u) => u.includes('/api/catalog/search')) || '')).toContain('type=spells'))
  })
})

describe('A11Y-02 · Compositor — botão de destinatário com nome acessível «Para: …»', () => {
  const destinos = [{ id: 'mesa', nome: 'a mesa' }, { id: 'u-gm', nome: 'o mestre' }]
  function props(extra = {}) {
    return { gm: false, destinos, dest: 'mesa', texto: '', onTexto: vi.fn(), onEnviar: vi.fn(), expr: '1d20', onAbrirExpr: vi.fn(), cd: null, onAbrirCd: vi.fn(), privada: false, onTogglePrivada: vi.fn(), onRolar: vi.fn(), onAbrirDest: vi.fn(), filaCount: 0, ...extra }
  }

  it('destino «a mesa»: aria-label «Para: a mesa» e texto visível «Para: a mesa ▾»', () => {
    render(<Compositor {...props()} />)
    const btn = screen.getByRole('button', { name: 'Para: a mesa' })
    expect(btn.getAttribute('aria-label')).toBe('Para: a mesa')
    expect(btn).toHaveAttribute('aria-haspopup', 'dialog')
    const visivel = btn.textContent.replace('▾', '').trim()
    expect(visivel).toBe('Para: a mesa')
    expect(nomeContemTextoVisivel(visivel, btn.getAttribute('aria-label'))).toBe(true)
  })

  it('sussurro: aria-label «Para: sussurro para o mestre» contém «Para: o mestre» (texto visível)', () => {
    render(<Compositor {...props({ dest: 'u-gm' })} />)
    const btn = screen.getByRole('button', { name: 'Para: sussurro para o mestre' })
    expect(btn).toHaveClass('ms-chip--ligado')
    const visivel = btn.textContent.replace('▾', '').trim()
    expect(visivel).toBe('Para: o mestre')
    // mesma subsequência contígua que o axe exige (label-content-name-mismatch)
    expect(nomeContemTextoVisivel(visivel, btn.getAttribute('aria-label'))).toBe(true)
  })
})

describe('A11Y-03 · Mesa tem um só <h1> (só para leitor) dentro do <main>', () => {
  it('h1 «Mesa» com .ap-h1.ms-sr, 1 nó, sem título visível duplicado; skip-link intacto', () => {
    window.history.replaceState(null, '', '/c/c1/mesa')
    const { container } = render(<ToastProvider><AuthProvider><Mesa /></AuthProvider></ToastProvider>)
    const h1s = container.querySelectorAll('h1')
    expect(h1s.length).toBe(1)
    const h1 = h1s[0]
    expect(h1.textContent).toBe('Mesa')
    expect(h1).toHaveClass('ap-h1')
    expect(h1).toHaveClass('ms-sr') // título só para leitor — não duplica título visível
    expect(h1.closest('main#conteudo')).not.toBeNull()
    // não há outro «Mesa» visível como título da página (só a aba do shell)
    const titulos = [...container.querySelectorAll('h1, h2')].map((h) => h.textContent.replace(/\s+/g, ' ').trim())
    expect(titulos.filter((t) => t === 'Mesa')).toHaveLength(1)
    // navegação por teclado segue: skip-link primeiro no DOM, aponta para #conteudo
    const primeiro = container.querySelector('.app > a')
    expect(primeiro).toHaveClass('ms-skip-link')
    expect(primeiro.getAttribute('href')).toBe('#conteudo')
  })
})

describe('A11Y-04 · Ajuda marca UM só destino como página atual (aria-current="page")', () => {
  function montarAjuda(origem) {
    window.history.replaceState(null, '', '/c/c1/ajuda')
    sessionStorage.setItem('mestral.ajuda.origem', origem)
    return render(<ToastProvider><AuthProvider><Ajuda /></AuthProvider></ToastProvider>)
  }

  for (const origem of ['mesa', 'biblioteca', 'campanha']) {
    it('origem «' + origem + '»: só o botão «Ajuda» está marcado — nenhuma aba/dock is-ativa', () => {
      const { container } = montarAjuda(origem)
      const atuais = [...container.querySelectorAll('[aria-current="page"]')]
      expect(atuais).toHaveLength(1)
      expect(atuais[0].getAttribute('aria-label')).toBe('Ajuda')
      expect(atuais[0].getAttribute('href')).toBe('/c/c1/ajuda')
      // nenhuma aba/dock marcada visualmente (is-ativa) nem por aria-current
      expect(container.querySelectorAll('.ms-aba.is-ativa')).toHaveLength(0)
      expect(container.querySelectorAll('.ms-dock__item.is-ativa')).toHaveLength(0)
      expect(container.querySelectorAll('.ms-abas [aria-current], .ms-dock [aria-current]')).toHaveLength(0)
      // a origem continua valendo só para o «Voltar para …»
      const voltar = container.querySelector('.voltar-link')
      expect(voltar.getAttribute('href')).toBe(origem === 'campanha' ? '/c/c1/mesa' : '/c/c1/' + origem)
    })
  }

  it('regressão: fora da Ajuda (Mesa) a aba ativa e o dock continuam marcados (1 por navegação)', () => {
    window.history.replaceState(null, '', '/c/c1/mesa')
    const { container } = render(<CampaignShell aba="mesa"><p>x</p></CampaignShell>)
    expect(container.querySelectorAll('.ms-abas [aria-current="page"]')).toHaveLength(1)
    expect(container.querySelectorAll('.ms-dock [aria-current="page"]')).toHaveLength(1)
    expect(container.querySelector('.ms-aba.is-ativa').getAttribute('href')).toBe('/c/c1/mesa')
    expect(container.querySelector('a[aria-label="Ajuda"]').getAttribute('aria-current')).toBeNull()
  })
})
