# R16 · Revisão do IB5 — rolagem de todas as telas (causa raiz, varredura 180 medições, testes)

- **Card:** R16 (`t_a3644a6e`; DESTINO `app\docs\fase-b\revisao-ib5-rolagem.md`) · **Data:** 2026-12-31.
- **HEAD revisado:** `bb10b27a5237519b67b49b9265cfa3ca663ecfab` (no momento do commit desta revisão). O código de `app\web`/`app\e2e` não mudou depois do IB5: `git diff 52d5c6f..bb10b27 -- app/web app/e2e` = vazio; `git diff 3a43034..bb10b27 --stat -- app/web app/e2e` = só o IB5 `803c812`. Commits entre o IB5 e este HEAD: `52d5c6f` (docs ux), `36c6c08`/`e001b36` (FIX-IB2/R15b), `bb10b27` (R17/IB3) — nenhum toca `app\web`/`app\e2e`.
- **Método:** leitura da evidência (`evidencia\pos-fase-b\ib5-scroll-conta.md`), do diff `803c812`, dos 5 arquivos alterados e do IB1 (`ux\24-barra-topo-icones\02-analysis\03-rolagem-documento-de-referencia.md`, R-01…R-08) + R14/R14b (REV16-06); **build fresco** (`cd app\web && npm run build`); **`cd app\web && npm test`**; **`E2E_SKIP_BUILD=1 npx playwright test tests/16-rolagem.spec.mjs`** (2 projetos: 1280×720 e 360×800); **duas sondas próprias temporárias** no harness e2e (servidor efêmero + DB temporário, conta nova com 12 campanhas/8 convites/3 aceitos/ficha; 5 rotas × 2 temas × 2 viewports + a11y de `/conta`), removidas antes do commit. **Nada corrigido no produto**; `web\` do original não lido nem tocado. Árvore suja de outros cards (`ux\03`, `ux\04`, `ux\08`, `ux\25`) não tocada por mim.

---

## 1 · Veredito do IB5: **AJUSTES**

**0 Bloqueadores · 2 Atritos · 3 Polimentos.**

A **causa raiz procede** e a **correção está no padrão do IB1** (variante C, §4.1): o `AuthShell` volta ao contrato dos outros shells, o `<main class="ms-auth__principal">` vira o único scroller e nada de `.pub-corpo`/`.app-corpo`/`.mesa-feed` foi tocado. Minha medição em Chromium reproduz os números de `/conta` da evidência ao pixel (1019×664 → rola 355; 1003×744 → rola 259), o último focável («Minhas campanhas») fica dentro do scroller, o cabeçalho fica visível, `window.scrollY = 0` nos 2 viewports × 2 temas, a rolagem aninhada da Mesa não regrediu e o skip-link/h1/:focus-visible do REV16-06 funcionam. Os testes rodam de verdade (19 arquivos / 188 testes; e2e 8/8 em 3,9 min) e cobrem falha real (o CSS antigo reprova tanto a unidade quanto a varredura).

O que falta para fechar: a varredura **não cobre 14 telas renderizáveis** declaradas no router e **1 das 45 linhas é um redirecionamento** (REV18-01); o teste de a11y **para um controle antes do último** e a asserção do `h1` é **condicional** (REV18-02); a tabela da evidência tem **12/180 células que não reproduzem** no spec isolado (REV18-03); e o scroller do `AuthShell` ficou **sem `env(safe-area-inset-bottom)`** (REV18-04). Nenhum atrito é no produto consertado — são cobertura, teste, evidência e polimento de safe-area.

---

## 2 · Achados `REV18-xx`

### REV18-01 · Atrito · dono: frontend/e2e
**O que falta:** a evidência (§1 e §5) e o nome do spec dizem «rolagem de **todas** as telas/rotas», mas a varredura cobre **34 dos 50 padrões de `ROTAS`** (`app\web\src\router.js:7-26`, contados por script): 45 entradas − 404 = 44, das quais 10 são o mesmo padrão repetido por ator. Fora da tabela: 2 redirecionamentos (`/setup`, `/primeiro-acesso`) e **14 telas renderizáveis**: `/criar-conta/enviado`, `/esqueci-senha/enviado` (AuthShell) e, no CampaignShell, `/c/:id/ficha/:fid/editar`, `/c/:id/combate/iniciar`, `/c/:id/caderno/notas/nova`, `/c/:id/caderno/notas/:nid/editar`, `/c/:id/caderno/notas/:nid`, `/c/:id/caderno/sessoes/:sid/editar`, `/c/:id/caderno/sessoes/:sid`, `/c/:id/biblioteca/catalogo/:tipo/:slug`, `/c/:id/biblioteca/npcs-da-mesa/:nid`, `/c/:id/biblioteca/minha/novo`, `/c/:id/biblioteca/minha/:nid/editar`, `/c/:id/biblioteca/minha/:nid`. Além disso, **1 das 45 linhas mede outra tela por redirecionamento**: `player /c/:id/ficha` cai em `/c/:id/ficha/:fid` (`app\web\src\screens\Ficha.jsx:26`, `navegar(..., {substituir:true})` quando o jogador tem 1 ficha) — os números da linha (`2034/615·1419`; `2569/681·1888`) são idênticos aos de `/c/:id/ficha/:fid` (o log registra `urlFinal` diferente do `path`).
**Por que atrito:** o risco de produto é baixo (as 14 usam os mesmos 3 shells já corrigidos e o contrato é do shell), mas a alegação de cobertura e o critério TO-26 («toda tela») não se sustentam como escritos.
**Correção mínima:** acrescentar as 14 rotas a `rotasDe` (`app\e2e\tests\16-rolagem.spec.mjs:184-240`; os ids de nota/sessão/NPC saem do seed) **ou** trocar a alegação por «45 entradas / 34 padrões do router; 14 telas declaradas fora da tabela, cobertas pelo contrato dos 3 shells (Mesa/`.app-corpo`/`.pub-corpo`/`.ms-auth__principal`)» na evidência §1/§5 e no título do spec.

### REV18-02 · Atrito · dono: e2e
**O que falta:** o teste «Tab até o último controle» (`app\e2e\tests\16-rolagem.spec.mjs:346-371`) quebra no **primeiro** match de `/Termos de Serviço|Minhas campanhas/i` (`:367`). Na ordem real do `/conta`, o 5º Tab é «Termos de Serviço» e o **último focável** é «Minhas campanhas» (`app\web\src\screens\Conta.jsx:144`, `BackLink`), que o teste nunca alcança. E `:344` é `if (h1.focoVisivel) expect(h1.outline.startsWith('none')…).toBe(false)` — se `:focus-visible` deixar de casar, o teste passa em silêncio.
**Medição própria (4 cenários: 2 viewports × 2 temas):** sequência de Tab a partir do `h1`: `Trocar senha → Sair → Excluir minha conta → Política de Privacidade → Termos de Serviço → Minhas campanhas`; o 6º (último) fica `dentro`, `bottom 687 ≤ 720` (1280) e `784 ≤ 800` (360), com `scrollTop 355/259`. No `h1`, após `Shift`+focus, `:focus-visible` = verdadeiro e `outline solid 2px` nos 4 cenários — ou seja, a condição do `if` é sempre verdadeira hoje.
**Correção mínima:** trocar o regex por `/Minhas campanhas/i` (sem alternativo) e, em `:344`, `expect(h1.focoVisivel, 'h1 precisa casar :focus-visible no teclado').toBe(true)` antes de checar o outline.

### REV18-03 · Polimento · dono: frontend/e2e (evidência)
**O que não reproduz:** rodando **só** `16-rolagem.spec.mjs` em DB novo, **168/180 células** da tabela §5 batem exatamente; **12 células (4 telas, todas `player`)** não batem — o estado do jogador é maior na tabela porque ela foi montada na corrida da **suíte completa** (outros specs povoam a Mesa E2E), não no spec isolado:
- `player /campanhas` 360: evid. `837/744·93` → isolado `744/744` (cabe);
- `player /c/:id/mesa`: evid. `3227/409·2818` (1280) e `7010/509·6501` (360) → isolado `615/615` e `681/681` (feed `409/409` e `509/509`, 1 evento);
- `player /c/:id/campanha` 360: evid. `814/681·133` → isolado `681/681` (cabe);
- `player /conta/excluir`: evid. `1426/664·762` / `1778/744·1034` → isolado `1347/664·683` / `1542/744·798`.

Todas seguem **OK**, e os números de `/conta` (`gm`), `/`, `/documentos` e da Mesa do cenário reproduzem exatos. O `.ib5-rolagem\rolagem.jsonl` é **append-only e gitignored** (`app\e2e\.gitignore:5`), então corridas se misturam (meu rerun deixou 368 linhas = 180 antigas + 180 minhas + 8 de a11y).
**Correção mínima:** declarar na §5 que a tabela veio da corrida da suíte completa (`148 passed`) ou regerá-la da corrida isolada; gravar `sha`/timestamp por linha e truncar o jsonl no início de cada corrida.

### REV18-04 · Polimento · dono: ui/frontend
**O que falta:** `.ms-auth__principal` (`app\web\src\styles\auth.css:48`) usa `padding: var(--esp-4)` sem `env(safe-area-inset-bottom)`; no `@container` (`:79`) o padding vira `var(--esp-4) var(--esp-5) var(--esp-3)`. `.pub-corpo` (`app\web\src\styles\app.css:42`) e `.app-corpo` (`:66`) somam `env(safe-area-inset-bottom)`, e o app usa `viewport-fit=cover` (`app\web\index.html:5`). Num iPhone com home indicator, o último link («Minhas campanhas», bottom 784 de 800 em 360) pode cair na faixa de ~34 px do indicador; o R-03 do IB1 previa «padding inferior com `env(safe-area-inset-bottom)`». `.ms-auth-topo` (`auth.css:38-43`) também não soma `env(safe-area-inset-top)` como `.pub-cab`/`.app-cab` (`app.css:35,49`) — pré-existente. **NV** em iOS.
**Correção mínima:** `padding: var(--esp-4) var(--esp-4) calc(var(--esp-4) + env(safe-area-inset-bottom, 0px))` (e idem no bloco `@container`, com `var(--esp-3)` no lugar); no topo, `min-height: calc(var(--altura-cabecalho) + env(safe-area-inset-top, 0px))` + `padding-top: env(safe-area-inset-top, 0px)`.

### REV18-05 · Polimento · dono: frontend
**O que não faz o que o comentário diz:** `app\web\src\components\auth.jsx:15` — `el.focus({ preventScroll: true, focusVisible: false })`. `focusVisible` é uma opção **experimental** do `focus()` (não suportada neste Chromium): testado neste navegador (Chrome 158 headless), `button.focus({focusVisible:true})` → `matches(':focus-visible')` = **false**; a opção não tem efeito. O anel não aparece no load pela **heurística** do navegador (último input não-teclado), não pela opção — e, se a chegada a `/conta` vier do teclado (Enter num link), o `h1` pode casar `:focus-visible` e mostrar o anel no load (comportamento correto para teclado, oposto ao que o comentário sugere).
**Correção mínima:** remover `focusVisible: false` e o comentário dizer que o anel no load depende da heurística de modalidade; `:focus-visible` cobre o teclado (`auth.css:60`).

---

## 3 · Causa raiz e padrão da correção — conferência

- **Causa raiz procede.** Em `3a43034`: `.ms-auth{…min-height:100dvh}` (`auth.css`, pré-diff) dentro de `#app` (`app.css:14`, flex `1 1 0`/`min-height:0`, altura da viewport) → o shell crescia até a altura do conteúdo (1003/1019 px em `/conta`); `.ms-auth__principal` sem `min-height:0`/`overflow-y` → nenhum ancestral rolável; `body{overflow:hidden; height:var(--vvh,100dvh)}` (`app.css:8-15`) recortava. Exatamente o diagnóstico do IB1 §3 (sonda) e o mesmo número de antes/depois.
- **Correção no padrão (variante C do IB1 §4.1), sem patch por tela.** `auth.css:37` `.ms-auth{flex:1 1 0;min-height:0;height:100%;…}` (sem `100dvh`), `:39` `.ms-auth-topo{flex:none}`, `:48` `.ms-auth__principal{flex:1 1 0;min-height:0;overflow-y:auto;overflow-x:hidden;…}`. Por armazenar o mesmo contrato de `.app` (`app.css:33`), vale para todas as telas do `AuthShell` sem regra por rota.
- **Nada escondido/encolhido:** a altura de conteúdo de `/conta` é a mesma antes e depois (1003/1019); a varredura não achou outra causa (`position:fixed`/`100vh` ausentes).
- **`.pub-corpo`/`.app-corpo`/`.mesa-feed` intactos:** `git show --stat 803c812` lista só 7 arquivos (`auth.css`, `auth.jsx`, `Shells.jsx`, `rolagem.test.jsx`, `16-rolagem.spec.mjs`, `.gitignore`, evidência); `app.css` não está no commit.
- **REV16-06:** `main#conteudo` recebe `tabIndex={-1}` nas 3 shells (`auth.jsx:28`, `Shells.jsx:45`, `Shells.jsx:213`); `h1` mantém `outline:none` no repouso (`auth.css:57`) e ganha anel em `.ms-auth .ms-auth__titulo:focus-visible` (`:60`); `main#conteudo:focus{outline:none}` (`:61`) e `:focus-visible` com `outline-offset:-3px` (`:62`, dentro do scroller, não corta).

---

## 4 · Medição própria (Chromium, build fresco do HEAD)

Sonda própria (temporária, removida): conta nova com 12 campanhas + 8 convites (3 aceitos) + ficha, e o jogador semeado do harness. 1280×720 e 360×800, tema escuro e claro — **os dois temas deram números idênticos** (tabela mostra um valor por viewport). `último` = último elemento com conteúdo/focável; `bottom` medido **depois** de `scrollTop = scrollHeight`.

| Rota (shell) | Scroller | 1280×720 `sh×ch` → rola | Último elemento (bottom ≤ fundo do scroller) | 360×800 `sh×ch` → rola | Último elemento (bottom ≤ fundo) | `window.scrollY` | Cabeçalho antes/depois |
|---|---|---|---|---|---|---|---|
| `/conta` (AuthShell) | `main#conteudo.ms-auth__principal` | 1019×664 → **355** | `<a>` Minhas campanhas, 687 ≤ 720 (rodapé 631) | 1003×744 → **259** | `<a>` Minhas campanhas, 784 ≤ 800 (rodapé 728) | 0 / 0 | 0–56 / 0–56 |
| `/` (PublicShell) | `main#conteudo.pub-corpo` | 895×664 → **231** | `<p>` Mestral RPG · D&D 5e 2024, 692 ≤ 720 | 1350×744 → **606** | `<p>` Mestral RPG · D&D 5e 2024, 772 ≤ 800 | 0 / 0 | 0–56 / 0–56 |
| `/documentos` (PublicShell) | `main#conteudo.pub-corpo` | 664×664 → **cabe** (sem scroll fantasma) | — | 744×744 → **cabe** | — | 0 | 0–56 |
| `/c/:id/campanha` Membros (CampaignShell, 12 campanhas/3 membros) | `main#conteudo.app-corpo` | 615×615 → **cabe** | — | 865×681 → **184** | `<p>` «Você é o mestre desta mesa…», 700 ≤ 737 | 0 / 0 | 0–56 / 0–56 |
| Mesa (campanha do cenário) | `div#feed-mesa.mesa-feed` (`.app-corpo.mesa-corpo` `overflow:hidden`) | 637×409 → **228** | `<b>` «Lira R16:», 528 ≤ 563 (fundo do feed) | 735×509 → **226** | `<b>` «Lira R16:», 581 ≤ 614 | 0 / 0 | 0–56 / 0–56 |
| Mesa (jogador semeado, `state.player`) | `.mesa-feed` `overflow-y:auto` | 409×409 → cabe (1 evento) | — | 509×509 → cabe (1 evento) | — | 0 | 0–56 |

- **Rolagem aninhada (Mesa):** o `.app-corpo.mesa-corpo` continua `overflow:hidden` (`app.css:91`), o feed é o scroller (`app.css:102`), o compositor fica dentro da viewport e `window.scrollY = 0` nos 2 viewports/2 temas — **não regrediu**. `scrollWidth = innerWidth` em todas as rotas medidas.
- **`documentElement.scrollHeight` = altura da viewport** (720/800) em todas — sem rolagem de página sobrando (só o scroller do shell).
- **Último focável de `/conta`:** 6º Tab = «Minhas campanhas» (`dentro`, `scrollTop 355/259`) — ver REV18-02.

## 5 · A11y de `/conta` (REV16-06) — medição própria, 4 cenários (2 viewports × 2 temas)

| Verificação | Resultado nos 4 cenários |
|---|---|
| `main#conteudo` `tabindex` / skip-link `href` | `-1` / `#conteudo` ✔ |
| Foco no load | `document.activeElement` = `H1.ms-auth__titulo`; `:focus-visible` = **false**; `outline: none 3px` (sem anel); h1 dentro da área ✔ |
| Skip-link (Shift+Tab a partir do h1 → `.ms-skip-link`) | alcançado, `left: 8`, visível ✔ |
| Enter no skip-link | foco em `MAIN#conteudo`, `hash #conteudo`, `outline solid 2px`, dentro da viewport ✔ |
| `h1` com modalidade de teclado (`Shift` + focus) | `:focus-visible` = **true**, `outline solid 2px` ✔ |
| Tab até o último controle | 6 Tabs até «Minhas campanhas»; **0 focos fora** da área visível; o scroller já rola no 2º Tab (1280) / 3º Tab (360) ✔ |

## 6 · Varredura 45 × 4 = 180 — conferência

- **Contagem:** `rotasDe` (`16-rolagem.spec.mjs:184-240`) = 14 `anon` + 21 `gm` + 10 `player` = **45 entradas**; a tabela §5 da evidência tem **45 linhas × 4 colunas**, todas `OK · sh/ch · rola/cabe` → **180 OK / 0 FALHA** confere com o arquivo. Meu rerun do spec gravou 180 linhas de sweep (90 por projeto; 90 por tema) — **180 `ok:true`, 0 falhas**.
- **Amostra de 3 linhas contra código + medição própria:** (1) `gm /conta` `1019/664·355` e `1003/744·259` — medido igual, scroller `main#conteudo.ms-auth__principal` (`auth.css:48`); (2) `anon /privacidade` `2409/664·1745` e `3326/744·2582` — reproduzidas no meu rerun, scroller `.pub-corpo` (`app.css:42`); (3) `gm /c/:id/mesa` `637/409·228` e `735/509·226` — medido igual, scroller `div#feed-mesa.mesa-feed` (`app.css:102`) com `.app-corpo.mesa-corpo` `hidden` (`app.css:91`).
- **Ressalvas:** (a) 12/180 células não reproduzem na corrida isolada (REV18-03); (b) 34 dos 50 padrões de `ROTAS` cobertos e 1 linha redirecionada (REV18-01). `medirNoNavegador` (`:28-115`) exige scroller alcançável quando o último elemento passa da área, exige fim visível e cabeçalho após rolar, `window.scrollY === 0`, sem overflow horizontal e sem rolagem fantasma em conteúdo curto (tolerando padding) — critério bom; o `aguardarTela` (`:117-127`) espera `h1` + 120 ms (observação: telas cujo conteúdo chega depois do `h1` poderiam medir «cabe»; não observei falso OK nos meus 2 reruns).

## 7 · Testes — rodados de verdade

| Suíte | Comando (executado por mim) | Resultado |
|---|---|---|
| Web (unidade/jsdom) | `cd app\web && npm test` (Vitest 5.1.2, após `npm run build`) | **19 arquivos · 188/188 passaram** (8,4 s) — confere com a evidência (19/188) |
| E2E `16-rolagem` | `cd app\e2e && E2E_SKIP_BUILD=1 npx playwright test tests/16-rolagem.spec.mjs` | **8 passed (3,9 min)** — 4 testes × 2 projetos (desktop-1280x720, mobile-360x800); confere com a evidência |
| E2E suíte completa | não reexecutei (14 min na evidência) | declarada 148 passed na evidência — **não reverificada** |

- **Cobrem falha real?** Sim. `app\web\test\rolagem.test.jsx` falha com o CSS antigo (`:32` `not.toMatch(/100dvh/)`, `:40` `overflow-y:auto`, `min-height:0`, `flex:1 1 0`); a varredura falha com o CSS antigo porque `/conta` «estourou a viewport SEM scroller alcançável». Os testes de unidade são **white-box** (regex no texto do CSS via `bloco()`): travam o contrato, mas quebram com reformatação válida (ex.: `overflow: auto hidden`); o e2e é o que mede layout. Não são tautológicos.
- **Robustez:** dois pontos fracos em `16-rolagem.spec.mjs` — a asserção condicional do `h1` (`:344`) e o critério de parada do Tab que aceita «Termos de Serviço» (`:367`) → **REV18-02**. O teste da Mesa (`:412-440`) verifica `feed overflow-y=auto`, `.app-corpo overflow-y=hidden`, compositor dentro, sem vazamento — bom; o teste de reset (`:382-410`) só roda se `sh>ch` no `/conta` (com 1 campanha o `if` pode não executar — no cenário da evidência executa; no isolado também, 1019/664).

## 8 · Riscos iOS/Android (NV — declarar)

- **`-webkit-overflow-scrolling: touch`** (`auth.css:48`, novo no `.ms-auth__principal`; já em `.app-corpo`/`.mesa-feed`): depreciado, no-op em iOS 13+; inofensivo.
- **`overscroll-behavior-y: contain`** (`auth.css:48`): iOS Safari ≥16; sem aparelho, **NV** (não quebra em versões antigas — é ignorado).
- **`100dvh` / `--vvh`:** `app.css:15` usa `var(--vvh, 100dvh)` mas **`--vvh` não é definido em lugar nenhum** (`grep` em `app\web\src`/`index.html` = só leituras) → na prática é sempre `100dvh` (iOS 15.4+). Barra dinâmica/teclado virtual: **NV**.
- **Safe area** (`viewport-fit=cover`, `index.html:5`): ver **REV18-04**; `env()` é ignorado em desktop, então a correção é de baixo risco.

## 9 · HEAD, números e o que não verifiquei

- **HEAD revisado:** `bb10b27a5237519b67b49b9265cfa3ca663ecfab`; IB5 = `803c812761be3674762af22fa576fc9da88e2bd9`; código de `app\web`/`app\e2e` idêntico ao `803c812` no HEAD.
- **Números:** `npm test` 19 arquivos / **188/188**; e2e `16-rolagem` **8/8** (3,9 min); varredura própria **180/180 OK**; medição própria 6 rotas × 2 viewports × 2 temas (24 pontos, 2 temas idênticos); a11y 4/4 cenários.
- **Não verifiquei:** suíte e2e completa (148) — não reexecutada; iOS/Safari/Android reais (barra dinâmica, teclado virtual, `overscroll-behavior`, safe area); leitor de tela real; zoom 200%/fonte ampliada (citado no MED-SCROLL, não testado); `--vvh` (não é setado); rotas fora da tabela do IB5 (REV18-01) — cobertas só pela leitura do contrato dos shells; Mesa com feed muito longo (o seed isolado tem 1 evento no jogador e 1 no cenário; a linha da evidência com 3227/7010 px veio da suíte completa).

---

SOURCES (LAYER 2 NAVIGATION)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\ib5-scroll-conta.md
 -> IB5: causa, correção, tabela 45×4, a11y e testes declarados
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\styles\auth.css
 -> :37 .ms-auth, :39 topo flex:none, :48 __principal scroller, :57-62 foco (REV16-06)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\styles\app.css
 -> :9,15 body; :42 pub-corpo; :64-67 app-corpo; :91,102 Mesa; :162-163 skip-link
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\components\auth.jsx
 -> :15 focus do h1; :20 skip-link; :28 main#conteudo tabIndex=-1; :37 h1
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\components\Shells.jsx
 -> :45 PublicShell main; :213 CampaignShell main (tabIndex=-1)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Conta.jsx
 -> :73,144 «Minhas campanhas»; :136-144 bloco de perigo/rodapé
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\test\rolagem.test.jsx
 -> 4 testes de contrato CSS/DOM (white-box)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\16-rolagem.spec.mjs
 -> :117 aguardarTela; :184 rotasDe; :244 varredura; :290 a11y; :344 asserção condicional; :367 parada do Tab; :382 reset; :412 Mesa
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\router.js
 -> :7-26 ROTAS (50 padrões) usados para medir a cobertura da varredura
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\03-rolagem-documento-de-referencia.md
 -> R-01…R-08, TO-25…TO-30, MED-SCROLL, correção esperada (variante C)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R14-IB1-topo-icones.md
 -> REV16-06 (skip-link/#conteudo/h1 :focus-visible)
