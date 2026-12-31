#!/usr/bin/env node
/* 20 · Landing `/` — medição (Chromium headless via Playwright)
 *
 *   node ux/20-landing-ui/03-dossiers/medir.mjs
 *
 * Mede:
 *   1 · pares de token nos 2 temas (texto ≥ 4,5 · UI ≥ 3)
 *   2 · os 24 quadros do catálogo nos 2 temas: contraste de cada nó de texto visível
 *       (cor computada × fundo efetivo), alvo de cada controle (a/button), CTA 48,
 *       overflow-x, dobra (topo do h1 / 1ª e 2ª ações), altura real
 *   3 · amostras standalone 360×800 e 1280×720: dobra do hero, prova na dobra,
 *       overflow, ordem de Tab (sem armadilha), activeElement inicial, tema,
 *       prefers-reduced-motion, altura da página (para os quadros «página inteira»)
 *   4 · prints 1:1 dos quadros-chave (360/1280 × escuro/claro + boot/offline/erro)
 * Saída: 03-dossiers/prints/medicoes.json + PNGs.
 */
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.dirname(__dirname);
const REPO = path.resolve(RAIZ, '..', '..');
const PRINTS = path.join(__dirname, 'prints');
fs.mkdirSync(PRINTS, { recursive: true });

const require = createRequire(path.join(REPO, 'app', 'e2e', 'package.json'));
const { chromium } = require('@playwright/test');

const n1 = (x) => Number(x.toFixed(2));
const fmt = (x) => String(n1(x)).replace('.', ',');

/* ---------------------------------------------------------------- helpers no browser */
const MEDIR_QUADRO = (fr) => {
  const tela = fr.querySelector('.fr__tela');
  if (!tela) return null;
  const parse = (c) => {
    const m = String(c).match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(',').map((s) => parseFloat(s));
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const lum = ({ r, g, b }) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const bgDe = (el) => {
    let e = el;
    while (e && e !== document.documentElement) {
      const c = parse(getComputedStyle(e).backgroundColor);
      if (c && c.a > 0.99) return c;
      e = e.parentElement;
    }
    return parse(getComputedStyle(document.body).backgroundColor);
  };
  const raiz = tela.querySelector('.ms-land, .ms-land-boot');
  const res = { textos: [], controles: [], overflow: tela.scrollWidth - tela.clientWidth,
                status: tela.querySelectorAll('[role="status"]').length,
                alert: tela.querySelectorAll('[role="alert"]').length,
                busy: tela.querySelectorAll('[aria-busy="true"]').length,
                /* altura do CONTEÚDO (não o scrollHeight da moldura): no quadro «página inteira» a
                   moldura carrega a altura embutida do JSON anterior e mascararia o valor real */
                h1: null, cta1: null, cta2: null,
                altura: raiz ? Math.round(raiz.getBoundingClientRect().height) : tela.scrollHeight };

  const topo = (el) => Math.round(el.getBoundingClientRect().top - tela.getBoundingClientRect().top + tela.scrollTop);
  const h1 = tela.querySelector('h1');
  if (h1) res.h1 = topo(h1);
  const cta = Array.from(tela.querySelectorAll('.ms-land-hero__acoes .ms-btn'));
  if (cta[0]) res.cta1 = topo(cta[0]);
  if (cta[1]) res.cta2 = topo(cta[1]);

  const w = document.createTreeWalker(tela, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = w.nextNode())) {
    const txt = (node.nodeValue || '').trim();
    if (!txt) continue;
    const el = node.parentElement;
    if (!el) continue;
    if (el.closest('script, style, svg, .ms-sr, [hidden]')) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none' || parseFloat(cs.opacity) === 0) continue;
    if (!el.getClientRects().length) continue;
    const fg = parse(cs.color); const bg = bgDe(el);
    if (!fg || !bg) continue;
    const r = ratio(fg, bg);
    res.textos.push({ txt: txt.slice(0, 44), ratio: r, cls: (el.className || el.tagName).toString().slice(0, 44),
                      fg: cs.color, bg: `rgb(${Math.round(bg.r)}, ${Math.round(bg.g)}, ${Math.round(bg.b)})` });
  }

  tela.querySelectorAll('a, button').forEach((el) => {
    if (el.closest('.ms-sr, [hidden], .ms-land-pular')) return;
    if (!el.getClientRects().length) return;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none') return;
    const r = el.getBoundingClientRect();
    res.controles.push({ tag: el.tagName.toLowerCase(), cls: (el.className || '').toString().slice(0, 44),
                         txt: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 32),
                         w: Math.round(r.width), h: Math.round(r.height),
                         acao48: el.classList.contains('ms-btn--48') });
  });
  return res;
};

const MEDIR_TOKENS = (pares) => {
  const out = [];
  const cs = getComputedStyle(document.documentElement);
  for (const p of pares) {
    const [a, b] = p.tokens.split('|').map((t) => cs.getPropertyValue(t).trim());
    out.push({ a, b });
  }
  return out;
};

const PARES = [
  ['Texto principal / fundo', '--cor-texto|--cor-fundo', 4.5],
  ['Texto 2 — frase, legenda, crédito / fundo', '--cor-texto-2|--cor-fundo', 4.5],
  ['Texto 2 — arte, legenda, rótulo / superfície 1', '--cor-texto-2|--cor-superficie-1', 4.5],
  ['Texto 2 — rótulo da ficha / superfície 2', '--cor-texto-2|--cor-superficie-2', 4.5],
  ['Texto / superfície 1 (arte, fecho)', '--cor-texto|--cor-superficie-1', 4.5],
  ['Texto / superfície 2 (valor da ficha)', '--cor-texto|--cor-superficie-2', 4.5],
  ['Primária — kicker, rodapé / fundo', '--cor-primaria|--cor-fundo', 4.5],
  ['Primária — perícia +5 / superfície 1', '--cor-primaria|--cor-superficie-1', 4.5],
  ['Primária hover — link do rodapé :hover / superfície 1', '--cor-primaria-hover|--cor-superficie-1', 4.5],
  ['Texto sobre primária / primária (CTA primário)', '--cor-texto-sobre-primaria|--cor-primaria', 4.5],
  ['Texto sobre primária / primária hover', '--cor-texto-sobre-primaria|--cor-primaria-hover', 4.5],
  ['Texto sobre primária / primária pressionada', '--cor-texto-sobre-primaria|--cor-primaria-pressionada', 4.5],
  ['Texto / info-fundo (faixa offline)', '--cor-texto|--cor-info-fundo', 4.5],
  ['Info / info-fundo (ícone da faixa)', '--cor-info|--cor-info-fundo', 3],
  ['Texto / erro-fundo (faixa de erro)', '--cor-texto|--cor-erro-fundo', 4.5],
  ['Erro / erro-fundo (ícone da faixa)', '--cor-erro|--cor-erro-fundo', 3],
  ['Borda do secundário / fundo', '--cor-borda-campo|--cor-fundo', 3],
  ['Borda do secundário / superfície 1 (fecho)', '--cor-borda-campo|--cor-superficie-1', 3],
  ['Borda do secundário / erro-fundo ([Tentar de novo])', '--cor-borda-campo|--cor-erro-fundo', 3],
  ['Anel de foco / fundo', '--cor-foco|--cor-fundo', 3],
  ['Anel de foco / superfície 1', '--cor-foco|--cor-superficie-1', 3],
];

const rgbDe = (hex) => {
  const h = hex.replace('#', '');
  const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return { r: parseInt(n.slice(0, 2), 16), g: parseInt(n.slice(2, 4), 16), b: parseInt(n.slice(4, 6), 16) };
};
const lumHex = (hex) => {
  const { r, g, b } = rgbDe(hex);
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratioHex = (a, b) => { const l1 = lumHex(a), l2 = lumHex(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };

/* ------------------------------------------------------------------- main */
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const url = pathToFileURL(path.join(RAIZ, 'index.html')).href;
await page.goto(url, { waitUntil: 'load' });
await page.addStyleTag({ content: '*{transition:none!important;animation:none!important;}' });
await page.waitForTimeout(250);

/* 1 · pares de token nos dois temas */
const pares = { linhas: [], min_ui_escuro: 99, min_ui_claro: 99, min_texto_escuro: 99, min_texto_claro: 99, onde: {} };
for (const tema of ['escuro', 'claro']) {
  await page.evaluate((t) => {
    if (t === 'claro') document.documentElement.setAttribute('data-tema', 'claro');
    else document.documentElement.removeAttribute('data-tema');
  }, tema);
  const vals = await page.evaluate(MEDIR_TOKENS, PARES.map(([nome, tokens]) => ({ tokens })));
  PARES.forEach(([nome, tokens, limite], i) => {
    const r = ratioHex(vals[i].a, vals[i].b);
    let row = pares.linhas[i];
    if (!row) row = pares.linhas[i] = { par: nome, tokens: tokens.replace('|', ' / '), tipo: limite >= 4.5 ? 'texto' : 'UI', limite, escuro: '', claro: '', ok: true };
    row[tema] = fmt(r);
    if (r < limite) row.ok = false;
    if (tema === 'escuro') {
      if (limite >= 4.5) { if (r < pares.min_texto_escuro) { pares.min_texto_escuro = r; pares.onde.texto_escuro = `${nome} — ${fmt(r)}:1`; } }
      else if (r < pares.min_ui_escuro) { pares.min_ui_escuro = r; pares.onde.ui_escuro = `${nome} — ${fmt(r)}:1`; }
    } else {
      if (limite >= 4.5) { if (r < pares.min_texto_claro) { pares.min_texto_claro = r; pares.onde.texto_claro = `${nome} — ${fmt(r)}:1`; } }
      else if (r < pares.min_ui_claro) { pares.min_ui_claro = r; pares.onde.ui_claro = `${nome} — ${fmt(r)}:1`; }
    }
  });
}
await page.evaluate(() => document.documentElement.removeAttribute('data-tema'));

/* 2 · varredura dos 24 quadros — cada quadro no PRÓPRIO tema (REV4-07):
   o id termina em -escuro/-claro e o `.fr` já nasce com data-tema; nada de
   sobrescrever o tema de todos (era isso que jogava `…-claro` dentro de
   `por_quadro.escuro`). Dedup por id+tema e conferência id×tema. */
const ids = await page.$$eval('.fr', (els) => els.map((e) => ({
  id: e.id, tela: e.dataset.tela, estado: e.dataset.estado, vp: e.dataset.vp, tema: e.dataset.tema,
})));
const porTema = { escuro: [], claro: [] };
const vistos = new Set();
for (const el of await page.$$('.fr')) {
  const id = await el.getAttribute('id');
  const tema = (await el.getAttribute('data-tema')) || 'escuro';
  if (!porTema[tema]) continue;
  const chave = `${id}|${tema}`;
  if (vistos.has(chave)) continue;
  vistos.add(chave);
  if (!id.endsWith(`-${tema}`)) console.log(`AVISO: quadro ${id} com data-tema=${tema} (sufixo diverge)`);
  const r = await el.evaluate(MEDIR_QUADRO);
  if (r) porTema[tema].push({ id, tema, ...r });
}

const resumo = (lista) => {
  const textos = lista.flatMap((f) => f.textos);
  const ctrls = lista.flatMap((f) => f.controles);
  const minT = textos.reduce((m, t) => (t.ratio < m.ratio ? t : m), textos[0]);
  const falhasT = textos.filter((t) => t.ratio < 4.5);
  const falhasA = ctrls.filter((c) => c.w < 44 || c.h < 44);
  const falhas48 = ctrls.filter((c) => c.acao48 && c.h < 48);
  const overflow = lista.filter((f) => f.overflow > 1);
  const cta48 = ctrls.filter((c) => c.acao48);
  return {
    quadros: lista.length,
    nos_texto: textos.length,
    min_texto: `${fmt(minT.ratio)}:1`,
    min_texto_onde: `${minT.cls} — «${minT.txt}»`,
    falhas_texto: falhasT.length,
    falhas_texto_det: falhasT.slice(0, 10).map((t) => `${t.cls} «${t.txt}» ${fmt(t.ratio)}:1 (${t.fg} / ${t.bg})`),
    controles: ctrls.length,
    min_alvo: Math.min(...ctrls.map((c) => Math.min(c.w, c.h))),
    min_alvo_onde: (() => { const c = ctrls.reduce((m, x) => (Math.min(x.w, x.h) < Math.min(m.w, m.h) ? x : m), ctrls[0]); return `${c.tag}.${c.cls} «${c.txt}» ${c.w}×${c.h}`; })(),
    falhas_alvo: falhasA.length,
    falhas_alvo_det: falhasA.slice(0, 10).map((c) => `${c.tag}.${c.cls} «${c.txt}» ${c.w}×${c.h}`),
    falhas_48: falhas48.length,
    falhas_48_det: falhas48.slice(0, 10).map((c) => `${c.tag}.${c.cls} «${c.txt}» h=${c.h}`),
    cta48_min: cta48.length ? Math.min(...cta48.map((c) => c.h)) : null,
    overflow: overflow.length,
    overflow_det: overflow.slice(0, 10).map((f) => `${f.id} (+${f.overflow}px)`),
    status: lista.reduce((s, f) => s + f.status, 0),
    alert: lista.reduce((s, f) => s + f.alert, 0),
    busy: lista.reduce((s, f) => s + f.busy, 0),
  };
};
const temaOut = { escuro: resumo(porTema.escuro), claro: resumo(porTema.claro) };

/* dobra: só os quadros de dobra (LN-01..05, 800/720), cada um no seu tema (20 linhas, 1 por id) */
const dobra = [];
const dobraVistas = new Set();
for (const tema of ['escuro', 'claro']) {
  for (const f of porTema[tema]) {
    const q = ids.find((x) => x.id === f.id);
    if (!q || q.estado === 'pagina') continue;
    if (dobraVistas.has(f.id)) continue;
    dobraVistas.add(f.id);
    dobra.push({ id: f.id, vp: q.vp, estado: q.estado, tema, h1: f.h1, cta1: f.cta1, cta2: f.cta2, altura: f.altura, overflow: f.overflow });
  }
}

/* 3 · amostras standalone (dobra, overflow, foco, reduced-motion, altura da página) */
const stand = {};
const alturasPagina = {};
for (const [vp, w, h] of [['360', 360, 800], ['1280', 1280, 720]]) {
  const p = await browser.newPage({ viewport: { width: w, height: h } });
  await p.goto(pathToFileURL(path.join(RAIZ, 'telas', 'landing.html')).href, { waitUntil: 'load' });
  await p.waitForTimeout(500);
  const m = await p.evaluate(() => {
    const q = (s) => document.querySelector(s);
    const topo = (el) => Math.round(el.getBoundingClientRect().top + window.scrollY);
    const h1 = q('.ms-land-hero__titulo');
    const cta = Array.from(document.querySelectorAll('.ms-land-hero__acoes .ms-btn'));
    const blocs = q('.ms-land-blocs');
    const blocsH2 = q('.ms-land-blocs .ms-land-secao__titulo');
    const fecho = q('.ms-land-fecho');
    const root = q('.ms-land');
    const sim = q('.ms-land-hero__simbolo');
    const simR = sim ? sim.getBoundingClientRect() : null;
    const prancha = q('.ms-land-hero__prancha');
    const prR = prancha ? prancha.getBoundingClientRect() : null;
    return {
      h1: topo(h1), cta1: topo(cta[0]), cta2: topo(cta[1]),
      hero_fim: Math.round(q('.ms-land-hero').getBoundingClientRect().bottom + window.scrollY),
      blocos_topo: blocs ? topo(blocs) : null,
      blocos_h2: blocsH2 ? topo(blocsH2) : null,
      fecho_topo: topo(fecho),
      altura: Math.round(root.getBoundingClientRect().height),
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      titulo: document.title,
      canonical: (q('link[rel="canonical"]') || {}).href || null,
      theme_color: (q('meta[name="theme-color"]') || {}).content || null,
      data_tema: document.documentElement.getAttribute('data-tema'),
      simbolo_hero: simR ? { w: Math.round(simR.width), h: Math.round(simR.height), visivel: simR.width > 0 && simR.height > 0 } : null,
      prancha: prR ? { w: Math.round(prR.width), h: Math.round(prR.height), visivel: prR.width > 0 } : null,
      figuras: document.querySelectorAll('.ms-land figure, .ms-land img').length,
    };
  });
  m.vp = vp;
  stand[vp] = m;
  alturasPagina[vp] = m.altura;
  await p.close();
}

/* foco / teclado / tema / reduced-motion (amostra 360) */
const fp = await browser.newPage({ viewport: { width: 360, height: 800 } });
await fp.goto(pathToFileURL(path.join(RAIZ, 'telas', 'landing.html')).href, { waitUntil: 'load' });
await fp.waitForTimeout(400);
const ativoInicial = await fp.evaluate(() => document.activeElement.tagName);
const rotulos = await fp.evaluate(() => {
  const els = Array.from(document.querySelectorAll('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'))
    .filter((e) => !e.hidden && e.getClientRects().length && !e.closest('[hidden]'));
  return els.map((e) => (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 34));
});
const seq = [];
const passos = [];
let pular = null;
for (let i = 0; i < rotulos.length + 2; i++) {
  await fp.keyboard.press('Tab');
  passos.push(await fp.evaluate(() => {
    const a = document.activeElement;
    return { tag: a ? a.tagName : '', txt: a ? (a.getAttribute('aria-label') || a.textContent || a.tagName).trim().replace(/\s+/g, ' ').slice(0, 34) : '' };
  }));
  seq.push(passos[passos.length - 1].txt);
  if (i === 0) {
    pular = await fp.evaluate(() => {
      const a = document.querySelector('.ms-land-pular');
      const r = a.getBoundingClientRect();
      return { focado: document.activeElement === a, left: Math.round(r.left), top: Math.round(r.top), h: Math.round(r.height) };
    });
  }
}
const armadilha = (passos[rotulos.length].tag === 'BODY' || passos[rotulos.length].txt === passos[0].txt) ? 0 : 1;
await fp.emulateMedia({ reducedMotion: 'reduce' });
await fp.waitForTimeout(80);
const rm = await fp.evaluate(() => {
  const el = document.querySelector('.ms-land-hero__marca');
  return getComputedStyle(el).animationName;
});
await fp.emulateMedia({ reducedMotion: 'no-preference' });
/* tema: clicar no botão alterna data-tema e aria-label */
const temaAntes = await fp.evaluate(() => ({
  html: document.documentElement.getAttribute('data-tema'),
  label: document.querySelector('.ms-land-topo__tema').getAttribute('aria-label'),
  theme_color: (document.querySelector('meta[name="theme-color"]') || {}).content || null,
}));
await fp.click('.ms-land-topo__tema');
await fp.waitForTimeout(120);
const temaDepois = await fp.evaluate(() => ({
  html: document.documentElement.getAttribute('data-tema'),
  label: document.querySelector('.ms-land-topo__tema').getAttribute('aria-label'),
  theme_color: (document.querySelector('meta[name="theme-color"]') || {}).content || null,
}));
await fp.close();
/* REV4-04: ?tema=claro aplica data-tema E theme-color #ece3d0 antes do paint */
const tcp = await browser.newPage({ viewport: { width: 360, height: 800 } });
await tcp.goto(pathToFileURL(path.join(RAIZ, 'telas', 'landing.html')).href + '?tema=claro', { waitUntil: 'load' });
await tcp.waitForTimeout(150);
const temaClaroQuery = await tcp.evaluate(() => ({
  html: document.documentElement.getAttribute('data-tema'),
  theme_color: (document.querySelector('meta[name="theme-color"]') || {}).content || null,
}));
await tcp.close();
/* REV4-09: com faixa (360) — topo de [Criar conta] nas amostras offline/erro (teto LA-02 com faixa: < 520) */
const comFaixa = {};
for (const [nome, arq] of [['offline', 'landing-offline.html'], ['erro', 'landing-erro.html']]) {
  const pf = await browser.newPage({ viewport: { width: 360, height: 800 } });
  await pf.goto(pathToFileURL(path.join(RAIZ, 'telas', arq)).href, { waitUntil: 'load' });
  await pf.waitForTimeout(200);
  comFaixa[nome] = await pf.evaluate(() => {
    const topo = (el) => Math.round(el.getBoundingClientRect().top + window.scrollY);
    const cta = Array.from(document.querySelectorAll('.ms-land-hero__acoes .ms-btn'));
    const h1 = document.querySelector('.ms-land-hero__titulo');
    return { h1: topo(h1), cta1: topo(cta[0]), cta2: topo(cta[1]), faixa: Math.round(document.querySelector('.ms-land-faixa').getBoundingClientRect().height) };
  });
  await pf.close();
}
const foco = {
  ordem: passos.slice(0, rotulos.length).map((x) => x.txt),
  tabulaveis: rotulos,
  tab_passos: seq.length,
  armadilha,
  ativo_inicial: ativoInicial,
  rm_animation: rm,
  rm_ok: rm === 'none' ? 'sem animação' : 'com animação',
  tema: { antes: temaAntes, depois: temaDepois, claro_query: temaClaroQuery },
  pular,
};

/* 4 · prints 1:1 */
const shot = async (name, gotoUrl, vp, qs, fullPage) => {
  const p = await browser.newPage({ viewport: vp });
  await p.goto(gotoUrl + (qs || ''), { waitUntil: 'load' });
  await p.waitForTimeout(600);
  await p.screenshot({ path: path.join(PRINTS, name), fullPage: !!fullPage });
  await p.close();
};
const T = (f) => pathToFileURL(path.join(RAIZ, 'telas', f)).href;
for (const tema of ['escuro', 'claro']) {
  const qs = tema === 'claro' ? '?tema=claro' : '';
  await shot(`ln-01-360-${tema}.png`, T('landing.html'), { width: 360, height: 800 }, qs, false);
  await shot(`ln-01-1280-${tema}.png`, T('landing.html'), { width: 1280, height: 720 }, qs, false);
  await shot(`ln-01-360-${tema}-full.png`, T('landing.html'), { width: 360, height: 800 }, qs, true);
  await shot(`ln-01-1280-${tema}-full.png`, T('landing.html'), { width: 1280, height: 720 }, qs, true);
}
await shot('ln-02-boot-360-escuro.png', T('landing-boot.html'), { width: 360, height: 800 }, '');
await shot('ln-02-boot-1280-escuro.png', T('landing-boot.html'), { width: 1280, height: 720 }, '');
await shot('ln-02-boot-360-claro.png', T('landing-boot.html'), { width: 360, height: 800 }, '?tema=claro');
for (const tema of ['escuro', 'claro']) {
  const qs = tema === 'claro' ? '?tema=claro' : '';
  await shot(`ln-03-offline-360-${tema}.png`, T('landing-offline.html'), { width: 360, height: 800 }, qs, false);
  await shot(`ln-04-erro-360-${tema}.png`, T('landing-erro.html'), { width: 360, height: 800 }, qs, false);
  await shot(`ln-04-erro-1280-${tema}.png`, T('landing-erro.html'), { width: 1280, height: 720 }, qs, false);
}
await shot('ln-03-offline-1280-escuro.png', T('landing-offline.html'), { width: 1280, height: 720 }, '');
/* catálogo: topo + quadros */
await shot('cat-topo.png', url, { width: 1440, height: 1000 }, '', false);
{
  const p = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await p.goto(url + '#telas', { waitUntil: 'load' });
  await p.waitForTimeout(600);
  await p.screenshot({ path: path.join(PRINTS, 'cat-telas.png') });
  await p.goto(url + '#medidas', { waitUntil: 'load' });
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(PRINTS, 'cat-medidas.png') });
  await p.close();
}

/* 5 · json */
const tabela = pares.linhas.map((r) => ({ par: `${r.par}`, tipo: r.tipo, escuro: r.escuro, claro: r.claro, ok: r.ok }));
const contraste = {
  texto_min_escuro: fmt(pares.min_texto_escuro), texto_min_claro: fmt(pares.min_texto_claro),
  ui_min_escuro: fmt(pares.min_ui_escuro), ui_min_claro: fmt(pares.min_ui_claro),
  onde: pares.onde,
  falhas: tabela.filter((r) => !r.ok).length,
  tabela,
};
const todosCtrls = [...porTema.escuro, ...porTema.claro].flatMap((f) => f.controles);
const alvos = {
  total: todosCtrls.length,
  menor_lado: Math.min(...todosCtrls.map((c) => Math.min(c.w, c.h))),
  cta_altura_min: Math.min(...todosCtrls.filter((c) => c.acao48).map((c) => c.h)),
  abaixo_44: todosCtrls.filter((c) => c.w < 44 || c.h < 44).length,
  acoes_abaixo_48: todosCtrls.filter((c) => c.acao48 && c.h < 48).length,
};

const out = {
  data: '2026-12-30',
  quadros: ids.length,
  contraste,
  alvos,
  quadros_escuro: temaOut.escuro, quadros_claro: temaOut.claro,
  dobra,
  standalone: stand,
  com_faixa: comFaixa,
  pagina_altura: alturasPagina,
  foco,
  por_quadro: Object.fromEntries(Object.entries(porTema).map(([t, l]) => [t, l.map((f) => ({
    id: f.id, h1: f.h1, cta1: f.cta1, cta2: f.cta2, altura: f.altura, overflow: f.overflow,
    textos: f.textos.length, controles: f.controles.length,
    min_texto: (() => { const m = f.textos.reduce((a, b) => (b.ratio < a.ratio ? b : a), f.textos[0]); return m ? n1(m.ratio) : null; })(),
  }))])),
};
fs.writeFileSync(path.join(PRINTS, 'medicoes.json'), JSON.stringify(out, null, 1), 'utf8');

/* 6 · relatório curto no stdout */
console.log('== 20 · Landing `/` — medição ==');
console.log('quadros:', ids.length, '| 360:', ids.filter((i) => i.vp === '360').length, '| 1280:', ids.filter((i) => i.vp === '1280').length);
console.log('pares de token:', tabela.length, '| falhas:', contraste.falhas);
console.log('  texto min escuro', contraste.texto_min_escuro, '·', pares.onde.texto_escuro);
console.log('  texto min claro ', contraste.texto_min_claro, '·', pares.onde.texto_claro);
console.log('  UI min escuro   ', contraste.ui_min_escuro, '·', pares.onde.ui_escuro);
console.log('  UI min claro    ', contraste.ui_min_claro, '·', pares.onde.ui_claro);
for (const t of ['escuro', 'claro']) {
  const s = temaOut[t];
  console.log(`quadros ${t}: textos ${s.nos_texto} · min ${s.min_texto} (${s.min_texto_onde}) · falhas texto ${s.falhas_texto} · controles ${s.controles} · min alvo ${s.min_alvo} (${s.min_alvo_onde}) · <44 ${s.falhas_alvo} · ações<48 ${s.falhas_48} · overflow ${s.overflow}`);
  if (s.falhas_texto_det.length) console.log('   falhas texto:', s.falhas_texto_det.join(' | '));
  if (s.falhas_alvo_det.length) console.log('   falhas alvo:', s.falhas_alvo_det.join(' | '));
  if (s.falhas_48_det.length) console.log('   falhas 48:', s.falhas_48_det.join(' | '));
  if (s.overflow_det.length) console.log('   overflow:', s.overflow_det.join(' | '));
}
console.log('alvos:', JSON.stringify(alvos));
for (const d of dobra.filter((x) => x.tema === 'escuro')) {
  console.log(`  dobra ${d.id}: h1 ${d.h1} · cta1 ${d.cta1} · cta2 ${d.cta2} · altura ${d.altura} · overflow ${d.overflow}`);
}
console.log('standalone', JSON.stringify(stand));
console.log('com faixa (360):', JSON.stringify(comFaixa));
console.log('pagina_altura', JSON.stringify(alturasPagina));
console.log('foco ordem:', foco.ordem.join(' → '));
console.log('ativo inicial:', foco.ativo_inicial, '| armadilha:', foco.armadilha, '| reduced-motion:', foco.rm_ok,
  '| tema:', JSON.stringify(foco.tema), '| pular:', JSON.stringify(foco.pular));
console.log('ok: por_tema', 'escuro', porTema.escuro.length, 'claro', porTema.claro.length, '| dobra', dobra.length);

await browser.close();
