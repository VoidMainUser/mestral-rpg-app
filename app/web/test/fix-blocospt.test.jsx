/* FIX-BLOCOSPT · REV43 (observação R-PT-23) — rótulos legíveis no cartão PT
   dos 122 caminhos de prosa aninhada que o PT-23 criou em `classes`/`backgrounds`.
   Antes: `blocosPt` devolvia o caminho cru (`spellcasting.info[0].desc[0]`,
   `primary_ability.desc`) e, nos 31 de 1º nível, `proficiency_choices · #1`.
   Agora: rótulo PT por template — nada de `[`, `desc`, `#` ou camelCase na tela;
   a prosa continua sendo a do overlay (`i18n.campos`), só a apresentação mudou.
   Dados reais: snapshot `srd-5.2.1.json` + overlay `catalog.pt-BR.json`. */
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { render, screen, waitFor, cleanup } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { RegistroCatalogo, blocosPt } from '../src/screens/Biblioteca.jsx'
import { ToastProvider } from '../src/components/ui.jsx'
import { AuthProvider } from '../src/context/AuthContext.jsx'

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SNAPSHOT = JSON.parse(readFileSync(resolve(WEB, '../server/catalog/srd-5.2.1.json'), 'utf8'))
const OVERLAY = JSON.parse(readFileSync(resolve(WEB, '../server/catalog/pt-BR/catalog.pt-BR.json'), 'utf8'))
const CAT = SNAPSHOT.categories
const porId = (tipo) => new Map(CAT[tipo].map((r) => [r.index, r]))
const reg = (tipo, index) => porId(tipo).get(index)

/* Rótulo cru: índice `[0]`, `desc`, `#1`, camelCase, `snake_case` de caminho. */
const ROTULO_CRU = /\[|\]|#|desc\b|desc\[|[a-z][A-Z]|_/

const ROTULO = {
  classes: 'Classes', backgrounds: 'Antecedentes', monsters: 'Monstros',
}

function entradaReal(tipo, slug) {
  const record = reg(tipo, slug)
  const i18n = OVERLAY.entries[tipo + '/' + slug] || null
  return {
    entry: {
      type: tipo, typeLabel: ROTULO[tipo] || tipo, index: slug, name: record.name,
      summary: '', i18n, record,
    },
  }
}

let campMock = {}
vi.mock('../src/context/CampaignContext.jsx', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useCampanha: () => campMock }
})
vi.mock('../src/context/AuthContext.jsx', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useAuth: () => ({ user: { name: 'Mestra', email: 'm@e.local' }, sair: async () => {} }) }
})

function campBase() {
  return {
    cid: 'c1', uid: 'u1', papel: 'gm', gm: true,
    campanha: { id: 'c1', name: 'Crônicas do Vale', system: 'D&D 5e 2024', status: 'active', createdAt: '2026-01-02T10:00:00Z' },
    membros: [{ userId: 'u1', name: 'Mestra', role: 'gm', joinedAt: '2026-01-02T10:00:00Z' }],
    personagens: [], combate: null, eventos: [], eventosVisiveis: [], fila: [],
    presenca: [], ws: 'online', online: true, onlineParaEscrita: true, carregando: false, erro: null,
    wsAviso: null, reconectadoAte: 0, cachedAt: null, hasMore: false, carregandoAnteriores: false,
    recarregar() {}, recarregarCampanha: async () => {}, reconectar() {},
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

function stubFetch(routes = {}) {
  const fetchMock = vi.fn(async (url) => {
    const u = String(url)
    if (u.startsWith('/api/auth/status')) return resposta(200, { setupRequired: false })
    for (const [padrao, corpo] of Object.entries(routes)) {
      if (u.includes(padrao)) return resposta(200, corpo)
    }
    return resposta(404, { error: 'not_found' })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

const titulosPt = () => [...document.querySelectorAll('.cat-pt__rotulo')].map((h) => h.textContent)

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

describe('FIX-BLOCOSPT · classes/fighter — rótulos legíveis no lugar dos caminhos', () => {
  it('blocosPt: 3 blocos, títulos PT por template; nenhum `[`, `desc` ou camelCase', () => {
    const { entry } = entradaReal('classes', 'fighter')
    const blocos = blocosPt(entry)
    expect(blocos.map((b) => b.rotulo)).toEqual([
      'Característica principal — descrição',
      'Escolhas de proficiência — descrição',
      'Equipamento inicial — opção 1',
    ])
    for (const b of blocos) expect(b.rotulo).not.toMatch(ROTULO_CRU)
    // o texto de cada bloco continua sendo o do overlay, sem troca de conteúdo
    expect(blocos[0].texto).toBe(entry.i18n.campos['primary_ability.desc'])
    expect(blocos[2].texto).toBe(entry.i18n.campos['starting_equipment_options[0].desc'])
    expect(Object.keys(entry.i18n.campos)).toHaveLength(3)
  })

  it('RegistroCatalogo: o cartão PT do fighter mostra os 3 rótulos legíveis e nenhum caminho cru', async () => {
    stubFetch({ '/api/catalog/entries/classes/fighter': entradaReal('classes', 'fighter') })
    render(<ToastProvider><AuthProvider><RegistroCatalogo tipo="classes" slug="fighter" /></AuthProvider></ToastProvider>)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Fighter'))
    expect(document.querySelector('.cat-pt')).not.toBeNull()
    expect(titulosPt()).toEqual([
      'Característica principal — descrição',
      'Escolhas de proficiência — descrição',
      'Equipamento inicial — opção 1',
    ])
    const pt = document.querySelector('.cat-pt').textContent
    expect(pt).not.toContain('primary_ability')
    expect(pt).not.toContain('proficiency_choices')
    expect(pt).not.toContain('starting_equipment_options')
    expect(pt).not.toContain('[0]')
    expect(pt).not.toContain('· #')
    expect(pt).toContain('Força ou Destreza')
  })
})

describe('FIX-BLOCOSPT · backgrounds/sage — rótulo legível de `equipment_options[0].desc`', () => {
  it('blocosPt: 1 bloco, «Equipamento — opção 1»; texto do overlay intacto', () => {
    const { entry } = entradaReal('backgrounds', 'sage')
    const blocos = blocosPt(entry)
    expect(blocos.map((b) => b.rotulo)).toEqual(['Equipamento — opção 1'])
    expect(blocos[0].texto).toBe(entry.i18n.campos['equipment_options[0].desc'])
    for (const b of blocos) expect(b.rotulo).not.toMatch(ROTULO_CRU)
  })

  it('RegistroCatalogo: o cartão PT do sage mostra «Equipamento — opção 1» e nenhum caminho cru', async () => {
    stubFetch({ '/api/catalog/entries/backgrounds/sage': entradaReal('backgrounds', 'sage') })
    render(<ToastProvider><AuthProvider><RegistroCatalogo tipo="backgrounds" slug="sage" /></AuthProvider></ToastProvider>)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Sage'))
    expect(titulosPt()).toEqual(['Equipamento — opção 1'])
    const pt = document.querySelector('.cat-pt').textContent
    expect(pt).not.toContain('equipment_options')
    expect(pt).not.toContain('[0]')
    expect(pt).toContain('Escolha A ou B')
  })
})

describe('FIX-BLOCOSPT · conjuração em seção ordenada (bard/wizard)', () => {
  it('bard: seção «Conjuração» à frente dos blocos; info[] em ordem de nível e com nome PT (Truques, Espaços de magia, …)', () => {
    const { entry } = entradaReal('classes', 'bard')
    const blocos = blocosPt(entry)
    const conj = blocos.filter((b) => b.secao === 'Conjuração')
    expect(conj.map((b) => b.rotulo)).toEqual([
      'Truques',
      'Espaços de magia',
      'Magias preparadas de 1º nível ou superior',
      'Trocar as magias preparadas',
      'Habilidade de conjuração',
      'Foco de conjuração',
    ])
    // os 10 parágrafos do overlay entram nesses 6 blocos (agrupados por info[])
    expect(conj.map((b) => b.chave)).toEqual(['conjuracao:0', 'conjuracao:1', 'conjuracao:2', 'conjuracao:3', 'conjuracao:4', 'conjuracao:5'])
    const campos = entry.i18n.campos
    expect(conj[0].texto).toBe([campos['spellcasting.info[0].desc[0]'], campos['spellcasting.info[0].desc[1]'], campos['spellcasting.info[0].desc[2]']].join('\n\n'))
    expect(Object.keys(campos).filter((c) => c.startsWith('spellcasting.')).length).toBe(10)
    // ordem de leitura: característica principal → proficiência → conjuração → equipamento → multiclasse
    expect(blocos.map((b) => b.rotulo)).toEqual([
      'Característica principal — descrição',
      'Escolhas de proficiência — opção 1',
      'Escolhas de proficiência — opção 2',
      'Truques',
      'Espaços de magia',
      'Magias preparadas de 1º nível ou superior',
      'Trocar as magias preparadas',
      'Habilidade de conjuração',
      'Foco de conjuração',
      'Equipamento inicial — opção 1',
      'Multiclasse — escolha de proficiência 1',
      'Multiclasse — escolha de proficiência 2',
    ])
    for (const b of blocos) expect(b.rotulo).not.toMatch(ROTULO_CRU)
  })

  it('wizard (dados reais): a ficha mostra o título «Conjuração» uma vez, com h4 «Truques» logo abaixo', async () => {
    stubFetch({ '/api/catalog/entries/classes/wizard': entradaReal('classes', 'wizard') })
    render(<ToastProvider><AuthProvider><RegistroCatalogo tipo="classes" slug="wizard" /></AuthProvider></ToastProvider>)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Wizard'))
    expect(screen.getByRole('heading', { level: 3, name: 'Conjuração' })).toBeTruthy()
    expect(screen.getByRole('heading', { level: 4, name: 'Truques' })).toBeTruthy()
    expect(document.querySelectorAll('.cat-pt__secao')).toHaveLength(1)
    const titulos = [...document.querySelectorAll('.cat-pt__rotulo, .cat-pt__secao')].map((el) => el.textContent)
    expect(titulos.join(' | ')).not.toContain('spellcasting')
    expect(titulos.join(' | ')).not.toContain('desc[')
  })
})

describe('FIX-BLOCOSPT · monge: `choice.desc` aninhados e `multi_classing` legíveis', () => {
  it('proficiency_choices[].from.options[].choice.desc e equipment choice.from.options[].choice.desc viram rótulo PT', () => {
    const { entry } = entradaReal('classes', 'monk')
    const rotulos = blocosPt(entry).map((b) => b.rotulo)
    expect(rotulos).toEqual([
      'Característica principal — descrição',
      'Escolhas de proficiência — opção 1',
      'Escolhas de proficiência — opção 2',
      'Escolhas de proficiência — opção 2 · alternativa 1',
      'Escolhas de proficiência — opção 2 · alternativa 2',
      'Equipamento inicial — opção 1',
      'Equipamento inicial — opção 1 · item 3 · escolha',
      'Equipamento inicial — opção 1 · item 3 · alternativa 1',
      'Equipamento inicial — opção 1 · item 3 · alternativa 2',
    ])
    for (const r of rotulos) expect(r).not.toMatch(ROTULO_CRU)
  })
})

describe('FIX-BLOCOSPT · contrato: 16 registros (12 classes + 4 backgrounds), 122 caminhos', () => {
  it('nenhum rótulo é caminho cru; todos os textos do overlay estão no cartão (só apresentação mudou)', () => {
    let caminhos = 0
    let blocos = 0
    const crus = []
    const faltando = []
    for (const tipo of ['classes', 'backgrounds']) {
      for (const r of CAT[tipo]) {
        const { entry } = entradaReal(tipo, r.index)
        const campos = entry.i18n.campos
        const lista = blocosPt(entry)
        caminhos += Object.keys(campos).length
        blocos += lista.length
        for (const b of lista) if (ROTULO_CRU.test(b.rotulo)) crus.push(tipo + '/' + r.index + ': ' + b.rotulo)
        const texto = lista.map((b) => b.texto).join('\n\n')
        for (const [caminho, t] of Object.entries(campos)) if (!texto.includes(t)) faltando.push(tipo + '/' + r.index + ': ' + caminho)
        expect(Object.keys(campos).length).toBeGreaterThan(0)
      }
    }
    expect(caminhos).toBe(122)
    expect(crus).toEqual([])
    expect(faltando).toEqual([])
    expect(blocos).toBe(122 - 72 + 46) // 46 blocos de conjuração no lugar dos 72 parágrafos
  })
})

describe('FIX-BLOCOSPT · monstros não regridem', () => {
  it('actions[0].desc continua «Ações · Tentacle» e a ordem do overlay é preservada', () => {
    const registro = { actions: [{ name: 'Tentacle', desc: 'EN.' }] }
    const entry = {
      type: 'monsters', index: 'x', name: 'X', record: registro,
      i18n: { campos: { 'actions[0].desc': 'PT ação.' } },
    }
    expect(blocosPt(entry).map((b) => b.rotulo)).toEqual(['Ações · Tentacle'])
  })

  it('aboleth (dados reais): ordem e títulos do cartão PT ficam como na REV34', () => {
    const { entry } = entradaReal('monsters', 'aboleth')
    const lista = blocosPt(entry)
    expect(lista[0].rotulo).toBe('Habilidades especiais · Amphibious')
    expect(lista.map((b) => b.rotulo)).toContain('Ações · Tentacle')
    expect(lista.every((b) => b.secao === null)).toBe(true)
    expect(lista.map((b) => b.chave)).toEqual(Object.keys(entry.i18n.campos))
  })
})
