// Exclusão da própria conta (E1/E2): /conta → /conta/excluir (blocos, confirmação
// forte com senha + EXCLUIR, Cancelar antes do destrutivo) → /conta/excluida;
// login depois falha (conta realmente apagada) e sessões invalidadas.
import { test, expect, dismissSplash, gotoRetry, criarContaVerificada, esperarMail } from '../helpers/fixtures.mjs'
import { initVisualViewportFalso, alturaComTeclado } from '../helpers/oclusao.mjs'

/* AJ-2 · cenário do print do dono: conta com «Campanha Teste» em que ela é a
   única mestre e há outra pessoa (a linha «Falta: …» ganha 3 pendências). */
async function contaComCampanhaTeste(request, state) {
  const tag = Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
  const conta = await criarContaVerificada(request, state, { email: `oclusao-${tag}@e2e.local`, name: 'Dono Oclusão' })
  const h = { cookie: conta.cookie, 'content-type': 'application/json', origin: state.baseURL }
  const r = await request.post(`${state.baseURL}/api/campaigns`, { headers: h, data: { name: 'Campanha Teste', requestId: `aj2-${tag}` } })
  expect(r.status(), await r.text()).toBe(201)
  const cid = (await r.json()).campaign.id
  const emailJog = `jogador-aj2-${tag}@e2e.local`
  const inv = await request.post(`${state.baseURL}/api/campaigns/${cid}/invites`, { headers: h, data: { email: emailJog, expiresInDays: 7, requestId: `aj2-inv-${tag}` } })
  expect([200, 201], await inv.text()).toContain(inv.status())
  const mail = await esperarMail(request, state, { to: emailJog, template: 'invite' })
  const acc = await request.post(`${state.baseURL}/api/invites/${mail.token}/accept`, {
    headers: { 'content-type': 'application/json', origin: state.baseURL },
    data: { email: emailJog, name: 'Jogador Teste', password: 'senha-jog-aj2-123' },
  })
  expect(acc.status(), await acc.text()).toBe(201)
  return { ...conta, cid }
}

test.describe('excluir minha conta', () => {
  test('conta por senha: zona de perigo → confirmação forte → conta excluída → login falha', async ({ browser, request, state }, testInfo) => {
    const email = `excluir-${Date.now()}@e2e.local`
    const conta = await criarContaVerificada(request, state, { email, name: 'Vai Sair E2E' })
    const ctx = await browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block', viewport: testInfo.project.use.viewport })
    await ctx.addCookies([{ name: 'mestral_sid', value: conta.cookie.split('=')[1], url: state.baseURL }])
    const page = await ctx.newPage()
    await gotoRetry(page, '/conta', {})
    await dismissSplash(page)
    await expect(page.getByRole('heading', { name: 'Sua conta', level: 1 })).toBeVisible({ timeout: 15_000 })
    await page.getByRole('link', { name: 'Excluir minha conta' }).click()
    await expect(page.getByRole('heading', { name: 'Excluir minha conta', level: 1 })).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText('O que é apagado')).toBeVisible()
    await expect(page.getByText('Você não está em nenhuma mesa. Só a sua conta e seus personagens serão apagados.')).toBeVisible()
    await expect(page.getByText('O que não é apagado')).toBeVisible()

    const submit = page.getByRole('button', { name: 'Excluir minha conta' })
    await expect(submit).toBeDisabled()
    await expect(page.locator('.ms-falta')).toContainText('Falta:')
    await expect(page.locator('.ms-falta')).toContainText('digitar a senha atual')
    await page.getByLabel('Senha atual').fill(conta.password)
    await page.getByLabel('Digite EXCLUIR').fill('EXCLUIR')
    await expect(page.locator('.ms-falta')).toHaveText('')
    await expect(submit).toBeEnabled()
    // Cancelar (link) vem antes do botão destrutivo no DOM
    const ordem = await page.evaluate(() => {
      const a = [...document.querySelectorAll('a,button')].find((el) => el.textContent.trim() === 'Cancelar')
      const b = [...document.querySelectorAll('button')].filter((el) => el.textContent.trim() === 'Excluir minha conta').slice(-1)[0]
      return a && b ? (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0 : false
    })
    expect(ordem).toBe(true)
    await submit.click()
    await expect(page).toHaveURL(/\/conta\/excluida/, { timeout: 20_000 })
    await expect(page.getByRole('heading', { name: 'Sua conta foi excluída' })).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText('Apagamos sua conta e o que era seu.')).toBeVisible()
    await ctx.close()

    // a conta não existe mais: login falha com a credencial genérica
    const ctx2 = await browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block', viewport: testInfo.project.use.viewport })
    const p2 = await ctx2.newPage()
    await gotoRetry(p2, '/entrar', {})
    await dismissSplash(p2)
    await p2.getByLabel('E-mail').fill(email)
    await p2.getByLabel('Senha', { exact: true }).fill(conta.password)
    await p2.getByRole('button', { name: /^Entrar$/ }).click()
    await expect(p2.getByText('E-mail ou senha não conferem. Confira e tente de novo.')).toBeVisible({ timeout: 15_000 })
    await expect(p2).toHaveURL(/\/entrar/)
    await ctx2.close()
  })

  test('senha errada na confirmação mostra erro inline e não apaga nada', async ({ browser, request, state }, testInfo) => {
    const email = `excluir-erro-${Date.now()}@e2e.local`
    const conta = await criarContaVerificada(request, state, { email, name: 'Erro Senha E2E' })
    const ctx = await browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block', viewport: testInfo.project.use.viewport })
    await ctx.addCookies([{ name: 'mestral_sid', value: conta.cookie.split('=')[1], url: state.baseURL }])
    const page = await ctx.newPage()
    await gotoRetry(page, '/conta/excluir', {})
    await dismissSplash(page)
    await page.getByLabel('Senha atual').fill('senha-errada-999')
    await page.getByLabel('Digite EXCLUIR').fill('EXCLUIR')
    await page.getByRole('button', { name: 'Excluir minha conta' }).click()
    await expect(page.getByText('Senha atual incorreta.')).toBeVisible({ timeout: 15_000 })
    await expect(page).toHaveURL(/\/conta\/excluir/)
    // a conta continua existindo
    const me = await request.get(`${state.baseURL}/api/auth/me`, { headers: { cookie: conta.cookie } })
    expect(me.status()).toBe(200)
    await ctx.close()
  })

  /* AJ-2 · oclusão no fim de `/conta/excluir`: depois de rolar até o fim, os
     dois botões precisam ser o elemento no seu centro (`elementFromPoint`) e
     ficar ACIMA da área visível de verdade — inclusive com o teclado virtual
     aberto (`visualViewport` emulada, AC-010/TO-30), caso em que somente o
     `100dvh` não encolhe e o fim do scroller fica atrás do teclado. */
  test('AJ-2: /conta/excluir — botões do fim clicáveis (hit-test) e acima do teclado virtual', async ({ browser, request, state }, testInfo) => {
    test.setTimeout(180_000)
    const vp = testInfo.project.use.viewport
    const mobile = testInfo.project.name.startsWith('mobile')
    const conta = await contaComCampanhaTeste(request, state)
    const limiteTeclado = alturaComTeclado(vp.height)
    const medirFim = (limite) => {
      const main = document.querySelector('main#conteudo')
      const falta = document.querySelector('.ms-falta')
      if (!main) return { erro: 'sem main' }
      main.scrollTop = main.scrollHeight
      const acoes = [...main.querySelectorAll('.ms-confirmar__acoes .ms-btn')]
      const fs = falta ? getComputedStyle(falta) : null
      const fr = falta ? falta.getBoundingClientRect() : null
      const itens = acoes.map((el) => {
        const r = el.getBoundingClientRect()
        const cx = Math.round(r.left + r.width / 2)
        const cy = Math.round(r.top + r.height / 2)
        const hit = cy >= 0 && cy < innerHeight && cx >= 0 && cx < innerWidth ? document.elementFromPoint(cx, cy) : null
        return {
          txt: el.textContent.trim(), cx, cy,
          top: Math.round(r.top), bottom: Math.round(r.bottom),
          visivel: r.top >= 0 && r.bottom <= Math.min(innerHeight, limite),
          hit: hit ? hit.tagName.toLowerCase() + '.' + String(hit.className || '').split(' ')[0] : null,
          hitOk: !!(hit && (hit === el || el.contains(hit) || hit.contains(el))),
          cobertoPelaFalta: !!(fr && r.top < fr.bottom && r.bottom > fr.top),
        }
      })
      return {
        vvh: document.documentElement.style.getPropertyValue('--vvh').trim(),
        bodyH: Math.round(document.body.getBoundingClientRect().height),
        ch: main.clientHeight, sh: main.scrollHeight, top: main.scrollTop,
        falta: { pos: fs ? fs.position : null, top: fr ? Math.round(fr.top) : null, bottom: fr ? Math.round(fr.bottom) : null, h: fr ? Math.round(fr.height) : null, txt: falta ? falta.textContent : '' },
        itens,
      }
    }

    for (const tema of ['escuro', 'claro']) {
      const ctx = await browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block', viewport: vp, isMobile: mobile, hasTouch: mobile })
      await ctx.addCookies([{ name: 'mestral_sid', value: conta.cookie.split('=')[1], url: state.baseURL }])
      await ctx.addInitScript((t) => { try { localStorage.setItem('mestral.tema', t) } catch { /* ignora */ } }, tema)
      await ctx.addInitScript(initVisualViewportFalso)
      const page = await ctx.newPage()
      await gotoRetry(page, '/conta/excluir', {})
      await dismissSplash(page)
      await expect(page.locator('.ms-falta')).toContainText('Campanha Teste', { timeout: 20_000 })
      const temaLido = await page.evaluate(() => document.documentElement.getAttribute('data-tema') || 'escuro')

      // 1) sem teclado: o app acompanha a viewport (--vvh) e o fim do scroller está visível e clicável
      const a = await page.evaluate(medirFim, vp.height)
      expect(a.vvh, `${tema}: --vvh deve ser a altura visível`).toBe(vp.height + 'px')
      expect(a.falta.pos, 'a linha «Falta: …» está no fluxo (não é barra fixa)').toBe('static')
      expect(a.falta.txt).toContain('digitar EXCLUIR')
      expect(a.falta.txt).toContain('Campanha Teste')
      expect(a.itens.length).toBe(2)
      for (const it of a.itens) {
        expect(it.visivel, `${tema} sem teclado: ${it.txt} fora da área visível ${JSON.stringify(it)}`).toBe(true)
        expect(it.hitOk, `${tema}: ${it.txt} coberto por ${it.hit} no seu centro`).toBe(true)
        expect(it.cobertoPelaFalta, `${tema}: ${it.txt} intersecta a linha «Falta: …»`).toBe(false)
      }

      // 1b) a linha «Falta: …» em 1, 2 e 3 linhas (o texto quebra conforme o
      //     número de pendências): o que quebra é o texto, nunca a reserva de
      //     espaço — os botões continuam inteiros e clicáveis no fim do scroll.
      const variantes = [
        'Falta: digitar EXCLUIR.',
        'Falta: digitar a senha atual · digitar EXCLUIR · escolher quem passa a ser mestre em «Campanha Teste».',
        'Falta: confirmar com o Google · digitar EXCLUIR · escolher quem passa a ser mestre em «Campanha Teste» · escolher quem passa a ser mestre em «Campanha Teste dos Mestres Antigos e Lendários».',
      ]
      const linhasVistas = []
      const textoOriginal = a.falta.txt
      for (const texto of variantes) {
        const m = await page.evaluate((t) => {
          const f = document.querySelector('.ms-falta')
          f.textContent = t
          const main = document.querySelector('main#conteudo')
          main.scrollTop = main.scrollHeight
          const fr = f.getBoundingClientRect()
          const linhas = Math.round(fr.height / parseFloat(getComputedStyle(f).lineHeight || '20'))
          const itens = [...main.querySelectorAll('.ms-confirmar__acoes .ms-btn')].map((el) => {
            const r = el.getBoundingClientRect()
            const cx = Math.round(r.left + r.width / 2), cy = Math.round(r.top + r.height / 2)
            const hit = document.elementFromPoint(cx, cy)
            return { txt: el.textContent.trim(), visivel: r.top >= 0 && r.bottom <= innerHeight, hitOk: !!(hit && (hit === el || el.contains(hit) || hit.contains(el))), cobertoPelaFalta: r.top < fr.bottom && r.bottom > fr.top }
          })
          return { linhas, itens }
        }, texto)
        linhasVistas.push(m.linhas)
        for (const it of m.itens) {
          expect(it.visivel, `${tema}: ${it.txt} fora da área visível com a linha «Falta: …» em ${m.linhas} linha(s)`).toBe(true)
          expect(it.hitOk, `${tema}: ${it.txt} coberto com a linha «Falta: …» em ${m.linhas} linha(s)`).toBe(true)
          expect(it.cobertoPelaFalta).toBe(false)
        }
      }
      expect(Math.max(...linhasVistas), `${tema}: a variante longa precisa quebrar em ${mobile ? 3 : 2}+ linhas (${linhasVistas})`).toBeGreaterThanOrEqual(mobile ? 3 : 2)
      expect(Math.min(...linhasVistas), `${tema}: a variante curta precisa caber em 1 linha (${linhasVistas})`).toBeLessThanOrEqual(1)
      await page.evaluate((t) => { document.querySelector('.ms-falta').textContent = t }, textoOriginal)

      // 2) teclado virtual aberto: layout continua 800/720, a área visível cai → o app encolhe junto
      await page.evaluate((h) => window.__vvFake.definir(h), limiteTeclado)
      await page.waitForTimeout(120)
      const b = await page.evaluate(medirFim, limiteTeclado)
      expect(b.vvh, `${tema}: --vvh deve seguir a visualViewport com o teclado aberto`).toBe(limiteTeclado + 'px')
      expect(b.bodyH, `${tema}: body deve encolher para a área visível`).toBe(limiteTeclado)
      for (const it of b.itens) {
        expect(it.visivel, `${tema} com teclado: ${it.txt} atrás do teclado ${JSON.stringify(it)}`).toBe(true)
        expect(it.hitOk, `${tema} com teclado: ${it.txt} coberto por ${it.hit}`).toBe(true)
      }

      // 3) teclado: preenche a confirmação (o destrutivo só é focável quando habilitado)
      //    e Tab até ele mantém o foco visível acima do teclado
      await page.getByLabel('Senha atual').fill(conta.password)
      await page.getByLabel('Digite EXCLUIR').fill('EXCLUIR')
      await page.locator('select.ms-selecao').first().selectOption({ index: 1 }) // «escolher quem passa a ser mestre em «Campanha Teste»»
      await expect(page.getByRole('button', { name: 'Excluir minha conta' })).toBeEnabled()
      await page.evaluate(() => { const h = document.querySelector('.ms-auth__titulo'); if (h) h.focus() })
      let alcancou = false
      let foco = null
      const vistosTab = []
      for (let i = 0; i < 40; i++) {
        await page.keyboard.press('Tab')
        foco = await page.evaluate(() => {
          const el = document.activeElement
          if (!el || el === document.body) return null
          const r = el.getBoundingClientRect()
          const s = getComputedStyle(el)
          return {
            txt: (el.getAttribute('aria-label') || el.textContent || el.name || el.tagName).trim().slice(0, 40),
            top: Math.round(r.top), bottom: Math.round(r.bottom),
            outline: s.outlineStyle + ' ' + s.outlineWidth,
            focoVisivel: el.matches(':focus-visible'),
          }
        })
        if (!foco) continue
        vistosTab.push(foco.txt)
        if (foco.txt === 'Excluir minha conta' && foco.focoVisivel) { alcancou = true; break }
      }
      expect(alcancou, `${tema}: Tab não alcançou [Excluir minha conta] com foco visível: ${JSON.stringify(vistosTab)}`).toBe(true)
      expect(foco.top >= 0 && foco.bottom <= limiteTeclado, `${tema}: foco abaixo do teclado: ${JSON.stringify(foco)}`).toBe(true)
      expect(foco.outline.startsWith('none'), `${tema}: foco sem outline visível: ${foco.outline}`).toBe(false)

      // 4) teclado fecha: volta à altura da viewport
      await page.evaluate(() => window.__vvFake.fechar())
      await page.waitForTimeout(120)
      const c = await page.evaluate(medirFim, vp.height)
      expect(c.vvh).toBe(vp.height + 'px')
      expect(c.bodyH).toBe(vp.height)

      // 5) clique real no centro de [Cancelar] → /conta (o alvo recebe o toque/clique)
      const cancelar = c.itens.find((x) => x.txt === 'Cancelar')
      expect(cancelar, 'botão [Cancelar] presente').toBeTruthy()
      if (mobile) await page.touchscreen.tap(cancelar.cx, cancelar.cy)
      else await page.mouse.click(cancelar.cx, cancelar.cy)
      await expect(page).toHaveURL(/\/conta$/, { timeout: 15_000 })

      console.log('AJ2EXCLUIR ' + JSON.stringify({ p: testInfo.project.name, tema: temaLido, semTeclado: a, teclado: b, foco, fechou: c }))
      await ctx.close()
    }
  })
})
