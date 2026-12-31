# 20 · UI · 03 · Tokens — 9 novos (medidas) + 110 herdados, nenhuma cor nova

- **Card:** H2 · **Data:** 2026-12-30 · **Lê antes:** DS `ux\05-design-system\index.html` `:29-200` (110 tokens no `:root` + sobrescrita no claro), `ux\14-auth-ui\css\auth-ui.css` (fonte base), `ux\19-landing\02-analysis\04` §6 (só tokens, nenhum hex novo).
- **Convenção:** `[V]` medido; `[D]` decisão H2.

## 1 · Tokens novos (9) — bloco `:root` em `css\extensoes-landing.css`

Só **medidas em px**: coluna, escala do `h1`/frase, símbolo, alturas mínimas. **Nenhum token de cor**; nenhum deles tem sobrescrita no claro (são tamanhos).

| Token | Valor | Onde é consumido | Por quê |
|---|---|---|---|
| `--largura-landing` | `1120px` | `.ms-land-conteudo` (≥ 720: coluna com padding 24 → 1072 útil) | H1 `04` §6: «largura da coluna da landing» é medida nova → token nomeado |
| `--land-hero-titulo-sm` | `34px` | `.ms-land-hero__titulo` (360) | igual a `--t-3xl` (34) — o `h1` é o display do 360 |
| `--land-hero-titulo-lg` | `56px` | `.ms-land-hero__titulo` (≥ 720) | o DS para em `--t-3xl` 34; o herói de 1280 precisa de um display (≈ 1,65×) |
| `--land-hero-frase-sm` | `16px` | `.ms-land-hero__frase` (360) | 17 px (`--t-lg`) com os `&nbsp;` dava 4 linhas; 16 px dá 3 linhas limpas `[V]` (74 px de altura) |
| `--land-hero-frase-lg` | `20px` | `.ms-land-hero__frase` (≥ 720) | = `--t-xl`; 2 linhas com `max-width: 60ch` `[V]` (62 px) |
| `--land-simbolo-hero-sm` | `40px` | `.ms-land-hero__simbolo` (360) | símbolo ao lado do `h1` (o DS não tem medida de símbolo fora do splash 96) |
| `--land-simbolo-prancha` | `184px` | `.ms-land-prancha__simbolo` (≥ 720) | prancha: 232 → 200 → **184** em duas passadas, para não competir com h1/CTA (ver `01` §5 e `07` §3) |
| `--land-prancha-min` | `216px` | `.ms-land-hero__prancha` (≥ 720) | 184 + 2×16 (`--esp-4`) de respiro interno; `box-sizing: border-box` |
| `--land-prova-alt` | `212px` | `.ms-land-prova__art` | alinha as duas artes (mesma altura mínima) sem forçar altura fixa |

**Medidas literais no CSS** (não tokenizadas, porque são uma ocorrência só e o DS também não tokeniza): `min-height` do cabeçalho (usa `--altura-cabecalho` 56), alturas de alvo (`--alvo-min` 44, `--alvo-campo`/`--48` 48), `min-width: 172px` dos CTAs em linha, `max-width` de leitura (`40ch`/`60ch` frase, `42ch` convite, `52ch` bloco, `68ch`/`none` crédito), `font-size: 11px` dos rótulos mono (`prova__rot`, `ficha__dado dt`, `ficha__pericias em`), `font-size: 12px` da hora do `ms-evento__hora` (literal do DS).

## 2 · Tokens herdados (110) — fonte base `ux\14-auth-ui\css\auth-ui.css`

- `css\landing-ui.css` = **[1]** `auth-ui.css` literal (110 tokens: 100 do DS + 10 do Auth v2 + 1 da exclusão de conta + 1 do convite, + C1/C2/C17/C18/C23/C24–C32) + **[2]** `extensoes-landing.css` (9 tokens + C9/C11/C13 + C51–C58).
- **Escuro = `:root`; claro = `html[data-tema="claro"], [data-tema="claro"]`** (os **mesmos nomes**; nada duplicado). Nos quadros do catálogo o `data-tema` vive em `.ms-land`/`.ms-land-boot`; nas amostras, em `<html>`.
- Tokens que a landing usa e que são do DS (não novos): `--cor-fundo`, `--cor-superficie-1/2`, `--cor-linha`, `--cor-borda-campo`, `--cor-texto`, `--cor-texto-2` (e `--cor-texto-3` só herdado no `ms-evento__hora`), `--cor-primaria` + hover/pressionada, `--cor-texto-sobre-primaria`, `--cor-foco`, `--cor-info*`, `--cor-erro*`, `--cor-participante-2/6` (exclusivo da arte do DS), `--fonte-titulo`/`--fonte-ui`/`--fonte-dado`, `--t-*`, `--lh-*`, `--peso-*`, `--esp-*`, `--raio-*`, `--sombra-1/2`, `--dur-*`, `--ease-*`, `--alvo-min`, `--altura-cabecalho`, `--splash-simbolo` (96, no boot via `.ms-marca`).
- **Nenhum hex/oklch fora dos blocos de token** no delta (`extensoes-landing.css`); zero CDN, zero fonte externa, sprite `#i-dado` etc. inline (mesmo SVG do DS/Auth).

## 3 · O que não mudou no DS

`ux\05-design-system\index.html` **não foi editado** (fronteira do card: só `ux\20-landing-ui\`). Os 9 tokens novos ficam registrados aqui e no catálogo (§3); se H3 registrar no DS, copiar o bloco `:root` do topo de `extensoes-landing.css` (9 linhas) e a linha do README. **Nenhum token existente foi alterado.**

## SOURCES (NAVEGAÇÃO — CAMADA 3)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\css\extensoes-landing.css` → bloco `:root` com os 9 tokens (linhas 19–32)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\css\landing-ui.css` → fonte única (auth-ui.css literal + delta)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\prints\medicoes.json` → pares de token medidos (21) nos 2 temas
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\01-direcao-e-composicao.md` → por que 184 px, 16 px, 60ch
