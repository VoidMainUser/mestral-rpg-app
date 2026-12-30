import { describe, it, expect } from 'vitest'
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = resolve(WEB, 'dist')

describe('PWA — manifest instalável e ícones da marca (símbolo #i-dado)', () => {
  const manifest = JSON.parse(readFileSync(resolve(WEB, 'public', 'manifest.webmanifest'), 'utf8'))
  it('manifest: nome, lang pt-BR, standalone, cores e start_url', () => {
    expect(manifest.name).toBe('Mestral RPG')
    expect(manifest.short_name).toBe('Mestral')
    expect(manifest.lang).toBe('pt-BR')
    expect(manifest.display).toBe('standalone')
    expect(manifest.start_url).toBe('/')
    expect(manifest.theme_color).toBe('#12100d')
    expect(manifest.background_color).toBe('#12100d')
  })
  it('ícones 192, 512 e maskable existem em PNG com assinatura válida', () => {
    const sizes = manifest.icons.map((i) => i.sizes)
    expect(sizes).toContain('192x192')
    expect(sizes).toContain('512x512')
    expect(manifest.icons.some((i) => i.purpose === 'maskable')).toBe(true)
    for (const icone of manifest.icons) {
      const p = resolve(WEB, 'public', icone.src.replace(/^\//, ''))
      expect(existsSync(p), icone.src).toBe(true)
      const buf = readFileSync(p)
      expect(buf.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a')
      const tam = buf.readUInt32BE(16)
      expect(icone.sizes).toBe(tam + 'x' + tam)
    }
  })
  it('index.html liga manifest, favicon, apple-touch-icon e theme-color', () => {
    const html = readFileSync(resolve(WEB, 'index.html'), 'utf8')
    expect(html).toContain('rel="manifest" href="/manifest.webmanifest"')
    expect(html).toContain('rel="apple-touch-icon"')
    expect(html).toContain('name="theme-color"')
    expect(html).toContain('href="/icons/icon-192.png"')
  })
})

describe('service worker próprio (template + pwa-build)', () => {
  const sw = readFileSync(resolve(WEB, 'sw', 'sw-template.js'), 'utf8')
  it('install pré-cacheia o shell e NÃO faz skipWaiting automático', () => {
    expect(sw).toContain("addEventListener('install'")
    const blocoInstall = sw.slice(sw.indexOf("addEventListener('install'"), sw.indexOf("addEventListener('message'"))
    expect(blocoInstall).not.toContain('skipWaiting()')
    expect(sw).toContain("data.type === 'SKIP_WAITING'")
  })
  it('activate limpa caches antigos e faz clients.claim()', () => {
    expect(sw).toContain('caches.delete')
    expect(sw).toContain('self.clients.claim()')
  })
  it('cache de leitura escopado por usuário + versão, com x-mestral-cached e 4xx/5xx fora do cache', () => {
    expect(sw).toContain("const API_PREFIX = 'mestral-api-'")
    expect(sw).toContain('x-mestral-cached')
    expect(sw).toContain('cacheApiAtual')
    expect(sw).toContain("data.type === 'SET_SCOPE'")
    expect(sw).toContain("data.type === 'CLEAR_CACHES'")
    expect(sw).toContain('if (resp && resp.ok)')
    expect(sw).toContain("pathname.includes('/invites')")
    expect(sw).toContain("pathname.endsWith('/export')")
    expect(sw).toContain("pathname.includes('/password-reset')")
    expect(sw).toContain("pathname.includes('/catalog')")
    expect(sw).toContain("pathname.includes('/statblocks')")
  })
  it('S-07/B6: escopo persistido (sobrevive ao reinício do worker) e nada de /api em cache enquanto anon', () => {
    expect(sw).toContain("const META_CACHE = 'mestral-meta'")
    expect(sw).toContain('function garantirEscopo()')
    expect(sw).toContain("if (esc === 'anon') return fetch(req)")
    expect(sw).toContain('await garantirEscopo()')
    expect(sw).toContain('await definirEscopo(novo)')
    expect(sw).toContain('k !== META_CACHE')
    const blocoRede = sw.slice(sw.indexOf('async function redeApi'), sw.indexOf('async function navegacao'))
    expect(blocoRede.indexOf("if (esc === 'anon') return fetch(req)")).toBeLessThan(blocoRede.indexOf('caches.open(cacheApiAtual)'))
  })
  it('navegação network-first com fallback index.html; non-GET e /ws passam direto', () => {
    expect(sw).toContain("if (req.method !== 'GET') return")
    expect(sw).toContain("url.pathname === '/ws'")
    expect(sw).toContain("req.mode === 'navigate'")
    expect(sw).toContain("cache.match('/index.html')")
  })
  it('o template tem os marcadores que o build preenche (___VERSION___, ___PRECACHE___)', () => {
    expect(sw).toContain('__VERSION__')
    expect(sw).toContain('__PRECACHE__')
  })
  it('após o build, dist/sw.js tem versão/precache reais, sem /api nem /ws no precache', () => {
    if (!existsSync(resolve(DIST, 'sw.js'))) return // roda antes do build: ok
    const gerado = readFileSync(resolve(DIST, 'sw.js'), 'utf8')
    expect(gerado).not.toContain('__VERSION__')
    expect(gerado).not.toContain('__PRECACHE__')
    expect(gerado).toMatch(/const VERSION = '[0-9a-f]{12}'/)
    const m = /const PRECACHE = (\[[\s\S]*?\])/.exec(gerado)
    const precache = JSON.parse(m[1])
    expect(precache).toContain('/index.html')
    expect(precache).toContain('/manifest.webmanifest')
    expect(precache).toContain('/tema.js')
    expect(precache.some((p) => p.startsWith('/api'))).toBe(false)
    expect(precache.some((p) => p === '/sw.js')).toBe(false)
    expect(precache.some((p) => p.startsWith('/assets/'))).toBe(true)
    const assets = readdirSync(resolve(DIST, 'assets'))
    expect(assets.length).toBeGreaterThan(0)
  })
})
