#!/usr/bin/env node
/* SES2 · Sessões / aparelhos em «Sua conta» — medição (Chromium headless/Playwright)
 *
 *   node ux/29-sessions-ui/03-dossiers/medir.mjs
 *
 * Mede, nas 16 telas (360×800, 1280×720 × escuro/claro) + folha de estados C81…C88:
 *   · contraste de texto (AA 4,5:1; texto grande 3:1; desabilitado «Saindo…» ≥ 3:1) e de UI (selo, divisória, borda dos botões, anel de foco — 3:1)
 *   · alvos ≥ 44 px e botões do bloco ≥ 48 px; respiro ≥ 8 px entre último botão de linha e ação em massa
 *   · overflow horizontal (documento, scroller, .ses-bloco/.est-cel e rótulos) e vazamento da viewport
 *   · aria/estrutura: aria-labelledby do bloco, ul aria-label, linha atual sem botão, aria-label por linha,
 *     <time datetime> ×2, região viva única, esqueleto role=status aria-busy, alerta role=alert,
 *     grupo SS-02 role=group/aria-describedby, ausência de .ms-btn--destrutivo/aria-modal, ids únicos
 *   · copy literal de 03 (substrings obrigatórias por amostra) e anti-copy (palavras proibidas no bloco)
 *   · ordem de foco (Tab) dentro de .ses-* e anel de foco real (:focus-visible)
 *   · prefers-reduced-motion (sem transição nas peças novas)
 *   · salto A → B (1 outro): |altura do bloco| ≤ 8 px em 360 e 1280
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
  ['SS-01 A', 'ss-01-a'],
  ['SS-01 B (2 outros)', 'ss-01-b'],
  ['SS-01 B (1 outro)', 'ss-01-b-1-outro'],
  ['SS-01 C', 'ss-01-c'],
  ['SS-01 D offline', 'ss-01-d-offline'],
  ['SS-01 D 5xx', 'ss-01-d-5xx'],
  ['SS-01 E saindo', 'ss-01-e-linha-saindo'],
  ['SS-01 E removida', 'ss-01-e-linha-removida'],
  ['SS-01 F 429', 'ss-01-f-429'],
  ['SS-01 H já não estava', 'ss-01-h-ja-nao-estava'],
  ['SS-01 I longos', 'ss-01-i-longos'],
  ['SS-02 A 1 outro', 'ss-02-a-1-outro'],
  ['SS-02 B 2 outros', 'ss-02-b-2-outros'],
  ['SS-02 C ocupado', 'ss-02-c-ocupado'],
  ['SS-02 D offline', 'ss-02-d-offline'],
  ['SS-02 D 5xx', 'ss-02-d-5xx'],
];
const VIEWS = [[360, 800], [1280, 720]];
const TEMAS = ['escuro', 'claro'];
const ROOTS = '.ses-bloco, .ses-demo, .est-cel';

/* copy literal (ux/28-sessions/02-analysis/03-copy-pt-br.md) — substrings obrigatórias por amostra */
const EXIGE = {
  'ss-01-a': ['Carregando onde você está conectado…'],
  'ss-01-b': ['Chrome · Android', 'Este aparelho', 'Último uso agora mesmo · Entrou hoje', 'Para sair aqui, use Sair logo abaixo.',
    'Último uso há 12 min · Entrou em 29/12/2026', 'Último uso ontem, 21:04 · Entrou em 28/12/2026',
    'Sair dos outros aparelhos (2)', 'O aparelho onde você está agora só sai pelo botão Sair, logo abaixo.'],
  'ss-01-b-1-outro': ['Sair dos outros aparelhos'],
  'ss-01-c': ['Você só está conectado neste aparelho.'],
  'ss-01-d-offline': ['Sem conexão', 'Ver os aparelhos conectados precisa de conexão. Nada mudou.', 'Tentar de novo'],
  'ss-01-d-5xx': ['Não consegui ver seus aparelhos', 'Nada mudou. Tente de novo em instantes.', 'Tentar de novo'],
  'ss-01-e-linha-saindo': ['Saindo…'],
  'ss-01-e-linha-removida': ['Você saiu de Chrome · Windows. Esse aparelho vai precisar entrar de novo.'],
  'ss-01-f-429': ['Sair dos outros aparelhos', 'Muitas tentativas. Aguarde 27 s e tente de novo.'],
  'ss-01-h-ja-nao-estava': ['Esse aparelho já não estava conectado. A lista foi atualizada.'],
  'ss-01-i-longos': ['Samsung Internet · Android', 'Aparelho desconhecido', 'Chrome · Android', 'Sair dos outros aparelhos (5)'],
  'ss-02-a-1-outro': ['Sair dos outros aparelhos?', 'Você continua conectado neste aparelho. O outro aparelho (Chrome · Windows) vai precisar entrar de novo.',
    'Cancelar', 'Sair do aparelho'],
  'ss-02-b-2-outros': ['Você continua conectado neste aparelho. Os 2 outros aparelhos vão precisar entrar de novo.',
    'Se algum deles tiver coisa ainda não enviada na mesa, isso se perde.', 'Sair dos outros aparelhos (2)'],
  'ss-02-c-ocupado': ['Saindo…'],
  'ss-02-d-offline': ['Sem conexão', 'Nada mudou — os aparelhos continuam conectados.', 'Tentar de novo'],
  'ss-02-d-5xx': ['Não consegui desconectar os aparelhos', 'Nada mudou — eles continuam conectados. Tente de novo.', 'Tentar de novo'],
};
/* anti-copy (03 §9) — nada disto pode aparecer no texto do bloco */
const PROIBIDO = [/mozilla/i, /\bIP\b/, /localiza/i, /expira/i, /user.?agent/i, /token/i, /sess[aã]o/i, /todos os (outros )?aparelhos/i];
/* TX-03c (SES1 pós-FIX, SES-46 P0 / REV28-01) — a nota acompanha TX-03 em todas as 16 amostras */
const TX03C = 'O último uso é atualizado a cada 5 minutos.';
for (const k of Object.keys(EXIGE)) EXIGE[k] = [...EXIGE[k], TX03C];

const url = (arq, tema) => pathToFileURL(path.join(RAIZ, 'telas', arq + '.html')).href + '?tema=' + tema;

/* ---------------------------------------------------------------- medição no browser */
const MEDIR = () => {
  const parse = (c) => { const m = String(c).match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(',').map((s) => parseFloat(s)); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const corDe = (v) => { v = String(v).trim(); if (/^#[0-9a-f]{6}$/i.test(v)) { const m = v.slice(1); return { r: parseInt(m.slice(0, 2), 16), g: parseInt(m.slice(2, 4), 16), b: parseInt(m.slice(4, 6), 16), a: 1 }; } return parse(v); };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const bgDe = (el) => { let e = el; while (e && e !== document.documentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0.99) return c; e = e.parentElement; } return parse(getComputedStyle(document.body).backgroundColor); };
  const vis = (el) => { const b = el.getBoundingClientRect(); if (b.width < 1 || b.height < 1) return false; const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none'; };
  const cssVar = (n) => corDe(getComputedStyle(document.documentElement).getPropertyValue(n).trim());
  const cl = (el) => (el.getAttribute('class') || '');
  const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim();
  const roots = Array.from(document.querySelectorAll('.ses-bloco, .ses-demo, .est-cel'));
  const bloco = document.querySelector('.ses-bloco');
  const out = { roots: roots.length, alvos: [], contraste: [], falhas: [], overflowDoc: document.documentElement.scrollWidth - document.documentElement.clientWidth, scrollers: [], aria: {}, medidas: {} };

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
    for (const el of r.querySelectorAll('button, a[href]')) {
      if (alvosVistos.has(el)) continue;
      alvosVistos.add(el);
      if (!vis(el) || el.closest('[hidden]')) continue;
      const b = el.getBoundingClientRect();
      const item = { alvo: norm(el.getAttribute('aria-label') || el.textContent).slice(0, 48), w: Math.round(b.width), h: Math.round(b.height), cls: cl(el).split(' ').filter((c) => c.startsWith('ses-') || c.startsWith('ms-btn')).join(' ') };
      out.alvos.push(item);
      if (Math.min(b.width, b.height) < 44) out.falhas.push('alvo<44: ' + item.alvo + ' ' + item.w + 'x' + item.h);
      if (/ms-btn--48|ses-acao|ses-em-massa__btn/.test(cl(el)) && b.height < 48) out.falhas.push('alvo<48: ' + item.alvo + ' ' + item.h);
      /* REV26-02: botão ocupado usa aria-disabled + guarda; o atributo disabled tira o foco (Chromium) */
      if (el.disabled) out.falhas.push('aria: botão com atributo disabled (' + item.alvo + ') — usar aria-disabled + guarda');
    }
  }

  /* contraste de texto */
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
      const desab = !!el.closest('button:disabled, [aria-disabled="true"]');
      const item = { tipo: desab ? 'texto-desab' : 'texto', onde: el.tagName.toLowerCase() + '.' + (cl(el).split(' ')[0] || ''), txt: norm(n.nodeValue).slice(0, 44), razao: +razao.toFixed(2), px: parseFloat(cs.fontSize), peso: parseInt(cs.fontWeight, 10) || 400 };
      out.contraste.push(item);
      const grande = item.px >= 24 || (item.px >= 18.66 && item.peso >= 700);
      const min = desab ? 3 : (grande ? 3 : 4.5);
      if (razao < min) out.falhas.push((desab ? 'texto-desab<3: ' : 'texto<' + min + ': ') + item.txt + ' ' + item.razao);
    }
  }

  /* contraste de UI: selo, divisória, borda dos botões, desabilitado, anel de foco */
  const selos = new Set();
  for (const r of roots) {
    for (const selo of r.querySelectorAll('.ses-selo')) {
      if (selos.has(selo)) continue; selos.add(selo);
      const cs = getComputedStyle(selo);
      const borda = parse(cs.borderTopColor), dentro = parse(cs.backgroundColor), fora = bgDe(selo.parentElement), texto = parse(cs.color);
      if (borda && fora) { const x = ratio(borda, fora); out.contraste.push({ tipo: 'ui', onde: 'selo: borda × cartão', razao: +x.toFixed(2) }); if (x < 3) out.falhas.push('ui<3: selo borda ' + x.toFixed(2)); }
      if (dentro && fora) { const x = ratio(dentro, fora); out.contraste.push({ tipo: 'ui', onde: 'selo: fundo × cartão', razao: +x.toFixed(2) }); if (x < 3) out.falhas.push('ui<3: selo fundo ' + x.toFixed(2)); }
      if (texto && dentro) { const x = ratio(texto, dentro); out.contraste.push({ tipo: 'ui', onde: 'selo: texto × fundo do selo', razao: +x.toFixed(2) }); if (x < 4.5) out.falhas.push('ui<4.5: selo texto ' + x.toFixed(2)); }
    }
    for (const div of r.querySelectorAll('.ses-linha + .ses-linha, .ses-esqueleto__linha + .ses-esqueleto__linha')) {
      const cs = getComputedStyle(div);
      const cor = parse(cs.borderTopColor), fora = bgDe(div.parentElement);
      if (cor && fora) { const x = ratio(cor, fora); out.contraste.push({ tipo: 'ui', onde: 'divisória × fundo', razao: +x.toFixed(2) }); if (x < 3) out.falhas.push('ui<3: divisória ' + x.toFixed(2)); }
    }
    for (const btn of r.querySelectorAll('.ses-acao, .ses-em-massa__btn, .ses-confirmar .ms-btn, .ses-erro .ms-btn, .est-cel .ses-acao')) {
      const cs = getComputedStyle(btn);
      const cor = parse(cs.borderTopColor), fora = bgDe(btn);
      if (cor && fora) { const x = ratio(cor, fora); out.contraste.push({ tipo: 'ui', onde: 'botão (borda) × fundo', razao: +x.toFixed(2) }); if (x < 3) out.falhas.push('ui<3: borda do botão ' + norm(btn.textContent).slice(0, 30) + ' ' + x.toFixed(2)); }
      if (btn.disabled || btn.getAttribute('aria-disabled') === 'true') {
        const c2 = parse(cs.color), b2 = bgDe(btn);
        if (c2 && b2) { const x = ratio(c2, b2); out.contraste.push({ tipo: 'ui-desab', onde: 'botão ocupado/desabilitado: texto × fundo', razao: +x.toFixed(2) }); if (x < 3) out.falhas.push('desab<3: ' + norm(btn.textContent).slice(0, 30) + ' ' + x.toFixed(2)); }
      }
    }
    const conf = r.querySelector('.ses-confirmar');
    if (conf) {
      const cs = getComputedStyle(conf);
      const cor = parse(cs.borderTopColor), fora = bgDe(conf.parentElement);
      if (cor && fora) { const x = ratio(cor, fora); out.contraste.push({ tipo: 'ui', onde: 'confirmação SS-02: borda × fundo', razao: +x.toFixed(2) }); if (x < 3) out.falhas.push('ui<3: borda SS-02 ' + x.toFixed(2)); }
    }
    const foco = cssVar('--cor-foco'), bgRoot = bgDe(r);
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
  if (bloco) {
    const h2 = bloco.querySelector('h2');
    const lb = bloco.getAttribute('aria-labelledby');
    if (!lb || !ids.has(lb)) out.falhas.push('aria: .ses-bloco sem aria-labelledby válido');
    if (!h2 || h2.id !== lb) out.falhas.push('aria: h2 não é o alvo do aria-labelledby');
    if (h2 && norm(h2.textContent) !== 'Onde você está conectado') out.falhas.push('copy: h2 ≠ «Onde você está conectado»');
    if (h2 && h2.getAttribute('tabindex') !== '-1') out.falhas.push('aria: h2 do bloco sem tabindex=-1');
    const lista = bloco.querySelector('.ses-lista');
    if (lista) {
      if (lista.tagName !== 'UL') out.falhas.push('aria: .ses-lista não é <ul>');
      if (lista.getAttribute('aria-label') !== 'Aparelhos conectados') out.falhas.push('aria: .ses-lista sem aria-label «Aparelhos conectados»');
      for (const li of lista.children) if (li.tagName !== 'LI') out.falhas.push('aria: filho de .ses-lista não é <li>');
    }
    const atual = bloco.querySelector('.ses-linha--atual');
    if (atual) {
      if (atual.querySelector('button, a[href]')) out.falhas.push('aria: linha atual tem botão/link (não pode)');
      const selo = atual.querySelector('.ses-selo');
      if (!selo) out.falhas.push('aria: linha atual sem .ses-selo');
      else if (!norm(selo.textContent).includes('Este aparelho')) out.falhas.push('copy: selo sem «Este aparelho»');
      else if (!norm(selo.textContent).includes('(onde você está agora)')) out.falhas.push('aria: selo sem texto para leitor de tela');
    }
    for (const b of bloco.querySelectorAll('.ses-acao')) {
      const al = b.getAttribute('aria-label') || '';
      if (!al.startsWith('Sair deste aparelho — ')) out.falhas.push('aria: botão de linha sem aria-label contextual');
      const t = norm(b.textContent);
      if (b.getAttribute('aria-disabled') === 'true') {
        if (t !== 'Saindo…') out.falhas.push('copy: botão ocupado de linha ≠ «Saindo…»');
        if (b.getAttribute('aria-busy') !== 'true') out.falhas.push('aria: botão «Saindo…» sem aria-busy=true');
        if (b.disabled) out.falhas.push('aria: botão «Saindo…» com atributo disabled (REV26-02)');
      } else if (t !== 'Sair deste aparelho') out.falhas.push('copy: botão de linha ≠ «Sair deste aparelho»');
    }
    for (const meta of bloco.querySelectorAll('.ses-linha__meta')) {
      const ts = meta.querySelectorAll('time[datetime]');
      if (ts.length !== 2) out.falhas.push('aria: metadados sem 2 <time datetime>');
      for (const t of ts) if (!Number.isFinite(Date.parse(t.getAttribute('datetime')))) out.falhas.push('aria: <time datetime> inválido');
    }
    const vivos = bloco.querySelectorAll('[role="status"][aria-live="polite"]');
    if (vivos.length !== 1) out.falhas.push('aria: bloco com ' + vivos.length + ' regiões vivas (esperado 1)');
    else if (!cl(vivos[0]).includes('ms-sr')) out.falhas.push('aria: região viva não é ms-sr');
    const esq = bloco.querySelector('.ses-esqueleto');
    if (esq) {
      if (esq.getAttribute('role') !== 'status') out.falhas.push('aria: esqueleto sem role=status');
      if (esq.getAttribute('aria-busy') !== 'true') out.falhas.push('aria: esqueleto sem aria-busy=true');
      if (esq.getAttribute('aria-label') !== 'Carregando onde você está conectado') out.falhas.push('aria: esqueleto sem aria-label');
      if (bloco.querySelector('button, a[href]')) out.falhas.push('aria: estado A não pode ter botão');
    }
    const alertas = bloco.querySelectorAll('[role="alert"]');
    if (alertas.length > 1) out.falhas.push('aria: mais de um role=alert no bloco');
    for (const a of alertas) if (!/ses-erro/.test(cl(a))) out.falhas.push('aria: role=alert fora de .ses-erro');
    /* REV26-11: a contagem 1x/s do 429 nao pode viver dentro de regiao viva — .ses-espera sem role/aria-live */
    for (const esp of bloco.querySelectorAll('.ses-espera')) {
      if (esp.hasAttribute('role') || esp.hasAttribute('aria-live')) out.falhas.push('aria: .ses-espera com role/aria-live (contagem muda 1x/s — REV26-11)');
    }
    if (bloco.querySelector('.ses-espera') && !bloco.querySelector('.ms-sr[role="status"]')) out.falhas.push('aria: 429 sem regiao viva para o anuncio unico');
    if (bloco.querySelector('.ms-btn--destrutivo, [class*="destrutivo"]')) out.falhas.push('aria: classe destrutiva dentro do bloco');
    if (bloco.querySelector('[aria-modal="true"], dialog')) out.falhas.push('aria: modal dentro do bloco');
    const grupo = bloco.querySelector('.ses-confirmar');
    if (grupo) {
      if (grupo.getAttribute('role') !== 'group') out.falhas.push('aria: SS-02 sem role=group');
      if (grupo.getAttribute('aria-label') !== 'Confirmar saída dos outros aparelhos') out.falhas.push('aria: SS-02 sem aria-label TX-10');
      const dd = grupo.getAttribute('aria-describedby');
      if (!dd || !ids.has(dd)) out.falhas.push('aria: SS-02 sem aria-describedby válido');
      if (grupo.querySelector('[aria-modal="true"]')) out.falhas.push('aria: SS-02 com aria-modal');
      const btns = Array.from(grupo.querySelectorAll('.ms-confirmar__acoes .ms-btn'));
      if (btns.length !== 2) out.falhas.push('aria: SS-02 sem 2 botões');
      else {
        const ocupado = btns.some((b) => b.getAttribute('aria-disabled') === 'true' && b.getAttribute('aria-busy') === 'true');
        if (!ocupado) {
          if (btns[0].getAttribute('autofocus') === null) out.falhas.push('aria: [Cancelar] sem autofocus');
          if (norm(btns[0].textContent) !== 'Cancelar') out.falhas.push('copy: botão cancelar ≠ «Cancelar»');
        } else {
          if (!btns.every((b) => b.getAttribute('aria-disabled') === 'true')) out.falhas.push('aria: SS-02 ocupado com botão habilitado');
          if (norm(btns[1].textContent) !== 'Saindo…') out.falhas.push('copy: SS-02 ocupado sem «Saindo…»');
          if (btns.some((b) => b.disabled)) out.falhas.push('aria: SS-02 ocupado com atributo disabled (REV26-02)');
        }
      }
      if (grupo.querySelector('.ms-btn--destrutivo')) out.falhas.push('aria: SS-02 com botão destrutivo');
    }
  }
  out.aria = {
    bloco: !!bloco,
    linhas: document.querySelectorAll('.ses-linha').length,
    botoesLinha: document.querySelectorAll('.ses-acao').length,
    grupos: document.querySelectorAll('.ses-confirmar').length,
    status: document.querySelectorAll('.ses-bloco [role="status"]').length,
    alert: document.querySelectorAll('.ses-bloco [role="alert"]').length,
    esqueleto: document.querySelectorAll('.ses-esqueleto').length,
    demo: document.querySelectorAll('.ses-demo').length,
    destruivos: document.querySelectorAll('.ses-bloco [class*="destrutivo"]').length,
  };
  if (bloco) {
    const txt = norm(bloco.textContent);
    const proib = [/mozilla/i, /\bIP\b/, /localiza/i, /expira/i, /user.?agent/i, /token/i, /sess[aã]o/i, /todos os (outros )?aparelhos/i];
    for (const rx of proib) if (rx.test(txt)) out.falhas.push('copy: termo proibido no bloco ' + rx);
  }

  /* geometria / layout */
  if (bloco) {
    const b = bloco.getBoundingClientRect();
    out.medidas.alturaBloco = Math.round(b.height);
    out.medidas.larguraBloco = Math.round(b.width);
    const esq = bloco.querySelector('.ses-esqueleto');
    if (esq) out.medidas.alturaEsqueleto = Math.round(esq.getBoundingClientRect().height);
    const selo = bloco.querySelector('.ses-selo');
    if (selo) { const sb = selo.getBoundingClientRect(); out.medidas.selo = { w: Math.round(sb.width), h: Math.round(sb.height) }; }
    const acoes = Array.from(bloco.querySelectorAll('.ses-acao'));
    const bulk = bloco.querySelector('.ses-em-massa__btn');
    if (acoes.length && bulk) {
      const ult = acoes[acoes.length - 1].getBoundingClientRect(), bb = bulk.getBoundingClientRect();
      const gap = Math.round(bb.top - ult.bottom);
      out.medidas.respiroUltimoBotaoAteMassa = gap;
      if (gap < 8) out.falhas.push('espaco<8: último botão de linha → ação em massa (' + gap + 'px)');
    }
    for (const r of bloco.querySelectorAll('.ses-linha__rotulo, .ses-linha__topo')) {
      if (r.scrollWidth - r.clientWidth > 1) out.falhas.push('overflow: ' + cl(r).split(' ')[0] + ' ' + (r.scrollWidth - r.clientWidth));
    }
    if (window.innerWidth >= 768) {
      const secR = b.right - parseFloat(getComputedStyle(bloco).paddingRight || '0');
      for (const btn of bloco.querySelectorAll('.ses-acao, .ses-em-massa__btn')) {
        const bb = btn.getBoundingClientRect();
        if (Math.abs(bb.right - secR) > 1.5) out.falhas.push('alinhamento 1280: botão não fecha à direita (' + Math.round(secR - bb.right) + 'px)');
      }
      const line = bloco.querySelector('.ses-linha:not(.ses-linha--atual)');
      if (line) {
        const li = line.querySelector('.ses-linha__info').getBoundingClientRect();
        const la = line.querySelector('.ses-linha__acao').getBoundingClientRect();
        out.medidas.linha1280 = { infoW: Math.round(li.width), acaoW: Math.round(la.width), altura: Math.round(line.getBoundingClientRect().height), ladoALado: la.left >= li.right - 1 };
        if (la.left < li.right - 1) out.falhas.push('layout 1280: linha não está em 2 colunas');
      }
    } else {
      const line = bloco.querySelector('.ses-linha:not(.ses-linha--atual)');
      if (line) {
        const btn = line.querySelector('.ses-acao');
        const li = line.querySelector('.ses-linha__info');
        if (btn && li) { const bb = btn.getBoundingClientRect(), ib = li.getBoundingClientRect(); out.medidas.linha360 = { botaoW: Math.round(bb.width), infoW: Math.round(ib.width), empilhado: bb.top >= ib.bottom - 1 }; if (bb.top < ib.bottom - 1) out.falhas.push('layout 360: botão não ficou abaixo da info'); }
      }
    }
  }

  const txt = out.contraste.filter((c) => c.tipo === 'texto').map((c) => c.razao);
  const desab = out.contraste.filter((c) => c.tipo === 'texto-desab').map((c) => c.razao);
  const ui = out.contraste.filter((c) => ['ui', 'ui-desab', 'foco'].includes(c.tipo)).map((c) => c.razao);
  out.menorTexto = txt.length ? Math.min(...txt) : null;
  out.menorDesab = desab.length ? Math.min(...desab) : null;
  out.menorUI = ui.length ? Math.min(...ui) : null;
  out.alvoMin = out.alvos.length ? Math.min(...out.alvos.map((a) => Math.min(a.w, a.h))) : null;
  out.ariaOk = out.falhas.filter((f) => f.startsWith('aria') || f.startsWith('copy')).length === 0;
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
      fundo: g('--cor-fundo'), sup1: g('--cor-superficie-1'), sup2: g('--cor-superficie-2'), sup3: g('--cor-superficie-3'),
      linha: g('--cor-linha'), linForte: g('--cor-linha-forte'), bordaCampo: g('--cor-borda-campo'),
      texto: g('--cor-texto'), texto2: g('--cor-texto-2'), texto3: g('--cor-texto-3'), textoDesab: g('--cor-texto-desabilitado'),
      primaria: g('--cor-primaria'), primariaSuave: g('--cor-primaria-suave'), primariaHover: g('--cor-primaria-hover'),
      foco: g('--cor-foco'), aviso: g('--cor-aviso'), avisoFundo: g('--cor-aviso-fundo'), avisoBorda: g('--cor-aviso-borda'),
      erro: g('--cor-erro'), erroFundo: g('--cor-erro-fundo'), erroBorda: g('--cor-erro-borda'),
      sDiv: g('--ses-divisoria'), sSeloFundo: g('--ses-selo-fundo'), sSeloBorda: g('--ses-selo-borda'), sSeloTexto: g('--ses-selo-texto'),
      sConfFundo: g('--ses-confirmar-fundo'), sConfBorda: g('--ses-confirmar-borda'),
    };
  }
  document.documentElement.removeAttribute('data-tema');
  const pares = [
    ['Rótulo da linha (--cor-texto) × cartão (--cor-superficie-1 · 1280)', 'texto', 'sup1', 4.5],
    ['Rótulo da linha × página (--cor-fundo · 360)', 'texto', 'fundo', 4.5],
    ['Metadados (--cor-texto-2) × cartão', 'texto2', 'sup1', 4.5],
    ['Metadados × página (360)', 'texto2', 'fundo', 4.5],
    ['Nota da linha / TX-03 (--cor-texto-3) × cartão', 'texto3', 'sup1', 4.5],
    ['Nota da linha / TX-03 × página (360)', 'texto3', 'fundo', 4.5],
    ['Selo «Este aparelho»: texto (--ses-selo-texto) × fundo (--ses-selo-fundo)', 'sSeloTexto', 'sSeloFundo', 4.5],
    ['Selo: borda (--ses-selo-borda) × cartão', 'sSeloBorda', 'sup1', 3],
    ['Selo: borda × página (360)', 'sSeloBorda', 'fundo', 3],
    ['Selo: fundo (--ses-selo-fundo) × cartão', 'sSeloFundo', 'sup1', 3],
    ['Selo: fundo × página (360)', 'sSeloFundo', 'fundo', 3],
    ['Divisória (--ses-divisoria) × cartão', 'sDiv', 'sup1', 3],
    ['Divisória × página (360)', 'sDiv', 'fundo', 3],
    ['Botão secundário: texto (--cor-texto) × cartão', 'texto', 'sup1', 4.5],
    ['Botão secundário: borda (--cor-borda-campo) × cartão', 'bordaCampo', 'sup1', 3],
    ['Botão secundário: borda × página (360)', 'bordaCampo', 'fundo', 3],
    ['Botão secundário hover: fundo (--cor-superficie-2) × cartão (texto --cor-texto)', 'texto', 'sup1', 4.5],
    ['Botão desabilitado «Saindo…»: texto (--cor-texto-desabilitado) × --cor-superficie-2', 'textoDesab', 'sup2', 3],
    ['Botão desabilitado: borda (--cor-linha-forte) × --cor-superficie-2', 'linForte', 'sup2', 3],
    ['SS-02: texto (--cor-texto) × --ses-confirmar-fundo', 'texto', 'sConfFundo', 4.5],
    ['SS-02: corpo (--cor-texto-2) × --ses-confirmar-fundo', 'texto2', 'sConfFundo', 4.5],
    ['SS-02: nota (--cor-texto-3) × --ses-confirmar-fundo', 'texto3', 'sConfFundo', 4.5],
    ['SS-02: borda (--ses-confirmar-borda) × cartão', 'sConfBorda', 'sup1', 3],
    ['SS-02: fundo (--cor-superficie-2) × cartão (--cor-superficie-1)', 'sup2', 'sup1', 1],
    ['Alerta de erro: título (--cor-erro) × --cor-erro-fundo', 'erro', 'erroFundo', 4.5],
    ['Alerta de erro: texto (--cor-texto) × --cor-erro-fundo', 'texto', 'erroFundo', 4.5],
    ['Alerta de erro: borda (--cor-erro-borda) × cartão', 'erroBorda', 'sup1', 3],
    ['429 aviso: texto (--cor-texto) × --cor-aviso-fundo', 'texto', 'avisoFundo', 4.5],
    ['429 aviso: ícone (--cor-aviso) × --cor-aviso-fundo', 'aviso', 'avisoFundo', 3],
    ['429 aviso: borda (--cor-aviso-borda) × cartão', 'avisoBorda', 'sup1', 3],
    ['Anel de foco (--cor-foco) × cartão', 'foco', 'sup1', 3],
    ['Anel de foco × página (360)', 'foco', 'fundo', 3],
    ['Anel de foco × --ses-confirmar-fundo', 'foco', 'sup2', 3],
  ];
  return pares.map(([rot, a, b, min]) => {
    const escuro = +ratio(tk.escuro[a], tk.escuro[b]).toFixed(2);
    const claro = +ratio(tk.claro[a], tk.claro[b]).toFixed(2);
    return { rot, escuro, claro, min, ok: escuro >= min && claro >= min };
  });
};

/* ---------------------------------------------------------------- execução */
const b = await chromium.launch();
const res = { card: 'SES2', data: new Date().toISOString().slice(0, 10), telas: {}, estados: {}, prints: [], pares: [], observacoes: [] };

let textFalhas = 0, uiFalhas = 0, alvosAbaixo = 0, alvos48 = 0, overflowTotal = 0, ariaFalhas = 0, rmFalhas = 0, saltoFalhas = 0;
let menorTexto = 99, menorUI = 99, menorFoco = 99, quadros = 0;

/* pares de tokens */
{
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto(url('ss-01-b', 'escuro')); await p.waitForTimeout(150);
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

      /* rola o cartão até o bloco «Onde você está conectado» (fica abaixo da dobra) */
      await p.evaluate(() => {
        const sc = document.querySelector('.ms-auth__principal'), bl = document.getElementById('conta-sessoes');
        if (sc && bl) sc.scrollTop = Math.max(0, bl.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 8);
      });
      await p.waitForTimeout(120);

      const m = await p.evaluate(MEDIR);
      quadros++;

      /* copy literal + anti-copy */
      const txtBloco = await p.evaluate(() => { const b = document.getElementById('conta-sessoes'); return b ? b.textContent.replace(/\s+/g, ' ').trim() : ''; });
      for (const ex of EXIGE[slug] || []) if (!txtBloco.includes(ex)) m.falhas.push('copy: falta «' + ex.slice(0, 60) + '»');
      const bloco = await p.evaluate(() => {
        const b = document.getElementById('conta-sessoes');
        if (!b) return null;
        const sc = document.querySelector('.ms-auth__principal');
        const bb = b.getBoundingClientRect(), sb = sc.getBoundingClientRect();
        return { topo: Math.round(bb.top - sb.top), fim: Math.round(bb.bottom - sb.top), visivel: Math.round(sb.height), cortado: bb.bottom > sb.bottom + 1 };
      });

      const nome = `${slug}-${w}--${tema}`;
      await p.screenshot({ path: path.join(PRINTS, nome + '.png') });
      res.prints.push(nome + '.png');

      /* bloco maior que a viewport → segundo print no rodapé do bloco */
      if (bloco && bloco.cortado) {
        await p.evaluate(() => {
          const sc = document.querySelector('.ms-auth__principal'), bl = document.getElementById('conta-sessoes');
          sc.scrollTop = Math.max(0, bl.getBoundingClientRect().bottom - sc.getBoundingClientRect().top + sc.scrollTop - sc.clientHeight + 8);
        });
        await p.waitForTimeout(120);
        await p.screenshot({ path: path.join(PRINTS, nome + '-rodape.png') });
        res.prints.push(nome + '-rodape.png');
        res.observacoes.push(`${tid} ${w} ${tema}: bloco mais alto que a viewport (${bloco.fim - bloco.topo}px) → 2º print «-rodape»`);
      }

      /* Tab: ordem de foco dentro de .ses-* e anel real (:focus-visible) — só no tema escuro.
         Sem controles (estado A / C) não se aplica. */
      let focoInfo = null;
      if (tema === 'escuro') {
        const temControles = await p.evaluate(() => {
          const b = document.getElementById('conta-sessoes');
          return !!(b && b.querySelector('button, a[href]'));
        });
        if (temControles) {
          await p.evaluate(() => {
            const s = document.querySelector('.ms-skip-link');
            if (s && typeof s.focus === 'function') s.focus();
            else if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
          });
          const ordem = [];
          for (let i = 0; i < 34; i++) {
            await p.keyboard.press('Tab');
            const info = await p.evaluate((rootsSel) => {
              const a = document.activeElement;
              if (!a) return null;
              const cs = getComputedStyle(a);
              return {
                txt: (a.getAttribute('aria-label') || a.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 44),
                dentro: !!(a.closest && a.closest(rootsSel)),
                fv: a.matches(':focus-visible'),
                outline: cs.outlineStyle + ' ' + cs.outlineWidth,
                offset: cs.outlineOffset,
              };
            }, ROOTS);
            if (!info) break;
            if (info.dentro) {
              if (ordem.length && info.txt === ordem[0]) break; /* voltou ao início = ciclo completo */
              ordem.push(info.txt);
              if (!info.fv || info.outline.startsWith('none') || parseFloat(info.outline.split(' ')[1]) < 2) {
                m.falhas.push('foco: anel ausente em ' + info.txt + ' (' + info.outline + ')');
              }
              focoInfo = focoInfo || { primeiro: info.txt, outline: info.outline, offset: info.offset, fv: info.fv };
            }
          }
          m.foco = { ordem, ...(focoInfo || {}) };
          if (!ordem.length) m.falhas.push('foco: nenhum controle do bloco alcançado por Tab');
        } else {
          m.foco = { ordem: [], naoAplicavel: 'sem controles no bloco (estado A / C)' };
        }
      }

      res.telas[slug].views[chave][tema] = { ...m, bloco };
      textFalhas += m.falhas.filter((f) => f.startsWith('texto')).length;
      uiFalhas += m.falhas.filter((f) => f.startsWith('ui') || f.startsWith('foco<') || f.startsWith('desab')).length;
      ariaFalhas += m.falhas.filter((f) => f.startsWith('aria') || f.startsWith('copy')).length;
      alvosAbaixo += m.falhas.filter((f) => f.startsWith('alvo<44')).length;
      alvos48 += m.falhas.filter((f) => f.startsWith('alvo<48')).length;
      overflowTotal += (m.overflowDoc > 0 ? 1 : 0) + m.scrollers.filter((s) => s.over > 0).length
        + m.falhas.filter((f) => f.startsWith('overflow') || f.startsWith('vaza') || f.startsWith('espaco') || f.startsWith('alinhamento') || f.startsWith('layout')).length;
      if (m.menorTexto != null) menorTexto = Math.min(menorTexto, m.menorTexto);
      if (m.menorUI != null) menorUI = Math.min(menorUI, m.menorUI);
      for (const c of m.contraste) if (c.tipo === 'foco') menorFoco = Math.min(menorFoco, c.razao);
      await p.close();
    }
  }
}

/* salto A → B (1 outro): altura do bloco, por viewport */
res.salto = {};
for (const [w, h] of VIEWS) {
  const chave = w + 'x' + h;
  let pior = 0, det = {};
  for (const tema of TEMAS) {
    const a = res.telas['ss-01-a'].views[chave][tema].medidas.alturaBloco;
    const b1 = res.telas['ss-01-b-1-outro'].views[chave][tema].medidas.alturaBloco;
    det[tema] = { a, b: b1, delta: Math.abs(a - b1) };
    pior = Math.max(pior, Math.abs(a - b1));
  }
  res.salto[chave] = { ...det, pior };
  if (pior > 8) { saltoFalhas++; res.observacoes.push(`salto A→B (1 outro) em ${chave}: ${pior}px (> 8)`); }
}
res.resumo_salto = { '360': res.salto['360x800'].pior, '1280': res.salto['1280x720'].pior };

/* folha de estados C81…C88 (1100×760 × 2 temas) */
for (const tema of TEMAS) {
  const p = await b.newPage({ viewport: { width: 1100, height: 760 }, deviceScaleFactor: 1 });
  await p.goto(url('_estados', tema)); await p.waitForTimeout(180);
  const m = await p.evaluate(MEDIR);
  quadros++;
  const nome = `estados-ses2-1100--${tema}`;
  await p.screenshot({ path: path.join(PRINTS, nome + '.png'), fullPage: true });
  res.prints.push(nome + '.png');
  res.estados[tema] = m;
  textFalhas += m.falhas.filter((f) => f.startsWith('texto')).length;
  uiFalhas += m.falhas.filter((f) => f.startsWith('ui') || f.startsWith('foco<') || f.startsWith('desab')).length;
  ariaFalhas += m.falhas.filter((f) => f.startsWith('aria') || f.startsWith('copy')).length;
  alvosAbaixo += m.falhas.filter((f) => f.startsWith('alvo<44')).length;
  alvos48 += m.falhas.filter((f) => f.startsWith('alvo<48')).length;
  overflowTotal += (m.overflowDoc > 0 ? 1 : 0) + m.falhas.filter((f) => f.startsWith('overflow') || f.startsWith('vaza') || f.startsWith('alinhamento') || f.startsWith('layout')).length;
  if (m.menorTexto != null) menorTexto = Math.min(menorTexto, m.menorTexto);
  if (m.menorUI != null) menorUI = Math.min(menorUI, m.menorUI);
  await p.close();
}

/* prefers-reduced-motion: peças novas sem transição/animação (linha some sem colapso) */
for (const tema of TEMAS) {
  const ctx = await b.newContext({ viewport: { width: 360, height: 800 }, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.goto(url('ss-01-b', tema)); await p.waitForTimeout(120);
  const rm = await p.evaluate(() => {
    const d = (sel) => { const el = document.querySelector(sel); if (!el) return null; const cs = getComputedStyle(el); return { dur: cs.transitionDuration, prop: cs.transitionProperty, anim: cs.animationName }; };
    return { linha: d('.ses-linha'), acao: d('.ses-acao'), bloco: d('.ses-bloco'), esqueletoBarra: d('.ms-esqueleto') };
  });
  /* none/0 ou o 0,01 ms global do DS (prefers-reduced-motion) → aceito; qualquer coisa ≥ 1 ms reprova */
  const q = (x) => x.dur.split(',').every((v) => parseFloat(v) <= 0.001);
  const ok = ['linha', 'acao', 'bloco'].every((k) => !rm[k] || q(rm[k]));
  const esqOk = !rm.esqueletoBarra || q(rm.esqueletoBarra);
  res['reducedMotion_' + tema] = { ...rm, ok: ok && esqOk };
  if (!(ok && esqOk)) rmFalhas++;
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
  reduced_motion_falhas: rmFalhas,
  salto_a_b_360: res.resumo_salto['360'],
  salto_a_b_1280: res.resumo_salto['1280'],
  salto_falhas: saltoFalhas,
  pares_falhas: res.falhasPares || 0,
  menor_texto: +menorTexto.toFixed(2),
  menor_ui: +menorUI.toFixed(2),
  menor_foco: +menorFoco.toFixed(2),
};
res.falhas_total = textFalhas + uiFalhas + alvosAbaixo + alvos48 + overflowTotal + ariaFalhas + rmFalhas + (res.falhasPares || 0) + saltoFalhas;
res.resumo.falhas_total = res.falhas_total;

fs.writeFileSync(path.join(PRINTS, 'medicoes.json'), JSON.stringify(res, null, 2));
console.log('quadros:', quadros, '| prints:', res.prints.length, '| falhas texto:', textFalhas, '| ui:', uiFalhas, '| alvos<44:', alvosAbaixo,
  '| alvos<48:', alvos48, '| overflow/layout:', overflowTotal, '| aria/copy:', ariaFalhas, '| reduced-motion:', rmFalhas,
  '| pares:', res.falhasPares || 0, '| salto>8:', saltoFalhas, '| total:', res.falhas_total);
console.log('menores — texto:', res.resumo.menor_texto, '| ui:', res.resumo.menor_ui, '| foco:', res.resumo.menor_foco,
  '| salto 360:', res.resumo_salto['360'], 'px | salto 1280:', res.resumo_salto['1280'], 'px');
if (res.falhas_total > 0) {
  const fs2 = [];
  for (const [slug, t] of Object.entries(res.telas)) for (const [vp, temas] of Object.entries(t.views)) for (const [tema, d] of Object.entries(temas)) for (const f of d.falhas) fs2.push(`${slug} ${vp} ${tema}: ${f}`);
  for (const [tema, d] of Object.entries(res.estados)) for (const f of d.falhas) fs2.push(`_estados ${tema}: ${f}`);
  for (const par of res.pares) if (!par.ok) fs2.push(`par ${par.rot}: escuro ${par.escuro} claro ${par.claro} (mín ${par.min})`);
  console.log('FALHAS:\n' + fs2.slice(0, 80).join('\n'));
  process.exitCode = 1;
}
await b.close();
