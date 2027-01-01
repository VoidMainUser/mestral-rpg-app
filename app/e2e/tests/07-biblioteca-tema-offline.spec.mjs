// Catálogo/NPC compartilhado, sessões, export/import (round-trip real pela UI),
// tema claro (Ajuda → Aparência, persiste no reload), offline fila→reconexão.
import { test, expect, dismissSplash, expectNoHorizontalOverflow, gotoRetry } from '../helpers/fixtures.mjs'

test.describe('biblioteca, caderno, transferência', () => {
  test('catálogo busca Goblin, abre registro com crédito e guarda na biblioteca do GM', async ({ gmPage, state }) => {
    await gotoRetry(gmPage, `/c/${state.campaignId}/biblioteca`, {})
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('heading', { name: 'Catálogo' })).toBeVisible({ timeout: 15_000 })
    await gmPage.getByPlaceholder(/Nome em inglês/).fill('goblin')
    await gmPage.getByRole('button', { name: /^Buscar$/ }).click()
    await expect(gmPage.getByText(/Goblin/).first()).toBeVisible({ timeout: 15_000 })
    await gmPage.getByText(/Goblin Boss/).first().click()
    await expect(gmPage.getByRole('heading', { name: /Goblin Boss/ })).toBeVisible({ timeout: 15_000 })
    await expect(gmPage.getByText(/CC BY/).first()).toBeVisible()
    // “Guardar” pode já estar guardado por teste anterior na mesma corrida
    // compartilhada (ex.: 06-privacidade grava goblin-boss): aceita os dois
    // estados terminais do fluxo catálogo→biblioteca.
    const btnGuardar = gmPage.getByRole('button', { name: /Guardar na minha biblioteca/ })
    if (await btnGuardar.isVisible().catch(() => false)) {
      await btnGuardar.click()
    }
    await expect(gmPage.getByText(/Já está na sua biblioteca|Abrir na Minha biblioteca/).first()).toBeVisible({ timeout: 15_000 })
    await expectNoHorizontalOverflow(gmPage)
  })

  test('sessão registrada pelo GM aparece na crônica (jogador lê)', async ({ gmPage, playerPage, state }) => {
    const titulo = `Sessão E2E ${Date.now()}`
    await gotoRetry(gmPage, `/c/${state.campaignId}/caderno/sessoes/nova`, {})
    await dismissSplash(gmPage)
    await gmPage.getByLabel(/Título/).fill(titulo)
    await gmPage.getByLabel(/Resumo/).fill('resumo da noite e2e')
    await gmPage.getByRole('button', { name: /Salvar sessão/ }).click()
    await expect(gmPage.getByRole('heading', { name: titulo })).toBeVisible({ timeout: 15_000 })
    await gotoRetry(playerPage, `/c/${state.campaignId}/caderno/sessoes`, {})
    await dismissSplash(playerPage)
    await expect(playerPage.getByText(titulo).first()).toBeVisible({ timeout: 15_000 })
  })

  test('export baixa JSON v2 sem sussurros e import recria a campanha (round-trip UI)', async ({ gmPage, state }) => {
    await gotoRetry(gmPage, `/c/${state.campaignId}/campanha/ajustes`, {})
    await dismissSplash(gmPage)
    const [download] = await Promise.all([
      gmPage.waitForEvent('download'),
      gmPage.getByRole('button', { name: /Exportar dados \(JSON\)/ }).click(),
    ])
    const path = await download.path()
    expect(path).toBeTruthy()
    const { readFileSync } = await import('node:fs')
    const raw = readFileSync(path, 'utf8')
    const json = JSON.parse(raw)
    expect(json.schemaVersion).toBe(2)
    expect(raw).not.toContain('sussurro-e2e') // sussurros nunca vão ao export

    const impPath = path + '.import.json'
    const { writeFileSync } = await import('node:fs')
    writeFileSync(impPath, raw)
    await gotoRetry(gmPage, '/campanhas/importar', {})
    await dismissSplash(gmPage)
    await gmPage.locator('input[type="file"][name="arquivo"]').setInputFiles(impPath)
    await gmPage.getByRole('button', { name: /^Importar campanha$/ }).click()
    await expect(gmPage.getByRole('heading', { name: /Campanha importada|Você já é membro|abindo a campanha/i }).first()).toBeVisible({ timeout: 30_000 }).catch(async () => {
      // dedupe: mesmo arquivo abre a existente na Mesa
      await expect(gmPage.getByRole('log', { name: /Feed da mesa/ })).toBeVisible({ timeout: 30_000 })
    })
  })
})

test.describe('tema, offline e teclado', () => {
  test('tema claro em Ajuda → Aparência persiste no reload', async ({ gmPage, state }) => {
    await gotoRetry(gmPage, `/c/${state.campaignId}/ajuda`, {})
    await dismissSplash(gmPage)
    await gmPage.getByRole('button', { name: /^Claro$/ }).click()
    await expect(gmPage.locator('html')).toHaveAttribute('data-tema', 'claro')
    const salvo = await gmPage.evaluate(() => localStorage.getItem('mestral.tema'))
    expect(salvo).toBe('claro')
    await gmPage.reload({})
    await expect(gmPage.locator('html')).toHaveAttribute('data-tema', 'claro')
    // volta ao escuro para não vazar entre testes do mesmo contexto
    await gmPage.getByRole('button', { name: /^Escuro$/ }).click().catch(() => {})
  })

  test('Esc fecha diálogo e devolve o foco ao gatilho', async ({ gmPage, state }) => {
    await gotoRetry(gmPage, `/c/${state.campaignId}/mesa`, {})
    await dismissSplash(gmPage)
    const gatilho = gmPage.getByRole('button', { name: /^Para: a mesa/ })
    await gatilho.click()
    await expect(gmPage.getByRole('dialog')).toBeVisible({ timeout: 15_000 })
    await gmPage.keyboard.press('Escape')
    await expect(gmPage.getByRole('dialog')).toBeHidden({ timeout: 15_000 })
    // foco volta ao gatilho (R2-09 pós-FF)
    const focado = await gmPage.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.tagName)
    expect(focado).toMatch(/^Para: a mesa/)
    void state
  })

  test('offline enfileira mensagem e reconexão entrega 1× (sem duplicar)', async ({ gmPage, state }) => {
    await gotoRetry(gmPage, `/c/${state.campaignId}/mesa`, {})
    await dismissSplash(gmPage)
    const texto = `offline-e2e-${Date.now()}`
    const cdp = await gmPage.context().newCDPSession(gmPage)
    await cdp.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 })
    await gmPage.getByRole('textbox', { name: 'Mensagem' }).fill(texto)
    await gmPage.getByRole('button', { name: 'Enviar mensagem' }).click()
    await expect(gmPage.getByText(/guardada|na fila|Sem conexão/i).first()).toBeVisible({ timeout: 15_000 })
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 })
    // a fila drena ao voltar o WS online + evento 'online': espera o toast
    await expect(gmPage.getByText(/Conexão restabelecida|item da fila subiu/i).first()).toBeVisible({ timeout: 30_000 }).catch(() => {})
    await gmPage.waitForTimeout(1500)
    // prova a entrega relendo o feed numa página nova do mesmo contexto
    // (reload/goto na página com WS aberto cai com ERR_ABORTED no Chromium novo)
    const check = await gmPage.context().newPage()
    await gotoRetry(check, `/c/${state.campaignId}/mesa`, {})
    await dismissSplash(check)
    await expect(check.getByRole('log', { name: /Feed da mesa/ })).toBeVisible({ timeout: 20_000 })
    const ocorrencias = await check.getByText(texto).count()
    expect(ocorrencias).toBe(1)
  })
})
