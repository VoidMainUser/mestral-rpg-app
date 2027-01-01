// IB4 · Barra de topo (engrenagem real, tema sol/lua, ?), tema global e «< Mesa»
// nas configurações da campanha — TO-01/03/05/06/08/09/10/12/13/15/17/18/19/22.
import { test, expect, dismissSplash, gotoRetry, criarContaVerificada, convidarPorEmail } from '../helpers/fixtures.mjs'

const C = (state) => state.campaignId

async function headerInfo(page) {
  return page.evaluate(() => {
    const cab = document.querySelector('header.app-cab')
    const acoes = cab.querySelector('.app-cab__acoes')
    const controles = [...acoes.children].filter((el) => el.matches('button, a'))
    const rect = (el) => { const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right) } }
    const todos = [...cab.querySelectorAll('a, button')].map((el) => ({ label: el.getAttribute('aria-label'), tag: el.tagName, current: el.getAttribute('aria-current'), rect: rect(el) }))
    const glifos = [...acoes.querySelectorAll('svg use')].map((u) => { const b = u.getBBox(); return { href: u.getAttribute('href'), w: Math.round(b.width), h: Math.round(b.height) } })
    return {
      controles: controles.map((el) => ({ label: el.getAttribute('aria-label'), tag: el.tagName, href: el.getAttribute('href'), current: el.getAttribute('aria-current'), pressed: el.getAttribute('aria-pressed'), rect: rect(el), icon: el.querySelector('use')?.getAttribute('href') })),
      todos,
      glifos,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      titulo: cab.querySelector('.app-cab__t b')?.textContent || '',
      tituloTrunca: (() => { const b = cab.querySelector('.app-cab__t b'); return b ? b.scrollWidth > b.clientWidth : false })(),
      cab: (() => { const r = cab.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) } })(),
      papel: cab.querySelector('.app-cab__t small')?.textContent || null,
    }
  })
}

test.describe('IB4 · barra de topo, tema global e «< Mesa»', () => {
  test('mestre: 3 botões na ordem tema → Ajuda → ⚙ (alvos ≥44, sem overflow), tema alterna, persiste e anuncia', async ({ gmPage, state }, testInfo) => {
    await gotoRetry(gmPage, `/c/${C(state)}/mesa`, {})
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('log', { name: 'Feed da mesa' })).toBeVisible({ timeout: 20_000 })

    const info = await headerInfo(gmPage)
    console.log('IB4TOPO ' + JSON.stringify({ p: testInfo.project.name, cab: info.cab, overflow: info.overflow, tituloTrunca: info.tituloTrunca, papel: info.papel,
      alvos: info.todos.map((t) => ({ l: t.label, x: t.rect.x, w: t.rect.w, h: t.rect.h })),
      gaps: [info.controles[1].rect.x - (info.controles[0].rect.x + info.controles[0].rect.w), info.controles[2].rect.x - (info.controles[1].rect.x + info.controles[1].rect.w)],
      glifos: info.glifos }))
    expect(info.controles).toHaveLength(3)
    expect(info.controles.map((c) => c.label)).toEqual(['Mudar para o tema claro', 'Ajuda', 'Configurações da campanha'])
    expect(info.controles.map((c) => c.tag)).toEqual(['BUTTON', 'A', 'A'])
    expect(info.controles[1].href).toBe(`/c/${C(state)}/ajuda`)
    expect(info.controles[2].href).toBe(`/c/${C(state)}/campanha`)
    // ordem de DOM/foco: ← Campanhas → tema → Ajuda → ⚙
    expect(info.todos.map((t) => t.label)).toEqual(['Voltar para Campanhas', 'Mudar para o tema claro', 'Ajuda', 'Configurações da campanha'])
    // TO-10: 4 alvos ≥ 44 e respiro ≥ 8 entre os 3 botões
    for (const t of info.todos) {
      expect(t.rect.w, `${t.label} largura`).toBeGreaterThanOrEqual(44)
      expect(t.rect.h, `${t.label} altura`).toBeGreaterThanOrEqual(44)
    }
    expect(info.controles[1].rect.x - (info.controles[0].rect.x + info.controles[0].rect.w)).toBeGreaterThanOrEqual(8)
    expect(info.controles[2].rect.x - (info.controles[1].rect.x + info.controles[1].rect.w)).toBeGreaterThanOrEqual(8)
    expect(info.overflow).toBeLessThanOrEqual(1)
    // TO-10: nome de campanha de 80+ caracteres trunca com «…» em 1 linha, sem overflow
    const trunca = await gmPage.evaluate(() => {
      const b = document.querySelector('.app-cab__t b')
      const original = b.textContent
      b.textContent = 'Crônicas do Vale '.repeat(14)
      const res = {
        scroll: b.scrollWidth, client: b.clientWidth,
        ellipsis: getComputedStyle(b).textOverflow, whiteSpace: getComputedStyle(b).whiteSpace,
        overflowDoc: document.documentElement.scrollWidth - window.innerWidth,
        alvosCaberam: [...document.querySelectorAll('.app-cab a, .app-cab button')].every((el) => el.getBoundingClientRect().right <= window.innerWidth + 1),
      }
      b.textContent = original
      return res
    })
    expect(trunca.scroll).toBeGreaterThan(trunca.client)
    expect(trunca.ellipsis).toBe('ellipsis')
    expect(trunca.whiteSpace).toBe('nowrap')
    expect(trunca.overflowDoc).toBeLessThanOrEqual(1)
    expect(trunca.alvosCaberam).toBe(true)
    // TO-22/TO-33: nenhum aria-label="Campanha" remanescente; glifos com bbox > 0
    await expect(gmPage.locator('[aria-label="Campanha"]')).toHaveCount(0)
    expect(info.glifos).toHaveLength(3)
    for (const g of info.glifos) { expect(g.w).toBeGreaterThan(0); expect(g.h).toBeGreaterThan(0) }
    expect(info.controles[0].icon).toBe('#i-lua') // estado escuro: ícone = tema atual

    // TO-03/TO-12/TO-15: 1 toque alterna, grava e anuncia (sem aria-pressed)
    const btnTema = gmPage.locator('header.app-cab button[data-btn-tema]')
    expect(await btnTema.getAttribute('aria-pressed')).toBeNull()
    expect(await btnTema.getAttribute('title')).toBe('Tema escuro — toque para claro')
    await btnTema.click()
    await expect(gmPage.locator('html')).toHaveAttribute('data-tema', 'claro')
    expect(await gmPage.evaluate(() => localStorage.getItem('mestral.tema'))).toBe('claro')
    await expect(gmPage.getByRole('button', { name: 'Mudar para o tema escuro' })).toBeVisible()
    expect(await btnTema.locator('use').getAttribute('href')).toBe('#i-sol')
    expect(await gmPage.locator('meta[name="theme-color"]').getAttribute('content')).toBe('#ece3d0')
    await expect(gmPage.locator('[data-anuncio-tema]')).toHaveText('Tema claro ativado — vale só neste aparelho.')
    // TO-13: persiste no reload (aplicado antes do paint pelo /tema.js)
    await gmPage.reload({ waitUntil: 'domcontentloaded' })
    await expect(gmPage.locator('html')).toHaveAttribute('data-tema', 'claro')
    await expect(gmPage.getByRole('button', { name: 'Mudar para o tema escuro' })).toBeVisible({ timeout: 20_000 })
    await gmPage.getByRole('button', { name: 'Mudar para o tema escuro' }).click()
    await expect(gmPage.locator('html')).not.toHaveAttribute('data-tema', 'claro')
    expect(await gmPage.evaluate(() => localStorage.getItem('mestral.tema'))).toBe('escuro')
  })

  test('mestre: ⚙ atual nas configurações, «< Mesa» acima das sub-abas volta à Mesa; ? atual na Ajuda com VoltarLink normalizado', async ({ gmPage, state }) => {
    await gotoRetry(gmPage, `/c/${C(state)}/campanha`, {})
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('heading', { name: 'Membros', level: 1 })).toBeVisible({ timeout: 20_000 })

    const info = await headerInfo(gmPage)
    expect(info.controles[2].current).toBe('page') // ⚙ atual em /campanha
    expect(info.controles[1].current).toBeNull()

    const mesa = gmPage.locator('main#conteudo .app-col > a.voltar-mesa')
    await expect(mesa).toBeVisible()
    expect(await mesa.getAttribute('href')).toBe(`/c/${C(state)}/mesa`)
    expect(await mesa.getAttribute('aria-label')).toBe('Voltar para a Mesa')
    expect(await mesa.textContent()).toContain('Mesa')
    // primeiro item do conteúdo, acima das sub-abas (TO-18)
    const ordem = await gmPage.evaluate(() => {
      const main = document.querySelector('main#conteudo .app-col')
      const primeiro = main.firstElementChild
      const abas = main.querySelector('[role="tablist"]')
      return {
        primeiroVoltar: primeiro?.getAttribute('aria-label'),
        topoVoltar: primeiro.getBoundingClientRect().top,
        topoAbas: abas.getBoundingClientRect().top,
        position: getComputedStyle(primeiro).position,
      }
    })
    expect(ordem.primeiroVoltar).toBe('Voltar para a Mesa')
    expect(ordem.topoVoltar).toBeLessThan(ordem.topoAbas)
    expect(ordem.position).not.toBe('sticky')

    // TO-19: abrir a Ajuda de dentro das configurações normaliza o VoltarLink para a Mesa
    await gmPage.locator('header.app-cab a[aria-label="Ajuda"]').click()
    await expect(gmPage.getByRole('heading', { name: 'Ajuda', level: 1 })).toBeVisible({ timeout: 20_000 })
    const infoAjuda = await headerInfo(gmPage)
    expect(infoAjuda.controles[1].current).toBe('page') // ? atual
    expect(infoAjuda.controles[2].current).toBeNull() // ⚙ NÃO é atual na Ajuda (REV16-02)
    const voltar = gmPage.locator('main#conteudo .voltar-link')
    expect(await voltar.getAttribute('href')).toBe(`/c/${C(state)}/mesa`)
    expect(await voltar.getAttribute('aria-label')).toBe('Voltar para a Mesa')
    expect(await voltar.textContent()).toContain('Mesa')
    expect(await voltar.textContent()).not.toContain('Campanha')

    // «< Mesa» volta para a mesa da campanha aberta
    await gotoRetry(gmPage, `/c/${C(state)}/campanha`, {})
    await expect(gmPage.getByRole('heading', { name: 'Membros', level: 1 })).toBeVisible({ timeout: 20_000 })
    await gmPage.locator('main#conteudo .app-col > a.voltar-mesa').click()
    await expect(gmPage).toHaveURL(new RegExp(`/c/${C(state)}/mesa`), { timeout: 20_000 })

    // REV20-01 (opcional): ⚙ segue atual nas duas sub-abas de configurações (antes só na unidade)
    await gotoRetry(gmPage, `/c/${C(state)}/campanha/convites`, {})
    await expect(gmPage.getByRole('heading', { name: 'Convites', level: 1 })).toBeVisible({ timeout: 20_000 })
    const infoConvites = await headerInfo(gmPage)
    expect(infoConvites.controles[2].current).toBe('page')
    expect(infoConvites.controles[2].label).toBe('Configurações da campanha')
    await gotoRetry(gmPage, `/c/${C(state)}/campanha/ajustes`, {})
    await expect(gmPage.getByRole('heading', { name: 'Ajustes', level: 1 })).toBeVisible({ timeout: 20_000 })
    const infoAjustes = await headerInfo(gmPage)
    expect(infoAjustes.controles[2].current).toBe('page')
    expect(infoAjustes.controles[2].label).toBe('Configurações da campanha')
    expect(infoAjustes.controles[1].current).toBeNull() // ? não é atual nas configurações
  })

  // REV20-01: tema no shell de conta (/conta) e no shell público (/campanhas) — gm, 2 projetos
  test('tema fora da campanha: /conta e /campanhas — 1 botão 44×44, sem ?/⚙, alterna, grava e volta', async ({ gmPage }, testInfo) => {
    const telas = [
      { path: '/conta', cab: 'header.ms-auth-topo', h1: 'Sua conta' },
      { path: '/campanhas', cab: 'header.pub-cab', h1: 'Minhas campanhas' },
    ]
    const sonda = (sel) => {
      const cab = document.querySelector(sel)
      const botoes = cab ? [...cab.querySelectorAll('button[data-btn-tema]')] : []
      const b = botoes[0]
      const r = b ? b.getBoundingClientRect() : null
      return {
        cabExiste: !!cab,
        botoesTema: botoes.length,
        rect: r ? { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } : null,
        aria: b ? b.getAttribute('aria-label') : null,
        title: b ? b.getAttribute('title') : null,
        pressed: b ? b.getAttribute('aria-pressed') : null,
        icon: b ? b.querySelector('use')?.getAttribute('href') : null,
        ajuda: document.querySelectorAll('[aria-label="Ajuda"]').length,
        config: document.querySelectorAll('[aria-label="Configurações da campanha"]').length,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        tema: document.documentElement.getAttribute('data-tema'),
        salvo: localStorage.getItem('mestral.tema'),
        path: location.pathname,
      }
    }
    for (const tela of telas) {
      await gotoRetry(gmPage, tela.path, {})
      await dismissSplash(gmPage)
      await expect(gmPage.getByRole('heading', { name: tela.h1, level: 1 })).toBeVisible({ timeout: 20_000 })
      const btnTema = gmPage.locator(`${tela.cab} button[data-btn-tema]`)

      // estado escuro (padrão): 1 botão 44×44, ícone lua, rótulo/título de ação, 0 Ajuda, 0 ⚙
      const escuro = await gmPage.evaluate(sonda, tela.cab)
      console.log('IB4TEMA ' + JSON.stringify({ p: testInfo.project.name, tela: tela.path, escuro: { rect: escuro.rect, icon: escuro.icon, aria: escuro.aria, title: escuro.title, overflow: escuro.overflow, ajuda: escuro.ajuda, config: escuro.config } }))
      expect(escuro.cabExiste).toBe(true)
      expect(escuro.botoesTema).toBe(1)
      await expect(btnTema).toHaveCount(1)
      expect(escuro.rect.w).toBe(44)
      expect(escuro.rect.h).toBe(44)
      expect(escuro.aria).toBe('Mudar para o tema claro')
      expect(escuro.title).toBe('Tema escuro — toque para claro')
      expect(escuro.pressed).toBeNull()
      expect(escuro.icon).toBe('#i-lua')
      expect(escuro.ajuda).toBe(0)
      expect(escuro.config).toBe(0)
      expect(escuro.overflow).toBeLessThanOrEqual(1)
      expect(escuro.tema).toBeNull()

      // 1º toque → claro: data-tema, localStorage, ícone sol, rótulo/título de ação, sem navegar
      await btnTema.click()
      await expect(gmPage.locator('html')).toHaveAttribute('data-tema', 'claro')
      const claro = await gmPage.evaluate(sonda, tela.cab)
      expect(claro.salvo).toBe('claro')
      expect(claro.aria).toBe('Mudar para o tema escuro')
      expect(claro.title).toBe('Tema claro — toque para escuro')
      expect(claro.icon).toBe('#i-sol')
      expect(claro.pressed).toBeNull()
      expect(claro.path).toBe(tela.path)
      expect(claro.overflow).toBeLessThanOrEqual(1)
      expect(claro.botoesTema).toBe(1)
      expect(claro.ajuda).toBe(0)
      expect(claro.config).toBe(0)

      // 2º toque → escuro de volta
      await btnTema.click()
      await expect(gmPage.locator('html')).not.toHaveAttribute('data-tema', 'claro')
      const deVolta = await gmPage.evaluate(sonda, tela.cab)
      expect(deVolta.salvo).toBe('escuro')
      expect(deVolta.aria).toBe('Mudar para o tema claro')
      expect(deVolta.title).toBe('Tema escuro — toque para claro')
      expect(deVolta.icon).toBe('#i-lua')
      expect(deVolta.overflow).toBeLessThanOrEqual(1)
    }
  })

  test('jogador: ⚙ abre Membros sem sub-abas, «< Mesa» volta, tema alterna e a barra é idêntica (TO-08)', async ({ browser, request, state }, testInfo) => {
    const conta = await criarContaVerificada(request, state, { email: `ib4-jog-${Date.now()}@e2e.local`, name: 'Jogador IB4' })
    const { path } = await convidarPorEmail(request, state, C(state), conta.email)
    const ctx = await browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block', viewport: testInfo.project.use.viewport })
    await ctx.addCookies([{ name: 'mestral_sid', value: conta.cookie.split('=')[1], url: state.baseURL }])
    const p = await ctx.newPage()
    await gotoRetry(p, path, {})
    await dismissSplash(p)
    await p.getByRole('button', { name: /Entrar nesta mesa/ }).click()
    await expect(p).toHaveURL(new RegExp(`/c/${C(state)}/mesa`), { timeout: 20_000 })
    await expect(p.locator('header.app-cab .app-cab__acoes')).toBeVisible({ timeout: 20_000 })
    // TO-11: o papel só aparece quando a campanha/membros chegam (nunca «Jogador» errado antes)
    await expect(p.locator('.app-cab__t small')).toHaveText('Jogador', { timeout: 20_000 })

    const info = await headerInfo(p)
    expect(info.controles.map((c) => c.label)).toEqual(['Mudar para o tema claro', 'Ajuda', 'Configurações da campanha'])
    expect(info.papel).toBe('Jogador')
    expect(info.overflow).toBeLessThanOrEqual(1)

    // ⚙ → Membros, sem sub-abas
    await p.locator('header.app-cab a[aria-label="Configurações da campanha"]').click()
    await expect(p.getByRole('heading', { name: 'Membros', level: 1 })).toBeVisible({ timeout: 20_000 })
    await expect(p.getByRole('tab', { name: 'Convites' })).toHaveCount(0)
    const infoMembros = await headerInfo(p)
    expect(infoMembros.controles[2].current).toBe('page')
    const mesa = p.locator('main#conteudo .app-col > a.voltar-mesa')
    await expect(mesa).toBeVisible()
    expect(await mesa.getAttribute('aria-label')).toBe('Voltar para a Mesa')
    expect(await mesa.getAttribute('href')).toBe(`/c/${C(state)}/mesa`)

    // tema alterna no shell do jogador
    await p.locator('header.app-cab button[data-btn-tema]').click()
    await expect(p.locator('html')).toHaveAttribute('data-tema', 'claro')
    expect(await p.evaluate(() => localStorage.getItem('mestral.tema'))).toBe('claro')

    // «< Mesa» volta para a Mesa da mesma campanha
    await mesa.click()
    await expect(p).toHaveURL(new RegExp(`/c/${C(state)}/mesa`), { timeout: 20_000 })
    await ctx.close()
  })

  test('sprite: engrenagem com dentes + furo (não é sol), sol/lua/? distintos e todos renderizam (TO-01/TO-03)', async ({ gmPage, state }) => {
    await gotoRetry(gmPage, `/c/${C(state)}/mesa`, {})
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('log', { name: 'Feed da mesa' })).toBeVisible({ timeout: 20_000 })
    const sprite = await gmPage.evaluate(() => {
      const html = (id) => document.getElementById(id)?.innerHTML || ''
      const eng = html('i-engrenagem'); const sol = html('i-sol'); const lua = html('i-lua'); const ajuda = html('i-ajuda')
      return {
        engTemDentes: eng.includes('A10.15') && eng.includes('evenodd'),
        engTemFuro: eng.includes('M9.15 12'),
        engSemRaios: !/M12 3v3|M12 2\.5v2\.5|M12 8a4 4/.test(eng) && !eng.includes('<circle'),
        solDisco: sol.includes('r="4.2"') && sol.includes('stroke-width="2"'),
        luaCrescente: lua.includes('M20.4 14.8'),
        ajudaPonto: ajuda.includes('r="9.4"') && ajuda.includes('r="1"'),
        distintos: eng !== sol,
        engrenagemNoBotao: document.querySelector('header.app-cab a[aria-label="Configurações da campanha"] use')?.getAttribute('href'),
        ajudaNoBotao: document.querySelector('header.app-cab a[aria-label="Ajuda"] use')?.getAttribute('href'),
      }
    })
    expect(sprite.engTemDentes).toBe(true)
    expect(sprite.engTemFuro).toBe(true)
    expect(sprite.engSemRaios).toBe(true)
    expect(sprite.solDisco).toBe(true)
    expect(sprite.luaCrescente).toBe(true)
    expect(sprite.ajudaPonto).toBe(true)
    expect(sprite.distintos).toBe(true)
    expect(sprite.engrenagemNoBotao).toBe('#i-engrenagem')
    expect(sprite.ajudaNoBotao).toBe('#i-ajuda')
  })
})
