import { describe, it, expect, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { TEMA_KEY, lerTemaSalvo, aplicarTema, temaAtual, definirTema } from '../src/theme.js'

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const indexHtml = readFileSync(resolve(WEB, 'index.html'), 'utf8')
const temaJs = readFileSync(resolve(WEB, 'public', 'tema.js'), 'utf8')

describe('tema antes do paint (ADR-0009)', () => {
  it('o <head> carrega o script externo /tema.js antes do módulo do app e antes de qualquer folha de estilo pesada', () => {
    const iTema = indexHtml.indexOf('<script src="/tema.js"></script>')
    const iMod = indexHtml.indexOf('type="module"')
    expect(iTema).toBeGreaterThan(-1)
    expect(iTema).toBeLessThan(iMod)
    expect(indexHtml.indexOf('</head>')).toBeGreaterThan(iTema)
  })
  it('não há script inline no HTML (CSP script-src self sem unsafe-inline)', () => {
    const scripts = [...indexHtml.matchAll(/<script\b[^>]*>/g)].map((m) => m[0])
    expect(scripts.length).toBeGreaterThanOrEqual(2)
    for (const s of scripts) expect(s).toMatch(/\bsrc=/)
    expect(indexHtml).not.toMatch(/\son[a-z]+="/i)
  })
  it('tema.js aplica data-tema="claro" quando localStorage.mestral.tema=claro', () => {
    localStorage.setItem(TEMA_KEY, 'claro')
    // eslint-disable-next-line no-new-func
    new Function(temaJs)()
    expect(document.documentElement.getAttribute('data-tema')).toBe('claro')
    expect(temaAtual()).toBe('claro')
  })
  /* REV11-07 — LA-16: o meta theme-color também troca ANTES do paint, no próprio /tema.js. */
  it('tema.js troca o meta theme-color para o claro antes do paint (e não toca no escuro)', () => {
    const meta = document.createElement('meta')
    meta.setAttribute('name', 'theme-color')
    meta.setAttribute('content', '#12100d')
    document.head.appendChild(meta)
    try {
      localStorage.removeItem(TEMA_KEY)
      // eslint-disable-next-line no-new-func
      new Function(temaJs)()
      expect(meta.getAttribute('content')).toBe('#12100d')
      localStorage.setItem(TEMA_KEY, 'claro')
      // eslint-disable-next-line no-new-func
      new Function(temaJs)()
      expect(document.documentElement.getAttribute('data-tema')).toBe('claro')
      expect(meta.getAttribute('content')).toBe('#ece3d0')
    } finally { meta.remove() }
  })
  it('sem escolha gravada o padrão é escuro (nunca liga claro por prefers-color-scheme)', () => {
    document.documentElement.removeAttribute('data-tema')
    // eslint-disable-next-line no-new-func
    new Function(temaJs)()
    expect(document.documentElement.hasAttribute('data-tema')).toBe(false)
    expect(temaAtual()).toBe('escuro')
    expect(temaJs).not.toContain('prefers-color-scheme')
  })
  it('splash: 1× por sessão — sessionStorage grava visto e .sem-splash esconde na 2ª execução', () => {
    sessionStorage.clear()
    document.documentElement.classList.remove('sem-splash')
    const splash = document.createElement('div')
    splash.id = 'splash'
    splash.className = 'ms-splash'
    document.body.appendChild(splash)
    // 1ª abertura da sessão: marca visto e NÃO esconde
    // eslint-disable-next-line no-new-func
    new Function(temaJs)()
    expect(sessionStorage.getItem('mestral.splash.visto')).toBe('1')
    expect(document.documentElement.classList.contains('sem-splash')).toBe(false)
    expect(splash.hidden).toBe(false)
    // recarregar a mesma aba (2ª execução): .sem-splash esconde, splash hidden
    // eslint-disable-next-line no-new-func
    new Function(temaJs)()
    expect(document.documentElement.classList.contains('sem-splash')).toBe(true)
    expect(splash.hidden).toBe(true)
    splash.remove()
    expect(temaJs).toContain('1000') // --splash-duracao: teto de 1,2 s (AC-106)
    expect(temaJs).toContain("ev.key === 'Escape'")
  })
  it('tema.js é externo e sem inline eval; lê só localStorage/sessionStorage', () => {
    expect(temaJs).not.toContain('fetch(')
    expect(temaJs).not.toContain('http')
    expect(temaJs).toContain('mestral.tema')
    expect(temaJs).toContain('mestral.splash.visto')
  })
  it('definirTema persiste, aplica e devolve o valor normalizado', () => {
    localStorage.clear()
    const v = definirTema('claro')
    expect(v).toBe('claro')
    expect(localStorage.getItem(TEMA_KEY)).toBe('claro')
    expect(document.documentElement.getAttribute('data-tema')).toBe('claro')
    expect(document.documentElement.classList.contains('tema-trocando')).toBe(true)
    definirTema('outro-qualquer')
    expect(localStorage.getItem(TEMA_KEY)).toBe('escuro')
    expect(lerTemaSalvo()).toBe('escuro')
    expect(document.documentElement.hasAttribute('data-tema')).toBe(false)
    aplicarTema('claro')
    expect(temaAtual()).toBe('claro')
  })
})
