# IB5 · Rolagem quebrada em «Sua conta» (`/conta`) — causa raiz, correção e varredura de todas as telas

- **Card:** `t_572cd91c` (IB5) · **Data:** 2026-12-31 · **Base:** `3a43034` (IB1) · **Commit:** ver `git log -1` (local, sem push)
- **Escopo executado:** correção no padrão do `AuthShell` (`/conta` e todas as telas de auth/conta) + **varredura de rolagem em todas as rotas** (`45` telas × 2 viewports × 2 temas = **180 medições** + 4 registros de acessibilidade de `/conta`) + testes de unidade e e2e de verdade.
- **Arquivos tocados:** `app\web\src\styles\auth.css`, `app\web\src\components\auth.jsx`, `app\web\src\components\Shells.jsx`, `app\web\test\rolagem.test.jsx` (novo), `app\e2e\tests\16-rolagem.spec.mjs` (novo), `app\e2e\.gitignore`, `evidencia\pos-fase-b\ib5-scroll-conta.md` (este).
- **Fora do escopo (não tocado):** `app\server\`, `web\` do original (somente leitura), `dist`/build não versionado.

## 1 · Reprodução (antes da correção)

**Como:** sonda Playwright/Chromium real (`app\e2e`, servidor efêmero + DB temporário, `NODE_ENV=e2e`; conta criada por convite verificado + cookie de sessão), rota `/conta`, viewports **360×800** (mobile, touch) e **1280×720**, temas **escuro** e **claro** (`localStorage mestral.tema`). Script temporário (removido antes do commit) — medições abaixo são a saída real.

| Viewport | Tema | `.ms-auth` client/scroll | `.ms-auth__principal` client/scroll | `overflow-y` do principal | `window.scrollY` | `body.scrollTop` | `principal.scrollTop` (após `=9999`) | `documentElement` sh/ch |
|---|---|---|---|---|---|---|---|---|
| 360×800 | escuro | 800 / 1059 | 744 / 1003 | `visible` | 0 | 0 | **0** | 1059 / 800 |
| 360×800 | claro | 800 / 1059 | 744 / 1003 | `visible` | 0 | 0 | **0** | 1059 / 800 |
| 1280×720 | escuro | 720 / 1075 | 664 / 1019 | `visible` | 0 | 0 | **0** | 1075 / 720 |
| 1280×720 | claro | 720 / 1075 | 664 / 1019 | `visible` | 0 | 0 | **0** | 1075 / 720 |

- `documentElement.scrollHeight` reporta 1059/1075 (> viewport) — «parece que dá para rolar» — mas **nenhum container rola**: `body` tem `overflow:hidden` e `.ms-auth__principal` tem `overflow-y:visible`. `window.scrollTo`, `body.scrollTop` e `main.scrollTop` ficam todos em 0.
- Conteúdo abaixo da dobra em `/conta` (arquivo: `app\web\src\screens\Conta.jsx`): bloco de perigo «Excluir minha conta» (`Conta.jsx:136-141`), rodapé Privacidade/Termos (`:143`) e «Minhas campanhas» (`:144`) — inalcançáveis no celular e no desktop. Igual para mestre e jogador (a tela não muda por papel; o sweep mediu `/conta` com os dois).
- O IB1 já havia medido o mesmo defeito na sonda sintética (`ux\24-barra-topo-icones\02-analysis\03-rolagem-documento-de-referencia.md` §3): `.ms-auth` 800/1577, `__principal` 744/1521, 0 px roláveis; a variante C (a correção adotada) rolava 777 px em 360 e 666 px em 1280.

## 2 · Causa raiz (`arquivo:linha` no HEAD `3a43034`)

| # | Onde | Problema | Efeito |
|---|---|---|---|
| 1 | `app\web\src\styles\auth.css:34` | `.ms-auth{ display:flex; flex-direction:column; min-height:100dvh; … }` — sem `flex:1 1 0; min-height:0; height:100%` (o contrato de `.app`, `app.css:33`) | O shell aceitava altura de conteúdo (1003/1019 px) dentro do `#app` limitado à viewport (`app.css:14`) |
| 2 | `app\web\src\styles\auth.css:44` | `.ms-auth__principal{ flex:1 1 auto; width:100%; padding:var(--esp-4) }` — **sem `min-height:0` e sem `overflow-y:auto`** | O `<main>` não era o scroller; `.ms-auth__cartao`/`.ms-auth__rodape` (`auth.jsx:26-46`) não tinha ancestral rolável |
| 3 | `app\web\src\styles\app.css:8-15` | `body{ overflow:hidden; height:var(--vvh,100dvh) }` | Recorta toda a sobra: só é válido se **cada** shell tiver um scroller (R-01/R-03 do IB1). `.pub-corpo` (`app.css:42`) e `.app-corpo` (`app.css:64-67`) cumpriam; o `AuthShell` não — elo faltando = recorte silencioso |
| 4 | `app\web\src\components\auth.jsx:26` + `auth.css:53-54` (REV16-06) | `<main id="conteudo">` sem `tabindex`; `.ms-auth__titulo:focus-visible{outline:none}` + `app.css:16` | Skip-link (`auth.jsx:18`) sem alvo focável; foco ia ao `h1` sem indicador — e com o novo scroller o salto precisava cair **dentro** dele |

**Não é** `position:fixed`, `100vh` (o app já usa `--vvh/100dvh`), `touch-action` nem barra inferior: as demais telas (PublicShell/CampaignShell) já rolavam; a varredura não achou outra causa (ver §5).

## 3 · Correção (diff resumido — na causa, não por tela)

`app\web\src\styles\auth.css` (antes → depois):

| Seletor | Antes (`3a43034`) | Depois |
|---|---|---|
| `.ms-auth` (`:34`) | `display:flex; flex-direction:column; min-height:100dvh; …` | `flex:1 1 0; min-height:0; height:100%; display:flex; flex-direction:column; …` (sem `min-height:100dvh`) |
| `.ms-auth-topo` (`:35-39`) | sem `flex` | `flex:none` (cabeçalho não encolhe nem some ao rolar) |
| `.ms-auth__principal` (`:44`) | `flex:1 1 auto; width:100%; padding:var(--esp-4)` | `flex:1 1 0; min-height:0; width:100%; padding:var(--esp-4); overflow-y:auto; overflow-x:hidden; -webkit-overflow-scrolling:touch; overscroll-behavior-y:contain; scroll-padding-bottom:24px` |
| `.ms-auth__titulo:focus-visible` (`:54`) | `outline:none` | `.ms-auth .ms-auth__titulo:focus-visible{ outline:2px solid var(--cor-foco); outline-offset:4px; border-radius:4px }` + `main#conteudo:focus{outline:none}` + `main#conteudo:focus-visible{outline:2px solid var(--cor-foco); outline-offset:-3px}` |

`app\web\src\components\auth.jsx`:
- `<main className="ms-auth__principal" id="conteudo" tabIndex={-1}>` — alvo do skip-link agora recebe foco (`REV16-06`).
- foco do `h1` no mount: `el.focus({ preventScroll: true, focusVisible: false })` — mantém o anúncio do `h1` para leitor de tela sem pintar anel permanente no título; com foco de teclado (`:focus-visible`) o outline aparece (verificado).

`app\web\src\components\Shells.jsx`:
- `PublicShell` (`:45`) e `CampaignShell` (`:213`): `<main id="conteudo" tabIndex={-1}>` — o mesmo alvo de skip-link focável em todas as telas (padrão único).

**Por que não é gambiarra:** devolve o `AuthShell` ao mesmo contrato dos outros dois shells — shell ocupa a altura do `#app`, **um** scroller vertical por tela (o `<main>`), cabeçalho fixo (`flex:none`), sem `position:fixed`, sem `100vh`, sem patch por rota. `.pub-corpo`/`.app-corpo`/`.mesa-feed` não foram alterados (Mesa continua com o feed próprio — R-05). Nenhum bloco foi escondido ou encolhido.

## 4 · Prova (depois da correção)

Mesma sonda, mesma conta, após o rebuild (`app\web` → servidor efêmero):

| Viewport | Tema | `.ms-auth` ch/sh | `.ms-auth__principal` ch/sh | `overflow-y` | Rolou até (`scrollTop` máx.) | Fim do conteúdo (bottom) × área do scroller | Cabeçalho | `window.scrollY` |
|---|---|---|---|---|---|---|---|---|
| 360×800 | escuro | 800 / 800 | 744 / 1003 | `auto` | **259 px** | 784 ≤ 800 | visível (0–56) | 0 |
| 360×800 | claro | 800 / 800 | 744 / 1003 | `auto` | **259 px** | 784 ≤ 800 | visível | 0 |
| 1280×720 | escuro | 720 / 720 | 664 / 1019 | `auto` | **355 px** | 708 ≤ 720 | visível (0–56) | 0 |
| 1280×720 | claro | 720 / 720 | 664 / 1019 | `auto` | **355 px** | 708 ≤ 720 | visível | 0 |

- `/conta` (mesmos 4 cenários): 360 → `scrollHeight 1003 / clientHeight 744`, `scrollTop` máx. **259**; 1280 → `1019 / 664`, `scrollTop` máx. **355**. Último bloco (bloco de perigo + rodapé + «Minhas campanhas») fica dentro da área visível do `<main>`; `documentElement.scrollHeight` volta a ser a viewport (sem rolagem de página).
- `/conta/excluir` (conteúdo longo real: 12 mesas/convites/fichas do cenário): 360 → `4471 / 744`, rola **3727 px**; 1280 → `3789 / 664`, rola **3125 px**; fim visível (`bottom 784 ≤ 800` / `708 ≤ 720`).
- **Teclado / acessibilidade (`/conta`, 360 e 1280, 2 temas):**
  - `main#conteudo` tem `tabindex="-1"`; Shift+Tab a partir do `h1` alcança o skip-link (visível ao focar, `left ≥ 0`), **Enter** move o foco para `MAIN#conteudo` (`hash #conteudo`, outline `solid 2px`).
  - `h1`: foco programático do load **não** pinta anel (`:focus-visible` falso com `focusVisible:false`); com foco de teclado `:focus-visible` = verdadeiro e outline `solid 2px` visível.
  - Tab percorre até «Termos de Serviço»/«Minhas campanhas» **rolando o `.ms-auth__principal`** (`scrollTop` > 0); todos os focos medidos ficaram dentro da área do scroller (nenhum preso fora da área visível).
- Sem efeito colateral: rotas curtas (ex.: `/entrar`, `/esqueci-senha`) continuam sem rolagem; `/entrar` 1280 rola 109 px porque o cartão é mais alto que 720 (é conteúdo real, não fantasma).

## 5 · Varredura de todas as telas — `rota/tela × viewport × tema → OK/FALHA`

**Método** (`app\e2e\tests\16-rolagem.spec.mjs`, `MED-SCROLL` do IB1): para cada tela, localiza o elemento mais abaixo dentro de `main#conteudo`; se ele passa da área visível do `<main>`, exige **um scroller alcançável** (ancestral com `overflow-y:auto|scroll` e `scrollHeight > clientHeight`), rola até o fim (`scrollTop = scrollHeight`) e verifica que o fim do conteúdo entra na área do scroller e que o cabeçalho do shell continua na tela; em conteúdo curto, exige ausência de scroller com sobra (tolerando só a sobra de padding inferior); em todas: `window.scrollY === 0` e `scrollWidth ≤ innerWidth + 1`. Também mede `scrollTop` da tela nova após troca de rota (deve ser 0).

**Cenário com conteúdo longo:** Mestre dedicado (`criarContaVerificada` + 12 campanhas, 8 convites (3 aceitos → membros), ficha completa pelo `montarFichaTemplate`), jogador semeado (`state.player`) na *Mesa E2E* (com ficha *Lira E2E*), e rotas anônimas. Cada rota é visitada com **tema escuro e claro**; os números são `scrollHeight/clientHeight` do scroller da tela e os px rolados até o fim (`(cabe)` = o conteúdo cabe e não há rolagem).

| Ator | Tela / rota | 1280×720 escuro | 1280×720 claro | 360×800 escuro | 360×800 claro |
|---|---|---|---|---|---|
| anon | / | OK · 895/664 · rola 231 px | OK · 895/664 · rola 231 px | OK · 1350/744 · rola 606 px | OK · 1350/744 · rola 606 px |
| anon | /entrar | OK · 664/664 · (cabe) | OK · 664/664 · (cabe) | OK · 744/744 · (cabe) | OK · 744/744 · (cabe) |
| anon | /criar-conta | OK · 773/664 · rola 109 px | OK · 773/664 · rola 109 px | OK · 744/744 · (cabe) | OK · 744/744 · (cabe) |
| anon | /esqueci-senha | OK · 664/664 · (cabe) | OK · 664/664 · (cabe) | OK · 744/744 · (cabe) | OK · 744/744 · (cabe) |
| anon | /confirmar-email | OK · 664/664 · (cabe) | OK · 664/664 · (cabe) | OK · 744/744 · (cabe) | OK · 744/744 · (cabe) |
| anon | /redefinir-senha | OK · 664/664 · (cabe) | OK · 664/664 · (cabe) | OK · 744/744 · (cabe) | OK · 744/744 · (cabe) |
| anon | /licenca | OK · 806/664 · rola 142 px | OK · 806/664 · rola 142 px | OK · 1039/744 · rola 295 px | OK · 1039/744 · rola 295 px |
| anon | /privacidade | OK · 2409/664 · rola 1745 px | OK · 2409/664 · rola 1745 px | OK · 3326/744 · rola 2582 px | OK · 3326/744 · rola 2582 px |
| anon | /termos | OK · 1616/664 · rola 952 px | OK · 1616/664 · rola 952 px | OK · 2045/744 · rola 1301 px | OK · 2045/744 · rola 1301 px |
| anon | /documentos | OK · 664/664 · (cabe) | OK · 664/664 · (cabe) | OK · 744/744 · (cabe) | OK · 744/744 · (cabe) |
| anon | /convite/:token | OK · 664/664 · (cabe) | OK · 664/664 · (cabe) | OK · 744/744 · (cabe) | OK · 744/744 · (cabe) |
| anon | /convite/:token/aceitar | OK · 664/664 · (cabe) | OK · 664/664 · (cabe) | OK · 744/744 · (cabe) | OK · 744/744 · (cabe) |
| anon | /conta/excluida | OK · 664/664 · (cabe) | OK · 664/664 · (cabe) | OK · 744/744 · (cabe) | OK · 744/744 · (cabe) |
| anon | 404 | OK · 664/664 · (cabe) | OK · 664/664 · (cabe) | OK · 744/744 · (cabe) | OK · 744/744 · (cabe) |
| gm | /conta | OK · 1019/664 · rola 355 px | OK · 1019/664 · rola 355 px | OK · 1003/744 · rola 259 px | OK · 1003/744 · rola 259 px |
| gm | /conta/definir-senha | OK · 664/664 · (cabe) | OK · 664/664 · (cabe) | OK · 744/744 · (cabe) | OK · 744/744 · (cabe) |
| gm | /conta/excluir | OK · 3789/664 · rola 3125 px | OK · 3789/664 · rola 3125 px | OK · 4471/744 · rola 3727 px | OK · 4471/744 · rola 3727 px |
| gm | /trocar-senha | OK · 664/664 · (cabe) | OK · 664/664 · (cabe) | OK · 744/744 · (cabe) | OK · 744/744 · (cabe) |
| gm | /campanhas | OK · 1271/664 · rola 607 px | OK · 1271/664 · rola 607 px | OK · 1729/744 · rola 985 px | OK · 1729/744 · rola 985 px |
| gm | /campanhas/importar | OK · 664/664 · (cabe) | OK · 664/664 · (cabe) | OK · 744/744 · (cabe) | OK · 744/744 · (cabe) |
| gm | /c/:id/mesa | OK · 637/409 · rola 228 px | OK · 637/409 · rola 228 px | OK · 735/509 · rola 226 px | OK · 735/509 · rola 226 px |
| gm | /c/:id/ficha | OK · 615/615 · (cabe) | OK · 615/615 · (cabe) | OK · 681/681 · (cabe) | OK · 681/681 · (cabe) |
| gm | /c/:id/ficha/:fid | OK · 2034/615 · rola 1419 px | OK · 2034/615 · rola 1419 px | OK · 2569/681 · rola 1888 px | OK · 2569/681 · rola 1888 px |
| gm | /c/:id/ficha/novo | OK · 1074/615 · rola 459 px | OK · 1074/615 · rola 459 px | OK · 1209/681 · rola 528 px | OK · 1209/681 · rola 528 px |
| gm | /c/:id/combate | OK · 615/615 · (cabe) | OK · 615/615 · (cabe) | OK · 681/681 · (cabe) | OK · 681/681 · (cabe) |
| gm | /c/:id/caderno (notas) | OK · 619/615 · (cabe) | OK · 619/615 · (cabe) | OK · 729/681 · rola 48 px | OK · 729/681 · rola 48 px |
| gm | /c/:id/caderno/sessoes | OK · 615/615 · (cabe) | OK · 615/615 · (cabe) | OK · 681/681 · (cabe) | OK · 681/681 · (cabe) |
| gm | /c/:id/caderno/sessoes/nova | OK · 750/615 · rola 135 px | OK · 750/615 · rola 135 px | OK · 753/681 · rola 72 px | OK · 753/681 · rola 72 px |
| gm | /c/:id/biblioteca | OK · 615/615 · (cabe) | OK · 615/615 · (cabe) | OK · 1064/681 · rola 383 px | OK · 1064/681 · rola 383 px |
| gm | /c/:id/biblioteca/npcs-da-mesa | OK · 615/615 · (cabe) | OK · 615/615 · (cabe) | OK · 790/681 · rola 109 px | OK · 790/681 · rola 109 px |
| gm | /c/:id/biblioteca/minha | OK · 615/615 · (cabe) | OK · 615/615 · (cabe) | OK · 681/681 · (cabe) | OK · 681/681 · (cabe) |
| gm | /c/:id/campanha (Membros) | OK · 615/615 · (cabe) | OK · 615/615 · (cabe) | OK · 885/681 · rola 204 px | OK · 885/681 · rola 204 px |
| gm | /c/:id/campanha/convites | OK · 1204/615 · rola 589 px | OK · 1204/615 · rola 589 px | OK · 1690/681 · rola 1009 px | OK · 1690/681 · rola 1009 px |
| gm | /c/:id/campanha/ajustes | OK · 968/615 · rola 353 px | OK · 968/615 · rola 353 px | OK · 1143/681 · rola 462 px | OK · 1143/681 · rola 462 px |
| gm | /c/:id/ajuda | OK · 1515/615 · rola 900 px | OK · 1515/615 · rola 900 px | OK · 2531/681 · rola 1850 px | OK · 2531/681 · rola 1850 px |
| player | /conta (jogador) | OK · 1019/664 · rola 355 px | OK · 1019/664 · rola 355 px | OK · 1003/744 · rola 259 px | OK · 1003/744 · rola 259 px |
| player | /campanhas (jogador) | OK · 664/664 · (cabe) | OK · 664/664 · (cabe) | OK · 837/744 · rola 93 px | OK · 837/744 · rola 93 px |
| player | /c/:id/mesa (jogador) | OK · 3227/409 · rola 2818 px | OK · 3227/409 · rola 2818 px | OK · 7010/509 · rola 6501 px | OK · 7010/509 · rola 6501 px |
| player | /c/:id/ficha (jogador) | OK · 2034/615 · rola 1419 px | OK · 2034/615 · rola 1419 px | OK · 2569/681 · rola 1888 px | OK · 2569/681 · rola 1888 px |
| player | /c/:id/combate (jogador) | OK · 615/615 · (cabe) | OK · 615/615 · (cabe) | OK · 681/681 · (cabe) | OK · 681/681 · (cabe) |
| player | /c/:id/caderno (jogador) | OK · 615/615 · (cabe) | OK · 615/615 · (cabe) | OK · 681/681 · (cabe) | OK · 681/681 · (cabe) |
| player | /c/:id/biblioteca (jogador) | OK · 615/615 · (cabe) | OK · 615/615 · (cabe) | OK · 1064/681 · rola 383 px | OK · 1064/681 · rola 383 px |
| player | /c/:id/campanha (jogador) | OK · 615/615 · (cabe) | OK · 615/615 · (cabe) | OK · 814/681 · rola 133 px | OK · 814/681 · rola 133 px |
| player | /c/:id/ajuda (jogador) | OK · 1515/615 · rola 900 px | OK · 1515/615 · rola 900 px | OK · 2479/681 · rola 1798 px | OK · 2479/681 · rola 1798 px |
| player | /conta/excluir (jogador) | OK · 1426/664 · rola 762 px | OK · 1426/664 · rola 762 px | OK · 1778/744 · rola 1034 px | OK · 1778/744 · rola 1034 px |

**Resumo:** 45 telas × 4 combinações = **180 medições, 180 OK, 0 FALHA** (inclui 2 temas e os 2 viewports). Antes da correção o mesmo critério reprovaria as telas do `AuthShell` (`/conta`, `/conta/excluir`, `/conta/definir-senha`, `/trocar-senha` e as de auth quando o cartão passa da viewport) por «conteúdo estourou a viewport SEM scroller alcançável» — a medição de antes está no §1.
Nenhuma outra tela apresentou causa diferente (sem `position:fixed`, `100vh` ou bloqueio de overscroll). A Mesa continua com `.app-corpo.mesa-corpo{overflow:hidden}` + `.mesa-feed{overflow-y:auto}` (exceção deliberada R-05), com o compositor dentro da viewport e `window.scrollY = 0`; o teste dedicado confirma `feed overflow-y=auto`, `app-corpo overflow-y=hidden`, compositor visível e sem overflow horizontal.

**Item de acessibilidade na tabela (`/conta`, R14/REV16-06 — registrado também em `ib5-rolagem`):**

| Rota | Viewport | Tema | Scroll `sh × ch` / rola | Skip-link → `#conteudo` (`tabindex="-1"`) | h1 foco visível (`:focus-visible`) | Anel no load | Tab até o rodapé (visível, rolando) |
|---|---|---|---|---|---|---|---|
| `/conta` | 360×800 | escuro | 1003 × 744 / 259 px | OK — Enter foca `MAIN#conteudo` (outline `solid 2px`) | OK — `outline solid 2px` | não | OK — «Termos de Serviço»/«Minhas campanhas» |
| `/conta` | 360×800 | claro | 1003 × 744 / 259 px | OK | OK | não | OK |
| `/conta` | 1280×720 | escuro | 1019 × 664 / 355 px | OK | OK | não | OK |
| `/conta` | 1280×720 | claro | 1019 × 664 / 355 px | OK | OK | não | OK |

## 6 · Testes (executados de verdade)

| Suíte | Comando | Resultado |
|---|---|---|
| Web (unidade/jsdom) | `cd app\web && npm test` | **19 arquivos, 188 testes passaram** (base: 18/184; +4 em `test/rolagem.test.jsx`): contrato de CSS do `.ms-auth`/`.ms-auth__principal`/`.pub-corpo`/`.app-corpo`/`.mesa-feed`; `main#conteudo` com `tabindex=-1` e skip-link em `AuthShell`/`PublicShell`; `h1 :focus-visible` com outline e `main#conteudo:focus-visible` |
| E2E (Playwright, 2 projetos 1280×720 e 360×800) — novo `16-rolagem.spec.mjs` | `cd app\e2e && npm run e2e -- tests/16-rolagem.spec.mjs` (E2E_SKIP_BUILD=1, build feito por `npm run build` antes) | **8 passed (4 testes × 2 projetos) em 3.9 min**: (1) varredura 45 rotas × 2 temas por projeto; (2) acessibilidade/teclado de `/conta`; (3) troca de rota começa no topo + `/conta` rola até o rodapé; (4) Mesa (feed scroller, compositor visível, sem vazamento) |
| E2E — suíte completa | `cd app\e2e && npm run e2e` (E2E_SKIP_BUILD=1, build fresco de `app\web`) | **148 passed (14,0 min)** — 74 testes × 2 projetos (desktop-1280x720, mobile-360x800), incluindo `16-rolagem` 8/8; 0 falhas, 0 flaky nesta corrida |
| Server | não tocado | — |

### 6.1 · Regressão de antes/depois

A prova de que o teste pega o defeito está no §1: com o CSS antigo, `/conta` dava `principal.scrollTop = 0` mesmo após `= 9999` e `scrollHeight (1003/1019) > clientHeight (744/664)` sem scroller (`overflow-y: visible`) — o critério do spec («conteúdo estourou a viewport SEM scroller alcançável») reprova exatamente isso; o teste de unidade `rolagem.test.jsx` também falha se `.ms-auth__principal` perder `overflow-y:auto`/`min-height:0` ou o `.ms-auth` voltar ao `min-height:100dvh`.

## 7 · Não verificado / ressalvas

- **iOS/Safari e Android reais** (barra dinâmica, teclado virtual, `overscroll-behavior`): `[NV]` — só Chromium/Playwright (desktop e emulação mobile 360×800). O app já usa `--vvh (100dvh)` (`app.css:15`) e `-webkit-overflow-scrolling:touch`; sem aparelho não há garantia empírica de `100dvh` durante o teclado.
- **Mesa com feed muito longo**: o scroller próprio (`.mesa-feed`) foi validado estruturalmente e com o compositor na viewport; o seed não envia dezenas de mensagens (o feed longo é coberto pelos specs `03-mesa` e `test/feed`, não alterados).
- **Rede de segurança de rolagem entre rotas (R-06)**: verificado que a tela nova abre com `scrollTop = 0` (o componente de tela é remontado a cada rota); não foi adicionado reset manual no `App.jsx`. Se algum dia a mesma instância de shell sobreviver a uma troca de conteúdo interna, será preciso zerar o scroller no efeito de rota.
- **Prints:** não há falhas depois da correção; as medições antes/depois são numéricas (tabelas §1 e §4) capturadas pela sonda.

## SOURCES (navegação)

```
app\web\src\styles\auth.css:34,35-39,44,54   → causa e correção do AuthShell (height/overflow/foco)
app\web\src\styles\app.css:8-15,14,33,42,64-67,91,102,123-125,162-163 → contrato dos shells, Mesa e diálogo
app\web\src\components\auth.jsx:8-49         → AuthShell (skip-link, main#conteudo, foco no h1)
app\web\src\components\Shells.jsx:32-50,186-220 → PublicShell e CampaignShell (main#conteudo tabIndex=-1)
app\web\src\screens\Conta.jsx:73-146         → conteúdo de /conta (bloco de perigo/rodapé)
app\web\test\rolagem.test.jsx                → regressão de unidade (contrato CSS/DOM)
app\e2e\tests\16-rolagem.spec.mjs            → varredura + a11y + reset + Mesa (dados em .ib5-rolagem\rolagem.jsonl)
ux\24-barra-topo-icones\02-analysis\03-rolagem-documento-de-referencia.md → R-01…R-08, TO-25…TO-30, sonda do IB1
ux\23-revisoes\R14-IB1-topo-icones.md#REV16-06 → pedido de acessibilidade do skip-link em /conta
ux\05… (tokens do DS: --cor-foco, --esp-*, --altura-cabecalho) → usados sem novos tokens
```
