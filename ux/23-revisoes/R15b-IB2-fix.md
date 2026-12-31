# R15b · Re-review curto do FIX-IB2 — confirmar REV17-01…07

- **Card:** R15b (`t_a86c7b3a`; DESTINO `ux\23-revisoes\R15b-IB2-fix.md`) · **Data:** 2026-12-31.
- **HEAD revisado:** `36c6c08e6ed7df4f44f06abfc827f256f8dde944` — «docs(ui): ajustes da revisao R15 (IB2)», filho de `52d5c6f` (IB3). É o HEAD no início e no fim da conferência, igual a `origin/main` (sem push pendente). O commit desta revisão é o único que vem depois (ver `metadata.commits`).
- **Objeto:** diff `52d5c6f..36c6c08` — 62 arquivos, 974+/68−: 60 em `ux\25-barra-topo-icones-ui\` (inclui 36 PNGs de tela, 2 PNGs de hover novos, `medicoes.json`, `gerar_catalogo.py`, `medir.mjs`, `css\barra-topo-ui.css`, `css\extensoes-topo.css`, `index.html`, 9 `telas\*.html` e 13 `.md`) + `evidencia\pos-fase-b\fixib2-r15.md` novo. **Nada em `app\web\`, `app\e2e\`, `ux\24`, `ux\04…08`, `decisoes\` ou `web\` do original.**
- **Em paralelo (não revisado/não lido como evidência):** durante a revisão surgiu um untracked `app\e2e\tests\zz-r16-medicao.spec.mjs` (R16 em andamento); IB4/R17 podem estar rodando. A conferência de `app\web` usa `git show 36c6c08:<path>`.
- **Método:** leitura de `R15-IB2-topo-ui.md` (REV17-01…07), `fixib2-r15.md` e do diff/estado atual; parse próprio dos 10 HTML (sprite/`<symbol>`); **medição própria em Chromium** (Playwright de `app\e2e`) em **5 telas × 2 viewports × 2 temas = 20 quadros**: `getBBox()` de todo `<use>` renderizado, hover real do `.app-cab__voltar`, `gap`/`--esp-topo` computados; contraste WCAG 2.x recomputado dos tokens de `ds.css`; decodificação própria de PNGs (dimensões, tinta de ícone na faixa das abas/dock, pixel do hover); contagens por grep; `arquivo:linha` de `app\web` conferido em `git show 36c6c08`. Nada corrigido fora deste arquivo.
- **Visão por imagem:** `vision_analyze` continua **429** (limite mensal) — os PNGs não foram olhados a olho; a conferência visual apoia-se na medição de DOM/geometria e na decodificação de pixels.

---

## 1 · Veredito do FIX-IB2: **APROVADO**

**REV17-01…07 todos CORRIGIDOS (7/7), 0 abertos** (3 atritos, 4 polimentos fechados). **1 observação residual não-bloqueante** de doc (ver §2, REV17-01).

O FIX-IB2 aplicou exatamente as correções mínimas pedidas pelo R15 sem redesenhar o topo: o sprite agora tem os 13 `<symbol>` extras **dentro** do `<svg>` em todas as 9 telas (+ catálogo) e todo `<use>` renderizado resolve caixa (`getBBox().width > 0` — conferido por medição própria em 20 quadros); o `medir.mjs` passou a falhar se sobrar `<use>` vazio (`falhas_total: 0`); o handoff do IB4 cita as linhas certas de `app\web\index.html` (`:63,:69,:70,:62`, seta `:61`); o hover do `← Campanhas` subiu para `.app-cab .app-cab__voltar:hover` e o fundo muda de verdade nos 2 temas (medido com hover real + print); o pressionado ganhou par medido (11,21 / 12,54); «5 estados + desabilitado inexistente» substituiu «6 estados»; `--esp-topo` virou alias `var(--esp-2)` com a barra 16×3 registrada como geometria fixa; e as frases do sol (r 7,1→9,6) e do piso de 20 px batem com o `sprite-topo.svg` (inalterado).

**Contagem:** CORRIGIDOS **7** · ABERTOS **0**.

---

## 2 · REV17-01…07 — item a item (HEAD `36c6c08`)

| Achado (R15) | Estado | Evidência no HEAD (`arquivo:linha` / medição própria) |
|---|---|---|
| **REV17-01 · Atrito** — 13 `<symbol>` extras emitidos fora do `<svg>` (abas/dock/marca sem ícone nas 9 telas, 36 prints, 48 iframes) | **CORRIGIDO** | `03-dossiers\gerar_catalogo.py:46`: `SPRITE_ALL = SPRITE_TOPO.replace("</svg>", EXTRA + "\n</svg>")`. Parse próprio: **18 `<symbol>` dentro do único `<svg>` do sprite e 0 depois dele** nas 9 `telas\*.html` (fecha em `:38`) e em `index.html` (`:90`). **Medição própria em Chromium (20 quadros: mesa, ajustes, convites, sua-conta, minhas-campanhas × 360×800/1280×720 × escuro/claro): 0 `<use>` renderizado com `getBBox()` zerado** — larguras positivas em todos (ex.: `#i-engrenagem` 20,31×20,31; `#i-sol` 19,2×19,2; `#i-lua` 15,98×15,98; `#i-dado` 16×18,4; `#i-envelope` positivo em `convites`; `#i-mesa…biblioteca` 10–16 por lado); visíveis por quadro: mesa 9/9 (abas no 360, dock no 1280), ajustes 10, convites 11, sua-conta 2 (360) e 1 (1280), minhas-campanhas 2; os ocultos são `display:none` do outro breakpoint (5 por quadro de campanha; 1 em sua-conta 1280). A soma por tela reproduz o `medicoes.json`: mesa 36 · ajuda 48 · membros-mestre 40 · membros-jogador 40 · convites 44 · ajustes 40 · sua-conta 6 · minhas-campanhas 8 · carregando 36 = **298 nos 36 quadros**. `03-dossiers\medir.mjs:115-135` (asserção `getBBox()`; `use-vazio` em `falhas` em `:131`) e `:435` (exit 1 se `falhas_total > 0`). `medicoes.json`: `resumo.uses_vazios: 0`, `uses_visiveis: 342` (= 298 + 44 do catálogo), `uses_ocultos: 142`, `falhas_total: 0`, `catalogoUses {total: 44, visiveis: 44, vazios: []}`, **36/36 views com `falhas: []` e `uses.vazios: []`**. Prints refeitos: 34 PNGs de tela alterados + 2 de hover novos (dims certas: 18× 360×800, 18× 1280×720, 2× 1280×56 de hover, 2 do catálogo); decodificação própria da tinta `--cor-texto-2` na faixa das abas/dock: `mesa-1280--escuro` (y 56–110) **230→384** px e `ajustes-360--escuro` (y 700–800) **93→339** px (contagem própria com tolerância 6; a direção confirma os ícones, os absolutos do fix diferem por faixa/tolerância). **Observação residual (não reabre):** a frase «342 usos visíveis nos 36 quadros + 44 no catálogo» (`resumo-ui.md:27`, `05-contraste…:20`, `medicoes-barra-topo-ui.md:30`, `fixib2-r15.md:12`) conta o catálogo duas vezes — 342 já é 298 (36 quadros) + 44 (catálogo); o certo é «298 nos 36 quadros + 44 no catálogo = 342». |
| **REV17-02 · Atrito** — handoff cita `index.html:63,69,73,71,66` (73/71/66 = i-lixo/i-filtro/i-atualizar) | **CORRIGIDO** | `02-analysis\07-handoff-ib3-ib4.md:42`: «`app\web\index.html:63,69,70,62`» com legenda `#i-engrenagem (:63)`, `#i-sol (:69)`, `#i-lua (:70)`, `#i-ajuda (:62)` e «`#i-seta-esquerda` (`:61`) **não muda**», + nota de que `:73`/`:71`/`:66` são `i-lixo`/`i-filtro`/`i-atualizar`. Conferido em `git show 36c6c08:app\web\index.html`: **61** `i-seta-esquerda`, **62** `i-ajuda`, **63** `i-engrenagem`, **69** `i-sol`, **70** `i-lua`; 66 `i-atualizar`, 71 `i-filtro`, 73 `i-lixo`; `app\web\index.html` não mudou entre `7e18168` e `36c6c08` (log vazio), então as linhas seguem válidas. `grep "63,69,73\|73,71,66"` em `ux\25` = **0** (só resta a nota explicativa). |
| **REV17-03 · Atrito** — `.app-cab__voltar:hover` (0,2,0) perde para `.ms-btn--terciario:hover:not(:disabled)` (0,3,0) | **CORRIGIDO** | `css\extensoes-topo.css:56` → `.app-cab .app-cab__voltar:hover` (**0,3,0**, depois de `ds.css`); regerado em `css\barra-topo-ui.css:1850` (concorrente em `:373`). **Hover real próprio (12 quadros: mesa/ajustes/convites × 2 viewports × 2 temas, `page.hover` + 260 ms):** escuro fundo `rgb(38, 34, 28)` × cabeçalho `rgb(28, 25, 21)`; claro `rgb(255, 252, 244)` × `rgb(250, 245, 233)`; texto `rgb(242, 232, 213)` / `rgb(31, 24, 14)`; `:hover` casado; razão própria 13,01 / 17,14. `medicoes.json`: `hoverVoltar.escuro/claro.fundoMudou: true`, `hover_ok: 28`, `hover_falhas: 0`. Prints de hover (1280×56): pixel do fundo de hover presente na linha central (63 px escuro / 65 px claro). D-IB2-11 (`06-decisoes…:20`) e `02-botao…:71` atualizados. |
| **REV17-04 · Polimento** — contraste do pressionado «≥ 13 / ≥ 17» (era 11,21 / 12,54) | **CORRIGIDO** | `02-analysis\02-botao-e-barra-topo.md:30`: «**11,21 / 12,54** (borda 6,89 / 7,59; `[V]` par no `medicoes.json`)». WCAG 2.x recomputado dos tokens de `ds.css` (escuro `#f2e8d5`×`#332d24` = **11,21**; claro `#1f180e`×`#e4d9c1` = **12,54**; borda `#c4b79e`×`#332d24` = **6,89**; `#473d2e`×`#e4d9c1` = **7,59**). `medicoes.json.pares` traz os dois pares; refletido em `04-tokens…:44-45`, `05-contraste…` §5, `medicoes-barra-topo-ui.md` §2. |
| **REV17-05 · Polimento** — «6 estados» em 4 lugares (a tabela tem 5 + desabilitado inexistente) | **CORRIGIDO** | `grep "6 estados\|6 estado"` em `ux\25` = **0**; «5 estados» em `00-index.md:24`, `resumo-ui.md:11`, `04-tokens-novos.md:58`, `07-handoff…:10`, `02-botao…:117`. Parse próprio do `#estados` de `index.html`: **5 células por tema** (padrão, hover, pressionado, foco, destino atual) + célula «tema · escuro». |
| **REV17-06 · Polimento** — `--esp-topo: 8px` duplica `--esp-2`; geometria da barra só em prosa | **CORRIGIDO** | `css\extensoes-topo.css:11`: `--esp-topo: var(--esp-2)`; regerado em `css\barra-topo-ui.css:1805`; `grep "--esp-topo: 8px"` em `ux\25` = **0**. Medição própria: `--esp-topo` computado = `8px` e `.app-cab__acoes` gap = `8px` nos 20 quadros. Docs: `04-tokens-novos.md:11` reescrito, `:16` e `06-decisoes…:13` (D-IB2-04) registram a barra 16×3/`bottom: 4px`/raio 2 como **geometria fixa não tokenizada**; comentário no CSS `:38`; `07-handoff` item 4 e catálogo §6 refletem o alias. |
| **REV17-07 · Polimento** — raios do sol «r 6,6→9,1» e «8 dentes ≥ 1,1 px a 20 px» otimistas | **CORRIGIDO** | `02-analysis\01-icones-catalogo.md:13`: sol `r 7,1→9,6` — confere com `sprite-topo.svg:3` (`M12 2.4v2.5…` ⇒ 12−2,4 = 9,6 / 12−4,9 = 7,1; `M12 19.1v2.5`). `:32`: piso de 20 px reescrito — vale ideal **1,77 px**, AA fecha as diagonais ⇒ **furo + 4 dentes cardeais + 4 pontas**; `:48`, D-IB2-01 (`06:10`), risco (`06:49`), `05-contraste…:72`, `07-handoff` TO-01/02 e `resumo-ui` §6 alinhados. `grep "6,6\|9,1\|1,1 px"` só acha coordenadas (`16,68,69,44`). `sprite-topo.svg` **byte-idêntico** a `e29c4f7` e os 5 `<symbol>` do topo seguem iguais nas amostras. |

---

## 3 · Escopo, não-regressão e contagens de controle

- **Fronteira do commit:** `git show --name-status 36c6c08` = 62 arquivos (3 A: `fixib2-r15.md` + 2 PNGs de hover; 59 M), todos em `ux\25-barra-topo-icones-ui\` ou `evidencia\pos-fase-b\fixib2-r15.md`. `app\web\`, `ux\24`, `ux\04…08`, `decisoes\` intocados; o único untracked no workspace é de outro card (`app\e2e\tests\zz-r16-medicao.spec.mjs`, R16).
- **O que o R15 já aprovava e não foi reaberto:** os 5 `<symbol>` do topo (`sprite-topo.svg` idêntico), `.ms-topo-btn` 44×44/glifo 24, ordem tema → `?` → ⚙, aria/title, «< Mesa», `scroll-margin-top` 53 px, tokens de cor, a11y. O delta CSS mudou em 3 pontos (alias, comentário, seletor do hover); `telas`/`index.html` mudaram só no fechamento do `<svg>` (e nos blocos de doc do catálogo).
- **Contagens de controle (repetidas por este R15b no HEAD):** `6 estados|6 estado` = 0 · `38 prints|38 PNG` = 0 · `63,69,73|73,71,66` = 0 · `--esp-topo: 8px` = 0 · `<symbol>` por tela/catálogo = 18 (1 `<svg>` só para o sprite) · 40 PNGs em `prints\` (40 únicos listados em `medicoes.json`, nenhum órfão) · `medicoes.json` `falhas_total` 0 · views com `falhas` = 0/36.
- **Notas menores de contagem (sem efeito no veredito):** 4 PNGs ficaram byte-idênticos (`catalogo-*` e `sua-conta-1280--*`) — coerente: no 1280 o `#i-dado` está oculto e o catálogo só usa os 5 símbolos do topo; a evidência chama os 40 de «refeitos» (foram regerados pelo `medir.mjs`, 34 mudaram de bytes + 2 novos). E a frase da contagem 342 citada acima (298 + 44) é a única incorreção de número encontrada.

---

## 4 · O que não foi verificado

- **PNGs a olho:** `vision_analyze` = **429** (limite mensal) — 40 prints conferidos por dimensões, decodificação de pixels (tinta nas abas/dock, fundo do hover) e pela re-medição das amostras no Chromium; inspeção visual humana fica em aberto.
- **`medir.mjs` executado de novo por mim:** não rodei o script inteiro (que regrava 40 PNGs e `medicoes.json` na árvore, proibido nesta revisão); conferi os resultados gravados + asserção no código + **medição própria independente** em 20 quadros (5 telas), que reproduziu os números por tela do `medicoes.json` e o hover.
- **Não verificados:** as 4 telas restantes na minha medição própria (ajuda, membros-mestre, membros-jogador, campanha-carregando) — cobertas pelo `medicoes.json` com 0 vazios e, por construção, pelo mesmo sprite; os 48 iframes do catálogo um a um; leitor de tela real, Safari/iOS, Firefox, alto contraste, zoom 200 %; rodada MED-5S (segue `[NV]`); app real com backend (IB4/IB5).
- **Trabalho em paralelo (R16/IB4/R17):** não lido nem revisado; o veredito vale para o commit `36c6c08`.
- **`web\` do original:** não lido (proibido pelo card).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R15-IB2-topo-ui.md
 -> Revisão R15 que abriu REV17-01…07 (achado e correção mínima)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixib2-r15.md
 -> Evidência do FIX-IB2: mapa REV17 → status, decisões, arquivos, verificação
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\gerar_catalogo.py:46
 -> SPRITE_ALL com EXTRA dentro do </svg> (REV17-01)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\medir.mjs:115-135,435
 -> asserção getBBox() de <use> (use-vazio) e exit 1 se falhas_total > 0
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\prints\medicoes.json
 -> resumo (uses_vazios 0, uses_visiveis 342 = 298+44, hover_ok 28), pares, hoverVoltar, 36 views sem falhas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\css\extensoes-topo.css:11,38,56
 -> --esp-topo: var(--esp-2); comentário da geometria fixa; .app-cab .app-cab__voltar:hover
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\css\barra-topo-ui.css:373,1805,1850
 -> ds.css (concorrente do hover), alias e delta regerado depois do ds.css
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\telas\ajustes.html:38
 -> </svg> do sprite fechado depois dos 18 <symbol> (idem nas 9 telas e no catálogo)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\02-analysis\07-handoff-ib3-ib4.md:42
 -> linhas certas de app\web\index.html: 63,69,70,62 (+ seta :61)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\02-analysis\02-botao-e-barra-topo.md:30,71
 -> pressionado 11,21/12,54 (borda 6,89/7,59); hover do ← Campanhas medido
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\02-analysis\01-icones-catalogo.md:13,32
 -> sol r 7,1→9,6; piso de 20 px (furo + 4 cardeais + 4 pontas)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\02-analysis\04-tokens-novos.md:11,16,44-45,58
 -> --esp-topo alias; geometria fixa; pares de pressionado; 5 estados
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\02-analysis\06-decisoes-e-divergencias.md:13,20
 -> D-IB2-04 (geometria fixa) e D-IB2-11 (seletor + medição do hover)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\index.html (git show 36c6c08):61,62,63,69,70
 -> 61 seta, 62 ajuda, 63 engrenagem, 69 sol, 70 lua (conferência do handoff)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\prints\hover-voltar-1280--escuro.png · --claro.png
 -> prints do hover do ← Campanhas (1280×56; pixel do fundo de hover conferido)
```
