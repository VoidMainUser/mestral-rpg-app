#!/usr/bin/env node
/* IB2 · Barra de topo — medição (Chromium headless/Playwright)
 *
 *   node ux/25-barra-topo-icones-ui/03-dossiers/medir.mjs
 *
 * Mede, nas 9 telas × 2 viewports (360×800, 1280×720) × 2 temas:
 *   · geometria do cabeçalho (.app-cab): alvos, respiro entre botões, truncamento do título
 *   · «< Mesa» (.voltar-link): alvo, posição acima das sub-abas, não-sticky
 *   · contraste de ícone/borda/anel de foco/texto (WCAG 2.x) — 0 falhas ou lista
 *   · overflow horizontal e rolagem
 *   · aria (nome, aria-current, title) e ordem de foco (Tab)
 *   · ícones: máscara rasterizada (cobertura, furo central, elementos radiais, IoU engrenagem×sol)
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
  ['TB-01', 'mesa'],
  ['TB-02', 'ajuda'],
  ['TB-03', 'membros-mestre'],
  ['TB-04', 'membros-jogador'],
  ['TB-05', 'convites'],
  ['TB-06', 'ajustes'],
  ['TB-07', 'sua-conta'],
  ['TB-08', 'minhas-campanhas'],
  ['TB-10', 'campanha-carregando'],
];
const VIEWS = [[360, 800], [1280, 720]];
const TEMAS = ['escuro', 'claro'];

const n2 = (x) => Number(x.toFixed(2));
const url = (arq, tema) => pathToFileURL(path.join(RAIZ, 'telas', arq + '.html')).href + '?tema=' + tema;
const catUrl = () => pathToFileURL(path.join(RAIZ, 'index.html')).href;

/* ---------------------------------------------------------------- helpers no browser */
const Helpers = () => {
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
  const rect = (el) => { const b = el.getBoundingClientRect(); return { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height) }; };
  return { parse, lum, ratio, bgDe, rect };
};

const MEDIR = () => {
  const H = (/* inlined */) => 0;
  const parse = (c) => { const m = String(c).match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(',').map((s) => parseFloat(s)); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const bgDe = (el) => { let e = el; while (e && e !== document.documentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0.99) return c; e = e.parentElement; } return parse(getComputedStyle(document.body).backgroundColor); };
  const rect = (el) => { const b = el.getBoundingClientRect(); return { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height) }; };
  const hex2 = (h) => { const m = String(h).trim().replace('#', ''); if (m.length !== 6) return null; return { r: parseInt(m.slice(0, 2), 16), g: parseInt(m.slice(2, 4), 16), b: parseInt(m.slice(4, 6), 16), a: 1 }; };
  const cssVar = (n) => { const v = getComputedStyle(document.documentElement).getPropertyValue(n).trim() || getComputedStyle(document.body).getPropertyValue(n).trim(); return parse(v) || hex2(v); };

  const r = { alvos: [], contraste: [], overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    doc: [document.documentElement.scrollWidth, document.documentElement.clientWidth, document.documentElement.scrollHeight], aria: [], falhas: [] };

  const cab = document.querySelector('.app-cab');
  if (cab) {
    r.cab = rect(cab);
    r.cabBg = getComputedStyle(cab).backgroundColor;
    r.cabFilhos = Array.from(cab.children).map((c) => ({ cls: c.className, ...rect(c) }));
    const t = cab.querySelector('.app-cab__t b');
    if (t) {
      const cs = getComputedStyle(t);
      r.titulo = { w: Math.round(t.getBoundingClientRect().width), scroll: t.scrollWidth, client: t.clientWidth, trunca: t.scrollWidth > t.clientWidth + 1,
        ellipsis: cs.textOverflow === 'ellipsis', nowrap: cs.whiteSpace === 'nowrap', texto: t.textContent };
    }
    const papel = cab.querySelector('.app-cab__t small');
    r.papel = papel ? { texto: papel.textContent, ...rect(papel) } : null;
    const btns = Array.from(cab.querySelectorAll('.ms-topo-btn'));
    r.topBtns = btns.map((b) => ({ ...rect(b), aria: b.getAttribute('aria-label'), title: b.getAttribute('title'), current: b.getAttribute('aria-current'),
      icone: (b.querySelector('use') || {}).getAttribute ? b.querySelector('use').getAttribute('href') : null, cor: getComputedStyle(b).color, bg: getComputedStyle(b).backgroundColor, borda: getComputedStyle(b).borderColor }));
    if (btns.length >= 2) {
      r.gaps = [];
      for (let i = 1; i < btns.length; i++) {
        const a = btns[i - 1].getBoundingClientRect(), b = btns[i].getBoundingClientRect();
        r.gaps.push(Math.round(b.left - a.right));
      }
    }
    const back = cab.querySelector('.app-cab__voltar') || cab.querySelector('.ms-topo-btn');
    if (back) r.voltarCab = { ...rect(back), aria: back.getAttribute('aria-label') };
    const vv = cab.querySelector('.app-cab__voltar');
    if (vv) { const bv = bgDe(vv); r.voltarEstado = { bg: 'rgb(' + bv.r + ',' + bv.g + ',' + bv.b + ')', cor: getComputedStyle(vv).color, bgCab: getComputedStyle(cab).backgroundColor }; }
  }

  // REV17-01: todo <use> renderizado precisa de caixa (getBBox > 0). <use> em ancestral display:none (abas/dock do outro viewport) não conta como falha.
  {
    const us = Array.from(document.querySelectorAll('use'));
    const info = { total: us.length, visiveis: 0, ocultos: 0, vazios: [] };
    for (const u of us) {
      const host = u.ownerSVGElement || u.parentElement;
      const hb = host ? host.getBoundingClientRect() : { width: 0, height: 0 };
      if (!(hb.width > 0 && hb.height > 0)) { info.ocultos++; continue; }
      info.visiveis++;
      let w = 0, h = 0;
      try { const bb = u.getBBox(); w = bb.width; h = bb.height; } catch (e) {}
      if (!(w > 0) || !(h > 0)) {
        const href = u.getAttribute('href') || u.getAttribute('xlink:href') || '?';
        const alvo = u.closest('a,button') ? (u.closest('a,button').getAttribute('aria-label') || u.closest('a,button').className) : (u.parentElement ? u.parentElement.getAttribute('class') : '?');
        const item = href + ' em ' + alvo;
        info.vazios.push(item);
        r.falhas.push('use-vazio: ' + item);
      }
    }
    r.uses = info;
  }

  const vl = document.querySelector('.voltar-link');
  if (vl) {
    const cs = getComputedStyle(vl);
    r.mesaVoltar = { ...rect(vl), aria: vl.getAttribute('aria-label'), texto: vl.textContent.trim(), href: vl.getAttribute('href'),
      posicao: cs.position, cor: cs.color, bg: bgDe(vl), tamanho: cs.fontSize, peso: cs.fontWeight, sublinhado: cs.textDecorationLine,
      outline: cs.outlineWidth + ' ' + cs.outlineStyle + ' ' + cs.outlineColor };
    const sa = document.querySelector('.app-subabas');
    r.subabas = sa ? rect(sa) : null;
    const h1 = document.querySelector('h1');
    r.h1 = h1 ? rect(h1) : null;
  }

  // todos os alvos interativos do topo + «< Mesa»
  const controles = Array.from(document.querySelectorAll('.app-cab a, .app-cab button, .ms-auth-topo a, .ms-auth-topo button, .pub-cab a, .pub-cab button, .voltar-link'));
  for (const el of controles) {
    const b = el.getBoundingClientRect();
    if (!b.width || !b.height) continue;
    const item = { alvo: (el.getAttribute('aria-label') || el.textContent.trim().slice(0, 30)), w: Math.round(b.width), h: Math.round(b.height) };
    r.alvos.push(item);
    if (Math.min(b.width, b.height) < 44) r.falhas.push('alvo <44: ' + item.alvo + ' ' + item.w + '×' + item.h);
  }

  // contraste dos ícones e do texto do topo (cor computada × fundo efetivo)
  const cabBg = cab ? parse(getComputedStyle(cab).backgroundColor) : (document.querySelector('.ms-auth-topo') ? parse(getComputedStyle(document.querySelector('.ms-auth-topo')).backgroundColor) : parse(getComputedStyle(document.querySelector('.pub-cab')).backgroundColor));
  const icones = Array.from(document.querySelectorAll('.app-cab .ms-topo-btn, .pub-cab .ms-topo-btn, .ms-auth-topo .ms-topo-btn'));
  for (const b of icones) {
    const cs = getComputedStyle(b);
    const cor = parse(cs.color);
    const bgProprio = parse(cs.backgroundColor);
    const atual = b.getAttribute('aria-current') === 'page';
    const fundo = atual && bgProprio && bgProprio.a > 0.99 ? bgProprio : cabBg;
    const razao = ratio(cor, fundo);
    const item = { tipo: 'icone', onde: b.className.replace('ms-topo-btn', '').trim() || 'topo', aria: b.getAttribute('aria-label'), atual, razao: +razao.toFixed(2), cor: cs.color, fundo: 'rgb(' + fundo.r + ',' + fundo.g + ',' + fundo.b + ')' };
    r.contraste.push(item);
    if (razao < 3) r.falhas.push('icone <3:1: ' + item.aria + ' ' + item.razao);
    if (atual) {
      const borda = parse(cs.borderTopColor);
      const rb = ratio(borda, cabBg);
      r.contraste.push({ tipo: 'borda', onde: 'borda do atual', aria: b.getAttribute('aria-label'), atual: true, razao: +rb.toFixed(2), cor: cs.borderTopColor });
      if (rb < 3) r.falhas.push('borda <3:1: ' + rb.toFixed(2));
    }
  }
  if (cab) {
    const voltar = cab.querySelector('.app-cab__voltar');
    if (voltar) {
      const cs = getComputedStyle(voltar);
      const razao = ratio(parse(cs.color), cabBg);
      r.contraste.push({ tipo: 'texto', onde: '← Campanhas', aria: 'Voltar para Campanhas', razao: +razao.toFixed(2), cor: cs.color });
      if (razao < 4.5) r.falhas.push('texto <4.5:1: ← Campanhas ' + razao.toFixed(2));
    }
    const p = cab.querySelector('.app-cab__t small');
    if (p) { const razao = ratio(parse(getComputedStyle(p).color), cabBg); r.contraste.push({ tipo: 'texto', onde: 'papel', aria: p.textContent, razao: +razao.toFixed(2), cor: getComputedStyle(p).color }); if (razao < 4.5) r.falhas.push('texto <4.5:1: papel ' + razao.toFixed(2)); }
  }
  if (vl) {
    const cs = getComputedStyle(vl);
    const razao = ratio(parse(cs.color), bgDe(vl));
    r.contraste.push({ tipo: 'texto', onde: '«< Mesa»', aria: 'Voltar para a Mesa', razao: +razao.toFixed(2), cor: cs.color });
    if (razao < 4.5) r.falhas.push('texto <4.5:1: «< Mesa» ' + razao.toFixed(2));
  }
  // anel de foco (token) contra o fundo do cabeçalho e contra o fundo da página
  const foco = cssVar('--cor-foco');
  if (foco && cabBg) { const rf = ratio(foco, cabBg); r.foco = { razao: +rf.toFixed(2), cor: 'rgb(' + foco.r + ',' + foco.g + ',' + foco.b + ')' }; if (rf < 3) r.falhas.push('foco <3:1: ' + rf.toFixed(2)); }
  // anel de foco real: foca o 1º botão do topo e lê o outline computado
  const primeiro = document.querySelector('.app-cab .ms-topo-btn, .pub-cab .ms-topo-btn, .ms-auth-topo .ms-topo-btn');
  if (primeiro) { primeiro.focus(); const cs = getComputedStyle(primeiro); r.focoReal = { outline: cs.outlineWidth + ' ' + cs.outlineStyle + ' ' + cs.outlineColor, offset: cs.outlineOffset, ehFocusVisible: primeiro.matches(':focus-visible') }; }

  // aria
  for (const el of document.querySelectorAll('.app-cab [aria-label], .ms-auth-topo [aria-label], .pub-cab [aria-label], .voltar-link')) {
    r.aria.push({ tag: el.tagName.toLowerCase(), aria: el.getAttribute('aria-label'), title: el.getAttribute('title'), current: el.getAttribute('aria-current'), href: el.getAttribute('href') });
  }
  r.status = document.querySelectorAll('[role="status"], [aria-live]').length;
  return r;
};

/* ---------------------------------------------------------------- ícones (máscara rasterizada) */
const MEDIR_ICONES = async () => {
  const parse = (c) => { const m = String(c).match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(',').map((s) => parseFloat(s)); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const cores = {};
  for (const tema of ['escuro', 'claro']) {
    if (tema === 'claro') document.documentElement.setAttribute('data-tema', 'claro'); else document.documentElement.removeAttribute('data-tema');
    const cs = getComputedStyle(document.documentElement);
    cores[tema] = {
      icone: cs.getPropertyValue('--cor-texto-2').trim(), iconeForte: cs.getPropertyValue('--cor-texto').trim(),
      header: cs.getPropertyValue('--cor-superficie-1').trim(), hover: cs.getPropertyValue('--cor-superficie-2').trim(),
      pressionado: cs.getPropertyValue('--cor-superficie-3').trim(),
      primaria: cs.getPropertyValue('--cor-primaria').trim(), primariaSuave: cs.getPropertyValue('--cor-primaria-suave').trim(),
      foco: cs.getPropertyValue('--cor-foco').trim(), fundo: cs.getPropertyValue('--cor-fundo').trim(),
      linhaForte: cs.getPropertyValue('--cor-linha-forte').trim(),
    };
  }
  document.documentElement.removeAttribute('data-tema');
  const hex = (h) => { const m = h.replace('#', ''); return { r: parseInt(m.slice(0, 2), 16), g: parseInt(m.slice(2, 4), 16), b: parseInt(m.slice(4, 6), 16), a: 1 }; };

  async function mascara(id, size, cor, fundo) {
    const sym = document.getElementById(id);
    const inner = sym ? sym.innerHTML : '';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}"><g style="color:${cor};fill:none;stroke:${cor};stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round">${inner}</g></svg>`;
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await img.decode();
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d'); g.fillStyle = fundo; g.fillRect(0, 0, size, size); g.drawImage(img, 0, 0, size, size);
    const d = g.getImageData(0, 0, size, size).data;
    const bg = hex(fundo); const mask = new Uint8Array(size * size);
    let n = 0;
    for (let i = 0; i < size * size; i++) {
      const p = { r: d[i * 4], g: d[i * 4 + 1], b: d[i * 4 + 2] };
      const dist = Math.abs(lum(p) - lum(bg));
      const m = dist > 0.06 || Math.abs(p.r - bg.r) + Math.abs(p.g - bg.g) + Math.abs(p.b - bg.b) > 60;
      mask[i] = m ? 1 : 0; n += mask[i];
    }
    return { mask, size, cobertura: +(100 * n / (size * size)).toFixed(1) };
  }
  function centro(m) { const i = (m.size / 2 | 0) * m.size + (m.size / 2 | 0); return !!m.mask[i]; }
  function radiais(m, rUnid) {
    const R = rUnid * m.size / 24; let tr = 0, prev = null;
    for (let a = 0; a < 360; a++) {
      const x = Math.round(m.size / 2 + R * Math.cos(a * Math.PI / 180)); const y = Math.round(m.size / 2 + R * Math.sin(a * Math.PI / 180));
      const v = (x >= 0 && y >= 0 && x < m.size && y < m.size) ? m.mask[y * m.size + x] : 0;
      if (prev !== null && v !== prev) tr++;
      prev = v;
    }
    return tr;
  }
  function iou(a, b) { let i = 0, u = 0; for (let k = 0; k < a.mask.length; k++) { const x = a.mask[k], y = b.mask[k]; i += x && y; u += x || y; } return u ? +(i / u).toFixed(3) : 0; }

  const out = {};
  for (const id of ['i-engrenagem', 'i-sol', 'i-lua', 'i-ajuda', 'i-seta-esquerda']) {
    const nome = id.replace('i-', '');
    const m20 = await mascara(id, 20, cores.escuro.icone, cores.escuro.header);
    const m24 = await mascara(id, 24, cores.escuro.icone, cores.escuro.header);
    const m44 = await mascara(id, 44, cores.escuro.icone, cores.escuro.header);
    const item = { cobertura_20: m20.cobertura, cobertura_24: m24.cobertura, cobertura_44: m44.cobertura, centro_furo_24: !centro(m24) };
    if (nome === 'engrenagem') item.radiais_24 = radiais(m24, 8.9);
    if (nome === 'sol') item.radiais_24 = radiais(m24, 8.1);
    item.contraste_escuro = +ratio(hex(cores.escuro.icone), hex(cores.escuro.header)).toFixed(2);
    item.contraste_claro = +ratio(hex(cores.claro.icone), hex(cores.claro.header)).toFixed(2);
    out[nome] = item;
  }
  const e20 = await mascara('i-engrenagem', 20, cores.escuro.icone, cores.escuro.header);
  const s20 = await mascara('i-sol', 20, cores.escuro.icone, cores.escuro.header);
  const e24 = await mascara('i-engrenagem', 24, cores.escuro.icone, cores.escuro.header);
  const s24 = await mascara('i-sol', 24, cores.escuro.icone, cores.escuro.header);
  const pares = [];
  for (const [rot, a, b] of [['texto/ícone repouso × cabeçalho', 'icone', 'header'], ['ícone hover × superfície-2', 'iconeForte', 'hover'], ['borda hover (linha-forte) × superfície-2', 'linhaForte', 'hover'],
    ['ícone pressionado × superfície-3', 'iconeForte', 'pressionado'], ['borda pressionado (texto-2) × superfície-3', 'icone', 'pressionado'],
    ['destino atual: primária × primária-suave', 'primaria', 'primariaSuave'], ['anel de foco × cabeçalho', 'foco', 'header'], ['anel de foco × fundo', 'foco', 'fundo']]) {
    pares.push({ rot, escuro: +ratio(hex(cores.escuro[a]), hex(cores.escuro[b])).toFixed(2), claro: +ratio(hex(cores.claro[a]), hex(cores.claro[b])).toFixed(2) });
  }
  return { icones: out, iou: { '20': iou(e20, s20), '24': iou(e24, s24) }, pares, cores: cores };
};

/* ---------------------------------------------------------------- execução */
const b = await chromium.launch();
const res = { card: 'IB2', data: new Date().toISOString().slice(0, 10), telas: {}, prints: [], pares: [], icones: {}, iou: {} };

// 1) ícones (na página do catálogo, que tem o sprite completo)
{
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  await p.goto(catUrl()); await p.waitForTimeout(300);
  const ic = await p.evaluate(MEDIR_ICONES);
  res.icones = ic.icones; res.iou = ic.iou; res.pares = ic.pares; res.cores = ic.cores;
  res.catalogoUses = await p.evaluate(() => {
    const us = Array.from(document.querySelectorAll('use')); const out = { total: us.length, visiveis: 0, vazios: [] };
    for (const u of us) {
      const host = u.ownerSVGElement || u.parentElement; const hb = host ? host.getBoundingClientRect() : { width: 0, height: 0 };
      if (!(hb.width > 0 && hb.height > 0)) continue;
      out.visiveis++;
      let w = 0; try { w = u.getBBox().width; } catch (e) {}
      if (!(w > 0)) out.vazios.push(u.getAttribute('href'));
    }
    return out;
  });
  for (const [sel, nome] of [['#icones', 'catalogo-icones-20-24-44'], ['#estados', 'catalogo-estados-botao-topo']]) {
    const el = await p.$(sel);
    if (el) { const arq = path.join(PRINTS, nome + '.png'); await el.screenshot({ path: arq }); res.prints.push(nome + '.png'); }
  }
  await p.close();
}

// 2) telas
let textFalhas = 0, iconFalhas = 0, alvosAbaixo = 0, overflowTotal = 0, menorIcone = 99, menorTexto = 99, menorFoco = 99;
let hoverFalhas = 0, hoverOk = 0, usesVazios = 0, usesVisiveis = 0, usesOcultos = 0;
for (const [tid, arq] of TELAS) {
  res.telas[arq] = { id: tid, views: {} };
  for (const [w, h] of VIEWS) {
    const chave = w + 'x' + h;
    res.telas[arq].views[chave] = {};
    for (const tema of TEMAS) {
      const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
      await p.goto(url(arq, tema)); await p.waitForTimeout(180);
      const m = await p.evaluate(MEDIR);
      // faixa sticky das sub-abas (REV16-03): altura visível + scroll-margin-top do h1
      if (tema === 'escuro' && ['membros-mestre', 'membros-jogador', 'convites', 'ajustes'].includes(arq)) {
        m.sticky = await p.evaluate(async () => {
          const sc = document.querySelector('.app-corpo'); const sa = document.querySelector('.app-subabas'); const h1 = document.querySelector('h1');
          const out = { temSubabas: !!sa };
          if (sa) {
            const filler = document.createElement('div'); filler.style.height = '1200px'; sc.querySelector('.app-col').appendChild(filler);
            sc.scrollTop = 400; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
            const sr = sc.getBoundingClientRect(); const ar = sa.getBoundingClientRect();
            const visTop = Math.max(ar.top, sr.top); const visBot = Math.min(ar.bottom, sr.bottom);
            out.faixaVisivel = Math.round(Math.max(0, visBot - visTop));
            out.faixaTop = Math.round(ar.top - sr.top); out.subabasTopCss = getComputedStyle(sa).top; out.subabasPos = getComputedStyle(sa).position;
            if (h1) {
              out.scrollMarginTop = getComputedStyle(h1).scrollMarginTop;
              h1.focus(); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
              const hr = h1.getBoundingClientRect(); const ar2 = sa.getBoundingClientRect(); const sr2 = sc.getBoundingClientRect();
              out.h1TopDepoisDoFoco = Math.round(hr.top - sr2.top); out.faixaBottomDepoisDoFoco = Math.round(ar2.bottom - sr2.top);
              out.h1VisivelAbaixoDaFaixa = hr.top >= ar2.bottom;
            }
            filler.remove(); sc.scrollTop = 0;
          }
          return out;
        });
      }
      // ordem de foco (Tab) — só na primeira combinação de cada tela/viewport
      if (tema === 'escuro') {
        const ordem = [];
        await p.evaluate(() => { const s = document.querySelector('.ms-skip-link'); if (s) s.focus(); else if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
        ordem.push('Pular para o conteúdo (skip-link)');
        for (let i = 0; i < 9; i++) {
          await p.keyboard.press('Tab');
          ordem.push(await p.evaluate(() => { const a = document.activeElement; return a ? (a.getAttribute('aria-label') || a.textContent.trim().slice(0, 24) || a.tagName) : null; }));
        }
        m.ordemFoco = ordem.filter(Boolean);
      }
      const nome = `${arq}-${w}--${tema}`;
      await p.screenshot({ path: path.join(PRINTS, nome + '.png') });
      res.prints.push(nome + '.png');

      // REV17-03: hover real do «← Campanhas» — o fundo tem de mudar para --cor-superficie-2
      if (await p.$('.app-cab .app-cab__voltar')) {
        await p.hover('.app-cab .app-cab__voltar');
        await p.waitForTimeout(220);
        const vh = await p.evaluate(() => {
          const parse = (c) => { const m = String(c).match(/rgba?\(([^)]+)\)/); if (!m) return null; const q = m[1].split(',').map((s) => parseFloat(s)); return { r: q[0], g: q[1], b: q[2], a: q.length > 3 ? q[3] : 1 }; };
          const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
          const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
          const v = document.querySelector('.app-cab .app-cab__voltar'); const cab = document.querySelector('.app-cab');
          const cs = getComputedStyle(v); const cbg = getComputedStyle(cab).backgroundColor; const cabBg = parse(cbg);
          const bg = parse(cs.backgroundColor); const cor = parse(cs.color);
          const d = Math.abs(bg.r - cabBg.r) + Math.abs(bg.g - cabBg.g) + Math.abs(bg.b - cabBg.b);
          return { cabBg: cbg, hoverBg: cs.backgroundColor, hoverCor: cs.color, razaoHover: +ratio(cor, bg).toFixed(2), fundoMudou: d > 6 };
        });
        m.voltarHover = { ...(m.voltarEstado || {}), ...vh, corMudou: m.voltarEstado ? m.voltarEstado.cor !== vh.hoverCor : false };
        if (!m.voltarHover.fundoMudou) { m.falhas.push('hover: ← Campanhas sem fundo de hover'); hoverFalhas++; } else hoverOk++;
        if (arq === 'mesa' && w === 1280) {
          const el = await p.$('.app-cab');
          if (el) { const arqP = `hover-voltar-1280--${tema}.png`; await el.screenshot({ path: path.join(PRINTS, arqP) }); res.prints.push(arqP); }
          res.hoverVoltar = res.hoverVoltar || {};
          res.hoverVoltar[tema] = { repousoBg: m.voltarHover.bg, repousoCor: m.voltarHover.cor, cabBg: vh.cabBg, hoverBg: vh.hoverBg, hoverCor: vh.hoverCor, razaoHover: vh.razaoHover, fundoMudou: vh.fundoMudou };
        }
      }
      if (m.uses) { usesVazios += m.uses.vazios.length; usesVisiveis += m.uses.visiveis; usesOcultos += m.uses.ocultos; }
      res.telas[arq].views[chave][tema] = m;
      textFalhas += m.falhas.filter((f) => f.startsWith('texto')).length;
      iconFalhas += m.falhas.filter((f) => f.startsWith('icone') || f.startsWith('borda')).length;
      overflowTotal += m.overflow > 0 ? 1 : 0;
      res.telas[arq].views[chave][tema].alvosAbaixo = m.falhas.filter((f) => f.startsWith('alvo')).length;
      alvosAbaixo += res.telas[arq].views[chave][tema].alvosAbaixo;
      for (const c of m.contraste) {
        if (c.tipo === 'icone' || c.tipo === 'borda') menorIcone = Math.min(menorIcone, c.razao);
        if (c.tipo === 'texto') menorTexto = Math.min(menorTexto, c.razao);
      }
      if (m.foco) menorFoco = Math.min(menorFoco, m.foco.razao);
      await p.close();
    }
  }
}

const catVazios = res.catalogoUses ? res.catalogoUses.vazios.length : 0;
res.resumo = {
  textos_falhas: textFalhas,
  ui_falhas: iconFalhas + alvosAbaixo,
  alvos_abaixo: alvosAbaixo,
  overflow: overflowTotal,
  menor_icone: +menorIcone.toFixed(2),
  menor_texto: +menorTexto.toFixed(2),
  menor_foco: +menorFoco.toFixed(2),
  prints: res.prints.length,
  quadros: TELAS.length * VIEWS.length * TEMAS.length,
  uses_vazios: usesVazios + catVazios,
  uses_visiveis: usesVisiveis + (res.catalogoUses ? res.catalogoUses.visiveis : 0),
  uses_ocultos: usesOcultos,
  hover_falhas: hoverFalhas,
  hover_ok: hoverOk,
};
res.falhas_total = textFalhas + iconFalhas + alvosAbaixo + overflowTotal + usesVazios + catVazios + hoverFalhas;
fs.writeFileSync(path.join(PRINTS, 'medicoes.json'), JSON.stringify(res, null, 2));
console.log('prints:', res.prints.length, '| quadros:', res.resumo.quadros, '| falhas texto:', textFalhas, '| falhas icone/borda:', iconFalhas, '| alvos<44:', alvosAbaixo, '| overflow:', overflowTotal, '| uses vazios:', res.resumo.uses_vazios, '| hover ok:', hoverOk, 'falhas:', hoverFalhas, '| falhas_total:', res.falhas_total);
console.log('ícones:', JSON.stringify(res.icones));
console.log('IoU engrenagem×sol:', JSON.stringify(res.iou));
console.log('pares:', JSON.stringify(res.pares));
console.log('hover ← Campanhas:', JSON.stringify(res.hoverVoltar));
await b.close();
if (res.falhas_total > 0) { console.error('FALHAS:', res.falhas_total); process.exitCode = 1; }
