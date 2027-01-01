# R-AJ1 · Revisão do AJ-1 — Ajuda no navegador (colunas) + verificação do celular e varredura

- **Card:** R-AJ1 (`t_f68396c7`; DESTINO `app\docs\fase-b\revisao-aj1-ajuda.md`) · **Data:** 2027-01-01.
- **HEAD revisado:** `7691e9425b15bae1446ded2dd41541d9ea39f3e8` — «docs(review): revisao do RL (rotulo da rolagem)», HEAD no início e durante toda a medição. A `main` andou no fim do card com `504430f` («fix(web): ajustes da revisao RL3») e `d6d4a3d` («fix(web): botoes de /conta/excluir atras da barra fixa (oclusao)» — AJ-2), que **não tocam os arquivos do AJ-1**: `git diff fa56fa9..d6d4a3d -- <os 6 arquivos do AJ-1>` = **vazio**. O commit do AJ-1 é `fa56fa91f730e405cababef449d3d171e3eecc7b` (pai `30fd78663b5cba3f8a28ff9665f17096f488655f`), **ancestral do HEAD**: RL1/RL2/RL3, PT e push/sessions passaram depois sem tocar em `Ajuda.jsx`, `app.css`, `landing.css`, `aj1-ajuda-layout.test.jsx`, `19-ajuda-layout.spec.mjs` nem `aj1-ajuda-layout.md`. As alterações não commitadas de outros cards que restam na árvore (push/sessions no servidor) não tocam o objeto; o AJ-2 que estava não commitado (`app\web\src\main.jsx`, `viewport.js`, `test\aj2-viewport.test.jsx`, `helpers\oclusao.mjs`, `13-exclusao`/`16-rolagem`) fechou em `d6d4a3d`.
- **Objeto:** diff `30fd786..fa56fa9` — 6 arquivos, **+430/−85**: `app\web\src\screens\Ajuda.jsx` (+85/−79), `app\web\src\styles\app.css` (+19/−5), `app\web\src\styles\landing.css` (+7/−1), `app\web\test\aj1-ajuda-layout.test.jsx` (+99, novo), `app\e2e\tests\19-ajuda-layout.spec.mjs` (+123, novo), `evidencia\pos-fase-b\aj1-ajuda-layout.md` (+97, novo). **Nome da evidência confirmado:** `aj1-ajuda-layout.md` (não existe `aj1-ajuda-mobile.md`; `:5` registra o reescopo). Nada em `app\server\`, `ux\`, `decisoes\` ou `web\` do original.
- **Método:** leitura de `aj1-ajuda-layout.md`, do diff (`git show fa56fa9`), do estado no HEAD, de `revisao-ib4b-topo.md` (o que não podia regredir do IB); **suítes rodadas de verdade numa cópia isolada do `fa56fa9`** (`git archive fa56fa9 app` → `…\profiles\reviewer\cache\scratch\r-aj1`, `node_modules` por junção — a árvore compartilhada recebia commits de RL2/RL3/AJ-2/push durante o card): web **22 arquivos · 223/223 (6,55 s)**, `npm run build` ok (`sw.js` `e9663943fe37` · 30 arquivos no precache), e2e **19 → 6/6 (31,8 s)**, **17 → 10/10 (24,8 s)**, **16 → 8/8 (4,3 min)**; na árvore compartilhada (HEAD `7691e94` + não commitados), `cd app\web && npm test` → **24 arquivos · 241/241 (7,43 s)**. **Medição própria em Chromium** (Playwright 1.66.1 de `app\e2e`, 3 sondas temporárias na cópia isolada — 47,0 s / 26,5 s / 44,3 s): Ajuda em **17 larguras × 2 temas** (as 10 do card + fronteira 860–960), celular **360×800** (isMobile/hasTouch, 2 temas, splash dispensado) com **scroll até o fim e `elementFromPoint` nos 8 clicáveis**, **viewport 980 + toque** (2 temas), Landing em 9 larguras, Ficha em 360/900/1280, `/conta` 360, **varredura de 19 rotas a 360×800**, contraste WCAG dos 53 elementos da Ajuda (2 larguras × 2 temas), Tab/foco (21 paradas em 360 e 1280), `prefers-reduced-motion`, `.cat-tipos` (Biblioteca) e `.form-grade3` (achado vizinho). Nada corrigido no produto; `web\` do original não lido nem tocado; sem `kanban_create`; commit local, sem push.

---

## 1 · Veredito do AJ-1: **APROVADO**

**0 Bloqueadores · 0 Atritos · 4 Polimentos.** Os 4 polimentos não bloqueiam: 1 é caso de borda do gate de ponteiro (aparelho de toque com ponteiro fino acoplado) e 3 são robustez/higiene dos testes (duplicação de execução, regex acoplada à formatação do CSS, fronteira de 900 com margem zero). Nenhum muda o que foi medido no desktop nem no celular.

A **causa raiz procede** e está certa no pai `30fd786`: a 2ª coluna dependia só de `@media (min-width: 900px)` (`30fd786:app\web\src\styles\app.css:419-420` `.ajuda-grade{…1fr}` + `repeat(2, …)`), sem mínimo de coluna e sem checar ponteiro; num celular em «site para computador» (viewport de layout 980, escala 360/980 = 0,367) isso dava 2×434 px CSS ≈ **159 px físicos** por coluna, e no desktop os 3 pares de alturas desiguais deixavam **596 px** de buracos (grade de 1306 px). O AJ-1: (a) mantém **1 coluna por padrão** e só abre 2 com `(min-width: 900px) and (any-pointer: fine)` + `repeat(auto-fit, minmax(min(100%, 420px), 1fr))` (`app.css:430-434`); (b) agrupa os 6 cartões em **duas `.ajuda-coluna` (3+3)** com o DOM na ordem de leitura (`Ajuda.jsx:60-145`: `#este-dispositivo` `:61`, «Rever» `:94`, «Como usar» `:109` | «Glossário» `:121`, `#conta` `:126`, «Licença» `:138`), `min-width:0` em `.ajuda-coluna` e `.ajuda-sec` (`app.css:431`, `:435`); (c) aplica o **mesmo gate de ponteiro** a `.ficha-grade` (`app.css:221`) e `.ln-grade` (`landing.css:30-32`, mínimo 320 px) — mesma família de defeito, nada além dela.

**Medido por mim (Chromium, 2 temas, idênticos):**

- **Navegador (ponteiro fino):** 2 colunas **só a partir de 900** — 899 → 1 coluna de 851 px; 900 → **420 + 420**; 901 → 420,5; 920 → 430; 960 → 434; 1024 e 1280 → **434 + 434**. Colunas **completas** (≥ 420 em todas), contíguas (12 px entre cartões, 0 buracos), alturas **925,4 × 1091,8** (ponta de **166,4 px**; grade 1306 → **1092** px), ordem DOM = ordem visual (column-major) em 360/900/1280. **0 overflow horizontal** em 360, 414, 480, 540, 600, 680, 768, 860, 880, 899, 900, 901, 910, 920, 960, 1024 e 1280, nos **2 temas** (34/34 linhas com `docSW == docCW` e `.app-corpo` `sw == cw`); 0 estouro interno em cartões/textos; 0 controle < 44 px na grade.
- **Celular (360×800, toque, 2 temas):** **1 trilha de 328 px**, 6 cartões empilhados na ordem do DOM (visual = DOM), 0 overflow, títulos `h2` **6/6 em 1 linha** (18 px de altura, `sw == cw` 294), 8 controles com altura ≥ 44 (44/44/44/44/48/48/48/44; menor largura 81,5 px no «Claro»). **Scroll até o fim funciona:** `main.app-corpo` `sh 2531 / ch 681`, `scrollTop 0 → 1850 = máximo`; último cartão «Licença e créditos» em y 524–717 (área do scroller y 56–737) e último focável «Abrir Licença e créditos» em y 614–658 com `elementFromPoint` no centro = `A.ms-btn`. Os **8/8 clicáveis** deram hit em si mesmos (ou descendente) após `scrollIntoView`, nos 2 temas. **O AJ-1 mediu, não presumiu:** a tabela `aj1-ajuda-layout.md:51-61` reproduz ao pixel (425,3 · 265,3 · 339,8 · 728,7 · 307,7 · 193,8; grade `328px`; `1850/2531/681`; 0 estouro; 0 alvo < 44). Uma 1ª sonda minha, **sem** aguardar o splash de boot (`#splash`, ~1 s — `public\tema.js`), viu 3 centros caírem em `DIV.ms-splash` no tema claro; com `dismissSplash` (splash é pré-existente, não é do AJ-1) os 2 temas fecham 8/8 — nota de método, não achado.
- **«Site para computador» (980×1743 + toque, 2 temas):** 1 coluna de **880 px** (`grid-template-columns: 880px`; colunas x 50 y 285 880×724,1 e x 50 y 1021,1 880×786,1), `any-pointer: fine` false, `pointer: fine` false, 0 overflow, scroll até o máximo (92) e último link com hit ok. Reproduz `aj1-ajuda-layout.md:65-69`.
- **Outras telas / varredura:** **19 rotas a 360×800 mobile** (Campanhas, Mesa, Campanha, Convites, Ajustes, Ficha, Ficha nova, Combate, Caderno, Biblioteca, Minha biblioteca, NPCs da mesa, Ajuda, Conta, Documentos, Licença, Privacidade, Termos, Landing): **0 overflow nas 19**; único grid com ≥ 2 trilhas = `.cat-tipos` **160 + 160** (filtros de categoria, alvo 44 px de altura, `auto-fill minmax(150px,1fr)` — não é o defeito, igual à nota `:79`). Landing: 1 coluna a 360, **2 colunas de 720 a 1280** (338 → 434, nunca 3 — `--largura-coluna` 880 limita a 2), 1 coluna a 980+toque. Ficha: 1 coluna a 360; 2 colunas a 900 (419 cada, gap 14) e 1280 (433) com ponteiro fino. `/conta` 360: `main.ms-auth__principal` 0 → **259 = máximo** (sh 1003, ch 744), último «Minhas campanhas» com hit ok, 0 overflow. O achado vizinho `.form-grade2/3` **procede e é real** (`app.css:174-176`, colapso só em `max-width: 560px`): em `/c/:id/biblioteca/minha/novo` o `.form-grade3` dá **169,7 px × 3** a 561 px e **182,7 × 3** a 600 px (a 560 → 1 coluna de 528; a 900 → 277,3 × 3); é pré-existente, não é o defeito da Ajuda, e fica registrado como aberto para card próprio (o AJ-1 fez certo em não misturar).
- **Testes (rodados):** web **22/223** isolado (bate com `aj1-ajuda-layout.md:90`), **24/241** na árvore atual (inclui RL2 e o `aj2-viewport.test.jsx` não commitado), build ok, **e2e 19 6/6**, 17 10/10, 16 8/8. O unitário **não é tautológico**: prova o DOM (2 colunas 3+3, ordem dos 6 títulos, âncoras `#este-dispositivo`/`#conta`, links do IB1/IB4) e o contrato CSS; o e2e prova geometria real (360×800 e 1280×720 do projeto, varredura de 11 larguras × 2 temas, 980+toque) com asserções de trilhas, largura ≥ 420, contiguidade e ponta ≤ 200 px. As 3 ressalvas de teste estão nos polimentos REV23-02…04.
- **Não regrediu:** `17-icones-topo` **10/10** (3 botões 44×44, tema alterna/grava, ⚙/`?` com `aria-current`, «< Mesa» e o VoltarLink normalizado da Ajuda, tema em `/conta` e `/campanhas`); `16-rolagem` **8/8** (48 padrões × 2 viewports × 2 temas, `/conta` 1003/744 → 259, skip-link/h1 `solid 2px`); `< Mesa` na Ajuda 69,3×44 (mobile x 16 y 68; desktop x 200 y 125); `data-tema="claro"` aplicado em todos os contextos claros; `prefers-reduced-motion`: `.ln-hero__dado` com `animation-name: none` e 0 animações na Ajuda; **contraste** (53 elementos × 2 larguras × 2 temas): mínimo **6,02** (escuro, `rgb(163,150,126)` em `rgb(28,25,21)`) e **6,61** (claro), **0** abaixo do mínimo WCAG; **foco** (Tab, 21 paradas, 360 e 1280): todas com `outline: solid 2px` e dentro da viewport, ordem tema → Ajuda → ⚙ → sub-abas → «Mesa» → Escuro/Claro → Rever → … → «Abrir Licença e créditos».

---

## 2 · Achados `REV23-xx`

### REV23-01 · Polimento · dono: frontend (CSS + testes)
**Onde:** `app\web\src\styles\app.css:221` e `:432`; `app\web\src\styles\landing.css:30`; `app\web\test\aj1-ajuda-layout.test.jsx:80`, `:95`; `app\e2e\tests\19-ajuda-layout.spec.mjs:115`.
**O que:** `(any-pointer: fine)` casa quando **qualquer** ponteiro disponível é fino. Num celular em «site para computador» (layout 980) **com mouse Bluetooth** — ou num aparelho com caneta que exponha ponteiro fino (S Pen em Samsung) — a consulta casa e as 2 colunas voltam: 2×434 px CSS × 360/980 ≈ **159 px físicos** por coluna, que é exatamente o defeito do print. O ponteiro **primário** do celular continua grosso: no contexto 980+toque medi `(pointer: fine)` = **false** (e no desktop fino, 17/17 quadros, `(pointer: fine)` = **true**; `any-pointer: fine` e `pointer: fine` = true/true a 360…1280).
**Por que polimento:** é combinação rara (celular + acessório), não é o caminho do print (celular só-toque: `any-pointer: fine` = false, medido) e o desktop não muda com a troca. Não medi aparelho real com mouse/caneta — a conclusão decorre da definição do media feature (o primário segue coarse); a emulação touch-only não distingue os dois.
**Correção mínima:** trocar `(any-pointer: fine)` por `(pointer: fine)` nas 3 folhas (`app.css:221`, `:432`, `landing.css:30`), ajustando o texto do contrato no unitário (`:80`, `:95`) e a sonda do e2e (`:115`). Breakpoint (900/720) e mínimos (420/320) ficam.

### REV23-02 · Polimento · dono: frontend (e2e)
**Onde:** `app\e2e\tests\19-ajuda-layout.spec.mjs:75` (varredura) e `:107` (980+toque).
**O que:** os testes 2 e 3 criam os próprios contextos (`:80`, `:110`) e não usam `testInfo.project` — rodam idênticos nos 2 projetos. A corrida executou **6 = 3 × 2**, sendo **4 casos únicos** (`[2/6]`/`[5/6]` e `[3/6]`/`[6/6]` repetem o mesmo desktop 1280×800 e o mesmo 980+toque). A evidência (`aj1-ajuda-layout.md:93`) registra «6 passed (30,7 s)» sem notar que 2 são duplicados.
**Por que polimento:** não é falso-positivo nem lacuna; custa ~15 s por corrida e infla a contagem.
**Correção mínima:** `test.skip(({}, testInfo) => testInfo.project.name !== 'desktop-1280x720')` nos testes 2 e 3 (ou um `test.describe` com a condição) — a suíte vira 4 execuções (teste 1 nos 2 projetos + 2 e 3 só no desktop).

### REV23-03 · Polimento · dono: frontend (teste unitário)
**Onde:** `app\web\test\aj1-ajuda-layout.test.jsx:80-93` (normalização em `:12-14`).
**O que:** as asserções casam strings com espaçamento literal (`\.ajuda-grade\{ display: grid; gap: 12px; grid-template-columns: minmax\(0, 1fr\)`, `\.ajuda-coluna\{ display: flex; flex-direction: column; gap: 12px; min-width: 0; \}`, `:91-92`) e `:86` exige `regras.length === 2` para **toda** regra `.ajuda-grade` com `grid-template-columns`. Reformatar o CSS (quebra de linha, reordenar `align-items` antes de `grid-template-columns`, um prettier) ou acrescentar uma 3ª regra legítima (ex.: `@media print`) quebra o teste sem mudar comportamento nenhum.
**Por que polimento:** o teste não é tautológico (assevera regras reais + o DOM 3+3/ordem/âncoras) e o e2e cobre o resultado; só está acoplado à forma do texto.
**Correção mínima:** normalizar separadores antes de casar (`s.replace(/\s*([{};:,])\s*/g, '$1')` e `:\s+` → `:`) e trocar a contagem por «cada `grid-template-columns` de `.ajuda-grade` fora de bloco `(pointer: fine)` é `minmax(0,1fr)`».

### REV23-04 · Polimento · dono: frontend (e2e)
**Onde:** `app\e2e\tests\19-ajuda-layout.spec.mjs:75` (nome), `:84`, `:95-97`; `app\web\src\styles\app.css:432-433`.
**O que:** a 900 px, com 24 px de padding por lado, o conteúdo é **852 = 2×420 + 12**, exatamente o mínimo; a 900 as colunas medem 420,0 (sem folga). Se a scrollbar ocupar largura (clássica: Firefox; Chrome com «mostrar sempre»), `clientWidth` cai para ~883–885 → conteúdo 835–837 < 852 → o `auto-fit` colapsa para **1 coluna** (degrada bem, sem aperto) e `:96` (`tracks === 2`) falharia nesse motor. Em Playwright/headless `clientWidth == innerWidth` nas 34 linhas da minha varredura (a scrollbar não consome espaço — `--hide-scrollbars`), então o teste é determinístico aqui; em navegador real com scrollbar clássica o limiar de 2 colunas sobe para ~915–917 px.
**Por que polimento:** o produto está correto (nunca aperta; vira 1 coluna cheia de 880 px); é o nome/contrato do teste que promete «2 colunas a partir de 900» além do que vale fora do Chromium headless.
**Correção mínima:** em 900 aceitar «1 coluna **ou** 2 colunas com ≥ 420» (`tracks === 2 ? larguras ≥ 420 : true`) e fixar a garantia de 2 colunas em **920** (`920 − 17 − 48 = 855 ≥ 852`), ou manter o assert e qualificar o nome («com scrollbar overlay»).

---

## 3 · Foco — medições próprias (Chromium/Playwright 1.66.1, cópia isolada do `fa56fa9`)

### 3.1 · Ajuda · navegador (ponteiro fino), escuro = claro

`grid-template-columns` computado / largura da coluna (x), por viewport; `overflow = docSW − docCW` e `.app-corpo sw − cw` = **0** em 34/34 linhas:

| largura | trilhas | colunas (px) | x da 1ª | overflow |
|---|---|---|---|---|
| 360 | 1 | 328 | 16 | 0 |
| 414 | 1 | 382 | 16 | 0 |
| 480 | 1 | 448 | 16 | 0 |
| 540 | 1 | 508 | 16 | 0 |
| 600 | 1 | 568 | 16 | 0 |
| 680 | 1 | 648 | 16 | 0 |
| 768 | 1 | 720 | 24 | 0 |
| 860 | 1 | 812 | 24 | 0 |
| 880 | 1 | 832 | 24 | 0 |
| 899 | 1 | 851 | 24 | 0 |
| **900** | **2** | **420 + 420** | 24 | 0 |
| 901 | 2 | 420,5 + 420,5 | 24 | 0 |
| 910 | 2 | 425 + 425 | 24 | 0 |
| 920 | 2 | 430 + 430 | 24 | 0 |
| 960 | 2 | 434 + 434 | 40 | 0 |
| 1024 | 2 | 434 + 434 | 72 | 0 |
| 1280 | 2 | 434 + 434 | 200 | 0 |

Cartões em 900/1024/1280 (mesmos y/h; x = 24/72/200 na col. 1 e x = 456/518/646 na col. 2): col. 1 — «Este dispositivo» y 285 h **391,2** · «Rever apontamentos» y 688 h **245,8** (gap 12,0) · «Como usar» y 946 h **264,4** (gap 12,0) → fim **1210,4**; col. 2 — «Glossário de mesa» y 285 h **601,1** · «Conta» y 898 h **290,3** (gap 12,0) · «Licença e créditos» y 1200 h **176,4** (gap 12,0) → fim **1376,8**. Ponta **166,4 px**; grade 285 → 1376,8 = **1091,8 px** (antes: 1306 px e 596 px de buracos, `aj1-ajuda-layout.md:13`, `:47`). Ordem do DOM = ordem visual (coluna a coluna) em 360, 900 e 1280. `< Mesa` 69,3×44; cabeçalho 56 px.

### 3.2 · Ajuda · celular 360×800 (isMobile/hasTouch, dsf 3), escuro = claro

| medida | resultado |
|---|---|
| grade | `grid-template-columns: 328px` (1 trilha), gap 12 |
| colunas | x 16 y 247 w 328 h **1054,4** (3 cartões) · x 16 y 1313 w 328 h **1254,1** (3 cartões) |
| cartões | 247/425,3 · 684/265,3 · 962/339,8 · 1313/728,7 · 2054/307,7 · 2374/193,8 (y/altura) |
| ordem | DOM == visual: Este dispositivo → Rever → Como usar → Glossário → Conta → Licença |
| overflow | `docSW/docCW 360/360`; `.app-corpo 360/360`; 0 cartão com `scrollWidth > clientWidth` (326/326) |
| títulos | 6/6 `h2` em 1 linha (h 18, sw == cw 294); «Como usar» com `<small>` não quebra |
| alvos | 8 controles: alturas 44, 44, 44, 44, 48, 48, 48, 44; larguras 90,4 / 81,5 / 294×5; 0 < 44 |
| scroll | `main.app-corpo` sh 2531 ch 681: `scrollTop 0 → 1850` (máx), área y 56–737, `window.scrollY 0` |
| fim | «Licença e créditos» y 524–717 (dentro); «Abrir Licença e créditos» y 614–658, centro → `A.ms-btn` |
| elementFromPoint | 8/8 clicáveis: centro = o próprio controle (ou descendente), após `scrollIntoView` |

«Site para computador» (980×1743, toque): `880px` (1 trilha), colunas x 50 y 285 880×724,1 e x 50 y 1021,1 880×786,1, 0 overflow, `any-pointer: fine` false, `pointer: fine` false, scroll até o máximo (92) e último link com hit ok — nos 2 temas.

### 3.3 · Testes e regressão — corridas reais

| Suíte | Onde | Resultado |
|---|---|---|
| `cd app\web && npm test` | cópia isolada `fa56fa9` | **22 arquivos · 223/223** (6,55 s) — igual a `aj1-ajuda-layout.md:90` |
| `cd app\web && npm test` | árvore compartilhada `7691e94` + não commitados | **24 arquivos · 241/241** (7,43 s) |
| `npm run build` | cópia isolada | ok — `sw.js` `e9663943fe37` · 30 arquivos no precache (hash difere do da evidência — `edea28c0b5ca` —, provavelmente pela cópia LF em vez de CRLF; contagem 30 = a da evidência) |
| e2e `19-ajuda-layout` | cópia isolada, 2 projetos | **6 passed (31,8 s)** |
| e2e `17-icones-topo` | cópia isolada, 2 projetos | **10 passed (24,8 s)** |
| e2e `16-rolagem` | cópia isolada, 2 projetos | **8 passed (4,3 min)** |
| Sondas próprias (3) | cópia isolada | 3/3 (47,0 s · 26,5 s · 44,3 s) |

### 3.4 · Observações registradas (não são achados)

- **Tablet touch-only ≥ 900 px** (iPad etc.) fica em 1 coluna de 880 px, como a decisão registrada em `aj1-ajuda-layout.md:71` assume. Antes eram 2×434; o formato de 1 coluna de 720–880 px já é o do desktop entre 768 e 899. Aceito como decisão de produto; quem quiser 2 colunas no iPad precisaria de outro sinal (não há media feature limpa que distinga iPad de celular em «site para computador»).
- `.ficha-grade` a 900 dá **419 px** por coluna (gap 14): o gate de ponteiro é o mesmo, mas a régua de 420 é só da Ajuda — ok.
- Arredondamento na evidência: «Como usar» y **961** na tabela `:56` × **961,6** medido (truncamento em cada passo; irrelevante).
- A evidência `:73-84` («58 medições») eu não reproduzi com o harness deles; a minha varredura própria de **19 rotas a 360×800** concorda com a conclusão (só `.cat-tipos` 160+160, 0 overflow).
- O achado vizinho `.form-grade2/3` (`app.css:174-176`) **procede** (medido acima em 561/600 px) e segue **sem card** — não é do AJ-1 e não foi criado card (regra do card: sem `kanban_create`).

---

## 4 · HEAD, números e o que não verifiquei

- **HEAD revisado:** `7691e9425b15bae1446ded2dd41541d9ea39f3e8` (a `main` fechou o AJ-2 em `d6d4a3d` depois — arquivos do AJ-1 idênticos); **AJ-1:** `fa56fa91f730e405cababef449d3d171e3eecc7b` (pai `30fd786`, 6 arquivos, +430/−85); `git diff fa56fa9..d6d4a3d -- <arquivos do AJ-1>` vazio.
- **Números:** web **22/223** (isolado, `fa56fa9`) e **24/241** (árvore atual); build ok; e2e **19 6/6**, **17 10/10**, **16 8/8**; **34/34** linhas da varredura Ajuda sem overflow (17 larguras × 2 temas); celular **2 temas** 8/8 clicáveis; **19 rotas** a 360 sem overflow; contraste mínimo **6,02/6,61** (0 falhas); foco **21/21** com anel `solid 2px`.
- **Não verifiquei:** aparelho físico (Android/iOS/S Pen) — REV23-01 é inferido da spec do media feature; Firefox/scrollbar clássica em pixels — REV23-04 é inferido da caixa de conteúdo medida (852 px) + largura típica de scrollbar; e2e **07, 11 e 12** (a evidência declara 56 passed em 6 specs; rodei 19, 17 e 16); o harness das «58 medições» do AJ-1; o comportamento pré-fix em checkout do pai (conferi a regra em `30fd786:app\web\src\styles\app.css:419-420` e a tabela «antes»).
- **Commit desta revisão:** `docs(review): revisao do AJ-1 (Ajuda no navegador)` — **local, sem push**.

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\aj1-ajuda-layout.md
 -> evidência do AJ-1: :5 nome; :12-14 causa; :20-27 correção; :34-49 antes/depois; :51-61 celular; :63-69 site para computador; :73-84 varredura; :90-95 testes
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Ajuda.jsx
 -> :57-146 2 .ajuda-coluna; :60 e :119 colunas; :61 #este-dispositivo; :94 «Rever»; :109 «Como usar»; :121 «Glossário»; :126 #conta; :127 «Conta»; :138 «Licença»
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\styles\app.css
 -> :174-176 .form-grade2/3 (achado vizinho, fora do escopo); :219-221 gate de .ficha-grade; :420-435 bloco «ajuda» (REV23-01 em :432); :430 base 1 col; :431 .ajuda-coluna; :433 auto-fit 420
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\styles\landing.css
 -> :11 .ln-grade 1 col; :27-32 gate (any-pointer: fine) e mínimo 320 (REV23-01 em :30)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\test\aj1-ajuda-layout.test.jsx
 -> :12-14 normalização do CSS; :62-76 DOM 3+3/ordem/âncoras; :80-93 contrato CSS (REV23-03)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\19-ajuda-layout.spec.mjs
 -> :41 teste do viewport do projeto; :75 varredura (REV23-02/04); :84 larguras; :95-97 ≥420; :107 980+toque (REV23-02); :110 contexto; :115 sonda any-pointer
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\17-icones-topo.spec.mjs
 -> 5 testes × 2 projetos (topo/tema/< Mesa/VoltarLink da Ajuda)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\16-rolagem.spec.mjs
 -> 4 testes × 2 projetos (48 padrões; /conta; a11y; Mesa)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\revisao-ib4b-topo.md
 -> :12-20 estado do FIX-IB4 (topo/tema/< Mesa) — base da não-regressão
C:\Users\jonna\AppData\Local\hermes\profiles\reviewer\cache\scratch\r-aj1-out\raj1-out.json
 -> sonda 1: varredura Ajuda 17 larguras × 2 temas, celular 2 temas, 980+toque, Landing 9, Ficha 3, contraste, foco, motion
C:\Users\jonna\AppData\Local\hermes\profiles\reviewer\cache\scratch\r-aj1-out\raj1-out2.json
 -> sonda 2: celular com splash dispensado (8/8 elementFromPoint, scroll 1850/1850), 980+toque com scroll, Biblioteca/.cat-tipos, .form-grade3 em 360/560/561/600/900, /conta 360
C:\Users\jonna\AppData\Local\hermes\profiles\reviewer\cache\scratch\r-aj1-out\raj1-out3.json
 -> sonda 3: 19 rotas a 360×800 mobile — grids ≥ 2 trilhas e overflow (só .cat-tipos 160+160)
C:\Users\jonna\AppData\Local\hermes\profiles\reviewer\cache\scratch\r-aj1\
 -> cópia isolada do fa56fa9 (git archive) onde rodaram web test/build, e2e 19/17/16 e as 3 sondas
```
