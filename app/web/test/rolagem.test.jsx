import { describe, it, expect, afterEach } from 'vitest'
import { render, cleanup } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { AuthShell } from '../src/components/auth.jsx'
import { PublicShell } from '../src/components/Shells.jsx'

/* IB5 · contrato de rolagem «um shell, um viewport, um scroller» (TO-25…TO-27).
   O layout real é medido no e2e (16-rolagem.spec.mjs); aqui travamos o contrato
   de CSS/DOM que impede a regressão silenciosa do /conta (conteúdo recortado
   por body{overflow:hidden} sem scroller no shell). */
const WEB = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const authCss = readFileSync(resolve(WEB, 'src/styles/auth.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
const appCss = readFileSync(resolve(WEB, 'src/styles/app.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
const shellsSrc = readFileSync(resolve(WEB, 'src/components/Shells.jsx'), 'utf8')

function bloco(css, seletor) {
  const re = new RegExp(seletor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*\\{([^}]*)\\}', 'g')
  const achados = [...css.matchAll(re)].map((m) => m[1].replace(/\s+/g, ' '))
  return achados.join(' ')
}

afterEach(() => { cleanup(); window.history.replaceState(null, '', '/') })

describe('IB5 — contrato de rolagem dos shells', () => {
  it('AuthShell: ocupa a altura do #app e o __principal é o scroller (sem min-height:100dvh)', () => {
    const raiz = bloco(authCss, '.ms-auth')
    expect(raiz).toMatch(/flex:\s*1 1 0/)
    expect(raiz).toMatch(/min-height:\s*0/)
    expect(raiz).toMatch(/height:\s*100%/)
    expect(raiz).not.toMatch(/100dvh/)

    const topo = bloco(authCss, '.ms-auth-topo')
    expect(topo).toMatch(/flex:\s*none/)

    const principal = bloco(authCss, '.ms-auth__principal')
    expect(principal).toMatch(/flex:\s*1 1 0/)
    expect(principal).toMatch(/min-height:\s*0/)
    expect(principal).toMatch(/overflow-y:\s*auto/)
    expect(principal).toMatch(/overflow-x:\s*hidden/)
  })

  it('PublicShell e CampaignShell mantêm o <main> como scroller (min-height:0 + overflow-y:auto)', () => {
    expect(bloco(appCss, '.pub-corpo')).toMatch(/min-height:\s*0/)
    expect(bloco(appCss, '.pub-corpo')).toMatch(/overflow-y:\s*auto/)
    const corpo = bloco(appCss, '.app-corpo')
    expect(corpo).toMatch(/min-height:\s*0/)
    expect(corpo).toMatch(/overflow-y:\s*auto/)
    // exceção deliberada da Mesa (R-05): feed próprio, compositor fixo
    expect(bloco(appCss, '.app-corpo.mesa-corpo')).toMatch(/overflow:\s*hidden/)
    expect(bloco(appCss, '.mesa-feed')).toMatch(/overflow-y:\s*auto/)
  })

  it('FIX-IB5/REV18-04: o AuthShell soma as safe-areas (topo no cabeçalho, rodapé no scroller e no @container)', () => {
    const topo = bloco(authCss, '.ms-auth-topo')
    expect(topo).toMatch(/env\(safe-area-inset-top/)
    const principal = bloco(authCss, '.ms-auth__principal')
    expect(principal).toMatch(/env\(safe-area-inset-bottom/)
    // o bloco @container também precisa somar a safe-area inferior
    const container = authCss.slice(authCss.indexOf('@container (min-width: 720px)'))
    expect(container).toMatch(/\.ms-auth__principal\{[^}]*env\(safe-area-inset-bottom/)
  })

  it('FIX-IB5/REV18-05: o foco do h1 no load não usa a opção experimental focusVisible', () => {
    const authSrc = readFileSync(resolve(WEB, 'src/components/auth.jsx'), 'utf8')
    expect(authSrc).not.toMatch(/focusVisible\s*:/)
    expect(authSrc).toMatch(/preventScroll:\s*true/)
  })

  it('FIX-IB5/REV18-01 (R-06): trocar de rota zera o scrollTop do scroller do shell', () => {
    const appSrc = readFileSync(resolve(WEB, 'src/App.jsx'), 'utf8')
    expect(appSrc).toMatch(/querySelectorAll\('main#conteudo'\)[\s\S]{0,120}scrollTop\s*=\s*0/)
  })

  it('R14/REV16-06: alvo do skip-link é focável e o h1 não esconde o foco no teclado', () => {
    const { container } = render(
      <AuthShell titulo="Sua conta">
        <p>conteúdo</p>
      </AuthShell>,
    )
    const main = container.querySelector('main#conteudo')
    expect(main).toBeTruthy()
    expect(main.getAttribute('tabindex')).toBe('-1')
    expect(main.className).toContain('ms-auth__principal')
    expect(container.querySelector('.ms-skip-link').getAttribute('href')).toBe('#conteudo')
    expect(container.querySelector('h1').getAttribute('tabindex')).toBe('-1')
    // o h1 focado pelo teclado (:focus-visible) tem outline visível
    expect(bloco(authCss, '.ms-auth .ms-auth__titulo:focus-visible')).toMatch(/outline:\s*2px solid/)
    expect(bloco(authCss, 'main#conteudo:focus-visible')).toMatch(/outline:\s*2px solid/)
  })

  it('PublicShell também entrega main#conteudo focável (skip-link funciona em todas as telas públicas)', () => {
    const { container } = render(<PublicShell><h1>Oi</h1></PublicShell>)
    const main = container.querySelector('main#conteudo')
    expect(main.getAttribute('tabindex')).toBe('-1')
    expect(main.className).toContain('pub-corpo')
    // CampaignShell: mesmo atributo no <main className="app-corpo"> (Shells.jsx)
    expect(shellsSrc).toMatch(/className=\{'app-corpo'[^\n]*id="conteudo" tabIndex=\{-1\}/)
  })
})
