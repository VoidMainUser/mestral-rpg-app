#!/usr/bin/env node
/* 18 · Convite por e-mail — medição (Chromium headless via Playwright)
 *
 *   node ux/18-invite-email-ui/03-dossiers/medir.mjs
 *
 * Mede, nos 70 quadros do catálogo e nos 2 temas:
 *   · contraste de cada nó de texto visível (cor computada × fundo efetivo)
 *   · alvo (retângulo) de cada controle; ações .ms-btn--48 ≥ 48
 *   · rolagem horizontal por quadro (scrollWidth > clientWidth)
 *   · contagem de role=alert / role=status|aria-live / aria-busy
 *   · dobra (topo do h1 e da 1ª ação) e altura real por quadro
 *   · ordem de foco e interação nas telas standalone (telas/*.html)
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
    .filter((e) => e.getClientRects().length && !e.closest('.ms-cab, .ms-auth-topo, .ms-auth__rodape, .ms-conv-confirmar'));
  if (acoes.length) res.primeiraAcao = Math.round(topoPagina(acoes[0]));
  const dest = tela.querySelector('.ms-btn--destrutivo');
  if (dest) res.destrutivo = Math.round(topoPagina(dest));
  const l1 = tela.querySelector('.ms-conv-linha');
  if (l1) res.primeiraLinha = Math.round(topoPagina(l1));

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
                         acao48: el.classList.contains('ms-btn--48') || el.classList.contains('ms-btn-google') });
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
  ['Texto secundário / S2 (dados da prévia)', '--cor-texto-2|--cor-superficie-2', 4.5],
  ['Texto terciário (meta/nota) / fundo', '--cor-texto-3|--cor-fundo', 4.5],
  ['Texto terciário (meta/nota) / cartão (S1)', '--cor-texto-3|--cor-superficie-1', 4.5],
  ['Placeholder / campo (S2)', '--cor-texto-3|--cor-superficie-2', 4.5],
  ['Kicker / botão-link sobre fundo', '--cor-primaria|--cor-fundo', 4.5],
  ['Kicker / botão-link sobre cartão (S1)', '--cor-primaria|--cor-superficie-1', 4.5],
  ['Texto sobre botão primário', '--cor-texto-sobre-primaria|--cor-primaria', 4.5],
  ['Texto sobre primária em hover', '--cor-texto-sobre-primaria|--cor-primaria-hover', 4.5],
  ['Texto sobre destrutivo', '--cor-texto-sobre-destrutivo|--cor-destrutivo', 4.5],
  ['Texto sobre destrutivo em hover', '--cor-texto-sobre-destrutivo|--cor-destrutivo-hover', 4.5],
  ['[Revogar] contorno: texto/borda / cartão (S1)', '--cor-destrutivo-borda|--cor-superficie-1', 4.5],
  ['[Revogar] contorno: texto/borda / fundo', '--cor-destrutivo-borda|--cor-fundo', 4.5],
  ['[Revogar] contorno em hover / erro-fundo', '--cor-destrutivo-borda|--cor-erro-fundo', 4.5],
  ['Selo Pendente: texto / cartão (S1)', '--cor-texto-2|--cor-superficie-1', 4.5],
  ['Selo Aceito: texto / sucesso-fundo', '--cor-sucesso|--cor-sucesso-fundo', 4.5],
  ['Selo Revogado: texto / erro-fundo', '--cor-erro|--cor-erro-fundo', 4.5],
  ['Selo Expirado: texto / aviso-fundo', '--cor-aviso|--cor-aviso-fundo', 4.5],
  ['Selo Jogador: texto / info-fundo', '--cor-info|--cor-info-fundo', 4.5],
  ['Aviso «e-mail não saiu» / cartão (S1)', '--cor-aviso|--cor-superficie-1', 4.5],
  ['Confirmação inline: texto / erro-fundo', '--cor-texto|--cor-erro-fundo', 4.5],
  ['Bloco enviado: corpo / sucesso-fundo', '--cor-texto|--cor-sucesso-fundo', 4.5],
  ['Aviso de sessão: corpo / info-fundo', '--cor-texto|--cor-info-fundo', 4.5],
  ['Aviso de sessão (b): corpo / aviso-fundo', '--cor-texto|--cor-aviso-fundo', 4.5],
  ['Frase-chave «peça um novo convite» / primária-suave', '--cor-texto|--cor-primaria-suave', 4.5],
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

/* 3 · dobra e rolagem (360, tema escuro) */
const escuro = porTema.escuro;
const r360 = escuro.filter((f) => ids.find((i) => i.id === f.id)?.vp === '360');
const dobra = [];
const alvoDobra = [
  ['IV-01', 'padrao', 'h1 + formulário + [Enviar convite] — a coluna começa depois do cabeçalho do shell (56) + faixa ⚙ Campanha/sub-abas'],
  ['IV-01', 'enviado', 'estado uniforme abaixo do cartão; botão [Enviar outro convite]'],
  ['IV-03', 'padrao', 'h1 + cartão de dados + [Aceitar convite]'],
  ['IV-04', 'padrao', 'h1 + [Continuar com o Google]'],
  ['IV-05', 'a', 'h1 + cartão + aviso de sessão + [Entrar nesta mesa]'],
  ['IV-05', 'b', 'h1 + cartão + aviso (outro e-mail)'],
  ['IV-05', 'c', 'h1 + [Ir para a mesa]'],
  ['IV-06', 'deslogado', 'h1 + cartão + frase-chave + [Já tenho conta — entrar]'],
  ['DELTA-PASSO', 'padrao', 'delta · cartão «Próximo passo»'],
  ['DELTA-MEMBROS', 'padrao', 'delta · Membros vazio'],
];
for (const [tela, estado, obs] of alvoDobra) {
  const f = r360.find((x) => { const m = ids.find((i) => i.id === x.id); return m.tela === tela && m.estado === estado; });
  if (!f) continue;
  dobra.push({ tela: `${tela} · ${estado}`, h1: f.h1, acao: f.primeiraAcao ?? '—', obs });
}
const rolagem = r360.map((f) => ({ id: f.id, altura: f.altura, quadro: 800, rola: f.altura > 800 }));
/* 3b · 1280×720 — a lista começa acima da dobra? (IV-01) */
const r1280 = escuro.filter((f) => ids.find((i) => i.id === f.id)?.vp === '1280');
const dobra1280 = r1280.map((f) => ({
  id: f.id, h1: f.h1, acao: f.primeiraAcao, linha1: f.primeiraLinha ?? null, altura: f.altura, cabe: f.altura <= 720,
}));

/* 4 · foco / interação nas telas standalone */
const foco = { resumo: '', ordem: [], passos: [] };
{
  const p2 = await browser.newPage({ viewport: { width: 360, height: 800 } });
  const telaUrl = pathToFileURL(path.join(RAIZ, 'telas', 'convites.html')).href;
  await p2.goto(telaUrl, { waitUntil: 'load' });
  await p2.waitForTimeout(150);
  const info = await p2.evaluate(() => {
    const a = document.activeElement;
    const h1 = document.querySelector('h1');
    const ordem = [];
    document.querySelectorAll('a[href], button, input, select, summary, [tabindex]:not([tabindex="-1"])')
      .forEach((el) => { if (el.getClientRects().length) ordem.push((el.id || el.className || el.tagName).toString().slice(0, 30)); });
    return {
      ativo: a === h1 ? 'h1' : (a.id || a.tagName),
      h1Top: Math.round(h1.getBoundingClientRect().top),
      ordem,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      alertas: document.querySelectorAll('[role="alert"]').length,
      status: document.querySelectorAll('[role="status"]').length,
      busy: document.querySelectorAll('[aria-busy="true"]').length,
      linhas: document.querySelectorAll('.ms-conv-linha').length,
    };
  });
  /* 4.1 submit vazio → erro inline + foco no campo */
  await p2.click('.ms-conv-form__enviar');
  await p2.waitForTimeout(80);
  const vazio = await p2.evaluate(() => ({
    erro: document.querySelector('#erro-email')?.textContent || '',
    invalido: document.getElementById('f-email').getAttribute('aria-invalid'),
    ativo: document.activeElement.id,
  }));
  /* 4.2 formato inválido */
  await p2.fill('#f-email', 'ana@exemplo');
  await p2.click('.ms-conv-form__enviar');
  await p2.waitForTimeout(80);
  const formato = await p2.evaluate(() => ({
    erro: document.querySelector('#erro-email')?.textContent || '',
    ativo: document.activeElement.id,
  }));
  /* 4.3 envio válido → «Convite enviado» + foco em [Enviar outro convite] */
  await p2.fill('#f-email', 'nova@exemplo.com');
  await p2.fill('#f-apelido', 'Nova');
  await p2.click('.ms-conv-form__enviar');
  await p2.waitForTimeout(950);
  const enviado = await p2.evaluate(() => ({
    status: document.querySelector('.ms-conv-enviado')?.textContent.replace(/\s+/g, ' ').trim().slice(0, 150) || '',
    ativo: document.activeElement.textContent.trim(),
    linhas: document.querySelectorAll('.ms-conv-linha').length,
    campo: document.getElementById('f-email').value,
    busy: document.querySelector('.ms-conv-form__form').getAttribute('aria-busy'),
  }));
  /* 4.4 reenviar na linha nova → cooldown */
  await p2.click('.ms-conv-linha [data-acao="reenviar"]');
  await p2.waitForTimeout(800);
  const reenviado = await p2.evaluate(() => {
    const b = document.querySelector('.ms-conv-linha [data-acao="reenviar"]');
    return {
      botao: b.textContent.trim(), disabled: b.disabled,
      desc: b.getAttribute('aria-describedby'),
      status: document.querySelector('.ms-conv-enviado .ms-alerta__texto')?.textContent.trim() || '',
    };
  });
  /* 4.5 revogar a linha original → confirmação inline, foco em [Cancelar], Esc cancela e devolve o foco */
  await p2.click('.ms-conv-linha[data-email="ana@exemplo.com"] [data-acao="revogar"]');
  await p2.waitForTimeout(80);
  const conf = await p2.evaluate(() => {
    const g = document.querySelector('.ms-conv-confirmar');
    const a = document.activeElement;
    return { grupo: !!g, label: g?.getAttribute('aria-label') || '', ativo: a.textContent.trim(), role: g?.getAttribute('role') || '' };
  });
  await p2.keyboard.press('Escape');
  await p2.waitForTimeout(80);
  const cancelado = await p2.evaluate(() => {
    const a = document.activeElement;
    return {
      grupo: !!document.querySelector('.ms-conv-confirmar'),
      ativo: (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 40),
    };
  });
  await p2.click('.ms-conv-linha[data-email="ana@exemplo.com"] [data-acao="revogar"]');
  await p2.waitForTimeout(60);
  await p2.click('.ms-conv-confirmar [data-acao="confirmar"]');
  await p2.waitForTimeout(900);
  const revogado = await p2.evaluate(() => {
    const li = document.querySelector('.ms-conv-linha[data-email="ana@exemplo.com"]');
    const a = document.activeElement;
    return {
      selo: li?.querySelector('.ms-selo')?.textContent || '',
      meta: li?.querySelector('.ms-conv-linha__meta')?.textContent || '',
      acao: li?.querySelector('.ms-conv-linha__acoes button')?.textContent || '',
      ativo: a.className || a.tagName,
      ativoTxt: (a.textContent || '').trim().slice(0, 30),
      status: document.querySelector('.ms-conv-enviado .ms-alerta__texto')?.textContent.trim() || '',
    };
  });
  /* 4.6 «Convidar de novo» preenche o e-mail e foca o campo */
  await p2.click('.ms-conv-linha[data-email="ana@exemplo.com"] [data-acao="convidar"]');
  await p2.waitForTimeout(80);
  const convidar = await p2.evaluate(() => ({
    campo: document.getElementById('f-email').value, ativo: document.activeElement.id,
  }));

  foco.resumo =
    `telas/convites.html: activeElement=${info.ativo} · h1 top=${info.h1Top}px · overflow=${info.overflow}px · ` +
    `role=status=${info.status} · aria-busy=${info.busy} · linhas=${info.linhas} · ` +
    `submit vazio → «${vazio.erro}» aria-invalid=${vazio.invalido} foco=${vazio.ativo} · ` +
    `formato → «${formato.erro}» foco=${formato.ativo} · ` +
    `envio → status=«${enviado.status}» foco=«${enviado.ativo}» linhas=${enviado.linhas} campo=«${enviado.campo}» aria-busy=${enviado.busy} · ` +
    `reenviar → botão=«${reenviado.botao}» disabled=${reenviado.disabled} describedby=${reenviado.desc} status=«${reenviado.status}» · ` +
    `revogar → role=${conf.role} «${conf.label}» foco=«${conf.ativo}» · Esc → grupo=${cancelado.grupo} foco=«${cancelado.ativo}» · ` +
    `confirmar → selo=«${revogado.selo}» meta=«${revogado.meta}» ação=«${revogado.acao}» foco=${revogado.ativo} «${revogado.ativoTxt}» status=«${revogado.status}» · ` +
    `convidar de novo → campo=«${convidar.campo}» foco=${convidar.ativo}`;
  foco.ordem = info.ordem;
  foco.passos = { vazio, formato, enviado, reenviado, conf, cancelado, revogado, convidar };

  /* 4.7 telas públicas */
  const publicas = [];
  for (const [arq, esperado] of [
    ['convite.html', 'você foi convidado'],
    ['convite-aceitar.html', 'entrar em'],
    ['convite-sessao.html', 'você foi convidado'],
    ['convite-invalido.html', 'este convite não vale mais'],
  ]) {
    const p3 = await browser.newPage({ viewport: { width: 360, height: 800 } });
    await p3.goto(pathToFileURL(path.join(RAIZ, 'telas', arq)).href, { waitUntil: 'load' });
    await p3.waitForTimeout(120);
    const r = await p3.evaluate(() => {
      const a = document.activeElement;
      const h1 = document.querySelector('h1');
      return {
        ativo: a === h1 ? 'h1' : (a.id || a.tagName),
        h1: (h1?.textContent || '').trim().slice(0, 60),
        h1Top: Math.round(h1.getBoundingClientRect().top),
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        altura: document.documentElement.scrollHeight,
        mostrar: !!document.querySelector('.ms-campo-senha__alternar'),
      };
    });
    publicas.push(`${arq}: foco=${r.ativo} h1=«${r.h1}» (top ${r.h1Top}px) overflow=${r.overflow}px altura=${r.altura}px${r.mostrar ? ' [Mostrar]' : ''}`);
    await p3.close();
  }
  foco.publicas = publicas;
  await p2.close();
}

/* 5 · screenshots 1:1 (elemento .fr__moldura) */
await page.evaluate(() => {
  document.querySelectorAll('.fr__tela').forEach((e) => e.setAttribute('data-tema', 'escuro'));
  document.querySelectorAll('.fr').forEach((e) => e.setAttribute('data-tema', 'escuro'));
  document.documentElement.removeAttribute('data-tema');
});
await page.waitForTimeout(80);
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
  ['fr-iv-01-padrao-360', 'iv-01-padrao-360--escuro.png', 'escuro'],
  ['fr-iv-01-padrao-360', 'iv-01-padrao-360--claro.png', 'claro'],
  ['fr-iv-01-padrao-1280', 'iv-01-padrao-1280--escuro.png', 'escuro'],
  ['fr-iv-01-padrao-1280', 'iv-01-padrao-1280--claro.png', 'claro'],
  ['fr-iv-01-opcoes-360', 'iv-01-opcoes-360--escuro.png', 'escuro'],
  ['fr-iv-01-enviado-360', 'iv-01-enviado-360--escuro.png', 'escuro'],
  ['fr-iv-01-erro-campo-360', 'iv-01-erro-campo-360--escuro.png', 'escuro'],
  ['fr-iv-01-nao-saiu-360', 'iv-01-nao-saiu-360--escuro.png', 'escuro'],
  ['fr-iv-01-offline-lista-360', 'iv-01-offline-lista-360--escuro.png', 'escuro'],
  ['fr-iv-01-longos-360', 'iv-01-textos-longos-360--escuro.png', 'escuro'],
  ['fr-iv-01-enviado-1280', 'iv-01-enviado-1280--escuro.png', 'escuro'],
  ['fr-iv-02-confirmando-360', 'iv-02-confirmando-360--escuro.png', 'escuro'],
  ['fr-iv-02-confirmando-360', 'iv-02-confirmando-360--claro.png', 'claro'],
  ['fr-iv-02-cooldown-360', 'iv-02-cooldown-360--claro.png', 'claro'],
  ['fr-iv-02-legado-360', 'iv-02-legado-360--escuro.png', 'escuro'],
  ['fr-iv-03-padrao-360', 'iv-03-padrao-360--escuro.png', 'escuro'],
  ['fr-iv-03-padrao-1280', 'iv-03-padrao-1280--escuro.png', 'escuro'],
  ['fr-iv-04-padrao-360', 'iv-04-padrao-360--escuro.png', 'escuro'],
  ['fr-iv-05-b-360', 'iv-05-outro-email-360--escuro.png', 'escuro'],
  ['fr-iv-06-deslogado-360', 'iv-06-nao-vale-360--escuro.png', 'escuro'],
  ['fr-iv-06-deslogado-360', 'iv-06-nao-vale-360--claro.png', 'claro'],
  ['fr-delta-membros-padrao-360', 'delta-membros-360--escuro.png', 'escuro'],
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
  dobra1280,
  rolagem,
  foco,
  por_quadro: Object.fromEntries(Object.entries(porTema).map(([t, l]) => [t, l.map((f) => ({
    id: f.id, altura: f.altura, overflow: f.overflow, alerts: f.alerts, status: f.status, busy: f.busy, groups: f.groups,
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
  publicas: foco.publicas,
  prints: prints.length,
}, null, 1));

await browser.close();
