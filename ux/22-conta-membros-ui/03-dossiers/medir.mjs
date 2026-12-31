#!/usr/bin/env node
/* 22 · Sua conta · Membros · sessão expirada · cartão OG — medição (Chromium headless/Playwright)
 *
 *   node ux/22-conta-membros-ui/03-dossiers/medir.mjs
 *
 * Mede, nos 112 quadros do catálogo e nos 2 temas:
 *   · contraste de cada nó de texto visível (cor computada × fundo efetivo)
 *   · alvo (retângulo) de cada controle; ações .ms-btn--48 ≥ 48; checkbox = o <label>
 *   · rolagem horizontal por quadro (scrollWidth > clientWidth) e altura real
 *   · dobra (topo do h1, 1ª ação, 1ª linha) e ordem/estado nas telas standalone
 *   · cartão OG: exporta og/mestral-rpg-1200x630.png e confere o contrato de M1 §8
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
                groups: tela.querySelectorAll('[role="group"]').length,
                h1: null, primeiraAcao: null, destrutivo: null, altura: tela.scrollHeight };

  const topoPagina = (el) => el.getBoundingClientRect().top - tela.getBoundingClientRect().top + tela.scrollTop;
  const h1 = tela.querySelector('h1');
  if (h1) res.h1 = Math.round(topoPagina(h1));
  const acoes = Array.from(tela.querySelectorAll('.ms-btn, .ms-btn-google, .ms-btn-link'))
    .filter((e) => e.getClientRects().length && !e.closest('.ms-cab, .ms-auth-topo, .ms-auth__rodape, .ms-memb-conf, .ms-conta__rodape'));
  if (acoes.length) res.primeiraAcao = Math.round(topoPagina(acoes[0]));
  const dest = tela.querySelector('.ms-btn--destrutivo');
  if (dest) res.destrutivo = Math.round(topoPagina(dest));
  const l1 = tela.querySelector('.ms-membro');
  if (l1) res.primeiraLinha = Math.round(topoPagina(l1));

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

  /* controles — checkbox = o <label> inteiro (C3 [DS]: input real 1×1 + marca decorativa) */
  tela.querySelectorAll('a, button, input, select, label.ms-conf-check').forEach((el) => {
    if (el.closest('.ms-sr, [hidden]')) return;
    if (el.matches('input.ms-conf-check__entrada, input.ms-caixa__entrada')) return;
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
  ['Texto principal / superfície 2 (S2)', '--cor-texto|--cor-superficie-2', 4.5],
  ['Texto secundário / fundo', '--cor-texto-2|--cor-fundo', 4.5],
  ['Texto secundário / cartão (S1)', '--cor-texto-2|--cor-superficie-1', 4.5],
  ['Texto secundário / S2 (confirmação de transferir)', '--cor-texto-2|--cor-superficie-2', 4.5],
  ['Texto terciário (nota) / fundo', '--cor-texto-3|--cor-fundo', 4.5],
  ['Texto terciário (nota) / cartão (S1)', '--cor-texto-3|--cor-superficie-1', 4.5],
  ['Placeholder / campo (S2)', '--cor-texto-3|--cor-superficie-2', 4.5],
  ['Kicker / fundo', '--cor-primaria|--cor-fundo', 4.5],
  ['Kicker / cartão (S1)', '--cor-primaria|--cor-superficie-1', 4.5],
  ['Texto sobre botão primário', '--cor-texto-sobre-primaria|--cor-primaria', 4.5],
  ['Texto sobre primária em hover', '--cor-texto-sobre-primaria|--cor-primaria-hover', 4.5],
  ['Texto sobre destrutivo', '--cor-texto-sobre-destrutivo|--cor-destrutivo', 4.5],
  ['Texto sobre destrutivo em hover', '--cor-texto-sobre-destrutivo|--cor-destrutivo-hover', 4.5],
  ['[Remover] contorno: texto/borda / cartão (S1)', '--cor-destrutivo-borda|--cor-superficie-1', 4.5],
  ['[Remover] contorno: texto/borda / fundo', '--cor-destrutivo-borda|--cor-fundo', 4.5],
  ['[Remover] contorno em hover / erro-fundo', '--cor-destrutivo-borda|--cor-erro-fundo', 4.5],
  ['Selo Mestre: texto / primária-suave', '--cor-primaria|--cor-primaria-suave', 4.5],
  ['Selo Mestre: borda / primária-suave', '--cor-primaria|--cor-primaria-suave', 3],
  ['Selo Jogador: texto / cartão (S1)', '--cor-texto-2|--cor-superficie-1', 4.5],
  ['Confirmação destrutiva: texto / erro-fundo', '--cor-texto|--cor-erro-fundo', 4.5],
  ['Confirmação de transferir: texto / S2', '--cor-texto|--cor-superficie-2', 4.5],
  ['Checkbox: marca / S1', '--cor-primaria|--cor-superficie-1', 3],
  ['Checkbox: borda da marca / S1', '--cor-borda-campo|--cor-superficie-1', 3],
  ['Aviso de sessão: título / info-fundo', '--cor-info|--cor-info-fundo', 4.5],
  ['Aviso de sessão: corpo / info-fundo', '--cor-texto|--cor-info-fundo', 4.5],
  ['Banner de sucesso: corpo / sucesso-fundo', '--cor-texto|--cor-sucesso-fundo', 4.5],
  ['Banner de erro: título / erro-fundo', '--cor-erro|--cor-erro-fundo', 4.5],
  ['Banner de aviso: título / aviso-fundo', '--cor-aviso|--cor-aviso-fundo', 4.5],
  ['Borda do campo / campo (S2)', '--cor-borda-campo|--cor-superficie-2', 3],
  ['Borda de painel (linha-forte) / cartão (S1)', '--cor-linha-forte|--cor-superficie-1', 3],
  ['Anel de foco / fundo', '--cor-foco|--cor-fundo', 3],
  ['Anel de foco / cartão (S1)', '--cor-foco|--cor-superficie-1', 3],
  ['Texto desabilitado / S2 (isento — WCAG 1.4.3)', '--cor-texto-desabilitado|--cor-superficie-2', 0],
  ['Divisor (linha) / cartão (isento — decorativo)', '--cor-linha|--cor-superficie-1', 0],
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
const lumRgb = ({ r, g, b }) => {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratioRgb = (a, b) => { const l1 = lumRgb(a), l2 = lumRgb(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };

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
  id: e.id, tela: e.dataset.tela, estado: e.dataset.estado, vp: e.dataset.vp,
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
    falhas_texto_det: falhasT.slice(0, 14).map((t) => `${t.cls} «${t.txt}» ${fmt(t.ratio)}:1 (${t.fg} / ${t.bg})`),
    isentos_texto: isentos.length,
    min_isento: isentos.length ? `${fmt(isentos.reduce((m, t) => Math.min(m, t.ratio), 99))}:1` : null,
    controles: ctrls.length,
    min_alvo: Math.min(...ctrls.map((c) => Math.min(c.w, c.h))),
    min_alvo_onde: (() => { const c = ctrls.reduce((m, x) => (Math.min(x.w, x.h) < Math.min(m.w, m.h) ? x : m), ctrls[0]); return `${c.tag}.${c.cls} «${c.txt}» ${c.w}×${c.h}`; })(),
    falhas_alvo: falhasA.length,
    falhas_alvo_det: falhasA.slice(0, 14).map((c) => `${c.tag}.${c.cls} «${c.txt}» ${c.w}×${c.h}`),
    falhas_48: falhas48.length,
    falhas_48_det: falhas48.slice(0, 10).map((c) => `${c.tag}.${c.cls} «${c.txt}» h=${c.h}`),
    overflow: overflow.length,
    overflow_det: overflow.slice(0, 10).map((f) => `${f.id} (+${f.overflow}px)`),
  };
};
const temaOut = { escuro: resumo(porTema.escuro), claro: resumo(porTema.claro) };

/* 2b · molduras de componente (.cat-est, §2 do catálogo) */
await page.evaluate(() => {
  document.querySelectorAll('.fr__tela').forEach((e) => e.setAttribute('data-tema', 'escuro'));
  document.querySelectorAll('.fr').forEach((e) => e.setAttribute('data-tema', 'escuro'));
  document.querySelectorAll('.cat-est').forEach((e) => { if (e.closest('#c65')) e.setAttribute('data-tema', 'escuro'); });
});
await page.waitForTimeout(60);
const espec = await page.evaluate(() => {
  const parse = (c) => { const m = String(c).match(/rgba?\(([^)]+)\)/); if (!m) return null; const q = m[1].split(',').map(Number); return { r: q[0], g: q[1], b: q[2], a: q.length > 3 ? q[3] : 1 }; };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const bgDe = (el) => { let e = el; while (e && e !== document.documentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0.99) return c; e = e.parentElement; } return parse(getComputedStyle(document.body).backgroundColor); };
  const out = { total: 0, textos: 0, min: 99, minOnde: '', falhas: [], controles: 0, minAlvo: 99, falhasAlvo: [] };
  document.querySelectorAll('.cat-est').forEach((est) => {
    if (est.closest('#c65')) return; /* OG tem tabela própria */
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
    est.querySelectorAll('a, button, input, select, label.ms-conf-check').forEach((el) => {
      if (el.matches('input.ms-conf-check__entrada')) return;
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

/* 3 · dobra e rolagem (360, tema escuro) */
const escuro = porTema.escuro;
const r360 = escuro.filter((f) => ids.find((i) => i.id === f.id)?.vp === '360');
const dobra = [];
const alvoDobra = [
  ['CM-01', 'padrao', 'h1 + e-mail + «Como você entra» acima da dobra; perigo abaixo'],
  ['CM-01', 'so-google', 'h1 + e-mail; [Definir senha] no bloco Senha'],
  ['CM-01', 'sair-fila', 'confirmação inline no bloco Sair'],
  ['CM-01', 'erro', 'alerta + [Tentar de novo]'],
  ['CM-02', 'padrao', 'h1 + campo + [Salvar senha]'],
  ['CM-03', 'padrao', 'h1 + 1ª linha + ações na linha do jogador'],
  ['CM-03', 'confirmar-remover', 'grupo inline na linha da Marina (foco em Cancelar)'],
  ['CM-03', 'confirmar-transferir', 'painel inline de transferir'],
  ['CM-03', 'mestre-unico', 'vazio (convite) + bloco Sair da mesa + [Abrir Ajustes]'],
  ['CM-03', 'carregando', 'esqueleto 5 linhas'],
  ['CM-04', 'padrao', 'h1 + lista somente leitura'],
  ['CM-04', 'confirmando', 'confirmação inline de sair'],
  ['CM-05', 'padrao', 'h1 + aviso (role=status) + Google'],
  ['CM-05', 'credencial', '401 do login = erro de campo, sem aviso de sessão'],
];
for (const [tela, estado, obs] of alvoDobra) {
  const f = r360.find((x) => { const m = ids.find((i) => i.id === x.id); return m.tela === tela && m.estado === estado; });
  if (!f) continue;
  dobra.push({ tela: `${tela} · ${estado}`, h1: f.h1, acao: f.primeiraAcao ?? '—', obs });
}
const rolagem = r360.map((f) => ({ id: f.id, altura: f.altura, quadro: 800, rola: f.altura > 800 }));
const r1280 = escuro.filter((f) => ids.find((i) => i.id === f.id)?.vp === '1280');
const dobra1280 = r1280.map((f) => ({
  id: f.id, h1: f.h1, acao: f.primeiraAcao, linha1: f.primeiraLinha ?? null, altura: f.altura, cabe: f.altura <= 720,
}));

/* 4 · foco / interação nas telas standalone */
const foco = { resumo: '', ordem: [], passos: [] };
{
  const p2 = await browser.newPage({ viewport: { width: 360, height: 800 } });
  /* 4.1 conta */
  await p2.goto(pathToFileURL(path.join(RAIZ, 'telas', 'conta.html')).href, { waitUntil: 'load' });
  await p2.waitForTimeout(150);
  const c0 = await p2.evaluate(() => {
    const a = document.activeElement; const h1 = document.querySelector('h1');
    return {
      ativo: a === h1 ? 'h1' : (a.id || a.tagName),
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      altura: document.documentElement.scrollHeight,
      emailTag: document.querySelector('.ms-conta__email')?.tagName,
      inputs: document.querySelectorAll('input').length,
      h1Top: Math.round(h1.getBoundingClientRect().top),
    };
  });
  await p2.click('[data-acao="sair-conta"]');
  await p2.waitForTimeout(60);
  const c1 = await p2.evaluate(() => {
    const g = document.querySelector('.ms-memb-conf');
    const a = document.activeElement;
    return { grupo: !!g, role: g?.getAttribute('role') || '', label: g?.getAttribute('aria-labelledby') || '', ativo: (a.textContent || '').trim() };
  });
  await p2.keyboard.press('Escape');
  await p2.waitForTimeout(60);
  const c2 = await p2.evaluate(() => ({
    grupo: !!document.querySelector('.ms-memb-conf:not([hidden])') && !document.querySelector('.ms-memb-conf').closest('[hidden]'),
    ativo: (document.activeElement.textContent || '').trim().slice(0, 24),
  }));

  /* 4.2 membros-mestre */
  await p2.goto(pathToFileURL(path.join(RAIZ, 'telas', 'membros-mestre.html')).href, { waitUntil: 'load' });
  await p2.waitForTimeout(150);
  const m0 = await p2.evaluate(() => {
    const a = document.activeElement; const h1 = document.querySelector('h1');
    const ordem = [];
    document.querySelectorAll('a[href], button, input, select, summary, [tabindex]:not([tabindex="-1"])')
      .forEach((el) => { if (el.getClientRects().length) ordem.push((el.getAttribute('aria-label') || el.className || el.tagName).toString().slice(0, 34)); });
    return { ativo: a === h1 ? 'h1' : (a.id || a.tagName), ordem, linhas: document.querySelectorAll('.ms-membro').length,
             overflow: document.documentElement.scrollWidth - window.innerWidth };
  });
  await p2.click('[data-membro="marina"][data-acao="remover"]');
  await p2.waitForTimeout(60);
  const m1 = await p2.evaluate(() => {
    const g = document.querySelector('.ms-membro[data-membro="marina"] .ms-memb-conf');
    const a = document.activeElement;
    return { grupo: !!g, role: g?.getAttribute('role') || '', label: g?.querySelector('h3')?.textContent || '', ativo: (a.textContent || '').trim() };
  });
  await p2.keyboard.press('Escape');
  await p2.waitForTimeout(60);
  const m2 = await p2.evaluate(() => ({
    grupo: !!document.querySelector('.ms-memb-conf'),
    ativo: (document.activeElement.getAttribute('aria-label') || document.activeElement.textContent || '').trim().slice(0, 40),
  }));
  await p2.click('[data-membro="marina"][data-acao="remover"]');
  await p2.waitForTimeout(50);
  await p2.click('.ms-memb-conf [data-acao="confirmar-remover"]');
  await p2.waitForTimeout(900);
  const m3 = await p2.evaluate(() => {
    const a = document.activeElement;
    return { linhas: document.querySelectorAll('.ms-membro').length, status: document.querySelector('.ms-alerta--sucesso')?.textContent.replace(/\s+/g, ' ').trim() || '',
             ativo: a.tagName === 'H1' ? 'h1' : (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 30),
             marina: !!document.querySelector('.ms-membro[data-membro="marina"]') };
  });
  await p2.click('[data-membro="bia"][data-acao="transferir"]');
  await p2.waitForTimeout(60);
  const m4 = await p2.evaluate(() => {
    const g = document.querySelector('.ms-membro[data-membro="bia"] .ms-memb-conf');
    const a = document.activeElement;
    const chk = g?.querySelector('input[type="checkbox"]');
    const lbl = g?.querySelector('label.ms-conf-check');
    return { grupo: !!g, role: g?.getAttribute('role') || '', titulo: g?.querySelector('h3')?.textContent || '', ativo: (a.textContent || '').trim(),
             checkbox: !!chk, alvoLabel: lbl ? Math.round(lbl.getBoundingClientRect().height) : 0,
             ariaDesc: chk?.getAttribute('aria-describedby') || '',
             ajuda: (chk ? document.getElementById(chk.getAttribute('aria-describedby'))?.textContent || '' : '') };
  });
  /* REV7-06 (FIX7): sequência de Tab do painel de transferir (MC-24) — exercitada, não só afirmada */
  const rotuloFoco = () => p2.evaluate(() => {
    const a = document.activeElement; if (!a) return '?';
    if (a.id === 'chk-sair-vivo') return 'checkbox';
    return (a.getAttribute('data-acao') || a.textContent || a.tagName).trim();
  });
  const t1 = await rotuloFoco();                       /* esperado: cancelar */
  await p2.keyboard.press('Tab'); await p2.waitForTimeout(40);
  const t2 = await rotuloFoco();                       /* esperado: confirmar-transferir */
  await p2.keyboard.press('Shift+Tab'); await p2.waitForTimeout(40);
  const t3 = await rotuloFoco();                       /* esperado: cancelar */
  await p2.keyboard.press('Shift+Tab'); await p2.waitForTimeout(40);
  const t4 = await rotuloFoco();                       /* esperado: checkbox */
  await p2.keyboard.press('Tab'); await p2.waitForTimeout(40);
  const t5 = await rotuloFoco();                       /* esperado: cancelar */
  const tabSeq = { inicial: t1, tab1: t2, shiftTab1: t3, shiftTab2: t4, tab2: t5,
                   ok: t1 === 'cancelar' && t2 === 'confirmar-transferir' && t3 === 'cancelar' && t4 === 'checkbox' && t5 === 'cancelar' };
  await p2.click('.ms-memb-conf [data-acao="confirmar-transferir"]');
  await p2.waitForTimeout(900);
  const m5 = await p2.evaluate(() => ({
    status: document.querySelector('.ms-alerta--sucesso')?.textContent.replace(/\s+/g, ' ').trim() || '',
    acoesRestantes: document.querySelectorAll('.ms-membro__acoes').length,
    subabas: document.querySelector('[role="tablist"]')?.offsetParent !== null,
    seloBia: document.querySelector('.ms-membro[data-membro="bia"] .ms-papel')?.textContent || '',
    papelEu: document.querySelector('.ms-cab__titulo small')?.textContent || '',
  }));

  /* 4.3 membros-jogador */
  await p2.goto(pathToFileURL(path.join(RAIZ, 'telas', 'membros-jogador.html')).href, { waitUntil: 'load' });
  await p2.waitForTimeout(150);
  const j0 = await p2.evaluate(() => ({ ativo: document.activeElement.tagName === 'H1' ? 'h1' : document.activeElement.tagName,
    botoesLinha: document.querySelectorAll('.ms-membro__acoes').length, subabas: !!document.querySelector('[role="tablist"]'),
    overflow: document.documentElement.scrollWidth - window.innerWidth }));
  await p2.click('[data-acao="sair-campanha"]');
  await p2.waitForTimeout(60);
  const j1 = await p2.evaluate(() => {
    const g = document.querySelector('.ms-memb-conf'); const a = document.activeElement;
    return { grupo: !!g, role: g?.getAttribute('role') || '', titulo: g?.querySelector('h3')?.textContent || '', ativo: (a.textContent || '').trim() };
  });
  await p2.keyboard.press('Escape');
  await p2.waitForTimeout(60);
  const j2 = await p2.evaluate(() => ({ grupo: !!document.querySelector('.ms-memb-conf'),
    ativo: (document.activeElement.textContent || '').trim().slice(0, 24) }));
  await p2.click('[data-acao="sair-campanha"]');
  await p2.waitForTimeout(50);
  await p2.click('[data-acao="confirmar-sair-campanha"]');
  await p2.waitForTimeout(900);
  const j3 = await p2.evaluate(() => ({ status: document.querySelector('.ms-alerta--sucesso')?.textContent.replace(/\s+/g, ' ').trim() || '',
    ativo: document.activeElement.tagName === 'H1' ? 'h1' : document.activeElement.tagName }));

  /* 4.4 definir-senha */
  await p2.goto(pathToFileURL(path.join(RAIZ, 'telas', 'conta-definir-senha.html')).href, { waitUntil: 'load' });
  await p2.waitForTimeout(150);
  const d0 = await p2.evaluate(() => ({ ativo: document.activeElement.tagName === 'H1' ? 'h1' : document.activeElement.tagName,
    overflow: document.documentElement.scrollWidth - window.innerWidth, altura: document.documentElement.scrollHeight }));
  await p2.click('.ms-auth__form button[type="submit"]');
  await p2.waitForTimeout(80);
  const d1 = await p2.evaluate(() => ({ erro: document.querySelector('.ms-campo__erro')?.textContent || '',
    invalido: document.querySelector('.ms-campo__entrada')?.getAttribute('aria-invalid'), ativo: document.activeElement.id }));
  await p2.fill('.ms-campo__entrada', 'curta');
  await p2.click('.ms-auth__form button[type="submit"]');
  await p2.waitForTimeout(80);
  const d2 = await p2.evaluate(() => ({ erro: document.querySelector('.ms-campo__erro')?.textContent || '', ativo: document.activeElement.id }));
  await p2.fill('.ms-campo__entrada', 'uma frase bem longa de senha');
  await p2.click('.ms-auth__form button[type="submit"]');
  await p2.waitForTimeout(80);
  const d3 = await p2.evaluate(() => ({ busy: document.querySelector('.ms-auth__form')?.getAttribute('aria-busy'),
    botao: document.querySelector('.ms-auth__form button[type="submit"]')?.textContent.trim() }));
  await p2.waitForTimeout(900);
  const d4 = await p2.evaluate(() => ({ status: document.querySelector('.ms-alerta--sucesso')?.textContent.replace(/\s+/g, ' ').trim() || '',
    ativo: document.activeElement.tagName === 'H1' ? 'h1' : document.activeElement.tagName,
    formVisivel: !!document.querySelector('.ms-auth__form:not([hidden])') }));

  /* 4.5 entrar-sessao */
  await p2.goto(pathToFileURL(path.join(RAIZ, 'telas', 'entrar-sessao.html')).href, { waitUntil: 'load' });
  await p2.waitForTimeout(150);
  const s0 = await p2.evaluate(() => {
    const a = document.activeElement; const h1 = document.querySelector('h1');
    const av = document.querySelector('.ms-sessao-aviso');
    return { ativo: a === h1 ? 'h1' : a.id, avisoRole: av?.getAttribute('role') || '', aviso: av?.textContent.replace(/\s+/g, ' ').trim() || '',
      alerts: document.querySelectorAll('[role="alert"]').length, overflow: document.documentElement.scrollWidth - window.innerWidth,
      altura: document.documentElement.scrollHeight };
  });

  foco.resumo =
    `conta.html: ativo=${c0.ativo} · e-mail=${c0.emailTag} · inputs=${c0.inputs} (só a busca do navegador? não: 0 na tela) · ` +
    `overflow=${c0.overflow}px · [Sair] → role=${c1.role} «${c1.label}» foco=«${c1.ativo}» · Esc → grupo some, foco=«${c2.ativo}» · ` +
    `membros-mestre.html: ativo=${m0.ativo} linhas=${m0.linhas} overflow=${m0.overflow}px · [Remover Marina] → role=${m1.role} «${m1.label}» foco=«${m1.ativo}» · ` +
    `Esc → grupo fecha, foco=«${m2.ativo}» · confirmar → linhas=${m3.linhas} status=«${m3.status}» foco=${m3.ativo} marina=${m3.marina} · ` +
    `[Transferir mestre p/ Bia] → role=${m4.role} «${m4.titulo}» foco=«${m4.ativo}» checkbox=${m4.checkbox} label=${m4.alvoLabel}px aria-describedby=${m4.ariaDesc || '—'} «${m4.ajuda}» · ` +
    `Tab painel: ${tabSeq.inicial} → Tab → ${tabSeq.tab1} → Shift+Tab → ${tabSeq.shiftTab1} → Shift+Tab → ${tabSeq.shiftTab2} → Tab → ${tabSeq.tab2} (ok=${tabSeq.ok}) · ` +
    `confirmar → status=«${m5.status}» ações=${m5.acoesRestantes} subabas=${m5.subabas} seloBia=«${m5.seloBia}» papelEu=«${m5.papelEu}» · ` +
    `membros-jogador.html: ativo=${j0.ativo} botõesLinha=${j0.botoesLinha} subabas=${j0.subabas} overflow=${j0.overflow}px · ` +
    `[Sair da campanha] → role=${j1.role} «${j1.titulo}» foco=«${j1.ativo}» · Esc → grupo=${j2.grupo} foco=«${j2.ativo}» · confirmar → status=«${j3.status}» foco=${j3.ativo} · ` +
    `conta-definir-senha.html: ativo=${d0.ativo} overflow=${d0.overflow}px altura=${d0.altura}px · vazio → «${d1.erro}» aria-invalid=${d1.invalido} foco=${d1.ativo} · ` +
    `curta → «${d2.erro}» foco=${d2.ativo} · enviando → aria-busy=${d3.busy} botão=«${d3.botao}» · fim → status=«${d4.status}» foco=${d4.ativo} formVisivel=${d4.formVisivel} · ` +
    `entrar-sessao.html: ativo=${s0.ativo} aviso=${s0.avisoRole} «${s0.aviso.slice(0, 80)}…» alert=${s0.alerts} overflow=${s0.overflow}px altura=${s0.altura}px`;
  foco.ordem = m0.ordem;
  foco.passos = { conta: { c0, c1, c2 }, mestre: { m0, m1, m2, m3, m4, m5, tabSeq }, jogador: { j0, j1, j2, j3 }, definir: { d0, d1, d2, d3, d4 }, sessao: s0 };
  await p2.close();
}

/* 5 · cartão OG — exporta PNG e mede o contrato (M1 §8) */
const ogOut = {};
{
  const ogPage = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await ogPage.goto(pathToFileURL(path.join(RAIZ, 'og', 'og-1200x630.html')).href, { waitUntil: 'load' });
  await ogPage.addStyleTag({ content: '*{transition:none!important;animation:none!important;}' });
  await ogPage.waitForTimeout(150);
  const png = path.join(RAIZ, 'og', 'mestral-rpg-1200x630.png');
  await ogPage.screenshot({ path: png, clip: { x: 0, y: 0, width: 1200, height: 630 }, omitBackground: false });
  const dom = await ogPage.evaluate(() => {
    const parse = (c) => { const m = String(c).match(/rgba?\(([^)]+)\)/); const q = m[1].split(',').map(Number); return { r: q[0], g: q[1], b: q[2] }; };
    const rgbs = (c) => parse(c);
    const card = document.querySelector('.ms-og');
    const sim = document.querySelector('.ms-og__simbolo');
    const nome = document.querySelector('.ms-og__nome');
    const r = (e) => { const b = e.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height, right: b.right, bottom: b.bottom }; };
    const rs = r(sim), rn = r(nome);
    const lock = { x: Math.min(rs.x, rn.x), y: Math.min(rs.y, rn.y), right: Math.max(rs.right, rn.right), bottom: Math.max(rs.bottom, rn.bottom) };
    const cs = getComputedStyle(nome);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const mH = ctx.measureText('H');
    const cap = mH.actualBoundingBoxAscent;
    const fundo = rgbs(getComputedStyle(card).backgroundColor);
    const corTinta = rgbs(cs.color);
    const corSim = rgbs(getComputedStyle(sim).stroke);
    return {
      simbolo: rs, nome: rn, lockup: lock, cap, fontSize: parseFloat(cs.fontSize),
      fundo, corTinta, corSim,
      scrollX: document.documentElement.scrollWidth - window.innerWidth,
    };
  });
  await ogPage.close();

  const buf = fs.readFileSync(png);
  const largura = buf.readUInt32BE(16);
  const altura = buf.readUInt32BE(20);
  const bitDepth = buf[24];
  const colorType = buf[25];
  const tipo = colorType === 2 ? 'RGB (color type 2)' : colorType === 6 ? 'RGBA (color type 6)' : 'color type ' + colorType;
  const opacidade = colorType === 2 ? 'opaco' : 'com alfa';
  const kb = (buf.length / 1024).toFixed(1).replace('.', ',');
  const margem = Math.min(dom.lockup.x, dom.lockup.y, 1200 - dom.lockup.right, 630 - dom.lockup.bottom);
  const rTinta = ratioRgb(dom.corTinta, dom.fundo);
  const rSim = ratioRgb(dom.corSim, dom.fundo);
  const cWordmark = rTinta.toFixed(2).replace('.', ',');
  const cSimbolo = rSim.toFixed(2).replace('.', ',');
  const dentro90 = dom.lockup.x >= 60 && dom.lockup.right <= 1140 && dom.lockup.y >= 63 && dom.lockup.bottom <= 567;
  const dentroCrop = dom.lockup.x >= 285 && dom.lockup.right <= 915;
  Object.assign(ogOut, {
    largura, altura, kb, tipo, opacidade, cap: Math.round(dom.cap), cap_pq: (dom.cap / 4).toFixed(1).replace('.', ','),
    caixa: `${Math.round(dom.lockup.x)}..${Math.round(dom.lockup.right)} × ${Math.round(dom.lockup.y)}..${Math.round(dom.lockup.bottom)} px ` +
          `(${Math.round(dom.lockup.right - dom.lockup.x)}×${Math.round(dom.lockup.bottom - dom.lockup.y)}) · dentro dos 90%: ${dentro90 ? 'sim' : 'NÃO'} · dentro do recorte 1:1: ${dentroCrop ? 'sim' : 'NÃO'}`,
    margem: Math.round(margem), c_wordmark: cWordmark, c_simbolo: cSimbolo,
    dentro90, dentroCrop, ok: largura === 1200 && altura === 630 && buf.length <= 300 * 1024 && colorType === 2 && dom.cap >= 60 && margem >= 64 && rTinta >= 4.5 && rSim >= 3 && dentro90 && dentroCrop,
  });
}

/* 6 · screenshots 1:1 (elemento .fr__moldura) */
await page.evaluate(() => {
  document.querySelectorAll('.fr__tela').forEach((e) => e.setAttribute('data-tema', 'escuro'));
  document.querySelectorAll('.fr').forEach((e) => e.setAttribute('data-tema', 'escuro'));
  document.querySelectorAll('.fr').forEach((e) => { e.hidden = false; });
  document.documentElement.removeAttribute('data-tema');
});
await page.waitForTimeout(80);
await page.addStyleTag({ content: '.cat-wrap{max-width:none!important} .fr__palco{overflow:visible!important;border:0!important;border-radius:0!important} .fr__moldura{border-radius:0!important} .cat-grade--desk{grid-template-columns:1280px!important}' });
const prints = [];
async function shot(id, nome, tema = 'escuro', alvoSel = null) {
  await page.evaluate(([id, tema, alvoSel]) => {
    const fr = document.getElementById(id);
    if (!fr) return;
    const tela = fr.querySelector('.fr__tela');
    tela.setAttribute('data-tema', tema);
    fr.setAttribute('data-tema', tema);
    tela.scrollTop = 0;
    fr.scrollIntoView({ block: 'center' });
    if (alvoSel) {
      const alvo = tela.querySelector(alvoSel);
      if (alvo) tela.scrollTop = Math.max(0, alvo.getBoundingClientRect().top - tela.getBoundingClientRect().top + tela.scrollTop - 56);
    }
  }, [id, tema, alvoSel]);
  await page.waitForTimeout(60);
  const loc = page.locator(`#${id} .fr__moldura`);
  const dest = path.join(PRINTS, nome);
  await loc.screenshot({ path: dest });
  prints.push(nome);
}
const listaShots = [
  ['fr-cm-01-padrao-360', 'cm-01-padrao-360--escuro.png', 'escuro'],
  ['fr-cm-01-padrao-360', 'cm-01-padrao-360--claro.png', 'claro'],
  ['fr-cm-01-padrao-1280', 'cm-01-padrao-1280--escuro.png', 'escuro'],
  ['fr-cm-01-padrao-1280', 'cm-01-padrao-1280--claro.png', 'claro'],
  ['fr-cm-01-so-google-360', 'cm-01-so-google-360--escuro.png', 'escuro'],
  ['fr-cm-01-sair-fila-360', 'cm-01-sair-fila-360--escuro.png', 'escuro', '.ms-memb-conf'],
  ['fr-cm-01-erro-360', 'cm-01-erro-360--escuro.png', 'escuro'],
  ['fr-cm-01-erro-sair-360', 'cm-01-erro-sair-360--escuro.png', 'escuro', '.ms-conta-sec'],
  ['fr-cm-01-offline-360', 'cm-01-offline-360--claro.png', 'claro'],
  ['fr-cm-01-carregando-360', 'cm-01-carregando-360--escuro.png', 'escuro'],
  ['fr-cm-01-longos-360', 'cm-01-longos-360--escuro.png', 'escuro'],
  ['fr-cm-01-sucesso-360', 'cm-01-sucesso-360--escuro.png', 'escuro'],
  ['fr-cm-02-padrao-360', 'cm-02-padrao-360--escuro.png', 'escuro'],
  ['fr-cm-02-padrao-1280', 'cm-02-padrao-1280--escuro.png', 'escuro'],
  ['fr-cm-02-vazio-360', 'cm-02-vazio-360--escuro.png', 'escuro'],
  ['fr-cm-02-curta-360', 'cm-02-curta-360--escuro.png', 'escuro'],
  ['fr-cm-02-ja-tem-senha-360', 'cm-02-ja-tem-senha-360--escuro.png', 'escuro'],
  ['fr-cm-02-enviando-1280', 'cm-02-enviando-1280--escuro.png', 'escuro'],
  ['fr-cm-03-padrao-360', 'cm-03-padrao-360--escuro.png', 'escuro'],
  ['fr-cm-03-padrao-360', 'cm-03-padrao-360--claro.png', 'claro'],
  ['fr-cm-03-padrao-1280', 'cm-03-padrao-1280--escuro.png', 'escuro'],
  ['fr-cm-03-confirmar-remover-360', 'cm-03-confirmar-remover-360--escuro.png', 'escuro', '.ms-memb-conf'],
  ['fr-cm-03-confirmar-remover-360', 'cm-03-confirmar-remover-360--claro.png', 'claro', '.ms-memb-conf'],
  ['fr-cm-03-confirmar-remover-3p-360', 'cm-03-confirmar-remover-3p-360--escuro.png', 'escuro', '.ms-memb-conf'],
  ['fr-cm-03-arquivada-360', 'cm-03-arquivada-360--escuro.png', 'escuro'],
  ['fr-cm-03-arquivada-confirmar-360', 'cm-03-arquivada-confirmar-360--escuro.png', 'escuro', '.ms-memb-conf'],
  ['fr-cm-03-confirmar-transferir-360', 'cm-03-confirmar-transferir-360--escuro.png', 'escuro', '.ms-memb-conf'],
  ['fr-cm-03-confirmar-transferir-360', 'cm-03-confirmar-transferir-360--claro.png', 'claro', '.ms-memb-conf'],
  ['fr-cm-03-transferir-marcado-1280', 'cm-03-transferir-marcado-1280--escuro.png', 'escuro', '.ms-memb-conf'],
  ['fr-cm-03-erro-remover-5xx-360', 'cm-03-erro-remover-5xx-360--escuro.png', 'escuro', '.ms-memb-conf'],
  ['fr-cm-03-mestre-unico-360', 'cm-03-mestre-unico-360--escuro.png', 'escuro', '.ms-memb-sair'],
  ['fr-cm-03-mestre-unico-360', 'cm-03-mestre-unico-vazio-360--escuro.png', 'escuro'],
  ['fr-cm-03-vazio-360', 'cm-03-vazio-360--claro.png', 'claro'],
  ['fr-cm-03-offline-360', 'cm-03-offline-360--escuro.png', 'escuro'],
  ['fr-cm-03-carregando-360', 'cm-03-carregando-360--escuro.png', 'escuro'],
  ['fr-cm-03-sucesso-remover-1280', 'cm-03-sucesso-remover-1280--escuro.png', 'escuro'],
  ['fr-cm-03-sucesso-remover-2p-360', 'cm-03-sucesso-remover-2p-360--escuro.png', 'escuro'],
  ['fr-cm-03-longos-360', 'cm-03-longos-360--escuro.png', 'escuro'],
  ['fr-cm-04-padrao-360', 'cm-04-padrao-360--escuro.png', 'escuro'],
  ['fr-cm-04-confirmando-360', 'cm-04-confirmando-360--escuro.png', 'escuro', '.ms-memb-conf'],
  ['fr-cm-04-confirmando-360', 'cm-04-confirmando-360--claro.png', 'claro', '.ms-memb-conf'],
  ['fr-cm-04-padrao-360', 'cm-04-sair-360--escuro.png', 'escuro', '.ms-memb-sair'],
  ['fr-cm-04-erro-409-360', 'cm-04-erro-409-360--escuro.png', 'escuro'],
  ['fr-cm-04-confirmando-3p-360', 'cm-04-confirmando-3p-360--escuro.png', 'escuro', '.ms-memb-conf'],
  ['fr-cm-04-arquivada-360', 'cm-04-arquivada-360--escuro.png', 'escuro'],
  ['fr-cm-04-padrao-1280', 'cm-04-padrao-1280--claro.png', 'claro'],
  ['fr-cm-05-padrao-360', 'cm-05-padrao-360--escuro.png', 'escuro'],
  ['fr-cm-05-padrao-360', 'cm-05-padrao-360--claro.png', 'claro'],
  ['fr-cm-05-padrao-1280', 'cm-05-padrao-1280--escuro.png', 'escuro'],
  ['fr-cm-05-credencial-360', 'cm-05-credencial-360--escuro.png', 'escuro'],
  ['fr-cm-05-voltar-convite-360', 'cm-05-voltar-convite-360--escuro.png', 'escuro'],
  ['fr-cm-05-offline-360', 'cm-05-offline-360--escuro.png', 'escuro'],
  ['fr-cm-05-so-aviso-360', 'cm-05-so-aviso-360--claro.png', 'claro'],
];
for (const item of listaShots) {
  const [id, nome, tema, alvoSel] = item;
  const existe = await page.$(`#${id}`);
  if (!existe) { console.error('frame ausente:', id); continue; }
  await shot(id, nome, tema, alvoSel || null);
}
await page.evaluate(() => {
  document.querySelectorAll('.fr__tela').forEach((e) => e.setAttribute('data-tema', 'escuro'));
  document.querySelectorAll('.fr').forEach((e) => e.setAttribute('data-tema', 'escuro'));
});

/* 7 · JSON */
const out = { gerado_em: new Date().toISOString(), quadros: ids.length, tema: temaOut, pares, espec, dobra, dobra1280, rolagem, foco, og: ogOut, prints };
fs.writeFileSync(path.join(PRINTS, 'medicoes.json'), JSON.stringify(out, null, 1));
console.log(JSON.stringify({ tema: temaOut, espec: { total: espec.total, textos: espec.textos, min: espec.min, falhas: espec.falhas.length, minAlvo: espec.minAlvo, falhasAlvo: espec.falhasAlvo.length }, og: ogOut, prints: prints.length, quadros: ids.length }, null, 1));
await browser.close();
