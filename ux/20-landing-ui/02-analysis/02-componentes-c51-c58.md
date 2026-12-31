# 20 · UI · 02 · Componentes — reuso do DS (5) + novos C51…C58

- **Card:** H2 · **Data:** 2026-12-30 · **Lê antes:** DS `ux\05-design-system\index.html` (C1 `:392`, C9 `:639`, C11 `:664`, C13 `:706`, C23 `:1885`), `ux\14-auth-ui\css\auth-ui.css` (tokens + C1/C2/C17/C18/C23/C24–C32); H1 `ux\19-landing\02-analysis\04` §4 (atributos e semântica).
- **Convenção:** `[V]` medido (`03-dossiers\prints\medicoes.json`); `[D]` decisão desta camada; classes em `code` existem em `css\landing-ui.css`.

## 1 · Reuso obrigatório do DS (mesmas classes, mesmos tokens)

| Componente do DS | Classes | Onde na landing | Fonte no CSS |
|---|---|---|---|
| **C1 Botão** — primário, secundário, `--48`, `--icone`, `--terciario` | `.ms-btn` · `.ms-btn--primario` · `--secundario` · `--48` · `--icone` · `--terciario` | [Criar conta] (hero + fecho) primário 48; [Entrar] (hero + fecho) secundário 48; [Tentar de novo] (faixa) secundário 48; botão de tema = `ms-btn--icone ms-btn--terciario` (44×44); skip-link | `auth-ui.css` (literal) |
| **C9 Feed — mensagem** | `.ms-feed` · `.ms-evento` · `--p2` · `__cabecalho` `__autor` `__hora` `__corpo` | arte ilustrativa «Mesa»: Léo · 20:41 · «vou abrir a porta devagar» | copiado em `extensoes-landing.css` (`[DS]`) |
| **C11 Feed — rolagem** | `.ms-evento--rolagem` · `--p6` · `.ms-rolagem__equacao` `__expr` `__dado` `__sinal` `__total` `__veredito` `__detalhe` | arte ilustrativa «Mesa»: Rafa · `1d20+5 → 14 + 5 = 19` · «Total 19 vs CD 15» | copiado (`[DS]`) |
| **C13 Selo** | `.ms-selo` · `--atencao` · `--info` | veredito «Passou · CD 15» (arte ilustrativa) — `.ms-selo--atencao` | copiado (`[DS]`) |
| **C23 Marca + splash** | `.ms-marca` · `__simbolo` · `__nome` · `#i-dado` | boot LN-02 (lockup 96 + «Mestral» 34); `#i-dado` é o símbolo do cabeçalho (24), do herói (40) e da prancha (184) | `auth-ui.css` (literal) |

Não foram trazidos: C2/C17/C18 do auth (a landing não tem campo, esqueleto nem alerta inline — o boot é o lockup do C23 e a faixa é C57 com os tokens de info/erro), C3–C8/C12 (fora do escopo). **Nenhum hex novo** sai desses componentes.

## 2 · Componentes novos (C51…C58)

### C51 · Tela, cabeçalho, skip-link e coluna — `.ms-land*`

- **Estrutura:** `<div class="ms-land">` (contêiner `container-type: inline-size`, `min-height: 100dvh`, `position: relative`) → `<a class="ms-land-pular" href="#conteudo">` → `<header class="ms-land-topo">` → (faixa C57) → `<main class="ms-land__principal" id="conteudo" tabindex="-1">` → `<div class="ms-land-conteudo">` → `<footer class="ms-land-rodape">`.
- **Cabeçalho:** `min-height: var(--altura-cabecalho)` (56); `__marca` = `<a href="/" aria-label="Mestral — início">` com `__simbolo` (24 px, `--cor-primaria`) + `__nome` «Mestral» (serif `--t-lg` 700); `__tema` = botão `aria-label` «Mudar para o tema claro» / «Mudar para o tema escuro» (ícone `#i-sol` no escuro, `#i-lua` no claro), `margin-left: auto` (44×44 `[V]`). O `<header>` é o `banner` implícito, não tem `role`.
- **Coluna:** `--largura-landing: 1120px`; padding lateral 16 (360) → 24 (≥ 720).
- **Skip-link:** `.ms-land-pular` fica `left: -9999px` e no `:focus` volta a `left: 0` (âncora do rodapé de leitura). `[V]` focado no 1º Tab, `left = 0`, `h = 47`.
- **`main`:** `tabindex="-1"` + `.ms-land__principal:focus{outline:none}` (alvo do skip-link, não é controle).
- **Aria:** `lang="pt-BR"` no documento; `header`/`main`/`footer` únicos.

### C52 · Herói — `.ms-land-hero*`, `.ms-land-kicker`, `.ms-land-convite`, `.ms-land-hero__prancha`

- **Dom:** `.ms-land-hero > .ms-land-hero__texto >` `p.ms-land-kicker` · `.ms-land-hero__marca` (`svg.ms-land-hero__simbolo` `aria-hidden` + `h1.ms-land-hero__titulo tabindex="-1"`) · `p.ms-land-hero__frase` · `.ms-land-hero__acoes` (`a.ms-btn.ms-btn--primario.ms-btn--48` → `/criar-conta` · `a.ms-btn.ms-btn--secundario.ms-btn--48` → `/entrar`) · `p.ms-land-convite`; e `.ms-land-hero__prancha` (`aria-hidden`) com `svg.ms-land-prancha__simbolo width=184 height=184`.
- **Tipografia:** kicker 12/600 `--cor-primaria`, `letter-spacing: --esp-letra-kicker`, **sem `text-transform`** (mantém «5e»); `h1` 34 px (`--land-hero-titulo-sm`) em 360 → 56 px (`--land-hero-titulo-lg`) em ≥ 720, serif, `letter-spacing: -.015em`, `text-wrap: balance`; frase 16 px (`--land-hero-frase-sm`) → 20 px (`--land-hero-frase-lg`), `--cor-texto-2`, `max-width 40ch` → `60ch`, `text-wrap: pretty`; convite 13 px `--cor-texto-2` (texto, **sem link**).
- **CTAs:** 360 — pilha `width: 100%` (48+12+48); ≥ 720 — linha `flex-wrap`, `min-width 172px`, `padding 0 --esp-5`. Primário âmbar preenchido + texto `--cor-texto-sobre-primaria`; secundário contorno `--cor-borda-campo`. Foco: anel global `:focus-visible` 2 px `--cor-foco` offset 2.
- **Prancha (≥ 720 só):** `display: flex; align-items: center; justify-content: center; min-height: var(--land-prancha-min)` (216); `background: --cor-superficie-1; border: 1px solid --cor-linha; border-radius: --raio-lg; box-shadow: --sombra-2`; símbolo 184 px `--cor-primaria`.
- **Estados:** hover (`--cor-primaria-hover`/`--cor-superficie-2`), active (pressionado + `translateY(1px)`), foco (anel), `is-foco` (quadro LN-05), reduzido (sem animação). **Sem disabled** (são links).
- **Aria:** 1 `h1`; símbolo e prancha `aria-hidden`; CTA tem nome acessível = texto.

### C53 · Seções e prova ilustrativa — `.ms-land-secao*`, `.ms-land-prova__*`, `.ms-land-ficha*`

- **Dom:** `<section class="ms-land-secao ms-land-prova" aria-labelledby="h-prova">` → `<h2 class="ms-land-secao__titulo">` «A mesa por dentro» → `.ms-land-prova__grade` → 2 × `<figure class="ms-land-prova__quadro">` (`.ms-land-prova__art` + `<figcaption class="ms-land-prova__legenda">`).
- **Arte 1 (Mesa):** `.ms-land-prova__art` (`--cor-superficie-1`, filete, `--raio-lg`, `min-height: --land-prova-alt` 212, padding 12) → `p.ms-land-prova__rot` «Exemplo ilustrativo · mesa» (mono 11/600 uppercase `--cor-texto-2`) → `.ms-feed` com C9 (Léo) + C11 (Rafa) + C13 (`.ms-selo--atencao`). `.ms-land-prova__art .ms-evento{ box-shadow: none }` (o evento fica plano dentro do painel). Legenda: «Mesa: chat e rolagem ao vivo.»
- **Arte 2 (Ficha):** `p.ms-land-ficha__quem` «Lira» (serif 20 700) + `<span>` «Guerreira 1 · Humana · Soldado»; `<dl class="ms-land-ficha__dados">` com 4 `.ms-land-ficha__dado` (dt 11/600 uppercase `--cor-texto-2`, dd mono `--t-2xl` 26/700 `--cor-texto`, S2 + filete): PV 9/12 · CA 16 · Iniciativa +2 · Perc. passiva 11; `<ul class="ms-land-ficha__pericias">` (li flex, filete no topo, 13 px): Atletismo (FOR) **+5** · Percepção (SAB) **+1** (valor `--cor-primaria` mono). Legenda: «Ficha: CA, PV e perícias calculados.»
- **Responsivo:** grade 1 col (360) → 2 col `--esp-6` (≥ 720); `dados` 2 col → 4 col (`repeat(4, minmax(0,1fr))`).
- **Honestidade:** o rótulo mono está **em cada arte**; nunca «captura». Se H3/U5 trocar por captura real: `<img width height alt loading="lazy">` + as mesmas legendas do H1 `03` §1.2; se não houver, remover a seção (LA-10).

### C54 · Blocos de valor — `.ms-land-blocs__grade`, `.ms-land-bloco*`

- `<section class="ms-land-secao ms-land-blocs" aria-labelledby="h-blocs">` + `h2` «O que tem na mesa» + `.ms-land-blocs__grade` com 4 `<article class="ms-land-bloco">`: `p.ms-land-bloco__num` (mono 12/600 `--cor-primaria`, `aria-hidden`), `h3.ms-land-bloco__titulo` (serif 20 700), `p.ms-land-bloco__texto` (15/1.55 `--cor-texto-2`, `max-width 52ch`, `text-wrap: pretty`).
- Textos: **literais do H1 `03` §1.3** (Mesa ao vivo · Ficha que faz as contas · Regra à mão e NPCs da mesa · Sem sinal, a mesa continua).
- 360: coluna, `padding: 20 0`, filete `--cor-linha` no topo de cada bloco. ≥ 720: `repeat(2, minmax(0,1fr))` com `column-gap: --esp-9` (48), `padding 24 0`, seção com `padding-top: --esp-8` (40) → `h2` em ≈ 722 (abaixo da dobra de 720).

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
- **Layout:** flex `wrap`, gap `8 12`, padding `12 16` (360) / `12 24` (≥ 720); texto `flex: 1 1 180px` (preenche a linha; no 360 o botão desce quando não cabe). No 360 a faixa tem ~ 105–110 px (erro) e ~ 52 px (offline) — `h1` ainda em 172/228 (< 400 ✓ `[V]`).

### C58 · Boot — `.ms-land-boot*` (reusa C23)

- **Dom:** `<div class="ms-land-boot" aria-busy="true">` → `<span class="ms-marca" aria-hidden="true">` (`svg.ms-marca__simbolo` 96 `#i-dado` + `span.ms-marca__nome` «Mestral» 34) → `<p class="ms-land-boot__status" role="status">Abrindo o Mestral…</p>`.
- **Layout:** coluna centrada, `min-height: 100dvh`, gap 20, padding 40 16; `--cor-fundo`.
- **Movimento:** `ms-land-boot-marca` (opacity 0 + scale .97 → 1, `--dur-lenta`); `prefers-reduced-motion` → `none`.
- **Aria:** `role="status"` só na mensagem; lockup `aria-hidden`; **sem** botão/campo, sem `role="dialog"`, sem armadilha (`[V]`: boot tem `status 1` + `busy 1` por quadro; `alert 0`).

## 3 · Matriz de estados por componente [D]/[V]

| Componente | normal | hover | focus-visible | active | reduzido | observação |
|---|---|---|---|---|---|---|
| C1 CTA primário | âmbar `--cor-primaria` | `--cor-primaria-hover` | anel `--cor-foco` 2/2 | `--cor-primaria-pressionada` + translateY 1 | transições ~0 | `[V]` 48 alt, 9,72:1 / 6,41:1 |
| C1 CTA secundário | contorno `--cor-borda-campo` | S2 + borda texto-2 | anel | S3 + translateY 1 | ~0 | `[V]` borda 4,6:1 / 4,38:1 |
| C1 botão de tema (ícone 44) | `--cor-texto-2` | texto + S1 | anel | S2 | ~0 | `[V]` 44×44 |
| C52 prancha / símbolos | S1+filete+sombra / âmbar | — | — | — | sem animação | decorativo `aria-hidden` |
| C53 arte ilustrativa | S1 + eventos (C9/C11) | — | — | — | — | rótulo «Exemplo ilustrativo» |
| C57 faixa | info | — | botão [Tentar de novo] anel | — | — | `role="status"` na mensagem |
| C58 boot | lockup+status | — | — | — | sem animação | `aria-busy="true"` |

## SOURCES (NAVEGAÇÃO — CAMADA 3)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\css\extensoes-landing.css` → CSS dos C51…C58 + blocos [DS] copiados
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\gerar_catalogo.py` → markup exato de cada componente (funções `topo_html`, `hero_html`, `prova_html`, `blocos_html`, `fecho_html`, `rodape_html`, `faixa_html`, `boot_html`)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\index.html` → palco dos 8 componentes (§2 do catálogo)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\prints\medicoes.json` → alvos e contraste por tema
