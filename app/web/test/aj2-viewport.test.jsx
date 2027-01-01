import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { aplicarAlturaVisivel, sincronizarAlturaVisivel, _esquecerAlturaVisivel } from '../src/viewport.js'

/* AJ-2 · oclusão de `/conta/excluir` no celular.

   Causa raiz: `body{ height: var(--vvh, 100dvh) }` (`app.css:15`) usava a
   viewport de LAYOUT; com o teclado virtual aberto (Chrome Android
   `interactive-widget=resizes-visual`, Safari iOS) o `100dvh` continua 800 px
   e a área visível cai para ~500 px → o fim do scroller (botões [Cancelar] /
   [Excluir minha conta]) fica atrás do teclado. `--vvh` nunca era definida
   (o protótipo aprovado a definia via `visualViewport`). O layout real é
   medido no e2e (`13-exclusao.spec.mjs` e `16-rolagem.spec.mjs`); aqui
   travamos o contrato JS e o CSS que o tornam eficaz. */

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const appCss = readFileSync(resolve(WEB, 'src/styles/app.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
const authCss = readFileSync(resolve(WEB, 'src/styles/auth.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
const mainSrc = readFileSync(resolve(WEB, 'src/main.jsx'), 'utf8')

function fakeVV(altura, escala = 1) {
  const alvos = new EventTarget()
  const vv = {
    height: altura, width: 360, offsetTop: 0, offsetLeft: 0, pageTop: 0, pageLeft: 0, scale: escala,
    addEventListener: (...a) => alvos.addEventListener(...a),
    removeEventListener: (...a) => alvos.removeEventListener(...a),
  }
  return {
    vv,
    definir(h, s = 1) { vv.height = h; vv.scale = s; alvos.dispatchEvent(new Event('resize')) },
    /* FIX-AJ2/REV27-05: só o `scroll` da visualViewport (iOS desloca a área
       visível sem disparar `resize`) — o ouvinte existia sem teste. */
    rolar(h, s = 1) { vv.height = h; vv.scale = s; alvos.dispatchEvent(new Event('scroll')) },
  }
}

const vvh = () => document.documentElement.style.getPropertyValue('--vvh')

let original
beforeEach(() => {
  original = Object.getOwnPropertyDescriptor(window, 'visualViewport')
  _esquecerAlturaVisivel()
  document.documentElement.style.removeProperty('--vvh')
})
afterEach(() => {
  if (original) Object.defineProperty(window, 'visualViewport', original)
  else delete window.visualViewport
  document.documentElement.style.removeProperty('--vvh')
  _esquecerAlturaVisivel()
  vi.restoreAllMocks()
})

describe('AJ-2 — `--vvh` segue a área visível (visualViewport)', () => {
  it('teclado virtual aberto: --vvh encolhe para a altura visível e volta ao fechar', () => {
    const f = fakeVV(500)
    Object.defineProperty(window, 'visualViewport', { configurable: true, value: f.vv })
    expect(aplicarAlturaVisivel()).toBe(500)
    expect(vvh()).toBe('500px')
    f.definir(800)
    expect(aplicarAlturaVisivel()).toBe(800)
    expect(vvh()).toBe('800px')
  })

  it('usa window.innerHeight quando não há visualViewport (ou altura 0)', () => {
    delete window.visualViewport
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(734)
    expect(aplicarAlturaVisivel()).toBe(734)
    expect(vvh()).toBe('734px')
  })

  it('zoom por pinça (scale > 1) não encolhe o app: mantém a última altura com scale 1', () => {
    const f = fakeVV(800)
    Object.defineProperty(window, 'visualViewport', { configurable: true, value: f.vv })
    aplicarAlturaVisivel()
    f.definir(400, 2)
    expect(aplicarAlturaVisivel()).toBe(800)
    expect(vvh()).toBe('800px')
  })

  it('zoom por pinça já na 1ª chamada (página aberta com zoom): usa a viewport de layout, não a altura zoomada', () => {
    // FIX-AJ2/REV27-05: sem `ultimaAltura` a guarda não atuava e `--vvh` recebia
    // a altura zoomada (400 em vez de 800) — o app encolhia ao abrir.
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(800)
    const f = fakeVV(400, 2)
    Object.defineProperty(window, 'visualViewport', { configurable: true, value: f.vv })
    expect(aplicarAlturaVisivel()).toBe(800)
    expect(vvh()).toBe('800px')
    // mantém 800 enquanto o zoom durar; ao voltar a scale 1 segue a visualViewport
    f.definir(360, 2.5)
    expect(aplicarAlturaVisivel()).toBe(800)
    expect(vvh()).toBe('800px')
    f.definir(800, 1)
    expect(aplicarAlturaVisivel()).toBe(800)
    expect(vvh()).toBe('800px')
  })

  it('sincronizarAlturaVisivel: aplica no início, reage a resize do visualViewport e desliga', () => {
    const f = fakeVV(800)
    Object.defineProperty(window, 'visualViewport', { configurable: true, value: f.vv })
    const desligar = sincronizarAlturaVisivel()
    expect(vvh()).toBe('800px')
    f.definir(480) // teclado sobe
    expect(vvh()).toBe('480px')
    f.definir(800) // teclado fecha
    expect(vvh()).toBe('800px')
    desligar()
    f.definir(480)
    expect(vvh()).toBe('800px')
  })

  it('sincronizarAlturaVisivel: o ouvinte `visualViewport.scroll` também aplica --vvh (iOS desloca sem resize) e desliga junto', () => {
    // FIX-AJ2/REV27-05: o par resize/scroll é registrado em sincronizarAlturaVisivel;
    // aqui o `scroll` é o ÚNICO evento disparado (sem `resize` nem `window.resize`).
    const f = fakeVV(800)
    Object.defineProperty(window, 'visualViewport', { configurable: true, value: f.vv })
    const espiar = vi.spyOn(f.vv, 'addEventListener')
    const desligar = sincronizarAlturaVisivel()
    expect(vvh()).toBe('800px')
    expect(espiar.mock.calls.map((c) => c[0])).toEqual(expect.arrayContaining(['resize', 'scroll']))
    f.rolar(480) // só `scroll` da visualViewport
    expect(vvh()).toBe('480px')
    f.rolar(800)
    expect(vvh()).toBe('800px')
    desligar()
    f.rolar(480)
    expect(vvh()).toBe('800px')
  })

  it('main.jsx liga a sincronização no boot (antes do createRoot)', () => {
    expect(mainSrc).toMatch(/import\s*\{[^}]*sincronizarAlturaVisivel[^}]*\}\s*from\s*'\.\/viewport\.js'/)
    expect(mainSrc).toMatch(/sincronizarAlturaVisivel\(\)/)
    const posSinc = mainSrc.indexOf('sincronizarAlturaVisivel()')
    const posRoot = mainSrc.indexOf('createRoot(')
    expect(posSinc).toBeGreaterThan(0)
    expect(posSinc).toBeLessThan(posRoot)
  })
})

describe('AJ-2 — contrato de CSS que o fix usa (não há «barra fixa» para esconder)', () => {
  it('`body` continua dimensionado por `var(--vvh, 100dvh)` (é o elo que a sincronização usa)', () => {
    expect(appCss).toMatch(/body\{[^}]*height:\s*var\(--vvh,\s*100dvh\)/)
    expect(appCss).toMatch(/body\{[^}]*overflow:\s*hidden/)
  })

  it('`.ms-falta` está no fluxo do formulário (não é fixed/sticky) e o scroller do AuthShell mantém a safe-area', () => {
    const bloco = authCss.match(/\.ms-falta\s*\{([^}]*)\}/)
    expect(bloco, '.ms-falta existe em auth.css').not.toBeNull()
    expect(bloco[1]).not.toMatch(/position:\s*(fixed|sticky)/)
    const principal = authCss.match(/\.ms-auth__principal\s*\{([^}]*)\}/)
    expect(principal[1]).toMatch(/overflow-y:\s*auto/)
    expect(principal[1]).toMatch(/env\(safe-area-inset-bottom/)
    expect(principal[1]).not.toMatch(/padding-bottom:\s*0/)
  })

  it('diálogo modal (top layer) segue a área visível: `bottom` por `--vvh` + `margin-block:auto`, e a folha não usa 88dvh', () => {
    // FIX-AJ2/REV27-01: o `<dialog>` modal é `position:fixed` na top layer e o UA
    // o posiciona contra a viewport de LAYOUT (`100dvh`) — `--vvh` só limitava a
    // altura e não subia a caixa (campo e ações ficavam atrás do teclado).
    const base = appCss.match(/dialog\.ms-dialogo\s*\{([^}]*)\}/)
    expect(base, 'regra `dialog.ms-dialogo{…}` em app.css').not.toBeNull()
    expect(base[1]).toMatch(/bottom:\s*calc\(100dvh\s*-\s*var\(--vvh,\s*100dvh\)\)/)
    expect(base[1]).toMatch(/margin-block:\s*auto/)
    expect(appCss, '88dvh (ignora --vvh) não pode voltar').not.toMatch(/88dvh/)
    const folha = appCss.match(/dialog\.ms-dialogo\.ms-dialogo--folha \.ms-dialogo__caixa\s*\{([^}]*)\}/)
    expect(folha, 'regra da caixa da folha').not.toBeNull()
    expect(folha[1]).toMatch(/max-height:\s*calc\(var\(--vvh,\s*100dvh\)\s*-\s*16px\)/)
    const folhaDlg = appCss.match(/dialog\.ms-dialogo\.ms-dialogo--folha\s*\{([^}]*)\}/)
    expect(folhaDlg[1]).toMatch(/margin:\s*auto 0 0/)
    expect(folhaDlg[1]).toMatch(/bottom:\s*calc\(100dvh\s*-\s*var\(--vvh,\s*100dvh\)\)/)
  })
})
