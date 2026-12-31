# Evidência — IB3 · Engrenagem real, sol/lua global, «< Mesa» e barra de topo nos artefatos (wireframes, DS, mockups, protótipo, IA e critérios) + Pages

**Card:** IB3 (`t_647e5062`) · **Data:** 2026-12-31 · **Depende de:** IB1 `t_20347dbf` (`ux\24-barra-topo-icones\`, corrigido `24d785d`, R14b `9305ae8` APROVADO) e IB2 `t_7e265a4f` (`ux\25-barra-topo-icones-ui\`, `e29c4f7`)
**Escopo:** `ux\04-wireframes`, `ux\05-design-system`, `ux\06-mockups`, `ux\07-prototipo` (index + README), `ux\03-arquitetura-informacao.md`, `ux\08-criterios-aceite.md`, este arquivo.
**Fora do escopo (não tocado):** `app\web` (IB4), `ux\24`, `ux\25`, rolagem de código (IB5), `decisoes`, `exemplo`, `original` (`mestral-rpg-app\web` nunca lido). Sem `kanban_create`.
**Fonte da forma:** `ux\25-barra-topo-icones-ui\css\extensoes-topo.css` + `03-dossiers\sprite-topo.svg` (só os **5 `<symbol>`**: engrenagem cheia 8 dentes + furo, sol/lua cheios, `?` refinado, seta mantida) — colados **dentro do `<svg>` que já existia** em cada artefato (aviso R15/REV17-01 acatado: nenhum bloco `SPRITE_ALL` foi copiado; os 13 símbolos extras já estavam no `<svg>` de cada artefato).

## 1 · O que mudou, por arquivo

| Arquivo | O que entrou |
|---|---|
| `ux\05-design-system\index.html` | **Sprite (C68):** 4 símbolos refeitos dentro do `<svg>` existente (`#i-engrenagem` dentes+furo, `#i-sol`, `#i-lua`, `#i-ajuda`; `#i-seta-esquerda` mantido). **3 tokens novos** no `:root` (§2.18): `--icone-topo: 24px`, `--esp-topo: 8px`, `--faixa-subabas-visivel: 45px` (121 → **124**; nenhuma cor nova; iguais nos 2 temas). **5 fichas novas** `article.ds-comp`: **C66** botão de topo só-ícone (44×44, glifo 24, 6 estados, `aria-current` = fundo + borda + barra 16×3 px), **C67** barra de topo da campanha (tema → Ajuda → ⚙, ≤ 3 botões, ordem DOM = visual, respiro 8, elipse no título), **C68** jogo de ícones, **C69** «< Mesa» (`.voltar-link` reutilizado, 69×44, `position: static`, `scroll-margin-top` 53 px), **C70** barra pública/conta (marca · avatar · tema). **C42** reescrito (3 botões + «< Mesa»). Contagens de texto atualizadas (124 / 69 / 49 de 124 / 75). `README.md` com a seção do IB3 e as contagens. |
| `ux\04-wireframes\index.html` | `headM`/`headD` passam a desenhar **`☾` (tema) → `?` Ajuda → `⚙` Configurações** (desktop: `☾ Tema`, `? Ajuda`, `⚙ Configurações`) para **M e J** (`const gear` removido; o `⚙` aparecia só para Mestre). Barras fora do shell (AuthShell `brand`, `plainTopCampanhas`, `plainTopVoltar`) ganham `☾`. `voltarMesaWf` («← Mesa») entra pelo `subCampanha` (acima das sub-abas em **G3, IV-01, CM-03/CM-03T/CM-03U**, e nos ponteiros G1/G2) e no início do `body` de **CM-04** (acima do kicker). **Anotações:** 7 + 7 linhas de `focus` viram `← Campanhas → ☾ Tema → ? Ajuda → ⚙ Configurações`; 6 × `'← Mesa → ?'` → `'← Mesa → ☾ Tema → ? → ⚙'`; 8 × «⚙ Campanha» → «⚙ Configurações»; 2 × `aria-label="Campanha"` → `"Configurações da campanha"`; `Catálogo`, `Minha biblioteca`, `Voltar` idem. Prosa do Card T atualizada (o tema agora também está no topo; cláusula «não entra no cabeçalho» marcada como **superada**, ADR-0009 §5). Nova seção **«Decisão do dono (31/12/2026) — barra de topo, tema global e «< Mesa»»** + linha de rastreabilidade (TO-01…TO-33 · AC-311…AC-343). `README.md` com a seção do IB3. |
| `ux\06-mockups\index.html` | Sprite (4 símbolos refeitos, dentro do `<svg>`). CSS novo: tokens (`--icone-topo`, `--esp-topo`, `--faixa-subabas-visivel`), `.ms-topo-btn` (6 estados + barra do `aria-current`), `.app-cab__acoes`/`.ap-cab__acoes`, `.voltar-link`/`.voltar-mesa`, `scroll-margin-top` 53 px, tema por quadro (lua/sol em 2 `<use>`, o CSS mostra o do `[data-tema]`). Helpers `btnTemaTopo`, `btnTopo`, `topoAcoes`, `voltarMesaMk`. **`cab()`** = 3 botões nos 2 viewports e para M e J (antes: `?` e `⚙` em 20 px, `⚙` só GM, rótulo «Campanha»); `topAtual` em A1 (`ajuda`), G3 e E-DLG (`config`). **`cmShell`/`cmCabJog`** = `.app-cab__acoes` + «< Mesa» (antes `<p class="ms-cab__secao">⚙ Campanha</p>`); `semFaixa` (Mesa) sem `aria-current`. **`subCampanha`** ganha «< Mesa» antes das sub-abas. **`plainCab`**, `aTela`/`cTela`/`vTopo`/`cmTopo` e a landing passam a usar `btnTemaTopo` (ícone = tema do quadro). Textos `why` de M3, CM-03 e CM-04 atualizados. `README.md` corrigido («não no cabeçalho» → 2 controles sincronizados) + seção IB3. |
| `ux\07-prototipo\index.html` | Sprite (4 símbolos, dentro do `<svg>`). CSS: tokens + `.ms-topo-btn` + `.app-cab__acoes` + `.voltar-link`/`.voltar-mesa` + `scroll-margin-top`. **Shell da campanha:** `cabecalhoCampanha` com **3 botões 44×44/glifo 24 — tema → `?` Ajuda → `⚙` Configurações da campanha** (DOM = visual; `aria-current` pelo **pathname**: `/c/:id/ajuda` → `?`; `/campanha`, `/convites`, `/ajustes` → ⚙), para M e J; carregando/erro mantém o header sem afirmar papel. **Tema em qualquer tela:** `botaoTemaHeader()` no shell da campanha, `pubShell` (campanhas/legais/importar/404), `contaShell`/`contaTopoAuth` (`/conta` e filhas), `authShell` e landing; `definirTema()` atualiza **no lugar** todos os `[data-btn-tema]`, o segmented da Ajuda, `#tema-status`, `meta[theme-color]` e anuncia 1× em `#tema-anuncio` (`role=status`) — **sem `render()`** (foco, rascunho e scroll preservados); ícone corrigido (lua no escuro / sol no claro; antes invertido). **«< Mesa»:** `.voltar-link.voltar-mesa` (`aria-label="Voltar para a Mesa"`, `#/c/:id/mesa`, 69×44) como primeiro item do conteúdo em **Membros (M e J, todos os estados), Convites e Ajustes** — acima das sub-abas (M) e do kicker (J). **Ajuda de configurações:** `origem='campanha'` normaliza o `VoltarLink` para **«Mesa» → `#/c/:id/mesa`** (antes ia para `/campanha`) e o `?` segue único `aria-current`. Nota do bloco «Aparência» atualizada. `README.md` com a seção IB3. |
| `ux\03-arquitetura-informacao.md` | **§0:** parágrafo novo «Barra de topo, tema global e «< Mesa» (IB1/IB2/IB3)» (3 botões, `aria-current` por pathname, tema em todos os cabeçalhos, «< Mesa» não sticky, Ajuda de configurações → Mesa, um scroller por tela, AC-311…AC-343) e parágrafo do Tema reescrito (2 controles sincronizados; ADR-0009 §5 emendado). **§2.2:** diagrama (head + 2º nível) e nota de `aria-current`. **§3.6:** ⚙ = «Configurações da campanha» (`aria-label` novo, nunca «Campanha»), parágrafo novo **«< Mesa» (C69)** (posição, foco, sticky, 53 px, fora das configurações), Ajuda (origem das configurações → «Mesa»). **§6.4:** decisão atualizada (botão do topo + segmented), linhas da tabela («Por que também no cabeçalho?», «O que muda nas telas?»). **§9.1 / §9.2 / §9.4:** esqueletos ASCII (4 alvos em 360; 3 botões em 1280), tabela do cabeçalho, ordem de foco, tema (2 controles, sem `aria-pressed` no botão único), rolagem. **§10.1** (rotas), **§11** (linha da decisão do dono), **§12** (bloco «Aplicado no IB1/IB2/IB3» + o que foi superado). |
| `ux\08-criterios-aceite.md` | Nova seção **§2.1.6 Barra de topo, tema global, «< Mesa» e rolagem — AC-311…AC-343** = **TO-01…TO-33 um a um** (AC-311 = TO-01 … AC-343 = TO-33; **16 P0 / 17 P1**; grupos A taxonomia/ícones, B barra, C tema global, D «< Mesa», E acessibilidade, F rolagem, G regressão/estados/copy), com origem, telas TB-01…TB-10, métodos novos (**MED-SCROLL**, **MED-5S**, **MED-SET**) e `[NV]` declarados (AC-312 MED-5S, AC-334 leitor real, AC-340 aparelho real). **Emendas:** AC-013 (ordem de foco com tema + «< Mesa»), AC-016 (foco sob sub-abas sticky / 53 px), AC-017 (botão de tema = ação, sem `aria-pressed` × segmented com `aria-pressed`), AC-024 (tema em Ajuda **e** em todos os cabeçalhos — cláusula antiga superada), AC-043/AC-281 anotados (`aria-label="Configurações da campanha"`). **Roteiro:** P-58/P-60 emendados, nova **§3.18** com **P-78…P-81**. Cobertura (§3.14) + matriz (§3.15) + proveniência (343 ACs). |
| `ux\04…07\README.md` | 04: Card T atualizado + seção IB3. 05: contagens (124 / 69 / 49 de 124 / C1–C70) + seção «Barra de topo (C66–C70)». 06: correção do controle de tema + seção IB3. 07: Aparência (2 controles), Tema claro e «não fica no cabeçalho» atualizados + seção IB3 (49/49 PASS). |

## 2 · Contagens

| | Antes | Agora |
|---|---|---|
| DS `:root` (escuro) | 121 tokens | **124** (+`--icone-topo`, `--esp-topo`, `--faixa-subabas-visivel`) |
| DS componentes | 64 (C1–C65, −C53) | **69** (C1–C70, −C53) |
| DS pares de contraste (por tema) | 88 × 2 | **90 × 2**, 0 falhas (menor texto 4,68 escuro / 4,65 claro; menor UI 3,17 / 3,27) |
| DS alvos (por tema) | 59 × 2 | **64 × 2**, 0 falhas, menor lado **44 px** |
| Wireframes | 95 telas · 190 quadros · 95 links | 95 · 190 · 95 (sem tela nova; 0 `undefined`/`NaN`) |
| Mockups | 116 telas · 232 quadros | 116 · 232 (sem tela nova) |
| Critérios | 310 ACs | **343** (AC-311…AC-343 = TO-01…TO-33; 16 P0 / 17 P1) |
| Roteiro | P-01…P-77B | + **P-78…P-81** |

## 3 · Revalidação em Chromium (headless, Playwright de `app\e2e`, `http.server` local na porta 8171)

### 3.1 DS (`05-design-system/index.html`, 1440×1000 e 360×800, 2 temas)
- **0 erro de console / 0 `pageerror`**; 0 overflow em 1440 e 360.
- Tabela viva (`window.__medicao`): **124** tokens · **69** componentes · **90 × 2** pares (0 falhas; escuro min texto 4,68 / UI 3,17; claro 4,65 / 3,27) · **64 × 2** alvos (min 44, 0 falhas) · **0** recursos externos.
- C66 medido: botão 44×44, `<svg>` 24 px; C69 «< Mesa» 69,33×44; `aria-current` com barra 16×3; fichas `c66…c70` presentes.
- **259 `<use>` visíveis, todos com `getBBox().width > 0`** (0 invisíveis).

### 3.2 Wireframes (`04-wireframes/index.html`, 1440 e 360)
- 95 `.screen` · 190 `.wf` · 95 links no índice · **0 `undefined`/`NaN`** · **0 erro de console** · 0 overflow (1440 e 360).
- «← Mesa» presente em `g1, g2, g3, iv01, cm03, cm03t, cm03u, cm04`; header com `☾ ? ⚙` em M e J (M1, M3, F1, G3, A1, CM-03, CM-04, IV-01); `CM-01` (auth) com `☾`.
- `node --check` no script inline (429 887 B): exit 0.

### 3.3 Mockups (`06-mockups/index.html`, 1440 e 360)
- 116 telas · 232 quadros · **0 erro de console** · 0 overflow de página (1440/360) e de quadro · 0 `.ms-topo-btn`/`.voltar-mesa` com lado < 44.
- Telas com «< Mesa»: `iv01*` (IV-01 e familiares), `ivdel02`, `cm03`, `cm03r`, `cm03t`, `cm03u`, `cm04`, `g3`, `e-dlg`; `ivdel01` (Mesa) e `m1/m2/m3/m9v/f1/c1/a1` **sem** «< Mesa».
- `teste`: 3 botões nos frames de campanha (M e J, 360 e 1280) na ordem tema → Ajuda → ⚙; `cm03` (escuro) mostra `#i-lua` e `cm03c` (claro) mostra `#i-sol` (2 `<use>`, 1 visível por tema).
- **1 506 `<use>`; 0 invisível** entre os visíveis (os 349 com bbox 0 são os ícones de tema alternativo `display:none`).
- `node --check` no script inline: exit 0.

### 3.4 Protótipo (`07-prototipo/index.html`) — fluxo exercitado com cliques reais
- **49/49 PASS** (`ib3_chk_07.mjs`): Mesa com 3 botões (44×44, glifo 24, ordem tema→Ajuda→⚙, sem `aria-current`); tema alterna **no topo** sem navegar (mesma `hash`, rascunho preservado, **foco permanece no botão** — ajuste `tema-auth` sem `render()`, TO-12/TO-15), ícone/label/title mudam, `role=status` anuncia 1×; `?` → Ajuda com `?` atual e «Mesa» → `/c/cr/mesa`, segmented sincronizado nos 2 sentidos; ⚙ → Membros com ⚙ atual, «< Mesa» primeiro no `<main>`, acima das sub-abas, `position:static`, 69×44, volta à Mesa; Convites e Ajustes idem; Ajuda vinda das configurações → «Mesa» → `#/c/cr/mesa` e ⚙ sem `aria-current` (REV16-01); **Jogador** (Rafa, Demo): 3 botões, ⚙ → Membros sem sub-abas, «< Mesa» acima do kicker, volta à Mesa, tema alterna; `/campanhas` e `/conta`: 1 botão de tema 44, 0 `?`/⚙, tema alterna; 360 sem overflow em Mesa/Membros/conta/campanhas.
- **113/113 PASS** de medição (`ib3_proto_medir.mjs`, 7 rotas × 2 viewports × 2 temas): 0 falhas de contraste (menor **5,11:1**), **0 alvos < 44**, 0 overflow, **todo `<use>` visível com bbox**, 0 erro de console.
- 31 `<use>`, 0 invisível. `node --check` nos 2 scripts (990 B e 557 947 B): exit 0.

## 4 · Decisões e divergências

- **Nada redesenhado:** os 5 `<symbol>` e os valores de token/medida são os do IB2; a engrenagem/sol/lua/`?` são exatamente os paths de `ux\25\03-dossiers\sprite-topo.svg` (conferido após o FIX-IB2 em andamento).
- **Tema global sem `aria-pressed`** no botão único (D-IB2-05), nome = ação, `title` literal de `Shells.jsx:25` (D-IB2-09); segmented da Ajuda mantém `aria-pressed` (AC-024) — os dois sincronizados (AC-324).
- **`aria-current` por pathname** (D-IB2-08): Ajuda de configurações (`aba='campanha'`) só marca `?` (REV16-02).
- **«< Mesa» = `.voltar-link`** (D-IB2-06), não sticky (D-IB2-07), 69×44, `aria-label="Voltar para a Mesa"`; nos wireframes é `← Mesa` lo-fi.
- **Mockups:** o botão de tema tem 2 `<use>` (lua/sol) e o CSS mostra o do `data-tema` do quadro, para o alternador de revisão continuar coerente; o `aria-label` fica estático («Mudar para o tema claro», o do estado escuro padrão).
- **Protótipo:** `H['tema-auth']` deixou de chamar `render()` — só `definirTema()` atualiza os nós no lugar (evita perder foco/rascunho/scroll e o Custos do reload).
- **Aviso R15/REV17-01:** nenhum `SPRITE_ALL` do `ux\25` foi copiado; os 5 símbolos foram substituídos dentro do `<svg>` já existente; os 13 extras já estavam presentes em cada artefato (bbox verificado).
- **`ux\25` no worktree:** o FIX-IB2 estava em andamento na mesma árvore (51 arquivos modificados, não meus) — o commit do IB3 **não** os inclui (commit só dos 10 arquivos do IB3 + esta evidência).

## 5 · Como reproduzir

```bash
# na raiz do repo, com servidor local:
python3 -m http.server 8171 --bind 127.0.0.1 --directory ux
# wireframes  http://127.0.0.1:8171/04-wireframes/index.html   (#cm03, #cm04, #iv01, #g3, #g1, #a1, #m1, #m3, #cm01)
# DS          http://127.0.0.1:8171/05-design-system/index.html (#c66 … #c70, #tokens-topo)
# mockups     http://127.0.0.1:8171/06-mockups/index.html      (#t-cm03, #t-cm04, #t-iv01, #t-g3, #t-a1, #t-m3, #t-e-dlg)
# protótipo   http://127.0.0.1:8171/07-prototipo/index.html#/c/cr/mesa  (botão de tema, ?, ⚙; Demo → papel Jogador)
```

## 6 · Limites e o que **não** foi verificado (`[NV]`)

- **MED-5S / TO-02 / AC-312** (3 ícones reconhecidos sem legenda por 5 pessoas): **`[NV]`** — dono definido no IB1/IB2: rodada no **IB6** (ou antes do aceite do IB4).
- **Leitor de tela real** (NVDA/VoiceOver/TalkBack — TO-24/AC-334): **`[NV]`**; verificado só árvore/DOM (nomes, `aria-current`, `role=status`).
- **Safari/iOS, Firefox, alto contraste, zoom 200%** (TO-30/AC-340): **`[NV]`**.
- **App real com backend** (IB4) e **varredura completa de rolagem das 49 rotas** (IB5): fora do escopo do IB3; o protótipo foi validado nas 7 rotas do topo (Mesa, Ajuda, Membros, Convites, Ajustes, conta, campanhas).
- **`vision_analyze`** indisponível (429 nas rodadas anteriores) — verificação por DOM/medição; os prints do IB2 existem em `ux\25\…\prints\`.
- Mockups: contraste dos novos elementos não foi remedido quadro a quadro — os componentes/tokens são os mesmos do IB2 (36 quadros medidos, 0 falhas) e do DS (90 pares × 2 temas, 0 falhas).

## 7 · Publicação (GitHub Pages)

- **Commit:** `docs(ux): icones do topo, tema global e < Mesa nos artefatos` sobre `e29c4f7` (IB2) — só os 10 arquivos do IB3 + esta evidência; **push fast-forward** para `origin main`.
- **URLs conferidas após o push** (`curl -sS -o /dev/null -w '%{http_code}'` + `curl -sS <url> | sha256sum` × `git show HEAD:<path> | sha256sum`):
  - `https://voidmainuser.github.io/mestral-rpg-app/ux/04-wireframes/`
  - `https://voidmainuser.github.io/mestral-rpg-app/ux/05-design-system/`
  - `https://voidmainuser.github.io/mestral-rpg-app/ux/06-mockups/`
  - `https://voidmainuser.github.io/mestral-rpg-app/ux/07-prototipo/`
  - `https://voidmainuser.github.io/mestral-rpg-app/` (hub)
- **Resultado (5 × HTTP 200 + conteúdo idêntico ao HEAD da `main`) registrado no `metadata` do card (`pages_ok`, `http`, `sha256`).** Domínio canônico: `https://mestral-rpg.com.br` (nunca o alias `.fly.dev`).
