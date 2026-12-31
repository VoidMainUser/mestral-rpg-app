# 20 · UI · 01 · Direção visual e composição (superfície Decide/Learn)

- **Card:** H2 · FIX4 (ajustes R3) · **Data:** 2026-12-30 · **Lê antes:** H1 `ux\19-landing\02-analysis\04` §1–2 (estrutura ASCII, ~5 s), `03` §1 (copy literal); DS `ux\05` §1 (direção «Vela e tinta»); `ADR-0006` / `ADR-0009`.
- **Convenção:** `[V]` medido neste pacote (`03-dossiers\prints\medicoes.json`); `[D]` decisão desta camada (LD-nn); `[NV]` não verificado.

## 1 · A superfície antes dos tokens [D]

**Superfície: Decide/Learn** (a única das sete em que o herói é a composição correta). O usuário precisa decidir em ~5 s: *«é uma mesa de D&D 5e 2024 no celular — e posso criar conta ou entrar»* (H1 `04` §1). Disso saem as regras que a composição obedece:

- **Uma ideia por seção** — herói (a proposta) → 4 blocos (o que tem) → fecho (decidir agora). A seção «A mesa por dentro» **não existe** sem captura real (LA-10; REV4-03).
- **Um `h1`** («Mestral RPG») e **dois destinos** (`/criar-conta`, `/entrar`). Nenhuma terceira ação no herói («Saiba mais», âncora de prova, etc.).
- **Texto à esquerda**, alinhado à régua da coluna — nada de pilha centralizada. Só o **boot LN-02** é centrado — e ele **não é o splash C23** (contrato em `04-telas` §1.1).
- **Vela e tinta:** tinta quente escura é o padrão (`--cor-fundo #12100d`), âmbar de chama como **única** cor de ação (`--cor-primaria`), serifa de livro nos títulos (`--fonte-titulo`), sans do sistema em UI (`--fonte-ui`), mono nos dados (`--fonte-dado`). No claro, «papel ao sol»: `--cor-fundo #ece3d0`, âmbar fundo `#82540a` como ação (o âmbar de chama não passa AA como texto sobre papel).

## 2 · Decisões visuais LD-01…LD-10 [D]

| # | Decisão | Regra que sai daqui | Por quê / evidência |
|---|---|---|---|
| LD-01 | **Prova só com captura real (LA-10 P0)** | Sem captura real da Mesa e da Ficha (360×800) a seção «A mesa por dentro» **não existe**: zero `<figure>`/`<img>`, zero placeholder e nenhum `h2` de prova. A arte ilustrativa do H2 foi **removida** na FIX4 (REV4-03); com captura, a seção volta com `<figure><img width height alt loading="lazy"><figcaption>` + legendas do H1 `03` §1.2 — aí sim `og:image`. | LA-10 (`06-criterios-aceite-la:26`, P0) e H1 `08` §1 são binários: «se não houver captura — zero `<figure>`/`<img>`». Rotular «Exemplo ilustrativo» não cumpre o critério (R3). |
| LD-02 | **1280: herói em 2 colunas** | Esquerda = kicker + **símbolo 40 + h1** + frase + CTAs + convite; direita = **prancha** (`#i-dado` 148 px, decorativo, `--cor-superficie-1`, filete, raio `--raio-lg`, `--sombra-2`) — **placa de marca, não prova**. CTA primário sempre acima da dobra (245). | H1 `04` §2.2 deixa «prancha ou captura» na coluna direita. Sem captura, fica a prancha — decisão de **marca** (registrada em `07` §2), reduzida de 184 → **148 px** para não competir com o `h1` (REV4-06). |
| LD-03 | **Um só símbolo: `#i-dado`** | Cabeçalho 24 px + herói **40 px ao lado do `h1` em 360 E em ≥ 720** (REV4-06: o 40 não some mais) + a prancha decorativa (148 px) em ≥ 720. Nenhum símbolo novo (`ux\12`). | «A marca nunca aparece 2×» do Auth v2 (`ux\14` §1), adaptado: o símbolo do hero acompanha o nome nos dois viewports; a prancha é o mesmo motivo em escala. |
| LD-04 | **Breakpoint 720 px via `@container`** | `.ms-land { container-type: inline-size }`; `@container (min-width: 720px)`. Nunca `@media` dentro dos quadros (o quadro 360/1280 tem largura própria). `@media` só nas amostras (a viewport é a tela). | `ux\18`/`claude-design` pitfall: `@media` lê a janela e faria o quadro 360 renderizar o layout de 1280. |
| LD-05 | **Blocos sem ícone-topper** | 4 `<article class="ms-land-bloco">`: `01…04` mono âmbar (`aria-hidden`), filete no topo, `h3` serif 20 px, texto 15 px `--cor-texto-2`, `max-width 52ch`, `text-wrap: pretty`. 360: empilhado; ≥ 720: grade 2×2, coluna `--esp-9` (48). | Evita o tell «4 cartões iguais com ícone»; o texto é literal do H1 `03` §1.3 (pós-FIX2: bloco 2 com «em 1 toque», bloco 3 com «as notas dele ficam só com ele»). |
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
     │ A mesa do seu grupo de D&D 5e 2024, no   │ 158  frase 16px/1.55 (3 linhas, 74 px)
     │ celular: chat e rolagem em tempo real,   │
     │ fichas que se calculam sozinhas.         │
     │ [            Criar conta            ]    │ 244  CTA primário 48, bloco (largura 100%)
     │ [              Entrar              ]    │ 304  CTA secundário 48, bloco
     │ Recebeu um convite? Abra o link que…     │ 364  .ms-land-convite 13px (2 linhas)
     ├──────────────────────────────────────────┤ 427  herói termina (< 800 ✓)
     │ O que tem na mesa                        │ 451  h2 26px serif (seção: 24 de respiro)
     │ 01  Mesa ao vivo                         │     4 blocos (filete no topo, empilhados)
     │ 02  Ficha que faz as contas              │
     │ 03  Regra à mão e NPCs da mesa           │
     │ 04  Sem sinal, a mesa continua           │
     │ Comece a sua mesa   [banda S1]           │ 1277 fecho (banda S1 + 2 CTAs 48)
     │ Licença e créditos · Privacidade · Termos│      rodapé (links ≥ 44 + crédito)
     │ Mestral RPG · D&D 5e 2024 (SRD 5.2.1…)   │
                                                │ 1661 altura real
```

**Sem seção de prova** entre o herói e os blocos: `figure`/`img` = **0** (REV4-03).

## 4 · Composição 1280×720 [V]

```
0    ┌──────────────────────────────────────────────────────────────────────────────┐
     │ ◈ Mestral                                                          [tema]    │ 56
     │                                                                ┌──────────┐  │
     │ D&D 5e 2024 · SRD 5.2.1                                        │          │  │
     │ ◈ Mestral RPG            ← 56 px serif (h1 102; símbolo 40 em 111)  ◈ 148  │  │
     │ A mesa do seu grupo de D&D 5e 2024, no celular: chat e rolagem │ (prancha │  │
     │ em tempo real, fichas que se calculam sozinhas.                │ S1+sombra)│  │
     │ [ Criar conta ]  [ Entrar ]  48/48 em linha (min-width 172)    │          │  │
     │ Recebeu um convite? Abra o link que chegou no seu e-mail.      └──────────┘  │
     ├──────────────────────────────────────────────────────────────────────────────┤ 341
     │ O que tem na mesa                                                            │ 381 (≤ 720 ✓)
     │ ┌ 01 Mesa ao vivo ─────────────────────┐  ┌ 02 Ficha que faz as contas ──┐  │
     │ │ …                                    │  │ …                            │  │
     │ └──────────────────────────────────────┘  └──────────────────────────────┘  │
     │ (2×2 blocos: 01/02 abrem dentro da dobra; 03/04 continuam abaixo)            │
     │ Comece a sua mesa   [banda S1] · fecho em linha                              │ 812
     │ rodapé (1 linha de crédito)                                                  │ 1058 altura real
```

**Contrato da dobra — cumprido** `[V]`:

| Contrato (H1 `04` §2.2) | Medido (escuro) | Veredito |
|---|---|---|
| 360: herói inteiro acima de 800 | `hero_fim` 427 | ✓ |
| 360: topo de [Criar conta] < 400 | 244 | ✓ |
| 360: topo de [Entrar] < 560 | 304 | ✓ |
| 360 **com faixa**: topo de [Criar conta] < 520 (LA-02 com faixa) | offline 308 · erro 364 | ✓ |
| 1280: herói inteiro sem rolagem | `hero_fim` 341 | ✓ |
| 1280: CTA primário visível | 245 (292 no LN-03 / 318 no LN-04) | ✓ |
| `scrollWidth <= innerWidth` nos dois | 0 overflow (24 quadros + amostras) | ✓ |

## 5 · Auto-auditoria «slop diagnostic» [D]

**Score final: 0/10 tells** — 1 gradiente tech: não (tinta chapada; âmbar só como ação) · 2 hue tech padrão: não (âmbar de chama do DS) · 3 grade de 3 cartões iguais: não (4 blocos em lista editorial numerada com filete) · 4 filete-accent em cartão como decoração: não (a arte ilustrativa saiu com a seção de prova — REV4-03; nenhum `border-left` decorativo na tela) · 5 blur sem elevação: não (elevação = `--sombra-1/2`) · 6 stat-monumento: não (1.326 fica dentro da frase) · 7 ícone-topper em cada título: não · 8 pilha centralizada: não (só o boot LN-02 é centrado — e ele não é o splash C23) · 9 tipo default: não (serifa de livro + sans do sistema, do DS) · 10 superfície errada: não (Decide/Learn).

**Correções que saíram da inspeção dos prints** (não são tells; são acabamento):
1. os ícones das faixas herdavam `fill` preto (faltava `stroke: currentColor` no `.ms-land-faixa__icone`) → corrigido, visível `[V]` no print.
2. prancha 232 → 200 → 184 → **148 px** (REV4-06): com o símbolo 40 de volta ao lado do `h1` em ≥ 720, a prancha é placa de marca e não compete com o `h1`/CTA.
3. frase a 17 px dava 4 linhas em 360 com `&nbsp;` → **`--land-hero-frase-sm: 16px`** → 3 linhas limpas (`A mesa do seu grupo de D&D 5e 2024,` / `no celular: chat e rolagem em tempo real,` / `fichas que se calculam sozinhas.`) `[V]` (74 px).
4. `&nbsp;` em «no celular», «tempo real», «de novo», «no seu e-mail», «Não afiliado», «Wizards of the Coast» (mesma copy, sem quebras ruins).
5. crédito em 1 linha em ≥ 720 (`max-width: none`); `text-wrap: pretty` nos blocos/crédito/faixa.
6. em 1280 o `h2` «O que tem na mesa» em **381** (dentro da dobra) e o `padding-top` de 40 px é da seção, **incluindo o título**, com 24 px entre título e grade — o título não fica mais órfão colado na dobra (REV4-08; antes a prova o empurrava para 682).

## 6 · O que a direção recusa [D]

- **Gradiente/brilho animado atrás do herói** — «Vela e tinta» é tinta chapada; gradiente vira tell e tira foco do primário.
- **Glassmorphism / blur** — a elevação do DS é opaca (`--sombra-1/2/3`); a prancha é S1 + filete.
- **Herói centralizado em pilha** — frase+botões à esquerda, alinhados à coluna.
- **Ícone-topper em cada bloco** — mono 01–04 + filete dão ordem.
- **Número-monumento** — 1.326 fica na frase do bloco 03.
- **Terceira ação no herói** — linha do convite é texto, sem link (H1 `03` §1.2).
- **`role="alert"` no erro de boot** — é status (LD-07).
- **Prova ilustrativa** — sem captura real, nenhuma arte/placeholder (LD-01).

## SOURCES (NAVEGAÇÃO — CAMADA 3)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\prints\medicoes.json` → números brutos (dobra, contraste, alvos, foco, `com_faixa`)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\medicoes-landing-ui.md` → saída comentada
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\prints\ln-01-1280-escuro.png` → dobra 1280 escura (símbolo 40 + prancha 148; h2 dentro da dobra)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\prints\ln-01-360-escuro.png` → dobra 360 escura
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\07-divergencias-e-decisoes.md` → LD-01 detalhada e ajustes sobre H1/DS
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\06-criterios-aceite-la.md` → LA-10 (prova), LA-16 (`theme-color`)
