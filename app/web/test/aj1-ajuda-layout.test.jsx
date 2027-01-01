/* AJ-1 · Ajuda em 2 colunas só com largura confortável (≥ 420 px por coluna)
   e ponteiro preciso; 1 coluna empilhada no celular e nas janelas estreitas.
   Contrato de DOM (ordem de leitura) + regras CSS (breakpoint e mínimo). */
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { render, cleanup } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Ajuda } from '../src/screens/Ajuda.jsx'

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const semComent = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '')
const appCss = semComent(readFileSync(resolve(WEB, 'src/styles/app.css'), 'utf8')).replace(/\s+/g, ' ')
const landingCss = semComent(readFileSync(resolve(WEB, 'src/styles/landing.css'), 'utf8')).replace(/\s+/g, ' ')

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
  window.history.replaceState(null, '', '/c/c1/ajuda')
  try { sessionStorage.setItem('mestral.ajuda.origem', 'mesa') } catch { /* ignora */ }
})

afterEach(() => {
  cleanup()
  document.documentElement.removeAttribute('data-tema')
  try { localStorage.clear(); sessionStorage.clear() } catch { /* ignora */ }
})

const ORDEM = [
  'Este dispositivo',
  'Rever apontamentos',
  'Como usar um cartão por aba',
  'Glossário de mesa',
  'Conta',
  'Licença e créditos',
]

describe('AJ-1 · Ajuda: duas colunas no DOM, empilhadas na ordem de leitura', () => {
  it('agrupa os 6 cartões em 2 .ajuda-coluna (3 + 3) sem mudar a ordem de leitura', () => {
    const { container } = render(<Ajuda />)
    const grade = container.querySelector('.ajuda-grade')
    expect(grade).not.toBeNull()
    const colunas = [...grade.querySelectorAll(':scope > .ajuda-coluna')]
    expect(colunas.length).toBe(2)
    expect(colunas.map((c) => c.querySelectorAll(':scope > .ms-cartao').length)).toEqual([3, 3])
    const ordem = [...grade.querySelectorAll('.ms-cartao h2')].map((h) => h.textContent.replace(/\s+/g, ' ').trim())
    expect(ordem).toEqual(ORDEM)
    // âncoras e conteúdo intactos (IB1/IB4: tema, «Instalar o app», links da conta e licença)
    expect(container.querySelector('#este-dispositivo [data-tema-opcao="claro"]')).not.toBeNull()
    expect(container.querySelector('#conta a[href="/conta"]')).not.toBeNull()
    expect(container.querySelector('.ajuda-grade a[href="/licenca"]')).not.toBeNull()
    expect(grade.textContent).toContain('Instalar o app')
  })
})

describe('AJ-1 · contrato CSS: 2 colunas só com coluna ≥ 420 px e ponteiro preciso', () => {
  it('app.css: .ajuda-grade é 1 coluna por padrão e 2 só a ≥ 900 px com (any-pointer: fine) e mínimo de 420 px', () => {
    expect(appCss).toMatch(/\.ajuda-grade\{ display: grid; gap: 12px; grid-template-columns: minmax\(0, 1fr\)/i)
    expect(appCss).toMatch(/@media \(min-width: 900px\) and \(any-pointer: fine\)\{ \.ajuda-grade\{ grid-template-columns: repeat\(auto-fit, minmax\(min\(100%, 420px\), 1fr\)\)/i)
    // nenhuma regra de 2 colunas para .ajuda-grade fora do bloco com ponteiro fino
    const regras = [...appCss.matchAll(/\.ajuda-grade\{[^}]*grid-template-columns:[^;}]*/gi)].map((m) => m[0])
    expect(regras.length).toBe(2) // base (1 col) + dentro do media
    expect(regras[0]).toContain('minmax(0, 1fr)')
    expect(regras[1]).toContain('minmax(min(100%, 420px), 1fr)')
    // sem masonry/column-count para a Ajuda (ordem de leitura preservada)
    expect(appCss).not.toMatch(/\.ajuda-grade\{[^}]*(column-count|[\s;{]columns\s*:|grid-auto-rows:\s*masonry)/i)
    // .ajuda-coluna e .ajuda-sec contêm o min-width:0 (título/longo texto não expandem a coluna)
    expect(appCss).toMatch(/\.ajuda-coluna\{ display: flex; flex-direction: column; gap: 12px; min-width: 0; \}/i)
    expect(appCss).toMatch(/\.ajuda-sec\{ display: flex; flex-direction: column; gap: 8px; min-width: 0; \}/i)
  })

  it('mesmo gate em .ficha-grade (900) e .ln-grade (720) — celular em «site para computador» fica em 1 coluna', () => {
    expect(appCss).toMatch(/@media \(min-width: 900px\) and \(any-pointer: fine\)\{ \.ficha-grade\{ grid-template-columns: minmax\(0, 1fr\) minmax\(0, 1fr\)/i)
    expect(landingCss).toMatch(/@media \(min-width: 720px\) and \(any-pointer: fine\)\{ \.ln-grade\{ grid-template-columns: repeat\(auto-fit, minmax\(min\(100%, 320px\), 1fr\)\)/i)
  })
})
