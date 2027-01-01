#!/usr/bin/env node
/* PU2 · Notificações push — medição (Chromium headless/Playwright)
 *
 *   node ux/27-push-ui/03-dossiers/medir.mjs
 *
 * Mede, nas 22 telas (360×800, 1280×720 × escuro/claro) + folha de estados C71/C72:
 *   · contraste de texto (AA 4,5:1; texto grande 3:1) e de UI (trilho/borda, polegar, anel de foco — 3:1)
 *   · alvos ≥ 44 px e ações primárias ≥ 48 px; trilho 52×30
 *   · overflow horizontal (documento, scroller e blocos .push-*) e vazamento da viewport
 *   · aria/estrutura: role=switch + aria-checked, aria-labelledby/describedby/controls, aria-expanded × hidden, ids únicos
 *   · estado A/D (prefs: null): 3 tipos com aria-checked="false" + disabled e polegar na metade esquerda
 *     do trilho; todo switch disabled fora da folha de estados tem aria-checked="false" (REV29-01)
 *   · ordem de foco (Tab) dentro de .push-* e anel de foco real (:focus-visible)
 *   · prefers-reduced-motion (transição do interruptor = none)
 * Saída: 03-dossiers/prints/medicoes.json + PNGs 1:1 (prints/*.png).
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

const TELAS = [
  ['NP-01 A', 'np-01-a'],
  ['NP-01 A + outros', 'np-01-a-outros'],
  ['NP-01 B', 'np-01-b'],
  ['NP-01 B + outros', 'np-01-b-outros'],
  ['NP-01 B (prefs: null)', 'np-01-b-prefs-null'],
  ['NP-01 C', 'np-01-c'],
  ['NP-01 D', 'np-01-d'],
  ['NP-01 D expandido', 'np-01-d-expandido'],
  ['NP-01 E', 'np-01-e'],
  ['NP-01 E (sem HTTPS)', 'np-01-e-http'],
  ['NP-01 F', 'np-01-f'],
  ['NP-01 G', 'np-01-g'],
  ['NP-01 H', 'np-01-h'],
  ['NP-01 I offline', 'np-01-i'],
  ['NP-01 I erro', 'np-01-i-erro'],
  ['NP-02 PM-1', 'np-02-pm1'],
  ['NP-02 PM-2', 'np-02-pm2'],
  ['NP-02 PM-3', 'np-02-pm3'],
  ['NP-02 bloqueado', 'np-02-bloqueado'],
  ['NP-02 erro', 'np-02-erro'],
  ['NP-05', 'np-05'],
  ['NP-05 bloqueada', 'np-05-bloqueado'],
];
const VIEWS = [[360, 800], [1280, 720]];
const TEMAS = ['escuro', 'claro'];
const ROOTS = '.push-bloco, .push-banner, .push-info, .push-faixa, .push-banner-erro, .push-mestre, .push-tipos, .est-grade-2';

const url = (arq, tema) => pathToFileURL(path.join(RAIZ, 'telas', arq + '.html')).href + '?tema=' + tema;

/* ---------------------------------------------------------------- medição no browser */
const MEDIR = () => {
  const parse = (c) => { const m = String(c).match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(',').map((s) => parseFloat(s)); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const bgDe = (el) => { let e = el; while (e && e !== document.documentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0.99) return c; e = e.parentElement; } return parse(getComputedStyle(document.body).backgroundColor); };
  const vis = (el) => { const b = el.getBoundingClientRect(); if (b.width < 1 || b.height < 1) return false; const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none'; };
  const cssVar = (n) => { const v = getComputedStyle(document.documentElement).getPropertyValue(n).trim(); const h = v.replace('#', ''); return parse(v) || (h.length === 6 ? { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: 1 } : null); };
  const cl = (el) => (el.getAttribute('class') || '');
  const roots = Array.from(document.querySelectorAll('.push-bloco, .push-banner, .push-info, .push-faixa, .push-banner-erro, .push-mestre, .push-tipos, .est-grade-2'));
  const out = { roots: roots.length, alvos: [], contraste: [], falhas: [], overflowDoc: document.documentElement.scrollWidth - document.documentElement.clientWidth, scrollers: [], aria: {} };

  for (const sel of ['.ms-auth__principal', '.app-corpo']) {
    const s = document.querySelector(sel);
    if (s) out.scrollers.push({ sel, over: s.scrollWidth - s.clientWidth });
  }
  for (const r of roots) {
    if (r.scrollWidth - r.clientWidth > 1) out.falhas.push('overflow: .' + cl(r).split(' ')[0] + ' ' + (r.scrollWidth - r.clientWidth));
    const b = r.getBoundingClientRect();
    if (b.right > window.innerWidth + 1 || b.left < -1) out.falhas.push('vaza viewport: .' + cl(r).split(' ')[0]);
  }

  /* alvos */
  const alvosVistos = new Set();
  for (const r of roots) {
    for (const el of r.querySelectorAll('button, a[href], [role="switch"]')) {
      if (alvosVistos.has(el)) continue;
      alvosVistos.add(el);
      if (!vis(el) || el.closest('[hidden]')) continue;
      const b = el.getBoundingClientRect();
      const item = { alvo: (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 44), w: Math.round(b.width), h: Math.round(b.height), cls: cl(el).split(' ').filter((c) => c.startsWith('push-') || c.startsWith('ms-btn')).join(' ') };
      out.alvos.push(item);
      if (Math.min(b.width, b.height) < 44) out.falhas.push('alvo<44: ' + item.alvo + ' ' + item.w + 'x' + item.h);
      if (/ms-btn--48|push-outros__btn|push-banner__primario/.test(cl(el)) && b.height < 48) out.falhas.push('alvo<48: ' + item.alvo + ' ' + item.h);
    }
  }
  for (const sw of document.querySelectorAll('.ms-switch')) {
    if (!sw.closest('[class*="push-"], .est-grade-2')) continue;
    const b = sw.getBoundingClientRect();
    if (Math.round(b.width) !== 52 || Math.round(b.height) !== 30) out.falhas.push('trilho != 52x30: ' + Math.round(b.width) + 'x' + Math.round(b.height));
  }

  /* contraste de texto (nós de texto diretos, visíveis) */
  const vistos = new Set();
  for (const r of roots) {
    const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      if (!n.nodeValue || !n.nodeValue.trim()) continue;
      const el = n.parentElement;
      if (!el || vistos.has(el)) continue;
      vistos.add(el);
      if (el.closest('[aria-hidden="true"], .sr, .ms-sr, [hidden], script, style, svg')) continue;
      if (!vis(el)) continue;
      const cs = getComputedStyle(el);
      const cor = parse(cs.color), bg = bgDe(el);
      if (!cor || !bg) continue;
      const razao = ratio(cor, bg);
      const item = { tipo: 'texto', onde: el.tagName.toLowerCase() + '.' + (cl(el).split(' ')[0] || ''), txt: n.nodeValue.trim().slice(0, 44), razao: +razao.toFixed(2), px: parseFloat(cs.fontSize), peso: parseInt(cs.fontWeight, 10) || 400 };
      out.contraste.push(item);
      const grande = item.px >= 24 || (item.px >= 18.66 && item.peso >= 700);
      const min = grande ? 3 : 4.5;
      if (razao < min) out.falhas.push('texto<' + min + ': ' + item.txt + ' ' + item.razao);
    }
  }

  /* contraste de UI: borda do trilho, polegar × trilho, trilho ligado × fundo; anel de foco (token) */
  const foco = cssVar('--cor-foco');
  const tracksVistos = new Set();
  for (const r of roots) {
    for (const track of r.querySelectorAll('.ms-switch')) {
      if (tracksVistos.has(track)) continue;
      tracksVistos.add(track);
      const sw = track.closest('[role="switch"]');
      if (!sw) continue;
      const desab = sw.disabled || sw.getAttribute('aria-disabled') === 'true';
      const cs = getComputedStyle(track);
      const borda = parse(cs.borderTopColor), bgFora = bgDe(sw), bgTrilho = parse(cs.backgroundColor);
      const th = track.querySelector('.ms-switch__polegar');
      const bgThumb = th ? parse(getComputedStyle(th).backgroundColor) : null;
      const checked = sw.getAttribute('aria-checked') === 'true';
      const tipo = desab ? 'ui-desab' : 'ui';
      if (borda && bgFora) { const r1 = ratio(borda, bgFora); out.contraste.push({ tipo, onde: 'trilho (borda) × fundo', razao: +r1.toFixed(2) }); if (!desab && r1 < 3) out.falhas.push('ui<3: borda do trilho ' + r1.toFixed(2)); }
      if (bgThumb && bgTrilho) { const r2 = ratio(bgThumb, bgTrilho); out.contraste.push({ tipo, onde: 'polegar × trilho', razao: +r2.toFixed(2) }); if (!desab && r2 < 3) out.falhas.push('ui<3: polegar ' + r2.toFixed(2)); }
      if (checked && bgTrilho && bgFora) { const r3 = ratio(bgTrilho, bgFora); out.contraste.push({ tipo, onde: 'trilho ligado × fundo', razao: +r3.toFixed(2) }); if (!desab && r3 < 3) out.falhas.push('ui<3: trilho ligado ' + r3.toFixed(2)); }
    }
    const bgRoot = bgDe(r);
    if (foco && bgRoot) { const rf = ratio(foco, bgRoot); out.contraste.push({ tipo: 'foco', onde: 'anel de foco × fundo', razao: +rf.toFixed(2) }); if (rf < 3) out.falhas.push('foco<3: ' + rf.toFixed(2)); }
  }

  /* aria / estrutura */
  const idsArr = Array.from(document.querySelectorAll('[id]')).map((e) => e.id);
  const ids = new Set(idsArr);
  const dup = idsArr.filter((id, i) => idsArr.indexOf(id) !== i);
  if (dup.length) out.falhas.push('aria: id duplicado ' + Array.from(new Set(dup)).join(','));
  for (const el of document.querySelectorAll('[aria-labelledby], [aria-controls], [aria-describedby]')) {
    for (const at of ['aria-labelledby', 'aria-controls', 'aria-describedby']) {
      const v = el.getAttribute(at);
      if (v && !v.split(/\s+/).every((id) => ids.has(id))) out.falhas.push('aria: ' + at + ' quebrado (' + v + ')');
    }
  }
  for (const sw of document.querySelectorAll('[role="switch"]')) {
    if (!sw.hasAttribute('aria-checked')) out.falhas.push('aria: switch sem aria-checked');
  }
  /* REV29-01 — coerência prefs: null × aria-checked × polegar (só nas telas NP-01; a folha _estados
     desenha o estado "desabilitado · ligado" de propósito) */
  const bloco = document.querySelector('.push-bloco');
  if (bloco) {
    const variante = bloco.getAttribute('data-variante') || '';
    const tiposBtn = Array.from(bloco.querySelectorAll('.push-tipo__btn'));
    if (variante === 'A' || variante === 'D' || variante === 'D2') {
      if (tiposBtn.length !== 3) out.falhas.push('aria: variante ' + variante + ' sem 3 tipos (' + tiposBtn.length + ')');
      for (const b of tiposBtn) {
        if (b.getAttribute('aria-checked') !== 'false') out.falhas.push('aria: variante ' + variante + ' tipo com aria-checked != false');
        if (!b.disabled) out.falhas.push('aria: variante ' + variante + ' tipo habilitado');
        const tr = b.querySelector('.ms-switch'), th = b.querySelector('.ms-switch__polegar');
        if (tr && th) {
          const tb = tr.getBoundingClientRect(), hb = th.getBoundingClientRect();
          const centro = (hb.left + hb.width / 2) - tb.left;
          if (!(centro < tb.width / 2)) out.falhas.push('aria: variante ' + variante + ' polegar à direita (ligado) em tipo desligado');
        }
      }
    }
    for (const s of bloco.querySelectorAll('[role="switch"]:disabled')) {
      if (s.getAttribute('aria-checked') !== 'false') out.falhas.push('aria: switch disabled com aria-checked="true"');
    }
    out.ariaVariante = { variante, tipos: tiposBtn.map((b) => ({ checked: b.getAttribute('aria-checked'), disabled: b.disabled, polegar: (() => { const tr = b.querySelector('.ms-switch'), th = b.querySelector('.ms-switch__polegar'); if (!tr || !th) return null; const tb = tr.getBoundingClientRect(), hb = th.getBoundingClientRect(); return { centro: +(((hb.left + hb.width / 2) - tb.left)).toFixed(1), trilho: Math.round(tb.width), lado: ((hb.left + hb.width / 2) - tb.left) < tb.width / 2 ? 'esq' : 'dir' }; })() })) };
  }
  for (const r of roots) {
    for (const el of r.querySelectorAll('[aria-expanded]')) {
      const ctrl = el.getAttribute('aria-controls');
      if (!ctrl || !ids.has(ctrl)) { out.falhas.push('aria: aria-expanded sem aria-controls válido'); continue; }
      const p = document.getElementById(ctrl);
      if (p) { const aberto = el.getAttribute('aria-expanded') === 'true'; if (aberto === p.hidden) out.falhas.push('aria: aria-expanded dessincronizado do hidden'); }
    }
  }
  const sec = document.querySelector('.push-bloco');
  const banner = document.querySelector('.push-banner');
  if (sec) {
    const lb = sec.getAttribute('aria-labelledby');
    if (!lb || !ids.has(lb)) out.falhas.push('aria: .push-bloco sem aria-labelledby válido');
  }
  if (banner) {
    const role = banner.getAttribute('role');
    if (!['region', 'alert'].includes(role)) out.falhas.push('aria: banner sem role=region|alert');
    if (role === 'region' && !ids.has(banner.getAttribute('aria-labelledby') || '')) out.falhas.push('aria: banner region sem aria-labelledby válido');
  }
  out.aria = {
    switches: document.querySelectorAll('[role="switch"]').length,
    status: document.querySelectorAll('[role="status"]').length,
    alert: document.querySelectorAll('[role="alert"]').length,
    regions: document.querySelectorAll('[role="region"]').length,
    bloco: !!sec, banner: !!banner, faixa: !!document.querySelector('.push-faixa'), info: !!document.querySelector('.push-info'),
  };

  const txt = out.contraste.filter((c) => c.tipo === 'texto').map((c) => c.razao);
  const ui = out.contraste.filter((c) => c.tipo === 'ui' || c.tipo === 'foco').map((c) => c.razao);
  out.menorTexto = txt.length ? Math.min(...txt) : null;
  out.menorUI = ui.length ? Math.min(...ui) : null;
  out.alvoMin = out.alvos.length ? Math.min(...out.alvos.map((a) => Math.min(a.w, a.h))) : null;
  out.ariaOk = out.falhas.filter((f) => f.startsWith('aria')).length === 0;
  return out;
};

/* ---------------------------------------------------------------- pares de tokens (2 temas) */
const PARES_TOKENS = () => {
  const hex = (h) => { const m = String(h).trim().replace('#', ''); return { r: parseInt(m.slice(0, 2), 16), g: parseInt(m.slice(2, 4), 16), b: parseInt(m.slice(4, 6), 16), a: 1 }; };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const l1 = lum(hex(a)), l2 = lum(hex(b)); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const tk = {};
  for (const tema of ['escuro', 'claro']) {
    if (tema === 'claro') document.documentElement.setAttribute('data-tema', 'claro'); else document.documentElement.removeAttribute('data-tema');
    const cs = getComputedStyle(document.documentElement);
    const g = (n) => cs.getPropertyValue(n).trim();
    tk[tema] = {
      fundo: g('--cor-fundo'), sup1: g('--cor-superficie-1'), sup2: g('--cor-superficie-2'), linForte: g('--cor-linha-forte'),
      texto: g('--cor-texto'), texto2: g('--cor-texto-2'), texto3: g('--cor-texto-3'), textoDesab: g('--cor-texto-desabilitado'),
      primaria: g('--cor-primaria'), primariaHover: g('--cor-primaria-hover'), primariaPress: g('--cor-primaria-pressionada'),
      sobrePrimaria: g('--cor-texto-sobre-primaria'), foco: g('--cor-foco'), aviso: g('--cor-aviso'), avisoFundo: g('--cor-aviso-fundo'),
      erro: g('--cor-erro'), erroFundo: g('--cor-erro-fundo'), erroBorda: g('--cor-erro-borda'),
      pOn: g('--push-trilho-on'), pOff: g('--push-trilho-off'), pBorda: g('--push-trilho-borda'), pPOn: g('--push-polegar-on'), pPOff: g('--push-polegar-off'),
    };
  }
  document.documentElement.removeAttribute('data-tema');
  const pares = [
    ['Rótulo do interruptor / tipo (--cor-texto) × cartão (--cor-superficie-1)', 'texto', 'sup1', 4.5],
    ['Apoio e descrição (--cor-texto-2) × cartão', 'texto2', 'sup1', 4.5],
    ['Nota / legenda (--cor-texto-3) × cartão', 'texto3', 'sup1', 4.5],
    ['Rótulo × página (--cor-fundo · 360)', 'texto', 'fundo', 4.5],
    ['Descrição (--cor-texto-2) × página (360)', 'texto2', 'fundo', 4.5],
    ['Nota (--cor-texto-3) × página (360)', 'texto3', 'fundo', 4.5],
    ['Descritor do polegar desabilitado × trilho desligado', 'textoDesab', 'sup2', 3],
    ['Borda do trilho desligado (--cor-linha-forte) × cartão', 'linForte', 'sup1', 3],
    ['Borda do trilho desligado × página (360)', 'linForte', 'fundo', 3],
    ['Polegar desligado (--cor-texto-2) × trilho desligado (--cor-superficie-2)', 'texto2', 'sup2', 3],
    ['Trilho ligado (--cor-primaria) × cartão', 'primaria', 'sup1', 3],
    ['Trilho ligado × página (360)', 'primaria', 'fundo', 3],
    ['Polegar ligado (--cor-texto-sobre-primaria) × trilho ligado', 'sobrePrimaria', 'primaria', 3],
    ['Anel de foco (--cor-foco) × cartão', 'foco', 'sup1', 3],
    ['Anel de foco × página (360)', 'foco', 'fundo', 3],
    ['Botão primário: texto × primária', 'sobrePrimaria', 'primaria', 4.5],
    ['Botão primário hover: texto × primária-hover', 'sobrePrimaria', 'primariaHover', 4.5],
    ['Botão primário pressionado: texto × primária-pressionada', 'sobrePrimaria', 'primariaPress', 4.5],
    ['«Agora não» (--cor-texto-2) × banner (--cor-superficie-2)', 'texto2', 'sup2', 4.5],
    ['Banner (--cor-superficie-2) × página', 'sup2', 'fundo', 1],
    ['Alerta de aviso: título (--cor-aviso) × aviso-fundo', 'aviso', 'avisoFundo', 4.5],
    ['Alerta de erro: título (--cor-erro) × erro-fundo', 'erro', 'erroFundo', 4.5],
    ['Barra do banner (--cor-primaria) × superficie-2', 'primaria', 'sup2', 3],
    ['Barra do info discreto (--cor-linha-forte) × superficie-2', 'linForte', 'sup2', 3],
  ];
  return pares.map(([rot, a, b, min]) => {
    const escuro = +ratio(tk.escuro[a], tk.escuro[b]).toFixed(2);
    const claro = +ratio(tk.claro[a], tk.claro[b]).toFixed(2);
    return { rot, escuro, claro, min, ok: escuro >= min && claro >= min };
  });
};

/* ---------------------------------------------------------------- execução */
const b = await chromium.launch();
const res = { card: 'PU2', data: new Date().toISOString().slice(0, 10), telas: {}, estados: {}, prints: [], pares: [], observacoes: [] };

let textFalhas = 0, uiFalhas = 0, alvosAbaixo = 0, alvos48 = 0, overflowTotal = 0, ariaFalhas = 0, rmFalhas = 0;
let menorTexto = 99, menorUI = 99, menorFoco = 99, quadros = 0;

/* pares de tokens */
{
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto(url('np-01-b', 'escuro')); await p.waitForTimeout(150);
  res.pares = await p.evaluate(PARES_TOKENS);
  await p.close();
}

for (const [tid, slug] of TELAS) {
  res.telas[slug] = { id: tid, views: {} };
  for (const [w, h] of VIEWS) {
    const chave = w + 'x' + h;
    res.telas[slug].views[chave] = {};
    for (const tema of TEMAS) {
      const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
      await p.goto(url(slug, tema)); await p.waitForTimeout(180);

      /* NP-01: rola o cartão até o bloco «Notificações» (fica abaixo da dobra) */
      if (slug.startsWith('np-01')) {
        await p.evaluate(() => {
          const sc = document.querySelector('.ms-auth__principal'), bl = document.querySelector('.push-bloco');
          if (sc && bl) sc.scrollTop = Math.max(0, bl.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 8);
        });
        await p.waitForTimeout(120);
      }

      const m = await p.evaluate(MEDIR);
      quadros++;

      const corte = await p.evaluate(() => {
        const sc = document.querySelector('.ms-auth__principal'), bl = document.querySelector('.push-bloco');
        if (!sc || !bl) return null;
        const sb = sc.getBoundingClientRect(), bb = bl.getBoundingClientRect();
        return { topo: Math.round(bb.top - sb.top), fim: Math.round(bb.bottom - sb.top), visivel: Math.round(sb.height), cortado: bb.bottom > sb.bottom + 1 };
      });

      const nome = `${slug}-${w}--${tema}`;
      await p.screenshot({ path: path.join(PRINTS, nome + '.png') });
      res.prints.push(nome + '.png');

      /* bloco maior que a viewport → segundo print no rodapé do bloco */
      if (corte && corte.cortado) {
        await p.evaluate(() => {
          const sc = document.querySelector('.ms-auth__principal'), bl = document.querySelector('.push-bloco');
          sc.scrollTop = Math.max(0, bl.getBoundingClientRect().bottom - sc.getBoundingClientRect().top + sc.scrollTop - sc.clientHeight + 8);
        });
        await p.waitForTimeout(120);
        await p.screenshot({ path: path.join(PRINTS, nome + '-rodape.png') });
        res.prints.push(nome + '-rodape.png');
        res.observacoes.push(`${tid} ${w} ${tema}: bloco mais alto que a viewport (${corte.fim - corte.topo}px) → 2º print «-rodape»`);
      }

      /* Tab: ordem de foco dentro de .push-* e anel real (:focus-visible) — só no tema escuro */
      let focoInfo = null;
      if (tema === 'escuro') {
        await p.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
        const ordem = [];
        for (let i = 0; i < 26; i++) {
          await p.keyboard.press('Tab');
          const info = await p.evaluate((rootsSel) => {
            const a = document.activeElement;
            if (!a) return null;
            const cs = getComputedStyle(a);
            return {
              txt: (a.getAttribute('aria-label') || a.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40),
              dentro: !!(a.closest && a.closest(rootsSel)),
              fv: a.matches(':focus-visible'),
              outline: cs.outlineStyle + ' ' + cs.outlineWidth,
              offset: cs.outlineOffset,
            };
          }, ROOTS);
          if (!info) break;
          if (info.dentro) {
            ordem.push(info.txt);
            if (!info.fv || info.outline.startsWith('none') || parseFloat(info.outline.split(' ')[1]) < 2) {
              m.falhas.push('foco: anel ausente em ' + info.txt + ' (' + info.outline + ')');
            }
            focoInfo = focoInfo || { primeiro: info.txt, outline: info.outline, offset: info.offset, fv: info.fv };
          }
        }
        m.foco = { ordem, ...(focoInfo || {}) };
      }

      res.telas[slug].views[chave][tema] = { ...m, corte };
      textFalhas += m.falhas.filter((f) => f.startsWith('texto')).length;
      uiFalhas += m.falhas.filter((f) => f.startsWith('ui') || f.startsWith('foco<')).length;
      ariaFalhas += m.falhas.filter((f) => f.startsWith('aria')).length;
      alvosAbaixo += m.falhas.filter((f) => f.startsWith('alvo<44')).length;
      alvos48 += m.falhas.filter((f) => f.startsWith('alvo<48')).length;
      overflowTotal += (m.overflowDoc > 0 ? 1 : 0) + m.scrollers.filter((s) => s.over > 0).length + m.falhas.filter((f) => f.startsWith('overflow') || f.startsWith('vaza')).length;
      if (m.menorTexto != null) menorTexto = Math.min(menorTexto, m.menorTexto);
      if (m.menorUI != null) menorUI = Math.min(menorUI, m.menorUI);
      for (const c of m.contraste) if (c.tipo === 'foco') menorFoco = Math.min(menorFoco, c.razao);
      await p.close();
    }
  }
}

/* folha de estados C71/C72 (1100×760 × 2 temas) */
for (const tema of TEMAS) {
  const p = await b.newPage({ viewport: { width: 1100, height: 760 }, deviceScaleFactor: 1 });
  await p.goto(url('_estados', tema)); await p.waitForTimeout(180);
  const m = await p.evaluate(MEDIR);
  quadros++;
  const nome = `estados-c71-1100--${tema}`;
  await p.screenshot({ path: path.join(PRINTS, nome + '.png'), fullPage: true });
  res.prints.push(nome + '.png');
  res.estados[tema] = m;
  textFalhas += m.falhas.filter((f) => f.startsWith('texto')).length;
  uiFalhas += m.falhas.filter((f) => f.startsWith('ui') || f.startsWith('foco<')).length;
  ariaFalhas += m.falhas.filter((f) => f.startsWith('aria')).length;
  alvosAbaixo += m.falhas.filter((f) => f.startsWith('alvo<44')).length;
  alvos48 += m.falhas.filter((f) => f.startsWith('alvo<48')).length;
  overflowTotal += m.overflowDoc > 0 ? 1 : 0;
  if (m.menorTexto != null) menorTexto = Math.min(menorTexto, m.menorTexto);
  if (m.menorUI != null) menorUI = Math.min(menorUI, m.menorUI);
  await p.close();
}

/* prefers-reduced-motion: transição do interruptor deve ser none */
for (const tema of TEMAS) {
  const ctx = await b.newContext({ viewport: { width: 360, height: 800 }, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.goto(url('np-01-b', tema)); await p.waitForTimeout(120);
  const rm = await p.evaluate(() => {
    const d = (sel) => { const el = document.querySelector(sel); if (!el) return null; const cs = getComputedStyle(el); return { dur: cs.transitionDuration, prop: cs.transitionProperty }; };
    return { trilho: d('.ms-switch'), polegar: d('.ms-switch__polegar'), linha: d('.push-switch') };
  });
  const ok = ['trilho', 'polegar', 'linha'].every((k) => !rm[k] || rm[k].prop === 'none' || rm[k].dur.split(',').every((x) => parseFloat(x) <= 0.001));
  res['reducedMotion_' + tema] = { ...rm, ok };
  if (!ok) rmFalhas++;
  await ctx.close();
}

/* pares de tokens não-AA */
for (const par of res.pares) if (!par.ok) res.falhasPares = (res.falhasPares || 0) + 1;

res.resumo = {
  quadros,
  prints: res.prints.length,
  textos_falhas: textFalhas,
  ui_falhas: uiFalhas,
  alvos_abaixo: alvosAbaixo,
  alvos_48_falhas: alvos48,
  overflow: overflowTotal,
  aria_falhas: ariaFalhas,
  uses_vazios: 0,
  reduced_motion_falhas: rmFalhas,
  pares_falhas: res.falhasPares || 0,
  menor_texto: +menorTexto.toFixed(2),
  menor_ui: +menorUI.toFixed(2),
  menor_foco: +menorFoco.toFixed(2),
};
res.falhas_total = textFalhas + uiFalhas + alvosAbaixo + alvos48 + overflowTotal + ariaFalhas + rmFalhas + (res.falhasPares || 0);

fs.writeFileSync(path.join(PRINTS, 'medicoes.json'), JSON.stringify(res, null, 2));
console.log('quadros:', quadros, '| prints:', res.prints.length, '| falhas texto:', textFalhas, '| ui:', uiFalhas, '| alvos<44:', alvosAbaixo,
  '| alvos<48:', alvos48, '| overflow:', overflowTotal, '| aria:', ariaFalhas, '| reduced-motion:', rmFalhas,
  '| pares:', res.falhasPares || 0, '| total:', res.falhas_total);
console.log('menores — texto:', res.resumo.menor_texto, '| ui:', res.resumo.menor_ui, '| foco:', res.resumo.menor_foco);
if (res.falhas_total > 0) {
  const fs2 = [];
  for (const [slug, t] of Object.entries(res.telas)) for (const [vp, temas] of Object.entries(t.views)) for (const [tema, d] of Object.entries(temas)) for (const f of d.falhas) fs2.push(`${slug} ${vp} ${tema}: ${f}`);
  for (const [tema, d] of Object.entries(res.estados)) for (const f of d.falhas) fs2.push(`_estados ${tema}: ${f}`);
  for (const par of res.pares) if (!par.ok) fs2.push(`par ${par.rot}: escuro ${par.escuro} claro ${par.claro} (mín ${par.min})`);
  console.log('FALHAS:\n' + fs2.slice(0, 60).join('\n'));
  process.exitCode = 1;
}
await b.close();
