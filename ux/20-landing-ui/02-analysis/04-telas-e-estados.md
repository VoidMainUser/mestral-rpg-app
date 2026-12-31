# 20 · UI · 04 · Telas, estados e amostras (LN-01…LN-05)

- **Card:** H2 · **Data:** 2026-12-30 · **Lê antes:** H1 `ux\19-landing\02-analysis\02` §4 (matriz de estados), `04` §2–5 (estruturas, foco, atributos, alvos); `03` §1.5 (copy dos estados).
- **Convenção:** `[V]` medido neste pacote (`03-dossiers\prints\medicoes.json`); `[D]` decisão H2; `[NV]` não verificado.

## 1 · Os 5 códigos

| Código | Nome | Variante | O que mostra | Ações |
|---|---|---|---|---|
| **LN-01** | Landing `/` deslogado (padrão) | `padrao` | herói + prova ilustrativa + 4 blocos + fecho + rodapé | [Criar conta] ×2, [Entrar] ×2, botão de tema, 3 links legais |
| **LN-02** | Boot (sessão sendo checada) | `boot` | só o lockup `#i-dado`+«Mestral» e `<p role="status">` «Abrindo o Mestral…»; `aria-busy="true"`; **sem landing**, **sem formulário** | nenhuma (espera) |
| **LN-03** | Offline | `offline` | landing inteira + faixa info sob o cabeçalho (`role="status"`) «Você está sem conexão. Esta página abre offline; criar conta e entrar precisam de internet.» | iguais a LN-01; CTAs continuam (o Auth v2 dirá «precisa de conexão») |
| **LN-04** | Erro de boot (5xx / sem rede) | `erro` | landing inteira + faixa erro (`role="status"`) «Não consegui falar com o servidor agora. Tente de novo em instantes.» + **[Tentar de novo]** (48, secundário) | [Tentar de novo] → refaz o boot |
| **LN-05** | Foco visível em [Criar conta] | `foco` | LN-01 com `.is-foco` no [Criar conta] primário (anel 2 px `--cor-foco`, offset 2) — quadro de teste do `:focus-visible` | (ilustrativo) |

**Fora do H2:** L-02…L-05 do H1 (`/campanhas` vazia, convite colado, só-jogadora, mista) e o redirect do logado em `/` — pertencem ao U4/U5 ou a outro card.

## 2 · Matriz de estados × copy (literal do H1 `03` §1.5)

| Estado | Gatilho | UI | Anúncio |
|---|---|---|---|
| Boot | `auth.carregando` checando sessão/status | LN-02: `.ms-land-boot` (`aria-busy="true"`, lockup `aria-hidden`, status visível) | `<p role="status">` «Abrindo o Mestral…» |
| Padrão | boot ok, sem sessão | LN-01 | — (nada anunciado além da página) |
| Offline | sem rede, sessão sabida ausente / cache do shell | LN-01 + `.ms-land-faixa` (info) | `<p class="ms-land-faixa__texto" role="status">` |
| Erro de boot | `/api/auth/me` ou `/status` falham (5xx/sem rede sem cache) | LN-01 + `.ms-land-faixa--erro` + [Tentar de novo] | idem (erro é **status**, não `alert` — H1 `04` §4) |
| Carregando longo (> 10 s) | boot sem resposta | vira erro de boot (mesma faixa + [Tentar de novo]) | idem |

`[V]` nos 24 quadros: `role="status"` = 12 (4 offline + 4 erro + 4 boot), `role="alert"` = **0**, `aria-busy="true"` = 4 (LN-02).

## 3 · Dobra e overflow por código [V] (tema escuro; claro idêntico)

| Quadro | `h1` topo | [Criar conta] topo | [Entrar] topo | altura real | overflow-x |
|---|---|---|---|---|---|
| LN-01 · 360 | 108 | **244** | **304** | 2395 | 0 |
| LN-01 · 1280 | 102 | **245** | 245 | 1388 | 0 |
| LN-02 · 360 | — | — | — | 800 | 0 |
| LN-02 · 1280 | — | — | — | 720 | 0 |
| LN-03 · 360 | 172 | 308 | 368 | 2459 | 0 |
| LN-03 · 1280 | 149 | 292 | 292 | 1435 | 0 |
| LN-04 · 360 | 228 | 364 | 424 | 2515 | 0 |
| LN-04 · 1280 | 175 | 318 | 318 | 1461 | 0 |
| LN-05 · 360 | 108 | 244 | 304 | 2395 | 0 |
| LN-05 · 1280 | 102 | 245 | 245 | 1388 | 0 |

- **Contrato H1 `04` §2.2:** 360 → `h1` + herói acima de 800 (`hero_fim` 427), [Criar conta] 244 < 400, [Entrar] 304 < 560 → **cumprido** nos 3 estados com faixa (LN-03: 308/368; LN-04: 364/424 — todos < 560). 1280 → herói (341) **e prova (682) ≤ 720** → cumprido; CTA primário < 720 em todos (245 / 292 / 318).
- **Amostras standalone** (`telas\landing.html`): 360 → h1 108 · cta1 244 · cta2 304 · hero_fim 427 · prova_fim 1161 · fecho 2011 · altura 2395 · overflow 0. 1280 → h1 102 · cta1 245 · hero_fim 341 · prova_fim 682 · fecho 1141 · altura 1388 · overflow 0.
- **`<title>`** «Mestral RPG — sua mesa de D&D 5e 2024 ao vivo» e **canonical** `https://mestral-rpg.com.br/` medidos na amostra `[V]` (H1 `03` §1.1 literais; `og:image` omitido — só com captura real).
- **Altura real** alimenta os 4 quadros «página inteira» do catálogo (360: 2395; 1280: 1388) — moldura exata, sem rolagem interna.

## 4 · Ordem de Tab, foco e teclado [V]

Medido na amostra `telas\landing.html` (360×800; a mesma lista em 1280 — o DOM é o mesmo):

| # | Elemento | Ação | Medida |
|---|---|---|---|
| 1 | Skip-link «Pular para o conteúdo» → `#conteudo` | — | visível no foco: `left 0`, `h 47` |
| 2 | Marca «Mestral — início» → `/` | — | 98×44 |
| 3 | Botão de tema («Mudar para o tema claro») | alterna Escuro ⇄ Claro | 44×44 |
| 4 | Herói **[Criar conta]** → `/criar-conta` | — | 48 alt × 328 (360) / 172+ (1280) |
| 5 | Herói **[Entrar]** → `/entrar` | — | idem |
| 6–7 | Fecho **[Criar conta]**, **[Entrar]** | — | idem |
| 8–10 | Rodapé [Licença e créditos], [Privacidade], [Termos] | — | ≥ 44 |
| 11 | → `body` (fim da página; o navegador segue para a chrome) | — | **armadilha = 0** |

- **`document.activeElement` ao abrir = `BODY`** (sem autofocus; nenhum campo na landing).
- **Tema:** clique no botão → `data-tema` `escuro` → `claro` e `aria-label` «Mudar para o tema claro» → «Mudar para o tema escuro» `[V]`; ícone `#i-sol` → `#i-lua`; persiste em `localStorage.mestral.tema` (script da amostra, padrão do app — ADR-0009, tema antes do paint via `?tema`/storage no `<head>`).
- **Teclado:** Tab/Shift+Tab percorrem a ordem; Enter/Space acionam links/botões; nenhum handler global intercepta setas/Espaço; **sem dialogs**, sem trap.
- **Foco visível:** anel 2 px `--cor-foco` com `outline-offset: 2px` (global `:focus-visible` do `auth-ui.css`); `h1` (`tabindex="-1"`) e `main` (alvo do skip-link) não mostram anel; `.is-foco` só existe para o quadro LN-05.
- **Skip-link** `#conteudo` → `<main id="conteudo" tabindex="-1">` → `.ms-land__principal:focus{outline:none}`.

## 5 · Aria e semântica (conferido no markup gerado)

| Elemento | Tag / atributos | Nota |
|---|---|---|
| Documento | `lang="pt-BR"`; `<title>` e `meta description`/`canonical` da landing (na amostra `landing.html`) | `theme-color #12100d` (escuro) |
| Landmarks | `<header class="ms-land-topo">` (banner) · `<main class="ms-land__principal" id="conteudo" tabindex="-1">` · `<footer class="ms-land-rodape">` | um cada |
| Headings | **um `h1`** «Mestral RPG» (`tabindex="-1"`); `h2`: «A mesa por dentro», «O que tem na mesa», «Comece a sua mesa»; `h3`: 4 blocos | nenhum nível pulado |
| Marca do topo | `<a href="/" aria-label="Mestral — início">` com `#i-dado` `aria-hidden` + texto «Mestral» | |
| Botão de tema | `<button type="button">` 44×44, `aria-label` «Mudar para o tema claro/escuro» | ícone `aria-hidden` |
| CTAs | `<a class="ms-btn ms-btn--primario|secundario ms-btn--48" href="/criar-conta|/entrar">`; nome acessível = texto | nunca `<div onClick>` |
| Linha do convite | `<p class="ms-land-convite">` sem link | H1 `03` §1.2 |
| Seções | `<section aria-labelledby="h-…">` (prova, blocos) e `<section aria-labelledby>` no fecho | ids únicos por quadro (`prefixo` do gerador) |
| Figuras | `<figure>` + figcaption; arte = `<div>`/DS; `Exemplo ilustrativo · mesa/ficha` visível | se captura real: `<img width height alt loading="lazy">` |
| Símbolos | `#i-dado` decorativo: `aria-hidden="true" focusable="false"` (topo, herói, prancha, boot) | |
| Faixa | `<div class="ms-land-faixa">` + `svg aria-hidden` + `<p role="status">`; erro: `<button type="button">[Tentar de novo]` irmão | erro = status, não alert |
| Boot | `<div class="ms-land-boot" aria-busy="true">`, lockup `aria-hidden`, `<p role="status">` | sem foco/campo |
| Rodapé | `<nav aria-label="Legal">` com `<ul>` de 3 links | |

## 6 · Amostras e quadros (o que existe em disco)

- **Catálogo** `index.html`: §4 = **24 quadros 1:1** — 20 de dobra (`LN-01…LN-05 × 360/1280 × escuro/claro`, moldura 360×800 / 1280×720) + 4 «página inteira» (`LN-01 × 2 vp × 2 temas`, moldura 360×2395 / 1280×1388). Cada `<figure class="fr">` tem botão **Tema** próprio; os seletores do topo trocam tema e viewport de todos (JS `CAT_JS`); `.fr__tela` esconde a barra de rolagem para a largura da tela ficar exata.
- **Amostras 1:1 standalone:** `telas\landing.html` (LN-01, `?tema=claro`, botão de tema vivo, `<head>` de SEO real com canonical), `landing-boot.html`, `landing-offline.html`, `landing-erro.html`.
- **Prints** (`03-dossiers\prints\`): 20 PNG 1:1 — `ln-01-{360,1280}-{escuro,claro}` (+ `-full`), `ln-02-boot-*`, `ln-03-offline-*`, `ln-04-erro-*`, `cat-topo`, `cat-telas`, `cat-medidas`.

## SOURCES (NAVEGAÇÃO — CAMADA 3)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\prints\medicoes.json` → `dobra`, `standalone`, `foco`, `pagina_altura`, `por_quadro`
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\medicoes-landing-ui.md` → saída comentada quadro a quadro
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\telas\landing.html` → amostra LN-01 (tema vivo, SEO)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\telas\landing-erro.html` → amostra LN-04 (faixa erro + [Tentar de novo])
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\index.html` → §4 com os 24 quadros
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\gerar_catalogo.py` → variantes LN-01…LN-05 (`landing_wrap`, `landing_body`)
