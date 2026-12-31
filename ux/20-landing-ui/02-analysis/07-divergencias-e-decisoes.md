# 20 · UI · 07 · Divergências e decisões de fronteira

- **Card:** H2 · FIX4 (ajustes R3) · **Data:** 2026-12-30 · **Lê antes:** H1 `ux\19-landing\02-analysis\08-handoff-h2-h3-u4` §1, `03` §1.2/§1.5, `04` §2/§4/§6; `ux\05-design-system\README.md`; `ux\14-auth-ui` §1; `ux\23-revisoes\R3-H2-landing-ui.md`.
- **Convenção:** `[D]` decisão H2; `[V]` medido; `[NV]` não verificado.

## 1 · P0 — Prova visual: o card pede mock, o H1 e LA-10 proíbem (fechado pela FIX4, REV4-03)

- **Conflito (como era):** o card H2 dizia «prova visual (mocks ilustrativos — pode reusar arte do DS/splash)»; o H1 `08` §1 diz «se capturas reais não estiverem disponíveis no H2, entregar a landing **sem** a seção «A mesa por dentro»»; LA-10 (`06-criterios-aceite-la:26`, **P0**) é binário: sem captura real → **zero** `<figure>`/`<img>`, nenhum placeholder e o `h2` «A mesa por dentro» só existe com as imagens. O H2 antigo tentou a «entrega dupla» com 2 artes rotuladas «Exemplo ilustrativo»; a R3 mostrou que **rotular não cumpre P0** (o critério mede DOM) e que um e2e herdaria a copy errada.
- **Decisão (LD-01, pós-FIX4):** **remover a seção inteira** do gerador (`prova_html`, `h2`, CSS de arte/ficha, C53 e C9/C11/C13 copiados). A landing não tem `figure`, `img` nem placeholder e não há `h2` «A mesa por dentro» `[V]`.
- **Para H3/U5 (LA-10):** **não copiar arte ilustrativa como prova.** Só com captura real (Mesa e Ficha, 360×800) a seção volta: `<figure><img width height alt loading="lazy"><figcaption>` + legendas do H1 `03` §1.2 (`alt` escrito do que aparece, sem inventar valores) e aí sim `og:image` (1200×630, caminho próprio). Enquanto não houver captura, `og:image` segue **fora** e o `h2` não existe.

## 2 · Herói em 1280: prancha × símbolo ao lado do h1 (REV4-06)

- O H1 `04` §2.2 deixa «símbolo grande, decorativo **ou** captura real da Mesa» na coluna direita do 1280. Sem captura, a coluna direita ficou a **prancha**; a R3 apontou que, em 1280, o símbolo 40 do hero sumia (`display:none`) e a prancha virava «hexágono gigante vazio».
- **Decisão (LD-02/LD-03, pós-FIX4):** o **símbolo 40 px voltou a acompanhar o `h1` também em ≥ 720** (`[V]` 40×40 em 360 e 1280) e a prancha virou **placa de marca** menor — símbolo 184 → **148 px**, `--land-prancha-min` 216 → **180** (`[V]` 240×182 no print). A prancha é decisão de **marca** (mesmo `#i-dado`, `aria-hidden`), **não de prova**; não há `alt` nem legenda nela.
- CTA primário acima da dobra (245); `h2` «O que tem na mesa» em **381** (≤ 720).

## 3 · Ajustes sobre o H1/DS (todos registrados, nenhum muda a copy)

| # | Ajuste | Fonte | Motivo |
|---|---|---|---|
| A1 | **Kicker sem `text-transform: uppercase`** (letter-spacing `--esp-letra-kicker`, 12/600 âmbar) | H1 `03` §1.2 literal «D&D 5e 2024 · SRD 5.2.1» | uppercase viraria «5E»; a copy é final |
| A2 | **frase a 16 px em 360** (`--land-hero-frase-sm`) | H1 `04` §2.1 (2–3 linhas) | 17 px com `&nbsp;` dava 4 linhas `[V]`; 16 px = 3 linhas limpas (74 px) |
| A3 | **`&nbsp;`** em «no celular», «tempo real», «de novo», «no seu e-mail», «Não afiliado», «Wizards of the Coast» | copy literal | quebra de linha sem alterar palavra `[V]` |
| A4 | **Rótulo «Exemplo ilustrativo»** — **retirado** com a seção de prova | LA-10 (REV4-03) | não existe arte ilustrativa na tela |
| A5 | **Faixa: `role="status"` no `<p>` da mensagem** (não no contêiner) | H1 `04` §4 | evita anunciar o botão junto; `alert = 0` `[V]` |
| A6 | **Crédito em `--cor-texto-2`** (não `texto-3`) | H1 `04` §6 | `texto-3`/S1 é o par mais apertado do DS (5,44 no escuro); aqui mediu 9,60/8,34 `[V]` |
| A7 | **Crédito `max-width: none` em ≥ 720** | — | 1 linha em 1280 (sem órfã «Coast.») `[V]` |
| A8 | **Blocos em ≥ 720: `padding-top: 40` na SEÇÃO (empurra o `h2` junto) + 24 px entre título e grade** | H1 `04` §2.2; REV4-08 | o `h2` «O que tem na mesa» mede **381** (dentro da dobra de 720, com a grade abrindo a seguir) — **não** há mais título órfão colado na dobra (era 682 com a prova) |
| A9 | **`.ms-land-faixa__icone` com `stroke: currentColor`** | DS `.ms-icone` | na 1ª passada os SVGs herdavam `fill` preto (ícones das faixas quase invisíveis); corrigido `[V]` |
| A10 | **`text-wrap: pretty`** em blocos, crédito, faixa e frase | suporte moderno (Chromium) | evita viúvas; fallback = quebra normal |
| A11 | **`theme-color` trocado junto com `data-tema` antes do paint** (`#12100d` ⇄ `#ece3d0`) | H1 `03` §1.1 + LA-16; REV4-04 | obrigatório (não «opcional»): o `<head>` da amostra e o clique do botão trocam os dois `[V]` |
| A12 | **Símbolo 40 ao lado do `h1` em ≥ 720** + prancha 148 | REV4-06 | §2 acima `[V]` |
| A13 | **Contrato splash C23 × boot LN-02** em `04-telas` §1.1 | `ux\12-splashscreen.md:28-35`; `deltas:36`; REV4-05 | 1 frase: splash é irmão do app, não é o LN-02, não conta no MED-BOOT e não precede o `h1` |

## 4 · Conformidade conferida contra o H1 (checklist)

| Ponto do H1 | Status |
|---|---|
| Simbologia: só `#i-dado` (mesmo SVG); 1 frase; `h1` «Mestral RPG» | ✓ |
| Frase literal pós-FIX2 (sem «ao vivo») | ✓ (REV4-01) `[V]` |
| 4 blocos com títulos/textos literais do `03` §1.3 pós-FIX2 («em 1 toque»; «as notas dele ficam só com ele») | ✓ (REV4-02) `[V]` |
| CTAs [Criar conta] primário / [Entrar] secundário (48/48), hrefs `/criar-conta`, `/entrar` | ✓ `[V]` |
| Linha do convite = `<p>` sem link | ✓ |
| Fecho «Comece a sua mesa» + 2 CTAs | ✓ |
| Rodapé: `/licenca`, `/privacidade`, `/termos` + crédito literal | ✓ |
| Boot: lockup + `role="status"` «Abrindo o Mestral…» + `aria-busy="true"`, sem landing/formulário; **não é o splash C23** | ✓ `[V]` + contrato §1.1 |
| Offline/erro: landing inteira + faixa `role="status"`; erro + [Tentar de novo] | ✓ `[V]` |
| Ordem de Tab H1 `04` §3.1 (skip → marca → tema → CTAs → fecho → rodapé) | ✓ `[V]` |
| Sem autofocus (`activeElement` = body); `h1 tabindex="-1"` | ✓ `[V]` |
| Alvos: ações 48; tema/links 44 | ✓ `[V]` 184 controles, menor 44 |
| AA nos 2 temas (texto e UI) | ✓ `[V]` 0 falhas; mín texto 7,33 escuro (pares) / 9,6 (nós) · 5,11 claro |
| Tema antes do paint (script `<head>` da amostra) + `theme-color` claro obrigatório | ✓ (amostra) `[V]` `#12100d` ⇄ `#ece3d0` |
| Domínio canônico `https://mestral-rpg.com.br` (canonical) | ✓ `[V]` |
| Prova só com captura real (LA-10) | ✓ seção ausente (0 `figure`/`img`, sem `h2` de prova) — LD-01 §1 |
| `og:image` só com captura real | ✓ omitido |
| Símbolo ao lado do `h1` em 1280 | ✓ `[V]` 40×40 |
| Nada de `ux\04…08`, `web\` do original, `kanban_create` | ✓ |

## 5 · Pendências abertas (para H3/U5 — não bloqueiam)

1. Captura real Mesa/Ficha 360×800 → **só então** a seção «A mesa por dentro» volta (LA-10) com `img`+`alt`+legendas do H1; até lá **não copiar** nada.
2. `og:image` 1200×630 (só com captura real) + `twitter:card=summary`.
3. **`theme-color` dinâmico também no app** (`app\web\public\tema.js` hoje não troca a meta) — delta do U5 (`deltas-para-U4-U5-U6:49`); na amostra é obrigatório e está feito `[V]`.
4. `media 184` → o tamanho da prancha no `ux\05` (DS) se o H3 registrar os tokens: copiar os valores desta FIX4 (148/180, 8 tokens).
5. Leitor de tela real, Safari/iOS, Firefox, LCP/CLS reais, teste de ~5 s com pessoas — `[NV]`.
6. Nenhuma decisão de dono (DL-02, DL-04…) foi tocada.

## SOURCES (NAVEGAÇÃO — CAMADA 3)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\prints\medicoes.json` → evidência dos ajustes `[V]` (`simbolo_hero`, `prancha`, `figuras`, `theme_color`, `com_faixa`, `blocos_h2`)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\prints\ln-01-1280-escuro.png` → símbolo 40 ao lado do h1 + prancha 148 + h2 na dobra
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\gerar_catalogo.py` → onde a prova foi removida (`landing_body`, `standalone` com `theme-color`)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\01-direcao-e-composicao.md` → LD-01…LD-10 completas
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\05-contraste-alvos-medicoes.md` → mínimos e `[NV]`
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R3-H2-landing-ui.md` → achados REV4-01…09 (origem dos ajustes)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fix4-r3.md` → o mapa REV4 → corrigido → como verificar
