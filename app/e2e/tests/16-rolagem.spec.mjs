// IB5 · ROLAGEM DAS TELAS (TO-25…TO-29) — FIX-IB5/REV18-01…03
//
// Cobertura (ROTAS em app/web/src/router.js = 50 padrões):
//   - 48 padrões renderizáveis medidos (26 anon/gm sem repetir + 21 gm + 11 player);
//   - /setup e /primeiro-acesso são redirects (router.js checarAcesso) e não entram;
//   - `player /c/:id/ficha` é redirect para `/c/:id/ficha/:fid` (Ficha.jsx:26) quando
//     o jogador tem 1 ficha — a linha do jogador mede direto `/c/:id/ficha/:fid`.
//
// Varredura rota × viewport (projeto) × tema (escuro/claro) com conteúdo que
// estoura a altura, e verifica o contrato «um shell, um viewport, um scroller»:
//   - o <main id="conteudo"> (ou um ancestral/descendente scroller) leva o ÚLTIMO
//     elemento da tela até dentro da área visível do scroller — sem recorte
//     silencioso por overflow:hidden (foi a causa de /conta: Body) e sem rolagem
//     de página (window.scrollY sempre 0);
//   - cabeçalho do shell permanece visível depois de rolar;
//   - sem rolagem horizontal (scrollWidth <= innerWidth);
//   - sem rolagem fantasma: conteúdo que cabe não tem scroller com scroll sobrando;
//   - trocar de rota começa no topo (scrollTop 0) no scroller novo;
//   - teclado: Tab até o último controle rola o container e mantém o foco visível.
//
// AJ-2 · OCLUSÃO (complemento do IB5): depois de rolar até o fim, cada controle
// que está inteiramente dentro da área visível do scroller precisa ser o
// elemento no seu centro (`elementFromPoint` = ele ou descendente) — nada de
// fixo/sticky/overlay por cima; e o último focável do scroller que rolou (o mais
// ao pé do DOM, sem o filtro da área) precisa caber na área visível (FIX-AJ2/REV27-03).
// O resultado vai em `oclusao: { verificados, falhas[], ultimoFocavel }` de cada
// linha do jsonl. Há também um teste com o teclado virtual emulado pela
// `visualViewport` (AC-010/TO-30): `--vvh` (`app.css:15`) tem de seguir a área
// visível para o fim do scroller não ficar atrás do teclado.
//
// A varredura é registrada em .ib5-rolagem/rolagem.jsonl (uma linha por
// rota × projeto × tema; pasta ignorada no git), que vira a tabela da evidência.
// FIX-IB5/REV18-03: o arquivo é limpo por projeto no início de cada teste do spec
// (desktop e mobile rodam em workers separados e escrevem no mesmo arquivo) e cada
// linha leva `run` (timestamp) + `ts` — nada de dado append-only de corridas antigas.
import { test, expect, dismissSplash, gotoRetry, criarContaVerificada, esperarMail } from '../helpers/fixtures.mjs'
import { initVisualViewportFalso, alturaComTeclado } from '../helpers/oclusao.mjs'
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const APP_ROOT = resolve(HERE, '..', '..')
const OUT_DIR = join(resolve(HERE, '..'), '.ib5-rolagem')
const OUT_JSONL = join(OUT_DIR, 'rolagem.jsonl')
const RUN = new Date().toISOString()

/* Descarta as linhas do projeto atual daquele tipo (de corridas/retries anteriores)
   e mantém as demais (outro projeto / outra parte do mesmo run). */
function limparProjeto(projeto, tipo) {
  if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true })
  if (!existsSync(OUT_JSONL)) { writeFileSync(OUT_JSONL, ''); return }
  const resto = readFileSync(OUT_JSONL, 'utf8').split('\n').filter(Boolean).filter((l) => {
    try { const j = JSON.parse(l); return j.projeto !== projeto || (j.tipo || 'sweep') !== tipo } catch { return false }
  })
  writeFileSync(OUT_JSONL, resto.length ? resto.join('\n') + '\n' : '')
}

/* ---------------------------------------------------------------- medição no navegador */
function medirNoNavegador() {
  const doc = document.documentElement
  const body = document.body
  const main = document.querySelector('main#conteudo') || document.querySelector('main')
  if (!main) return { ok: false, motivo: 'sem <main id="conteudo">', estourou: false }
  const visivel = (el) => {
    if (el.closest('.ms-sr, .sr, .ms-sprite, [hidden]')) return false
    // FIX-IB5/REV18-01: conteúdo dentro de <details> fechado (ex.: «Mais opções» do
    // editor de nota, seções do editor de ficha) continua com getBoundingClientRect,
    // mas não é renderizado — sem checkVisibility() ele virava «último elemento»
    // fantasma e reprovava a tela por um bottom que o scroller não tem.
    if (typeof el.checkVisibility === 'function' && !el.checkVisibility({ contentVisibilityAuto: true, opacityProperty: true, visibilityProperty: true })) return false
    const r = el.getBoundingClientRect()
    if (r.width < 1 || r.height < 1) return false
    const s = getComputedStyle(el)
    return s.visibility !== 'hidden' && s.display !== 'none' && s.opacity !== '0'
  }
  const temConteudo = (el) => {
    if (el.matches('a,button,input,select,textarea,h1,h2,h3,h4,label,img,svg,[role="alert"],[role="status"]')) return true
    for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) return true
    return false
  }
  void temConteudo
  const todos = [...main.querySelectorAll('*')].filter(visivel)
  // «último elemento» = o mais abaixo na tela (não o último do DOM: o rodapé
  // interno de um cartão pode ficar depois do último link visível)
  let ultimo = main
  let maxBottom = main.getBoundingClientRect().bottom
  for (const el of todos) {
    const r = el.getBoundingClientRect()
    if (r.bottom > maxBottom) { maxBottom = r.bottom; ultimo = el }
  }
  const r0 = ultimo.getBoundingClientRect()
  const mr = main.getBoundingClientRect()
  const limiteVisivel = Math.min(innerHeight, mr.bottom)
  const estourou = r0.bottom > limiteVisivel + 1 || r0.right > innerWidth + 1
  const scrollers = []
  for (let el = ultimo; el && el !== body && el !== doc; el = el.parentElement) {
    const s = getComputedStyle(el)
    if (/(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1) {
      scrollers.push(el)
    }
  }
  const cab = document.querySelector('.app-cab, .pub-cab, .ms-auth-topo')
  const info = {
    estourou,
    main: main.className || main.tagName.toLowerCase(),
    mainOy: getComputedStyle(main).overflowY,
    mainSh: main.scrollHeight,
    mainCh: main.clientHeight,
    ultimoTag: ultimo.tagName.toLowerCase(),
    ultimoTxt: (ultimo.textContent || '').trim().slice(0, 40),
    ultimo0: { top: Math.round(r0.top), bottom: Math.round(r0.bottom) },
    scrollers: scrollers.map((el) => ({
      el: (el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '')),
      sh: el.scrollHeight, ch: el.clientHeight,
    })),
    windowScrollY: window.scrollY,
    docSh: doc.scrollHeight, docCh: doc.clientHeight,
    docSw: doc.scrollWidth, vw: innerWidth,
    cab: cab ? ((() => { const r = cab.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom) } })()) : null,
  }
  const falhas = []
  if (window.scrollY !== 0) falhas.push('window.scrollY=' + window.scrollY + ' (a página não deve rolar)')
  if (doc.scrollWidth - innerWidth > 1) falhas.push('rolagem horizontal: ' + (doc.scrollWidth - innerWidth) + 'px')
  if (estourou) {
    if (!scrollers.length) {
      falhas.push('conteúdo estourou a viewport (último bottom=' + Math.round(r0.bottom) + ' > ' + innerHeight + ') SEM scroller alcançável — recorte silencioso')
    } else {
      for (const el of scrollers) el.scrollTop = el.scrollHeight
      const r1 = ultimo.getBoundingClientRect()
      const alvo = scrollers[0]
      const sr = alvo.getBoundingClientRect()
      info.depois = { top: Math.round(r1.top), bottom: Math.round(r1.bottom), scrollTop: alvo.scrollTop, ch: alvo.clientHeight, sh: alvo.scrollHeight, alvo: info.scrollers[0].el }
      if (alvo.scrollTop <= 0) falhas.push('scroller ' + info.scrollers[0].el + ' não rolou (scrollTop=0)')
      if (r1.bottom > sr.bottom + 1 || r1.bottom < sr.top - 1) {
        falhas.push('fim do conteúdo não fica visível após rolar até o fim: bottom=' + Math.round(r1.bottom) + ' vs área do scroller [' + Math.round(sr.top) + ',' + Math.round(sr.bottom) + ']')
      }
      if (cab) {
        const rc = cab.getBoundingClientRect()
        if (rc.top < -1 || rc.bottom > innerHeight + 1) falhas.push('cabeçalho do shell saiu da tela ao rolar: ' + JSON.stringify({ top: Math.round(rc.top), bottom: Math.round(rc.bottom) }))
      }
    }
  } else if (scrollers.length) {
    // sobra só de padding inferior (ninguém precisa rolar para ver conteúdo) não é fantasma
    const alvo = scrollers[0]
    const pb = parseFloat(getComputedStyle(alvo).paddingBottom) || 0
    const folga = alvo.scrollHeight - alvo.clientHeight
    info.folgaPadding = { folga, pb }
    if (folga > pb + 2) falhas.push('rolagem fantasma: conteúdo cabe na viewport mas há scroller com sobra: ' + JSON.stringify(info.scrollers))
  }

  /* AJ-2 · OCLUSÃO NO FIM DO SCROLL: depois de rolar até o fim, os controles
     «do fim» — os 3 mais ao pé da área visível do scroller (maior `bottom`) —
     precisam ser o elemento no seu centro: `elementFromPoint(cx,cy)` = ele ou
     descendente. Um elemento fixo/sticky por cima do fim (overlay, barra que
     come o rodapé) reprova. Controles no meio que passam por baixo de uma barra
     sticky do topo (sub-abas, resumo da ficha) NÃO reprovam: eles são
     alcançáveis rolando de volta — o critério é o fim do scroll.
     `ultimoFocavel` = o controle mais ao pé (onde o Tab termina). */
  const oclusao = { verificados: 0, falhas: [], ultimoFocavel: null }
  {
    const scEl = scrollers[0] || main
    const sr = scEl.getBoundingClientRect()
    const mr = main.getBoundingClientRect()
    const area = { left: Math.max(sr.left, mr.left, 0), top: Math.max(sr.top, mr.top, 0), right: Math.min(sr.right, mr.right, innerWidth), bottom: Math.min(sr.bottom, mr.bottom, innerHeight) }
    const nome = (el) => el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '')
    const focaveis = [...main.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex]')]
      .filter((el) => visivel(el) && !el.disabled && el.getAttribute('tabindex') !== '-1')
    const dentro = focaveis.filter((el) => {
      const r = el.getBoundingClientRect()
      return r.top >= area.top - 1 && r.bottom <= area.bottom + 1 && r.left >= area.left - 1 && r.right <= area.right + 1
    })
    const doFim = dentro.slice().sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom).slice(0, 3)
    for (const el of doFim) {
      const r = el.getBoundingClientRect()
      const cx = Math.round(r.left + r.width / 2)
      const cy = Math.round(r.top + r.height / 2)
      oclusao.verificados++
      const hit = document.elementFromPoint(cx, cy)
      const ok = !!hit && (hit === el || el.contains(hit) || hit.contains(el))
      if (!ok) {
        oclusao.falhas.push({
          el: nome(el),
          txt: (el.getAttribute('aria-label') || el.textContent || el.name || el.tagName).trim().slice(0, 30),
          cx, cy,
          coberto: hit ? nome(hit) : 'null',
          txtCoberto: hit ? (hit.textContent || '').trim().slice(0, 30) : '',
        })
      }
    }
    /* FIX-AJ2/REV27-03: `ultimoFocavel` não pode sair de `doFim` — `doFim` já
       foi filtrado por `dentro`, então a checagem de `dentro` seria sempre true
       (ramo inalcançável). Pega o controle mais ao pé do DOM **dentro do
       scroller que rolou** (sem o filtro `dentro`) e exige que ele caiba na área
       visível depois de rolar até o fim: scroller que para antes do fim reprova. */
    const doScroller = focaveis.filter((el) => scEl.contains(el))
    const ult = doScroller.slice().sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom)[0]
    if (ult) {
      const r = ult.getBoundingClientRect()
      /* FIX-R3(C): depois de rolar até o fim, o fim do scroller pode não ter controle
         (ex.: o feed da Mesa termina em mensagens/rolagens sem link; o último focável do
         feed é um evento de sessão antigo «Ver sessão», que fica ACIMA da viewport —
         medido em 360×800: top -400). Ser acima é alcançável rolando de volta; o que
         reprova é o último focável ficar CORTADO ABAIXO da área visível depois de rolar
         até o fim (scroller que para antes do fim / controle atrás de barra fixa).
         O fim do CONTEÚDO continua coberto pelo check de `ultimo` (maior bottom). */
      const cortado = r.bottom > area.bottom + 1
      oclusao.ultimoFocavel = {
        el: nome(ult),
        txt: (ult.getAttribute('aria-label') || ult.textContent || ult.name || ult.tagName).trim().slice(0, 30),
        top: Math.round(r.top), bottom: Math.round(r.bottom),
        dentro: !cortado,
        acima: r.bottom < area.top - 1,
      }
      if (cortado) falhas.push('controle do fim cortado abaixo da área visível depois de rolar até o fim: ' + JSON.stringify(oclusao.ultimoFocavel))
    }
  }
  if (oclusao.falhas.length) {
    falhas.push('oclusão no fim do scroll (elementFromPoint ≠ controle): ' + oclusao.falhas.map((f) => `${f.el} "${f.txt}" em (${f.cx},${f.cy}) → ${f.coberto} "${f.txtCoberto}"`).join(' | '))
  }
  info.oclusao = oclusao
  return Object.assign(info, { ok: falhas.length === 0, falhas })
}

async function aguardarTela(page) {
  await page.waitForSelector('main#conteudo', { timeout: 15_000 })
  await page.waitForFunction(() => {
    const m = document.querySelector('main#conteudo')
    if (!m) return false
    if (m.querySelector('.ms-esqueleto, .ms-esqueleto-lista')) return false
    const h1 = m.querySelector('h1')
    return !!h1
  }, null, { timeout: 15_000 }).catch(() => {})
  await page.waitForTimeout(120)
}

async function irSpa(page, path) {
  await page.evaluate((p) => {
    history.pushState({}, '', p)
    window.dispatchEvent(new Event('mestral:navegar'))
  }, path)
  await aguardarTela(page)
}

/* ---------------------------------------------------------------- cenário com conteúdo longo */
async function prepararCenario(request, state) {
  const tag = Date.now().toString(36)
  const gm = await criarContaVerificada(request, state, { email: `rolagem-${tag}@e2e.local`, name: 'Mestra Rolagem' })
  const h = { cookie: gm.cookie, 'content-type': 'application/json', origin: state.baseURL }
  const ids = []
  for (let i = 0; i < 12; i++) {
    const r = await request.post(`${state.baseURL}/api/campaigns`, {
      headers: h,
      data: { name: `Mesa Rolagem ${i + 1} — campanha com nome comprido para estourar a lista`, requestId: `rol-${tag}-${i}` },
    })
    expect(r.status(), await r.text()).toBe(201)
    ids.push((await r.json()).campaign.id)
  }
  const cid = ids[0]
  // 5 convites pendentes + 3 aceitos (lista de membros e de convites longa)
  const emails = Array.from({ length: 8 }, (_, i) => `rol-${tag}-m${i}@e2e.local`)
  const tokens = []
  for (let i = 0; i < emails.length; i++) {
    const r = await request.post(`${state.baseURL}/api/campaigns/${cid}/invites`, {
      headers: h, data: { email: emails[i], expiresInDays: 7, requestId: `rol-inv-${tag}-${i}` },
    })
    expect([200, 201], await r.text()).toContain(r.status())
    const mail = await esperarMail(request, state, { to: emails[i], template: 'invite' })
    tokens.push(mail.token)
  }
  for (let i = 0; i < 3; i++) {
    const acc = await request.post(`${state.baseURL}/api/invites/${tokens[i]}/accept`, {
      headers: { 'content-type': 'application/json', origin: state.baseURL },
      data: { email: emails[i], name: `Jogadora Rolagem ${i + 1}`, password: 'senha-rolagem-e2e-123' },
    })
    expect(acc.status(), await acc.text()).toBe(201)
  }
  // ficha com o template completo do app (muitos campos → estoura a altura)
  let fid = null
  try {
    const dados = await import(pathToFileURL(join(APP_ROOT, 'web', 'src', 'ficha', 'dados.js')).href)
    const { sheet } = dados.montarFichaTemplate({ nome: 'Lira Rolagem', classeId: 'fighter', especieId: 'human', subespecie: '', antecedenteId: 'criminal', pericias: ['athletics', 'perception'] })
    const criada = await request.post(`${state.baseURL}/api/campaigns/${cid}/characters`, { headers: h, data: { name: 'Lira Rolagem', requestId: `rol-char-${tag}` } })
    expect(criada.status(), await criada.text()).toBe(201)
    fid = (await criada.json()).character.id
    const put = await request.put(`${state.baseURL}/api/characters/${fid}/sheet`, { headers: h, data: { sheet, expectedUpdatedAt: (await criada.json()).character.updatedAt } })
    expect([200, 409], await put.text()).toContain(put.status())
  } catch (e) { console.warn('[ib5] seed ficha falhou:', e.message) }
  // FIX-IB5/REV18-01: ids para as telas de detalhe/edição do caderno e da biblioteca
  // (sessão, nota vinculada à sessão e NPC próprio compartilhado com a mesa).
  let sid = null
  let notaNid = null
  let npcNid = null
  try {
    const ses = await request.post(`${state.baseURL}/api/campaigns/${cid}/sessions`, {
      headers: h,
      data: {
        title: 'Sessão Rolagem — a cripta do norte',
        date: '2026-12-30',
        summary: Array.from({ length: 6 }, (_, i) => `Ato ${i + 1}: o grupo atravessa o corredor alagado da cripta, ouve passos na escuridão e encontra uma porta selada com runas antigas.`).join('\n\n'),
        requestId: `rol-ses-${tag}`,
      },
    })
    if (ses.status() === 201) sid = (await ses.json()).session.id
    else console.warn('[ib5] seed sessão:', ses.status(), await ses.text())
    const nota = await request.post(`${state.baseURL}/api/campaigns/${cid}/notes`, {
      headers: h,
      data: {
        title: 'Nota Rolagem — segredo da cripta',
        body: Array.from({ length: 8 }, (_, i) => `Parágrafo ${i + 1}: a nota longa do mestre sobre a cripta, com pistas, armadilhas e o nome verdadeiro do vilão que o grupo ainda não descobriu.`).join('\n\n'),
        visibility: 'public',
        sessionId: sid,
        tags: ['rolagem', 'cripta'],
        requestId: `rol-nota-${tag}`,
      },
    })
    if (nota.status() === 201) notaNid = (await nota.json()).note.id
    else console.warn('[ib5] seed nota:', nota.status(), await nota.text())
    const npc = await request.post(`${state.baseURL}/api/statblocks`, {
      headers: h,
      data: {
        requestId: `rol-npc-${tag}`,
        statblock: {
          schemaVersion: 1, name: 'Aranha da Cripta', description: 'NPC de rolagem criado pelo seed do spec 16.',
          ac: 12, hp: 7, hitDice: '2d8', speed: '9 m',
          abilities: { str: 10, dex: 14, con: 10, int: 4, wis: 10, cha: 6 },
          savingThrows: '', skills: '', senses: '', languages: '', challengeRating: '1/4',
          traits: [], actions: [], reactions: [], legendaryActions: [], spellcasting: '', privateNotes: '', tags: ['cripta'],
        },
      },
    })
    if (npc.status() === 201) {
      npcNid = (await npc.json()).statblock.id
      const share = await request.put(`${state.baseURL}/api/campaigns/${cid}/statblocks/${npcNid}/share`, {
        headers: h, data: { fields: ['name', 'tags'] },
      })
      if (!share.ok()) console.warn('[ib5] share NPC:', share.status(), await share.text())
    } else console.warn('[ib5] seed NPC:', npc.status(), await npc.text())
  } catch (e) { console.warn('[ib5] seed caderno/biblioteca falhou:', e.message) }
  return { gm, cid, fid, ids, sid, notaNid, npcNid }
}

function rotasDe(cen, state) {
  const c = (p) => `/c/${cen.cid}${p}`
  const cb = (p) => `/c/${state.campaignId}${p}`
  return {
    anon: [
      ['/', '/'],
      ['/entrar', '/entrar'],
      ['/criar-conta', '/criar-conta'],
      ['/criar-conta/enviado', '/criar-conta/enviado'],
      ['/esqueci-senha', '/esqueci-senha'],
      ['/esqueci-senha/enviado', '/esqueci-senha/enviado'],
      ['/confirmar-email', '/confirmar-email?token=invalido'],
      ['/redefinir-senha', '/redefinir-senha?token=invalido'],
      ['/licenca', '/licenca'],
      ['/privacidade', '/privacidade'],
      ['/termos', '/termos'],
      ['/documentos', '/documentos'],
      ['/convite/:token', '/convite/token-invalido'],
      ['/convite/:token/aceitar', '/convite/token-invalido/aceitar'],
      ['/conta/excluida', '/conta/excluida'],
      ['404', '/rota-que-nao-existe'],
    ],
    gm: [
      ['/conta', '/conta'],
      ['/conta/definir-senha', '/conta/definir-senha'],
      ['/conta/excluir', '/conta/excluir'],
      ['/trocar-senha', '/trocar-senha'],
      ['/campanhas', '/campanhas'],
      ['/campanhas/importar', '/campanhas/importar'],
      ['/c/:id/mesa', c('/mesa')],
      ['/c/:id/ficha', c('/ficha')],
      ['/c/:id/ficha/:fid', cen.fid ? c('/ficha/' + cen.fid) : null],
      ['/c/:id/ficha/novo', c('/ficha/novo')],
      ['/c/:id/ficha/:fid/editar', cen.fid ? c('/ficha/' + cen.fid + '/editar') : null],
      ['/c/:id/combate', c('/combate')],
      ['/c/:id/combate/iniciar', c('/combate/iniciar')],
      ['/c/:id/caderno (notas)', c('/caderno')],
      ['/c/:id/caderno/notas/nova', c('/caderno/notas/nova')],
      ['/c/:id/caderno/notas/:nid', cen.notaNid ? c('/caderno/notas/' + cen.notaNid) : null],
      ['/c/:id/caderno/notas/:nid/editar', cen.notaNid ? c('/caderno/notas/' + cen.notaNid + '/editar') : null],
      ['/c/:id/caderno/sessoes', c('/caderno/sessoes')],
      ['/c/:id/caderno/sessoes/nova', c('/caderno/sessoes/nova')],
      ['/c/:id/caderno/sessoes/:sid', cen.sid ? c('/caderno/sessoes/' + cen.sid) : null],
      ['/c/:id/caderno/sessoes/:sid/editar', cen.sid ? c('/caderno/sessoes/' + cen.sid + '/editar') : null],
      ['/c/:id/biblioteca', c('/biblioteca')],
      ['/c/:id/biblioteca/catalogo/:tipo/:slug', c('/biblioteca/catalogo/monsters/aboleth')],
      ['/c/:id/biblioteca/npcs-da-mesa', c('/biblioteca/npcs-da-mesa')],
      ['/c/:id/biblioteca/npcs-da-mesa/:nid', cen.npcNid ? c('/biblioteca/npcs-da-mesa/' + cen.npcNid) : null],
      ['/c/:id/biblioteca/minha', c('/biblioteca/minha')],
      ['/c/:id/biblioteca/minha/novo', c('/biblioteca/minha/novo')],
      ['/c/:id/biblioteca/minha/:nid', cen.npcNid ? c('/biblioteca/minha/' + cen.npcNid) : null],
      ['/c/:id/biblioteca/minha/:nid/editar', cen.npcNid ? c('/biblioteca/minha/' + cen.npcNid + '/editar') : null],
      ['/c/:id/campanha (Membros)', c('/campanha')],
      ['/c/:id/campanha/convites', c('/campanha/convites')],
      ['/c/:id/campanha/ajustes', c('/campanha/ajustes')],
      ['/c/:id/ajuda', c('/ajuda')],
    ].filter(([, p]) => !!p),
    player: [
      ['/conta (jogador)', '/conta'],
      ['/campanhas (jogador)', '/campanhas'],
      ['/c/:id/mesa (jogador)', cb('/mesa')],
      // FIX-IB5/REV18-01: `/c/:id/ficha` do jogador com 1 ficha é redirect para
      // `/c/:id/ficha/:fid` (Ficha.jsx:26) — a linha mede o destino real, sem duplicar.
      ['/c/:id/ficha/:fid (jogador)', state.characterId ? cb('/ficha/' + state.characterId) : cb('/ficha')],
      ['/c/:id/combate (jogador)', cb('/combate')],
      ['/c/:id/caderno (jogador)', cb('/caderno')],
      ['/c/:id/biblioteca (jogador)', cb('/biblioteca')],
      ['/c/:id/campanha (jogador)', cb('/campanha')],
      ['/c/:id/ajuda (jogador)', cb('/ajuda')],
      ['/conta/excluir (jogador)', '/conta/excluir'],
    ],
  }
}

/* ---------------------------------------------------------------- varredura */
test.describe('IB5 · rolagem das telas (48 padrões renderizáveis + 2 redirects de router.js)', () => {
  test('varredura rota × viewport × tema (360×800 e 1280×720)', async ({ browser, request, state }, testInfo) => {
    test.setTimeout(900_000)
    const projeto = testInfo.project.name
    limparProjeto(projeto, 'sweep')
    const cen = await prepararCenario(request, state)
    const rotas = rotasDe(cen, state)
    const falhas = []
    const atores = [
      ['anon', null],
      ['gm', cen.gm.cookie],
      ['player', state.player.cookie],
    ]
    for (const tema of ['escuro', 'claro']) {
      for (const [ator, cookie] of atores) {
        const ctx = await browser.newContext({
          baseURL: state.baseURL, serviceWorkers: 'block',
          viewport: testInfo.project.use.viewport,
          isMobile: projeto.startsWith('mobile'), hasTouch: projeto.startsWith('mobile'),
        })
        if (cookie) await ctx.addCookies([{ name: 'mestral_sid', value: cookie.split('=')[1], url: state.baseURL }])
        await ctx.addInitScript((t) => { try { localStorage.setItem('mestral.tema', t) } catch { /* */ } }, tema)
        const page = await ctx.newPage()
        const lista = rotas[ator]
        for (let i = 0; i < lista.length; i++) {
          const [nome, path] = lista[i]
          if (i === 0) {
            await gotoRetry(page, path, {})
            await dismissSplash(page)
            await aguardarTela(page)
          } else {
            await irSpa(page, path)
          }
          const temaAgora = await page.evaluate(() => document.documentElement.getAttribute('data-tema') || 'escuro')
          // R-06: a rota nova começa no topo do scroller do shell (antes de medir/rolar)
          const scrollInicial = await page.evaluate(() => {
            const m = document.querySelector('main#conteudo')
            return m ? Math.round(m.scrollTop) : 0
          })
          if (i > 0 && scrollInicial !== 0) falhas.push(`${projeto} ${temaAgora} ${ator} ${nome} (${path}): herda scrollTop=${scrollInicial} da tela anterior`)
          const m = await page.evaluate(medirNoNavegador)
          const urlFinal = await page.evaluate(() => location.pathname + location.search)
          const linha = { run: RUN, ts: new Date().toISOString(), projeto, tema: temaAgora, ator, nome, path, urlFinal, scrollInicial, ...m }
          appendFileSync(OUT_JSONL, JSON.stringify(linha) + '\n')
          console.log('IB5ROLO ' + JSON.stringify({ p: projeto, tema: temaAgora, ator, nome, ok: m.ok, sh: m.scrollers[0]?.sh ?? m.mainSh, ch: m.scrollers[0]?.ch ?? m.mainCh, estourou: m.estourou, falhas: m.falhas }))
          if (!m.ok) falhas.push(`${projeto} ${temaAgora} ${ator} ${nome} (${path} → ${urlFinal}): ${m.falhas.join(' | ')}`)
        }
        await ctx.close()
      }
    }
    expect(falhas, 'rotas com rolagem quebrada:\n' + falhas.join('\n')).toEqual([])
  })

  test('acessibilidade /conta: skip-link → #conteudo focável, h1 com foco visível, Tab até o último controle', async ({ browser, request, state }, testInfo) => {
    test.setTimeout(120_000)
    const conta = await criarContaVerificada(request, state, { email: `rol-tab-${Date.now()}@e2e.local`, name: 'Conta Tab' })
    limparProjeto(testInfo.project.name, 'a11y')
    for (const tema of ['escuro', 'claro']) {
      const ctx = await browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block', viewport: testInfo.project.use.viewport, isMobile: testInfo.project.name.startsWith('mobile'), hasTouch: testInfo.project.name.startsWith('mobile') })
      await ctx.addCookies([{ name: 'mestral_sid', value: conta.cookie.split('=')[1], url: state.baseURL }])
      await ctx.addInitScript((t) => { try { localStorage.setItem('mestral.tema', t) } catch { /* */ } }, tema)
      const page = await ctx.newPage()
      await gotoRetry(page, '/conta', {})
      await dismissSplash(page)
      await aguardarTela(page)

      // R14/REV16-06 · skip-link: alvo #conteudo é focável (tabindex=-1) e recebe o foco
      const link = await page.evaluate(() => {
        const m = document.querySelector('main#conteudo')
        const l = document.querySelector('.ms-skip-link')
        const h1 = document.querySelector('h1')
        const s = h1 ? getComputedStyle(h1) : null
        return {
          mainTab: m?.getAttribute('tabindex'), skipHref: l?.getAttribute('href'),
          h1FocoVisivel: h1?.matches(':focus-visible'),
          h1Outline: s ? s.outlineStyle + ' ' + s.outlineWidth : '',
          h1Focado: document.activeElement === h1,
        }
      })
      expect(link.mainTab, '#conteudo precisa de tabindex=-1').toBe('-1')
      expect(link.skipHref).toBe('#conteudo')
      expect(link.h1Focado, 'o h1 recebe o foco no load (anúncio do leitor de tela)').toBe(true)
      // FIX-IB5/REV18-05: o anel no load não é controlado por opção de focus(); ele
      // segue a heurística de modalidade (:focus-visible). O contrato é: sem
      // :focus-visible não há anel; com :focus-visible o anel aparece.
      expect(link.h1Outline.startsWith('none'), 'anel do h1 no load deve ser exatamente o de :focus-visible (' + link.h1Outline + ')').toBe(!link.h1FocoVisivel)
      // caminho real de teclado: o h1 recebe o foco no load; Shift+Tab volta pelo DOM até o skip-link
      await page.evaluate(() => { document.querySelector('.ms-auth__titulo').focus() })
      let primeiro = { cls: '' }
      for (let i = 0; i < 6; i++) {
        await page.keyboard.press('Shift+Tab')
        primeiro = await page.evaluate(() => ({
          cls: String(document.activeElement?.className || ''),
          visivel: (() => { const r = document.activeElement.getBoundingClientRect(); return r.left >= 0 && r.width > 0 })(),
        }))
        if (primeiro.cls.includes('ms-skip-link')) break
      }
      expect(primeiro.cls, 'Shift+Tab a partir do h1 deve alcançar o skip-link').toContain('ms-skip-link')
      expect(primeiro.visivel, 'skip-link visível ao focar').toBe(true)
      await page.keyboard.press('Enter')
      const alvo = await page.evaluate(() => ({
        id: document.activeElement?.id,
        ehMain: document.activeElement?.tagName === 'MAIN',
        hash: location.hash,
        outline: (() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle + ' ' + s.outlineWidth })(),
      }))
      expect(alvo.ehMain && alvo.id === 'conteudo', 'Enter no skip-link deve focar main#conteudo: ' + JSON.stringify(alvo)).toBe(true)

      // h1: foco vindo do teclado mostra outline (:focus-visible), não fica invisível
      await page.evaluate(() => { document.querySelector('.ms-auth__titulo').focus() })
      await page.keyboard.press('Shift')
      await page.evaluate(() => { document.querySelector('.ms-auth__titulo').focus() })
      const h1 = await page.evaluate(() => {
        const el = document.querySelector('.ms-auth__titulo')
        const s = getComputedStyle(el)
        return { focoVisivel: el.matches(':focus-visible'), outline: s.outlineStyle + ' ' + s.outlineWidth, focado: document.activeElement === el }
      })
      expect(h1.focado).toBe(true)
      // FIX-IB5/REV18-02: asserção estrita — se :focus-visible deixar de casar no
      // teclado, o teste falha (antes era `if (h1.focoVisivel) expect(...)`).
      expect(h1.focoVisivel, 'h1 precisa casar :focus-visible no teclado').toBe(true)
      expect(h1.outline.startsWith('none'), 'h1 com :focus-visible precisa de outline visível: ' + h1.outline).toBe(false)

      // Tab até o último controle: rola o scroller e mantém o foco dentro da área visível
      await page.evaluate(() => { const el = document.querySelector('.ms-auth__titulo'); el.focus(); })
      const vistos = []
      let chegouUltimo = false
      for (let i = 0; i < 30; i++) {
        await page.keyboard.press('Tab')
        const f = await page.evaluate(() => {
          const el = document.activeElement
          if (!el || el === document.body) return null
          const r = el.getBoundingClientRect()
          const main = document.querySelector('.ms-auth__principal')
          const mr = main ? main.getBoundingClientRect() : { top: 0, bottom: innerHeight }
          return {
            txt: (el.getAttribute('aria-label') || el.textContent || el.name || el.tagName).trim().slice(0, 40),
            top: Math.round(r.top), bottom: Math.round(r.bottom),
            dentro: r.top >= mr.top - 1 && r.bottom <= mr.bottom + 1,
            topScroller: main ? main.scrollTop : 0,
          }
        })
        if (!f) continue
        vistos.push(f)
        // FIX-IB5/REV18-02: «Minhas campanhas» é o ÚLTIMO focável (Conta.jsx:144);
        // «Termos de Serviço» é o penúltimo e parava o teste cedo demais.
        if (/Minhas campanhas/i.test(f.txt) && f.topScroller > 0) chegouUltimo = true
        expect(f.dentro, `foco fora da área visível (${tema} ${f.txt})`).toBe(true)
        if (chegouUltimo) break
      }
      expect(chegouUltimo, 'Tab não alcançou o rodapé rolado de /conta (' + tema + '): ' + JSON.stringify(vistos.map((x) => x.txt))).toBe(true)
      const sc = await page.evaluate(() => {
        const m = document.querySelector('.ms-auth__principal')
        return { sh: m.scrollHeight, ch: m.clientHeight, top: m.scrollTop, skipMainTab: document.querySelector('main#conteudo').getAttribute('tabindex') }
      })
      appendFileSync(OUT_JSONL, JSON.stringify({ run: RUN, ts: new Date().toISOString(), tipo: 'a11y', projeto: testInfo.project.name, tema, rota: '/conta', skipLinkFoco: alvo, h1, h1AnelNoLoad: link.h1FocoVisivel, tabAteRodape: true, scroll: sc }) + '\n')
      console.log('IB5A11Y ' + JSON.stringify({ p: testInfo.project.name, tema, alvo, h1, sc }))
      await ctx.close()
    }
  })

  test('troca de rota começa no topo (sem herdar scrollTop) e /conta rola até o rodapé', async ({ browser, request, state }, testInfo) => {
    test.setTimeout(120_000)
    const conta = await criarContaVerificada(request, state, { email: `rol-nav-${Date.now()}@e2e.local`, name: 'Conta Nav' })
    const ctx = await browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block', viewport: testInfo.project.use.viewport, isMobile: testInfo.project.name.startsWith('mobile'), hasTouch: testInfo.project.name.startsWith('mobile') })
    await ctx.addCookies([{ name: 'mestral_sid', value: conta.cookie.split('=')[1], url: state.baseURL }])
    const page = await ctx.newPage()
    await gotoRetry(page, '/conta', {})
    await dismissSplash(page)
    await aguardarTela(page)
    const antes = await page.evaluate(() => {
      const main = document.querySelector('.ms-auth__principal')
      const last = [...main.querySelectorAll('a,p,button')].filter((e) => !e.closest('.ms-sr')).pop()
      main.scrollTop = main.scrollHeight
      return { sh: main.scrollHeight, ch: main.clientHeight, top: main.scrollTop, lastBottom: Math.round(last.getBoundingClientRect().bottom), vh: innerHeight }
    })
    if (antes.sh > antes.ch) {
      expect(antes.top).toBeGreaterThan(0)
      expect(antes.lastBottom).toBeLessThanOrEqual(antes.vh + 1)
      await page.getByRole('link', { name: 'Termos de Serviço' }).click()
      await aguardarTela(page)
      const depois = await page.evaluate(() => {
        const main = document.querySelector('.ms-auth__principal, .pub-corpo, .app-corpo')
        return { top: main ? main.scrollTop : -1, path: location.pathname, h1: document.querySelector('h1')?.textContent }
      })
      expect(depois.path).toBe('/termos')
      expect(depois.top, 'tela nova não deve herdar scrollTop da anterior').toBe(0)
    }
    await ctx.close()
  })

  test('Mesa: feed é o scroller (compositor fixo) e diálogo não vaza rolagem', async ({ browser, state }, testInfo) => {
    test.setTimeout(120_000)
    const ctx = await browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block', viewport: testInfo.project.use.viewport, isMobile: testInfo.project.name.startsWith('mobile'), hasTouch: testInfo.project.name.startsWith('mobile') })
    await ctx.addCookies([{ name: 'mestral_sid', value: state.gm.cookie.split('=')[1], url: state.baseURL }])
    const page = await ctx.newPage()
    await gotoRetry(page, `/c/${state.campaignId}/mesa`, {})
    await dismissSplash(page)
    await expect(page.getByRole('log', { name: /Feed da mesa/ })).toBeVisible({ timeout: 20_000 })
    const m = await page.evaluate(() => {
      const feed = document.querySelector('.mesa-feed')
      const comp = document.querySelector('.mesa-comp')
      const cor = document.querySelector('.app-corpo')
      const fr = feed.getBoundingClientRect(), cr = comp.getBoundingClientRect()
      return {
        feedOy: getComputedStyle(feed).overflowY, feedSh: feed.scrollHeight, feedCh: feed.clientHeight,
        compDentro: cr.top >= -1 && cr.bottom <= innerHeight + 1,
        corOy: getComputedStyle(cor).overflowY,
        winScroll: window.scrollY, docOver: document.documentElement.scrollWidth - innerWidth,
        feedVisivel: fr.bottom <= cr.bottom + 1,
      }
    })
    expect(m.feedOy).toBe('auto')
    expect(m.compDentro, 'compositor precisa ficar visível').toBe(true)
    expect(m.corOy).toBe('hidden')
    expect(m.winScroll).toBe(0)
    expect(m.docOver).toBeLessThanOrEqual(1)
    expect(m.feedVisivel).toBe(true)
    await ctx.close()
  })

  /* AJ-2 · TECLADO VIRTUAL (visualViewport emulada, AC-010/TO-30): com o teclado
     aberto a viewport de LAYOUT (e o `100dvh`) NÃO encolhe — só a área visível.
     O app precisa acompanhar (`--vvh` em `app.css:15`) para que o fim do
     scroller (botões de `/conta/excluir`, do compositor da Mesa, etc.) fique
     ACIMA do teclado e clicável. Antes do AJ-2 `--vvh` nunca era definida e o
     último trecho ficava atrás do teclado. */
  test('AJ-2 · teclado virtual (visualViewport): --vvh encolhe e o último controle fica acima do teclado', async ({ browser, state }, testInfo) => {
    test.setTimeout(300_000)
    const vp = testInfo.project.use.viewport
    const mobile = testInfo.project.name.startsWith('mobile')
    const alturaTeclado = alturaComTeclado(vp.height)
    const rotas = [
      ['/entrar', null],
      ['/conta/excluir', state.gm.cookie],
      ['/trocar-senha', state.gm.cookie],
      [`/c/${state.campaignId}/campanha/ajustes`, state.gm.cookie],
      [`/c/${state.campaignId}/mesa`, state.gm.cookie],
    ]
    const medir = (limite) => {
      const main = document.querySelector('main#conteudo') || document.querySelector('main')
      /* FIX-AJ2/REV27-04: mesmo critério do sweep (`medirNoNavegador`): o
         scroller é o de MAIOR intervalo de rolagem (antes: o 1º do DOM, `.find`)
         e o «último controle» é o MAIS AO PÉ por `bottom` (antes:
         `foco[foco.length - 1]`, o último do DOM — na Mesa podia ser um
         controle acima do feed). Na Mesa o mais ao pé é o do compositor, que é
         o que o polegar alcança depois de rolar o feed até o fim. */
      const s = [...document.querySelectorAll('*')].filter((el) => {
        const st = getComputedStyle(el)
        return /(auto|scroll)/.test(st.overflowY) && el.scrollHeight > el.clientHeight + 1 && el.clientHeight > 80
      }).sort((a, b) => (b.scrollHeight - b.clientHeight) - (a.scrollHeight - a.clientHeight))[0] || null
      if (s) s.scrollTop = s.scrollHeight
      const visivel = (el) => {
        if (el.closest('.ms-sr, .sr, .ms-sprite, [hidden]')) return false
        if (typeof el.checkVisibility === 'function' && !el.checkVisibility({ contentVisibilityAuto: true, opacityProperty: true, visibilityProperty: true })) return false
        const r = el.getBoundingClientRect(); const st = getComputedStyle(el)
        return r.width > 1 && r.height > 1 && st.visibility !== 'hidden' && st.display !== 'none'
      }
      const foco = [...(main || document).querySelectorAll('a[href],button,input,select,textarea,summary')].filter((el) => visivel(el) && !el.disabled && el.getAttribute('tabindex') !== '-1')
      const ult = foco.slice().sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom)[0] || null
      let ultimo = null
      if (ult) {
        const r = ult.getBoundingClientRect()
        const cx = Math.round(r.left + r.width / 2)
        const cy = Math.round(r.top + r.height / 2)
        const hit = cy >= 0 && cy < innerHeight ? document.elementFromPoint(cx, cy) : null
        ultimo = { txt: (ult.getAttribute('aria-label') || ult.textContent || ult.name || ult.tagName).trim().slice(0, 36), top: Math.round(r.top), bottom: Math.round(r.bottom), acima: r.top >= 0 && r.bottom <= Math.min(innerHeight, limite), hitOk: !!(hit && (hit === ult || ult.contains(hit) || hit.contains(ult))) }
      }
      return { vvh: document.documentElement.style.getPropertyValue('--vvh').trim(), bodyH: Math.round(document.body.getBoundingClientRect().height), ultimo, scroller: s ? (s.id || s.className || s.tagName).toString().slice(0, 30) : null }
    }
    for (const tema of ['escuro', 'claro']) {
      for (const [rota, cookie] of rotas) {
        const ctx = await browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block', viewport: vp, isMobile: mobile, hasTouch: mobile })
        if (cookie) await ctx.addCookies([{ name: 'mestral_sid', value: cookie.split('=')[1], url: state.baseURL }])
        await ctx.addInitScript((t) => { try { localStorage.setItem('mestral.tema', t) } catch { /* */ } }, tema)
        await ctx.addInitScript(initVisualViewportFalso)
        const page = await ctx.newPage()
        await gotoRetry(page, rota, {})
        await dismissSplash(page)
        await aguardarTela(page)
        const base = await page.evaluate(medir, vp.height)
        expect(base.vvh, `${rota} ${tema}: --vvh no load`).toBe(vp.height + 'px')
        await page.evaluate((h) => window.__vvFake.definir(h), alturaTeclado)
        await page.waitForTimeout(120)
        const com = await page.evaluate(medir, alturaTeclado)
        expect(com.vvh, `${rota} ${tema}: --vvh com teclado`).toBe(alturaTeclado + 'px')
        expect(com.bodyH, `${rota} ${tema}: body com teclado`).toBe(alturaTeclado)
        if (com.ultimo) {
          expect(com.ultimo.acima, `${rota} ${tema}: último controle atrás do teclado ${JSON.stringify(com)}`).toBe(true)
          expect(com.ultimo.hitOk, `${rota} ${tema}: último controle coberto ${JSON.stringify(com)}`).toBe(true)
        }
        await page.evaluate(() => window.__vvFake.fechar())
        await page.waitForTimeout(80)
        const fechou = await page.evaluate(medir, vp.height)
        expect(fechou.vvh, `${rota} ${tema}: --vvh ao fechar o teclado`).toBe(vp.height + 'px')
        console.log('AJ2TECLADO ' + JSON.stringify({ p: testInfo.project.name, tema, rota, base, com, fechou }))
        await ctx.close()
      }
    }
  })

  /* FIX-AJ2/REV27-01 · DIÁLOGO EM FOLHA + TECLADO — o `<dialog>` modal é
     `position:fixed` na TOP LAYER e o UA o posiciona contra a viewport de
     LAYOUT (`100dvh`), que não encolhe com o teclado virtual: `--vvh` limitava
     a altura mas não subia a caixa. Medido antes do fix (360×800, folha «Dado»
     da Mesa, teclado 496): diálogo 364–800, campo 466–514 e [Cancelar]/[Usar]
     735–783 — atrás do teclado. Com `bottom: calc(100dvh - var(--vvh))` +
     `max-height`/`88dvh→var(--vvh)` (app.css) o diálogo segue a área visível. */
  test('FIX-AJ2 · diálogo em folha (Mesa «Dado») respeita --vvh: campo e ações acima do teclado', async ({ browser, state }, testInfo) => {
    test.setTimeout(180_000)
    const vp = testInfo.project.use.viewport
    const mobile = testInfo.project.name.startsWith('mobile')
    const limite = alturaComTeclado(vp.height)
    const medir = (lim) => {
      const dlg = document.querySelector('dialog.ms-dialogo[open]')
      if (!dlg) return { erro: 'diálogo não está aberto' }
      const retangulo = (el) => {
        const r = el.getBoundingClientRect()
        const cx = Math.round(r.left + r.width / 2)
        const cy = Math.round(r.top + r.height / 2)
        const alvo = cx >= 0 && cx < innerWidth && cy >= 0 && cy < innerHeight ? document.elementFromPoint(cx, cy) : null
        return {
          txt: (el.getAttribute('aria-label') || el.textContent || el.name || el.tagName).trim().slice(0, 30),
          top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height),
          acima: r.top >= -1 && r.bottom <= lim,
          hitOk: !!(alvo && (alvo === el || el.contains(alvo) || alvo.contains(el))),
          coberto: alvo ? (alvo.tagName.toLowerCase() + '.' + String(alvo.className || '').split(' ')[0]) : null,
        }
      }
      const campo = dlg.querySelector('input[name="expr"]')
      const acoes = [...dlg.querySelectorAll('.ms-dialogo__acoes .ms-btn')]
      const cs = getComputedStyle(dlg)
      return {
        vvh: document.documentElement.style.getPropertyValue('--vvh').trim(),
        bodyH: Math.round(document.body.getBoundingClientRect().height),
        innerH: innerHeight,
        folha: dlg.classList.contains('ms-dialogo--folha'),
        pos: cs.position, bottomCss: cs.bottom,
        dialogo: retangulo(dlg),
        campo: campo ? retangulo(campo) : null,
        acoes: acoes.map(retangulo),
      }
    }

    for (const tema of ['escuro', 'claro']) {
      const ctx = await browser.newContext({ baseURL: state.baseURL, serviceWorkers: 'block', viewport: vp, isMobile: mobile, hasTouch: mobile })
      await ctx.addCookies([{ name: 'mestral_sid', value: state.gm.cookie.split('=')[1], url: state.baseURL }])
      await ctx.addInitScript((t) => { try { localStorage.setItem('mestral.tema', t) } catch { /* ignora */ } }, tema)
      await ctx.addInitScript(initVisualViewportFalso)
      const page = await ctx.newPage()
      await gotoRetry(page, `/c/${state.campaignId}/mesa`, {})
      await dismissSplash(page)
      await expect(page.getByRole('log', { name: /Feed da mesa/ })).toBeVisible({ timeout: 20_000 })
      await page.locator('button[aria-label^="Expressão"]').first().click()
      await expect(page.locator('dialog.ms-dialogo[open]')).toBeVisible({ timeout: 10_000 })
      await page.waitForTimeout(120)

      // 1) sem teclado: o diálogo (folha) está dentro da tela e campo/ações são clicáveis
      const a = await page.evaluate(medir, vp.height)
      expect(a.folha, `${tema}: a Mesa deve abrir «Dado» como folha`).toBe(true)
      expect(a.vvh, `${tema}: --vvh no load`).toBe(vp.height + 'px')
      expect(a.dialogo.acima, `${tema}: diálogo fora da tela ${JSON.stringify(a.dialogo)}`).toBe(true)
      expect(a.campo.acima, `${tema}: campo fora da tela ${JSON.stringify(a.campo)}`).toBe(true)
      expect(a.acoes.length, `${tema}: [Cancelar]/[Usar]`).toBe(2)
      for (const ac of a.acoes) {
        expect(ac.acima, `${tema}: ação fora da tela ${JSON.stringify(ac)}`).toBe(true)
        expect(ac.hitOk, `${tema}: ação coberta por ${ac.coberto} ${JSON.stringify(ac)}`).toBe(true)
      }

      // 2) teclado virtual aberto (layout continua 800/720): o diálogo sobe para a área visível
      await page.evaluate((h) => window.__vvFake.definir(h), limite)
      await page.waitForTimeout(120)
      const b = await page.evaluate(medir, limite)
      expect(b.vvh, `${tema}: --vvh com teclado`).toBe(limite + 'px')
      expect(b.bodyH, `${tema}: body com teclado`).toBe(limite)
      expect(b.dialogo.acima, `${tema}: diálogo atrás do teclado (área visível ${limite}) ${JSON.stringify(b.dialogo)} bottom=${b.bottomCss}`).toBe(true)
      expect(b.campo.acima, `${tema}: campo atrás do teclado (área visível ${limite}) ${JSON.stringify(b.campo)}`).toBe(true)
      expect(b.acoes.length, `${tema}: [Cancelar]/[Usar]`).toBe(2)
      for (const ac of b.acoes) {
        expect(ac.acima, `${tema}: ação atrás do teclado (área visível ${limite}) ${JSON.stringify(ac)}`).toBe(true)
        expect(ac.hitOk, `${tema}: ação coberta por ${ac.coberto} ${JSON.stringify(ac)}`).toBe(true)
      }

      // 3) teclado fecha: o diálogo continua visível e clicável
      await page.evaluate(() => window.__vvFake.fechar())
      await page.waitForTimeout(80)
      const c = await page.evaluate(medir, vp.height)
      expect(c.vvh, `${tema}: --vvh ao fechar o teclado`).toBe(vp.height + 'px')
      expect(c.dialogo.acima, `${tema}: diálogo fora da tela após fechar o teclado ${JSON.stringify(c.dialogo)}`).toBe(true)
      expect(c.acoes.every((x) => x.hitOk), `${tema}: ações após fechar o teclado ${JSON.stringify(c.acoes)}`).toBe(true)
      console.log('AJ2DIALOGO ' + JSON.stringify({ p: testInfo.project.name, tema, base: a, teclado: b, fechou: c }))
      await ctx.close()
    }
  })
})
