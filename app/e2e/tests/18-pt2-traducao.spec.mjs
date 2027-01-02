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

  // FIX-PT-C · REV21-01: o «item sem tradução» passou a ser uma magia FORA da
  // fase 2 (Wish, nv 9 — `spells/wish` não tem `i18n` no catalog.pt-BR.json);
  // Fireball (nv 3) ganhou tradução na fase 2 e tem bloco próprio abaixo.
  // FIX-R3(F): a fase 6 (d4ce920) traduziu TODAS as magias nv 4–9 — Wish agora
  // tem `nomePt: "Desejo"` + `descricaoPt` (e o título vira «Wish (Desejo)»).
  // O item sem nenhuma entrada no overlay pt-BR (929 entradas, HEAD) passa a ser
  // um item mágico: `magic-items/defender` (os 277 itens mágicos não têm
  // `nomePt`/`descricaoPt`/`i18n` — conferido no overlay do HEAD).
  // FIX-E2E18: o PT-17 (`2c8a70d`, fase 7 — magic-items A–L) deu
  // `nomePt: "Defensora"` + `descricaoPt` a `magic-items/defender` (a lista
  // passou a mostrar «Defender (Defensora)» e a ficha ganhou `section.cat-pt`).
  // O exemplo passou a ser um item mágico FORA do recorte A–L, de M–Z:
  // `magic-items/vorpal-sword` — conferido no overlay do HEAD (1.052 entradas;
  // 154 de 277 itens mágicos ainda sem `nomePt`/`descricaoPt`/`i18n`, e
  // `vorpal-sword` não tem chave no overlay). O contrato do servidor fixa o
  // mesmo id como «só EN»: `app/server/test/catalog-i18n.test.js`
  // (`getCatalogEntry('magic-items', 'vorpal-sword')` sem `i18n`).
  // FIX-E2E18b: o PT-19 (`2821d4d`, fase 7 — magic-items M–Z) fechou os 277
  // itens mágicos: `magic-items/vorpal-sword` agora tem `nomePt: "Espada
  // vorpal"` + `descricaoPt` (a lista mostra «Vorpal Sword (Espada vorpal)» e a
  // ficha ganhou `section.cat-pt`) → o exemplo «sem tradução» passa a ser uma
  // CLASSE, fora de qualquer fase do overlay: `classes/fighter`.
  // `app/server/catalog/pt-BR/catalog.pt-BR.json` (HEAD, 1.206 entradas) não tem
  // NENHUMA entrada de `classes` (só conditions 15, spells 339, skills 18,
  // weapon-masteries 8, feats 17, species 9, equipment 182, monsters 341 e
  // magic-items 277) e `getCatalogEntry('classes','fighter')` devolve o registro
  // do snapshot sem `i18n` (sem `nomePt`/`descricaoPt`). `searchCatalog({q:
  // 'fighter'})` → 2 resultados: `classes/fighter` (nome exato, 1º, resumo
  // «Dado de vida d10», rótulo «Classes») e `subclasses/champion` — a busca em
  // PT «guerreiro» acha `classes/fighter` por alias pt→EN (14 resultados; Fighter
  // é o 7º, entre warriors de monstros) e a linha mostra só «Fighter», sem
  // `.cat-nome-pt` — não há nome PT no overlay para a classe.
  test('item sem tradução (Fighter, classe sem entrada no overlay) mostra só o EN na lista e na ficha, sem bloco PT', async ({ gmPage, state }) => {
    await gotoRetry(gmPage, `/c/${C(state)}/biblioteca`, {})
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('heading', { name: 'Catálogo' })).toBeVisible({ timeout: 20_000 })

    await buscar(gmPage, 'fighter')
    // busca «fighter» → 2 resultados; o 1º é o nome exato da classe
    const linha = gmPage.locator('a.ms-lista__linha').filter({ has: gmPage.locator('.ms-lista__titulo', { hasText: /^Fighter$/ }) }).first()
    await expect(linha).toBeVisible({ timeout: 20_000 })
    const titulo = linha.locator('.ms-lista__titulo')
    await expect(titulo).toHaveText('Fighter')
    await expect(titulo.locator('[lang="en"]')).toHaveText('Fighter')
    await expect(titulo.locator('.cat-nome-pt')).toHaveCount(0)
    await expect(titulo.locator('mark.cat-realce')).toHaveText('Fighter')
    // linha: categoria «Classes» + resumo do catálogo («Dado de vida d10»)
    await expect(linha.locator('.cat-tipo-rot')).toHaveText('Classes')
    await expect(linha.locator('.ms-lista__meta')).toHaveText('Dado de vida d10')
    await expect(linha).toHaveAttribute('href', `/c/${C(state)}/biblioteca/catalogo/classes/fighter`)

    // busca em PT («guerreiro») → alias pt→EN acha a classe (7º de 14), e a linha
    // continua só com o nome EN «Fighter» (sem parênteses PT)
    await buscar(gmPage, 'guerreiro')
    await expect(gmPage.getByRole('status')).toContainText('14 resultados')
    const linhaPt = gmPage.locator('a.ms-lista__linha').filter({ has: gmPage.locator('.ms-lista__titulo', { hasText: /^Fighter$/ }) }).first()
    await expect(linhaPt).toBeVisible({ timeout: 20_000 })
    await expect(linhaPt.locator('.ms-lista__titulo')).toHaveText('Fighter')
    await expect(linhaPt.locator('.cat-nome-pt')).toHaveCount(0)

    await linhaPt.click()
    await expect(gmPage.getByRole('heading', { level: 1, name: 'Fighter' })).toBeVisible({ timeout: 20_000 })
    await expect(gmPage.getByRole('heading', { level: 1 })).toHaveText('Fighter')
    await expect(gmPage.locator('p.ap-kicker')).toHaveText('Classes · SRD 5.2.1')
    await expect(gmPage.getByRole('heading', { name: 'Texto do SRD (inglês)' })).toBeVisible()
    await expect(gmPage.locator('section.cat-pt')).toHaveCount(0)
    await expect(gmPage.locator('.cat-nome-pt-linha')).toHaveCount(0)
    await expect(gmPage.getByText('Ver original em inglês')).toHaveCount(0)
    // cartão do registro: resumo do catálogo («Dado de vida d10»)
    await expect(gmPage.locator('main .ms-cartao p.ap-p').first()).toHaveText('Dado de vida d10')
    // o cartão EN traz o registro do snapshot (o `record` da classe, com `name:
    // Fighter`). FIX-E2E18b: o `textoSrd` (app/web/src/screens/Biblioteca.jsx:76-130)
    // não tem ramo para `classes` — o registro de classe sai como o JSON do
    // snapshot (10.382 chars no fighter) em «Texto do SRD (inglês)». É anterior e
    // independe da tradução (103 registros: classes 12, backgrounds 4, equipment
    // 87); registrado como observação na evidência — o teste aqui não afirma
    // «não JSON cru» (essa asserção fica com o caso de item mágico/magia).
    const textoEn = gmPage.locator('main section.ms-cartao p.sr-text[lang="en"]').first()
    await expect(textoEn).toBeVisible()
    await expect(textoEn).toContainText('Fighter')
    expect((await textoEn.textContent()).trim().length).toBeGreaterThan(0)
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
