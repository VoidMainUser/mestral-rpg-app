import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { readFileSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), '..')

const UA_ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/161.0.0.0 Mobile Safari/537.36'
const UA_IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
const UA_DESKTOP = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/161.0.0.0 Safari/537.36'

describe('installability — contrato estático (critérios do Chrome)', () => {
  const manifest = JSON.parse(readFileSync(resolve(WEB, 'public', 'manifest.webmanifest'), 'utf8'))
  const html = readFileSync(resolve(WEB, 'index.html'), 'utf8')

  it('manifest: id, start_url dentro do scope, standalone, cores e lang', () => {
    expect(manifest.id).toBe('/')
    expect(manifest.start_url).toBe('/')
    expect(manifest.scope).toBe('/')
    expect(manifest.start_url.startsWith(manifest.scope)).toBe(true)
    expect(manifest.display).toBe('standalone')
    expect(manifest.lang).toBe('pt-BR')
    expect(manifest.theme_color).toBe('#12100d')
    expect(manifest.background_color).toBe('#12100d')
    expect(manifest.prefer_related_applications).not.toBe(true)
  })

  it('manifest: ícone 192 e 512 com purpose any + maskable com arquivo real do tamanho declarado', () => {
    const any = manifest.icons.filter((i) => (i.purpose || 'any') === 'any')
    expect(any.some((i) => i.sizes === '192x192')).toBe(true)
    expect(any.some((i) => i.sizes === '512x512')).toBe(true)
    const mask = manifest.icons.filter((i) => i.purpose === 'maskable')
    expect(mask.length).toBeGreaterThan(0)
    for (const icone of manifest.icons) {
      const p = resolve(WEB, 'public', icone.src.replace(/^\//, ''))
      expect(existsSync(p), icone.src).toBe(true)
      const buf = readFileSync(p)
      expect(buf.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a')
      expect(icone.sizes).toBe(`${buf.readUInt32BE(16)}x${buf.readUInt32BE(20)}`)
    }
  })

  it('index.html: link do manifest, ícones, apple-touch 180 real e metas de app (iOS/Android)', () => {
    expect(html).toContain('<link rel="manifest" href="/manifest.webmanifest">')
    expect(html).toMatch(/<meta name="viewport" content="[^"]*width=device-width/)
    expect(html).toContain('<meta name="theme-color" content="#12100d">')
    expect(html).toContain('rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png"')
    const apple = resolve(WEB, 'public', 'icons', 'apple-touch-icon.png')
    expect(existsSync(apple)).toBe(true)
    const buf = readFileSync(apple)
    expect(buf.readUInt32BE(16)).toBe(180)
    expect(buf.readUInt32BE(20)).toBe(180)
    expect(html).toContain('<meta name="mobile-web-app-capable" content="yes">')
    expect(html).toContain('<meta name="apple-mobile-web-app-capable" content="yes">')
    expect(html).toContain('<meta name="apple-mobile-web-app-title" content="Mestral">')
  })

  it('registro do SW em escopo raiz e com handler de fetch no template', () => {
    const pwa = readFileSync(resolve(WEB, 'src', 'pwa.js'), 'utf8')
    expect(pwa).toMatch(/register\('\/sw\.js', \{ scope: '\/', updateViaCache: 'none' \}\)/)
    const sw = readFileSync(resolve(WEB, 'sw', 'sw-template.js'), 'utf8')
    expect(sw).toContain("addEventListener('fetch'")
  })
})

describe('pwa.js — cartão de instalação (prompt ou instrução por plataforma)', () => {
  beforeEach(() => {
    vi.resetModules()
    localStorage.clear()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('sem prompt: não anuncia instalável, mas dá a instrução certa por plataforma', async () => {
    const pwa = await import('../src/pwa.js')
    pwa.registrarPWA()
    const st = pwa.lerEstadoPWA()
    expect(st.instalavel).toBe(false)
    expect(st.instalado).toBe(false)
    expect(st.temInstalacao).toBe(false)
    expect(pwa.instrucoesInstalacao(UA_ANDROID)).toMatch(/menu ⋮/)
    expect(pwa.instrucoesInstalacao(UA_ANDROID)).toMatch(/Instalar app/)
    expect(pwa.instrucoesInstalacao(UA_IPHONE)).toMatch(/Compartilhar → «Adicionar à Tela de Início»/)
    expect(pwa.instrucoesInstalacao(UA_DESKTOP)).toMatch(/barra de endereço/)
    expect(pwa.plataformaInstalacao(UA_IPHONE)).toBe('ios')
    expect(pwa.plataformaInstalacao(UA_ANDROID)).toBe('android')
    expect(pwa.plataformaInstalacao(UA_DESKTOP)).toBe('desktop')
  })

  it('beforeinstallprompt → instalável; instalarApp chama prompt(); dispensa persiste e religa', async () => {
    const pwa = await import('../src/pwa.js')
    pwa.registrarPWA()
    const prompt = vi.fn()
    const ev = new Event('beforeinstallprompt')
    ev.prompt = prompt
    ev.userChoice = Promise.resolve({ outcome: 'accepted' })
    const prevent = vi.spyOn(ev, 'preventDefault')
    window.dispatchEvent(ev)
    expect(prevent).toHaveBeenCalled()
    expect(pwa.lerEstadoPWA()).toMatchObject({ instalavel: true, temInstalacao: true })

    expect(await pwa.instalarApp()).toBe(true)
    expect(prompt).toHaveBeenCalledTimes(1)
    expect(pwa.lerEstadoPWA().instalavel).toBe(false)

    pwa.dispensarInstalacao()
    expect(localStorage.getItem('mestral.instalacao')).toBe('dispensada')
    expect(pwa.lerEstadoPWA().instalacaoDispensada).toBe(true)

    pwa.religarInstalacao()
    expect(localStorage.getItem('mestral.instalacao')).toBe(null)
    expect(pwa.lerEstadoPWA().instalacaoDispensada).toBe(false)
  })

  it('appinstalled → instalado e some o cartão', async () => {
    const pwa = await import('../src/pwa.js')
    pwa.registrarPWA()
    window.dispatchEvent(new Event('appinstalled'))
    expect(pwa.lerEstadoPWA()).toMatchObject({ instalado: true, instalavel: false })
  })

  it('em modo app (display-mode: standalone) já nasce instalado e emModoApp() é true', async () => {
    vi.stubGlobal('matchMedia', (q) => ({ matches: q.includes('standalone'), media: q, addEventListener() {}, removeEventListener() {} }))
    const pwa = await import('../src/pwa.js')
    expect(pwa.emModoApp()).toBe(true)
    pwa.registrarPWA()
    expect(pwa.lerEstadoPWA().instalado).toBe(true)
  })

  it('dispensa salva antes da carga mantém o cartão escondido', async () => {
    localStorage.setItem('mestral.instalacao', 'dispensada')
    const pwa = await import('../src/pwa.js')
    pwa.registrarPWA()
    expect(pwa.lerEstadoPWA().instalacaoDispensada).toBe(true)
  })
})
