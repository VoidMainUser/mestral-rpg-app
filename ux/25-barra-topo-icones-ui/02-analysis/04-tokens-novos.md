# 04 · Tokens — 3 novos e o que é reuso

- **Card:** IB2 · **Data:** 2026-12-31 · **Fonte:** `css\extensoes-topo.css` (bloco `:root`). **Medições:** `03-dossiers\prints\medicoes.json` → `pares` (`[V]`). **Spec:** IB1 corrigido (`24d785d`, R14b `9305ae8`).
- **Regra:** só entram tokens para valores que **não existiam** e que o IB3 vai precisar manter iguais no `ux\05`. O resto usa os tokens de «Vela e tinta» (`app\web\src\styles\ds.css`, cópia em `css\barra-topo-ui.css`).

## 1 · Tokens novos (3)

| Token | Valor | Escuro / Claro | Onde é lido | Por quê |
|---|---|---|---|---|
| `--icone-topo` | `24px` | igual nos 2 temas | `.ms-topo-btn svg { width/height: var(--icone-topo) }` | O alvo é 44 (`--alvo-min`), mas o glifo precisa de 24 px (1 unidade do `viewBox` = 1 px; traço 1,8 px real) para a engrenagem manter dentes e furo. Antes o header usava `Icon s=20` e o tema `ms-btn svg 20px`. |
| `--esp-topo` | `var(--esp-2)` (= 8 px) | igual nos 2 temas | `.app-cab__acoes { gap: var(--esp-topo) }` | **Alias semântico** de `--esp-2` (8 px), sem literal duplicado: o respiro mínimo entre os 3 alvos de 44 (IB1 §2.1: ≥ 8) ganha nome próprio para o teste de alvo não depender do espaçamento geral (REV17-06). |
| `--faixa-subabas-visivel` | `45px` | igual nos 2 temas | `.app-corpo h1[tabindex="-1"], .ap-kicker, .cab-tela { scroll-margin-top: calc(var(--faixa-subabas-visivel) + var(--esp-2)) }` → **53 px** | Altura **visível** da faixa sticky das sub-abas medida nos dois viewports (360: `top:0`; 1280: `top:-20px` sobre o padding-top de 20 px) — REV16-03/TO-18. `45 + 8` cobre a faixa + anel de foco (2 + 2) + folga; nunca presumir 0. |

Nenhum token de **cor** novo: o cabeçalho, o botão, o estado atual e o foco usam os tokens semânticos existentes nos dois temas.

**Geometria da barra do destino atual:** `16×3 px`, `bottom: 4px`, raio `2` (`css\extensoes-topo.css`) é **geometria fixa e não tokenizada** — registrada em D-IB2-04 (`06-decisoes-e-divergencias.md`), não é um 4º token.

## 2 · Reuso (sem token novo) e onde

| Token | Uso na barra de topo | Escuro | Claro |
|---|---|---|---|
| `--alvo-min` | lado do `.ms-topo-btn` e do `← Campanhas` (44) | 44 px | 44 px |
| `--altura-cabecalho` | altura do `.app-cab` (56) | 56 px | 56 px |
| `--raio-md` | raio do botão de topo (10) | 10 px | 10 px |
| `--cor-superficie-1` | fundo do cabeçalho | `#1c1915` | `#faf5e9` |
| `--cor-texto-2` | ícone em repouso, papel (`small`), texto do «< Mesa» | `#c4b79e` | `#473d2e` |
| `--cor-texto` | ícone em hover/pressionado, texto do ← Campanhas, papel em hover | `#f2e8d5` | `#1f180e` |
| `--cor-superficie-2` | fundo em hover | `#26221c` | `#fffcf4` |
| `--cor-superficie-3` | fundo em pressionado | `#332d24` | `#e4d9c1` |
| `--cor-linha-forte` | borda em hover, borda inferior do header | `#7d6f58` | `#8a7a5f` |
| `--cor-foco` | anel 2 px + offset 2 px (`:focus-visible`) | `#9bd4ff` | `#1f5f99` |
| `--cor-primaria` | ícone e borda do destino atual; barra 16×3 (`currentColor`) | `#f0b24a` | `#82540a` |
| `--cor-primaria-suave` | fundo do destino atual | `#3a2f1c` | `#f7e7c2` |
| `--cor-primaria-hover` | borda/ícone do atual em hover | `#f7c468` | `#6c4505` |
| `--dur-rapida` / `--ease-padrao` | transição de cor/borda (120 ms) | — | — |

## 3 · Pares medidos (`[V]`, WCAG 2.x — piso 3:1 para UI, 4,5:1 para texto)

| Par | Escuro | Claro | Limite | Situação |
|---|---|---|---|---|
| Texto/ícone em repouso (`--cor-texto-2` × cabeçalho `--cor-superficie-1`) | **8,85** | **9,77** | 3 / 4,5 | ok |
| Ícone em hover (`--cor-texto` × `--cor-superficie-2`) | **13,01** | **17,14** | 3 | ok |
| Borda em hover (`--cor-linha-forte` × `--cor-superficie-2`) | **3,23** | **4,07** | 3 | ok (só decoração de hover; o ícone carrega o estado) |
| Ícone em pressionado (`--cor-texto` × `--cor-superficie-3`) | **11,21** | **12,54** | 3 | ok (REV17-04 — par medido e gravado em `pares`) |
| Borda em pressionado (`--cor-texto-2` × `--cor-superficie-3`) | **6,89** | **7,59** | 3 | ok |
| Destino atual: ícone (`--cor-primaria` × `--cor-primaria-suave`) | **6,97** | **5,33** | 3 | ok |
| Destino atual: borda (`--cor-primaria` × `--cor-superficie-1`) | **9,32** | **5,99** | 3 | ok |
| Anel de foco (`--cor-foco` × cabeçalho) | **11,05** | **6,12** | 3 | ok |
| Anel de foco (`--cor-foco` × `--cor-fundo`) | **11,99** | **5,22** | 3 | ok |
| «< Mesa» (`--cor-texto-2` × `--cor-fundo`) | **9,60** | **8,34** | 4,5 | ok |
| Papel no cabeçalho (`--cor-texto-2` × `--cor-superficie-1`) | **8,85** | **9,77** | 4,5 | ok |

**Menor razão de UI/ícone nos 2 temas:** **5,33:1** (destino atual no claro). **Menor texto:** **8,34:1** («< Mesa» no claro). **Menor anel de foco:** **5,22:1** (claro, contra o fundo). **0 falhas.**

## 4 · O que o IB3 leva para o `ux\05`

1. O bloco `:root { --icone-topo: 24px; --esp-topo: var(--esp-2); --faixa-subabas-visivel: 45px; }` e as regras de `.ms-topo-btn` (C66), `.app-cab__acoes` (C67), `.voltar-mesa` + `scroll-margin-top` do `h1`/kicker (C69), e `.pub-tema` (C70) de `css\extensoes-topo.css`.
2. A tabela de **5 estados** (+ desabilitado inexistente) de C66 com as razões acima (não só «ok»).
3. A nota de que a **cor** do cabeçalho continua `--cor-superficie-1` (não foi criado `--cor-topo-*`).
4. A nota de que a geometria da barra do destino atual (16×3, `bottom: 4px`, raio 2) é **fixa, não tokenizada** (D-IB2-04); `--esp-topo` é alias de `--esp-2` (sem literal duplicado).

## SOURCES (NAVEGAÇÃO)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\css\extensoes-topo.css` → bloco `:root` + todas as regras do delta
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\prints\medicoes.json` → `pares`, `cores`
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\index.html` → tokens originais de «Vela e tinta» (não alterado)
