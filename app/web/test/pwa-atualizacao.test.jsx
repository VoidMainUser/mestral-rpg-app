import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/* Ambiente mínimo para exercitar o ciclo de atualização do PWA sem navegador:
   window/document/navigator falsos, com ouvintes que disparamos à mão. */
function montarAmbiente({ controlador = 'antigo' } = {}) {
  const winOuvintes = {}
  const docOuvintes = {}
  const swOuvintes = {}
  const reload = vi.fn()

  const fakeWindow = {
    matchMedia: () => ({ matches: false, media: '', addEventListener() {}, removeEventListener() {} }),
    addEventListener: (tipo, cb) => { (winOuvintes[tipo] ||= []).push(cb) },
    removeEventListener: () => {},
    location: { reload },
  }
  const fakeDocument = {
    readyState: 'complete',
    visibilityState: 'visible',
    addEventListener: (tipo, cb) => { (docOuvintes[tipo] ||= []).push(cb) },
    removeEventListener: () => {},
  }
  const regOuvintes = {}
  const reg = {
    waiting: null,
    installing: null,
    update: vi.fn(() => Promise.resolve()),
    addEventListener: (tipo, cb) => { (regOuvintes[tipo] ||= []).push(cb) },
  }
  const fakeSW = {
    controller: controlador,
    register: vi.fn(async () => reg),
    addEventListener: (tipo, cb) => { (swOuvintes[tipo] ||= []).push(cb) },
  }
  const novoWorker = () => {
    const ouvintes = {}
    const w = {
      state: 'installing',
      postMessage: vi.fn(),
      addEventListener: (tipo, cb) => { (ouvintes[tipo] ||= []).push(cb) },
    }
    return {
      worker: w,
      mudarEstado(estado) { w.state = estado; for (const cb of ouvintes.statechange || []) cb() },
    }
  }
  const stub = () => {
    vi.stubGlobal('window', fakeWindow)
    vi.stubGlobal('document', fakeDocument)
    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 Chrome/161', serviceWorker: fakeSW, standalone: false })
    vi.stubGlobal('setInterval', vi.fn(() => 0))
    vi.stubEnv('PROD', 'true')
  }
  return {
    stub, reload, reg, fakeSW, novoWorker,
    dispararUpdatefound() { for (const cb of regOuvintes.updatefound || []) cb() },
    controllerchange() { for (const cb of swOuvintes.controllerchange || []) cb() },
    visibilitychange(estado) { fakeDocument.visibilityState = estado; for (const cb of docOuvintes.visibilitychange || []) cb() },
    online() { for (const cb of winOuvintes.online || []) cb() },
  }
}

async function carregarPWA(amb) {
  amb.stub()
  vi.resetModules()
  const pwa = await import('../src/pwa.js')
  pwa.registrarPWA()
  await vi.waitFor(() => expect(amb.fakeSW.register).toHaveBeenCalled())
  return pwa
}

describe('PWA update — registro e checagem de atualização (pwa.js)', () => {
  beforeEach(() => { localStorage.clear() })
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks() })

  it('registra /sw.js com scope "/" e updateViaCache "none"; já checa update no registro', async () => {
    const amb = montarAmbiente()
    const pwa = await carregarPWA(amb)
    expect(amb.fakeSW.register).toHaveBeenCalledWith('/sw.js', { scope: '/', updateViaCache: 'none' })
    await vi.waitFor(() => expect(amb.reg.update).toHaveBeenCalledTimes(1))
    expect(typeof pwa.verificarAtualizacao).toBe('function')
  })

  it('SW novo instalado com controller antigo → aviso; Atualizar manda SKIP_WAITING; controllerchange recarrega UMA vez', async () => {
    const amb = montarAmbiente({ controlador: 'antigo' })
    const pwa = await carregarPWA(amb)
    const novo = amb.novoWorker()
    amb.reg.installing = novo.worker
    amb.dispararUpdatefound()
    novo.mudarEstado('installed')

    expect(pwa.lerEstadoPWA().podeAtualizar).toBe(true)
    expect(pwa.lerEstadoPWA().atualizando).toBe(false)
    expect(amb.reload).not.toHaveBeenCalled()

    expect(await pwa.aplicarAtualizacao()).toBe(true)
    expect(novo.worker.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' })
    expect(pwa.lerEstadoPWA().atualizando).toBe(true)

    amb.controllerchange()
    expect(amb.reload).toHaveBeenCalledTimes(1)
    /* um segundo controllerchange no mesmo ciclo não dispara outro reload */
    amb.controllerchange()
    expect(amb.reload).toHaveBeenCalledTimes(1)
  })

  it('primeira instalação (sem controller antes): clients.claim e updatefound NÃO viram aviso nem reload', async () => {
    const amb = montarAmbiente({ controlador: null })
    const pwa = await carregarPWA(amb)
    const novo = amb.novoWorker()
    amb.reg.installing = novo.worker
    amb.dispararUpdatefound()
    novo.mudarEstado('installed')
    expect(pwa.lerEstadoPWA().podeAtualizar).toBe(false)

    amb.controllerchange()
    expect(pwa.lerEstadoPWA().podeAtualizar).toBe(false)
    expect(pwa.lerEstadoPWA().atualizando).toBe(false)
    expect(amb.reload).not.toHaveBeenCalled()
  })

  it('atualização aplicada em outra aba (controllerchange sem clique): não recarrega sozinho, passa a oferecer o reload', async () => {
    const amb = montarAmbiente({ controlador: 'antigo' })
    const pwa = await carregarPWA(amb)

    amb.controllerchange()
    expect(amb.reload).not.toHaveBeenCalled()
    expect(pwa.lerEstadoPWA()).toMatchObject({ podeAtualizar: true, atualizando: false })

    expect(await pwa.aplicarAtualizacao()).toBe(true)
    expect(amb.reload).toHaveBeenCalledTimes(1)
  })

  it('sem nova versão, aplicarAtualizacao não faz nada', async () => {
    const amb = montarAmbiente({ controlador: 'antigo' })
    const pwa = await carregarPWA(amb)
    expect(await pwa.aplicarAtualizacao()).toBe(false)
    expect(amb.reload).not.toHaveBeenCalled()
  })

  it('checa /sw.js ao voltar para a aba (visível) e ao voltar a conexão; aba oculta não checa', async () => {
    const amb = montarAmbiente({ controlador: 'antigo' })
    await carregarPWA(amb)
    await vi.waitFor(() => expect(amb.reg.update).toHaveBeenCalledTimes(1))
    amb.reg.update.mockClear()

    amb.visibilitychange('hidden')
    expect(amb.reg.update).not.toHaveBeenCalled()
    amb.visibilitychange('visible')
    expect(amb.reg.update).toHaveBeenCalledTimes(1)
    amb.online()
    expect(amb.reg.update).toHaveBeenCalledTimes(2)
  })
})

describe('PWA update — service worker (template gerado)', () => {
  const sw = readFileSync(resolve(WEB, 'sw', 'sw-template.js'), 'utf8')

  it('install busca o precache sem cache HTTP e NÃO faz skipWaiting (nova versão espera o aviso)', () => {
    expect(sw).toContain("cache: 'reload'")
    const blocoInstall = sw.slice(sw.indexOf("addEventListener('install'"), sw.indexOf("addEventListener('message'"))
    expect(blocoInstall).not.toContain('skipWaiting()')
  })

  it('SKIP_WAITING chama self.skipWaiting(); activate apaga caches antigos e faz clients.claim()', () => {
    const blocoMsg = sw.slice(sw.indexOf("addEventListener('message'"), sw.indexOf("addEventListener('activate'"))
    expect(blocoMsg).toContain("data.type === 'SKIP_WAITING'")
    expect(blocoMsg).toContain('self.skipWaiting()')
    const blocoAct = sw.slice(sw.indexOf("addEventListener('activate'"), sw.indexOf('function apiCacheavel'))
    expect(blocoAct).toContain('caches.delete')
    expect(blocoAct).toContain('self.clients.claim()')
  })

  it('navegação é network-first e cai no shell guardado quando a rede falha ou responde 5xx', () => {
    const blocoNav = sw.slice(sw.indexOf('async function navegacao'), sw.indexOf('async function cacheFirst'))
    expect(blocoNav).toContain('await fetch(req)')
    expect(blocoNav.indexOf('await fetch(req)')).toBeLessThan(blocoNav.indexOf('shellGuardado()'))
    expect(blocoNav).toContain('if (resp && resp.ok)')
    expect(blocoNav).toContain("cache.put('/index.html'")
    expect(blocoNav).toContain('return shell')
  })

  it('assets hashed continuam cache-first e /sw.js nunca é interceptado', () => {
    const blocoFetch = sw.slice(sw.indexOf("addEventListener('fetch'"))
    expect(blocoFetch).toContain("url.pathname === '/sw.js'")
    expect(blocoFetch).toContain("url.pathname.startsWith('/assets/')")
    expect(sw).toContain('async function cacheFirst')
    expect(sw).toContain("if (guardada) return guardada")
  })
})

describe('AvisoAtualizacao — aviso discreto de nova versão nas telas públicas', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })

  async function renderizar(patch = {}) {
    let estadoAtual = { podeAtualizar: true, atualizando: false, ...patch }
    const ouvintes = new Set()
    const aplicar = vi.fn(() => true)
    vi.doMock('../src/pwa.js', () => ({
      lerEstadoPWA: () => ({ ...estadoAtual }),
      assinarPWA: (cb) => { ouvintes.add(cb); return () => ouvintes.delete(cb) },
      aplicarAtualizacao: aplicar,
    }))
    vi.resetModules()
    const { AvisoAtualizacao } = await import('../src/components/AvisoAtualizacao.jsx')
    const r = render(<AvisoAtualizacao />)
    return { ...r, aplicar, mudar: (p) => { estadoAtual = { ...estadoAtual, ...p }; for (const cb of ouvintes) cb({ ...estadoAtual }) } }
  }

  it('aparece com aria-live="polite", botão Recarregar (≥44 via ms-btn--48) e Agora não que dispensa', async () => {
    const user = userEvent.setup()
    const { aplicar } = await renderizar()
    const aviso = screen.getByRole('status')
    expect(aviso).toHaveAttribute('aria-live', 'polite')
    expect(aviso).toHaveTextContent('Há uma nova versão.')
    const recarregar = screen.getByRole('button', { name: 'Recarregar' })
    expect(recarregar).toHaveClass('ms-btn--48')
    expect(screen.getByRole('button', { name: 'Agora não' })).toHaveClass('ms-btn--48')
    await user.click(recarregar)
    expect(aplicar).toHaveBeenCalledTimes(1)
    await user.click(screen.getByRole('button', { name: 'Agora não' }))
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('sem nova versão não renderiza nada', async () => {
    await renderizar({ podeAtualizar: false })
    expect(screen.queryByRole('status')).toBeNull()
  })
})
