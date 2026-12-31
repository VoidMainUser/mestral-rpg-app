# R16b · Re-review curto do FIX-IB5 — confirmar REV18-01…05 (rolagem)

- **Card:** R16b (`t_42c140f1`; DESTINO `app\docs\fase-b\revisao-ib5b-rolagem.md`) · **Data:** 2026-12-31.
- **HEAD revisado:** `8860e126cad6184fc5625a777bc6f1c9baf680cb` — «fix(web): ajustes da revisao R16 (cobertura da varredura, a11y, safe-area)», filho de `4e866ec` (R17b). É o HEAD no início e no fim da conferência; o commit desta revisão é o único que vem depois (ver §6).
- **Objeto:** diff `4e866ec..8860e12` — 7 arquivos, 333+/45−: `app\web\src\styles\auth.css` (+6/−3), `app\web\src\components\auth.jsx` (+6/−3), `app\web\src\App.jsx` (+4), `app\web\test\rolagem.test.jsx` (+21), `app\e2e\tests\16-rolagem.spec.mjs` (+129/−14), `evidencia\pos-fase-b\fixib5-r16.md` (novo, 116 linhas), `evidencia\pos-fase-b\ib5-scroll-conta.md` (+51/−25). Nada em `app\server\`, `ux\`, `decisoes\` ou `web\` do original.
- **Método:** leitura de `app\docs\fase-b\revisao-ib5-rolagem.md` (REV18-01…05), `fixib5-r16.md`, `ib5-scroll-conta.md` e do diff/estado atual; **contagem por script** de `ROTAS` (`app\web\src\router.js:7-26`, 50 padrões) × `rotasDe` (`16-rolagem.spec.mjs:261-333`); **parse próprio** do `.ib5-rolagem\rolagem.jsonl` (240 linhas) e das **236 células** da tabela §5; **build fresco** (`npm run build`), **`cd app\web && npm test`**, **`E2E_SKIP_BUILD=1 npx playwright test tests/16-rolagem.spec.mjs`** (8/8, 4,3 min) e comparação célula a célula da minha corrida com a tabela do FIX; `arquivo:linha` conferido no HEAD. Nada corrigido no produto; `web\` do original não lido. O `.ib5-rolagem\rolagem.jsonl` (gitignored) foi regenerado pela minha corrida e **restaurado** ao backup da corrida do FIX depois da comparação (240 linhas, `run=2026-12-31T23:24:23Z`).

---

## 1 · Veredito do FIX-IB5: **APROVADO**

**REV18-01…05 todos CORRIGIDOS (5/5), 0 abertos.** O FIX aplica exatamente as correções mínimas do R16 — sem redesenhar a correção do IB5 — e ainda fecha **2 achados novos** que a cobertura ampliada destapou (medidor lia conteúdo de `<details>` fechado; `scrollTop` herdado entre rotas irmãs, corrigido em `App.jsx`). `auth.css` só ganhou safe-area; `.pub-corpo`/`.app-corpo`/`.mesa-feed` seguem intocados. Minhas medições reproduzem a tabela do FIX **ao pixel** (236/236 células idênticas) e os testes reprovam o defeito real.

**Contagem:** CORRIGIDOS **5** · ABERTOS **0** · observações residuais de documentação **2** (não reabrem; ver §2/§5).

---

## 2 · REV18-01…05 — item a item (HEAD `8860e12`)

| Achado (R16) | Estado | Evidência no HEAD (`arquivo:linha` / medição própria) |
|---|---|---|
| **REV18-01 · Atrito** — varredura cobria 34/50 padrões; 14 telas fora; 1 linha era redirect | **CORRIGIDO** | **14 telas entraram** em `rotasDe` (`16-rolagem.spec.mjs:261-333`): `anon` `:269` `/criar-conta/enviado`, `:271` `/esqueci-senha/enviado`; `gm` `:294` `ficha/:fid/editar`, `:296` `combate/iniciar`, `:298-300` `notas/nova|:nid|:nid/editar`, `:303-304` `sessoes/:sid|:sid/editar`, `:306` `catalogo/:tipo/:slug`, `:308` `npcs-da-mesa/:nid`, `:310-312` `minha/novo|:nid|:nid/editar` — com seeds reais de sessão/nota/NPC em `prepararCenario` (`:209-257`). **Contagem própria por script:** `ROTAS` = **50** padrões; nomes de `rotasDe` normalizados cobrem **48** padrões, fora só `/setup` e `/primeiro-acesso` (redirects em `router.js:129-132`); 0 nomes fora de `ROTAS`. Linhas: 16 `anon` + 33 `gm` + 10 `player` = **59** (inclui `404`). **Linha do redirect:** `player /c/:id/ficha` saiu; entrou `'/c/:id/ficha/:fid (jogador)'` (`:324`, `state.characterId ? cb('/ficha/'+id) : cb('/ficha')`) com comentário `:322-323`; no jsonl **`urlFinal === path` em 236/236** (o R16 vira `urlFinal` diferente em `player /c/:id/ficha`). **Medidas de verdade:** as 14 têm 4 linhas cada no jsonl com conteúdo real (ex.: `notas/:nid` `ultimoTxt` «Caderno · NotasNota · PúblicaNota Rolage…», `ficha/:fid/editar` «Ficha de Lira RolagemEditar ficha · dono», `minha/novo` 2271/615→1656 e 2858/681→2177, `catalogo/monsters/aboleth` 995/615→380 e 1500/681→819); nenhuma caiu em «não encontrada». **Tabela atualizada:** `ib5-scroll-conta.md:85-147` = **59 linhas × 4** (236 células), resumo `:149` «236 OK, 0 FALHA», cobertura `:85` «48 padrões + 2 redirects». **Parse próprio:** 236/236 células da tabela = jsonl do FIX, 0 divergências. |
| **REV18-02 · Atrito** — Tab parava em «Termos de Serviço»; asserção do `h1` era condicional | **CORRIGIDO** | `16-rolagem.spec.mjs:482`: `if (/Minhas campanhas/i.test(f.txt) && f.topScroller > 0) chegouUltimo = true` — regex só com o **último** focável (`Conta.jsx:144`), e `:486` `expect(chegouUltimo).toBe(true)` (se o Tab não chegar, falha; não passa em silêncio). `:456`: `expect(h1.focoVisivel, 'h1 precisa casar :focus-visible no teclado').toBe(true)` **incondicional**, seguido de `:457` outline `not.startsWith('none')`; antes do bloco, `:445-447` focam o `h1` após `Shift` (modalidade de teclado). **Minha corrida e2e:** 4 cenários a11y (2 projetos × 2 temas) com `h1.focoVisivel=true`, `outline solid 2px`, `scroll.top` 349 (1280) / 259 (360), `skipMainTab=-1` — idênticos ao jsonl do FIX (`a11y` 4/4). |
| **REV18-03 · Polimento** — tabela com 12/180 células da suíte completa; jsonl append-only | **CORRIGIDO** | **Origem declarada:** `ib5-scroll-conta.md:83` «Origem da tabela (FIX-IB5/REV18-03): corrida **isolada** … `run=2026-12-31T23:24:23Z` … jsonl limpo por projeto/tipo … `run` + `ts` + `scrollInicial`», e `fixib5-r16.md:47-51` registra o jsonl antigo (368 linhas) e a correção. **Código:** `limparProjeto` (`spec:39-46`) descarta só as linhas do `(projeto, tipo)` atual; chamado em `:340` (sweep) e `:392` (a11y); linha do sweep leva `run`, `ts`, `scrollInicial` (`:378`), a11y também (`:491`); `:375` falha se `scrollInicial !== 0`. **Parse próprio do jsonl do FIX (backup):** 240 linhas = 236 sweep + 4 a11y; **236 `ok:true`, 0 falhas, `scrollInicial=0` em 236/236**; `run` = `23:24:23.248Z` (desktop, 120) + `23:26:30.434Z` (mobile, 120 — o worker mobile carrega depois; esperado). **Tabela × jsonl:** 236/236 células idênticas; as 12 células `player` que o R16 viu divergir agora são as do isolado (`/campanhas` 664/744 e 744/744 cabe; `mesa` 615/615 e 681/681; `campanha` 615/615 e 681/681; `/conta/excluir` 1347/664→683 e 1542/744→798). **Minha corrida isolada:** 240 linhas, 236 OK, e **0 diferença real** vs a tabela do FIX nas 236 células (só os UUIDs de `urlFinal` mudam entre DBs). |
| **REV18-04 · Polimento** — `AuthShell` sem `env(safe-area-inset-*)` | **CORRIGIDO** | `auth.css:41-43` `.ms-auth-topo`: `min-height: calc(var(--altura-cabecalho) + env(safe-area-inset-top, 0px))` + `padding: env(safe-area-inset-top, 0px) var(--esp-4) 0` (mesmo padrão de `.pub-cab` `app.css:35-36` e `.app-cab` `app.css:49-50`); `auth.css:51` `.ms-auth__principal`: `padding: var(--esp-4) var(--esp-4) calc(var(--esp-4) + env(safe-area-inset-bottom, 0px))`; `auth.css:82` `@container (min-width: 720px)`: `… calc(var(--esp-3) + env(safe-area-inset-bottom, 0px))`. Trava em `rolagem.test.jsx:55-63` (topo, principal e bloco `@container`). `viewport-fit=cover` em `index.html:5`; `env()` = 0 px no Chromium desktop → números idênticos (`/conta` 1019/664→355 e 1003/744→259 na minha corrida). Em iOS real: **NV**. |
| **REV18-05 · Polimento** — `focus({ focusVisible: false })` é opção experimental/no-op | **CORRIGIDO** | `auth.jsx:18`: `try { el.focus({ preventScroll: true }) } catch { /* ignora */ }` — opção **removida**; comentário `:13-17` explica que o anel no load segue a **heurística de modalidade** e que `:focus-visible` (`auth.css:63`) cobre o teclado. Teste de unidade `rolagem.test.jsx:65-69` (`not.toMatch(/focusVisible\s*:/)` e `preventScroll: true`); e2e `spec:421` cobra a coerência `outline.startsWith('none') === !h1FocoVisivel` (e `:417` `h1` focado no load). Minha corrida: `focusVisible` só aparece em comentário (`grep` em `auth.jsx` = 0 ocorrências em código). |

---

## 3 · Achados novos do FIX (fora dos REV18) — conferidos

| # | Onde | O que o FIX diz | Conferência própria |
|---|---|---|---|
| A | `16-rolagem.spec.mjs:60` (`visivel`) | conteúdo de `<details>` fechado tinha rect mas não era renderizado e virava «último elemento» fantasma (4 telas reprovavam) | `checkVisibility({ contentVisibilityAuto, opacityProperty, visibilityProperty })` está no filtro antes do rect; na minha corrida as 4 telas (`ficha/:fid/editar`, as 3 de nota) passam com o último elemento visível dentro do scroller (`depois.bottom ≤ sr.bottom`), 236/236 OK. Bom: sem `checkVisibility` (browsers antigos) cai no critério anterior. |
| B | `App.jsx:162-170` (`:167` `querySelectorAll('main#conteudo')…scrollTop = 0`) | rota irmã (`/caderno/notas/:nid` → `/caderno/notas/:nid/editar`, mesma `key`) herdava `scrollTop` | reset no efeito `[path, rota]`, antes do `feed.scrollTop = feed.scrollHeight` (`:168-169`); `scrollInicial === 0` em **236/236** no jsonl do FIX **e** na minha corrida; teste unitário `rolagem.test.jsx:71-74`; troca de rota testada no e2e (`spec:497-525`, 2/2 projetos). |

---

## 4 · Testes e medições — rodados de verdade (HEAD `8860e12`)

| Suíte | Comando | Resultado |
|---|---|---|
| Web (Vitest/jsdom) | `cd app\web && npm test` | **19 arquivos · 191/191 passaram** (6,5 s) — confere com a evidência (19/191; +3 testes sobre os 188 do IB5) |
| Build | `cd app\web && npm run build` | ok (`built in 313ms`, PWA `sw.js` versão `1c315233b946` · 30 arquivos) |
| E2E `16-rolagem` | `cd app\e2e && E2E_SKIP_BUILD=1 npx playwright test tests/16-rolagem.spec.mjs` | **8 passed (4 testes × 2 projetos) em 4,3 min** — minha corrida: 240 linhas (236 sweep + 4 a11y), **236 OK / 0 falha**, `scrollInicial=0` em 236/236 |
| Tabela §5 × minha corrida | parse próprio (236 células) | **0 diferença real** (só UUIDs de `urlFinal`); idêntica também ao jsonl do FIX |
| Contagem `ROTAS` × `rotasDe` | script próprio | 50 padrões · 48 cobertos · fora: `/setup`, `/primeiro-acesso` (redirects) · 59 linhas (16+33+10) |
| E2E suíte completa | não reexecutei (14 min na evidência) | declarada 148 passed — **não reverificada** |

- **Os testes pegam o defeito?** Sim: `rolagem.test.jsx` falha com o CSS antigo e com `focusVisible:` presente; o e2e `:456` falharia se `:focus-visible` deixasse de casar no teclado (não é mais `if`), `:482`/`:486` exigem chegar ao último focável rolando, e a varredura exige scroller alcançável, fim visível, `window.scrollY=0`, sem rolagem fantasma e `scrollInicial=0`.
- **Delta de produto:** `auth.css` (safe-area, 2 regras + 1 no `@container`), `auth.jsx` (1 linha, sem opção), `App.jsx` (1 linha de reset no efeito de rota). Nada mais em `app\web`.

---

## 5 · O que não verifiquei e observações residuais

- **Não reexecutei:** suíte e2e completa (148); iOS/Safari/Android reais (safe-area real, `100dvh`, teclado virtual, `overscroll-behavior`); leitor de tela real; zoom 200 %/alto contraste.
- **Obs. residual 1 (doc, não reabre):** o comentário de cabeçalho do spec (`16-rolagem.spec.mjs:4`) diz «26 anon/gm sem repetir + 21 gm + 11 player» — a contagem real é **16 `anon` + 33 `gm` + 10 `player` = 59 linhas** (48 padrões + `404`, e a linha `player ficha/:fid`). O título do `describe` (`:336`) e a evidência estão certos.
- **Obs. residual 2 (doc, não reabre):** `ib5-scroll-conta.md:74` ainda diz «Tab percorre até «Termos de Serviço»/«Minhas campanhas»» (redação antiga); a tabela a11y (`:152-162`) e o spec (`:482`) fixam «Minhas campanhas» como último focável. E o bloco SOURCES de `fixib5-r16.md:105` tem 3 linhas deslocadas (`:36`→real `:39`; `:194` seeds→real `:207-257`; `:268-320` `rotasDe`→real `:261-333`; `:366-375` `scrollInicial`→real `:371-378`); as demais (`:60`, `:456`, `:482`) conferem.
- **`run` duplo no jsonl:** desktop (`23:24:23Z`) e mobile (`23:26:30Z`) carregam o módulo em momentos diferentes (workers); a evidência cita o primeiro — benigno, as 240 linhas são da mesma corrida de 4,3 min.
- **`git status`:** limpo ao fim (o build/dist e o `.ib5-rolagem/` são ignorados); `web\` do original não lido.

---

## 6 · HEAD, números e commits

- **HEAD revisado:** `8860e126cad6184fc5625a777bc6f1c9baf680cb` (`fix(web): ajustes da revisao R16 (cobertura da varredura, a11y, safe-area)`); pai `4e866ec` (R17b).
- **Números:** `npm test` **19 arquivos / 191/191**; e2e `16-rolagem` **8/8 (4,3 min)**; minha varredura **236/236 OK** + a11y **4/4**; tabela × jsonl **236/236**; `ROTAS` **48/50** cobertos (2 redirects).
- **Commit desta revisão:** `docs(review): re-review do FIX-IB5 (rolagem)` — **local, sem push** (ver `metadata.commits` no `kanban_complete`).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\revisao-ib5-rolagem.md
 -> R16: REV18-01…05 (achado, arquivo:linha, correção mínima)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixib5-r16.md
 -> FIX-IB5: mapa REV18 → correção, achados A/B, testes declarados
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\ib5-scroll-conta.md
 -> IB5 atualizado: :74 redação antiga; :83 origem da tabela; :85 cobertura 48+2; :87-147 tabela 59×4; :152-162 a11y
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\16-rolagem.spec.mjs
 -> :39-46 limparProjeto; :60 checkVisibility; :209-257 seeds; :261-333 rotasDe; :324 ficha/:fid (jogador); :371-378 scrollInicial/run; :421/:456/:482 a11y
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\.ib5-rolagem\rolagem.jsonl
 -> 240 linhas da corrida do FIX (236 sweep + 4 a11y; run/ts/scrollInicial; gitignored)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\styles\auth.css
 -> :41-43 safe-area topo; :51 e :82 safe-area rodapé; :63 :focus-visible
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\components\auth.jsx
 -> :13-18 foco do h1 sem focusVisible
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\App.jsx
 -> :162-170 (reset em :167) scrollTop do shell na troca de rota
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\test\rolagem.test.jsx
 -> :55-63 safe-area; :65-69 focusVisible ausente; :71-74 reset
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\router.js
 -> :7-26 ROTAS (50 padrões); :129-132 redirects de /setup e /primeiro-acesso
```
