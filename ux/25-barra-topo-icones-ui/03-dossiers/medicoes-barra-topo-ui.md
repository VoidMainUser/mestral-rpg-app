# Medições — IB2 · barra de topo (saída comentada de `medir.mjs`)

- **Fonte bruta:** `prints\medicoes.json` (gerado por `node ux/25-barra-topo-icones-ui/03-dossiers/medir.mjs`).
- **Máquina:** Chromium headless (Playwright de `app\e2e\node_modules`); 1:1 (`deviceScaleFactor: 1`); `file://` sobre `telas\*.html`.
- **Data:** 2026-12-31 · **Versão do pacote:** IB2 (`ux\25-barra-topo-icones-ui`) + FIX-IB2 (R15) · **Spec:** IB1 corrigido `24d785d` (R14b `9305ae8` = APROVADO; REV16-01…06).

## 1 · Resumo

```json
{
  "textos_falhas": 0,
  "ui_falhas": 0,
  "alvos_abaixo": 0,
  "overflow": 0,
  "menor_icone": 5.33,
  "menor_texto": 8.34,
  "menor_foco": 5.22,
  "prints": 40,
  "quadros": 36,
  "uses_vazios": 0,
  "uses_visiveis": 342,
  "uses_ocultos": 142,
  "hover_falhas": 0,
  "hover_ok": 28
}
```

- `menor_icone` = 5,33:1 (ícone do destino atual no tema claro: `--cor-primaria` sobre `--cor-primaria-suave`). `menor_texto` = 8,34:1 («< Mesa» no claro). `menor_foco` = 5,22:1 (anel de foco contra `--cor-fundo` no claro).
- `ui_falhas` soma falhas de ícone/borda/anel + alvos < 44; todas 0.
- `uses_vazios` = 0: todo `<use>` renderizado nas 9 telas (342 nos 36 quadros) e no catálogo (44) tem `getBBox().width > 0`; `uses_ocultos` = 142 (abas no 360 / dock no 1280, `display:none`, não medidos como falha). `falhas_total` = **0** (o script sai com código 1 se > 0). REV17-01.
- `hover_ok` = 28: todos os quadros com `.app-cab__voltar` (7 telas × 2 viewports × 2 temas) têm fundo de hover `--cor-superficie-2` ≠ fundo do cabeçalho. REV17-03.

## 2 · Pares de token (`pares`)

| Par | Escuro | Claro |
|---|---|---|
| texto/ícone repouso × cabeçalho | 8,85 | 9,77 |
| ícone hover × superfície-2 | 13,01 | 17,14 |
| borda hover (linha-forte) × superfície-2 | 3,23 | 4,07 |
| ícone pressionado × superfície-3 | **11,21** | **12,54** |
| borda pressionado (texto-2) × superfície-3 | **6,89** | **7,59** |
| destino atual: primária × primária-suave | 6,97 | 5,33 |
| anel de foco × cabeçalho | 11,05 | 6,12 |
| anel de foco × fundo | 11,99 | 5,22 |

## 2.1 · Hover do «← Campanhas» (`hoverVoltar`, REV17-03)

| Tema | Fundo do cabeçalho (repouso) | Fundo em hover | Cor em hover | Contraste em hover | Fundo mudou? |
|---|---|---|---|---|---|
| escuro | `rgb(28, 25, 21)` | `rgb(38, 34, 28)` (`--cor-superficie-2`) | `rgb(242, 232, 213)` (`--cor-texto`) | 13,01 | **sim** |
| claro | `rgb(250, 245, 233)` | `rgb(255, 252, 244)` (`--cor-superficie-2`) | `rgb(31, 24, 14)` (`--cor-texto`) | 17,14 | **sim** |

- Medido com hover real (`page.hover`) em `mesa` 1280 nos 2 temas; `fundoMudou: true` nos 28 quadros com campanha. Prints do cabeçalho: `hover-voltar-1280--escuro.png` (pixel do botão = `(38,34,28)` × cabeçalho `(28,25,21)`) e `hover-voltar-1280--claro.png` (`(255,252,244)` × `(250,245,233)`).
- Regra do delta: `.app-cab .app-cab__voltar:hover` (0,3,0, depois de `ds.css`) — vence `.ms-btn--terciario:hover:not(:disabled)` (0,3,0).

## 3 · Ícones (`icones`, `iou`)

| Ícone | cob. 44 | cob. 24 | cob. 20 | furo (24) | radiais (24) | contraste esc. | contraste cl. |
|---|---|---|---|---|---|---|---|
| engrenagem | 43,2 | 44,1 | 46,5 | true | 18 | 8,85 | 9,77 |
| sol | 25,2 | 25,0 | 30,0 | false | 16 | 8,85 | 9,77 |
| lua | 11,7 | 14,2 | 15,0 | true | — | 8,85 | 9,77 |
| ajuda | 28,8 | 31,3 | 34,0 | false | — | 8,85 | 9,77 |
| seta-esquerda | 7,3 | 6,9 | 7,8 | true | — | 8,85 | 9,77 |

`iou`: `{ "20": 0.53, "24": 0.432 }` (engrenagem × sol, mesma caixa/cor).

**Método da máscara:** o `<symbol>` é serializado num SVG standalone na cor `--cor-texto-2` sobre `--cor-superficie-1`, rasterizado em canvas 20/24/44 px; pixel com diferença de luminância > 0,06 (ou soma RGB > 60) conta como tinta. `furo` = pixel central sem tinta. `radiais` = número de transições tinta/vazio numa volta (360 amostras) no raio 8,9 (engrenagem) e 8,1 (sol) unidades do viewBox.

## 4 · Quadros — amostra (escuro; o JSON traz os 4 combinações por tela)

| Tela | Viewport | `.app-cab` | topBtns | gaps | título (w / scroll) | «< Mesa» (x,y,w,h) | sub-abas y | `h1` y | alvos (menor) | foco (razão) |
|---|---|---|---|---|---|---|---|---|---|---|
| mesa | 360×800 | 360×56 | 3 | 8,8 | 140 / 147 (trunca) | — | — | — | 44 | 11,05 |
| mesa | 1280×720 | 1280×56 | 3 | 8,8 | 147 / 147 | — | — | — | 44 | 11,05 |
| ajuda | 360×800 | 360×56 | 3 | 8,8 | 140 / 147 | 16,68,69,44 | — | 154 | 44 | 11,05 |
| ajuda | 1280×720 | 1280×56 | 3 | 8,8 | 147 / 147 | 200,125,69,44 | — | 211 | 44 | 11,05 |
| membros-mestre | 360×800 | 360×56 | 3 | 8,8 | 140 / 147 | 16,68,69,44 | 124 | 211 | 44 | 11,05 |
| membros-mestre | 1280×720 | 1280×56 | 3 | 8,8 | 147 / 147 | 200,125,69,44 | 181 | 268 | 44 | 11,05 |
| membros-jogador | 360×800 | 360×56 | 3 | 8,8 | 140 / 147 | 16,68,69,44 | — | 154 | 44 | 11,05 |
| membros-jogador | 1280×720 | 1280×56 | 3 | 8,8 | 147 / 147 | 200,125,69,44 | — | 211 | 44 | 11,05 |
| convites / ajustes | 360 / 1280 | idem membros-mestre | 3 | 8,8 | idem | idem | 124 / 181 | 211 / 268 | 44 | 11,05 |
| sua-conta | 360 / 1280 | — (Auth) | — | — | — | — | — | — | 44 (marca 98×44, tema 44×44) | 11,99 |
| minhas-campanhas | 360 / 1280 | — (Pub) | — | — | — | — | — | — | 44 (marca 97×44, avatar 44, tema 44) | 11,05 |
| campanha-carregando | 360 / 1280 | 360/1280×56 | 3 | 8,8 | «Campanha» (sem trunca) | — | — | — | 44 | 11,05 |

- **`aria-current`:** `?` em `ajuda`; `⚙` em `membros-mestre`, `membros-jogador`, `convites`, `ajustes`; nenhum em `mesa` e `campanha-carregando`.
- **`aria-label` do topo (campanha):** `Voltar para Campanhas` · `Mudar para o tema claro` (vira `Mudar para o tema escuro` no claro) · `Ajuda` · `Configurações da campanha`. **`title`:** `Tema escuro — toque para claro` / `Tema claro — toque para escuro`.
- **Ordem de foco (360, config.):** `Pular para o conteúdo → Voltar para Campanhas → Mudar para o tema claro → Ajuda → Configurações da campanha → Voltar para a Mesa → Membros (tab) → conteúdo…`. No 1280 as 5 abas do topo (Mesa…Biblioteca) entram antes do conteúdo (ordem atual do DOM).
- **Foco real:** `outline: 2px solid rgb(155,212,255)` (escuro) / `rgb(31,95,153)` (claro); `offset: 2px`; `:focus-visible` verdadeiro.
- **Tema (Ajuda):** clique no botão do topo → `data-tema=claro`, `#i-sol`, `aria-label=Mudar para o tema escuro`, `title=Tema claro — toque para escuro`, segmented `[false,true]`, `#tema-status=Claro selecionado — vale só neste aparelho.`, anúncio `Tema claro ativado — vale só neste aparelho.`, `localStorage.mestral.tema=claro`, foco mantido. Segmented → inverso.

## 4.1 · Faixa sticky das sub-abas e `scroll-margin-top` (REV16-03)

```json
"sticky": { "temSubabas": true, "faixaVisivel": 45, "subabasPos": "sticky",
  "360":  { "faixaTop": 12, "subabasTopCss": "0px",  "scrollMarginTop": "53px", "h1TopDepoisDoFoco": 155, "faixaBottomDepoisDoFoco": 113, "h1VisivelAbaixoDaFaixa": true },
  "1280": { "faixaTop": 0,  "subabasTopCss": "-20px", "scrollMarginTop": "53px", "h1TopDepoisDoFoco": 163, "faixaBottomDepoisDoFoco": 121, "h1VisivelAbaixoDaFaixa": true } }
```

- Medido em `membros-mestre`, `convites` e `ajustes` (idênticos), escuro; a tela é forçada a rolar 400 px com um filler temporário (removido ao fim) e o foco vai ao `h1`.
- `membros-jogador`: `{ "temSubabas": false }` (não há sub-abas; o «< Mesa» fica acima do kicker).
- `faixaTop` é a distância do topo da faixa ao topo do scroller **antes** de rolar; `faixaVisivel` é a porção visível depois de rolar (45 px nos dois viewports).
- `h1VisivelAbaixoDaFaixa: true` nos dois → o `scroll-margin-top: 53px` (`--faixa-subabas-visivel` 45 + `--esp-2` 8) faz o foco aparecer abaixo das sub-abas.

## 5 · Prints

- 36 telas: `{mesa|ajuda|membros-mestre|membros-jogador|convites|ajustes|sua-conta|minhas-campanhas|campanha-carregando}-{360|1280}--{escuro|claro}.png` — **regerados** após o REV17-01 (ícones das abas/dock/marca presentes).
- 2 do catálogo: `catalogo-icones-20-24-44.png` (C68 nos 2 temas + antes × depois) e `catalogo-estados-botao-topo.png` (C66 nos 2 temas).
- 2 do hover do «← Campanhas» (REV17-03): `hover-voltar-1280--escuro.png` e `hover-voltar-1280--claro.png` — captura do `.app-cab` com o botão em `:hover` real.
- Total: **40 prints** (`res.prints`), todos listados em `medicoes.json`.

## SOURCES (NAVEGAÇÃO)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\prints\medicoes.json` → tudo acima em bruto
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\medir.mjs` → script
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\02-analysis\05-contraste-alvos-medicoes.md` → leitura comentada
