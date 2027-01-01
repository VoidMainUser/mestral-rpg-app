# Evidência — FIX-PU3b · Fecho do REV33-01 parcial (protótipo do Push: estado A / tipos desligados)

**Card:** FIX-PU3b · **Data:** 2027-01-01 · **Revisão-fonte:** `ux\23-revisoes\R20f-PU3-fix.md` (commit `74ecb0f`) — **15/16 REV33 corrigidos; aberto só o REV33-01 (parcial), causa em N-1**.
**Destino:** `ux\07-prototipo\index.html` + esta evidência. **Não tocados:** `ux\26-push`, `ux\27-push-ui`, `ux\28`/`ux\29`, `ux\03…06`, `ux\08`, `app\` (o `app\web` do PU5/SES5 segue em working tree, fora deste commit). Sem `kanban_create`. `web\` do original nunca lido.

## 1 · O que o R20f apontou e o que foi feito

O R20f **confirmou o contrato de estado** do REV33-01 no protótipo (medido por ele em 1280/360, escuro/claro: A inicial `false` habilitado + tipos `false`+`disabled` ×3; A→B 4 `true`; B→C mestre `false` + tipos habilitados; `var-A`/`var-C`/`var-D`; **0** `[role=switch][disabled][aria-checked="true"]`) e deixou **aberto só o item «polegar à esquerda»** — causa **N-1**: o `ux\07-prototipo\index.html` **não tinha o delta CSS do push** (`--push-*` = 0, `.ms-switch` = 0; sonda: trilho **0×15 px**, polegar **0×0**, `--push-trilho-largura` vazio, `.push-switch` com borda nativa `outset`).

**Correção (a mínima pedida em N-1):** colado no `<style>` do `07` — **antes de `</style>`** (terminava em `:2958`, agora `:3188`) — o bloco do push **idêntico byte a byte ao do mockup** (`ux\06-mockups\index.html:2340-2561`), que por sua vez é cópia literal de `ux\27-push-ui\css\extensoes-push.css` (comparado por script: `identical core: True`):

- **1 linha de cabeçalho** `/* ===== PU3 · Notificações push — delta visual (ux\27-push-ui\css\extensoes-push.css) ===== */` + **10 tokens `--push-*`** (`--push-trilho-largura` 52px, `--push-trilho-altura` 30px, `--push-polegar-tam` 22px, `--push-alvo` 48px, `--push-trilho-on/off/borda`, `--push-polegar-on/off/desab` — todos derivados de tokens de `ux\05`, nenhum hex novo) + **C71 `.ms-switch`/`.ms-switch__polegar`** (10 linhas de seletor) + **C72–C78 `.push-bloco`/`.push-tipo*`/`.push-banner*`/`.push-desbloq__painel`/`.push-faixa*`/`.push-info`/`.push-outros`/`.push-feedback`/`.push-esqueleto`** (73 linhas de seletor) + as 2 media queries (768 e `prefers-reduced-motion`).
- **230 linhas adicionadas, 0 removidas/alteradas** no resto do arquivo (`git diff --numstat` = `230 0`); nada de markup/JS mudou.
- `node --check` OK nos 2 `<script>` do protótipo (`990` e `610 150` chars); chaves do `<style>` 1475/1475.
- Como o tema do protótipo vive no `<html>` (`html[data-tema="claro"]`), os aliases `--push-*` declarados em `:root` resolvem no próprio `<html>` e trocam de tema junto (medido: trilho `true` = `rgb(240,178,74)` no escuro / `rgb(130,84,10)` no claro) — não é o caso do wrapper de tema dos mockups.

**Contrato de estado conferido (não alterado):** `07:4544` default `prefs:null, outros:0` · `07:4594` `tiposDesab = bloqueado || bnull || (!ativo && p.outros === 0)` · `07:4624` `var on = !tiposDesab && !!p.prefs && p.prefs[t[0]] === true`. Nenhuma regra precisou mudar.

## 2 · Medição em Chromium headless (Playwright de `app\e2e`, `python3 -m http.server` local, sessão limpa, cache-buster)

**Protótipo em `#/conta` — 1280×720 e 360×800, escuro e claro (4 corridas × 23 passos).** 0 erro de console em todas; `scrollWidth == innerWidth` em todos os estados; 0 `<p>undefined</p>`; `<use>` visíveis com `getBBox().width > 0` (0 de 8/9/10 zero).

| Passo (fluxo medido) | Variante | Interruptor-mestre | 3 tipos (`aria-checked`:`disabled`?) | `disabled`+`aria-checked="true"` | Polegar (`leftRel`) |
|---|---|---|---|---|---|
| **A inicial** | A | `false` habilitado | `false:dis` ×3 | **0** | mestre 4 px; tipos 4 px |
| **A→B** (clique mestre) | B | `true` | `true:on` ×3 | 0 | 26 px (4×) |
| **B→C** (clique mestre) | C | `false` habilitado | `true:on` ×3 | 0 | mestre 4; tipos 26 |
| **C→B** (clique mestre) | B | `true` | `true:on` ×3 | 0 | 26 px (4×) |
| **chip var-A** (C→A) | A | `false` habilitado | `false:dis` ×3 + nota | 0 | 4 px (4×) |
| **chip var-B** | B | `true` | `true:on` `true:on` `true:on` `false:on` | 0 | 26/26/26/4 |
| **chip var-C** (T=2) | C | `false` habilitado | `true:on` `true:on` `false:on` + C78 «2 aparelhos» | 0 | 4/26/26/4 |
| **chip var-D** | D | `false:dis` | `false:dis` ×3 | 0 | 4 px (4×) |
| **D + [Como desbloquear]** (abre/fecha) | D | `false:dis` | `false:dis` ×3; foco `push-desbloq-b` | 0 | 4 px (4×) |
| **chip var-Bnull** (PU-23) | Bnull | `true` | `false:dis` ×3 + 1 alerta `role=alert` | 0 | 26; 4/4/4 |
| **A + T=2** | A | `false` habilitado | `false:on` ×3 + C78 «2 aparelhos» | 0 | 4 px (4×) |
| **A + T=0** | A | `false` habilitado | `false:dis` ×3 + nota | 0 | 4 px (4×) |
| **A→D por negação** (prompt negar) | D | `false:dis` | `false:dis` ×3; alerta `role=alert`; foco `H2#conta-notif-t` | 0 | 4 px (4×) |
| **B + alterna «Sessão…»** | B | `true` | `true:on` ×3 | 0 | 26 px (4×) |
| **B + alterna «Convites…»** | B | `true` | `true:on` `false:on` `true:on` `true:on` | 0 | 26/4/26/26 |
| **B + [Desativar nos outros]** | B | `true` | tipos permanecem; C78 some; foco `conta-notif-mestre` | 0 | 26/4/26/26 |
| **volta ao chip var-A** | A | `false` habilitado | `false:dis` ×3 + nota | 0 | 4 px (4×) |

**Fluxo C→T=0 (corrida separada, 1280/360 × escuro/claro):** `var-C` (T=2) → `[Desativar em todos os aparelhos]` → C com T=0: mestre `false` habilitado, tipos `false:dis` ×3, nota, feedback «Avisos desativados em todos os aparelhos.», foco `#conta-notif-mestre`; depois `var-A` → A→B → B→C → `var-A` → `var-D`: **0** `[role=switch][disabled][aria-checked="true"]` em todos.

**Geometria do C71 (o item que N-1 deixava sem confirmação):** em **todos** os 92 snapshots (4 corridas × 23 passos) + os 4 da corrida C→T=0, os 4 interruptores medem **trilho 52×30 px**, **polegar 22×22 px**, `--push-trilho-largura` = **52px**; `leftRel` = **4 px** (metade esquerda) quando `aria-checked="false"` — inclusive em **todos** os `disabled` de A/D/Bnull — e **26 px** (metade direita) quando `true`; `border-style` `solid` (habilitado) / `dashed` (`disabled`, polegar `--cor-texto-desabilitado`). Antes do FIX: trilho 0×15, polegar 0×0, `outset`.

**Contraste medido no protótipo (sem transição; tema aplicado no `<html>`):**

| Estado | Tema | Borda do trilho × linha | Polegar × trilho | Trilho `on` × linha |
|---|---|---|---|---|
| A (off, 3 `disabled`) | escuro | 3,57 | 7,99 / 4,07 (desab.) | — |
| A | claro | 3,84 | 10,37 / 3,35 (desab.) | — |
| B (on) | escuro | 9,32 | 9,72 | 9,32 |
| B | claro | 5,99 | 6,41 | 5,99 |

(mínimos iguais aos do DS/mockup já revisados: UI ≥ 3,17; o fundo do trilho `off` é `--cor-superficie-2` sobre `--cor-superficie-1`, 1,11/1,06 — o contorno é a borda 2 px, 3,57/3,84, como no C71 do DS.)

**Demais blocos do push com o CSS agora presente (1280/360, escuro/claro):**

- **Painel C74 em D (`#conta-notificacoes`)**: `hidden:true` → `display:none` (0×0); `[Como desbloquear]` → `aria-expanded="true"`, `hidden:false`, `display:flex`, 485×121 (1280) / 328×141 (360), foco `#push-desbloq-b`; 2.º clique fecha; `[Já desbloqueei, verificar]` no `.push-desbloq__acoes`; botão 48 px de altura, svg 18×18, `scrollWidth == clientWidth` (198/198).
- **Faixa C75 em `#/c/cr/mesa`** (chip `faixa-bloqueada`): `.push-faixa.push-faixa--bloqueada`, `role=status`, barra esquerda 4 px; `aria-controls="push-faixa-painel"` resolve (`controlsOk:true`), painel `role=region`, `hidden:true`/`display:none` → abre `display:flex` 1252 px (1280) / 332 px (360), `[Entendi]`, foco `#push-faixa-desbloq`; `[Entendi]` remove a faixa, foco `H1`. Chip `faixa-reativar`: `[Reativar]` 44 px `nowrap`, `[×]` 44×44, svg 20×20, 0 overflow a 360.
- **Banner C73 em `#/c/cr/combate`** (jogador Rafa + chip `banner-visivel` + `prompt: negar`): `.push-banner` `role=region`, `data-pm="PM-2"`, padding 16 px, barra esquerda 4 px `--cor-primaria`, fundo `--cor-superficie-2`, `[Ativar avisos]` + `[Agora não]`; `[Ativar avisos]` → `.push-banner--bloqueado` `role=alert`, barra `--cor-aviso`, `.push-banner__acoes` = `["Como desbloquear"]`, painel `hidden:true`/`display:none` com `["Já desbloqueei, verificar","Entendi"]`, foco `#push-banner-desbloq`; `[Como desbloquear]` → `aria-expanded="true"`, `display:flex` (843×102 / 291×193), foco mantido; `[Entendi]` remove o banner; 0 overflow em 360.

## 3 · Observações (não corrigidas — fora do escopo deste card)

- **N-4 (demo/roteiro, pré-existente):** o atalho `Roteiro 22` (`H['rot-push']`, `07:9100` — `07:8870` antes do delta, deslocada +230 como todo o resto abaixo do `<style>`; corpo idêntico ao de `HEAD` anterior a este FIX) grava `bannerEstado = 'oculto'` e navega para `#/c/cr/combate`; com isso o banner PM-2 **não aparece** por esse atalho (o roteiro diz «toque em [Ativar avisos] no banner de Combate»). O banner só aparece pelo chip do Demo `banner visivel` (foi por esse caminho que o R20f o mediu — REV33-04). Não alterado: o card pede só o resíduo do REV33-01 e mexer aqui reabriria comportamento de harness alheio ao REV. Sugestão para um próximo card: `'oculto'` → `'visivel'` em `rot-push`.
- **N-2 e N-3 do R20f** seguem como o relatório os classificou (lacuna de fonte/handoff e histórico do README do DS) — fora do destino deste card.

## 4 · Não verificado / limites

- Leitor de tela real (NVDA/VoiceOver/TalkBack), aparelhos físicos (iOS/iPad/Android), Firefox/Safari, zoom 200% — herdam o `[NV]` do PU3/R-PU3.
- Prints a olho não gerados (exame por DOM/atributos/estilos computados/geometria em Chromium headless, Playwright de `app\e2e`).
- `prefers-reduced-motion` não re-emulado por mídia (a regra entrou junto com o delta, idêntica ao mockup já revisado).
- `rot-push` (N-4) só observado, não alterado.

## 5 · Publicação (GitHub Pages)

- **Commit 1:** `96f08aa` — `fix(ux): delta css do push no prototipo (REV33-01)` — **2 arquivos, +309/−0**: `ux\07-prototipo\index.html` (+230 linhas, só o bloco CSS antes de `</style>`) e esta evidência (+79). Commit **por pathspec** (o índice do working tree compartilhado tem `app\web` do PU5/SES5 e `app\e2e` de outros cards, fora deste commit).
- **Push:** `git push origin main` — `74ecb0f..96f08aa`, **fast-forward**, ahead/behind **0**. (O push levou junto os 2 commits locais de revisão que já estavam em `main` — `5238f73` revisão do SES5 e `0999f5c` re-review do FIX-PT-F — nenhum deles toca `ux\07`.)
- **Conferido (sessão nova, `urllib` + sha256 contra `git show HEAD:<path>`):** a 1.ª consulta ainda pegou o build antigo (`07` = 820 853 B, `861ffc83a653`, e a evidência 404); ~10 s depois o deploy publicou e os dois arquivos ficaram 200 + sha256 == HEAD:

| URL (base `https://voidmainuser.github.io/mestral-rpg-app/`) | HTTP | Bytes | sha256 (12) | == HEAD |
|---|---|---|---|---|
| `/ux/07-prototipo/index.html` | 200 | 835 190 | `cd545e916d89` | ✓ |
| `/evidencia/pos-fase-b/fixpu3b-r20f.md` | 200 | 9 999 | `a097876e68ea` | ✓ (versão do commit `96f08aa`; a seção 5 entra no commit seguinte) |

- **Commit 2 (`docs(ux): evidencia do FIX-PU3b (commit e Pages)`):** só esta evidência (a seção 5). Push ff; reconferido: `/ux/07-prototipo/index.html` continua **200 + `cd545e916d89` == HEAD** e `/evidencia/pos-fase-b/fixpu3b-r20f.md` volta **200 + sha256 == HEAD** (o hash novo é o do próprio commit 2, registrado no comentário do card).


