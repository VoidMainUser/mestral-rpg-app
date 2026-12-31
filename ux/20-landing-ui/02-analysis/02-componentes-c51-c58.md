# 20 · UI · 02 · Componentes — reuso do DS (2) + novos C51…C58 (C53 reservado)

- **Card:** H2 · FIX4 (ajustes R3) · **Data:** 2026-12-30 · **Lê antes:** DS `ux\05-design-system\index.html` (C1 `:392`, C23 `:1885`), `ux\14-auth-ui\css\auth-ui.css` (tokens + C1/C2/C17/C18/C23/C24–C32); H1 `ux\19-landing\02-analysis\04` §4 (atributos e semântica).
- **Convenção:** `[V]` medido (`03-dossiers\prints\medicoes.json`); `[D]` decisão desta camada; classes em `code` existem em `css\landing-ui.css`.
- **Mudança da FIX4:** a seção de prova ilustrativa saiu (LA-10 / REV4-03) → **C53 fica reservado** (não renderizado) e **C9/C11/C13 do DS não entram** no pacote (eram só da arte ilustrativa).

## 1 · Reuso do DS (mesmas classes, mesmos tokens)

| Componente do DS | Classes | Onde na landing | Fonte no CSS |
|---|---|---|---|
| **C1 Botão** — primário, secundário, `--48`, `--icone`, `--terciario` | `.ms-btn` · `.ms-btn--primario` · `--secundario` · `--48` · `--icone` · `--terciario` | [Criar conta] (hero + fecho) primário 48; [Entrar] (hero + fecho) secundário 48; [Tentar de novo] (faixa) secundário 48; botão de tema = `ms-btn--icone ms-btn--terciario` (44×44); skip-link | `auth-ui.css` (literal) |
| **C23 Marca + splash** | `.ms-marca` · `__simbolo` · `__nome` · `#i-dado` | o `#i-dado` é o símbolo do topo (24), do hero (40, nos dois viewports) e da prancha (148, só ≥ 720); o boot LN-02 reusa o **lockup** `.ms-marca`, mas **não** é o splash C23 (`04-telas` §1.1) | `auth-ui.css` (literal) |

Não foram trazidos: C9/C11/C13 (feed/rolagem/selo — só a arte ilustrativa usava; saiu com a prova), C2/C17/C18 do auth (a landing não tem campo, esqueleto nem alerta inline — a faixa é C57 com os tokens de info/erro), C3–C8/C12 (fora do escopo). **Nenhum hex novo** sai desses componentes.

## 2 · Componentes novos (C51…C58; C53 reservado)

### C51 · Tela, cabeçalho, skip-link e coluna — `.ms-land*`

- **Estrutura:** `<div class="ms-land">` (contêiner `container-type: inline-size`, `min-height: 100dvh`, `position: relative`) → `<a class="ms-land-pular" href="#conteudo">` → `<header class="ms-land-topo">` → (faixa C57) → `<main class="ms-land__principal" id="conteudo" tabindex="-1">` → `<div class="ms-land-conteudo">` → `<footer class="ms-land-rodape">`.
- **Cabeçalho:** `min-height: var(--altura-cabecalho)` (56); `__marca` = `<a href="/" aria-label="Mestral — início">` com `__simbolo` (24 px, `--cor-primaria`) + `__nome` «Mestral» (serif `--t-lg` 700); `__tema` = botão `aria-label` «Mudar para o tema claro» / «Mudar para o tema escuro» (ícone `#i-sol` no escuro, `#i-lua` no claro), `margin-left: auto` (44×44 `[V]`). O `<header>` é o `banner` implícito, não tem `role`.
- **Coluna:** `--largura-landing: 1120px`; padding lateral 16 (360) → 24 (≥ 720).
- **Skip-link:** `.ms-land-pular` fica `left: -9999px` e no `:focus` volta a `left: 0`. `[V]` focado no 1º Tab, `left = 0`, `h = 47`.
- **`main`:** `tabindex="-1"` + `.ms-land__principal:focus{outline:none}` (alvo do skip-link, não é controle).
- **Aria:** `lang="pt-BR"` no documento; `header`/`main`/`footer` únicos.

### C52 · Herói — `.ms-land-hero*`, `.ms-land-kicker`, `.ms-land-convite`, `.ms-land-hero__prancha`

- **Dom:** `.ms-land-hero > .ms-land-hero__texto >` `p.ms-land-kicker` · `.ms-land-hero__marca` (`svg.ms-land-hero__simbolo` `aria-hidden` + `h1.ms-land-hero__titulo tabindex="-1"`) · `p.ms-land-hero__frase` · `.ms-land-hero__acoes` (`a.ms-btn.ms-btn--primario.ms-btn--48` → `/criar-conta` · `a.ms-btn.ms-btn--secundario.ms-btn--48` → `/entrar`) · `p.ms-land-convite`; e `.ms-land-hero__prancha` (`aria-hidden`) com `svg.ms-land-prancha__simbolo width=148 height=148`.
- **Tipografia:** kicker 12/600 `--cor-primaria`, `letter-spacing: --esp-letra-kicker`, **sem `text-transform`** (mantém «5e»); `h1` 34 px (`--land-hero-titulo-sm`) em 360 → 56 px (`--land-hero-titulo-lg`) em ≥ 720, serif, `letter-spacing: -.015em`, `text-wrap: balance`; frase 16 px (`--land-hero-frase-sm`) → 20 px (`--land-hero-frase-lg`), `--cor-texto-2`, `max-width 40ch` → `60ch`, `text-wrap: pretty`; convite 13 px `--cor-texto-2` (texto, **sem link**). **Frase (literal do FIX2):** «A mesa do seu grupo de D&D 5e 2024, no celular: chat e rolagem em tempo real, fichas que se calculam sozinhas.» — sem «ao vivo» (REV4-01).
- **Símbolo do herói:** 40×40 (`--land-simbolo-hero-sm`) **nos dois viewports** — em ≥ 720 não há mais `display:none` (REV4-06) `[V]` (`simbolo_hero.visivel = true` em 360 e 1280).
- **CTAs:** 360 — pilha `width: 100%` (48+12+48); ≥ 720 — linha `flex-wrap`, `min-width 172px`, `padding 0 --esp-5`. Primário âmbar preenchido + texto `--cor-texto-sobre-primaria`; secundário contorno `--cor-borda-campo`. Foco: anel global `:focus-visible` 2 px `--cor-foco` offset 2.
- **Prancha (só ≥ 720):** `display: flex; align-items: center; justify-content: center; min-height: var(--land-prancha-min)` (180); `background: --cor-superficie-1; border: 1px solid --cor-linha; border-radius: --raio-lg; box-shadow: --sombra-2`; símbolo **148 px** `--cor-primaria`. largura máx. **240 px** (`max-width: 240px; justify-self: end` → placa ~4:3, não faixa larga). `[V]` 240×182 em 1280, oculta em 360. É **placa de marca** decorativa — não é prova nem captura (LD-02).
- **Estados:** hover (`--cor-primaria-hover`/`--cor-superficie-2`), active (pressionado + `translateY(1px)`), foco (anel), `is-foco` (quadro LN-05), reduzido (sem animação). **Sem disabled** (são links).
- **Aria:** 1 `h1`; símbolo e prancha `aria-hidden`; CTA tem nome acessível = texto.

### C53 · Seção de prova — **RESERVADO (não renderizado)**

- **Estado na FIX4:** sem captura real da Mesa e da Ficha **não existe** a seção «A mesa por dentro» — zero `<figure>`/`<img>`, zero placeholder e nenhum `h2` (LA-10 P0; REV4-03). `[V]` `figuras = 0` em 360 e 1280; o HTML gerado não tem `figure`, `figcaption`, `ms-land-prova*` nem `ms-land-ficha*`.
- **CSS:** o bloco `.ms-land-secao`/`.ms-land-secao__titulo` ficou (é das seções em geral); as regras de arte/ficha-sidlakan removidas de `extensoes-landing.css` (comentário `C53 … RETIRADO`).
- **Quando houver captura (H3/U5):** `<section class="ms-land-secao ms-land-prova" aria-labelledby="h-prova">` → `<h2>` «A mesa por dentro» → `2 × <figure><img width height alt loading="lazy"><figcaption>` com as legendas do H1 `03` §1.2 («Mesa: chat e rolagem ao vivo.» / «Ficha: CA, PV e perícias calculados.»), `alt` escrito do que aparece, grade 2 colunas em ≥ 720; e então `og:image` 1200×630. **Não copiar arte ilustrativa como prova.**

### C54 · Blocos de valor — `.ms-land-blocs__grade`, `.ms-land-bloco*`

- `<section class="ms-land-secao ms-land-blocs" aria-labelledby="h-blocs">` + `h2` «O que tem na mesa» + `.ms-land-blocs__grade` com 4 `<article class="ms-land-bloco">`: `p.ms-land-bloco__num` (mono 12/600 `--cor-primaria`, `aria-hidden`), `h3.ms-land-bloco__titulo` (serif 20 700), `p.ms-land-bloco__texto` (15/1.55 `--cor-texto-2`, `max-width 52ch`, `text-wrap: pretty`).
- Textos: **literais do H1 `03` §1.3 pós-FIX2** (Mesa ao vivo · Ficha que faz as contas — com «em 1 toque» · Regra à mão e NPCs da mesa — com «as notas dele ficam só com ele» · Sem sinal, a mesa continua). REV4-02.
- 360: coluna, `padding: 20 0`, filete `--cor-linha` no topo de cada bloco. ≥ 720: `padding-top: --esp-8` (40) na **seção** (empurra o `h2` junto — REV4-08), `h2` com `margin-bottom: --esp-6` (24), grade `repeat(2, minmax(0,1fr))` com `column-gap: --esp-9` (48), `padding 24 0`. `[V]` `h2` em **451** (360) e **381** (1280, dentro da dobra de 720).

### C55 · Fecho — `.ms-land-fecho*`

- `<section class="ms-land-fecho" aria-labelledby="h-fecho">` → `h2.ms-land-fecho__titulo` «Comece a sua mesa» → `.ms-land-fecho__acoes` (2 CTAs, os mesmos do herói).
- Banda `--cor-superficie-1`, `border: 1px solid --cor-linha`, `--raio-lg`, padding `24 16` (360) / `20 24` (≥ 720); em ≥ 720 `flex-direction: row; justify-content: space-between;` título `--t-3xl` 34, botões `min-width 172`.

### C56 · Rodapé — `.ms-land-rodape*`

- `<footer class="ms-land-rodape"><div class="ms-land-conteudo ms-land-rodape__linha">` → `<nav aria-label="Legal"><ul class="ms-land-rodape__links">` (3 `<li><a>`: `/licenca` «Licença e créditos» · `/privacidade` «Privacidade» · `/termos` «Termos») + `p.ms-land-rodape__credito` (literais do H1 `03` §1.4).
- Links: `min-height: var(--alvo-min)` 44, `padding 0 8` (1º com `padding-left: 0`), 13/600 `--cor-primaria`, `text-decoration: underline` permanente, hover `--cor-primaria-hover` + `--cor-superficie-1`, `border-radius --raio-sm`.
- Filete `--cor-linha` full-bleed no topo do `footer`; padding `12 0 40`; crédito 13/1.5 `--cor-texto-2`, `max-width 68ch` (360) → `none` (≥ 720, 1 linha).

### C57 · Faixa de estado — `.ms-land-faixa`, `--erro`, `__icone/__texto/__acao`

- **Dom:** `<div class="ms-land-faixa">` (+ `ms-land-faixa--erro`) → `svg.ms-land-faixa__icone` (`aria-hidden`; `#i-info` offline, `#i-alerta` erro) → `<p class="ms-land-faixa__texto" role="status">` → (erro) `<button type="button" class="ms-btn ms-btn--secundario ms-btn--48 ms-land-faixa__acao">Tentar de novo</button>`.
- **Tons:** offline `--cor-info-fundo` / borda `--cor-info-borda` / ícone `--cor-info`; erro `--cor-erro-fundo` / `--cor-erro-borda` / ícone `--cor-erro`; texto sempre `--cor-texto`.
- **Layout:** flex `wrap`, gap `8 12`, padding `12 16` (360) / `12 24` (≥ 720); texto `flex: 1 1 180px` (preenche a linha; no 360 o botão desce quando não cabe). `[V]` no 360 a faixa tem 64 px (offline) e 120 px (erro) — `[Criar conta]` em **308** / **364** (< 520, teto LA-02 com faixa).

### C58 · Boot (LN-02) — `.ms-land-boot*` (reusa o lockup do C23; **não é o splash C23**)

- **Dom:** `<div class="ms-land-boot" aria-busy="true">` → `<span class="ms-marca" aria-hidden="true">` (`svg.ms-marca__simbolo` 96 `#i-dado` + `span.ms-marca__nome` «Mestral» 34) → `<p class="ms-land-boot__status" role="status">Abrindo o Mestral…</p>`.
- **Layout:** coluna centrada, `min-height: 100dvh`, gap 20, padding 40 16; `--cor-fundo`.
- **Movimento:** `ms-land-boot-marca` (opacity 0 + scale .97 → 1, `--dur-lenta`); `prefers-reduced-motion` → `none`.
- **Aria:** `role="status"` só na mensagem; lockup `aria-hidden`; **sem** botão/campo, sem `role="dialog"`, sem armadilha (`[V]`: boot tem `status 1` + `busy 1` por quadro; `alert 0`).
- **Fronteira (REV4-05):** o **splash C23** (`ux\12`) é camada irmã do app, 1×/sessão, ≤ 1,2 s, não-bloqueante, sai antes do `h1` e **não conta no MED-BOOT**; este C58 é o **esqueleto de sessão** que vem depois, dentro da árvore do app. Não vira splash e não ganha dispensa por toque/Enter.

## 3 · Matriz de estados por componente [D]/[V]

| Componente | normal | hover | focus-visible | active | reduzido | observação |
|---|---|---|---|---|---|---|
| C1 CTA primário | âmbar `--cor-primaria` | `--cor-primaria-hover` | anel `--cor-foco` 2/2 | `--cor-primaria-pressionada` + translateY 1 | transições ~0 | `[V]` 48 alt, 9,72:1 / 6,41:1 |
| C1 CTA secundário | contorno `--cor-borda-campo` | S2 + borda texto-2 | anel | S3 + translateY 1 | ~0 | `[V]` borda 4,6:1 / 4,38:1 |
| C1 botão de tema (ícone 44) | `--cor-texto-2` | texto + S1 | anel | S2 | ~0 | `[V]` 44×44; troca `data-tema` + `theme-color` |
| C52 prancha / símbolos | S1+filete+sombra / âmbar | — | — | — | sem animação | decorativos `aria-hidden`; símbolo 40 no h1 nos 2 vp |
| C53 prova | — | — | — | — | — | **não renderizado** (LA-10; só com captura real) |
| C54 blocos | filete + mono + h3 + texto | — | — | — | — | 2×2 em ≥ 720 |
| C57 faixa | info / erro | — | botão [Tentar de novo] anel | — | — | `role="status"` na mensagem |
| C58 boot | lockup+status | — | — | — | sem animação | `aria-busy="true"`; não é o splash C23 |

## SOURCES (NAVEGAÇÃO — CAMADA 3)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\css\extensoes-landing.css` → CSS dos C51…C58 (C53 retirado)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\gerar_catalogo.py` → markup exato de cada componente (funções `topo_html`, `hero_html`, `blocos_html`, `fecho_html`, `rodape_html`, `faixa_html`, `boot_html`)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\index.html` → palco dos 7 componentes (§2 do catálogo)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\prints\medicoes.json` → alvos e contraste por tema
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\12-splashscreen.md` → splash C23 (fronteira com o boot, §1.1 de `04-telas`)
