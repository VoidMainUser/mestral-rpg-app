/* IB4 · barra de topo (engrenagem real, tema sol/lua, ?), tema global e «< Mesa»
   nas configurações — contrato do IB1 (TO-01…TO-24) + forma do IB2 (ux\25). */
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { TEMA_KEY, temaAtual, definirTema, assinarTema } from '../src/theme.js'
import { BotaoTema, CampaignShell, PublicShell, VoltarLink } from '../src/components/Shells.jsx'
import { Ajuda } from '../src/screens/Ajuda.jsx'
import { Membros, Ajustes, Convites } from '../src/screens/Campanha.jsx'

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const indexHtml = readFileSync(resolve(WEB, 'index.html'), 'utf8')
const topo = readFileSync(resolve(WEB, 'src/styles/topo.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

/* Contextos mockados: o objeto `campMock` é reescrito por teste. */
let campMock = {}
vi.mock('../src/context/CampaignContext.jsx', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useCampanha: () => campMock }
})
let authMock = { user: { name: 'Mestra', email: 'm@e.local' }, sair: async () => {} }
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

beforeEach(() => {
  campMock = campBase()
  window.history.replaceState(null, '', '/')
})

afterEach(() => {
  cleanup()
  document.documentElement.removeAttribute('data-tema')
  document.documentElement.classList.remove('tema-trocando')
  try { localStorage.clear() } catch { /* ignora */ }
  try { sessionStorage.clear() } catch { /* ignora */ }
})

describe('IB4 · sprite e CSS do topo (C66/C67/C68/C69)', () => {
  it('sprite troca a engrenagem pelo desenho do IB2 (dentes + furo, sem raios) e mantém sol/lua/?', () => {
    const eng = /<symbol id="i-engrenagem"[^>]*>([\s\S]*?)<\/symbol>/.exec(indexHtml)?.[1] || ''
    expect(eng).toContain('A10.15')
    expect(eng).toContain('fill-rule="evenodd"')
    expect(eng).not.toMatch(/M12 8a4 4|M12 3v3|M12 2\.5v2\.5|M12 2\.5v2\.5/)
    // não compartilha a composição «círculo + raios radiais» do sol
    expect(eng).not.toMatch(/<circle/)
    const sol = /<symbol id="i-sol"[^>]*>([\s\S]*?)<\/symbol>/.exec(indexHtml)?.[1] || ''
    expect(sol).toContain('r="4.2"')
    expect(sol).toContain('stroke-width="2"')
    const lua = /<symbol id="i-lua"[^>]*>([\s\S]*?)<\/symbol>/.exec(indexHtml)?.[1] || ''
    expect(lua).toContain('M20.4 14.8')
    const ajuda = /<symbol id="i-ajuda"[^>]*>([\s\S]*?)<\/symbol>/.exec(indexHtml)?.[1] || ''
    expect(ajuda).toContain('r="9.4"')
    expect(ajuda).toContain('r="1"')
  })

  it('index.html importa topo.css depois de ds.css/app.css/auth.css/landing.css', () => {
    const ordem = ['ds.css', 'app.css', 'auth.css', 'landing.css', 'topo.css'].map((f) => indexHtml.indexOf('/src/styles/' + f))
    expect(ordem.every((i) => i > -1)).toBe(true)
    expect(ordem).toEqual([...ordem].sort((a, b) => a - b))
  })

  it('topo.css: alvo 44, glifo 24, destino atual por forma (barra), reduced-motion e scroll-margin 53 px', () => {
    expect(topo).toMatch(/\.ms-topo-btn\{[^}]*width:\s*var\(--alvo-min\)/)
    expect(topo).toMatch(/\.ms-topo-btn\{[^}]*height:\s*var\(--alvo-min\)/)
    expect(topo).toMatch(/\.ms-topo-btn svg\{[^}]*width:\s*var\(--icone-topo\)/)
    expect(topo).toMatch(/--icone-topo:\s*24px/)
    expect(topo).toMatch(/\.ms-topo-btn\[aria-current="page"\]::after\{[^}]*height:\s*3px/)
    expect(topo).toMatch(/prefers-reduced-motion:\s*reduce\)\{ \.ms-topo-btn\{ transition:\s*none/)
    expect(topo).toMatch(/scroll-margin-top:\s*calc\(var\(--faixa-subabas-visivel\) \+ var\(--esp-2\)\)/)
    expect(topo).toMatch(/\.app-cab__acoes\{[^}]*gap:\s*var\(--esp-topo\)/)
    expect(topo).toMatch(/\.app-cab \.app-cab__voltar:hover\{/)
  })
})

describe('IB4 · tema global (TO-12…TO-16)', () => {
  it('assinarTema entrega o atual na inscrição, avisa cada definirTema e cancela a assinatura', () => {
    const vistas = []
    const off = assinarTema((t) => vistas.push(t))
    expect(vistas).toEqual(['escuro'])
    definirTema('claro')
    expect(vistas).toEqual(['escuro', 'claro'])
    definirTema('escuro')
    expect(vistas).toEqual(['escuro', 'claro', 'escuro'])
    off()
    definirTema('claro')
    expect(vistas).toEqual(['escuro', 'claro', 'escuro'])
  })

  it('BotaoTema: lua no escuro, nome = ação, title literal, sem aria-pressed; alterna e persiste', async () => {
    const { container } = render(<BotaoTema />)
    const btn = screen.getByRole('button', { name: 'Mudar para o tema claro' })
    expect(btn.className).toContain('ms-topo-btn')
    expect(btn.getAttribute('aria-pressed')).toBeNull()
    expect(btn.getAttribute('title')).toBe('Tema escuro — toque para claro')
    expect(btn.querySelector('use').getAttribute('href')).toBe('#i-lua')
    expect(container.querySelector('[data-anuncio-tema]').textContent).toBe('') // nada no carregamento

    fireEvent.click(btn)
    expect(document.documentElement.getAttribute('data-tema')).toBe('claro')
    expect(localStorage.getItem(TEMA_KEY)).toBe('claro')
    const agora = screen.getByRole('button', { name: 'Mudar para o tema escuro' })
    expect(agora.getAttribute('title')).toBe('Tema claro — toque para escuro')
    expect(agora.querySelector('use').getAttribute('href')).toBe('#i-sol')
    await waitFor(() => expect(container.querySelector('[data-anuncio-tema]').textContent).toBe('Tema claro ativado — vale só neste aparelho.'))

    fireEvent.click(agora)
    expect(document.documentElement.hasAttribute('data-tema')).toBe(false)
    expect(localStorage.getItem(TEMA_KEY)).toBe('escuro')
    await waitFor(() => expect(container.querySelector('[data-anuncio-tema]').textContent).toBe('Tema escuro ativado (padrão) — vale só neste aparelho.'))
    expect(screen.getByRole('button', { name: 'Mudar para o tema claro' })).toBeTruthy()
  })

  it('PublicShell mantém um único botão de tema (sem ? nem ⚙ fora da campanha)', () => {
    const { container } = render(<PublicShell><h1>Minhas campanhas</h1></PublicShell>)
    expect(container.querySelectorAll('button.ms-topo-btn')).toHaveLength(1)
    expect(screen.queryByRole('link', { name: 'Ajuda' })).toBeNull()
    expect(screen.queryByRole('link', { name: 'Configurações da campanha' })).toBeNull()
    expect(container.querySelectorAll('svg use[href="#i-lua"]')).toHaveLength(1)
  })
})

describe('IB4 · barra do shell da campanha (TO-05…TO-11, TO-21/TO-22)', () => {
  it('3 botões à direita na ordem tema → Ajuda → ⚙, com os nomes do contrato e sem «Campanha» no ⚙', () => {
    window.history.replaceState(null, '', '/c/c1/mesa')
    const { container } = render(<CampaignShell aba="mesa"><p>x</p></CampaignShell>)
    const acoes = container.querySelector('.app-cab__acoes')
    expect(acoes).toBeTruthy()
    const botoes = [...acoes.children]
    // BotaoTema devolve um fragmento (button + span sr) — filtra só os controls
    const controles = botoes.filter((el) => el.matches('button, a'))
    expect(controles).toHaveLength(3)
    expect(controles[0].tagName).toBe('BUTTON')
    expect(controles[0].getAttribute('aria-label')).toBe('Mudar para o tema claro')
    expect(controles[1].getAttribute('aria-label')).toBe('Ajuda')
    expect(controles[1].getAttribute('href')).toBe('/c/c1/ajuda')
    expect(controles[2].getAttribute('aria-label')).toBe('Configurações da campanha')
    expect(controles[2].getAttribute('href')).toBe('/c/c1/campanha')
    expect(container.querySelector('[aria-label="Campanha"]')).toBeNull()
    // ordem de DOM real (Tab)
    const todos = [...container.querySelectorAll('.app-cab button, .app-cab a')].map((el) => el.getAttribute('aria-label'))
    expect(todos).toEqual(['Voltar para Campanhas', 'Mudar para o tema claro', 'Ajuda', 'Configurações da campanha'])
    // nenhum fica marcado na Mesa
    expect(controles[1].getAttribute('aria-current')).toBeNull()
    expect(controles[2].getAttribute('aria-current')).toBeNull()
  })

  it('aria-current vem do pathname: ? na Ajuda (mesmo com aba="campanha"), ⚙ nas configurações', () => {
    window.history.replaceState(null, '', '/c/c1/ajuda')
    const { container, unmount } = render(<CampaignShell aba="campanha"><p>x</p></CampaignShell>)
    let ajuda = container.querySelector('a[aria-label="Ajuda"]')
    let eng = container.querySelector('a[aria-label="Configurações da campanha"]')
    expect(ajuda.getAttribute('aria-current')).toBe('page')
    expect(eng.getAttribute('aria-current')).toBeNull() // REV16-02: aba='campanha' NÃO marca o ⚙ na Ajuda
    unmount()

    for (const rota of ['/c/c1/campanha', '/c/c1/campanha/convites', '/c/c1/campanha/ajustes']) {
      window.history.replaceState(null, '', rota)
      const r = render(<CampaignShell aba="campanha"><p>x</p></CampaignShell>)
      expect(r.container.querySelector('a[aria-label="Configurações da campanha"]').getAttribute('aria-current')).toBe('page', rota)
      expect(r.container.querySelector('a[aria-label="Ajuda"]').getAttribute('aria-current')).toBeNull()
      r.unmount()
    }
  })

  it('papel só quando conhecido: omitido no carregamento/erro, «Mestre»/«Jogador» quando sabido', () => {
    campMock = campBase({ carregando: true, campanha: null, membros: [], papel: null, gm: false })
    const { container, unmount } = render(<CampaignShell aba="mesa"><p>x</p></CampaignShell>)
    expect(container.querySelector('.app-cab__t b').textContent).toBe('Campanha')
    expect(container.querySelector('.app-cab__t small')).toBeNull()
    expect(container.querySelectorAll('.app-cab__acoes button, .app-cab__acoes a')).toHaveLength(3)
    unmount()

    campMock = campBase({ papel: 'player', gm: false })
    render(<CampaignShell aba="mesa"><p>x</p></CampaignShell>)
    expect(document.querySelector('.app-cab__t small').textContent).toBe('Jogador')
  })
})

describe('IB4 · «< Mesa» nas configurações (TO-17/TO-18/TO-20)', () => {
  it('Membros (mestre): «< Mesa» é o primeiro item do <main>, antes das sub-abas', () => {
    const { container } = render(<Membros />)
    const main = container.querySelector('main#conteudo .app-col')
    const primeiro = main.firstElementChild
    expect(primeiro.tagName).toBe('A')
    expect(primeiro.getAttribute('href')).toBe('/c/c1/mesa')
    expect(primeiro.getAttribute('aria-label')).toBe('Voltar para a Mesa')
    expect(primeiro.textContent).toContain('Mesa')
    expect(primeiro.className).toContain('voltar-link')
    expect(primeiro.className).toContain('voltar-mesa')
    // acima das sub-abas (tablist)
    const subabas = main.querySelector('[role="tablist"]')
    expect(subabas).toBeTruthy()
    expect(primeiro.compareDocumentPosition(subabas) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('Membros (jogador): «< Mesa» presente sem sub-abas, acima do kicker', () => {
    campMock = campBase({ papel: 'player', gm: false })
    const { container } = render(<Membros />)
    const main = container.querySelector('main#conteudo .app-col')
    expect(main.firstElementChild.getAttribute('aria-label')).toBe('Voltar para a Mesa')
    expect(main.querySelector('[role="tablist"]')).toBeNull()
    const kicker = main.querySelector('.ap-kicker')
    expect(main.firstElementChild.compareDocumentPosition(kicker) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('«< Mesa» aparece em Membros/Convites/Ajustes carregando e erro; Ajustes offline; e nunca na Mesa', () => {
    campMock = campBase({ carregando: true, campanha: null, membros: [], papel: null, gm: false })
    for (const Tela of [Membros, Convites]) {
      const r = render(<Tela />)
      expect(r.container.querySelector('main#conteudo a[aria-label="Voltar para a Mesa"]').getAttribute('href')).toBe('/c/c1/mesa')
      r.unmount()
    }
    campMock = campBase({ erro: { offline: true }, campanha: null, membros: [], papel: null, gm: false })
    const rErro = render(<Membros />)
    expect(rErro.container.querySelector('main#conteudo a[aria-label="Voltar para a Mesa"]')).toBeTruthy()
    rErro.unmount()

    campMock = campBase({ onlineParaEscrita: false })
    const rOff = render(<Ajustes />)
    expect(rOff.container.querySelector('main#conteudo a[aria-label="Voltar para a Mesa"]')).toBeTruthy()
    rOff.unmount()

    campMock = campBase({ carregando: true, campanha: null, papel: null, gm: false })
    const rCar = render(<Ajustes />)
    expect(rCar.container.querySelector('main#conteudo a[aria-label="Voltar para a Mesa"]')).toBeTruthy()
    rCar.unmount()

    campMock = campBase()
    const rAjustes = render(<Ajustes />)
    const primeiro = rAjustes.container.querySelector('main#conteudo .app-col').firstElementChild
    expect(primeiro.getAttribute('aria-label')).toBe('Voltar para a Mesa')
    expect(primeiro.getAttribute('href')).toBe('/c/c1/mesa')
    rAjustes.unmount()

    // as 5 abas não ganham «< Mesa» (nem o componente existe nelas)
    for (const arquivo of ['Mesa.jsx', 'Ficha.jsx', 'Combate.jsx', 'Caderno.jsx', 'Biblioteca.jsx']) {
      const src = readFileSync(resolve(WEB, 'src/screens', arquivo), 'utf8')
      expect(src).not.toMatch(/ariaLabel="Voltar para a Mesa"|voltar-mesa|MesaVoltar/)
    }
  })

  it('VoltarLink aceita ariaLabel e className (reuso do «< Mesa» e da Ajuda)', () => {
    render(<VoltarLink to="/c/c1/mesa" ariaLabel="Voltar para a Mesa" className="voltar-mesa">Mesa</VoltarLink>)
    const a = screen.getByRole('link', { name: 'Voltar para a Mesa' })
    expect(a.getAttribute('href')).toBe('/c/c1/mesa')
    expect(a.className).toBe('voltar-link voltar-mesa')
  })
})

describe('IB4 · Ajuda (TO-14/TO-19/REV16-01)', () => {
  it('vinda das configurações (origem=campanha) o VoltarLink normaliza texto E destino para a Mesa', () => {
    sessionStorage.setItem('mestral.ajuda.origem', 'campanha')
    window.history.replaceState(null, '', '/c/c1/ajuda')
    const { container } = render(<Ajuda />)
    const voltar = container.querySelector('main#conteudo .voltar-link')
    expect(voltar.getAttribute('href')).toBe('/c/c1/mesa')
    expect(voltar.getAttribute('aria-label')).toBe('Voltar para a Mesa')
    expect(voltar.textContent).toContain('Mesa')
    expect(voltar.textContent).not.toContain('Campanha')
  })

  it('vinda de uma aba o VoltarLink volta para a aba com aria-label «Voltar para {aba}»', () => {
    sessionStorage.setItem('mestral.ajuda.origem', 'ficha')
    window.history.replaceState(null, '', '/c/c1/ajuda')
    const { container } = render(<Ajuda />)
    const voltar = container.querySelector('main#conteudo .voltar-link')
    expect(voltar.getAttribute('href')).toBe('/c/c1/ficha')
    expect(voltar.getAttribute('aria-label')).toBe('Voltar para Ficha')
    expect(voltar.textContent).toContain('Ficha')
  })

  it('botão do topo e segmented «Aparência» ficam sincronizados nos dois sentidos', async () => {
    sessionStorage.setItem('mestral.ajuda.origem', 'mesa')
    window.history.replaceState(null, '', '/c/c1/ajuda')
    const { container } = render(<Ajuda />)
    const claro = screen.getByRole('button', { name: 'Claro' })
    fireEvent.click(claro)
    expect(document.documentElement.getAttribute('data-tema')).toBe('claro')
    expect(claro.getAttribute('aria-pressed')).toBe('true')
    // o botão do topo reflete no mesmo instante
    const topoBtn = screen.getByRole('button', { name: 'Mudar para o tema escuro' })
    expect(topoBtn.querySelector('use').getAttribute('href')).toBe('#i-sol')

    fireEvent.click(topoBtn)
    expect(document.documentElement.hasAttribute('data-tema')).toBe(false)
    expect(screen.getByRole('button', { name: 'Mudar para o tema claro' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Escuro' }).getAttribute('aria-pressed')).toBe('true')
    expect(container.querySelector('#tema-status').textContent).toContain('Escuro selecionado')
  })
})
