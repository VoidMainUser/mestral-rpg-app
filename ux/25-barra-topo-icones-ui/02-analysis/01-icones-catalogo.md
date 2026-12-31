# 01 · C68 — Catálogo dos ícones do topo (`#i-engrenagem`, `#i-sol`, `#i-lua`, `#i-ajuda`, `#i-seta-esquerda`)

- **Card:** IB2 · **Data:** 2026-12-31 · **Contrato de comportamento:** `ux\24-barra-topo-icones\02-taxonomia-e-barra-padrao.md` §1 (DT-01) — este doc é a **forma**.
- **Fonte:** `03-dossiers\gerar_icones.py` → `03-dossiers\sprite-topo.svg` → `<symbol>` em `index.html`/`telas\*.html`.
- **Formato:** `#i-…`, `viewBox="0 0 24 24"`, usado por `Icon` (`.ms-icone`: `fill:none; stroke:currentColor; stroke-width:1.8; linecap/linejoin round`). Símbolos **decorativos**: `aria-hidden="true" focusable="false"` (`ui.jsx:4–9`).
- **Medições:** `03-dossiers\prints\medicoes.json` → `icones`, `iou` (`[V]`); teste com 5 pessoas (`MED-5S`, TO-01/02) = `[NV]`.

## 1 · Resumo do catálogo

| Símbolo | Papel | Estado | Construção | Tamanho de uso |
|---|---|---|---|---|
| `#i-engrenagem` | Configurações da campanha (`⚙`) | **REFEITO** | Coroa de **8 dentes trapezoidais ligados ao corpo** (r ext. 10,15 · raiz 7,6) + **furo central** (r 2,85), **cheia** (`fill="currentColor"`), sem raios | 24 px no botão (alvo 44) |
| `#i-sol` | Tema claro ativo | **REFEITO** | **Disco cheio** (r 4,2) + **8 raios curtos soltos** (r 7,1→9,6, traço 2, ponta redonda), sem furo | 24 px no botão · 18 px no segmented da Ajuda |
| `#i-lua` | Tema escuro ativo (padrão) | **REFEITO** | **Crescente cheia** (arco ext. r 8,4 · recorte r 6,9) | 24 px no botão · 18 px no segmented |
| `#i-ajuda` | Ajuda (`?`) | **AJUSTADO** | Anel r 9,4 com traço **1,6** (mais fino) + gancho do `?` ~12 % maior + **ponto redondo cheio** (r 1) | 24 px |
| `#i-seta-esquerda` | Voltar («< Mesa», `VoltarLink`, `← Campanhas`) | **MANTIDO** | Chevron `M15 6l-6 6 6 6` | 18 px no `.voltar-link` · 20 px no `← Campanhas` |

**Por que a engrenagem mudou de gramática.** O `#i-engrenagem` antigo (`index.html:63`) era `círculo r=4 + 8 raios` — a mesma composição do `#i-sol` (`:69`, diferia só no comprimento dos traços). O novo usa a gramática oposta: **massa contínua com dentes + furo**, sem nenhum traço radial solto. O sol continua radial, mas com **raios destacados do disco**. É a diferença «dente ligado + furo» × «raio solto + sem furo» que sobrevive a 20 px.

## 2 · Prova geométrica e de tinta (`[V]`, máscara rasterizada 24/20/44 px)

| Ícone | Cobertura 44 px | Cobertura 24 px | Cobertura 20 px | Centro é furo? (24) | Elementos radiais (24) | Contraste escuro | Contraste claro |
|---|---|---|---|---|---|---|---|
| `#i-engrenagem` | 43,2 % | 44,1 % | 46,5 % | **sim** | **18** (8 dentes, com o furo) | 8,85:1 | 9,77:1 |
| `#i-sol` | 25,2 % | 25,0 % | 30,0 % | **não** (disco) | **16** (8 raios) | 8,85:1 | 9,77:1 |
| `#i-lua` | 11,7 % | 14,2 % | 15,0 % | sim (vazio do lado raso) | — | 8,85:1 | 9,77:1 |
| `#i-ajuda` | 28,8 % | 31,3 % | 34,0 % | não (traço do gancho) | — | 8,85:1 | 9,77:1 |
| `#i-seta-esquerda` | 7,3 % | 6,9 % | 7,8 % | sim | — | 8,85:1 | 9,77:1 |

- **IoU das máscaras engrenagem × sol** (mesma caixa, mesma cor): **0,432 em 24 px** e **0,530 em 20 px**. Os dois dividem o ritmo radial de 8 elementos; o que os separa é a construção (massa 44 % × raios 25 %, furo × disco). O IoU **não é** prova de reconhecimento — é o número que acompanha o par; o teste humano é MED-5S (`[NV]`, TO-01/02).
- **Contraste** = cor do ícone em repouso (`--cor-texto-2`) sobre o fundo do cabeçalho (`--cor-superficie-1`): **8,85:1** (escuro) / **9,77:1** (claro) — acima de 3:1 (ícone gráfico) e de 4,5:1 (texto).
- **Piso de tamanho:** 24 px é o tamanho de uso; 20 px foi medido como piso (o glifo não desaparece). Em **24 px** os **8 dentes** da engrenagem leem-se (vale visível ~1 px). Em **20 px** o vale ideal cai a **1,77 px** e o anti-aliasing fecha as diagonais: ficam o **furo + 4 dentes cardeais nítidos + 4 pontas** diagonais (a engrenagem continua distinta do sol). **16 px não é suportado** — o sistema não pede 16 px no topo.

## 3 · Fontes SVG (copiar literal para `app\web\index.html`)

```html
<symbol id="i-engrenagem" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" fill-rule="evenodd" d="M10.1 4.64 L10.41 1.97 A10.15 10.15 0 0 1 13.59 1.97 L13.9 4.64 A7.6 7.6 0 0 1 15.86 5.45 L17.97 3.79 A10.15 10.15 0 0 1 20.21 6.03 L18.55 8.14 A7.6 7.6 0 0 1 19.36 10.1 L22.03 10.41 A10.15 10.15 0 0 1 22.03 13.59 L19.36 13.9 A7.6 7.6 0 0 1 18.55 15.86 L20.21 17.97 A10.15 10.15 0 0 1 17.97 20.21 L15.86 18.55 A7.6 7.6 0 0 1 13.9 19.36 L13.59 22.03 A10.15 10.15 0 0 1 10.41 22.03 L10.1 19.36 A7.6 7.6 0 0 1 8.14 18.55 L6.03 20.21 A10.15 10.15 0 0 1 3.79 17.97 L5.45 15.86 A7.6 7.6 0 0 1 4.64 13.9 L1.97 13.59 A10.15 10.15 0 0 1 1.97 10.41 L4.64 10.1 A7.6 7.6 0 0 1 5.45 8.14 L3.79 6.03 A10.15 10.15 0 0 1 6.03 3.79 L8.14 5.45 A7.6 7.6 0 0 1 10.1 4.64 Z M9.15 12 a2.85 2.85 0 1 0 5.7 0 a2.85 2.85 0 1 0 -5.7 0 Z"/></symbol>
<symbol id="i-sol" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2" fill="currentColor" stroke="none"/><path stroke-width="2" d="M12 2.4v2.5M12 19.1v2.5M2.4 12h2.5M19.1 12h2.5M5.2 5.2l1.8 1.8M17 17l1.8 1.8M18.8 5.2L17 7M7 17l-1.8 1.8"/></symbol>
<symbol id="i-lua" viewBox="0 0 24 24"><path d="M20.4 14.8A8.4 8.4 0 1 1 9.2 3.6 6.9 6.9 0 0 0 20.4 14.8Z" fill="currentColor" stroke="none"/></symbol>
<symbol id="i-ajuda" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.4" stroke-width="1.6"/><path d="M8.7 9.3a3.35 3.35 0 1 1 4.75 3c-.95.4-1.5 1.1-1.5 2.1v.45"/><circle cx="12" cy="17.35" r="1" fill="currentColor" stroke="none"/></symbol>
<symbol id="i-seta-esquerda" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></symbol>
```

**Regras de implementação (IB4):**
1. `fill="currentColor" stroke="none"` nos caminhos **cheios** (engrenagem, disco do sol, crescente, ponto do `?`) — vencem por atributo a herança `fill:none` de `.ms-icone`. Os traços (raios do sol, anel e gancho do `?`, seta) continuam herdando `stroke: currentColor; stroke-width: 1.8` (o `stroke-width="2"` dos raios e `1.6` do anel são atributos locais e vencem a herança).
2. **Não** colocar `fill`/`stroke` no `<use>`/`<svg>` externo — o tema troca a cor por `color` (`.ms-topo-btn{color:…}`); `currentColor` resolve no contexto do `<use>`.
3. Não usar `#i-sol`/`#i-lua` fora do botão de tema e do segmented «Aparência»; não usar `#i-engrenagem` fora do `⚙` (DT-01).
4. O glifo do botão é **24 px** (`--icone-topo`), não 20: no grid de 24 unidades, 1 unidade = 1 px (traço 1,8 px real; os 8 dentes leem-se a 24 px; a 20 px ficam o furo + 4 dentes cardeais + 4 pontas — ver §2).

## 4 · Por que cheio (e não contorno do DS)

O DS é de traço (`stroke-width 1.8`). A alternativa em contorno (8 dentes + furo em traço, candidato `engout` de `gerar_icones.py`) foi avaliada em 20 px: o contorno + 8 dentes + furo vira serrilhado e lê como «sol contornado»; em 24 px já compete com o sol. A versão cheia mantém a massa e o furo (e o print 1:1 está em `03-dossiers\prints\catalogo-icones-20-24-44.png`). Decisão **D-IB2-02**: engrenagem, sol e lua são **cheios** (par coerente de tema); `?` e seta continuam em traço por serem formas abertas e legíveis. A exceção fica registrada para o IB3 levar em `ux\05`.

## SOURCES (NAVEGAÇÃO)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\gerar_icones.py` → gerador determinístico dos caminhos (parâmetros de dentes, raio, furo)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\sprite-topo.svg` → os 5 `<symbol>` prontos
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\prints\medicoes.json` → `icones` e `iou`
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\prints\catalogo-icones-20-24-44.png` → print 1:1 dos 5 ícones em 44/24/20 px, nos 2 temas, com antes × depois
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\02-taxonomia-e-barra-padrao.md` → contrato da taxonomia (DT-01)
