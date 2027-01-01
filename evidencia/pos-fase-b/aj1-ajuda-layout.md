# Evidência — AJ-1 · Ajuda: blocos em 2 colunas apertados → 1 coluna / 2 colunas equilibradas (layout)

**Card:** AJ-1 (`t_8c72974d`) · **Data:** 2026-12-31 (horário de Brasília)
**Relato (dono, 01/01/2027):** print da **Ajuda** (versão navegador) com blocos **lado a lado em 2 colunas**, cada uma com ~160 px e alturas desiguais («Como usar» × «Glossário», «Conta» × «Licença»). O dono reforçou: **testar o celular também** (não presumir que está ok).
**DESTINO editado:** `app\web\src\styles\app.css`, `app\web\src\styles\landing.css`, `app\web\src\screens\Ajuda.jsx`, `app\web\test\aj1-ajuda-layout.test.jsx` (novo), `app\e2e\tests\19-ajuda-layout.spec.mjs` (novo), `evidencia\pos-fase-b\aj1-ajuda-layout.md` (este arquivo; nome `aj1-ajuda-layout.md` conforme reescopo).
**Não tocado:** `app\server\`, `ux\`, `web\` do original (não lido); sem `kanban_create`; **sem push**.

## 1 · Causa (arquivo:linha, antes)

| Ponto | Antes | Por que quebrava |
|---|---|---|
| Grid da Ajuda | `app\web\src\styles\app.css:419-420` — `.ajuda-grade{ display:grid; gap:12px; grid-template-columns: minmax(0,1fr); }` e `@media (min-width: 900px){ .ajuda-grade{ grid-template-columns: repeat(2, minmax(0,1fr)); align-items: start; } }` | A regra de 2 colunas dependia **só do viewport de layout (`min-width: 900px`)**, sem mínimo de coluna e sem checar o ponteiro. Num **celular em «site para computador»** (viewport de layout ~980 px num ecrã de 360: escala 360/980 = 0,367), o `min-width:900` disparava: a coluna de conteúdo (880 px) virava 2×434 px CSS = **~159 px físicos** cada, com ~323 px de conteúdo — exatamente o «~330 px / 2 colunas de ~160» do print. |
| Balanceamento | mesmo bloco, `align-items: start` com 3 linhas de pares | Alturas medidas: «Este dispositivo» 391 × «Rever apontamentos» 246 (**buraco 145 px**), «Como usar» 264 × «Glossário» 601 (**buraco 337 px**), «Conta» 290 × «Licença» 176 (**buraco 114 px**) → **596 px** de vazios e 1306 px de altura de grade. |
| Mesmo padrão em outras telas | `app\web\src\styles\app.css:219` (`.ficha-grade`, `min-width:900` sem gate) e `app\web\src\styles\landing.css:24` (`.ln-grade`, `min-width:720` sem gate) | Mesma mecânica: em «site para computador» (viewport ~980) também viravam 2 colunas apertadas. Corrigidos com o mesmo gate (item 5). |

> **Medição-chave:** na varredura de larguras em navegador de desktop (ponteiro fino), as colunas **nunca** ficaram abaixo de 420 px — a 900 px são 420/420 e a ≥960 px são 434/434 (coluna de conteúdo limitada a `--largura-coluna: 880px`, `ds.css:121`). Os ~160 px do print só ocorrem com **viewport de layout ≥900 px em ecrã físico de 360** (modo «site para computador»), que é o cenário corrigido pelo gate de ponteiro.

## 2 · Correção

- **`app\web\src\styles\app.css:421-434`** (bloco «ajuda»):
  - `.ajuda-grade{ display:grid; gap:12px; grid-template-columns:minmax(0,1fr); align-items:start; }` (1 coluna por padrão);
  - `.ajuda-coluna{ display:flex; flex-direction:column; gap:12px; min-width:0; }` (duas colunas no DOM: `[1]` dispositivo/rever/como usar, `[2]` glossário/conta/licença — **ordem de leitura preservada** no empilhado);
  - `@media (min-width:900px) and (any-pointer: fine){ .ajuda-grade{ grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr)); } }` — 2 colunas só com **≥ 420 px por coluna** (2×420+12 = 852 ≤ 880) **e ponteiro preciso** (desktop). Sem `column-count`/masonry (ordem de foco/DOM = ordem visual no celular e nas 2 colunas).
  - `.ajuda-sec{ …; min-width:0; }` — títulos/textos longos não expandem a coluna (0 estouro medido).
- **`app\web\src\screens\Ajuda.jsx:57-142`** — os 6 cartões (mesmo conteúdo, mesmos `id="este-dispositivo"` e `id="conta"`, mesmos botões/link de tema e de instalação do IB1/IB4) agrupados em 2 `<div className="ajuda-coluna">` (3 + 3).
- **`app\web\src\styles\app.css:219-221`** — `.ficha-grade` 2 colunas com o mesmo gate `(any-pointer: fine)`.
- **`app\web\src\styles\landing.css:24-35`** — `.ln-grade` 2 colunas só com `(min-width:720px) and (any-pointer: fine)` e `repeat(auto-fit, minmax(min(100%, 320px), 1fr))`.

## 3 · Antes → depois (Ajuda, navegador de desktop; temas escuro e claro idênticos)

Colunas medidas com `getBoundingClientRect` (Chromium real, Playwright 1.66.1, login de mestre na campanha semeada).
`x/y/w/h` em px CSS. Após a correção, as larguras 360–860 têm **2 `.ajuda-coluna` empilhadas** (mesmo `x`, `y` da 2ª = `y+h+12` da 1ª): a grade computa **1 track**.

| Largura | Antes | Depois | `docSW/docCW` |
|---|---|---|---|
| 360 | 1 col 328 | 1 col 328 (colunas 1054 / 1254 px) | 360/360 |
| 414 | 1 col 382 | 1 col 382 (942 / 1187) | 414/414 |
| 480 | 1 col 448 | 1 col 448 (925 / 1102) | 480/480 |
| 540 | 1 col 508 | 1 col 508 (873 / 974) | 540/540 |
| 600 | 1 col 568 | 1 col 568 (836 / 941) | 600/600 |
| 680 | 1 col 648 | 1 col 648 (760 / 904) | 680/680 |
| 768 | 1 col 720 | 1 col 720 (724 / 888) | 768/768 |
| 860 | 1 col 812 | 1 col 812 (725 / 786) | 860/860 |
| 900 | **2 col 420+420**, 3 linhas: y 285 (391/246), y 688 (264/601), y 1301 (290/176) | **2 col**: concat x=24 y=285 w=420 h=925 · concat x=456 y=285 w=420 h=1092 | 900/900 |
| 960 | 2 col 434+434 (mesmas linhas) | concat x=40 y=285 w=434 h=925 · concat x=486 y=285 w=434 h=1092 | 960/960 |
| 1024 | 2 col 434+434 | concat x=72 y=285 w=434 h=925 · concat x=518 y=285 w=434 h=1092 | 1024/1024 |
| 1280 | 2 col 434+434; grade y 285→1591 (1306 px de altura); **596 px de buracos** | concat x=200 y=285 w=434 h=925 · concat x=646 y=285 w=434 h=1092; grade y 285→1377 (**1092 px**, −214); sobra só a ponta de **167 px** | 1280/1280 |

Cartões a 1280 (depois): x=200 — «Este dispositivo» y285 h391, «Rever apontamentos» y688 h246, «Como usar» y946 h264 (contíguos: 12 px entre si, sem buracos); x=646 — «Glossário» y285 h601, «Conta» y898 h290, «Licença e créditos» y1200 h176 (contíguos). **0 overflow horizontal em todas as larguras e nos 2 temas** (escuro e claro deram geometria idêntica).

## 4 · Celular (360×800) — **verificado**, não presumido

| Medida | Resultado (escuro = claro) | Veredito |
|---|---|---|
| Grade | 1 coluna (`grid-template-columns: 328px`) | ok |
| Ordem empilhada | «Este dispositivo» (x16 y247 w328 h425) → «Rever apontamentos» (y684 h265) → «Como usar» (y961 h340) → «Glossário de mesa» (y1313 h729) → «Conta» (y2054 h308) → «Licença e créditos» (y2374 h194) — **igual à ordem do DOM** | ok |
| Overflow horizontal | `documentElement.scrollWidth 360 = clientWidth 360`; `.app-corpo` 360/360 | 0 |
| Scroll até o fim | `scrollTop 1850 / scrollHeight 2531 / clientHeight 681`; sem overflow após rolar | ok |
| Texto/títulos | 0 cartões com `scrollWidth > clientWidth` (nenhum estouro ou quebra de palavra) | ok |
| Alvos ≥ 44 px | 0 controles da Ajuda < 44 px (botões de tema, «Instalar app», «Rever…», links da conta, «Abrir Licença e créditos») | ok |
| Teatro do IB1/IB4 | tema escuro/claro aplicados (`data-tema`), botão do topo, «< Mesa» e `aria-current` intactos (spec 17 passa) | ok |

## 5 · «Site para computador» no celular (viewport de layout 980, ponteiro grosso)

| | Antes | Depois |
|---|---|---|
| `matchMedia` | `(any-pointer: fine)` = false, `(any-pointer: coarse)` = true | igual |
| Grade | 2 colunas (min-width:900) de 434 px CSS → **~159 px físicos** em 360 px (escala 0,367) | **1 coluna**: `x=50 y=285 w=880` + `x=50 y=1021 w=880` (empilhadas), `docSW 980 = docCW 980` |
| Mesmo em `.ficha-grade` e `.ln-grade` | 2 colunas apertadas | 1 coluna (gate `any-pointer: fine`) |

**Decisão registrada:** 2 colunas = «layout de desktop» (ponteiro preciso) e rivalido por medição de largura; tablets/touch-only ≥ 900 px ficam em 1 coluna larga (880 px) por segurança — CSS não distingue «tablet real» de «celular em site para computador» a não ser pelo ponteiro.

## 6 · Varredura do padrão em outras telas (58 medições no Chromium real)

Rotas (mestre; 360×800 celular + 360×800 desktop + 900×800 desktop; 2 temas no celular): Campanhas, Mesa, Membros, Convites, Ajustes, Sua conta, Ficha, Combate, Biblioteca, `/documentos`, `/licenca`, `/privacidade`, `/termos`, Landing (anônima).

- **Overflow horizontal: 0 em todas** (58/58 com `docSW == docCW`).
- Grids com ≥ 2 trilhas encontrados:
  - `.cat-tipos` (Biblioteca) a 360: 160+160 (`repeat(auto-fill, minmax(150px,1fr))`) → botões-filtro de categoria, texto curto, sem estouro (0 cartões com `scrollWidth > clientWidth`); **não é o defeito** (auto-fill com mínimo próprio; 2 colunas de 160 px são intencionais para rótulos curtos).
  - Biblioteca a 900: `.cat-busca` [508,240,88] e `.cat-tipos` 5×164 — ok.
  - Landing a 900: `.ln-grade` [428,428] → **corrigido** com o gate de ponteiro + mínimo 320 px (mesma família de defeito; a 720–860 desktop segue 2 colunas ≥ 338 px).
  - Nenhum outro grid de 2+ colunas renderizado a 360 nas telas varridas.
- **Achado vizinho registrado (não corrigido):** `.form-grade2/3` (`app\web\src\styles\app.css:174-176`) só colapsam em `max-width: 560px` — numa janela de desktop entre 561 e ~700 px um `.form-grade3` (Ficha/Combate/Biblioteca) ficaria com 3 campos de ~170 px. Não é o defeito da Ajuda e não foi relatado; `/ficha/novo` não renderizou o formulário no harness (estado/lazy), então não há medição real — fica anotado para card próprio.
- Nota de harness: 1 das 58 medições (`/conta` no tema claro do celular) estourou o `waitForSelector` do próprio harness (corrida de navegação); repetida no desktop 360 e 900 sem falha e `/conta` no celular escuro sem overflow.

## 7 · Testes — execução real (esta máquina, 2026-12-31)

| Suíte | Comando | Resultado |
|---|---|---|
| Web (Vitest 5.1.2) | `cd app\web && npm test` | **22 arquivos · 223/223** (7,7 s) — baseline 22/220; +3 do arquivo novo `aj1-ajuda-layout.test.jsx` |
| Só o arquivo novo | `cd app\web && npx vitest run test/aj1-ajuda-layout.test.jsx` | **3/3** (1,4 s): 2 `.ajuda-coluna` (3+3), ordem dos 6 títulos + âncoras/conteúdo do IB1/IB4; contrato CSS (1 col base, 2 col só a ≥900 + `any-pointer: fine` + `minmax(min(100%,420px),1fr)`, sem masonry; `.ajuda-coluna`/`.ajuda-sec` com `min-width:0`; gate em `.ficha-grade` e `.ln-grade`) |
| Build | `cd app\web && npm run build` | ok — `pwa-build: sw.js versão edea28c0b5ca · 30 arquivos no precache` |
| E2E `19-ajuda-layout` (2 projetos) | `cd app\e2e && E2E_SKIP_BUILD=1 npx playwright test tests/19-ajuda-layout.spec.mjs` | **6 passed** (30,7 s; 1280×720 e 360×800): (1) viewport do projeto — 360: 1 col empilhada na ordem; 1280: 2 col lado a lado, cada ≥ 420, cartões contíguos (12 px), pontas com ≤ 200 px de diferença; (2) varredura 360…1280 × 2 temas — 1 col até 860, 2 col a partir de 900 com ≥ 420 px cada, overflow 0; (3) viewport 980 + toque (site para computador) — `any-pointer: fine` false, 1 coluna de 880 px |
| E2E regressão (6 specs: 19, 17, 07, 16-rolagem, 11-landing, 12-conta-membros) | `playwright test` (2 projetos, `E2E_SKIP_BUILD=1`), em cópia isolada do harness para não colidir com o `.e2e-state.json` do card vizinho AJ-2 | **56 passed (9,6 min), 0 failed, 0 flaky** — inclui 16-rolagem (48 padrões de rota × viewport × tema, 0 overflow), 17-icones-topo (Ajuda/tema/«< Mesa» intactos), 07 (tema claro na Ajuda persiste), 11 (Landing), 12 (conta/membros) |
| Servidor (não tocado) | — | não executado (sem mudança em `app\server\`) |

**Nota de execução (harness compartilhado):** o workspace `app\e2e` é compartilhado com o card vizinho AJ-2, que rodava probes `_aj2-probe*.spec.mjs` no mesmo diretório e sobrescrevia `.e2e-state.json` / derrubava o servidor efêmero no teardown (duas corridas minhas caíram com `ERR_CONNECTION_REFUSED`/`ECONNREFUSED`). A corrida válida foi feita em cópia isolada (`scratch/aj1/app/{e2e,server,web}` com junções para `node_modules` e `web`), sem tocar `app\e2e` de ninguém; os specs do card rodaram no diretório versionado (6/6, 30,7 s) antes da colisão. `hotspot: app/e2e/ (harness e .e2e-state.json compartilhados entre workers)`.
