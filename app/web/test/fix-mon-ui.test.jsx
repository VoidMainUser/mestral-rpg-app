/* FIX-MON-UI · REV34-01 e REV34-07 — ficha de monstro do catálogo:
   `textoSrd` (o «Ver original em inglês») passava longe de `special_abilities`
   (os monstros do SRD 5.2.1 não têm `traits`) e o rótulo PT do bloco dizia
   «Ações especiais». Agora o bloco aparece EN + PT, com o nome canônico EN
   sempre visível («Habilidades especiais · Amphibious»), e os 5 arrays do
   overlay têm rótulo próprio. */
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { render, screen, waitFor, cleanup } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { RegistroCatalogo } from '../src/screens/Biblioteca.jsx'
import { ToastProvider } from '../src/components/ui.jsx'
import { AuthProvider } from '../src/context/AuthContext.jsx'

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SNAPSHOT = JSON.parse(readFileSync(resolve(WEB, '../server/catalog/srd-5.2.1.json'), 'utf8'))
const OVERLAY = JSON.parse(readFileSync(resolve(WEB, '../server/catalog/pt-BR/catalog.pt-BR.json'), 'utf8'))
const MONSTROS = new Map(SNAPSHOT.categories.monsters.map((m) => [m.index, m]))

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

function montar(ui) {
  return render(<ToastProvider><AuthProvider>{ui}</AuthProvider></ToastProvider>)
}

/* Entrada REAL do catálogo (snapshot + overlay) — sem mock de dados. */
function entradaReal(slug) {
  const record = MONSTROS.get(slug)
  const i18n = OVERLAY.entries['monsters/' + slug] || null
  return {
    entry: {
      type: 'monsters', typeLabel: 'Monstros', index: slug, name: record.name,
      summary: [record.size, record.type].filter(Boolean).join(' '),
      i18n, record,
    },
  }
}

const titulosPt = () => [...document.querySelectorAll('.cat-pt__rotulo')].map((h) => h.textContent)
const textoOriginal = () => document.querySelector('details.cat-origem [lang="en"]').textContent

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

describe('FIX-MON-UI · REV34-01 — special_abilities no texto EN e no cartão PT', () => {
  it('aboleth (dados reais): o cartão PT abre por «Habilidades especiais · Amphibious» e o «Ver original em inglês» traz o bloco EN «Special Abilities»', async () => {
    stubFetch({ '/api/catalog/entries/monsters/aboleth': entradaReal('aboleth') })
    montar(<RegistroCatalogo tipo="monsters" slug="aboleth" />)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Aboleth'))

    // REV34-07: o rótulo não é mais «Ações especiais»
    expect(document.body.textContent).not.toContain('Ações especiais')
    // nome canônico EN do item sempre visível no rótulo PT (como os outros blocos)
    const titulos = titulosPt()
    expect(titulos[0]).toBe('Habilidades especiais · Amphibious')
    expect(titulos).toContain('Habilidades especiais · Legendary Resistance')
    expect(titulos).toContain('Ações · Tentacle')
    const blocoPt = document.querySelector('.cat-pt__bloco')
    expect(blocoPt.textContent).toContain('O aboleth pode respirar ar e água.')
    // cada campo é um bloco próprio, na ordem do overlay (special_abilities[0], [1], …)
    expect(document.querySelector('.cat-pt').textContent).toContain('Se o aboleth falhar em um teste de resistência, ele pode escolher ter sucesso em vez disso.')
    expect(document.querySelectorAll('.cat-pt__bloco').length).toBeGreaterThan(5)

    // REV34-01: o EN original agora imprime «Special Abilities» (monstro 5.2.1 não tem `traits`)
    const en = textoOriginal()
    expect(en).toContain('Special Abilities')
    expect(en).toContain('- Amphibious. The aboleth can breathe air and water.')
    expect(en).toContain('- Legendary Resistance. If the aboleth fails a saving throw, it can choose to succeed instead.')
    // ordem do statblock: habilidades antes de Actions
    expect(en.indexOf('Special Abilities')).toBeGreaterThan(en.indexOf('CHA 18'))
    expect(en.indexOf('Special Abilities')).toBeLessThan(en.indexOf('\nActions'))
    // cabeçalho EN do 5.2.1 (atributos soltos, sentidos, idiomas)
    expect(en).toContain('STR 21 DEX 9 CON 15 INT 18 WIS 15 CHA 18')
    expect(en).toContain('Senses: darkvision 120 ft., passive Perception 20')
    expect(en).toContain('Languages: Deep Speech; telepathy 120 ft.')
    expect(en).not.toMatch(/^\s*\{/)
  })

  it('monstro sem tradução (sem cartão PT): o texto EN do SRD já traz «Special Abilities»', async () => {
    const bases = entradaReal('aboleth')
    stubFetch({ '/api/catalog/entries/monsters/aboleth': { entry: { ...bases.entry, i18n: null } } })
    montar(<RegistroCatalogo tipo="monsters" slug="aboleth" />)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Aboleth'))
    expect(document.querySelector('.cat-pt')).toBeNull()
    expect(screen.getByRole('heading', { name: 'Texto do SRD (inglês)' })).toBeTruthy()
    const en = document.querySelector('.ms-cartao p.sr-text[lang="en"]').textContent
    expect(en).toContain('Special Abilities')
    expect(en).toContain('- Amphibious. The aboleth can breathe air and water.')
  })

  it('sem `special_abilities` no registro, não imprime o bloco nem o título vazio', async () => {
    stubFetch({
      '/api/catalog/entries/monsters/aboleth': {
        entry: {
          type: 'monsters', typeLabel: 'Monstros', index: 'aboleth', name: 'Aboleth', summary: 'Large Aberration', i18n: null,
          record: { index: 'aboleth', name: 'Aboleth', armor_class: [{ value: 17 }], hit_points: 150, actions: [{ name: 'Tentacle', desc: 'Melee Attack Roll: +9.' }] },
        },
      },
    })
    montar(<RegistroCatalogo tipo="monsters" slug="aboleth" />)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Aboleth'))
    const en = document.querySelector('.ms-cartao p.sr-text[lang="en"]').textContent
    expect(en).not.toContain('Special Abilities')
    expect(en).toContain('\nActions')
  })
})

describe('FIX-MON-UI · REV34-07 — rótulo PT dos 5 arrays do overlay', () => {
  it('cada bloco estruturado tem rótulo próprio (special_abilities → «Habilidades especiais»)', async () => {
    const registro = {
      index: 'x', name: 'X', armor_class: [{ value: 12 }], hit_points: 10,
      special_abilities: [{ name: 'Amphibious', desc: 'EN ability.' }],
      actions: [{ name: 'Tentacle', desc: 'EN action.' }],
      bonus_actions: [{ name: 'Rush', desc: 'EN bonus.' }],
      reactions: [{ name: 'Parry', desc: 'EN reaction.' }],
      legendary_actions: [{ name: 'Tail', desc: 'EN legendary.' }],
    }
    const campos = {
      'special_abilities[0].desc': 'PT habilidade.',
      'actions[0].desc': 'PT ação.',
      'bonus_actions[0].desc': 'PT ação bônus.',
      'reactions[0].desc': 'PT reação.',
      'legendary_actions[0].desc': 'PT ação lendária.',
    }
    stubFetch({
      '/api/catalog/entries/monsters/x': {
        entry: { type: 'monsters', typeLabel: 'Monstros', index: 'x', name: 'X', summary: 'Medium Aberration', i18n: { locale: 'pt-BR', campos }, record: registro },
      },
    })
    montar(<RegistroCatalogo tipo="monsters" slug="x" />)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('X'))
    expect(titulosPt()).toEqual([
      'Habilidades especiais · Amphibious',
      'Ações · Tentacle',
      'Ações bônus · Rush',
      'Reações · Parry',
      'Ações lendárias · Tail',
    ])
    expect(document.body.textContent).not.toContain('Ações especiais')
    // nome EN canônico de cada item continua no rótulo, ao lado do texto PT
    const en = textoOriginal()
    for (const titulo of ['Special Abilities', 'Actions', 'Bonus Actions', 'Reactions', 'Legendary Actions']) {
      expect(en).toContain('\n' + titulo + '\n')
    }
  })
})

describe('FIX-MON-UI · contrato de dados do overlay (monstros)', () => {
  it('os 353 campos special_abilities do overlay (207 monstros) casam o regex do bloco e têm nome+desc EN no snapshot', () => {
    let campos = 0
    const monstros = new Set()
    const blocos = {}
    const problemas = []
    for (const [id, e] of Object.entries(OVERLAY.entries)) {
      if (!id.startsWith('monsters/')) continue
      const record = MONSTROS.get(id.slice('monsters/'.length))
      for (const caminho of Object.keys(e.campos || {})) {
        const m = /^([a-z_]+)\[(\d+)\]\.(?:desc|description)$/.exec(caminho)
        if (!m) { problemas.push(id + ':' + caminho); continue }
        blocos[m[1]] = (blocos[m[1]] || 0) + 1
        if (m[1] !== 'special_abilities') continue
        campos += 1
        monstros.add(id)
        const item = record?.special_abilities?.[Number(m[2])]
        if (!item?.name || !item?.desc) problemas.push(id + ':' + caminho)
      }
    }
    // números do PT-12 (194 em 136) + PT-13 (159 em 71) = 353 em 207 monstros
    expect(campos).toBe(353)
    expect(monstros.size).toBe(207)
    expect(problemas).toEqual([])
    expect(Object.keys(blocos).sort()).toEqual(['actions', 'bonus_actions', 'legendary_actions', 'reactions', 'special_abilities'])
    // o caso que o card cita: 159 em 71 no recorte da fase 5c (CR > 5)
    const fase5c = Object.keys(OVERLAY.entries).filter((id) => id.startsWith('monsters/') && (MONSTROS.get(id.slice('monsters/'.length))?.challenge_rating ?? 0) > 5)
    let c5 = 0
    const m5 = new Set()
    for (const id of fase5c) {
      for (const caminho of Object.keys(OVERLAY.entries[id].campos || {})) {
        if (/^special_abilities\[\d+\]\.desc$/.test(caminho)) { c5 += 1; m5.add(id) }
      }
    }
    expect(c5).toBe(159)
    expect(m5.size).toBe(71)
  })
})
