# 22 · Resumo UI (L1) — Sua conta, Membros, sessão expirada e cartão OG sobre «Vela e tinta»

- **Card:** M2 · **Data:** 2026-12-30 · **Base:** `ux\21-conta-membros` (M1), `ux\05-design-system` (C1–C58), `ux\14`, `ux\16`, `ux\18`.
- **Para quem:** dono/orquestrador, M3 (artefatos + `ux\08`), U6. Detalhe em `02-analysis\01…06`; números brutos em `03-dossiers\prints\medicoes.json`.

## Veredito

A UI de M1 está desenhada e medida, pronta para o M3 copiar: **5 telas/estados (CM-01…CM-05) + CM-OG**, **64 estados × 2 viewports = 128 quadros 1:1** (360×800 e 1280×720, escuro e claro), **7 componentes novos (C59–C65)**, **1 token novo** (`--largura-conta-ampla: 980px`) e **53 prints 1:1**. Tudo consome os tokens de «Vela e tinta» — nenhuma cor nova. **AA medido:** menor texto **5,93:1 no escuro** e **4,65:1 no claro**, **0 falhas** em 3 004 nós de texto por tema; menor alvo **44 px** (0 abaixo), **0** ações 48 com altura < 48, **0** quadros com rolagem horizontal (128). Cartão OG exportado: **1200×630, RGB opaco, 179 KB** — todos os limites de M1 §8 cumpridos `[V]`.

## O que o M2 decidiu (o que não estava em M1)

1. **CM-01 em 2 colunas só em ≥ 900 px** (container query): 360 é coluna única (h1 → nome → e-mail → como entra → senha → sair → perigo → rodapé); em 1280, col. 1 = identidade + e-mail, col. 2 = como entra + senha + sair, e o **perigo (C34) vem depois da grade**, no fim da leitura. Cartão 980 px (`--largura-conta-ampla`); CM-02 continua no cartão de 600 px de E2.
2. **O e-mail é texto puro, sem caixa.** Depois da revisão visual (o box parecia campo editável), `.ms-conta__email` ficou **mono 17 px, sem borda nem fundo** — dado, não controle; o `<p data-readonly="true">` continua e não há `<input>` na tela (`[V]` 0 inputs no DOM de `telas\conta.html`).
3. **CM-01 não tem primário.** [Trocar senha], [Definir senha], [Sair] são secundários 48; [Excluir minha conta] é destrutivo cheio 48, no fim, com largura automática em ≥ 720 (não domina o cartão).
4. **Membros: gatilho é contorno, ação cheia só na confirmação.** [Remover] e [Sair da campanha] usam `.ms-btn--perigo` (contorno destrutivo 48); o `.ms-btn--destrutivo` cheio aparece só dentro do grupo inline (C62). [Transferir mestre] é secundário 48; a confirmação de transferir é **primária** (não apaga nada).
5. **Confirmação inline é um grupo `role="group"` dentro da linha/bloco** (`aria-labelledby` → `h3`), **sem modal** (ED-26), com **`[Cancelar]` antes da ação no DOM** e **focada ao abrir**; `Esc` fecha e devolve o foco ao gatilho. Texto de consequência em `--cor-texto`; destrutiva sobre `--cor-erro-fundo`, transferir sobre `--cor-superficie-2` com borda tracejada.
6. **Checkbox «Sair da mesa depois de transferir»** usa a mecânica C3 do DS: `input` real 1×1 + marca decorativa 22 px; **o alvo é o `<label class="ms-conf-check">` inteiro** (≥ 52 px; medido 105 px com a ajuda em 360) — sem caixa nativa pequena.
7. **«Sair da mesa/campanha» (C63) é sempre depois da lista**: mestre único → texto + [Abrir Ajustes] (o excluir campanha vive em Ajustes, não aqui); mestre com jogadores → só o texto; jogador → consequência + nota «Você continua com a sua conta — isto só sai desta mesa.» + [Sair da campanha].
8. **Sessão expirada reusa `.ms-alerta--info.ms-alerta--auth`** com a classe `.ms-sessao-aviso` (`role="status"`, `--t-lg` no título), logo abaixo do `h1` de AV-01. Nunca `alert`, nunca toast, nunca modal; o `401 invalid_credentials` do login segue como erro de campo (C28) — há quadro dedicado mostrando a fronteira (`fr-cm-05-credencial-*`).
9. **OG em duas linhas centradas**: símbolo 186 px + wordmark 96 px (serifa, peso 700), fundo `#12100d` com halo de vela, moldura fina a 40 px. Lockup 624×304 dentro do recorte 1:1 central e dos 90 % centrais; margem 163 px; cap height 67 px (16,8 px na prévia 300×157); contrastes 15,75:1 (wordmark) e 10,10:1 (símbolo) `[V]`.

## Números (medidos, não estimados)

| Medida | Escuro | Claro | Limite |
|---|---|---|---|
| Menor razão de texto (3 004 nós) | **5,93:1** (texto branco sobre botão destrutivo) | **4,65:1** ([Sair da campanha] contorno / fundo) | ≥ 4,5:1 · 0 falhas |
| Pares de token (36) — menor UI | **3,57:1** | **3,84:1** | ≥ 3:1 |
| Alvos (997 controles) — menor lado | **44 px** (marca 98×44) | **44 px** | ≥ 44 · 0 abaixo |
| Ações `.ms-btn--48` com altura < 48 | 0 | 0 | 0 |
| Quadros com rolagem horizontal (128) | 0 | 0 | 0 |
| Molduras de componente (21) | 118 textos · mín 4,65:1 · 28 controles · mín 44 px | — | 0 falhas |
| Foco/telas vivas | 5 telas: foco inicial no `h1`, foco em [Cancelar] nas confirmações, `Esc` devolve ao gatilho, sucessos com `role=status` | — | `[V]` |

**Dobra 360×800:** CM-01 h1 em 156 px (e-mail + «Como você entra» acima da dobra; [Sair] e perigo abaixo); CM-02 h1 em 156; CM-03 h1 em 169 (lista começa em 244); CM-04 h1 em 125; CM-05 h1 em 96 (aviso + Google + formulário). **39 de 64 estados 360 rolam** (esperado: são telas de lista/formulário e de confirmação aberta).
**1280×720:** CM-02 cabe (720); CM-01 padrão mede **788 px** — h1, e-mail, como entra, senha, sair e o bloco de perigo inteiro (até ao botão e à nota) ficam dentro dos 720 px; só o rodapé legal passa (rola 68 px). CM-03 padrão 792, CM-04 809, CM-05 823 (cabeçalho do shell + lista + bloco; rolam ~70–100 px).
**OG:** `og\mestral-rpg-1200x630.png` — 1200×630 · **179,1 KB** · RGB (color type 2, opaco) · lockup 288..912 × 163..467 · margem 163 px · cap 67 px (16,8 px em 300×157) · wordmark 15,75:1 · símbolo 10,10:1 · dentro dos 90 % e do recorte 1:1 `[V]`.

## O que muda para o M3 (artefatos + `ux\08`) e o U6

- **M3:** incorporar CM-01…CM-05 (com os estados de `03-telas-e-estados.md`) + **CM-OG como prancha própria** (1200×630 + prévia 300×157 + recorte 1:1); `ux\08` ganha os MED de M1 (MED-401, MED-4401, MED-CONTA, MED-OG, MED-VOLTA, MED-COPY) e **MC-01…MC-58 como AC-253…AC-310**; emendar **LA-08** (og:image de marca; `twitter:card=summary_large_image`) e manter **LA-10** (a landing segue sem `<img>`; o cartão só vive no `<head>`).
- **U5/U6:** copiar `css\extensoes-conta-membros.css` para o DS; o PNG para `app/web/public/og/`; implementar os seletores/aria de `05-handoff-m3-u6.md`. **Nota de implementação:** ao abrir uma confirmação inline, chamar `scrollIntoView({block:'nearest'})` no grupo e focar `[Cancelar]` — em 360 os botões do grupo podem nascer abaixo da dobra (por isso o `scroll-margin-top` no CSS).
- **Não fazer:** `<dialog>`/`aria-modal` em Membros; `<input>` para o e-mail; destrutivo como primário ou 1º foco; toast «Sua sessão expirou.»; alterar `ux\04…07`; `web\` do original.

## Aberturas (herdadas de M1, nada novo bloqueia)

- **DM-03** decide se CM-02 existe. A UI desenha os dois lados: `fr-cm-01-so-google-*` (com [Definir senha]) e `fr-cm-01-so-google-sem-*` (só o texto). Sem `POST /api/auth/set-password`, o botão e a tela não existem.
- **DM-01/DM-05/DM-06** não mudam a UI (o nome «Sua conta», [Sair] em `/conta` e «tudo fica» já estão desenhados).
- **DM-07 (campanha arquivada):** desenhado o **ramo (a)** (sugerido e default de M1) — mesmas regras da mesa ativa + selo «Arquivada» na meta e no topo da confirmação (`fr-cm-03-arquivada*`, `fr-cm-04-arquivada*`). Se o dono vier a congelar (ramo (b)), MC-58 cobra o `409` e a copy «Esta mesa está arquivada…» — nada foi desenhado para esse ramo além do texto de M1.
- **Não verificado:** leitor de tela real (NVDA/VoiceOver), Safari/iOS, Firefox, zoom 200 %, tempos de resposta, WS 4401 real, envio de e-mail, validadores externos de OG (WhatsApp/Discord/Facebook) e o comportamento do `<head>` servido (é do U5).

## SOURCES (NAVEGAÇÃO — L1)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\02-analysis\01-componentes-novos.md` → C59–C65 em detalhe
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\02-analysis\03-telas-e-estados.md` → telas, estados, dobra e foco
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\02-analysis\04-contraste-alvos-medicoes.md` → método e números medidos
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\02-analysis\05-handoff-m3-u6.md` → o que copiar/testar
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\02-analysis\06-divergencias-e-decisoes.md` → decisões e limites
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\03-dossiers\medicoes-conta-membros-ui.md` → saída comentada
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\06-criterios-aceite-mc.md` → MC-01…MC-58 (M1)
