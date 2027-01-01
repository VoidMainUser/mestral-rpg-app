# R20g · Verificação do FIX-PU3b — REV33-01 (protótipo do Push: interruptor e estado A)

- **Card:** R-PU3c (`t_80426fa2`) · **DESTINO:** `ux\23-revisoes\R20g-PU3-fix2.md` · **Data:** 2027-01-01.
- **Objeto:** `96f08aa74953044823b05340c25b63e2b4b31bb5` — «fix(ux): delta css do push no prototipo (REV33-01)» (2 arquivos, **+309/−0**: `ux\07-prototipo\index.html` +230, `evidencia\pos-fase-b\fixpu3b-r20f.md` +79) e `11f0de2e6a6e0f27bdfa1bfa64a0b8323cad4213` — «docs(ux): evidencia do FIX-PU3b (commit e Pages)» (`ev\fixpu3b-r20f.md` +11/−1). **Revisão-base:** `ux\23-revisoes\R20f-PU3-fix.md` (commit `74ecb0f`) — 15/16 corrigidos; aberto só o **REV33-01** (parcial), causa **N-1** (CSS do push ausente no `07`). **Evidência do FIX:** `evidencia\pos-fase-b\fixpu3b-r20f.md`.
- **HEAD revisado:** início **`11f0de2`**; durante a revisão o HEAD andou para **`1289897`** — «fix(web): ajustes da revisao do PU5 (push)» (12 arquivos, só `app\` + `evidencia\pos-fase-b\fixpu5-r35.md`/`pu5-push-web.md`) — **nada em `ux\` nem nos arquivos do FIX-PU3b**: `git diff 11f0de2..1289897 -- ux/ evidencia/pos-fase-b/fixpu3b-r20f.md` vazio; `ux\07` e a evidência com o mesmo sha256 (`cd545e916d89` / `9ffa1bd1b912`). **Fechamento = HEAD no ato do commit** (registrado no metadata). Working tree limpo no momento da sonda.
- **Método:** **Chromium headless** (Playwright de `app\e2e`, `python3 -m http.server` local em `127.0.0.1:8794`, contexto novo por corrida + cache-buster) — **4 corridas** (1280×720 e 360×800 × escuro/claro) × **13 estados** = **52 snapshots**, com **208 medições de interruptor**; smoke de 6 rotas × 4 configs; `urllib` + sha256 dos 7 arquivos do Pages contra `git show HEAD:`; comparação textual do bloco CSS (`07` × `06` × `ux\27…extensoes-push.css`); `node --check` nos 2 `<script>`; balanço de chaves do `<style>`; `git show --stat`/`git log`.
- **Sem ver a olho:** `vision_analyze` = **429** (limite mensal) — o exame foi por DOM/atributos/estilos computados/geometria, não por print.

---

## 1 · Veredito: **APROVADO**

**REV33-01 — CORRIGIDO.** Com o delta CSS colado no `07`, o item que o R20f deixou aberto — «polegar à esquerda» no interruptor — agora é medível e confere: **A inicial** tem os 3 tipos `aria-checked="false"`, `disabled`, com o polegar à esquerda (4 px, metade esquerda do trilho) e o mestre `false` **habilitado**; **A→B→C→A / C / D** idem onde desligado; **0** `[role=switch][disabled][aria-checked="true"]` em todos os 52 snapshots; **sem beco**; **Pages 200 + sha256 == HEAD** nos 7 arquivos.

**Contagem:** CORRIGIDOS **1** (REV33-01; fecha **16/16** com os 15 do R20f) · ABERTOS **0** · **N-1 do R20f fechado** · observações: **N-2/N-3** do R20f seguem como lá (fora de escopo), **N-4** do FIX-PU3b (roteiro 22) confirmado por medição, pré-existente e fora do item; nada novo.

---

## 2 · REV33-01 — item único — medição no Chromium

Idêntico nas **4 corridas** (1280×720 e 360×800, escuro e claro). Legenda: `e` = habilitado · `D` = `disabled` · `on` = habilitado (`aria-checked` conforme a coluna).

| Estado (caminho) | Variante | MESTRE | 3 tipos (`aria-checked`:`disabled`?) | `disabled`+`true` | Polegar esq. nos `false` | Polegar dir. nos `true` |
|---|---|---|---|---|---|---|
| **A inicial** (carga limpa `#/conta`) | A | `false` `e` | `false:D` ×3 | **0** | **4/4** (4 px, metade esq.) | — |
| **A→B** (clique mestre) | B | `true` | `true:on` ×3 | 0 | — | **4/4** (26 px) |
| **B→C** (clique mestre) | C | `false` `e` | `true:on` ×3 | 0 | 1/1 (mestre) | 3/3 |
| **C→A** (chip `var-A`) | A | `false` `e` | `false:D` ×3 | 0 | 4/4 | — |
| chip `var-C` (T=2) | C | `false` `e` | `true:on` `true:on` `false:on` | 0 | 2/2 (mestre + «Sessão») | 2/2 |
| chip `var-D` | D | `false:D` | `false:D` ×3 | 0 | 4/4 | — |
| D + [Como desbloquear] (abre/fecha) | D | `false:D` | `false:D` ×3 | 0 | 4/4 | — |
| `var-A` → A de novo | A | `false` `e` | `false:D` ×3 | 0 | 4/4 | — |
| **A → clique mestre** (sem beco) | B | `true` | `true:on` ×3 | 0 | — | 4/4 |
| `var-C` → [Desativar em todos] → C T=0 | C | `false` `e` | `false:D` ×3 | 0 | 4/4 | — |
| C T=0 → clique mestre | B | `true` | `true:on` ×3 | 0 | — | 4/4 |
| volta chip `var-A` | A | `false` `e` | `false:D` ×3 | 0 | 4/4 | — |

**Geometria (208/208 medições):** trilho **52×30 px**, polegar **22×22 px**; tokens `--push-trilho-largura` = 52px, `--push-trilho-altura` = 30px, `--push-polegar-tam` = 22px; **140** `false` → polegar `leftRel = 4 px` + centro na metade esquerda; **68** `true` → `leftRel = 26 px` + centro na direita; **0** exceção. `border-style` `solid` (habilitado) / `dashed` (`disabled` — 108 switches, **0** com `aria-checked="true"`); polegar desab. `rgb(139,128,109)` no escuro / `rgb(149,137,116)` no claro; trilho `on` `rgb(240,178,74)` escuro / `rgb(130,84,10)` claro (bloco sem hex: só `var(--cor-*)`). Contrato de estado conferido nas linhas atuais: `07:4544` default `prefs:null, outros:0` · `07:4594` `tiposDesab = bloqueado || bnull || (!ativo && p.outros === 0)` · `07:4624` `var on = !tiposDesab && !!p.prefs && p.prefs[t[0]] === true`.

**Sem beco (medido):**
- A (3 tipos desabilitados) → mestre **habilitado** → **B** (4 `true` habilitados): a saída de A é um controle real.
- C T=0 (tipos desabilitados) → mestre habilitado → **B** (4 `true` habilitados).
- **D** → `[Como desbloquear]` → `#push-desbloq-p` `hidden:true`/`display:none` → `display:flex` **485×121** (1280) / **328×141** (360), foco `push-desbloq-b`; 2.º clique fecha (`hidden:true`, `display:none`), foco permanece no botão.
- 6 rotas (`#/`, `#/conta`, `#/privacidade`, `#/c/cr/combate`, `#/c/cr/mesa`, `#/c/cr/caderno/sessoes`) × 4 configs: **0** erro de console, **0** overflow (`scrollWidth == innerWidth`), **0** `<p>undefined</p>`, **0** `<use>` visível com bbox zero. Nos 52 snapshots de estado: idem, **0** erro e **0** overflow.

**CSS do delta (causa N-1 do R20f — agora fechada):**
- `07:2957-3187` (**231 linhas, 14 188 chars**) é **idêntico** ao bloco do mockup `06:2340-2561` (231 linhas, 14 188 chars; `difflib` = 0 diferenças), que por sua vez = `ux\27-push-ui\css\extensoes-push.css` + 1 linha de cabeçalho `/* ===== PU3 · … ===== */` (diff = 1 linha).
- `96f08aa` no `07`: **+230 / −0** (`git show --numstat`); bloco entra antes de `</style>` (agora `:3188`), nada de markup/JS; **0** ocorrências de `.push-`/`.ms-switch`/`--push-` fora do bloco (e **0** no `74ecb0f` inteiro) → sem seletor duplicado; **0** hex no bloco; `<style>` com chaves **1475/1475**; `node --check` **rc 0** nos 2 `<script>` (990 e 610 150 chars).

---

## 3 · Pages 200 + sha256 == HEAD (7 arquivos, `urllib` + `git show HEAD:`, 2027-01-01)

| URL (base `https://voidmainuser.github.io/mestral-rpg-app/`) | HTTP | Bytes | sha256 (12) | == HEAD |
|---|---|---|---|---|
| `/ux/04-wireframes/index.html` | 200 | 595 764 | `f238ecfce66a` | ✓ |
| `/ux/05-design-system/README.md` | 200 | 20 052 | `6e07e474853e` | ✓ |
| `/ux/06-mockups/index.html` | 200 | 524 600 | `05a5cdf95d25` | ✓ |
| `/ux/07-prototipo/index.html` | 200 | 835 190 | `cd545e916d89` | ✓ |
| `/ux/08-criterios-aceite.md` | 200 | 367 752 | `a2c576789368` | ✓ |
| `/evidencia/pos-fase-b/fixpu3b-r20f.md` | 200 | 11 573 | `9ffa1bd1b912` | ✓ |
| `/evidencia/pos-fase-b/pu3-push-artefatos.md` | 200 | 10 305 | `36aab0ff40bd` | ✓ |

Os dois arquivos do FIX-PU3b (`07` 835 190 B `cd545e916d89`; evidência 11 573 B `9ffa1bd1b912`) batem com `git show HEAD:` antes e depois do `1289897`, que não os toca.

---

## 4 · HEAD, escopo e o que não verifiquei

- **Escopo do FIX:** `96f08aa` = 2 arquivos, +309/−0 — `ux\07-prototipo\index.html` (+230, só o bloco CSS) + `ev\fixpu3b-r20f.md` (+79); `11f0de2` = só `ev\fixpu3b-r20f.md` (+11/−1). Nada em `ux\03…06`, `ux\08`, `ux\26-push`, `ux\27-push-ui`, `ux\28`/`ux\29`, `app\`, `decisoes\`, `web\` do original. `git diff 74ecb0f..11f0de2 -- ux/03-arquitetura-informacao.md ux/04-wireframes ux/05-design-system ux/06-mockups ux/08-criterios-aceite.md evidencia/pos-fase-b/pu3-push-artefatos.md evidencia/pos-fase-b/fixpu3-r20e.md` = **vazio** (os 15 corrigidos do R20f intactos).
- **HEAD:** início `11f0de2`; durante `1289897` (FIX-PU5, só `app\` + evidências do PU5 — `git diff 11f0de2..1289897 -- ux/ evidencia/pos-fase-b/fixpu3b-r20f.md` vazio); **fechamento = HEAD no ato do commit** (registrado no metadata). Commit deste arquivo path-limited (`ux\23-revisoes\R20g-PU3-fix2.md`) e push ff.
- **Observações (não reabrem nada):**
  - **N-4** (do FIX-PU3b, pré-existente) — **confirmado por medição**: papel jogador → Roteiro 22 (`rot-push`, `07:9100`) grava `bannerEstado='oculto'` e vai a `#/c/cr/combate`; medido `banner:0`, `bannerEstado:'oculto'`; o chip `banner visível` → `banner:1`, `data-pm="PM-2"`. O texto do roteiro (`07:4780`) diz «toque em [Ativar avisos] no banner de Combate (PM-2)». Fora do REV33-01 (o card pede só o resíduo do REV33-01) — sugestão: `'oculto'` → `'visivel'` em `rot-push`.
  - **N-2/N-3 do R20f:** seguem como o relatório classificou (não re-medidos aqui).
- **O que não verifiquei:** leitor de tela real (NVDA/VoiceOver/TalkBack), aparelhos físicos (iOS/iPad/Android), Firefox/Safari, zoom 200%, `prefers-reduced-motion` por emulação, PNGs/prints a olho (`vision_analyze` 429), `app\` (fora deste card), `web\` do original (proibido).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R20f-PU3-fix.md:11-57
 -> Re-review-base: 15/16 corrigidos; REV33-01 aberto; N-1 (CSS do push ausente no 07)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R20e-PU3-push-artefatos.md:31-36
 -> REV33-01 original (defeito e correção mínima)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpu3b-r20f.md:6-89
 -> Evidência do FIX-PU3b (delta CSS, 230 linhas, medição, Pages); N-4 (rot-push)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html:2957-3187
 -> Bloco CSS do push colado em 96f08aa (231 linhas, idêntico ao mockup 06:2340-2561)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html:4544,4594,4624
 -> Contrato de estado: default prefs:null/outros:0; tiposDesab; var on
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html:9100,4780
 -> N-4: rot-push grava bannerEstado='oculto'; texto do roteiro 22
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\06-mockups\index.html:2340-2561
 -> Bloco CSS do push no mockup (régua do delta)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\css\extensoes-push.css
 -> Fonte do delta (229 linhas; = bloco do mockup sem o cabeçalho)
C:\Users\jonna\AppData\Local\hermes\profiles\reviewer\cache\scratch\rpu3c_proto.{mjs,json}
 -> Sonda Chromium desta verificação (4 corridas × 13 estados, 208 switches) — descartável, fora do repo
C:\Users\jonna\AppData\Local\hermes\profiles\reviewer\cache\scratch\rpu3c_smoke.{mjs,json} · rpu3c_rot{,2}.mjs
 -> Smoke de 6 rotas × 4 configs; medição N-4
```
