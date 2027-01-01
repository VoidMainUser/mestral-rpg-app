/* PT-2 · overlay pt-BR no catálogo: nome canônico EN sempre visível + PT-BR de
   apoio, busca em PT/EN com destaque no termo, ficha com «Ver original em
   inglês» e página Licença com a nota de alteração (CC BY 4.0). */
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { render, screen, waitFor, cleanup, fireEvent } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Catalogo, RegistroCatalogo } from '../src/screens/Biblioteca.jsx'
import { Licenca } from '../src/screens/Publicas.jsx'
import { Termos } from '../src/screens/Legais.jsx'
import { ToastProvider } from '../src/components/ui.jsx'
import { AuthProvider } from '../src/context/AuthContext.jsx'

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const appCss = readFileSync(resolve(WEB, 'src/styles/app.css'), 'utf8')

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

function resposta(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (k) => (k.toLowerCase() === 'content-type' ? 'application/json' : null) },
    json: async () => body,
    text: async () => JSON.stringify(body),
  }
}

const TIPOS = {
  types: [
    { type: 'conditions', label: 'Condições', count: 15 },
    { type: 'spells', label: 'Magias', count: 339 },
  ],
}

const ENTRADA_PRONE_COM_PT = {
  entry: {
    type: 'conditions', typeLabel: 'Condições', index: 'prone', name: 'Prone',
    summary: 'Prone condition',
    i18n: { locale: 'pt-BR', nomePt: 'Caído', descricaoPt: 'Você está Caído.\n**Não pode se mover.** Seu deslocamento é 0.' },
    record: { index: 'prone', name: 'Prone', description: 'While you have the Prone condition, you experience the following effects.\nYou can’t move.' },
  },
}

const ENTRADA_FIREBALL_SO_EN = {
  entry: {
    type: 'spells', typeLabel: 'Magias', index: 'fireball', name: 'Fireball',
    summary: 'Level 3 Evocation',
    i18n: null,
    record: { index: 'fireball', name: 'Fireball', description: 'A bright streak flashes from your pointing finger.' },
  },
}

function stubFetch(routes = {}) {
  const fetchMock = vi.fn(async (url) => {
    const u = String(url)
    if (u.startsWith('/api/auth/status')) return resposta(200, { setupRequired: false })
    if (u.startsWith('/api/catalog/types')) return resposta(200, TIPOS)
    for (const [padrao, corpo] of Object.entries(routes)) {
      if (u.includes(padrao)) return resposta(200, corpo)
    }
    return resposta(404, { error: 'not_found' })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function montar(ui) {
  return render(<ToastProvider><AuthProvider>{ui}</AuthProvider></ToastProvider>)
}

beforeEach(() => {
  campMock = campBase()
  window.history.replaceState(null, '', '/')
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  try { localStorage.clear() } catch { /* ignora */ }
  try { sessionStorage.clear() } catch { /* ignora */ }
})

describe('PT-2 · conteúdo do catálogo na UI', () => {
  it('busca mostra nome canônico EN sempre visível e o PT-BR como apoio entre parênteses', async () => {
    const fetchMock = stubFetch({
      '/api/catalog/search': {
        results: [{ type: 'conditions', typeLabel: 'Condições', index: 'prone', name: 'Prone', nomePt: 'Caído', summary: 'Prone condition' }],
        total: 1, query: 'caido', type: '',
      },
    })
    montar(<Catalogo />)
    await waitFor(() => expect(screen.getByPlaceholderText(/Nome em inglês/)).toBeTruthy())
    const input = screen.getByPlaceholderText(/Nome em inglês/)
    expect(input.getAttribute('placeholder')).toMatch(/português/)
    fireEvent.change(input, { target: { value: 'caido' } })
    fireEvent.click(screen.getByRole('button', { name: /^Buscar$/ }))
    await waitFor(() => expect(document.querySelector('.ms-lista__titulo')).toBeTruthy())
    // busca vai ao índice do servidor, que casa EN + PT
    const chamada = fetchMock.mock.calls.map((c) => String(c[0])).find((u) => u.startsWith('/api/catalog/search'))
    expect(chamada).toContain('q=caido')
    // nome EN sempre presente, em lang="en"; PT como apoio
    const titulo = document.querySelector('.ms-lista__titulo')
    expect(titulo.querySelector('[lang="en"]').textContent).toBe('Prone')
    expect(titulo.querySelector('.cat-nome-pt').textContent).toBe(' (Caído)')
    expect(titulo.textContent).toBe('Prone (Caído)')
    // destaque do termo digitado (sem acento) no nome PT
    let marcas = [...titulo.querySelectorAll('mark.cat-realce')].map((m) => m.textContent)
    expect(marcas).toEqual(['Caído'])
    // e no nome EN quando a busca é pelo termo em inglês
    fireEvent.change(input, { target: { value: 'prone' } })
    fireEvent.click(screen.getByRole('button', { name: /^Buscar$/ }))
    await waitFor(() => {
      const t2 = document.querySelector('.ms-lista__titulo')
      expect([...t2.querySelectorAll('mark.cat-realce')].map((m) => m.textContent)).toEqual(['Prone'])
    })
    const titulo2 = document.querySelector('.ms-lista__titulo')
    expect(titulo2.querySelector('mark.cat-realce').parentElement.getAttribute('lang')).toBe('en')
    expect(titulo2.querySelector('.cat-nome-pt').querySelectorAll('mark.cat-realce').length).toBe(0)
    void marcas
    // o slug/rota continua o index canônico EN
    expect(document.querySelector('a.ms-lista__linha').getAttribute('href')).toBe('/c/c1/biblioteca/catalogo/conditions/prone')
  })

  it('item sem tradução na busca fica só com o nome EN (sem parênteses nem bloco PT)', async () => {
    stubFetch({
      '/api/catalog/search': {
        results: [{ type: 'spells', typeLabel: 'Magias', index: 'fireball', name: 'Fireball', nomePt: null, summary: 'Level 3 Evocation' }],
        total: 1, query: 'fireball', type: '',
      },
    })
    montar(<Catalogo />)
    await waitFor(() => expect(screen.getByPlaceholderText(/Nome em inglês/)).toBeTruthy())
    fireEvent.change(screen.getByPlaceholderText(/Nome em inglês/), { target: { value: 'fireball' } })
    fireEvent.click(screen.getByRole('button', { name: /^Buscar$/ }))
    await waitFor(() => expect(screen.getByText(/Fireball/)).toBeTruthy())
    const titulo = document.querySelector('.ms-lista__titulo')
    expect(titulo.textContent).toBe('Fireball')
    expect(titulo.querySelector('.cat-nome-pt')).toBeNull()
  })

  it('ficha COM tradução: h1 é o nome canônico EN, PT-BR é subtítulo de apoio e o EN original fica sempre presente em «Ver original em inglês»', async () => {
    stubFetch({ '/api/catalog/entries/conditions/prone': ENTRADA_PRONE_COM_PT })
    montar(<RegistroCatalogo tipo="conditions" slug="prone" />)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Prone'))
    const h1 = screen.getByRole('heading', { level: 1 })
    expect(h1.textContent).toBe('Prone')
    expect(h1.getAttribute('lang')).toBe('en')
    expect(h1.nextElementSibling.className).toContain('cat-nome-pt-linha')
    expect(h1.nextElementSibling.textContent).toContain('PT-BR')
    expect(h1.nextElementSibling.textContent).toContain('Caído')

    const cartaoPt = document.querySelector('.cat-pt')
    expect(cartaoPt).not.toBeNull()
    expect(cartaoPt.textContent).toContain('Tradução de apoio')
    expect(cartaoPt.textContent).toContain('Você está Caído.')
    expect(cartaoPt.textContent).toContain('**Não pode se mover.**')
    // original EN continua no DOM (recolhível), marcado lang="en"
    const details = cartaoPt.querySelector('details.cat-origem')
    expect(details).not.toBeNull()
    expect(details.querySelector('summary').textContent).toBe('Ver original em inglês')
    const en = details.querySelector('[lang="en"]').textContent
    expect(en).toContain('While you have the Prone condition')
    // crédito e link da licença seguem visíveis
    expect(cartaoPt.textContent).toContain('CC BY 4.0')
    expect(cartaoPt.querySelector('a[href="/licenca"]')).not.toBeNull()
  })

  it('ficha SEM tradução: só o EN, tela atual, sem bloco PT nem «Ver original em inglês»', async () => {
    stubFetch({ '/api/catalog/entries/spells/fireball': ENTRADA_FIREBALL_SO_EN })
    montar(<RegistroCatalogo tipo="spells" slug="fireball" />)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Fireball'))
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Fireball')
    expect(screen.getByText('Texto do SRD (inglês)')).toBeTruthy()
    expect(document.querySelector('.cat-pt')).toBeNull()
    expect(document.querySelector('.cat-nome-pt-linha')).toBeNull()
    expect(screen.queryByText('Ver original em inglês')).toBeNull()
    expect(document.body.textContent).toContain('A bright streak flashes from your pointing finger.')
    // texto EN legível (campo `description` do snapshot), não JSON cru
    expect(document.body.textContent).not.toContain('"index": "fireball"')
  })

  it('ficha de monstro com campos PT: bloco estruturado usa o nome EN do bloco + nome do item, sem tocar na mecânica', async () => {
    stubFetch({
      '/api/catalog/entries/monsters/aboleth': {
        entry: {
          type: 'monsters', typeLabel: 'Monstros', index: 'aboleth', name: 'Aboleth',
          summary: 'Large Aberration', i18n: { locale: 'pt-BR', campos: { 'actions[0].desc': 'O aboleth faz dois ataques de tentáculo.' } },
          record: { index: 'aboleth', name: 'Aboleth', armor_class: 17, hit_points: 150, actions: [{ name: 'Tentacle', desc: 'Melee Weapon Attack: +9 to hit.' }] },
        },
      },
    })
    montar(<RegistroCatalogo tipo="monsters" slug="aboleth" />)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Aboleth'))
    const rotulo = document.querySelector('.cat-pt__rotulo')
    expect(rotulo.textContent).toBe('Ações · Tentacle')
    expect(document.querySelector('.cat-pt').textContent).toContain('O aboleth faz dois ataques de tentáculo.')
    // mecânica em EN intacta nos blocos estáticos
    expect(document.body.textContent).toContain('17')
    expect(document.body.textContent).toContain('150')
  })
})

describe('PT-2 · Licença e Termos (CC BY 4.0 — indicação de alteração)', () => {
  const LICENSE = {
    edition: 'SRD 5.2.1 (2024)',
    attribution: 'This work includes material from the System Reference Document 5.2.1 (“SRD 5.2.1”) by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    licenseLegalUrl: 'https://creativecommons.org/licenses/by/4.0/legalcode',
    modifications: 'O texto do SRD 5.2.1 é mantido em inglês; a interface, os rótulos e os resumos de metadados estão em português brasileiro (PT-BR). O conteúdo foi convertido em snapshot JSON versionado e normalizado para consulta; nenhum texto do SRD foi traduzido ou alterado.',
  }

  it('Licença mantém o crédito, indica a alteração (tradução/adaptação PT-BR) e traz links reais da CC BY 4.0, sem imagens/logos', async () => {
    stubFetch({ '/api/catalog/license': LICENSE })
    const { container } = montar(<Licenca />)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Licença e créditos'))
    expect(container.querySelectorAll('h1')).toHaveLength(1)
    // crédito atual preservado literalmente
    expect(container.textContent).toContain('This work includes material from the System Reference Document 5.2.1')
    expect(container.textContent).toContain('Wizards of the Coast LLC')
    // nota de alteração
    const alt = screen.getByRole('heading', { level: 2, name: 'Alterações ao SRD (CC BY 4.0)' })
    expect(alt).toBeTruthy()
    const texto = container.textContent
    expect(texto).toContain('traduzidos e adaptados para português do Brasil (PT-BR) como apoio de leitura')
    expect(texto).toContain('permanecem em inglês')
    expect(texto).toContain('Onde ainda não há tradução, o texto aparece só em inglês')
    // links reais da licença
    const hrefs = [...container.querySelectorAll('a')].map((a) => a.getAttribute('href'))
    expect(hrefs).toContain('https://creativecommons.org/licenses/by/4.0/')
    expect(hrefs).toContain('https://creativecommons.org/licenses/by/4.0/legalcode')
    // sem logos/marcas em imagem
    expect(container.querySelectorAll('img, picture, svg image').length).toBe(0)
  })

  it('Termos §4 menciona a tradução parcial como apoio e aponta para a Licença', async () => {
    stubFetch({})
    const { container } = montar(<Termos />)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Termos de Serviço'))
    const secao = [...container.querySelectorAll('section')].find((s) => s.textContent.includes('4. SRD 5.2.1 e marcas'))
    expect(secao).toBeTruthy()
    expect(secao.textContent).toContain('traduzida para PT-BR como apoio de leitura')
    expect(secao.textContent).toContain('os nomes canônicos e os campos mecânicos permanecem em inglês')
    expect(secao.querySelector('a[href="/licenca"]')).not.toBeNull()
  })
})

describe('PT-2 · contrato de CSS (2 temas, 44 px, sem hex novo)', () => {
  it('bloco PT-2 no app.css usa só tokens e garante alvo de 44 px no abrir do original', () => {
    const bloco = appCss.slice(appCss.indexOf('/* PT-2 — overlay pt-BR'))
    const fim = bloco.indexOf('.npc-dl{')
    const trecho = bloco.slice(0, fim)
    expect(trecho).toMatch(/\.cat-origem > summary\{[^}]*min-height:\s*44px/)
    expect(trecho).toMatch(/\.cat-realce\{[^}]*background:\s*var\(--cor-primaria-suave\)/)
    expect(trecho).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
  })
})