# 20 · UI · 07 · Divergências e decisões de fronteira

- **Card:** H2 · **Data:** 2026-12-30 · **Lê antes:** H1 `ux\19-landing\02-analysis\08-handoff-h2-h3-u4` §1, `03` §1.2/§1.5, `04` §2/§4/§6; `ux\05-design-system\README.md`; `ux\14-auth-ui` §1.
- **Convenção:** `[D]` decisão H2; `[V]` medido; `[NV]` não verificado.

## 1 · P0 — Prova visual: o card pede mock, o H1 proíbe fingir de captura

- **Conflito:** o card H2 diz «prova visual (mocks ilustrativos — pode reusar arte do DS/splash)»; o H1 `08` §1 diz «se capturas reais não estiverem disponíveis no H2, entregar a landing **sem** a seção «A mesa por dentro» … nunca desenhar mockup fingindo de captura».
- **Decisão (LD-01):** entregar a seção «A mesa por dentro» com **2 artes de exemplo** (C9/C11/C13 do DS + ficha F1 do `ux\06`, valores de Lira) e, em **cada** arte, o rótulo mono visível **«Exemplo ilustrativo · mesa»** / **«Exemplo ilustrativo · ficha»**. As artes nunca se chamam captura; as legendas são as do H1 `03` §1.2 (literais). O `alt` de captura real não existe aqui (não há `<img>`).
- **Para H3/U5 (LA-10):** (a) com captura real → trocar a arte por `<figure><img width height alt loading="lazy"><figcaption>` + `alt` escrito do que aparece + as legendas do H1; aí `og:image` pode existir (1200×630, caminho próprio). (b) sem captura → **remover a seção** inteira (e o `og:image` continua fora).
- **Por que não escolhemos "sem seção" já no H2:** o card H2 (que manda nesta rodada) pede explicitamente a prova ilustrativa; a rotulagem honesta cobre o requisito do H1 de não confundir exemplo com captura, e é reversível numa linha no `gerar_catalogo.py` (bloco `prova_html`). Registrado como pendência aberta (não bloqueia H3/U6).

## 2 · Herói em 1280: prancha × prova na coluna direita

- O H1 `04` §2.2 deixa «símbolo grande, decorativo **ou** captura real da Mesa» na coluna direita do 1280, e a prova «na coluna direita **ou** na seção seguinte — CTA primário sempre visível (H2 decide e registra)».
- **Decisão (LD-02):** coluna direita = **prancha** (só o `#i-dado` em 184 px, `--cor-superficie-1`, filete, `--sombra-2`); a prova fica na seção seguinte e **cabe na dobra de 720** (`prova_fim` 682 `[V]`). Assim a figura «Mesa» não aparece 2× acima do herói, e o CTA primário fica em linha com o texto (245 px do topo).
- **Ajuste de escala:** a prancha começou em 232 px (parecia competir com h1/CTA na inspeção), desceu para 200 e fechou em **184** (`--land-simbolo-prancha`), com `--land-prancha-min: 216`. O `h1` (56) continua dominante; a prancha equilibra a coluna sem roubar o primário.

## 3 · Ajustes sobre o H1/DS (todos registrados, nenhum muda a copy)

| # | Ajuste | Fonte | Motivo |
|---|---|---|---|
| A1 | **Kicker sem `text-transform: uppercase`** (letter-spacing `--esp-letra-kicker`, 12/600 âmbar) | H1 `03` §1.2 literal «D&D 5e 2024 · SRD 5.2.1» | uppercase viraria «5E»; a copy é final |
| A2 | **frase a 16 px em 360** (`--land-hero-frase-sm`) | H1 `04` §2.1 (2–3 linhas) | 17 px com `&nbsp;` dava 4 linhas `[V]`; 16 px = 3 linhas limpas (74 px) |
| A3 | **`&nbsp;`** em «ao vivo», «tempo real», «de novo», «no seu e-mail», «Não afiliado», «Wizards of the Coast» | copy literal | quebra de linha sem alterar palavra `[V]` |
| A4 | **Rótulo «Exemplo ilustrativo»** + variante por arte («· mesa» / «· ficha») | LD-01 | honestidade + orientação (rótulo repetido era genérico na inspeção) |
| A5 | **Faixa: `role="status"` no `<p>` da mensagem** (não no contêiner) | H1 `04` §4 | evita anunciar o botão junto; `alert = 0` `[V]` |
| A6 | **Crédito em `--cor-texto-2`** (não `texto-3`) | H1 `04` §6 | `texto-3`/S1 é o par mais apertado do DS (5,44 no escuro); aqui mediu 9,60/8,34 `[V]` |
| A7 | **Crédito `max-width: none` em ≥ 720** | — | 1 linha em 1280 (sem órfã «Coast.») `[V]` |
| A8 | **Blocos: `padding-top: --esp-8` (40) em ≥ 720** | H1 `04` §2.2 | `h2` «O que tem na mesa» começa em ≈ 722 — a dobra de 720 fecha nas legendas da prova, sem título cortado `[V]` |
| A9 | **`.ms-land-prova__icone` / `.ms-land-faixa__icone` com `stroke: currentColor`** | DS `.ms-icone` | na 1ª passada os SVGs herdavam `fill` preto (ícone do dado e os ícones das faixas quase invisíveis); corrigido `[V]` |
| A10 | **`text-wrap: pretty`** em blocos, crédito, faixa e frase | suporte moderno (Chromium) | evita viúvas; fallback = quebra normal |

## 4 · Conformidade conferida contra o H1 (checklist)

| Ponto do H1 | Status |
|---|---|
| Simbologia: só `#i-dado` (mesmo SVG); 1 frase; `h1` «Mestral RPG» | ✓ |
| CTAs [Criar conta] primário / [Entrar] secundário (48/48), hrefs `/criar-conta`, `/entrar` | ✓ `[V]` |
| Linha do convite = `<p>` sem link | ✓ |
| 4 blocos com títulos/textos literais do `03` §1.3, `aria-labelledby` + `h3` | ✓ |
| Fecho «Comece a sua mesa» + 2 CTAs | ✓ |
| Rodapé: `/licenca`, `/privacidade`, `/termos` + crédito literal | ✓ |
| Boot: lockup + `role="status"` «Abrindo o Mestral…» + `aria-busy="true"`, sem landing/formulário | ✓ `[V]` |
| Offline/erro: landing inteira + faixa `role="status"`; erro + [Tentar de novo] | ✓ `[V]` |
| Ordem de Tab H1 `04` §3.1 (skip → marca → tema → CTAs → fecho → rodapé) | ✓ `[V]` |
| Sem autofocus (`activeElement` = body); `h1 tabindex="-1"` | ✓ `[V]` |
| Alvos: ações 48; tema/links 44 | ✓ `[V]` 368 controles, menor 44 |
| AA nos 2 temas (texto e UI) | ✓ `[V]` 0 falhas; mín texto 7,33 escuro (pares) / 6,02 (nós) · 5,11 claro |
| Tema antes do paint (script `<head>` da amostra) | ✓ (amostra) `[V]` |
| `theme-color` escuro `#12100d` | ✓ (amostra) |
| Domínio canônico `https://mestral-rpg.com.br` (canonical) | ✓ `[V]` |
| Prova só com captura real | **divergência LD-01** (§1) — rotulada, reversível |
| `og:image` só com captura real | ✓ omitido |
| Nada de `ux\04…08`, `web\` do original, `kanban_create` | ✓ |

## 5 · Pendências abertas (para H3/U5 — não bloqueiam)

1. Captura real Mesa/Ficha 360×800 → substitui a arte ilustrativa ou remove a seção (LA-10).
2. `og:image` 1200×630 (só com captura real) + `twitter:card=summary`.
3. `theme-color` dinâmico no claro (`#ece3d0`) — opcional (H1 `03` §1.1).
4. Leitor de tela real, Safari/iOS, Firefox, LCP/CLS reais, teste de ~5 s com pessoas — `[NV]`.
5. Nenhuma decisão de dono (DL-02, DL-04…) foi tocada.

## SOURCES (NAVEGAÇÃO — CAMADA 3)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\prints\medicoes.json` → evidência dos ajustes `[V]`
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\prints\ln-01-1280-escuro.png` → prancha 184 e dobra fechada
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\gerar_catalogo.py` → onde reverter LD-01 (`prova_html`, `SLOP`)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\01-direcao-e-composicao.md` → LD-01…LD-10 completas
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\05-contraste-alvos-medicoes.md` → mínimos e `[NV]`
