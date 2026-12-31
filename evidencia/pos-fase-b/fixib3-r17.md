# Evidência — FIX-IB3 · Ajustes da revisão R17 nos artefatos (IB3)

**Card:** FIX-IB3 (`t_0d30eb68`) · **Data:** 2026-12-31
**Base:** `ux\23-revisoes\R17-IB3-topo-artefatos.md` (commit `bb10b27`) — veredito **AJUSTES** ao IB3 (`52d5c6f`): 0 Bloqueador / 4 Atrito / 8 Polimento = `REV19-01…12`.
**Escopo escrito:** `ux\03-arquitetura-informacao.md`, `ux\04-wireframes\index.html`, `ux\05-design-system\index.html` + `README.md`, `ux\06-mockups\index.html`, `ux\07-prototipo\index.html`, `ux\08-criterios-aceite.md`, esta evidência.
**Não tocados:** `ux\24`/`ux\25` (fontes), `ux\02`, `app\web\` (IB4), `decisoes\`, `web\` do original (nunca lido). Sem `kanban_create`. O IB3 passou no mérito no R17 — **nada foi refeito**, só as contradições.

## 1 · REV19 → status → onde → como verificar (12 corrigidos · 0 justificados)

| REV19 | Sev. | Status | O que foi feito / onde | Como verificar |
|---|---|---|---|---|
| **REV19-01** | Atrito (literal) | **corrigido** | Literal aprovado no IB2/FIX-IB2 (`Configurações da campanha`) aplicado onde ainda pedia «Campanha»: `ux\08:690` (AC-097, corpo + nota M3, com nota «Emenda FIX-IB3/R17»), `:871` (P-77), `ux\03:458` (§3.8) e `ux\03:108` (§1.6 — ocorrência extra achada por busca), `ux\04:5461` (CM-04). Prosa residual «⚙ Campanha» como nome trocada por «⚙ Configurações» em `ux\08:83,168,806` e `ux\03:474,579` (REV19-11 junto). | `grep -n 'aria-label="Campanha"' ux/03-arquitetura-informacao.md ux/04-wireframes/index.html ux/06-mockups/index.html ux/07-prototipo/index.html` → **0** (só sobram as **proibições** em `ux\08` AC-332/343/P-79, `ux\03:370,925` e `ux\05:8187`); DOM dos wireframes: `[aria-label="Campanha"]` = **0**; CM-04 mostra «Configurações da campanha». |
| **REV19-02** | Atrito (mockups) | **corrigido** | `ux\06`: helpers `ROTULO_TEMA`/`aplicarRotuloTema(raiz, tema)` no script; `boot()` aplica o rótulo claro a todo `.mk-frame-wrap[data-tema="claro"]` (nasce certo) e o alternador de revisão do quadro (`boot()`, handler `.mk-tw`) aplica ao trocar: escuro → `aria-label="Mudar para o tema claro"` / `title="Tema escuro — toque para claro"`; claro → `aria-label="Mudar para o tema escuro"` / `title="Tema claro — toque para escuro"` — o `<use>` visível continua o do tema (`#i-lua`/`#i-sol` pelo CSS `[data-tema]`). | Medição Chromium nos 232 quadros: **0** rótulo/título errado, **0** glifo visível errado; `frames claros=44` (42 com botão + 2 do splash `s0c` sem botão); alternar `q-m3-360` para claro → label/title do estado claro, voltar → estado escuro (medido). `node --check` exit 0. |
| **REV19-03** | Atrito (DS C42) | **corrigido** | `ux\05:6413` (palco `data-tema="claro"` do C42): `aria-label="Mudar para o tema escuro"`, `title="Tema claro — toque para escuro"`, `<use href="#i-sol">`; o palco escuro (`:6382`) continua `#i-lua` + «Mudar para o tema claro». | Chromium: `#c42 .ds-palco[data-tema="claro"] .app-cab__acoes .ms-topo-btn` → label/title/`#i-sol` medidos, 44×44; C66 idem. |
| **REV19-04** | Atrito (hover) | **corrigido** | `ux\07:1228`: `.app-cab .app-cab__voltar:hover` (**0,3,0**, depois de `.ms-btn--terciario:hover:not(:disabled)` a 0,3,0) — mesma correção do FIX-IB2 (`ux\25\css\extensoes-topo.css:56`). O C42 do DS é palco estático e não tem regra de hover própria (nada a duplicar). | Chromium 1280, `page.hover` real em `.app-cab__voltar`: **claro** fundo `rgba(0,0,0,0)` (mostra o `.app-cab` `rgb(250,245,233)`) → **`rgb(255,252,244)`**, texto `rgb(31,24,14)` = **17,14:1**; **escuro** → **`rgb(38,34,28)`**, texto `rgb(242,232,213)` = **13,01:1** (`fundoMudou: true` nos 2 temas; números iguais ao FIX-IB2). |
| **REV19-05** | Polimento (texto) | **corrigido** | `ux\06:2183`: frase «não no cabeçalho» reescrita — o tema tem **dois controles sincronizados**: botão do topo (C66, 44×44, lua/sol, em todos os cabeçalhos) + segmented **Ajuda → «Este dispositivo» → Aparência** (C22, ux/03 §6.4). | `grep -n "não no cabeçalho" ux/06-mockups/index.html` → **0**. |
| **REV19-06** | Polimento (C68) | **corrigido** | `ux\05:8344`: `#i-sol` → «r **7,1→9,6**»; `:8325`: piso de 20 px → «engrenagem mantém **furo + 4 dentes cardeais + 4 pontas** · sol mantém 8 raios soltos · 16 px não é suportado» — frases copiadas do `ux\25` pós-FIX-IB2 (`02-analysis\01-icones-catalogo.md:13,32`). | `grep -n 'r 7,1→9,6\|4 dentes cardeais' ux/05-design-system/index.html`; `grep -n '6,6→9,1' …` → **0**. |
| **REV19-07** | Polimento (estados) | **corrigido** | `ux\05:8559` e `ux\05-design-system\README.md:90`: «6 estados» → «**5 estados + desabilitado inexistente**». | `grep -rn "6 estados" ux/05-design-system` → **0**; as duas linhas citam «5 estados + desabilitado inexistente». |
| **REV19-08** | Polimento (aritmética) | **corrigido** | `ux\05:8547`: + «2 da barra de topo: C66 hover e destino atual em hover» (53+7+8+7+2+11+**2** = **90**); `ux\05:8549`: + «5 do topo: ← Campanhas 44, tema 44×44, Ajuda 44×44, ⚙ Configurações 44×44 e «< Mesa» 69×44» (18+5+8+11+6+11+**5** = **64**); o mesmo em `README.md:25-26`. | Somas conferidas; `window.__medicao` continua 90 × 2 e 64 × 2 (totais vivos). |
| **REV19-09** | Polimento (C42 anatomia) | **corrigido** | `ux\05:6441-6452`: amostra do C42 atualizada (3 `.ms-topo-btn` dentro de `.app-cab__acoes` + `a.voltar-link.voltar-mesa` + `.ms-subabas`, sem `ms-cab__ajuda`/`ms-cab__secao`); ARIA (`:6459`), ordem de foco (`:6463`), alvos (`:6465`) e classes (`:6468`) atualizados; comentário CSS `:1665` e descrição `:6373` também (a faixa agora é «< Mesa» + sub-abas; ⚙ fica no cabeçalho). | `grep -n 'ms-cab__ajuda\|ms-cab__secao' ux/05-design-system/index.html` → só as regras CSS (fora da anatomia); a anatomia lista `.app-cab__acoes`, `.ms-topo-btn`, `.voltar-link`, `.voltar-mesa`. |
| **REV19-10** | Polimento (DEL-02) | **corrigido** | `ux\06:4021` (registro `del02`): `topAtual: 'ajuda'`. | Chromium: `#t-del02 .fr a[aria-label="Ajuda"]` → `aria-current="page"` (antes vazio); `⚙` sem `aria-current`. |
| **REV19-11** | Polimento (nomes) | **corrigido** | `ux\03:474` e `:579`: «⚙ Campanha» → «⚙ Configurações»; prosa restante alinhada (`ux\03:108`, `ux\08:83,168,806`, `ux\06:1493`, `ux\05:6373,6450,1665`). | `grep -rn "⚙ Campanha" ux/03-arquitetura-informacao.md ux/04-wireframes/index.html ux/05-design-system/index.html ux/05-design-system/README.md ux/06-mockups/index.html ux/07-prototipo/index.html ux/08-criterios-aceite.md` → **0**. |
| **REV19-12** | Polimento (protótipo) | **corrigido** | `ux\07` (`H['rever-apontamentos']`): normaliza a origem como `viewAjuda` faz (`origemBruta === 'campanha' ? 'mesa' : origemBruta`) e usa o mesmo nome («Mesa») no toast. | Chromium: ⚙ → Membros → `?` → Ajuda mostra «Rever apontamento da aba Mesa»; com `localStorage.mestral.ajuda.v1.u-gm = {"apontamentos":{"mesa":true}}`, o clique em «Rever apontamento» zera `apontamentos` (`{}`) e o toast diz «Apontamento religado para a aba Mesa…» (antes: «aba campanha», nada religado). |

**Resumo:** 12 achados → **12 corrigidos** (4 Atrito, 8 Polimento) · **0 justificados**. Nada do que passou no R17 foi refeito.

## 2 · Revalidação em Chromium (headless, Playwright de `app\e2e`, `http.server` local na porta 8171, `?cb=` em cada carga)

### 2.1 DS (`05-design-system/index.html`, 1440×1000 e 360×800, 2 temas)
- Tabela viva (`window.__medicao`): **124** tokens · **69** componentes · **90 × 2** pares (**0 falhas**; escuro min texto 4,68 / UI 3,17; claro 4,65 / 3,27) · **64 × 2** alvos (**0 falhas**, min lado **44**).
- **25 `<symbol>`**, **0 fora do `<svg>`**; **259 `<use>`** (249 visíveis, 10 em ancestral oculto) → **0 com `getBBox().width === 0`**.
- **0 `<p>undefined</p>`**, **0 overflow** em 1440 e 360, **0 erro de console/pageerror**.
- C42 palco claro: `#i-sol` + «Mudar para o tema escuro» / «Tema claro — toque para escuro», 44×44; C66 OK (`#i-sol`).
- `node --check` nos 2 scripts inline (612 B e 32 223 B): exit 0.

### 2.2 Wireframes (`04-wireframes/index.html`, 1440)
- **95** `.screen` · **190** `.wf` · **0** `undefined` · **0** `[aria-label="Campanha"]` no DOM · CM-04 exibe «Configurações da campanha» · 0 overflow.

### 2.3 Mockups (`06-mockups/index.html`, 1440 e 360)
- **116** telas · **232** quadros; **232** `.mk-frame-wrap` (`44` claros, `188` escuros).
- Nos **222** quadros com botão de tema (42 claros + 180 escuros; os 10 sem botão são `s0`/`s0c`/`av08`/`ln02`/`cmog` — splash/redirect/boot/OG): **0** rótulo/título errado e **0** glifo visível errado. Alternador do quadro `q-m3-360`: claro → `Mudar para o tema escuro` / `Tema claro — toque para escuro`; escuro → `Mudar para o tema claro` / `Tema escuro — toque para claro`.
- DEL-02: `aria-current="page"` no `?` medido (`#t-del02`).
- **1 506 `<use>`** (1 157 visíveis, 349 ocultos) → **0 vazios**; **0 `<p>undefined</p>`**; **0 overflow** em 1440 e 360; **0 erro de console**.
- `node --check` no script inline (265 246 B): exit 0.

### 2.4 Protótipo (`07-prototipo/index.html`)
- `ib3_chk_07.mjs` (regressão do IB3): **49/49 PASS** · 0 erros de console.
- Hover do `← Campanhas` (1280, `page.hover` real): claro → `rgb(255,252,244)` (17,14:1); escuro → `rgb(38,34,28)` (13,01:1) — `fundoMudou: true` nos 2.
- «Rever apontamentos» vindo de ⚙ → Membros → `?` → Ajuda: apontamento `mesa` realmente religado (`localStorage` `{"apontamentos":{}}`) e toast «…aba Mesa…».
- 0 overflow (1280 e 360); `node --check` nos 2 scripts (990 B e 558 273 B): exit 0.

### 2.5 Critérios (`ux\08-criterios-aceite.md`)
- **343** IDs únicos `AC-001…AC-343` (regex dos títulos `**AC-nnn`; 354 ocorrências, 343 únicas — referências cruzadas repetem).

## 3 · Arquivos alterados

| Arquivo | Mudança |
|---|---|
| `ux\03-arquitetura-informacao.md` | Literal/nome «Configurações da campanha» em §1.6, §3.8; «⚙ Configurações» em §4 e §7. |
| `ux\04-wireframes\index.html` | CM-04: `aria-label «Configurações da campanha»` (emenda FIX-IB3/R17). |
| `ux\05-design-system\index.html` | C42 palco claro (REV19-03); anatomia/descrição/comentário do C42 (REV19-09); C68 sol r 7,1→9,6 e piso de 20 px (REV19-06); aritmética 90/64 (REV19-08); 5 estados (REV19-07). |
| `ux\05-design-system\README.md` | Aritmética 90/64 e «5 estados + desabilitado inexistente» (REV19-07/08). |
| `ux\06-mockups\index.html` | `ROTULO_TEMA`/`aplicarRotuloTema` + boot + alternador do quadro (REV19-02); frase dos 2 controles (REV19-05); `topAtual:'ajuda'` no DEL-02 (REV19-10); comentário da faixa (REV19-11). |
| `ux\07-prototipo\index.html` | `.app-cab .app-cab__voltar:hover` (REV19-04); normalização da origem em `rever-apontamentos` (REV19-12). |
| `ux\08-criterios-aceite.md` | AC-097/P-77 (REV19-01) + nome «⚙ Configurações» em §1.5/AC-043/P-47 (REV19-11). |
| `evidencia\pos-fase-b\fixib3-r17.md` | Esta evidência. |

## 4 · Limites (`[NV]`)

- **MED-5S/TO-02**, leitor de tela real, Safari/iOS, Firefox, alto contraste e zoom 200%: continuam **`[NV]`** (como no IB3/R17); nada visual foi olhado a olho (`vision_analyze` indisponível) — conferência por DOM/geometria/`getComputedStyle`.
- O **app real** (`app\web`, IB4) não foi tocado; os mockups seguem como referência do IB4.

## 5 · Publicação (GitHub Pages)

- **Commit:** `docs(ux): ajustes da revisao R17 (IB3)` — `ffe2773` (pai `c0b1516`, que já estava no worktree; o push levou `bb10b27..ffe2773` em fast-forward para `origin/main`). Só os 7 artefatos + esta evidência.
- **Conferido após o build do Pages (HTTP 200 + `sha256` do corpo == `git show HEAD:<path>`):**
  - `ux/04-wireframes/` — 200 — `8da62f7c9f5821ad…` ✅
  - `ux/05-design-system/` — 200 — `8aa0576f10ae338c…` ✅
  - `ux/06-mockups/` — 200 — `a5d7520a59728a1b…` ✅
  - `ux/07-prototipo/` — 200 — `ef3245a4a1ed7016…` ✅
  - hub `/` — 200 — `92031ecba7fc9511…` ✅
- **`pages_ok: true`** (5/5 200 e hash igual ao HEAD da `main`).

## SOURCES (NAVEGAÇÃO — EVIDÊNCIA)

- `ux\23-revisoes\R17-IB3-topo-artefatos.md` → achados REV19-01…12 e correção mínima
- `ux\25-barra-topo-icones-ui\02-analysis\02-botao-e-barra-topo.md` → rótulos aprovados (tema dinâmico por estado; ⚙ = «Configurações da campanha»)
- `ux\25-barra-topo-icones-ui\02-analysis\01-icones-catalogo.md:13,32` → r 7,1→9,6; piso de 20 px (furo + 4 cardeais + 4 pontas)
- `ux\25-barra-topo-icones-ui\css\extensoes-topo.css:56` → `.app-cab .app-cab__voltar:hover` (0,3,0)
- `ux\05-design-system\index.html:6413,6441-6468,8325,8344,8547,8549,8559` · `README.md:25-26,90`
- `ux\06-mockups\index.html:2183,2276-2290,4021,5230,5270` · `ux\07-prototipo\index.html:1228,10053`
- `ux\08-criterios-aceite.md:83,168,690,806,871` · `ux\03-arquitetura-informacao.md:108,458,474,579`
