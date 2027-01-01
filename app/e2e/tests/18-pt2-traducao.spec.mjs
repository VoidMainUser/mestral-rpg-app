// PT-2 · overlay pt-BR: nome canônico EN sempre visível + PT-BR de apoio,
// busca em PT/EN com destaque, ficha com «Ver original em inglês» e página
// Licença com a nota de alteração (CC BY 4.0). Rodada real (servidor + web).
import { test, expect, dismissSplash, expectNoHorizontalOverflow, gotoRetry } from '../helpers/fixtures.mjs'

const C = (state) => state.campaignId

async function buscar(page, termo) {
  const campo = page.getByPlaceholder(/Nome em inglês/)
  await expect(campo).toBeVisible({ timeout: 20_000 })
  await campo.fill(termo)
  await page.getByRole('button', { name: /^Buscar$/ }).click()
}

test.describe('PT-2 · tradução de apoio PT-BR no catálogo e na Licença', () => {
  test('busca em PT («caido») acha Prone (Caído), destaca o termo e a ficha mostra EN + PT-BR com original EN recolhível', async ({ gmPage, state }, testInfo) => {
    await gotoRetry(gmPage, `/c/${C(state)}/biblioteca`, {})
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('heading', { name: 'Catálogo' })).toBeVisible({ timeout: 20_000 })

    await buscar(gmPage, 'caido')
    const linha = gmPage.locator('a.ms-lista__linha', { hasText: 'Prone' }).first()
    await expect(linha).toBeVisible({ timeout: 20_000 })
    const titulo = linha.locator('.ms-lista__titulo')
    // nome canônico EN sempre visível; PT-BR como apoio entre parênteses
    await expect(titulo).toHaveText('Prone (Caído)')
    await expect(titulo.locator('[lang="en"]')).toHaveText('Prone')
    await expect(titulo.locator('.cat-nome-pt')).toHaveText(' (Caído)')
    // destaque do termo digitado (sem acento) no nome PT
    await expect(titulo.locator('mark.cat-realce')).toHaveText('Caído')
    // rota/slug continuam o index canônico EN
    await expect(linha).toHaveAttribute('href', `/c/${C(state)}/biblioteca/catalogo/conditions/prone`)
    await expectNoHorizontalOverflow(gmPage)

    // tema claro: os mesmos textos continuam legíveis (2 temas)
    await gmPage.locator('header.app-cab button[data-btn-tema]').click()
    await expect(gmPage.locator('html')).toHaveAttribute('data-tema', 'claro')
    await expect(titulo).toHaveText('Prone (Caído)')

    await linha.click()
    await expect(gmPage.getByRole('heading', { level: 1, name: 'Prone' })).toBeVisible({ timeout: 20_000 })
    await expect(gmPage.getByRole('heading', { level: 1 })).toHaveText('Prone')
    // PT-BR de apoio ao lado do nome canônico
    const subtitulo = gmPage.locator('.cat-nome-pt-linha')
    await expect(subtitulo).toContainText('PT-BR')
    await expect(subtitulo).toContainText('Caído')
    // bloco de tradução marcado «PT-BR» + original EN sempre presente no DOM
    const cartaoPt = gmPage.locator('section.cat-pt')
    await expect(cartaoPt).toBeVisible()
    await expect(cartaoPt.getByRole('heading', { name: /Tradução de apoio/ })).toBeVisible()
    await expect(cartaoPt).toContainText('Enquanto você está com a condição Caído')
    await expect(cartaoPt).toContainText('**Movimento restrito.**')
    const orig = cartaoPt.locator('details.cat-origem')
    await expect(orig.locator('summary')).toHaveText('Ver original em inglês')
    await expect(orig.locator('[lang="en"]')).toContainText('While you have the Prone condition')
    // o original EN é texto legível (não JSON cru)
    await expect(orig.locator('details.cat-origem')).toHaveCount(0)
    expect(await orig.locator('[lang="en"]').textContent()).not.toMatch(/^\s*\{/)
    await orig.locator('summary').click()
    await expect(orig.locator('[lang="en"]')).toBeVisible()
    // crédito + link da licença
    await expect(cartaoPt.locator('a[href="/licenca"]')).toBeVisible()
    // alvo de 44 px no «Ver original em inglês»
    const altura = await orig.locator('summary').evaluate((el) => Math.round(el.getBoundingClientRect().height))
    expect(altura).toBeGreaterThanOrEqual(44)
    const medida = await gmPage.evaluate(() => {
      const r = (sel) => { const el = document.querySelector(sel); if (!el) return null; const b = el.getBoundingClientRect(); return { x: Math.round(b.x), w: Math.round(b.width), h: Math.round(b.height) } }
      return { overflow: document.documentElement.scrollWidth - window.innerWidth, h1: r('h1.ap-h1'), pt: r('.cat-nome-pt-linha'), summary: r('.cat-origem > summary'), tema: document.documentElement.getAttribute('data-tema') }
    })
    console.log('PT2 ' + JSON.stringify({ p: testInfo.project.name, alturaSummary: altura, ...medida }))
    await expectNoHorizontalOverflow(gmPage)
  })

  test('item sem tradução (Fireball) mostra só o EN na lista e na ficha, sem bloco PT', async ({ gmPage, state }) => {
    await gotoRetry(gmPage, `/c/${C(state)}/biblioteca`, {})
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('heading', { name: 'Catálogo' })).toBeVisible({ timeout: 20_000 })

    await buscar(gmPage, 'fireball')
    const linha = gmPage.locator('a.ms-lista__linha', { hasText: 'Fireball' }).first()
    await expect(linha).toBeVisible({ timeout: 20_000 })
    const titulo = linha.locator('.ms-lista__titulo')
    await expect(titulo).toHaveText('Fireball')
    await expect(titulo.locator('.cat-nome-pt')).toHaveCount(0)
    await expect(titulo.locator('mark.cat-realce')).toHaveText('Fireball')

    await linha.click()
    await expect(gmPage.getByRole('heading', { level: 1, name: 'Fireball' })).toBeVisible({ timeout: 20_000 })
    await expect(gmPage.getByRole('heading', { name: 'Texto do SRD (inglês)' })).toBeVisible()
    await expect(gmPage.locator('section.cat-pt')).toHaveCount(0)
    await expect(gmPage.locator('.cat-nome-pt-linha')).toHaveCount(0)
    await expect(gmPage.getByText('Ver original em inglês')).toHaveCount(0)
    await expectNoHorizontalOverflow(gmPage)
  })

  test('busca por outro termo em PT («cego») acha Blinded (Cego)', async ({ gmPage, state }) => {
    await gotoRetry(gmPage, `/c/${C(state)}/biblioteca`, {})
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('heading', { name: 'Catálogo' })).toBeVisible({ timeout: 20_000 })
    await buscar(gmPage, 'cego')
    const linha = gmPage.locator('a.ms-lista__linha', { hasText: 'Blinded' }).first()
    await expect(linha).toBeVisible({ timeout: 20_000 })
    await expect(linha.locator('.ms-lista__titulo')).toHaveText('Blinded (Cego)')
    await expect(linha.locator('mark.cat-realce')).toHaveText('Cego')
    await expect(linha).toHaveAttribute('href', `/c/${C(state)}/biblioteca/catalogo/conditions/blinded`)
  })

  test('Licença: mantém o crédito, indica a alteração (tradução/adaptação PT-BR) e traz links reais da CC BY 4.0, sem logos', async ({ gmPage }) => {
    await gotoRetry(gmPage, '/licenca', {})
    await expect(gmPage.getByRole('heading', { level: 1, name: 'Licença e créditos' })).toBeVisible({ timeout: 20_000 })
    const corpo = gmPage.locator('main')
    await expect(corpo).toContainText('System Reference Document 5.2.1')
    await expect(corpo).toContainText('This work includes material from the System Reference Document 5.2.1')
    await expect(corpo).toContainText('Wizards of the Coast LLC')
    // nota de alteração exigida pela CC BY 4.0
    await expect(gmPage.getByRole('heading', { level: 2, name: 'Alterações ao SRD (CC BY 4.0)' })).toBeVisible()
    await expect(corpo).toContainText('traduzidos e adaptados para português do Brasil (PT-BR) como apoio de leitura')
    await expect(corpo).toContainText('permanecem em inglês')
    await expect(corpo).toContainText('Onde ainda não há tradução, o texto aparece só em inglês')
    // links reais da licença
    const link = gmPage.locator('a[href="https://creativecommons.org/licenses/by/4.0/"]').first()
    await expect(link).toBeVisible()
    await expect(gmPage.locator('a[href="https://creativecommons.org/licenses/by/4.0/legalcode"]').first()).toBeVisible()
    // sem logos/marcas em imagem na página
    await expect(gmPage.locator('main img')).toHaveCount(0)
    await expectNoHorizontalOverflow(gmPage)

    // Termos §4 menciona a tradução parcial como apoio
    await gotoRetry(gmPage, '/termos', {})
    await expect(gmPage.getByRole('heading', { level: 1, name: 'Termos de Serviço' })).toBeVisible({ timeout: 20_000 })
    await expect(gmPage.locator('main')).toContainText('traduzida para PT-BR como apoio de leitura')
    await expect(gmPage.locator('main a[href="/licenca"]').first()).toBeVisible()
  })
})
