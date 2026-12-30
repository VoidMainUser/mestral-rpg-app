const path = require('path');
const pw = require('C:/Users/jonna/Documents/mestral-rpg-ui-driven/app/e2e/node_modules/playwright');

const BASE = 'https://voidmainuser.github.io/mestral-rpg-app/';
const OUT = process.argv[2];

(async () => {
  const browser = await pw.chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  const failedReq = [];
  page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('pageerror', e => pageErrors.push(String(e)));
  page.on('requestfailed', r => failedReq.push(r.url() + ' :: ' + (r.failure() && r.failure().errorText)));

  const result = { base: BASE, index: {}, links: [], prototipo: {} };

  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForTimeout(500);
  result.index.url = page.url();
  result.index.title = await page.title();
  result.index.h1 = await page.locator('h1').innerText();
  result.index.linkCount = await page.locator('ul.cartoes a.cartao').count();
  result.index.links = await page.$$eval('ul.cartoes a.cartao', as => as.map(a => ({ texto: a.querySelector('.nome').textContent.trim(), href: a.getAttribute('href') })));
  await page.screenshot({ path: path.join(OUT, 'index-1280x800.png'), fullPage: true });

  for (let i = 0; i < result.index.links.length; i++) {
    await page.goto(BASE, { waitUntil: 'load' });
    const before = { ce: consoleErrors.length, pe: pageErrors.length, fr: failedReq.length };
    await page.locator('ul.cartoes a.cartao').nth(i).click();
    await page.waitForLoadState('load');
    await page.waitForTimeout(400);
    result.links.push({
      texto: result.index.links[i].texto,
      href: result.index.links[i].href,
      urlFinal: page.url(),
      title: await page.title(),
      bytes: (await page.content()).length,
      consoleErrors: consoleErrors.length - before.ce,
      pageErrors: pageErrors.length - before.pe,
      requestFailed: failedReq.slice(before.fr),
    });
  }

  await page.goto(BASE + 'ux/07-prototipo/', { waitUntil: 'load' });
  await page.waitForTimeout(800);
  result.prototipo.url = page.url();
  result.prototipo.title = await page.title();
  result.prototipo.bodyTextLen = (await page.locator('body').innerText()).length;
  result.prototipo.buttons = await page.locator('button, [role="button"], a').count();
  // localStorage disponível e persistente em https?
  result.prototipo.localStorage = await page.evaluate(() => {
    try {
      const k = '__gp_probe__';
      localStorage.setItem(k, 'ok');
      const v = localStorage.getItem(k);
      localStorage.removeItem(k);
      return { ok: v === 'ok', origin: location.origin, secure: window.isSecureContext, protocol: location.protocol };
    } catch (e) { return { ok: false, erro: String(e) }; }
  });
  const cpBefore = consoleErrors.length, ppBefore = pageErrors.length;
  // primeiro clique disponível, se houver
  try {
    const btn = page.locator('button:visible').first();
    if (await btn.count()) { await btn.click({ timeout: 3000 }); await page.waitForTimeout(400); result.prototipo.firstClick = await btn.innerText(); }
  } catch (e) { result.prototipo.firstClickErro = String(e).slice(0, 200); }
  result.prototipo.consoleErrors = consoleErrors.slice(cpBefore);
  result.prototipo.pageErrors = pageErrors.slice(ppBefore);
  await page.screenshot({ path: path.join(OUT, 'prototipo-1280x800.png'), fullPage: false });

  result.totais = { consoleErrors: consoleErrors.slice(), pageErrors: pageErrors.slice(), requestFailed: failedReq.slice() };
  await browser.close();
  require('fs').writeFileSync(path.join(OUT, 'resultado-navegador.json'), JSON.stringify(result, null, 2), 'utf8');
  console.log(JSON.stringify(result, null, 2));
})().catch(e => { console.error('FALHA', e); process.exit(1); });
