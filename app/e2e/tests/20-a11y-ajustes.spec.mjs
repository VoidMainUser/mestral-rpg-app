/* FIX-A11Y · A11Y-01…04 da auditoria A11Y1 (evidencia/pos-fase-b/a11y-auditoria.md §3)
   garantidos no app real (build + servidor):
   - A11Y-01: chips de tipo do Catálogo — aria-label começa pelo texto visível «Tipo N»
   - A11Y-02: botão de destinatário do Compositor — «Para: a mesa» / «Para: sussurro para …»
   - A11Y-03: Mesa tem um só <h1> («Mesa», só para leitor) dentro do <main>
   - A11Y-04: Ajuda marca UM só destino como página atual (carga direta e vinda da Biblioteca) */
import { test, expect, dismissSplash, gotoRetry } from '../helpers/fixtures.mjs'

const C = (state) => state.campaignId

async function abrirMesa(page, state) {
  await gotoRetry(page, `/c/${C(state)}/mesa`, {})
  await dismissSplash(page)
  await expect(page.getByRole('log', { name: /Feed da mesa/ })).toBeVisible({ timeout: 20_000 })
}

async function abrirAjuda(page, state) {
  await gotoRetry(page, `/c/${C(state)}/ajuda`, {})
  await dismissSplash(page)
  await expect(page.getByRole('heading', { level: 1, name: 'Ajuda' })).toBeVisible({ timeout: 15_000 })
  await page.waitForSelector('.ajuda-grade .ms-cartao')
}

/* Estado do aria-current na tela: todos os marcados como página + abas/dock is-ativa. */
function lerAriaCurrent(page) {
  return page.evaluate(() => ({
    atuais: [...document.querySelectorAll('[aria-current="page"]')].map((e) => ({
      label: e.getAttribute('aria-label') || e.textContent.replace(/\s+/g, ' ').trim(),
      href: e.getAttribute('href'),
    })),
    abasAtivas: document.querySelectorAll('.ms-aba.is-ativa, .ms-dock__item.is-ativa').length,
    voltar: document.querySelector('.voltar-link')?.getAttribute('href') || null,
  }))
}

test.describe('FIX-A11Y · ajustes da auditoria A11Y1', () => {
  test('A11Y-03: Mesa tem um só <h1> («Mesa», só para leitor) no <main> e o skip-link segue o 1º Tab', async ({ gmPage, state }) => {
    await abrirMesa(gmPage, state)
    const info = await gmPage.evaluate(() => {
      const h1s = [...document.querySelectorAll('h1')]
      const h1 = h1s[0]
      const r = h1 ? h1.getBoundingClientRect() : null
      const cs = h1 ? getComputedStyle(h1) : null
      // títulos visíveis com o mesmo texto de página (não deve haver)
      const visiveisMesa = [...document.querySelectorAll('h1, h2, h3')]
        .filter((h) => h.textContent.replace(/\s+/g, ' ').trim() === 'Mesa')
        .filter((h) => !h.classList.contains('ms-sr'))
        .map((h) => h.tagName + '.' + h.className)
      return {
        total: h1s.length,
        texto: h1 ? h1.textContent.trim() : null,
        classe: h1 ? h1.className : '',
        dentroDoMain: h1 ? !!h1.closest('main#conteudo') : false,
        caixa: r ? { w: Math.round(r.width), h: Math.round(r.height) } : null,
        clip: cs ? cs.clip : null,
        visiveisMesa,
        skipHref: document.querySelector('.app > a.ms-skip-link')?.getAttribute('href') || null,
      }
    })
    expect(info.total).toBe(1)
    expect(info.texto).toBe('Mesa')
    expect(info.classe).toContain('ms-sr')
    expect(info.classe).toContain('ap-h1')
    expect(info.dentroDoMain).toBe(true)
    expect(info.caixa.w).toBeLessThanOrEqual(2) // 1 px clipado — não ocupa tela
    expect(info.clip).not.toBe('auto')
    expect(info.visiveisMesa).toEqual([]) // não duplica título visível
    expect(info.skipHref).toBe('#conteudo')

    // skip-link continua sendo o 1º Tab e Enter leva o foco ao main#conteudo
    await gmPage.waitForTimeout(1200)
    let foco = ''
    for (let i = 0; i < 3 && !/ms-skip-link/.test(foco); i++) {
      await gmPage.evaluate(() => { try { document.activeElement?.blur() } catch { /* ignora */ }; document.body.focus?.() })
      await gmPage.keyboard.press('Tab')
      foco = await gmPage.evaluate(() => document.activeElement?.className || '')
    }
    expect(foco).toContain('ms-skip-link')
    await gmPage.keyboard.press('Enter')
    await expect.poll(async () => gmPage.evaluate(() => document.activeElement?.id || ''), { timeout: 5000 }).toBe('conteudo')
  })

  test('A11Y-02: botão de destinatário — nome acessível «Para: a mesa» e «Para: sussurro para …»', async ({ gmPage, state }) => {
    await abrirMesa(gmPage, state)
    const mesa = gmPage.getByRole('button', { name: 'Para: a mesa', exact: true })
    await expect(mesa).toBeVisible()
    await expect(mesa).toHaveAttribute('aria-label', 'Para: a mesa')
    await expect(mesa).toHaveAttribute('aria-haspopup', 'dialog')
    const visivelMesa = (await mesa.innerText()).replace(/▾/g, '').trim()
    expect(visivelMesa).toBe('Para: a mesa')

    // sussurro: abre o diálogo de destinatário e escolhe o jogador
    await mesa.click()
    const dlg = gmPage.getByRole('dialog')
    await expect(dlg).toBeVisible({ timeout: 10_000 })
    await dlg.getByRole('button', { name: new RegExp('Sussurro para ' + state.player.name) }).click()
    const sussurro = gmPage.getByRole('button', { name: 'Para: sussurro para ' + state.player.name, exact: true })
    await expect(sussurro).toBeVisible({ timeout: 10_000 })
    const visivelSussurro = (await sussurro.innerText()).replace(/▾/g, '').trim()
    expect(visivelSussurro).toBe('Para: ' + state.player.name)
    // volta ao destino «a mesa» para não vazar para os próximos testes do contexto
    await sussurro.click()
    await gmPage.getByRole('dialog').getByRole('button', { name: 'Para: a mesa', exact: true }).click()
    await expect(gmPage.getByRole('button', { name: 'Para: a mesa', exact: true })).toBeVisible({ timeout: 10_000 })
  })

  test('A11Y-01: chips de tipo do Catálogo — aria-label começa pelo texto visível «Tipo N», sem «:»', async ({ gmPage, state }) => {
    await gotoRetry(gmPage, `/c/${C(state)}/biblioteca`, {})
    await dismissSplash(gmPage)
    await gmPage.waitForSelector('.cat-tipo', { timeout: 20_000 })
    const chips = await gmPage.evaluate(() => [...document.querySelectorAll('.cat-tipo')].map((c) => ({
      visivel: c.textContent.replace(/\s+/g, ' ').trim(),
      nome: c.getAttribute('aria-label'),
    })))
    expect(chips.length).toBeGreaterThanOrEqual(10) // catálogo real tem 14 tipos
    for (const c of chips) {
      expect(c.nome, JSON.stringify(c)).toBe(c.visivel + ' registros no catálogo')
      expect(c.nome.includes(':'), JSON.stringify(c)).toBe(false)
      // texto visível «Tipo N» tem o espaço entre rótulo e contagem (não «Magias339»)
      expect(c.visivel).toMatch(/^.+ \d+$/)
    }
    // um chip real, pelo nome acessível novo (o mesmo que o leitor/controle por voz usa)
    const primeiro = chips[0]
    await expect(gmPage.getByRole('button', { name: primeiro.nome, exact: true })).toBeVisible()
  })

  test('A11Y-04: Ajuda marca UM só destino como página atual — carga direta e vinda da Biblioteca', async ({ gmPage, state }) => {
    // 1) carga direta: origem padrão «mesa», mas quem está marcado é só a Ajuda
    await abrirAjuda(gmPage, state)
    const direto = await lerAriaCurrent(gmPage)
    expect(direto.atuais).toHaveLength(1)
    expect(direto.atuais[0]).toEqual({ label: 'Ajuda', href: `/c/${C(state)}/ajuda` })
    expect(direto.abasAtivas).toBe(0)
    expect(direto.voltar).toBe(`/c/${C(state)}/mesa`)

    // 2) vinda da Biblioteca: origem «biblioteca» continua no «Voltar», nada de aba marcada
    await gotoRetry(gmPage, `/c/${C(state)}/biblioteca`, {})
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('heading', { level: 1, name: 'Catálogo' })).toBeVisible({ timeout: 15_000 })
    await gmPage.locator('a[aria-label="Ajuda"]').click()
    await expect(gmPage.getByRole('heading', { level: 1, name: 'Ajuda' })).toBeVisible({ timeout: 15_000 })
    await gmPage.waitForSelector('.ajuda-grade .ms-cartao')
    const vindo = await lerAriaCurrent(gmPage)
    expect(vindo.atuais).toHaveLength(1)
    expect(vindo.atuais[0]).toEqual({ label: 'Ajuda', href: `/c/${C(state)}/ajuda` })
    expect(vindo.abasAtivas).toBe(0)
    expect(vindo.voltar).toBe(`/c/${C(state)}/biblioteca`)

    // 3) regressão: fora da Ajuda (Biblioteca) a aba ativa volta a ser marcada
    await gmPage.locator('.voltar-link').click()
    await expect(gmPage.getByRole('heading', { level: 1, name: 'Catálogo' })).toBeVisible({ timeout: 15_000 })
    const biblioteca = await lerAriaCurrent(gmPage)
    expect(biblioteca.atuais.length).toBeGreaterThanOrEqual(1)
    expect(biblioteca.atuais.every((a) => /\/biblioteca$/.test(a.href || ''))).toBe(true)
    expect(biblioteca.abasAtivas).toBeGreaterThanOrEqual(1)
  })
})
