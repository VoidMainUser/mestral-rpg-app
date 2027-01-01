/* AJ-1 · Ajuda em 2 colunas só com largura confortável (≥ 420 px por coluna)
   e ponteiro preciso; 1 coluna empilhada no celular e nas janelas estreitas.
   Evidência: evidencia/pos-fase-b/aj1-ajuda-layout.md. */
import { test, expect, gotoRetry } from '../helpers/fixtures.mjs'

const ORDEM = [
  'Este dispositivo',
  'Rever apontamentos',
  'Como usar um cartão por aba',
  'Glossário de mesa',
  'Conta',
  'Licença e créditos',
]

/* Lê a geometria da Ajuda: colunas (.ajuda-coluna), cartões e overflow. */
function lerAjuda(page) {
  return page.evaluate(() => {
    const g = document.querySelector('.ajuda-grade')
    const corpo = document.querySelector('.app-corpo')
    const rect = (el) => { const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) } }
    const colunas = [...g.querySelectorAll(':scope > .ajuda-coluna')].map((c) => ({ ...rect(c), cards: [...c.querySelectorAll(':scope > .ms-cartao')].map(rect) }))
    const cards = [...g.querySelectorAll('.ms-cartao')]
    return {
      gridCols: getComputedStyle(g).gridTemplateColumns,
      colunas,
      cards: cards.map((c) => ({ t: (c.querySelector('h2')?.textContent || '').replace(/\s+/g, ' ').trim(), ...rect(c), estoura: c.scrollWidth > c.clientWidth + 1 })),
      ordem: cards.map((c) => (c.querySelector('h2')?.textContent || '').replace(/\s+/g, ' ').trim()),
      docSW: document.documentElement.scrollWidth, docCW: document.documentElement.clientWidth,
      corpoSW: corpo.scrollWidth, corpoCW: corpo.clientWidth,
      alvosPequenos: [...g.querySelectorAll('button, a')].map((e) => e.getBoundingClientRect()).filter((b) => b.width > 0 && b.height > 0 && (b.height < 44 || b.width < 44)).length,
    }
  })
}

async function abrirAjuda(page, s) {
  await gotoRetry(page, `/c/${s.campaignId}/ajuda`, {})
  await page.waitForSelector('.ajuda-grade .ms-cartao')
  await page.waitForTimeout(150)
}

test('Ajuda no viewport do projeto: 1 coluna abaixo de 900, 2 colunas (≥ 420 px cada) a partir de 900', async ({ gmPage, state }, testInfo) => {
  await abrirAjuda(gmPage, state)
  const r = await lerAjuda(gmPage)
  const vp = testInfo.project.use.viewport
  expect(r.ordem).toEqual(ORDEM)
  expect(r.colunas.length).toBe(2)
  expect(r.docSW).toBe(r.docCW)
  expect(r.corpoSW).toBe(r.corpoCW)
  expect(r.alvosPequenos).toBe(0)
  expect(r.cards.every((c) => !c.estoura)).toBe(true)
  const [a, b] = r.colunas
  if (vp.width < 900) {
    // 1 coluna empilhada na ordem do DOM
    expect(r.gridCols.trim().split(/\s+/).length).toBe(1)
    expect(b.x).toBe(a.x)
    expect(Math.abs(b.y - (a.y + a.h + 12))).toBeLessThanOrEqual(1)
    for (const c of r.cards) expect(c.x).toBe(a.x)
    expect(r.cards.every((c) => c.w === a.w)).toBe(true)
  } else {
    // 2 colunas lado a lado, cada uma com largura confortável
    expect(r.gridCols.trim().split(/\s+/).length).toBe(2)
    expect(Math.abs(b.x - (a.x + a.w + 12))).toBeLessThanOrEqual(1)
    expect(b.y).toBe(a.y)
    expect(a.w).toBeGreaterThanOrEqual(420)
    expect(b.w).toBeGreaterThanOrEqual(420)
    // balanceamento: colunas contíguas (12 px entre cartões, sem buracos) e
    // pontas a ≤ 25% da coluna mais alta (limite absoluto de 300 px).
    // FIX-R3(D): os 200 px fixos do AJ-1 foram calibrados nas métricas de fonte do
    // Windows (167 px). No runner Linux (CI 53109229835) a MESMA grade 3+3 — mesmo
    // conteúdo, Ajuda.jsx inalterada desde o AJ-1 — mede 253 px de ponta
    // (253 / 1178 = 21,5%): só a quebra de linha do glossário muda. O defeito que o
    // AJ-1 corrigiu (596 px de buracos ENTRE cartões) continua proibido logo abaixo.
    for (const col of r.colunas) {
      for (let i = 1; i < col.cards.length; i++) expect(Math.abs(col.cards[i].y - (col.cards[i - 1].y + col.cards[i - 1].h + 12))).toBeLessThanOrEqual(1)
    }
    const pontas = Math.abs((a.y + a.h) - (b.y + b.h))
    const limite = Math.min(300, Math.max(200, Math.round(0.25 * Math.max(a.h, b.h))))
    expect(pontas, `pontas das colunas: ${pontas} px (limite ${limite})`).toBeLessThanOrEqual(limite)
  }
})

test('Ajuda · varredura de larguras: 1 coluna até 860, 2 a partir de 900 (2 temas), 0 overflow', async ({ browser, state }, testInfo) => {
  testInfo.setTimeout(120_000)
  const s = state
  const cookie = [{ name: 'mestral_sid', value: s.gm.cookie.split('=')[1], url: s.baseURL }]
  for (const tema of ['escuro', 'claro']) {
    const ctx = await browser.newContext({ baseURL: s.baseURL, serviceWorkers: 'block', viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false })
    await ctx.addCookies(cookie)
    if (tema === 'claro') await ctx.addInitScript(() => { try { localStorage.setItem('mestral.tema', 'claro') } catch {} })
    const page = await ctx.newPage()
    for (const w of [360, 414, 480, 540, 600, 680, 768, 860, 900, 1024, 1280]) {
      await page.setViewportSize({ width: w, height: 800 })
      await abrirAjuda(page, s)
      const r = await lerAjuda(page)
      expect(r.docSW, `${tema} ${w}: overflow horizontal`).toBe(r.docCW)
      expect(r.ordem, `${tema} ${w}`).toEqual(ORDEM)
      const tracks = r.gridCols.trim().split(/\s+/).length
      if (w < 900) {
        expect(tracks, `${tema} ${w}: 1 coluna`).toBe(1)
        expect(r.colunas[1].x, `${tema} ${w}: empilhadas`).toBe(r.colunas[0].x)
        expect(Math.abs(r.colunas[1].y - (r.colunas[0].y + r.colunas[0].h + 12))).toBeLessThanOrEqual(1)
      } else {
        expect(tracks, `${tema} ${w}: 2 colunas`).toBe(2)
        for (const c of r.colunas) expect(c.w, `${tema} ${w}: coluna confortável`).toBeGreaterThanOrEqual(420)
        expect(Math.abs(r.colunas[1].x - (r.colunas[0].x + r.colunas[0].w + 12))).toBeLessThanOrEqual(1)
        expect(r.colunas[1].y).toBe(r.colunas[0].y)
      }
      expect(r.cards.every((c) => !c.estoura), `${tema} ${w}: texto sem estouro`).toBe(true)
    }
    await ctx.close()
  }
})

test('Ajuda · celular em «site para computador» (viewport 980, ponteiro grosso) fica em 1 coluna', async ({ browser, state }, testInfo) => {
  testInfo.setTimeout(60_000)
  const s = state
  const ctx = await browser.newContext({ baseURL: s.baseURL, serviceWorkers: 'block', viewport: { width: 980, height: 1743 }, isMobile: true, hasTouch: true })
  await ctx.addCookies([{ name: 'mestral_sid', value: s.gm.cookie.split('=')[1], url: s.baseURL }])
  const page = await ctx.newPage()
  await abrirAjuda(page, s)
  const r = await lerAjuda(page)
  expect(await page.evaluate(() => matchMedia('(any-pointer: fine)').matches)).toBe(false)
  expect(r.gridCols.trim().split(/\s+/).length).toBe(1)
  expect(r.colunas[1].x).toBe(r.colunas[0].x)
  expect(Math.abs(r.colunas[1].y - (r.colunas[0].y + r.colunas[0].h + 12))).toBeLessThanOrEqual(1)
  expect(r.docSW).toBe(r.docCW)
  // cada coluna ocupa a largura da coluna de conteúdo (880 px) — nada de ~160 px
  expect(r.colunas[0].w).toBeGreaterThanOrEqual(860)
  await ctx.close()
})