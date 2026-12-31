# 20 · UI · 06 · Handoff — o que H3 e U6/U5 consomem daqui

- **Card:** H2 · FIX4 (ajustes R3) · **Data:** 2026-12-30 · **Lê antes:** H1 `ux\19-landing\02-analysis\08-handoff-h2-h3-u4` (o que H3/U4/U6 esperam do H2), `06-criterios-aceite-la` (LA-01…LA-40), `deltas-para-U4-U5-U6` (FIX2).
- **Regra:** o handoff é a **nota** (não substitui o CSS nem o catálogo). Quem implementa copia `css\landing-ui.css` inteiro; quem monta quadros usa o `index.html`.

## 1 · Arquivos do pacote (o que copiar)

| Arquivo | Para quê |
|---|---|
| `css\landing-ui.css` (~50 KB) | **fonte única** = `auth-ui.css` (literal: 110 tokens + C1/C2/C17/C18/C23/C24–C32) + `extensoes-landing.css` (8 tokens + C51–C58, sem C53). É o que o E3/H3/U5 copia; nada é recalculado. |
| `css\extensoes-landing.css` | o delta (8 tokens + C51–C58, sem C53 — a seção de prova está RETIRADA) — para o registro no DS (`ux\05` §2.15/§5: C51…C58) |
| `index.html` | catálogo offline: §1 direção+LD+slop · §2 reuso+7 componentes com palco · §3 8 tokens · §4 24 quadros 1:1 · §5 medidas · §6 handoff |
| `telas\landing.html` (+ `?tema=claro`) | amostra 1:1 de LN-01 com `<head>` real (`<title>`, `description`, canonical, og sem imagem, theme-color), botão de tema vivo, script de tema **e `theme-color`** antes do paint |
| `telas\landing-boot.html` · `landing-offline.html` · `landing-erro.html` | amostras 1:1 de LN-02/LN-03/LN-04 |
| `03-dossiers\prints\medicoes.json` | números brutos (contraste, alvos, dobra, `com_faixa`, foco, `theme_color`, altura de página) — H3 cita no `evidencia\` |
| `03-dossiers\gerar_catalogo.py` · `medir.mjs` | reprodutibilidade |

## 2 · Classes CSS e tokens (registro rápido)

| Peça | Classes | Tokens/médidas | aria / atributos |
|---|---|---|---|
| Tela | `.ms-land` · `.ms-land-pular` · `.ms-land-topo` · `__marca/__simbolo/__nome/__tema` · `.ms-land__principal` · `.ms-land-conteudo` | `--largura-landing` (1120) · `--altura-cabecalho` (56) · `--alvo-min` (44) | `main#conteudo tabindex="-1"`; skip `href="#conteudo"`; marca `aria-label="Mestral — início"`; tema `aria-label` «Mudar para o tema claro/escuro» |
| Faixa | `.ms-land-faixa` · `--erro` · `__icone` · `__texto` · `__acao` | `--cor-info-fundo/borda` · `--cor-erro-fundo/borda` | `<p role="status">` na mensagem; `svg aria-hidden`; botão `ms-btn--48` irmão |
| Herói | `.ms-land-hero__texto` · `.ms-land-kicker` · `.ms-land-hero__marca/__simbolo/__titulo/__frase/__acoes` · `.ms-land-convite` · `.ms-land-hero__prancha` · `.ms-land-prancha__simbolo` | `--land-hero-titulo-sm/lg` (34/56) · `--land-hero-frase-sm/lg` (16/20) · `--land-simbolo-hero-sm` (40, **nos 2 viewports**) · `--land-simbolo-prancha` (148) · `--land-prancha-min` (180) | `h1 tabindex="-1"`; símbolo e prancha `aria-hidden`; CTAs `<a>` → `/criar-conta`, `/entrar` |
| Seção | `.ms-land-secao` · `.ms-land-secao__titulo` | — | `<section aria-labelledby="h-…">`; h2 por seção |
| Prova | **não existe** (C53 reservado) | — | sem captura real: 0 `figure`/`img`, nenhum `h2` «A mesa por dentro» (LA-10). **Não copiar arte ilustrativa** |
| Blocos | `.ms-land-blocs__grade` · `.ms-land-bloco` · `__num/__titulo/__texto` | — | `__num aria-hidden`; texto literal do H1 `03` §1.3 pós-FIX2 |
| Fecho | `.ms-land-fecho` · `__titulo` · `__acoes` | — | `aria-labelledby`; mesma dupla de CTAs |
| Rodapé | `.ms-land-rodape` · `__linha` · `__links` · `__credito` | `--alvo-min` 44 | `<nav aria-label="Legal">` |
| Boot | `.ms-land-boot` · `__status` + `.ms-marca` (reusa o lockup do C23) | `--splash-simbolo` 96 · `--t-3xl` 34 | `aria-busy="true"`; `<p role="status">`; lockup `aria-hidden`; **não é o splash C23** (ver `04-telas` §1.1) |
| Utilitário | `.is-foco` (só quadro LN-05) | `--cor-foco` | emula `:focus-visible` em estático |

**Breakpoint:** `@container (min-width: 720px)` em `.ms-land` (e `.ms-land-boot` é contêiner também). **Nada de `@media` de layout no CSS do pacote** — só a regra global de `prefers-reduced-motion` e o bloco do `auth-ui.css`.

**Tema (LA-16, obrigatório):** o `<head>` aplica `data-tema` **e** `meta[name=theme-color]` juntos, antes do paint: `#12100d` (escuro, padrão) ⇄ `#ece3d0` (claro). O botão de tema troca os dois. `?tema=claro` entrega `#ece3d0` já no `<head>` `[V]`. (No app real `app\web\public\tema.js` ainda não troca a meta — delta do U5, `deltas-para-U4-U5-U6:49`.)

## 3 · Para o H3 (artefatos `ux\04…08` + evidência)

- **`ux\04` wireframes:** grupo novo «Landing e entrada» com LN-01 (anotação de ~5 s, foco, alvos, estados) · LN-02 boot · LN-03 offline · LN-04 erro de boot. 360×800 e 1280×720. **Sem seção de prova** (LA-10).
- **`ux\05` design system:** registrar **8 tokens novos** (§3 e `03-tokens-novos.md`) e **C51–C58** (§2 e `02-componentes-c51-c58.md`; **C53 reservado**, C9/C11/C13 fora); reuso C1/C23 já registrado. Sem alterar tokens existentes.
- **`ux\06` mockups:** 24 quadros (LN-01…LN-05 × 2 vp × 2 temas + «página inteira» LN-01) — copiar do catálogo; alturas reais 1661 (360) e 1058 (1280) medidas.
- **`ux\07` protótipo:** rota `/` deslogada → landing (script de boot simulado: boot → LN-01; botão «simular offline» → LN-03; «simular 500» → LN-04; `[Tentar de novo]` volta ao boot); `/setup` e `/primeiro-acesso` → redirect (fora do H2, do H1). `theme-color` junto com `data-tema`.
- **`ux\08`:** LA-01…LA-40 → AC-213…AC-252 (já mapeado no H1); evidência de H3 com as tabelas de `05` (0 falhas AA; alvos 184 controles/44/48; dobra).
- **PROVA VISUAL (LA-10 P0, REV4-03) — NÃO COPIAR SEM CAPTURA:** a seção «A mesa por dentro» **não existe** neste pacote (a arte ilustrativa foi removida na FIX4). H3/U5 **não** devem recriar arte/placeholder: só com captura real (Mesa e Ficha, 360×800) → `<figure><img width height alt loading="lazy"><figcaption>` com as legendas do H1 `03` §1.2 e `alt` escrito do que aparece; aí sim `og:image` (1200×630). Enquanto não houver captura, o `og:image` segue fora.

## 4 · Roteiro U6 (Playwright, 2 projetos 360/1280)

| Spec | Critério (H1 `06`) | O que a UI mediu aqui (âncora p/ o esperado) |
|---|---|---|
| `landing.spec` | LA-01/02/03 (fundamentos e dobra) | `h1` «Mestral RPG»; 2 CTAs com `href` `/criar-conta` e `/entrar`; 360: `h1` 108, CTA1 244 (<400), CTA2 304 (<560), herói 427 (<800); **com faixa 360: CTA1 308 (offline) e 364 (erro) — teto LA-02 com faixa < 520 (REV4-09)**; 1280: `hero_fim` 341, CTA1 245, `h2` blocos 381 (≤720) |
| `landing.spec` | LA-05/07/08 (ordem, foco, teclado) | Tab: Pular → Mestral — início → tema → Criar conta → Entrar → Criar conta → Entrar → Licença e créditos → Privacidade → Termos → body; sem trap; `activeElement` inicial = BODY; skip-link visível |
| `landing.spec` | LA-12 (sem flash) / LA-13 offline / LA-14 500 no `/me` | boot = LN-02 (sem `h1`/hero antes de checar sessão); **o splash C23 não conta como frame da landing (MED-BOOT) e sai antes do `h1`**; offline = `.ms-land-faixa` info com `<p role="status">`; 5xx = `.ms-land-faixa--erro` + `[Tentar de novo]` (48) que re-executa o boot; `alert` = 0 |
| `landing.spec` | LA-16 tema | `?tema=claro` aplica `data-tema` **e** `meta[name=theme-color]` (`#12100d` ⇄ `#ece3d0`) no `<html>`/`<head>` antes do paint; o botão de tema troca os dois; contraste AA nos 2 (tabelas de `05`) |
| `landing.spec` | LA-10 prova (binário) | **sem captura real: 0 `figure`, 0 `img`, nenhum `h2` «A mesa por dentro» e nenhum placeholder**; com captura real: `img` + `alt` escrito + legendas do H1 |
| `landing.spec` | LA-37..40 regressão / links legais | `/licenca`, `/privacidade`, `/termos` no rodapé (≥ 44, sublinhado); nada de `web\` |
| `onboarding.spec` | F-09/LA-18…25 | fora do H2 (L-02/L-03 do H1; outro card) |

## 5 · Comandos (reprodutível)

```bash
# 1) regerar CSS + catálogo + amostras (lê prints/medicoes.json p/ §5 e alturas de página)
python3 ux/20-landing-ui/03-dossiers/gerar_catalogo.py
# 2) medir (Playwright/Chromium) → prints/medicoes.json + PNGs
node ux/20-landing-ui/03-dossiers/medir.mjs
# 3) abrir o catálogo
python3 -m http.server 8120 --directory ux/20-landing-ui     # http://localhost:8120/
# 4) amostra 1:1 no tema claro
#    telas/landing.html?tema=claro   (idem landing-boot / landing-offline / landing-erro)
```
Ordem: **gerar → medir → gerar** (a segunda geração embute `pagina_altura` e §5 com os números medidos).

## 6 · Fora do H2

Implementar no app (`router.js`, `App.jsx`, `Publicas.jsx`, `BotaoTema`, `tema.js`), alterar `ux\04…08`, copy nova (a copy é o H1 `03`), capturar telas do app (H3/U5), textos legais (`Legais.jsx`), `/campanhas` vazia e L-02…L-05, preços/assinatura/`web\` do original.

## SOURCES (NAVEGAÇÃO — CAMADA 3)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\index.html` → §6 (tabelas de handoff) + §4 (quadros)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\css\landing-ui.css` → fonte única
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\prints\medicoes.json` → números citados (incl. `com_faixa` e `theme_color`)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\gerar_catalogo.py` → markup exato (id única por quadro via prefixo `p`)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\telas\landing.html` → head real (title, description, canonical, og, theme-color) + script de tema antes do paint
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\deltas-para-U4-U5-U6.md` → `theme-color` obrigatório (L49), splash×MED-BOOT (L36)
