#!/usr/bin/env node
/* 16 · Exclusão de conta — medição (Chromium headless via Playwright)
 *
 *   node ux/16-auth-account-delete-ui/03-dossiers/medir.mjs
 *
 * Mede, nos 58 quadros do catálogo e nos 2 temas:
 *   · contraste de cada nó de texto visível (cor computada × fundo efetivo)
 *   · alvo (retângulo) de cada controle; ações .ms-btn--48 ≥ 48
 *   · rolagem horizontal por quadro (scrollWidth > clientWidth)
 *   · contagem de role=alert / role=status|aria-live / aria-busy
 *   · dobra (topo do h1, 1ª ação, botão destrutivo) e altura real por quadro
 *   · ordem de foco e activeElement nas telas standalone (telas/*.html)
 * Saída: 03-dossiers/prints/medicoes.json + PNGs 1:1 dos quadros-chave.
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

  const res = { textos: [], isentos: [], controles: [], overflow: tela.scrollWidth - tela.clientWidth,
                alerts: tela.querySelectorAll('[role="alert"]').length,
                status: tela.querySelectorAll('[role="status"],[aria-live]').length,
                busy: tela.querySelectorAll('[aria-busy="true"]').length,
                h1: null, primeiraAcao: null, destrutivo: null, altura: tela.scrollHeight };

  const topoPagina = (el) => el.getBoundingClientRect().top - tela.getBoundingClientRect().top + tela.scrollTop;
  const h1 = tela.querySelector('h1');
  if (h1) res.h1 = Math.round(topoPagina(h1));
  const acoes = Array.from(tela.querySelectorAll('.ms-btn, .ms-btn-link')).filter((e) => e.getClientRects().length && !e.closest('.ms-auth-topo'));
  if (acoes.length) res.primeiraAcao = Math.round(topoPagina(acoes[0]));
  const h2 = tela.querySelector('.ms-conta-sec__titulo');
  res.primeiroH2 = h2 ? Math.round(topoPagina(h2)) : null;
  const dest = tela.querySelector('.ms-btn--destrutivo, .ms-confirmar .ms-btn--destrutivo');
  if (dest) res.destrutivo = Math.round(topoPagina(dest));

  /* texto */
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
    const isento = !!el.closest('[disabled], [aria-disabled="true"], .is-desabilitado, .is-carregando, .ms-esqueleto');
    const reg = { txt: txt.slice(0, 48), ratio: r, cls: (el.className || el.tagName).toString().slice(0, 40),
                  fg: cs.color, bg: `rgb(${Math.round(bg.r)}, ${Math.round(bg.g)}, ${Math.round(bg.b)})` };
    if (isento) res.isentos.push(reg); else res.textos.push(reg);
  }

  /* controles */
  tela.querySelectorAll('a, button, input, select').forEach((el) => {
    if (el.closest('.ms-sr, [hidden]')) return;
    if (!el.getClientRects().length) return;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none') return;
    const r = el.getBoundingClientRect();
    res.controles.push({ tag: el.tagName.toLowerCase(), cls: (el.className || '').toString().slice(0, 48),
                         txt: (el.textContent || el.value || el.getAttribute('aria-label') || '').trim().slice(0, 32),
                         w: Math.round(r.width), h: Math.round(r.height),
                         acao48: el.classList.contains('ms-btn--48') });
  });
  return res;
};

const MEDIR_TOKENS = (pares) => {
  const out = [];
  for (const p of pares) {
    const [a, b] = p.tokens.split('|').map((t) => getComputedStyle(document.documentElement).getPropertyValue(t).trim());
    out.push({ a, b });
  }
  return out;
};

const PARES = [
  ['Texto principal / fundo', '--cor-texto|--cor-fundo', 4.5],
  ['Texto principal / cartão (S1)', '--cor-texto|--cor-superficie-1', 4.5],
  ['Texto principal / campo (S2)', '--cor-texto|--cor-superficie-2', 4.5],
  ['Texto secundário / fundo', '--cor-texto-2|--cor-fundo', 4.5],
  ['Texto secundário / cartão (S1)', '--cor-texto-2|--cor-superficie-1', 4.5],
  ['Texto secundário / mesa (S2)', '--cor-texto-2|--cor-superficie-2', 4.5],
  ['Texto terciário (nota) / fundo', '--cor-texto-3|--cor-fundo', 4.5],
  ['Texto terciário (nota) / cartão (S1)', '--cor-texto-3|--cor-superficie-1', 4.5],
  ['Texto terciário / mesa (S2)', '--cor-texto-3|--cor-superficie-2', 4.5],
  ['Rótulo do campo / cartão (S1)', '--cor-texto-2|--cor-superficie-1', 4.5],
  ['Placeholder / campo (S2)', '--cor-texto-3|--cor-superficie-2', 4.5],
  ['Ícone do bloco de perigo / cartão (S1)', '--cor-destrutivo-borda|--cor-superficie-1', 3],
  ['Ícone do bloco de perigo / fundo', '--cor-destrutivo-borda|--cor-fundo', 3],
  ['Texto sobre botão destrutivo', '--cor-texto-sobre-destrutivo|--cor-destrutivo', 4.5],
  ['Texto sobre destrutivo em hover', '--cor-texto-sobre-destrutivo|--cor-destrutivo-hover', 4.5],
  ['Texto sobre destrutivo pressionado', '--cor-texto-sobre-destrutivo|--cor-destrutivo-pressionado', 4.5],
  ['Borda do botão destrutivo / cartão (S1)', '--cor-destrutivo-borda|--cor-superficie-1', 3],
  ['Texto sobre botão primário (Entrar)', '--cor-texto-sobre-primaria|--cor-primaria', 4.5],
  ['Botão-link / kicker sobre fundo', '--cor-primaria|--cor-fundo', 4.5],
  ['Botão-link / kicker sobre cartão (S1)', '--cor-primaria|--cor-superficie-1', 4.5],
  ['Inicial do avatar sobre primária suave', '--cor-primaria|--cor-primaria-suave', 4.5],
  ['Erro de campo / cartão (S1)', '--cor-erro|--cor-superficie-1', 4.5],
  ['Erro de campo / campo (S2)', '--cor-erro|--cor-superficie-2', 4.5],
  ['Título do alerta / fundo de erro', '--cor-erro|--cor-erro-fundo', 4.5],
  ['Texto do alerta / fundo de erro', '--cor-texto|--cor-erro-fundo', 4.5],
  ['Aviso / fundo de aviso', '--cor-aviso|--cor-aviso-fundo', 4.5],
  ['Texto do aviso / fundo de aviso', '--cor-texto|--cor-aviso-fundo', 4.5],
  ['Info / fundo de info', '--cor-info|--cor-info-fundo', 4.5],
  ['Texto do info / fundo de info', '--cor-texto|--cor-info-fundo', 4.5],
  ['Sucesso / fundo de sucesso', '--cor-sucesso|--cor-sucesso-fundo', 4.5],
  ['Texto do sucesso / fundo de sucesso', '--cor-texto|--cor-sucesso-fundo', 4.5],
  ['Anel de foco / fundo', '--cor-foco|--cor-fundo', 3],
  ['Anel de foco / cartão (S1)', '--cor-foco|--cor-superficie-1', 3],
  ['Borda do campo / campo (S2)', '--cor-borda-campo|--cor-superficie-2', 3],
  ['Borda do campo / cartão (S1)', '--cor-borda-campo|--cor-superficie-1', 3],
  ['Texto desabilitado / S2 (isento — WCAG 1.4.3)', '--cor-texto-desabilitado|--cor-superficie-2', 0],
  ['Divisor (linha) / cartão (isento — decorativo)', '--cor-linha|--cor-superficie-1', 0],
  ['Divisor forte (perigo/confirmar) / cartão (isento)', '--cor-linha-forte|--cor-superficie-1', 0],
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
const pares = { linhas: [], min_ui_escuro: 99, min_ui_claro: 99, min_texto: 99, min_texto_desc: '' };
for (const tema of ['escuro', 'claro']) {
  await page.evaluate((t) => {
    if (t === 'claro') document.documentElement.setAttribute('data-tema', 'claro');
    else document.documentElement.removeAttribute('data-tema');
  }, tema);
  const vals = await page.evaluate(MEDIR_TOKENS, PARES.map(([nome, tokens]) => ({ tokens })));
  PARES.forEach(([nome, tokens, limite], i) => {
    const r = ratioHex(vals[i].a, vals[i].b);
    let row = pares.linhas[i];
    if (!row) {
      row = pares.linhas[i] = { nome, tokens: tokens.replace('|', ' / '), limite, escuro: '', claro: '', ok: true, isento: limite === 0 };
    }
    row[tema] = fmt(r);
    if (limite === 0) { row.isento = true; return; }
    if (r < limite) row.ok = false;
    if (limite >= 4.5) {
      if (r < pares.min_texto) { pares.min_texto = r; pares.min_texto_desc = `${row.tokens} — ${fmt(r)}:1 no ${tema}`; }
    } else if (tema === 'escuro') pares.min_ui_escuro = Math.min(pares.min_ui_escuro, r);
    else pares.min_ui_claro = Math.min(pares.min_ui_claro, r);
  });
}
pares.min_ui_escuro = fmt(pares.min_ui_escuro);
pares.min_ui_claro = fmt(pares.min_ui_claro);
pares.min_texto = fmt(pares.min_texto);

/* 2 · varredura dos quadros nos 2 temas */
const ids = await page.$$eval('.fr', (els) => els.map((e) => ({
  id: e.id, tela: e.dataset.tela, estado: e.dataset.estado, vp: e.dataset.vp, ancora: e.dataset.ancora || null,
})));
const porTema = { escuro: [], claro: [] };
for (const tema of ['escuro', 'claro']) {
  await page.evaluate((t) => {
    document.querySelectorAll('.fr__tela').forEach((e) => e.setAttribute('data-tema', t));
    document.querySelectorAll('.fr').forEach((e) => e.setAttribute('data-tema', t));
    document.documentElement.removeAttribute('data-tema');
  }, tema);
  await page.waitForTimeout(60);
  const els = await page.$$('.fr');
  for (const el of els) {
    const id = await el.getAttribute('id');
    const r = await el.evaluate(MEDIR_QUADRO);
    if (r) porTema[tema].push({ id, ...r });
  }
}

const resumo = (lista) => {
  const textos = lista.flatMap((f) => f.textos);
  const isentos = lista.flatMap((f) => f.isentos);
  const ctrls = lista.flatMap((f) => f.controles);
  const minT = textos.reduce((m, t) => (t.ratio < m.ratio ? t : m), textos[0]);
  const falhasT = textos.filter((t) => t.ratio < 4.5);
  const falhasA = ctrls.filter((c) => c.w < 44 || c.h < 44);
  const falhas48 = ctrls.filter((c) => c.acao48 && c.h < 48);
  const overflow = lista.filter((f) => f.overflow > 1);
  return {
    nos_texto: textos.length,
    min_texto: `${fmt(minT.ratio)}:1`,
    min_texto_onde: `${minT.cls} — «${minT.txt}»`,
    falhas_texto: falhasT.length,
    falhas_texto_det: falhasT.slice(0, 8).map((t) => `${t.cls} «${t.txt}» ${fmt(t.ratio)}:1 (${t.fg} / ${t.bg})`),
    isentos_texto: isentos.length,
    min_isento: isentos.length ? `${fmt(isentos.reduce((m, t) => Math.min(m, t.ratio), 99))}:1` : null,
    isentos_menores: isentos.sort((a, b) => a.ratio - b.ratio).slice(0, 6).map((t) => `${t.cls} «${t.txt}» ${fmt(t.ratio)}:1 (${t.fg} / ${t.bg})`),
    controles: ctrls.length,
    min_alvo: Math.min(...ctrls.map((c) => Math.min(c.w, c.h))),
    min_alvo_onde: (() => { const c = ctrls.reduce((m, x) => (Math.min(x.w, x.h) < Math.min(m.w, m.h) ? x : m), ctrls[0]); return `${c.tag}.${c.cls} «${c.txt}» ${c.w}×${c.h}`; })(),
    falhas_alvo: falhasA.length,
    falhas_alvo_det: falhasA.slice(0, 8).map((c) => `${c.tag}.${c.cls} «${c.txt}» ${c.w}×${c.h}`),
    falhas_48: falhas48.length,
    falhas_48_det: falhas48.slice(0, 8).map((c) => `${c.tag}.${c.cls} «${c.txt}» h=${c.h}`),
    overflow: overflow.length,
    overflow_det: overflow.slice(0, 8).map((f) => `${f.id} (+${f.overflow}px)`),
  };
};
const temaOut = { escuro: resumo(porTema.escuro), claro: resumo(porTema.claro) };

/* 2b · molduras de componente (.cat-est, §2 do catálogo) — cada uma no seu tema */
await page.evaluate(() => document.querySelectorAll('.fr__tela').forEach((e) => e.setAttribute('data-tema', 'escuro')));
await page.waitForTimeout(60);
const espec = await page.evaluate(() => {
  const parse = (c) => { const m = String(c).match(/rgba?\(([^)]+)\)/); if (!m) return null; const q = m[1].split(',').map(Number); return { r: q[0], g: q[1], b: q[2], a: q.length > 3 ? q[3] : 1 }; };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const bgDe = (el) => { let e = el; while (e && e !== document.documentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0.99) return c; e = e.parentElement; } return parse(getComputedStyle(document.body).backgroundColor); };
  const out = { total: 0, textos: 0, min: 99, minOnde: '', falhas: [], controles: 0, minAlvo: 99, falhasAlvo: [] };
  document.querySelectorAll('.cat-est').forEach((est) => {
    out.total += 1;
    const tema = est.getAttribute('data-tema');
    const w = document.createTreeWalker(est, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const t = (n.nodeValue || '').trim(); if (!t) continue;
      const el = n.parentElement; if (!el || el.closest('.cat-est > span, script, style, svg, [hidden]')) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.display === 'none' || !el.getClientRects().length) continue;
      if (el.closest('[disabled],[aria-disabled="true"],.is-desabilitado,.is-carregando,.ms-esqueleto')) continue;
      const fg = parse(cs.color), bg = bgDe(el); if (!fg || !bg) continue;
      const r = ratio(fg, bg); out.textos += 1;
      if (r < out.min) { out.min = r; out.minOnde = `${tema} · ${(el.className || el.tagName).toString().slice(0, 40)} — «${t.slice(0, 40)}»`; }
      if (r < 4.5) out.falhas.push(`${tema} · ${(el.className || el.tagName).toString().slice(0, 32)} «${t.slice(0, 36)}» ${r.toFixed(2)}:1`);
    }
    est.querySelectorAll('a, button, input, select').forEach((el) => {
      if (!el.getClientRects().length || el.closest('[hidden]')) return;
      const rect = el.getBoundingClientRect();
      out.controles += 1;
      const lado = Math.min(rect.width, rect.height);
      if (lado < out.minAlvo) out.minAlvo = lado;
      if (rect.width < 44 || rect.height < 44) out.falhasAlvo.push(`${tema} · ${el.tagName.toLowerCase()}.${(el.className || '').toString().slice(0, 32)} ${Math.round(rect.width)}×${Math.round(rect.height)}`);
    });
  });
  out.min = Number(out.min.toFixed(2)); out.minAlvo = Math.round(out.minAlvo);
  return out;
});

/* 3 · dobra e rolagem (tema escuro, 360) */
const escuro = porTema.escuro;
const r360 = escuro.filter((f) => ids.find((i) => i.id === f.id)?.vp === '360');
const dobra = [];
const alvoDobra = [
  ['SC-01', 'padrao', 'h1 + identidade + [Trocar senha] < 400 px'],
  ['SC-02', 'padrao', 'h1 + intro + h2 «O que é apagado» + 1º item < 400 px; destrutivo fora da dobra (topo em 2447 px)'],
  ['SC-03', 'email', 'h1 + corpo + [Entrar] < 400 px'],
];
for (const [tela, estado, obs] of alvoDobra) {
  const f = r360.find((x) => ids.find((i) => i.id === x.id)?.tela === tela && ids.find((i) => i.id === x.id)?.estado === estado && !ids.find((i) => i.id === x.id)?.ancora);
  if (!f) continue;
  const bloco = tela === 'SC-02' ? (f.primeiroH2 ?? '—') : (f.primeiraAcao ?? '—');
  dobra.push({ tela: `${tela} · ${estado}`, h1: f.h1, acao: bloco, obs });
}
const fSc02 = r360.find((x) => { const m = ids.find((i) => i.id === x.id); return m.tela === 'SC-02' && m.estado === 'padrao' && !m.ancora; });
if (fSc02) dobra.push({ tela: 'SC-02 · destrutivo', h1: fSc02.h1, acao: fSc02.destrutivo ?? '—', obs: 'topo do botão [Excluir minha conta] no 360 — abaixo de 800 px (exige rolar, por desenho)' });

const rolagem = r360.map((f) => ({
  id: f.id, altura: f.altura, quadro: 800, rola: f.altura > 800,
}));

/* 4 · foco / DOM nas telas standalone */
const foco = { resumo: '' };
{
  const p2 = await browser.newPage({ viewport: { width: 360, height: 800 } });
  const telaUrl = pathToFileURL(path.join(RAIZ, 'telas', 'conta-excluir.html')).href;
  await p2.goto(telaUrl, { waitUntil: 'load' });
  await p2.waitForTimeout(150);
  const info = await p2.evaluate(() => {
    const a = document.activeElement;
    const h1 = document.querySelector('h1');
    const ordem = [];
    const focaveis = document.querySelectorAll('a[href], button, input, select, [tabindex]:not([tabindex="-1"])');
    focaveis.forEach((el) => ordem.push((el.id || el.className || el.tagName).toString().slice(0, 34)));
    return {
      ativo: a === h1 ? 'h1' : (a.id || a.tagName),
      h1Top: Math.round(h1.getBoundingClientRect().top),
      ordem,
      autofocus: document.querySelectorAll('[autofocus]').length,
      senhaType: document.getElementById('f-senha')?.getAttribute('type'),
      senhaAc: document.getElementById('f-senha')?.getAttribute('autocomplete'),
      excluirAc: document.getElementById('f-excluir')?.getAttribute('autocapitalize'),
      faltaRole: document.querySelector('.ms-falta')?.getAttribute('role'),
      alerts: document.querySelectorAll('[role="alert"]').length,
      dialogos: document.querySelectorAll('[role="dialog"],[aria-modal]').length,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  });
  // validação viva: EXCLUIR minúsculo + senha + select → botão libera
  await p2.fill('#f-senha', 'mesa longa 24');
  await p2.fill('#f-excluir', 'excluir');
  await p2.selectOption('#sel-m1', { index: 1 });
  const est1 = await p2.evaluate(() => ({
    falta: document.querySelector('.ms-falta').textContent,
    disabled: document.querySelector('.ms-confirmar .ms-btn--destrutivo').disabled,
  }));
  await p2.fill('#f-excluir', 'EXCLUIRX');
  const est2 = await p2.evaluate(() => ({
    falta: document.querySelector('.ms-falta').textContent,
    disabled: document.querySelector('.ms-confirmar .ms-btn--destrutivo').disabled,
  }));
  await p2.fill('#f-excluir', 'excluir ');
  const est3 = await p2.evaluate(() => ({
    falta: document.querySelector('.ms-falta').textContent,
    disabled: document.querySelector('.ms-confirmar .ms-btn--destrutivo').disabled,
  }));
  // diálogo (C39): foco inicial em Cancelar + Esc
  const p3 = await browser.newPage({ viewport: { width: 360, height: 800 } });
  await p3.goto(pathToFileURL(path.join(RAIZ, 'telas', 'dialogo-excluir.html')).href, { waitUntil: 'load' });
  await p3.click('#abrir');
  await p3.waitForTimeout(120);
  const dlg = await p3.evaluate(() => {
    const d = document.getElementById('dlg');
    const a = document.activeElement;
    return { aberto: d.open, ativo: (a.textContent || '').trim(), modal: d.matches(':modal'), autofocus: d.querySelectorAll('[autofocus]').length };
  });
  await p3.keyboard.press('Escape');
  await p3.waitForTimeout(120);
  const dlgFechou = await p3.evaluate(() => ({ aberto: document.getElementById('dlg').open, ativo: document.activeElement.id }));
  await p3.click('#abrir');
  await p3.fill('#d-senha', 'mesa longa 24');
  await p3.fill('#d-excluir', 'EXCLUIR');
  const dlgBtn = await p3.evaluate(() => document.getElementById('d-confirmar').disabled);
  foco.resumo = `telas/conta-excluir.html: activeElement=${info.ativo} · h1 top=${info.h1Top}px · autofocus=${info.autofocus} · type=${info.senhaType} · autocomplete=${info.senhaAc} · autocapitalize=${info.excluirAc} · falta role=${info.faltaRole} · role=alert=${info.alerts} · role=dialog=${info.dialogos} · overflow=${info.overflow}px · «excluir»(minúsculo)+senha+select → falta="${est1.falta}" disabled=${est1.disabled} · «EXCLUIRX» → disabled=${est2.disabled} · «excluir » → disabled=${est3.disabled} · diálogo: aberto=${dlg.aberto} :modal=${dlg.modal} foco inicial=«${dlg.ativo}» · Esc fechou=${!dlgFechou.aberto} foco voltou=${dlgFechou.ativo} · senha+EXCLUIR → botão disabled=${dlgBtn}`;
  foco.ordem = info.ordem;
  await p2.close();
  await p3.close();
}

/* 5 · screenshots 1:1 (elemento .fr__palco) */
await page.evaluate(() => {
  document.querySelectorAll('.fr__tela').forEach((e) => e.setAttribute('data-tema', 'escuro'));
  document.querySelectorAll('.fr').forEach((e) => e.setAttribute('data-tema', 'escuro'));
  document.documentElement.removeAttribute('data-tema');
});
await page.waitForTimeout(80);
/* para o print 1:1 o quadro precisa de largura real (o catálogo limita a 1240 px e
   recortaria o quadro de 1280): solta a largura só durante as capturas */
await page.addStyleTag({ content: '.cat-wrap{max-width:none!important} .fr__palco{overflow:visible!important;border:0!important;border-radius:0!important} .fr__moldura{border-radius:0!important} .cat-grade--desk{grid-template-columns:1280px!important}' });
const prints = [];
async function shot(id, nome, tema = 'escuro') {
  await page.evaluate(([id, tema]) => {
    const fr = document.getElementById(id);
    fr.querySelector('.fr__tela').setAttribute('data-tema', tema);
    fr.setAttribute('data-tema', tema);
    fr.scrollIntoView({ block: 'center' });
  }, [id, tema]);
  await page.waitForTimeout(60);
  const loc = page.locator(`#${id} .fr__moldura`);
  const dest = path.join(PRINTS, nome);
  await loc.screenshot({ path: dest });
  prints.push(nome);
}
const listaShots = [
  ['fr-sc-01-padrao-360', 'sc-01-padrao-360--escuro.png', 'escuro'],
  ['fr-sc-01-padrao-360', 'sc-01-padrao-360--claro.png', 'claro'],
  ['fr-sc-01-padrao-1280', 'sc-01-padrao-1280--escuro.png', 'escuro'],
  ['fr-sc-01-erro-360', 'sc-01-erro-carga-360--escuro.png', 'escuro'],
  ['fr-sc-02-padrao-360', 'sc-02-topo-360--escuro.png', 'escuro'],
  ['fr-sc-02-padrao-360', 'sc-02-topo-360--claro.png', 'claro'],
  ['fr-sc-02-padrao-360-conf', 'sc-02-falta-360--escuro.png', 'escuro'],
  ['fr-sc-02-pronto-360-conf', 'sc-02-pronto-360--escuro.png', 'escuro'],
  ['fr-sc-02-senha-errada-360-conf', 'sc-02-senha-errada-360--escuro.png', 'escuro'],
  ['fr-sc-02-409-360-conf', 'sc-02-409-360--escuro.png', 'escuro'],
  ['fr-sc-02-enviando-360-conf', 'sc-02-enviando-360--escuro.png', 'escuro'],
  ['fr-sc-02-padrao-1280', 'sc-02-topo-1280--escuro.png', 'escuro'],
  ['fr-sc-02-padrao-1280-conf', 'sc-02-falta-1280--escuro.png', 'escuro'],
  ['fr-sc-02-409-1280-conf', 'sc-02-409-1280--claro.png', 'claro'],
  ['fr-sc-03-email-360', 'sc-03-email-360--escuro.png', 'escuro'],
  ['fr-sc-03-email-360', 'sc-03-email-360--claro.png', 'claro'],
  ['fr-sc-03-sem-email-1280', 'sc-03-sem-email-1280--escuro.png', 'escuro'],
  ['fr-d-campanhas-padrao-360', 'delta-campanhas-360--escuro.png', 'escuro'],
  ['fr-d-ajuda-padrao-360', 'delta-ajuda-360--claro.png', 'claro'],
];
for (const [id, nome, tema] of listaShots) {
  const existe = await page.$(`#${id}`);
  if (!existe) { console.error('frame ausente:', id); continue; }
  await shot(id, nome, tema);
}

/* 6 · JSON */
const out = {
  gerado: new Date().toISOString(),
  quadros: ids.length,
  viewports: { '360': ids.filter((i) => i.vp === '360').length, '1280': ids.filter((i) => i.vp === '1280').length },
  tema: temaOut,
  espec,
  pares: { ...pares, linhas: pares.linhas.map((r) => ({ ...r, ok: r.isento ? true : r.ok })) },
  dobra,
  rolagem,
  foco,
  por_quadro: Object.fromEntries(Object.entries(porTema).map(([t, l]) => [t, l.map((f) => ({
    id: f.id, altura: f.altura, overflow: f.overflow, alerts: f.alerts, status: f.status, busy: f.busy,
    h1: f.h1, primeiraAcao: f.primeiraAcao, destrutivo: f.destrutivo, controles: f.controles.length,
    min_texto: f.textos.length ? n1(f.textos.reduce((m, x) => Math.min(m, x.ratio), 99)) : null,
  }))])),
  prints,
};
fs.writeFileSync(path.join(PRINTS, 'medicoes.json'), JSON.stringify(out, null, 1), 'utf-8');

console.log(JSON.stringify({
  quadros: out.quadros,
  escuro: temaOut.escuro,
  claro: temaOut.claro,
  pares_min: { texto: pares.min_texto, ui_escuro: pares.min_ui_escuro, ui_claro: pares.min_ui_claro },
  dobra,
  espec,
  foco: foco.resumo,
  prints: prints.length,
}, null, 1));

await browser.close();
