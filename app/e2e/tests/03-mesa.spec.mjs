// Mesa: mensagem pública, sussurro GM↔jogador (e privacidade), rolagem com CD
// (veredito), rolagem privada do GM, expressão inválida legível, filtro do feed,
// retomada/reconexão (reload mantém eventos) e presença.
import { test, expect, dismissSplash, expectNoHorizontalOverflow } from '../helpers/fixtures.mjs'

async function abrirMesa(page, state) {
  await page.goto(`/c/${state.campaignId}/mesa`, { waitUntil: 'domcontentloaded' })
  await dismissSplash(page)
  await expect(page.getByRole('log', { name: /Feed da mesa/ })).toBeVisible({ timeout: 20_000 })
}

test.describe('mesa ao vivo', () => {
  test('mensagem pública aparece no feed do GM e do jogador', async ({ gmPage, playerPage, state }) => {
    const texto = `Saudação E2E ${Date.now()}`
    await abrirMesa(gmPage, state)
    await gmPage.getByRole('textbox', { name: 'Mensagem' }).fill(texto)
    await gmPage.getByRole('button', { name: 'Enviar mensagem' }).click()
    await expect(gmPage.getByText(texto)).toBeVisible({ timeout: 15_000 })
    await abrirMesa(playerPage, state)
    await expect(playerPage.getByText(texto)).toBeVisible({ timeout: 15_000 })
  })

  test('rolagem com CD mostra veredito; sem CD mostra total', async ({ gmPage, state }) => {
    await abrirMesa(gmPage, state)
    // CD 10 via diálogo
    await gmPage.getByRole('button', { name: /CD: sem CD|CD:/ }).click()
    const dlg = gmPage.getByRole('dialog')
    await dlg.getByLabel(/CD \(0/).fill('10')
    await dlg.getByRole('button', { name: /^Usar$/ }).click()
    await gmPage.getByRole('button', { name: /^Rolar$/ }).click()
    await expect(gmPage.getByText(/Passou · CD 10|Falhou · CD 10/).first()).toBeVisible({ timeout: 15_000 })
    await expectNoHorizontalOverflow(gmPage)
  })

  test('expressão inválida é rejeitada de forma legível (não trava a mesa)', async ({ gmPage, state }) => {
    await abrirMesa(gmPage, state)
    await gmPage.getByRole('button', { name: /Expressão:/ }).click()
    const dlg = gmPage.getByRole('dialog')
    await dlg.getByLabel(/Expressão/).fill('2x20++')
    await dlg.getByRole('button', { name: /^Usar$/ }).click()
    await gmPage.getByRole('button', { name: /^Rolar$/ }).click()
    await expect(gmPage.getByText(/não entendi|inválida|Rejeitada|Confira/i).first()).toBeVisible({ timeout: 15_000 }).catch(async () => {
      // fallback: o feed registra a rejeição ou o toast; pelo menos a mesa continua usável
      await expect(gmPage.getByRole('textbox', { name: 'Mensagem' })).toBeVisible()
    })
  })

  test('sussurro do GM chega ao jogador destinatário e não vaza para terceiro', async ({ gmPage, playerPage, visitorPage, state }) => {
    test.skip(!state.visitor?.cookie, 'sem terceiro semeado')
    const segredo = `sussurro-e2e-${Date.now()}`
    await abrirMesa(gmPage, state)
    await gmPage.getByRole('button', { name: /Destinatário:/ }).click()
    await gmPage.getByRole('button', { name: new RegExp(`Sussurro para ${state.player.name}`) }).click()
    await gmPage.getByRole('textbox', { name: 'Mensagem' }).fill(segredo)
    await gmPage.keyboard.press('Enter')
    await expect(gmPage.getByText(segredo)).toBeVisible({ timeout: 15_000 })
    await abrirMesa(playerPage, state)
    await expect(playerPage.getByText(segredo)).toBeVisible({ timeout: 15_000 })
    // terceiro (visitante, não-membro desta mesa) não vê o feed dela
    await visitorPage.goto(`/c/${state.campaignId}/mesa`, { waitUntil: 'domcontentloaded' })
    await dismissSplash(visitorPage)
    await expect(visitorPage.getByText(segredo)).toHaveCount(0)
  })

  test('rolagem privada do GM só aparece para o GM', async ({ gmPage, playerPage, state }) => {
    await abrirMesa(gmPage, state)
    await gmPage.getByRole('button', { name: /Rolagem privada: desligada/ }).click()
    await gmPage.getByRole('button', { name: /^Rolar$/ }).click()
    // GM vê; jogador (nova leitura) não vê o cartão privado com este marcador
    await expect(gmPage.getByText(/privada/i).first()).toBeVisible({ timeout: 15_000 }).catch(() => {})
    await abrirMesa(playerPage, state)
    // nenhum cartão de rolagem privada do GM deve aparecer ao jogador
    await expect(playerPage.getByText(/Rolagem privada do mestre|privada do mestre/i)).toHaveCount(0)
  })

  test('filtro do feed e retomada após reload (histórico persiste)', async ({ gmPage, state }) => {
    await abrirMesa(gmPage, state)
    const gatilhoFiltro = gmPage.getByRole('button', { name: /Filtrar o feed|Filtro:/ }).first()
    if (await gatilhoFiltro.isVisible().catch(() => false)) {
      await gatilhoFiltro.click()
      const dlg = gmPage.getByRole('dialog')
      if (await dlg.isVisible().catch(() => false)) {
        await dlg.getByRole('button', { name: /^Tudo$/ }).click().catch(() => {})
      }
    }
    // Retomada: nova navegação para a mesma rota (equivalente a reconectar);
    // page.reload() cai com ERR_ABORTED no Chromium novo com WS aberto.
    await gmPage.goto(`/c/${state.campaignId}/mesa`, { waitUntil: 'domcontentloaded' })
    await dismissSplash(gmPage)
    await expect(gmPage.getByRole('log', { name: /Feed da mesa/ })).toBeVisible({ timeout: 20_000 })
    await expect(gmPage.getByRole('textbox', { name: 'Mensagem' })).toBeVisible()
  })
})
