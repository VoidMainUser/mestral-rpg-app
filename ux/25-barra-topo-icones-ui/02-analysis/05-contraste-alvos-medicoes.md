# 05 · Contraste, alvos, overflow e reconhecimento — o que foi medido (e o que não)

- **Card:** IB2 · **Data:** 2026-12-31 · **Método:** `03-dossiers\medir.mjs` (Chromium headless/Playwright; 9 telas × 360×800 e 1280×720 × 2 temas = **36 quadros**; 1:1). **Bruto:** `03-dossiers\prints\medicoes.json`. **Saída comentada:** `03-dossiers\medicoes-barra-topo-ui.md`. **Spec:** IB1 corrigido `24d785d` (re-review R14b `9305ae8` = APROVADO).
- **Fórmula:** WCAG 2.x (luminância relativa sRGB). Texto ≥ 4,5:1; UI/ícone/borda/anel ≥ 3:1. Isentos: texto desabilitado, divisórias decorativas, esqueleto.

## 1 · Resumo (`[V]`)

| Medida | Valor | Limite |
|---|---|---|
| Quadros medidos | **36** (9 telas × 2 viewports × 2 temas) | — |
| Prints gerados | **38** (36 telas + `catalogo-icones-20-24-44.png` + `catalogo-estados-botao-topo.png`) | — |
| Falhas de contraste de **texto** (topo: ← Campanhas, papel, «< Mesa») | **0** — menor **8,34:1** («< Mesa» no claro) | ≥ 4,5 |
| Falhas de contraste de **ícone/borda** (tema, ?, ⚙ e borda do atual) | **0** — menor **5,33:1** (atual no claro) | ≥ 3 |
| Falhas de **anel de foco** (`--cor-foco` × cabeçalho) | **0** — menor **6,12:1** (claro) | ≥ 3 |
| Alvos < 44 px (cabeçalho, 3 botões, ← Campanhas, «< Mesa», marca, avatar, tema) | **0** | 0 |
| Quadros com rolagem horizontal (`scrollWidth > clientWidth`) | **0** | 0 |
| Respiro entre os 3 botões do topo | **8 px / 8 px** em todos os quadros de campanha | ≥ 8 |
| Ordem de foco | skip-link → ← Campanhas → tema → Ajuda → ⚙ → «< Mesa» (config.) → sub-abas → conteúdo | IB1 F-07 |
| Faixa sticky das sub-abas (visível, rolada) / `scroll-margin-top` do `h1` | **45 px** nos 2 viewports / **53 px** — `h1` fica abaixo da faixa ao receber foco | ≥ faixa (REV16-03) |
| `<use>` visível com `getBBox()` 0×0 (abas, dock, marca, botões + catálogo) | **0** — 342 usos visíveis nos 36 quadros + 44 no catálogo; 142 ocultos pelo viewport (abas/dock do outro breakpoint) | 0 (REV17-01) |
| Hover do `← Campanhas` (fundo muda para `--cor-superficie-2`) | **0 falhas** em 28 quadros com campanha — escuro `rgb(28,25,21)`→`rgb(38,34,28)`; claro `rgb(250,245,233)`→`rgb(255,252,244)`; texto **13,01 / 17,14** | ≥ 3 (REV17-03) |

## 2 · Alvos medidos por tela (`[V]`)

| Tela | Alvos do topo + conteúdo | Menor lado |
|---|---|---|
| Mesa (`TB-01`) | ← Campanhas 44×44 · tema 44×44 · Ajuda 44×44 · ⚙ 44×44 | 44 |
| Ajuda (`TB-02`) | idem + «Mesa» (VoltarLink) **69×44** | 44 |
| Membros mestre/jogador, Convites, Ajustes (`TB-03…06`) | idem + «< Mesa» **69×44** | 44 |
| Sua conta (`TB-07`) | marca **98×44** · tema **44×44** | 44 |
| Minhas campanhas (`TB-08`) | marca **97×44** · avatar/Sua conta **44×44** · tema **44×44** | 44 |
| Campanha carregando (`TB-10`) | ← Campanhas 44×44 · tema 44×44 · Ajuda 44×44 · ⚙ 44×44 | 44 |

## 3 · Geometria do cabeçalho (`[V]`)

| Medida | 360×800 | 1280×720 |
|---|---|---|
| `.app-cab` | 360×**56** em y 0 | 1280×**56** em y 0 |
| ← Campanhas | x 8, **44×44** | x 16, **126×44** (com texto) |
| Título | x 58, **140 px** — trunca (`scroll 147 > client 140`, `ellipsis: true`) | x 152, 954 px — cabe (`scroll 147`) |
| Papel | x 58, y 29, 12 px, **visível** | y 20, 13 px, ao lado do título |
| Grupo dos 3 botões | x **204**, largura **148** (44+8+44+8+44) | x **1116**, largura **148** |
| Tema / Ajuda / ⚙ | x 204 / 256 / 308 | x 1116 / 1168 / 1220 |
| Respiro entre botões | **8 / 8** | **8 / 8** |
| `scrollWidth` do documento | 360 = 360 | 1280 = 1280 |

- **Título em 360:** com o nome do exemplo «Crônicas do Vale» (147 px) o `<b>` corta com «…» em 140 px; o papel («Mestre»/«Jogador») continua inteiro. Nome curto cabe; nome longo (80+ chars) trunca em 1 linha (`white-space: nowrap; overflow: hidden; text-overflow: ellipsis` — `app.css:57`).
- **1280:** o grupo de botões fecha em x 1264 (padding 16) — nada encosta na borda.

## 4 · «< Mesa» (`[V]`)

| Medida | 360×800 | 1280×720 |
|---|---|---|
| Retângulo | x 16, y **68**, **69×44** | x 200, y **125**, **69×44** |
| `position` | `static` (**não sticky**) | `static` |
| Sub-abas (sticky) | y **124**, 360×45 (abaixo do «< Mesa») | y **181**, 880×45 |
| `h1` | y 211 (mestre) / 154 (jogador) | y 268 (mestre) / 211 (jogador) |
| Tipografia | 13 px / 500 / sublinhado / `--cor-texto-2` | idem |
| Contraste | 9,60:1 (escuro) / 8,34:1 (claro) | idem |

## 5 · Ícones — máscara rasterizada (`[V]`)

| Ícone | Cobertura 44 | 24 | 20 | Centro é furo? (24) | Radiais (24) | Contraste escuro | Claro |
|---|---|---|---|---|---|---|---|
| `#i-engrenagem` | 43,2 % | 44,1 % | 46,5 % | **sim** | **18** | 8,85 | 9,77 |
| `#i-sol` | 25,2 % | 25,0 % | 30,0 % | não | **16** | 8,85 | 9,77 |
| `#i-lua` | 11,7 % | 14,2 % | 15,0 % | sim (lado raso) | — | 8,85 | 9,77 |
| `#i-ajuda` | 28,8 % | 31,3 % | 34,0 % | não | — | 8,85 | 9,77 |
| `#i-seta-esquerda` | 7,3 % | 6,9 % | 7,8 % | sim | — | 8,85 | 9,77 |

- **IoU engrenagem × sol**: **0,432 (24 px)** · **0,530 (20 px)** — dividem o ritmo de 8 elementos; diferem na construção (massa + furo × raios soltos + disco). O número informa o quão parecidas são as máscaras; **não substitui** o teste com 5 pessoas (MED-5S, TO-01/02 = `[NV]`).
- **Piso:** 24 px é o tamanho de uso; 20 px foi testado como piso. A 24 px os 8 dentes leem-se; a 20 px ficam o **furo + 4 dentes cardeais nítidos + 4 pontas** diagonais (o vale ideal cai a 1,77 px e o AA fecha as diagonais). 16 px **não** é suportado (não pedido no topo).
- **Contraste de ícone por estado (escuro / claro):** repouso **8,85 / 9,77** · hover **13,01 / 17,14** (borda 3,23 / 4,07) · pressionado **11,21 / 12,54** (borda 6,89 / 7,59) · destino atual **6,97 / 5,33** — todos em `pares` do `medicoes.json`.
- Print 1:1: `03-dossiers\prints\catalogo-icones-20-24-44.png` (traz também o **antes** — o `⚙` círculo + raios que parecia sol).
- **Assertiva `<use>` (REV17-01):** `medir.mjs` lê `getBBox()` de todo `<use>` renderizado nas 9 telas e no catálogo; qualquer `0×0` entra em `falhas` (`use-vazio`) e o script sai com código 1. Resultado: **0 vazios** (342 usos visíveis nos quadros + 44 no catálogo).

## 6 · Foco (teclado) (`[V]`)

- Anel: `outline: 2px solid var(--cor-foco); outline-offset: 2px` — lido no browser: `2px solid rgb(155, 212, 255)` (escuro) / `rgb(31, 95, 153)` (claro), `:focus-visible = true`.
- Contraste do anel: **11,05:1** (escuro) / **6,12:1** (claro) contra o cabeçalho; **11,99 / 5,22** contra o fundo.
- O anel de um botão de topo ocupa 4 px além do alvo (2 de outline + 2 de offset) e não é cortado (header sem `overflow: hidden`) nem encosta no vizinho (gap 8 → ainda sobram 4 px).
- Ordem de foco registrada por tela (X): `Pular para o conteúdo → ← Campanhas → tema → Ajuda → ⚙ → «< Mesa» (Membros mestre/jogador, Convites, Ajustes) → sub-abas (1 Tab) / kicker → h1 → …`. No desktop (≥ 768) as 5 abas do topo entram antes do conteúdo (ordem atual do DOM, AC-013) — inclusive antes do «< Mesa», porque o `AbasDesktop` fica acima do `<main>` (`Shells.jsx:209`).

## 6.1 · Faixa sticky das sub-abas e `scroll-margin-top` do `h1` (`[V]`, REV16-03)

Medido nas amostras `membros-mestre`, `convites` e `ajustes` (mesmo resultado nas três), com a tela forçada a rolar 400 px e o foco levado ao `h1`:

| Medida | 360×800 | 1280×720 |
|---|---|---|
| `.app-subabas` `position` / `top` | sticky / `0px` | sticky / `-20px` |
| Altura visível da faixa (após rolar) | **45 px** | **45 px** |
| `scroll-margin-top` computado do `h1` | **53 px** (`45 + 8`) | **53 px** |
| `h1` depois do foco (relativo ao topo do scroller) | 155 px | 163 px |
| Base da faixa depois do foco | 113 px | 121 px |
| `h1` visível **abaixo** da faixa? | **sim** (155 ≥ 113) | **sim** (163 ≥ 121) |

- «< Mesa»: `position: static` (rola com o conteúdo) — não é sticky; as sub-abas é que fixam.
- Regra no delta: `.app-corpo h1[tabindex="-1"], .app-corpo .ap-kicker, .app-corpo .cab-tela { scroll-margin-top: calc(var(--faixa-subabas-visivel) + var(--esp-2)) }` → 53 px.
- `membros-jogador` não tem sub-abas (`temSubabas: false`) — nada a cobrir.
- **`[NV]`:** a verificação «rolar → trocar de sub-aba → tabular até o `h1`» no app real com backend é do IB4/IB5; aqui a rolagem e o foco foram exercitados na amostra.

## 7 · Tema — sincronização observada no browser (`[V]`)

Na Ajuda (`telas\ajuda.html?tema=escuro`): clique no botão do topo → `data-tema="claro"`, ícone `#i-sol`, `aria-label` = `Mudar para o tema escuro`, `title` = `Tema claro — toque para escuro`, segmented `aria-pressed` = `[false,true]`, `#tema-status` = «Claro selecionado — vale só neste aparelho.», anúncio vivo = «Tema claro ativado — vale só neste aparelho.», `localStorage['mestral.tema']='claro'`, **foco permanece no botão**. Clique em «Escuro» no segmented → tudo volta (`aria-label` `Mudar para o tema claro`, `[true,false]`, status «Escuro selecionado (padrão)…»).

## 8 · O que **não** foi verificado (`[NV]`)

- Teste de reconhecimento com **5 pessoas sem legenda** (MED-5S / TO-01, TO-02) — está registrado como `[NV]`; a evidência desta camada é geométrica (máscara, furo, radiais, IoU) + print 1:1.
- Leitor de tela real (NVDA/JAWS/VoiceOver/TalkBack) — a árvore ARIA foi conferida por atributos (`aria-label`, `aria-current`, `role=status`), não por AT.
- Safari/iOS (`safe-area`, `dvh`), Firefox, alto contraste do Windows, zoom 200 % / texto grande.
- App real com backend: as amostras são standalone com o CSS real (`ds.css` + `app.css` + `auth.css` + delta) e DOM equivalente; a confirmação em `/conta` que rola e nas rotas reais é do IB4/IB5.
- O print foi gerado e conferido por medição de DOM/geometria; a inspeção visual humana dos 40 PNGs fica para a revisão.

## SOURCES (NAVEGAÇÃO)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\prints\medicoes.json` → números brutos (`resumo`, `icones`, `iou`, `pares`, `telas`)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\medir.mjs` → script que mede e exporta os PNGs
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\medicoes-barra-topo-ui.md` → saída comentada
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\02-analysis\04-tokens-novos.md` → pares de token
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\06-criterios-aceite-to.md` → TO-01…TO-33 (rastreabilidade)
