# 20 · Landing `/` — UI · L1 (resumo)

- **Card:** H2 · **Data:** 2026-12-30 · **Base:** H1 `ux\19-landing` (copy, hierarquia, foco, atributos) + DS «Vela e tinta» + Auth v2 `ux\14`.
- **Veredito:** a landing `/` foi desenhada sobre «Vela e tinta» com **um só DOM** (container query em `.ms-land` = largura da tela) para **360×800 e 1280×720**, **2 temas** (escuro padrão; claro = sobrescrita dos mesmos tokens), **5 códigos/estados** (LN-01 padrão, LN-02 boot, LN-03 offline, LN-04 erro de boot, LN-05 foco visível), **24 quadros 1:1** (20 de dobra + 4 de página inteira) no catálogo offline, **4 amostras standalone**, **0 falhas AA**, **0 alvos < 44**, **0 CTAs < 48**, **0 overflow horizontal**. **9 tokens novos** (só medidas) e **8 componentes novos (C51–C58)**; o resto é reuso literal do DS (C1, C9, C11, C13, C23). Pronto para H3 copiar quadros e para U6 escrever os specs.

## 1 · O que o dono/consumidor deve saber em 5 linhas

1. **Superfície: Decide/Learn.** Herói é correto aqui: à esquerda kicker `D&D 5e 2024 · SRD 5.2.1` → `h1` «Mestral RPG» (34 px em 360, 56 px em ≥ 720) → **1 frase** (literal do H1 `03`) → **[Criar conta]** (primário âmbar, 48) → **[Entrar]** (secundário, 48) → linha do convite (texto, sem link).
2. **1280:** herói em 2 colunas — texto+CTAs à esquerda; à direita a **prancha** (o `#i-dado` em 184 px, decorativo, `--cor-superficie-1`). A **prova cabe na dobra de 720** (`prova_fim = 682 px` medido); o `h2` «O que tem na mesa» começa **abaixo** da dobra (`≈ 722 px`).
3. **360:** tudo do herói acima de 800 (`hero_fim = 427`); `h1` em 108 px, **[Criar conta]** em 244 (< 400), **[Entrar]** em 304 (< 560) — contrato da dobra do H1 cumprido com folga.
4. **Prova ilustrativa** (LD-01): «A mesa por dentro» com 2 figuras de **exemplo**, rotuladas «Exemplo ilustrativo · mesa» / «· ficha», usando arte do DS (C9/C11/C13: Léo 20:41, Rafa `1d20+5 → 14 + 5 = 19`, «Passou · CD 15») e a ficha F1 do `ux/06` (Lira, PV 9/12, CA 16, Iniciativa +2, Perc. passiva 11, Atletismo +5, Percepção +1). **Nunca** se apresentam como captura.
5. **Estados:** LN-02 boot = lockup do C23 (`#i-dado` 96 + «Mestral» 34) + `<p role="status">` «Abrindo o Mestral…» + `aria-busy="true"`; LN-03/04 = landing inteira + faixa sob o cabeçalho (`role="status"` na mensagem; offline em tom info; erro em tom erro + **[Tentar de novo]** 48). Sem autofocus; foco inicial = `body`.

## 2 · Números medidos [V] (Chromium headless, `03-dossiers\prints\medicoes.json`)

| Medida | Escuro | Claro |
|---|---|---|
| Contraste — **menor nó de texto** (1240 nós nos 24 quadros) | **6,02:1** (`20:41`, texto-3 sobre S1) | **5,11:1** (kicker âmbar sobre fundo) |
| Contraste — **menor par de UI** (21 pares de token) | **4,13:1** (borda do secundário / erro-fundo) | **4,38:1** (borda do secundário / fundo) |
| Falhas AA (texto < 4,5 · UI < 3) nos quadros | **0** | **0** |
| Controles medidos (368 nos 2 temas) · menor lado | **44 px** (marca do topo 98×44) | idem |
| CTAs `.ms-btn--48` (altura mín.) · abaixo de 48 | **48** · 0 | idem |
| Alvos < 44 · ações < 48 | **0 · 0** | idem |
| Overflow horizontal (24 quadros + standalone) | **0** | **0** |
| `role="status"` · `role="alert"` · `aria-busy="true"` (24 quadros) | 12 · **0** · 4 (boot) | idem |

**Dobra** (medido nas amostras `telas\landing.html`, tema escuro):

| Viewport | `h1` topo | [Criar conta] topo | [Entrar] topo | herói termina | prova termina | altura real |
|---|---|---|---|---|---|---|
| 360×800 | 108 | **244** (< 400 ✓) | **304** (< 560 ✓) | 427 (< 800 ✓) | 1161 | 2395 |
| 1280×720 | 102 | **245** (< 720 ✓) | 245 (em linha) | 341 | **682** (≤ 720 ✓) | 1388 |

**Foco/teclado** (amostra 360 → 1280 iguais): ordem de Tab = `Pular para o conteúdo → Mestral — início → Mudar para o tema claro → Criar conta → Entrar → Criar conta → Entrar → Licença e créditos → Privacidade → Termos`; **armadilha 0** (o Tab seguinte cai em `body`); `document.activeElement` inicial = **BODY**; skip-link visível no foco (`left = 0`, `h = 47`); tema alterna `data-tema` e `aria-label` («Mudar para o tema claro» ⇄ «…escuro»); com `prefers-reduced-motion: reduce` a entrada do hero fica `animation-name: none`.

## 3 · Decisões que definem o desenho (detalhe em L2)

- **LD-01** Prova ilustrativa rotulada (não captura) — entrega dupla para conciliar o card H2 com o H1 `08` §1. H3/U5 troca por captura real ou remove (LA-10). *(P0 registrada em `07-divergencias-e-decisoes.md` §1.)*
- **LD-02** 1280: herói em 2 colunas (texto+CTAs | prancha); prova na seção seguinte e na dobra.
- **LD-03** No máximo **2 símbolos** na tela: cabeçalho (24) + herói (40 no 360; prancha 184 no ≥ 720 — o pequeno some). Mesmo `#i-dado`; nada novo.
- **LD-04** Breakpoint **720 px por `@container`** em `.ms-land` (`container-type: inline-size`) — nunca `@media` nos quadros.
- **LD-05** Blocos sem ícone-topper: mono 01–04 + filete; 2×2 em ≥ 720; texto literal do H1.
- **LD-06** Fecho = banda de `--cor-superficie-1` (título + a mesma dupla de CTAs), linha em ≥ 720.
- **LD-07** Faixa de estado com `role="status"` **na mensagem** (não `alert`; o botão fica irmão); offline tom info · erro tom erro.
- **LD-08** Sem autofocus; `h1 tabindex="-1"` só para foco programático; skip-link visível no foco.
- **LD-09** Movimento: uma entrada (fade + 8 px, 280 ms) no herói/prancha e no boot; `prefers-reduced-motion` desliga tudo.
- **LD-10** Rodapé: 3 links legais ≥ 44 em âmbar sublinhado; crédito em `--cor-texto-2` (não `texto-3`), 1 linha em ≥ 720.

## 4 · O que H3 e U6 herdam (detalhe em `02-analysis\06-handoff-h3-u6.md`)

- **H3:** 24 quadros LN-01…LN-05 (dobra + página inteira, 2 vp × 2 temas), 4 amostras 1:1, 8 componentes C51–C58, 9 tokens novos, tabelas de contraste/alvos/dobra. Copiar `css\landing-ui.css` inteiro. Prova: captura real (se houver) ou seção fora; as artes atuais vão rotuladas como exemplo.
- **U6 (e2e):** `landing.spec` (LA-01/02/03, LA-05, LA-07/08, LA-12, LA-13, LA-14, LA-16) com os limites medidos aqui: `h1` 108/102, CTA1 244/245, herói 427/341, prova 682 em 1280; ordem de Tab da §2; `aria-busy` no boot; `role="status"` nas faixas; `alert` = 0.
- **U5:** um só DOM no container `.ms-land`; tema antes do paint via `data-tema` no `<html>` (script do `<head>` da amostra); botão de tema reusa o `BotaoTema` (44×44, `aria-label` «Mudar para o tema claro/escuro»).

## 5 · Aberturas e o que não foi verificado

- **Pendências para H3/U5:** (1) captura real da Mesa/Ficha em 360×800 (a seção «A mesa por dentro» hoje é ilustrativa; LA-10); (2) `og:image` só com captura real; (3) `theme-color` claro (`#ece3d0`) opcional no `theme-color` dinâmico; (4) favicon/manifest do `#i-dado` (já no C23 do DS).
- **Não verificado [NV]:** leitor de tela real (NVDA/VoiceOver), Safari/iOS, Firefox, LCP/CLS reais, teste de ~5 s com pessoas (LA-09), redirects HTTP do SPA, entregabilidade de e-mail, contraste em brilho baixo de tela física.
- **Decisões do dono abertas no H1** (DL-02, DL-04…) não são alteradas aqui.

## SOURCES (NAVEGAÇÃO — CAMADA 2)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\01-direcao-e-composicao.md` → superfície, LD-01…LD-10, slop audit, composição 360→1280
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\02-componentes-c51-c58.md` → reuso + C51…C58 (anatomia, aria, estados)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\03-tokens-novos.md` → 9 tokens novos, 110 herdados, blocos copiados
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\04-telas-e-estados.md` → LN-01…LN-05, matriz de estados, foco, amostras
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\05-contraste-alvos-medicoes.md` → medições completas (e o que ficou NV)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\06-handoff-h3-u6.md` → handoff detalhado + comandos
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\07-divergencias-e-decisoes.md` → divergência da prova, prancha, ajustes sobre H1/DS
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\prints\medicoes.json` → números brutos
