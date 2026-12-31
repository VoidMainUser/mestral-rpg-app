# 20 · Landing `/` — UI · L1 (resumo)

- **Card:** H2 · **Data:** 2026-12-30 · **FIX4** (ajustes da revisão **R3**, `REV4-01…09`) · **Base:** H1 `ux\19-landing` (copy, hierarquia, foco, atributos) + DS «Vela e tinta» + Auth v2 `ux\14`.
- **Veredito:** a landing `/` foi desenhada sobre «Vela e tinta» com **um só DOM** (container query em `.ms-land` = largura da tela) para **360×800 e 1280×720**, **2 temas** (escuro padrão; claro = sobrescrita dos mesmos tokens), **5 códigos/estados** (LN-01 padrão, LN-02 boot, LN-03 offline, LN-04 erro de boot, LN-05 foco visível), **24 quadros 1:1** (20 de dobra + 4 de página inteira) no catálogo offline, **4 amostras standalone**, **0 falhas AA**, **0 alvos < 44**, **0 CTAs < 48**, **0 overflow horizontal**. **8 tokens novos** (só medidas) e **7 componentes novos (C51–C58, sem C53)**; o resto é reuso literal do DS (C1, C23 — C9/C11/C13 saíram com a arte ilustrativa). Pronto para H3 copiar quadros e para U6 escrever os specs.
- **Pós-FIX4 (o que mudou na revisão R3):** copy do hero sem «ao vivo» (REV4-01) · blocos 2/3 com os literais do FIX2 (REV4-02) · **seção de prova removida** — sem captura real não existe «A mesa por dentro» (REV4-03, LA-10 P0) · `theme-color` troca junto com `data-tema` antes do paint (REV4-04, LA-16) · contrato splash C23 × boot LN-02 escrito em `04-telas` §1.1 (REV4-05) · símbolo 40 ao lado do `h1` também em 1280 e prancha 148 (REV4-06) · JSON de medição sem ruído de tema (REV4-07) · `h2` «O que tem na mesa» medido em 381 (dentro da dobra) e sem título órfão (REV4-08) · handoff U6 com os tetos com-faixa (REV4-09). Detalhe linha a linha em `evidencia\pos-fase-b\fix4-r3.md`.

## 1 · O que o dono/consumidor deve saber em 5 linhas

1. **Superfície: Decide/Learn.** Herói é correto aqui: à esquerda kicker `D&D 5e 2024 · SRD 5.2.1` → `h1` «Mestral RPG» (34 px em 360, 56 px em ≥ 720, com o **símbolo 40 ao lado nos dois viewports**) → **1 frase** (literal do H1 `03`, sem «ao vivo») → **[Criar conta]** (primário âmbar, 48) → **[Entrar]** (secundário, 48) → linha do convite (texto, sem link).
2. **1280:** herói em 2 colunas — texto+CTAs à esquerda; à direita a **prancha** (o `#i-dado` em 148 px, decorativo, `--cor-superficie-1`). A **seção de blocos** começa logo depois do herói (`hero_fim = 341`; `h2` «O que tem na mesa» em **381**, dentro da dobra de 720). **Não há seção de prova** (LA-10: sem captura real).
3. **360:** tudo do herói acima de 800 (`hero_fim = 427`); `h1` em 108 px, **[Criar conta]** em 244 (< 400), **[Entrar]** em 304 (< 560) — contrato da dobra do H1 cumprido com folga. Com faixa: offline `CTA1 = 308`, erro `CTA1 = 364` (teto LA-02 com faixa: < 520 ✓).
4. **Prova (LA-10 P0, REV4-03):** **não existe** sem captura real — zero `<figure>`/`<img>`/placeholder e nenhum `h2` «A mesa por dentro»; a arte ilustrativa que o H2 tinha saiu (LD-01). H3/U5: **não copiar arte ilustrativa como prova**; quando houver captura da Mesa e da Ficha (360×800) a seção volta com `<figure><img width height alt loading="lazy"><figcaption>` + as legendas do H1 `03` §1.2. O `og:image` = cartão de marca 1200×630 no `<head>` (M3/AC-301), independente da captura; a prova no corpo continua proibida sem captura real (LA-10).
5. **Estados:** LN-02 boot = lockup do C23 (`#i-dado` 96 + «Mestral» 34) + `<p role="status">` «Abrindo o Mestral…» + `aria-busy="true"` — **é o boot da sessão, não o splash C23**; LN-03/04 = landing inteira + faixa sob o cabeçalho (`role="status"` na mensagem; offline em tom info; erro em tom erro + **[Tentar de novo]** 48). Sem autofocus; foco inicial = `body`.

## 2 · Números medidos [V] (Chromium headless, `03-dossiers\prints\medicoes.json`)

| Medida | Escuro | Claro |
|---|---|---|
| Contraste — **menor nó de texto** (290 nós/tema, 12 quadros por tema) | **9,6:1** (frase do hero, `--cor-texto-2` sobre fundo) | **5,11:1** (kicker âmbar sobre fundo) |
| Contraste — **menor par de UI** (21 pares de token) | **4,13:1** (borda do secundário / erro-fundo) | **4,38:1** (borda do secundário / fundo) |
| Falhas AA (texto < 4,5 · UI < 3) nos quadros | **0** | **0** |
| Controles medidos (92 por tema; 184 nos 2 temas) · menor lado | **44 px** (marca do topo 98×44) | idem |
| CTAs `.ms-btn--48` (altura mín.) · abaixo de 48 | **48** · 0 | idem |
| Alvos < 44 · ações < 48 | **0 · 0** | idem |
| Overflow horizontal (24 quadros + amostras) | **0** | **0** |
| `role="status"` · `role="alert"` · `aria-busy="true"` (12 quadros/tema) | 6 · **0** · 2 (boot) | idem |

**Dobra** (medido nas amostras `telas\landing.html`, tema escuro):

| Viewport | `h1` topo | [Criar conta] topo | [Entrar] topo | herói termina | `h2` blocos | altura real |
|---|---|---|---|---|---|---|
| 360×800 | 108 | **244** (< 400 ✓) | **304** (< 560 ✓) | 427 (< 800 ✓) | 451 | 1661 |
| 1280×720 | 102 | **245** (< 720 ✓) | 245 (em linha) | 341 | **381** (≤ 720 ✓) | 1058 |

**Foco/teclado** (amostra 360 → 1280 iguais): ordem de Tab = `Pular para o conteúdo → Mestral — início → Mudar para o tema claro → Criar conta → Entrar → Criar conta → Entrar → Licença e créditos → Privacidade → Termos`; **armadilha 0** (o Tab seguinte cai em `body`); `document.activeElement` inicial = **BODY**; skip-link visível no foco (`left = 0`, `h = 47`); tema alterna `data-tema`, `aria-label` («Mudar para o tema claro» ⇄ «…escuro») **e `meta[name=theme-color]`** (`#12100d` ⇄ `#ece3d0`; `?tema=claro` já entrega `#ece3d0` no `<head>`); com `prefers-reduced-motion: reduce` a entrada do hero fica `animation-name: none`.

**Símbolo e prancha [V]:** `#i-dado` do hero = **40×40 visível em 360 e 1280**; prancha em ≥ 720 = 240×182 com símbolo de 148 px (oculta em 360).

## 3 · Decisões que definem o desenho (detalhe em L2)

- **LD-01** **Prova só com captura real (LA-10 P0)** — sem captura da Mesa/Ficha, a seção «A mesa por dentro» **não existe** (zero `<figure>`/`<img>`/placeholder). A arte ilustrativa do H2 foi removida na FIX4 (REV4-03).
- **LD-02** 1280: herói em 2 colunas (texto+CTAs | prancha de marca 148 px); a prancha é **decisão de marca**, não prova.
- **LD-03** Um só símbolo (`#i-dado`): cabeçalho 24 + herói **40 ao lado do `h1` em 360 e 1280** + prancha decorativa em ≥ 720. Nada novo.
- **LD-04** Breakpoint **720 px por `@container`** em `.ms-land` (`container-type: inline-size`) — nunca `@media` nos quadros.
- **LD-05** Blocos sem ícone-topper: mono 01–04 + filete; 2×2 em ≥ 720; texto literal do H1.
- **LD-06** Fecho = banda de `--cor-superficie-1` (título + a mesma dupla de CTAs), linha em ≥ 720.
- **LD-07** Faixa de estado com `role="status"` **na mensagem** (não `alert`; o botão fica irmão); offline tom info · erro tom erro.
- **LD-08** Sem autofocus; `h1 tabindex="-1"` só para foco programático; skip-link visível no foco.
- **LD-09** Movimento: uma entrada (fade + 8 px, 280 ms) no herói/prancha e no boot; `prefers-reduced-motion` desliga tudo.
- **LD-10** Rodapé: 3 links legais ≥ 44 em âmbar sublinhado; crédito em `--cor-texto-2` (não `texto-3`), 1 linha em ≥ 720.

## 4 · O que H3 e U6 herdam (detalhe em `02-analysis\06-handoff-h3-u6.md`)

- **H3:** 24 quadros LN-01…LN-05 (dobra + página inteira, 2 vp × 2 temas), 4 amostras 1:1, 7 componentes C51–C58 (C53 reservado), 8 tokens novos, tabelas de contraste/alvos/dobra. Copiar `css\landing-ui.css` inteiro. **Prova: NÃO copiar arte ilustrativa** — sem captura real a seção não existe; com captura, `img` + `alt` + legendas do H1.
- **U6 (e2e):** `landing.spec` (LA-01/02/03, LA-05, LA-07/08, LA-12, LA-13, LA-14, LA-16) com os limites medidos aqui: `h1` 108/102, CTA1 244/245, herói 427/341, `h2` blocos 451/381; **com faixa 360: CTA1 308 (offline) / 364 (erro) — teto LA-02 com faixa < 520**; ordem de Tab da §2; `aria-busy` no boot; `role="status"` nas faixas; `alert` = 0; `theme-color` `#12100d`⇄`#ece3d0`; 0 `figure`/`img` sem captura.
- **U5:** um só DOM no container `.ms-land`; tema antes do paint via `data-tema` + `meta[name=theme-color]` no `<head>` (script da amostra); botão de tema reusa o `BotaoTema` (44×44, `aria-label` «Mudar para o tema claro/escuro») e troca a meta junto; o **splash C23** é irmão do app (não é o LN-02).

## 5 · Aberturas e o que não foi verificado

- **Pendências para H3/U5:** (1) mais nada de prova aqui — a seção só volta com captura real da Mesa/Ficha em 360×800 (LA-10) e então `og:image` (1200×630); (2) `theme-color` claro é **obrigatório** (LA-16; o `tema.js` real do app ainda não troca a meta — delta do U5 já em `deltas-para-U4-U5-U6:49`); (3) favicon/manifest do `#i-dado` (já no C23 do DS).
- **Não verificado [NV]:** leitor de tela real (NVDA/VoiceOver), Safari/iOS, Firefox, LCP/CLS reais, teste de ~5 s com pessoas (LA-09), redirects HTTP do SPA, entregabilidade de e-mail, contraste em brilho baixo de tela física, capturas reais do app.
- **Decisões do dono abertas no H1** (DL-02, DL-04…) não são alteradas aqui.

## SOURCES (NAVEGAÇÃO — CAMADA 2)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\01-direcao-e-composicao.md` → superfície, LD-01…LD-10, slop audit, composição 360→1280
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\02-componentes-c51-c58.md` → reuso + C51…C58 (anatomia, aria, estados)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\03-tokens-novos.md` → 8 tokens novos, 110 herdados
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\04-telas-e-estados.md` → LN-01…LN-05, matriz de estados, splash×boot, foco, amostras
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\05-contraste-alvos-medicoes.md` → medições completas (e o que ficou NV)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\06-handoff-h3-u6.md` → handoff detalhado + comandos
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\07-divergencias-e-decisoes.md` → divergência da prova, prancha, ajustes sobre H1/DS
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\prints\medicoes.json` → números brutos
