// PT-2 · overlay pt-BR: nome canônico EN sempre visível + PT-BR de apoio,
// busca em PT/EN com destaque, ficha com «Ver original em inglês» e página
// Licença com a nota de alteração (CC BY 4.0). Rodada real (servidor + web).
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test, expect, dismissSplash, expectNoHorizontalOverflow, gotoRetry } from '../helpers/fixtures.mjs'

const C = (state) => state.campaignId
// catálogo real do app (somente leitura): snapshot SRD + overlay pt-BR
const CATALOG_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'server', 'catalog')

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
    // FIX-PT-B · REV15-05: o marcador nativo do <details> volta (display:list-item) → o texto começa à direita do triângulo
    const marcador = await orig.locator('summary').evaluate((el) => {
      const r = el.getBoundingClientRect()
      const range = document.createRange()
      range.selectNodeContents(el)
      const tr = range.getBoundingClientRect()
      return { delta: Math.round((tr.left - r.left) * 10) / 10, h: Math.round(r.height), display: getComputedStyle(el).display }
    })
    expect(marcador.display).toBe('list-item')
    expect(marcador.h).toBeGreaterThanOrEqual(44)
    expect(marcador.delta).toBeGreaterThanOrEqual(8)
    const medida = await gmPage.evaluate(() => {
      const r = (sel) => { const el = document.querySelector(sel); if (!el) return null; const b = el.getBoundingClientRect(); return { x: Math.round(b.x), w: Math.round(b.width), h: Math.round(b.height) } }
      return { overflow: document.documentElement.scrollWidth - window.innerWidth, h1: r('h1.ap-h1'), pt: r('.cat-nome-pt-linha'), summary: r('.cat-origem > summary'), tema: document.documentElement.getAttribute('data-tema') }
    })
    console.log('PT2 ' + JSON.stringify({ p: testInfo.project.name, alturaSummary: altura, marcador, ...medida }))
    await expectNoHorizontalOverflow(gmPage)
  })

  // FIX-E2E18c · REV42-01 (PT-22): o overlay pt-BR fechou 1.326/1.326 — TODOS
  // os registros do snapshot (1.326, 14 categorias) têm bloco `i18n`; a fase 8
  // (PT-21, `8c2bded`) traduziu os últimos 120 (classes 12, subclasses 12,
  // subspecies 24, backgrounds 4, traits 68) e `classes/fighter` ganhou
  // `nomePt: "Guerreiro"`. O cenário «item sem tradução (Fighter, classe sem
  // entrada no overlay)» ficou sem objeto (4.º ciclo do formato: FIX-PT-C
  // `magic-items/defender` → FIX-R3(F) `spells/wish` → FIX-E2E18 `magic-items/
  // vorpal-sword` → FIX-E2E18b `classes/fighter`) — não há mais NENHUM registro
  // só-EN no catálogo real. Em vez de caçar um exemplo que já não existe:
  //   (1) o teste de cobertura assere os 1.326/1.326: overlay × snapshot (mesmos
  //       ids, 0 faltando/sobrando, toda entrada com texto de apoio) e
  //       `entry.i18n` não nulo (locale pt-BR) em cada um dos 1.326 GETs
  //       `/api/catalog/entries/:type/:index` do servidor real da suíte;
  //   (2) o teste de UI usa a última categoria traduzida (`classes/fighter`):
  //       «Fighter (Guerreiro)» na lista (EN + PT, realce no termo digitado) e
  //       o nome PT-BR de apoio (`.cat-nome-pt-linha`) na ficha.
  // O fallback «sem entrada no overlay → só EN» NÃO ficou descoberto: é
  // contrato unitário do servidor (`app/server/test/catalog-i18n.test.js` —
  // `makeCatalogFixture`/`writeOverlay` com 1 item sem entrada → `i18n` null;
  // «GET entries de item sem tradução: i18n null e record EN intacto») e da web
  // (`app/web/test/pt2-catalogo.test.jsx` — «item sem tradução na busca fica só
  // com o nome EN (sem parênteses nem bloco PT)»).
  test('cobertura do overlay pt-BR (1.326/1.326): todo registro do snapshot tem bloco i18n no arquivo e na API do servidor', async ({ state, request }, testInfo) => {
    // a) arquivo: overlay e snapshot têm exatamente os mesmos ids
    const snapshot = JSON.parse(readFileSync(join(CATALOG_DIR, 'srd-5.2.1.json'), 'utf8'))
    const overlay = JSON.parse(readFileSync(join(CATALOG_DIR, 'pt-BR', 'catalog.pt-BR.json'), 'utf8'))
    const idsSnapshot = Object.entries(snapshot.categories).flatMap(([tipo, registros]) => registros.map((r) => tipo + '/' + r.index))
    const idsOverlay = Object.keys(overlay.entries)
    const noSnapshot = new Set(idsSnapshot)
    const noOverlay = new Set(idsOverlay)
    expect(idsSnapshot).toHaveLength(1326)
    expect(idsOverlay).toHaveLength(1326)
    expect(idsOverlay.filter((id) => !noSnapshot.has(id))).toEqual([])
    expect(idsSnapshot.filter((id) => !noOverlay.has(id))).toEqual([])
    // cada entrada do overlay traz texto de apoio (nomePt, descricaoPt ou campos)
    const vazias = idsOverlay.filter((id) => {
      const e = overlay.entries[id]
      return !e.nomePt && !e.descricaoPt && !Object.keys(e.campos || {}).length
    })
    expect(vazias).toEqual([])

    // b) API: o servidor real da suíte devolve `entry.i18n` (locale pt-BR, com
    //    texto) para os 1.326 registros — nenhum fica só-EN
    const h = { headers: { cookie: state.gm.cookie } }
    const faltando = []
    const porTipo = {}
    let proximo = 0
    const operarias = Array.from({ length: 12 }, async () => {
      while (proximo < idsOverlay.length) {
        const id = idsOverlay[proximo]
        proximo += 1
        const corte = id.indexOf('/')
        const tipo = id.slice(0, corte)
        const indice = id.slice(corte + 1)
        const r = await request.get(`${state.baseURL}/api/catalog/entries/${tipo}/${encodeURIComponent(indice)}`, h)
        if (r.status() !== 200) { faltando.push(id + ' HTTP ' + r.status()); continue }
        const i18n = (await r.json())?.entry?.i18n
        const temTexto = !!i18n && i18n.locale === 'pt-BR' && !!(i18n.nomePt || i18n.descricaoPt || Object.keys(i18n.campos || {}).length)
        if (!temTexto) faltando.push(id + ' i18n=' + JSON.stringify(i18n))
        porTipo[tipo] = (porTipo[tipo] || 0) + 1
      }
    })
    await Promise.all(operarias)
    console.log('PT2 cobertura ' + JSON.stringify({ p: testInfo.project.name, total: idsOverlay.length, categorias: Object.keys(porTipo).length, faltando: faltando.length, porTipo }))
    expect(faltando).toEqual([])
    expect(porTipo).toEqual({
      spells: 339, 'magic-items': 277, equipment: 182, monsters: 341, classes: 12, subclasses: 12,
      species: 9, subspecies: 24, backgrounds: 4, feats: 17, conditions: 15, 'weapon-masteries': 8, skills: 18, traits: 68,
    })
  })

  test('classe traduzida na fase 8 (Fighter → «Fighter (Guerreiro)»): busca em EN/PT com realce no nome PT e ficha com o nome PT-BR de apoio', async ({ gmPage, state }) => {
    await gotoRetry(gmPage, `/c/${C(state)}/biblioteca`, {})
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('heading', { name: 'Catálogo' })).toBeVisible({ timeout: 20_000 })

    await buscar(gmPage, 'fighter')
    const linha = gmPage.locator('a.ms-lista__linha').filter({ has: gmPage.locator('.ms-lista__titulo', { hasText: /^Fighter/ }) }).first()
    await expect(linha).toBeVisible({ timeout: 20_000 })
    const titulo = linha.locator('.ms-lista__titulo')
    // nome canônico EN sempre visível; PT-BR de apoio entre parênteses
    await expect(titulo).toHaveText('Fighter (Guerreiro)')
    await expect(titulo.locator('[lang="en"]')).toHaveText('Fighter')
    await expect(titulo.locator('.cat-nome-pt')).toHaveText(' (Guerreiro)')
    await expect(titulo.locator('[lang="en"] mark.cat-realce')).toHaveText('Fighter')
    // linha: categoria «Classes» + resumo do catálogo («Dado de vida d10»)
    await expect(linha.locator('.cat-tipo-rot')).toHaveText('Classes')
    await expect(linha.locator('.ms-lista__meta')).toHaveText('Dado de vida d10')
    await expect(linha).toHaveAttribute('href', `/c/${C(state)}/biblioteca/catalogo/classes/fighter`)

    // busca em PT («guerreiro»): o 1º resultado é a classe (nome PT exato) e o
    // realce cai no nome PT entre parênteses
    await buscar(gmPage, 'guerreiro')
    const linhaPt = gmPage.locator('a.ms-lista__linha').filter({ has: gmPage.locator('.ms-lista__titulo', { hasText: /^Fighter/ }) }).first()
    await expect(linhaPt).toBeVisible({ timeout: 20_000 })
    await expect(gmPage.locator('a.ms-lista__linha').first().locator('.ms-lista__titulo')).toHaveText('Fighter (Guerreiro)')
    await expect(linhaPt.locator('.ms-lista__titulo .cat-nome-pt mark.cat-realce')).toHaveText('Guerreiro')

    await linhaPt.click()
    await expect(gmPage.getByRole('heading', { level: 1, name: 'Fighter' })).toBeVisible({ timeout: 20_000 })
    await expect(gmPage.getByRole('heading', { level: 1 })).toHaveText('Fighter')
    await expect(gmPage.locator('p.ap-kicker')).toHaveText('Classes · SRD 5.2.1')
    // ficha: subtítulo «PT-BR · Nome em português: Guerreiro» (o `i18n` da
    // classe hoje só tem `nomePt` — `classes` não tem prosa traduzível, REV42-02;
    // por isso o teste não fixa qual bloco de corpo aparece abaixo)
    const subtitulo = gmPage.locator('.cat-nome-pt-linha')
    await expect(subtitulo).toBeVisible()
    await expect(subtitulo).toContainText('PT-BR')
    await expect(subtitulo).toContainText('Guerreiro')
    await expectNoHorizontalOverflow(gmPage)
  })

  test('magia da fase 2 (Fireball, nv 3) mostra o cartão PT-BR com «Nível superior (higher_level)» e mantém o EN disponível', async ({ gmPage, state }) => {
    await gotoRetry(gmPage, `/c/${C(state)}/biblioteca`, {})
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('heading', { name: 'Catálogo' })).toBeVisible({ timeout: 20_000 })

    await buscar(gmPage, 'fireball')
    const linha = gmPage.locator('a.ms-lista__linha', { hasText: 'Fireball' }).first()
    await expect(linha).toBeVisible({ timeout: 20_000 })
    // o nome canônico EN continua na lista (sem `nomePt` para fireball — 7 canônicas)
    await expect(linha.locator('.ms-lista__titulo [lang="en"]')).toHaveText('Fireball')
    await expect(linha.locator('mark.cat-realce')).toHaveText('Fireball')

    await linha.click()
    await expect(gmPage.getByRole('heading', { level: 1, name: 'Fireball' })).toBeVisible({ timeout: 20_000 })
    await expect(gmPage.getByRole('heading', { level: 1 })).toHaveText('Fireball')
    // cartão «PT-BR · Tradução de apoio» + o campo mecânico `higher_level` virou bloco próprio
    const cartaoPt = gmPage.locator('section.cat-pt')
    await expect(cartaoPt).toBeVisible()
    await expect(cartaoPt.getByRole('heading', { name: /Tradução de apoio/ })).toBeVisible()
    await expect(cartaoPt.locator('.cat-selo-pt').first()).toHaveText('PT-BR')
    await expect(cartaoPt.getByRole('heading', { name: 'Descrição (PT-BR)' })).toBeVisible()
    await expect(cartaoPt).toContainText('Um feixe brilhante relampeja de você')
    await expect(cartaoPt.getByRole('heading', { name: 'Nível superior (higher_level)' })).toBeVisible()
    await expect(cartaoPt).toContainText('O dano aumenta em 1d6 para cada nível de espaço de magia acima de 3.')
    // o original EN acompanha o bloco PT (sempre no DOM; abre no «Ver original em inglês»)
    const orig = cartaoPt.locator('details.cat-origem')
    await expect(orig.locator('summary')).toHaveText('Ver original em inglês')
    await expect(orig.locator('[lang="en"]')).toContainText('A bright streak flashes')
    await orig.locator('summary').click()
    await expect(orig.locator('[lang="en"]')).toBeVisible()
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

  // FIX-MON-UI · REV34-01/07: monstro com `special_abilities` (aboleth: 5 no
  // overlay PT). O cartão PT abre por «Habilidades especiais · Amphibious»
  // (nome canônico EN sempre visível) e o «Ver original em inglês» imprime o
  // bloco EN «Special Abilities» — antes só o PT aparecia (monstro 5.2.1 não
  // tem `traits`) e o rótulo dizia «Ações especiais».
  test('monstro com special_abilities (aboleth): bloco PT «Habilidades especiais · Amphibious» + original EN com «Special Abilities»', async ({ gmPage, state }) => {
    await gotoRetry(gmPage, `/c/${C(state)}/biblioteca/catalogo/monsters/aboleth`, {})
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('heading', { level: 1, name: 'Aboleth' })).toBeVisible({ timeout: 20_000 })
    const cartaoPt = gmPage.locator('section.cat-pt')
    await expect(cartaoPt).toBeVisible()
    // REV34-07: rótulo aprovado + nome EN do item no próprio título do bloco
    await expect(cartaoPt.locator('.cat-pt__rotulo').first()).toHaveText('Habilidades especiais · Amphibious')
    await expect(cartaoPt.getByRole('heading', { level: 3, name: 'Habilidades especiais · Amphibious' })).toBeVisible()
    await expect(cartaoPt.getByRole('heading', { level: 3, name: 'Habilidades especiais · Legendary Resistance' })).toBeVisible()
    await expect(cartaoPt).toContainText('O aboleth pode respirar ar e água.')
    await expect(gmPage.locator('main')).not.toContainText('Ações especiais')
    // REV34-01: o original EN (sempre no DOM) traz o bloco EN das habilidades
    const orig = cartaoPt.locator('details.cat-origem')
    await expect(orig.locator('summary')).toHaveText('Ver original em inglês')
    const en = orig.locator('[lang="en"]')
    await expect(en).toContainText('Special Abilities')
    await expect(en).toContainText('- Amphibious. The aboleth can breathe air and water.')
    await expect(en).toContainText('- Legendary Resistance. If the aboleth fails a saving throw, it can choose to succeed instead.')
    await expect(en).toContainText('STR 21 DEX 9 CON 15 INT 18 WIS 15 CHA 18')
    await expect(en).toContainText('Senses: darkvision 120 ft., passive Perception 20')
    // a ordem do statblock: Special Abilities antes de Actions
    const textoEn = await en.textContent()
    expect(textoEn.indexOf('Special Abilities')).toBeGreaterThan(textoEn.indexOf('CHA 18'))
    expect(textoEn.indexOf('Special Abilities')).toBeLessThan(textoEn.indexOf('\nActions'))
    await orig.locator('summary').click()
    await expect(en).toBeVisible()
    await expectNoHorizontalOverflow(gmPage)
  })

  test('Licença: mantém o crédito, indica a alteração (tradução/adaptação PT-BR) e traz links reais da CC BY 4.0, sem logos', async ({ gmPage }) => {
    await gotoRetry(gmPage, '/licenca', {})
    await expect(gmPage.getByRole('heading', { level: 1, name: 'Licença e créditos' })).toBeVisible({ timeout: 20_000 })
    const corpo = gmPage.locator('main')
    await expect(corpo).toContainText('System Reference Document 5.2.1')
    await expect(corpo).toContainText('This work includes material from the System Reference Document 5.2.1')
    await expect(corpo).toContainText('Wizards of the Coast LLC')
    // nota de alteração exigida pela CC BY 4.0 — FIX-PT-B · REV15-02: vem de dados.modifications da API
    await expect(gmPage.getByRole('heading', { level: 2, name: 'Alterações ao SRD (CC BY 4.0)' })).toBeVisible()
    const modificacoes = gmPage.locator('[data-modificacoes]')
    await expect(modificacoes).toBeVisible()
    await expect(modificacoes).toContainText('parcialmente traduzidas e adaptadas para português brasileiro (PT-BR)')
    await expect(modificacoes).toContainText('os nomes canônicos e os campos mecânicos permanecem em inglês')
    await expect(modificacoes).toContainText('o texto aparece somente em inglês')
    await expect(corpo).not.toContainText('nenhum texto do SRD foi traduzido ou alterado')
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

  test('«Exibir traduções» (REV15-04): switch com rótulo e alvo ≥ 44 px no Catálogo; desligado → só EN na busca/ficha; persiste no reload; religar volta ao «EN (PT)»', async ({ gmPage, state }, testInfo) => {
    await gotoRetry(gmPage, `/c/${C(state)}/biblioteca`, {})
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('heading', { name: 'Catálogo' })).toBeVisible({ timeout: 20_000 })
    const sw = gmPage.getByRole('switch', { name: /Exibir traduções/i })
    await expect(sw).toBeVisible()
    await expect(sw).toBeChecked()
    await expect(gmPage.locator('.cab-tela .cat-traducoes__rotulo')).toHaveText('Exibir traduções')
    const alvo = await gmPage.locator('.cat-traducoes__linha').evaluate((el) => { const b = el.getBoundingClientRect(); return { w: Math.round(b.width), h: Math.round(b.height), x: Math.round(b.x) } })
    console.log('PT2 toggle ' + JSON.stringify({ p: testInfo.project.name, alvo }))
    expect(alvo.h).toBeGreaterThanOrEqual(44)
    await expectNoHorizontalOverflow(gmPage)
    // 2 temas: no claro o controle continua visível e o alvo idêntico
    await gmPage.locator('header.app-cab button[data-btn-tema]').click()
    await expect(gmPage.locator('html')).toHaveAttribute('data-tema', 'claro')
    await expect(sw).toBeVisible()
    const alvoClaro = await gmPage.locator('.cat-traducoes__linha').evaluate((el) => Math.round(el.getBoundingClientRect().height))
    expect(alvoClaro).toBeGreaterThanOrEqual(44)
    await gotoRetry(gmPage, `/c/${C(state)}/biblioteca`, {})
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('heading', { name: 'Catálogo' })).toBeVisible({ timeout: 20_000 })

    // desligado: a lista mostra só «Prone» (sem o PT entre parênteses)
    await gmPage.getByRole('switch', { name: /Exibir traduções/i }).click()
    await expect(gmPage.getByRole('switch', { name: /Exibir traduções/i })).not.toBeChecked()
    expect(await gmPage.evaluate(() => localStorage.getItem('mestral.traducoes'))).toBe('off')
    await buscar(gmPage, 'caido')
    const linha = gmPage.locator('a.ms-lista__linha', { hasText: 'Prone' }).first()
    await expect(linha).toBeVisible({ timeout: 20_000 })
    const titulo = linha.locator('.ms-lista__titulo')
    await expect(titulo).toHaveText('Prone')
    await expect(titulo.locator('.cat-nome-pt')).toHaveCount(0)

    // ficha: cartão EN atual (sem bloco PT, sem subtítulo PT); switch segue alcançável
    await linha.click()
    await expect(gmPage.getByRole('heading', { level: 1, name: 'Prone' })).toBeVisible({ timeout: 20_000 })
    await expect(gmPage.locator('section.cat-pt')).toHaveCount(0)
    await expect(gmPage.locator('.cat-nome-pt-linha')).toHaveCount(0)
    await expect(gmPage.getByRole('heading', { name: 'Texto do SRD (inglês)' })).toBeVisible()
    await expect(gmPage.getByText('Ver original em inglês')).toHaveCount(0)
    await expectNoHorizontalOverflow(gmPage)

    // persiste no aparelho: recarregar a ficha mantém desligado
    await gotoRetry(gmPage, `/c/${C(state)}/biblioteca/catalogo/conditions/prone`, {})
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('heading', { level: 1, name: 'Prone' })).toBeVisible({ timeout: 20_000 })
    await expect(gmPage.locator('section.cat-pt')).toHaveCount(0)
    const swFicha = gmPage.getByRole('switch', { name: /Exibir traduções/i })
    await expect(swFicha).not.toBeChecked()
    // religar pela ficha → volta o subtítulo PT-BR e o cartão «Tradução de apoio»
    await swFicha.click()
    await expect(gmPage.locator('section.cat-pt')).toBeVisible()
    await expect(gmPage.locator('.cat-nome-pt-linha')).toContainText('Caído')
    expect(await gmPage.evaluate(() => localStorage.getItem('mestral.traducoes'))).toBe('on')
    await expectNoHorizontalOverflow(gmPage)
  })
})
