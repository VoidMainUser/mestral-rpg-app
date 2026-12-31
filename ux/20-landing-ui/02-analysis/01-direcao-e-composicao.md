# 20 · UI · 01 · Direção visual e composição (superfície Decide/Learn)

- **Card:** H2 · **Data:** 2026-12-30 · **Lê antes:** H1 `ux\19-landing\02-analysis\04` §1–2 (estrutura ASCII, ~5 s), `03` §1 (copy literal); DS `ux\05` §1 (direção «Vela e tinta»); `ADR-0006` / `ADR-0009`.
- **Convenção:** `[V]` medido neste pacote (`03-dossiers\prints\medicoes.json`); `[D]` decisão desta camada (LD-nn); `[NV]` não verificado.

## 1 · A superfície antes dos tokens [D]

**Superfície: Decide/Learn** (a única das sete em que o herói é a composição correta). O usuário precisa decidir em ~5 s: *«é uma mesa de D&D 5e 2024 ao vivo, no celular — e posso criar conta ou entrar»* (H1 `04` §1). Disso saem as regras que a composição obedece:

- **Uma ideia por seção** — herói (a proposta) → prova (a mesa por dentro) → 4 blocos (o que tem) → fecho (decidir agora).
- **Um `h1`** («Mestral RPG») e **dois destinos** (`/criar-conta`, `/entrar`). Nenhuma terceira ação no herói («Saiba mais», âncora de prova, etc.).
- **Texto à esquerda**, alinhado à régua da coluna — nada de pilha centralizada. Só o **boot** é centrado (é o splash do C23, não o herói).
- **Vela e tinta:** tinta quente escura é o padrão (`--cor-fundo #12100d`), âmbar de chama como **única** cor de ação (`--cor-primaria`), serifa de livro nos títulos (`--fonte-titulo`), sans do sistema em UI (`--fonte-ui`), mono nos dados (`--fonte-dado`). No claro, «papel ao sol»: `--cor-fundo #ece3d0`, âmbar fundo `#82540a` como ação (o âmbar de chama não passa AA como texto sobre papel).

## 2 · Decisões visuais LD-01…LD-10 [D]

| # | Decisão | Regra que sai daqui | Por quê / evidência |
|---|---|---|---|
| LD-01 | **Prova ilustrativa, não captura** | A seção «A mesa por dentro» existe com 2 figuras de **exemplo** rotuladas «Exemplo ilustrativo · mesa» e «· ficha»; arte do DS (C9/C11/C13) + ficha F1 do `ux/06` (Lira). H3/U5 troca por captura real ou remove (LA-10). | Card H2 pede mocks ilustrativos; H1 `08` §1 proíbe fingir de captura. Entrega dupla → `07` §1 (P0). |
| LD-02 | **1280: herói em 2 colunas** | Esquerda = kicker+h1+frase+CTAs+convite; direita = **prancha** (`#i-dado` 184 px, decorativo, `--cor-superficie-1`, filete, raio `--raio-lg`, `--sombra-2`). Prova na seção seguinte e **na dobra** (`prova_fim` 682 px `[V]`). | H1 `04` §2.2 deixa «prancha ou prova» na coluna direita; escolhemos prancha para não duplicar a figura Mesa da prova e manter a marca presente. |
| LD-03 | **Dois símbolos no máximo** | Cabeçalho 24 px + herói 40 px (360) ou prancha 184 px (≥ 720; o 40 some). Mesmo `#i-dado` (`ux\12`); nenhum símbolo novo. | «A marca nunca aparece 2×» do Auth v2 (`ux\14` §1), adaptado: cabeçalho + 1 ocorrência no herói. |
| LD-04 | **Breakpoint 720 px via `@container`** | `.ms-land { container-type: inline-size }`; `@container (min-width: 720px)`. Nunca `@media` dentro dos quadros (o quadro 360/1280 tem largura própria). `@media` só nas amostras (a viewport é a tela). | `ux\18`/`claude-design` pitfall: `@media` lê a janela e faria o quadro 360 renderizar o layout de 1280. |
| LD-05 | **Blocos sem ícone-topper** | 4 `<article class="ms-land-bloco">`: `01…04` mono âmbar (`aria-hidden`), filete no topo, `h3` serif 20 px, texto 15 px `--cor-texto-2`, `max-width 52ch`, `text-wrap: pretty`. 360: empilhado; ≥ 720: grade 2×2, coluna `--esp-9` (48). | Evita o tell «4 cartões iguais com ícone»; o texto é literal do H1 `03` §1.3 (sem reescrita). |
| LD-06 | **Fecho = banda, não cartão repetido** | `.ms-land-fecho` = banda de `--cor-superficie-1` com filete e `--raio-lg`; `h2` «Comece a sua mesa»; a **mesma** dupla de CTAs (Criar conta primário 48 · Entrar secundário 48). Em ≥ 720: linha (título à esquerda, botões à direita). | H1 `03` §1.4. Banda diferencia do herói (não é «2 heróis»). |
| LD-07 | **Faixa de estado é `role="status"`** | `<div class="ms-land-faixa">` com ícone `aria-hidden` + `<p class="ms-land-faixa__texto" role="status">` + (erro) `[Tentar de novo]` 48 irmão. Offline: `--cor-info-fundo`/`--cor-info-borda`; erro: `--cor-erro-fundo`/`--cor-erro-borda`. | H1 `04` §4: erro de boot é status, não `alert`; a live region é a mensagem (o botão não é anunciado junto). `alert = 0` medido `[V]`. |
| LD-08 | **Sem autofocus; foco inicial = body** | `h1 tabindex="-1"` só para foco programático (não mostra anel); `main#conteudo tabindex="-1"` (`:focus{outline:none}`) é o alvo do skip-link. Ordem de Tab = H1 `04` §3.1 `[V]`. | H1 `04` §3.1; U1 pediu para não abrir teclado antes do conteúdo. |
| LD-09 | **Movimento: uma entrada só** | Herói (`.ms-land-hero__marca`) e prancha sobem 8 px com fade em `--dur-lenta` (280 ms, `--ease-saida`, atraso 60 ms na prancha); boot usa `ms-land-boot-marca` (escala .97→1 + fade). `prefers-reduced-motion: reduce` → `animation: none` (e o bloco global do `auth-ui.css` zera durações). | `[V]` `rm_animation = "none"`; nenhum loop, parallax ou dado 3D. |
| LD-10 | **Rodapé: âmbar sublinhado + crédito em texto-2** | `<nav aria-label="Legal">` com 3 links (`min-height 44`, sublinhado permanente, `--cor-primaria`, hover `--cor-primaria-hover` + `--cor-superficie-1`) + crédito em `--cor-texto-2` (não `texto-3`), 1 linha em ≥ 720 (`max-width: none`). | H1 `04` §6: `texto-3` sobre S1 é o par mais apertado do DS — não usado no crédito. |

## 3 · Composição 360×800 (ordem vertical) [V]

```
0    ┌──────────────────────────────────────────┐
     │ ◈ Mestral                      [tema 44] │ 56   .ms-land-topo  (marca 98×44, tema 44×44)
     │ (faixa de estado, se houver: role=status)│      .ms-land-faixa (LN-03 / LN-04)
     │ D&D 5e 2024 · SRD 5.2.1                  │ 72   kicker (âmbar, 12/600, sem uppercase)
     │ ◈  Mestral RPG                           │ 102  h1: símbolo 40 + 34px serif (marca 40, h1 36)
     │ A mesa do seu grupo de D&D 5e 2024, ao   │ 158  frase 16px/1.55 (3 linhas, 74 px)
     │ vivo no celular: chat e rolagem em       │
     │ tempo real, fichas que se calculam…      │
     │ [            Criar conta            ]    │ 244  CTA primário 48, bloco (largura 100%)
     │ [              Entrar              ]    │ 304  CTA secundário 48, bloco
     │ Recebeu um convite? Abra o link que…     │ 364  .ms-land-convite 13px (2 linhas)
     ├──────────────────────────────────────────┤ 427  herói termina (< 800 ✓)
     │ A mesa por dentro                        │ 459  h2 26px serif (seção: 24 de respiro)
     │ ┌ Exemplo ilustrativo · mesa ─────────┐  │ 498  arte 1 (C9+C11+C13, 256 px)
     │ └──────────────────────────────────────┘ │
     │ Mesa: chat e rolagem ao vivo.           │ legenda 13px texto-2
     │ ┌ Exemplo ilustrativo · ficha ────────┐  │  arte 2 (ficha F1, 256 px)
     │ └──────────────────────────────────────┘ │
     │ Ficha: CA, PV e perícias calculados.     │
     │ O que tem na mesa                        │ 4 blocos 01–04 (filete no topo, empilhados)
     │ Comece a sua mesa   [banda S1]           │ 2011  fecho (208 px)
     │ Licença e créditos · Privacidade · Termos│ 2272  rodapé (144 px)
     │ Mestral RPG · D&D 5e 2024 (SRD 5.2.1…)   │
                                                │ 2395 altura real
```

## 4 · Composição 1280×720 [V]

```
0    ┌──────────────────────────────────────────────────────────────────────────────┐
     │ ◈ Mestral                                                          [tema]    │ 56
     │                                                                ┌──────────┐  │
     │ D&D 5e 2024 · SRD 5.2.1                                        │          │  │
     │ Mestral RPG              ← 56 px serif (h1 57)                 │   ◈ 184  │  │
     │ A mesa do seu grupo de D&D 5e 2024, ao vivo no celular:       │ (prancha │  │ 234
     │ chat e rolagem em tempo real, fichas que se calculam…         │ S1+sombra)│  │
     │ [ Criar conta ]  [ Entrar ]  48/48 em linha (min-width 172)    │          │  │
     │ Recebeu um convite? Abra o link que chegou no seu e-mail.      └──────────┘  │
     ├──────────────────────────────────────────────────────────────────────────────┤ 341
     │ A mesa por dentro                                                            │ 341+
     │ ┌ Exemplo ilustrativo · mesa ──────┐  ┌ Exemplo ilustrativo · ficha ─────┐  │ 398
     │ │ Léo 20:41 … Rafa 1d20+5→19       │  │ Lira · PV 9/12 CA 16 +2 11      │  │ 256
     │ └──────────────────────────────────┘  │ Atletismo +5 · Percepção +1     │  │
     │ Mesa: chat e rolagem ao vivo.         └─────────────────────────────────┘  │ 662
     │ Ficha: CA, PV e perícias calculados.                                       │ 682 (≤ 720 ✓)
     │                                                                             │
     │ (O que tem na mesa começa em ≈ 722 — abaixo da dobra; padding-top 40)      │
     │ 2×2 blocos (1141 →) · fecho em linha · rodapé (1 linha de crédito)         │ 1388 altura real
```

**Contrato da dobra — cumprido** `[V]`:

| Contrato (H1 `04` §2.2) | Medido (escuro) | Veredito |
|---|---|---|
| 360: herói inteiro acima de 800 | `hero_fim` 427 | ✓ |
| 360: topo de [Criar conta] < 400 | 244 | ✓ |
| 360: topo de [Entrar] < 560 | 304 | ✓ |
| 1280: herói inteiro e a prova sem rolagem | `hero_fim` 341 · `prova_fim` 682 | ✓ |
| `scrollWidth <= innerWidth` nos dois | 0 overflow (24 quadros + amostras) | ✓ |
| 1280: CTA primário sempre visível | 245 (228 no LN-03 / 318 no LN-04 / 318 no LN-04 1280) | ✓ |

## 5 · Auto-auditoria «slop diagnostic» [D]

**Score final: 0/10 tells** — 1 gradiente tech: não (tinta chapada; âmbar só como ação) · 2 hue tech padrão: não (âmbar de chama do DS) · 3 grade de 3 cartões iguais: não (4 blocos em lista editorial numerada com filete) · 4 filete-accent em cartão como decoração: não — o `border-left 3px` só aparece dentro das artes ilustrativas e é o literal do DS (C9/C11, cor por participante) · 5 blur sem elevação: não (elevação = `--sombra-1/2`) · 6 stat-monumento: não (1.326 fica dentro da frase) · 7 ícone-topper em cada título: não · 8 pilha centralizada: não (só o boot é centrado — splash do C23) · 9 tipo default: não (serifa de livro + sans do sistema, do DS) · 10 superfície errada: não (Decide/Learn).

**Correções que saíram da inspeção dos prints** (não são tells; são acabamento):
1. o ícone do dado antes de «Rafa» herdava `fill` preto (faltava `stroke: currentColor` no `.ms-land-prova__icone` e no `.ms-land-faixa__icone`) → corrigido, visível `[V]` no print.
2. prancha 232 → 200 → **184 px** (em duas passadas) para não competir com o h1 e o CTA primário.
3. frase a 17 px dava 4 linhas em 360 com `&nbsp;` → **`--land-hero-frase-sm: 16px`** → 3 linhas limpas (`A mesa do seu grupo de D&D 5e 2024,` / `ao vivo no celular: chat e rolagem em` / `tempo real, fichas que se calculam sozinhas.`).
4. `&nbsp;` em «ao vivo», «tempo real», «de novo», «no seu e-mail», «Não afiliado», «Wizards of the Coast» (mesma copy, sem quebras ruins).
5. crédito em 1 linha em ≥ 720 (`max-width: none`); `text-wrap: pretty` nos blocos/crédito/faixa.
6. em 1280 o `h2` «O que tem na mesa» começa em ≈ 722 (padding-top 40) — a dobra fecha limpa nas legendas da prova, sem título cortado.

## 6 · O que a direção recusa [D]

- **Gradiente/brilho animado atrás do herói** — «Vela e tinta» é tinta chapada; gradiente vira tell e tira foco do primário.
- **Glassmorphism / blur** — a elevação do DS é opaca (`--sombra-1/2/3`); a prancha é S1 + filete.
- **Herói centralizado em pilha** — frase+botões à esquerda, alinhados à coluna.
- **Ícone-topper em cada bloco** — mono 01–04 + filete dão ordem.
- **Número-monumento** — 1.326 fica na frase do bloco 03.
- **Terceira ação no herói** — linha do convite é texto, sem link (H1 `03` §1.2).
- **`role="alert"` no erro de boot** — é status (LD-07).

## SOURCES (NAVEGAÇÃO — CAMADA 3)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\prints\medicoes.json` → números brutos (dobra, contraste, alvos, foco)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\medicoes-landing-ui.md` → saída comentada
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\prints\ln-01-1280-escuro.png` → dobra 1280 escura (prancha 184, prova na dobra)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\prints\ln-01-360-escuro.png` → dobra 360 escura
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\07-divergencias-e-decisoes.md` → LD-01 detalhada e ajustes sobre H1/DS
