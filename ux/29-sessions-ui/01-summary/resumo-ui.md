# SES2 · UI das sessões ativas em «Sua conta» — resumo (L1)

- **Card:** SES2 · **Data:** 2026-01-01 · **Pacote:** `ux\29-sessions-ui\` · **Base:** `ux\28-sessions\` (SES1, `56870ed` = FIX-SES1 pós-R21b) + `ux\05-design-system\` («Vela e tinta») + `/conta` de `ux\21`/`ux\22` (CM-01) + «Notificações» de `ux\27-push-ui`. **Ajustes do R-SES2:** `FIX-SES2` (`evidencia\pos-fase-b\fixses2-r22.md`).
- **Em uma frase:** bloco «Onde você está conectado» em `/conta` (entre «Notificações» e «Sair») desenhado em **10 componentes novos C79–C88** (linha de aparelho, lista com divisórias, selo «Este aparelho», botão por linha, ação em massa, confirmação inline, esqueleto, erro, 429, anúncio), **secundário e nunca destrutivo**, com as notas **TX-03** e **TX-03c** («O último uso é atualizado a cada 5 minutos.») sempre no rodapé do bloco, em **16 amostras 1:1 + folha de estados**, **82 prints** 360/1280 × 2 temas, com **0 falhas** de contraste (AA/UI/foco), alvo (≥ 48), overflow, aria/copy e reduced-motion.

## 1 · Veredito

| Entregável | Situação |
|---|---|
| **C79…C88** (10 componentes) — markup, aria, estados | `02-analysis\01-componentes-sessoes.md` · `css\extensoes-sessoes.css` |
| **8 tokens novos** (sem hex novo) | `02-analysis\02-tokens-novos.md` |
| **16 amostras 1:1** (SS-01 A–I = 11; SS-02 A–D = 5) + `_estados.html` | `telas\*.html` (página `/conta` inteira; bloco entre «Notificações» e «Sair») |
| **Catálogo offline** | `index.html` (§1 direção · §2 estados · §3 componentes · §4 telas · §5 tokens · §6 medições · §7 handoff) |
| **Prints + medições** | `03-dossiers\prints\*.png` (**82**) · `medicoes.json` · `medicoes-sessions-ui.md` · `02-analysis\04-contraste-alvos-medicoes.md` |
| **Decisões / divergências** | `02-analysis\05-decisoes-e-divergencias.md` (D-SES2-01…15 · DIV-01…06) |
| **Handoff SES3 / SES5** | `02-analysis\06-handoff-ses3-ses5.md` |

## 2 · Números (todos `[V]`, Chromium headless 1:1)

- **66 quadros** (16 amostras × 360×800 e 1280×720 × 2 temas = 64 + folha de estados × 2) · **82 prints** (64 + 16 `-rodape` + 2 estados).
- **0** falhas de contraste de **texto** (menor **5,44:1**, nota TX-13 no escuro) · **0** de **UI** (menor **3,23:1**, borda tracejada do botão ocupado) · **0** de **anel de foco** (menor **5,22:1**, claro; escuro 11,99).
- **0** alvos < 44 px (menor lado de qualquer alvo = **48 px**) · **0** botões do bloco < 48 px · **0** overflow horizontal / vazamento / desalinhamento 1280 / respiro < 8 (respiro medido = **28 px** entre o último botão de linha e a ação em massa).
- **0** falhas de aria/copy (literal de `ux\28\03` conferido por substring em cada amostra; 0 termo proibido; 0 `<button disabled>`; 0 `.ms-btn--destrutivo`; 0 `<dialog>`/`aria-modal`; 0 botão na linha atual).
- **0** falhas de reduced-motion · **0** pares de token reprovados (33 pares × 2 temas).
- **Salto A → B (1 outro):** **1 px** em 360 (480 → 481) e **1 px** em 1280 (390 → 389) — limite 8.
- **Selo «Este aparelho»:** pílula âmbar cheia, 105×24; texto 9,72/6,41 · fundo × cartão 9,32/5,99.
- **Alvos em 360 / 1280:** botão por linha 328×48 / 175×48; ação em massa 328×48 / 241×48 (2 outros) e 218×48 (1 outro); SS-02 302×48 (empilhados) / 262×48 (lado a lado).
- **Ordem de foco** (Tab real): linhas → ação em massa (→ grupo SS-02: Cancelar → confirmar); 0 parada na linha atual; anel `solid 2px` em todos os controles.

## 3 · Decisões de forma que o SES3/SES5 precisam conhecer

1. **Peso:** tudo `.ms-btn--secundario .ms-btn--48`. **Nenhum** botão primário, **nenhum** destrutivo. Ação em massa = «Sair dos outros aparelhos» (com `(N)` só a partir de 2 outros) — nunca «de todos os aparelhos»; a confirmação SS-02 também não é vermelha (dois botões iguais em peso, [Cancelar] primeiro com foco).
2. **`aria-disabled`, nunca `disabled` (REV26-02 / P0):** ocupado/aguardando = `aria-disabled="true"` + `aria-busy="true"` + guarda no clique — o foco fica no botão. Vale para «Saindo…» na linha, botão em massa no 429, confirmar e [Cancelar] do SS-02. O visual é o `[aria-disabled="true"]` do DS.
3. **429 (REV26-11):** a contagem («Aguarde {N} s…», muda 1×/s) fica num elemento **não-live** (`.ses-espera`, tom de aviso, ícone `info`); a **região viva única** do bloco (`ms-sr role="status" aria-live="polite"`) anuncia o texto **uma vez**.
4. **Selo «Este aparelho»:** pílula âmbar cheia (`--cor-primaria` + `--cor-texto-sobre-primaria`) com ponto + texto + `ms-sr` « (onde você está agora)». A linha atual **não tem botão/link**; o [Sair] do bloco seguinte continua sendo a saída do aparelho atual.
5. **Divisória:** 1 px `--cor-linha-forte` (≥ 3:1) + 16 px de respiro — não é o único separador.
6. **Esqueleto A:** 2 linhas (3 barras cada) com altura calibrada para A ≈ B (1 outro) — salto 1 px; sem spinner.
7. **Confirmação inline SS-02:** `.ms-confirmar.ses-confirmar` no lugar do gatilho, `role="group"` + `aria-label` + `aria-describedby`; sem `dialog`/`aria-modal`; as notas TX-03 e TX-03c continuam abaixo do grupo.
8. **Datas (regime único, SES-46):** «agora mesmo» → «há N min» → «há 1 h»/«há N h» → «ontem, HH:MM» → «{dd/mm/aaaa}, {HH:MM}»; `criadaEm` = «hoje»/«ontem»/«{dd/mm/aaaa}». As 16 amostras usam «agora mesmo», «há 12 min», «ontem, 21:04» e «{dd/mm/aaaa}, {HH:MM}»; o bucket «há 4 h» tem caso na folha de estados (`_estados.html`). `rotulo` = «navegador · sistema» ou «Aparelho desconhecido» (só navegador quando não há sistema — mesmo `<span>`).
9. **Ordem em `/conta`:** «Notificações» (PU1) → **«Onde você está conectado»** → «Sair». Se o PU1 ainda não estiver no código: entre «Senha» e «Sair».
10. **Tokens:** 8 tokens novos (par 360/1280 do esqueleto em 9 declarações no `:root`), **sem hex novo**; reuso total do DS. `--ses-esqueleto-linha` = **134 px** (360) / **107 px** (≥768) — re-calibrado no FIX-SES2 para o salto A→B continuar em **1 px** (480→481 / 390→389).
11. **Notas do rodapé (C84, `.ses-notas`):** **TX-03** e **TX-03c** («O último uso é atualizado a cada 5 minutos.») juntas, no fim do bloco, **em todos os estados** (inclusive A sob o esqueleto, D sob o alerta e SS-02 A–D sob o grupo) — **SES-46 P0**: a TX-03c fica sempre visível (histerese de 5 min do `last_seen_at`).

## 4 · Ajustes do R-SES1 considerados (aviso do orchestrator)

- **REV26-02 (P0):** aplicado — 0 `<button disabled>` nas raízes (verificado pelo `medir.mjs`); desenho do estado ocupado por `aria-disabled` + `aria-busy` (D-SES2-06; DIV-04).
- **REV26-11:** aplicado — contagem do 429 fora de `role="status"`; anúncio único pela região viva (D-SES2-07; DIV-05; `medir.mjs` reprova `.ses-espera[role|aria-live]`).
- **REV26-01 / REV26-10:** datas no regime único de SES1 pós-FIX (D-SES2-11; DIV-01); rótulos de aparelho no formato final (DIV-03).
- **Numeração C79–C88:** mantida (confirmada pelo orchestrator).
- **Ajustes do R-SES2 (`FIX-SES2`, 2027-01-01):** `REV28-01…13` aplicados — **TX-03c** nas 16 amostras e no `EXIGE` do `medir.mjs` (com re-calibragem do esqueleto: salto 1 px), 3 tokens do `index.html` §5 alinhados ao delta, «disabled» residual trocado por `aria-disabled="true"` nos textos/comentários, `ss-02-a` com as notas, AC-343/AC-344, D-SES2-01…15, respiro 28 px e selo 105×24, contagem de `-rodape`, 1 região de anúncio (A tem 2 `role=status` por desenho), comentários do CSS/`medir.mjs`, «destrutivo» + Onde do C84, datas/DIV-01 e o FIX-SES1 descrito no passado. Ver `evidencia\pos-fase-b\fixses2-r22.md`.
- **Ajustes do R-SES5b (`FIX-SES2`, 2027-01-01 — REV36-04):** `05` DIV-07, `06` §2.2/§2.3/§2.5 e `03` §1–§3: `DELETE` `204` (novo ou idempotente, SES-39) = sucesso normal; só `404` = estado H; foco em [Tentar de novo] é programático (canônico `ux\28\04` §4). Nenhuma amostra/print/CSS mudou. Ver `evidencia\pos-fase-b\fixux-ses.md`.

## 5 · O que NÃO foi verificado (`[NV]`)

- Inspeção visual humana dos 82 PNGs (o `vision_analyze` falhou por cota nesta sessão); evidência = DOM/geometria/contraste medidos no Chromium + prints 1:1.
- Leitor de tela real (NVDA/JAWS/VoiceOver/TalkBack) — árvore ARIA conferida por atributos.
- Safari/iOS, Firefox, alto contraste do Windows, zoom 200 % / texto grande.
- App real com backend (fetch, guarda de clique, foco entre linhas, `Esc`, `visibilitychange`) — é do SES5; as amostras são standalone com o CSS real do app e DOM equivalente.

## 6 · Próximo passo

- **SES3:** copiar C79–C88 e as 16 amostras; incorporar SS-01/SS-02 ao `/conta` (CM-01) entre «Notificações» e «Sair»; `ux\21` MC-56 parcial; `ux\03` §8.1/§8.7; `ux\08` anota (não renumera).
- **SES4:** contrato de `GET/DELETE/POST /api/auth/sessions*` (de SES1 `09` §3) + `sessions.user_agent` + `sessionId` em `request.user`.
- **SES5:** implementar na ordem de `02-analysis\06-handoff-ses3-ses5.md` §2 (`extensoes-sessoes.css` → `SecaoSessoes` em `Conta.jsx` → testes e2e; `Legais.jsx` no deploy).

## SOURCES (NAVEGAÇÃO)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\00-index.md` → índice da pirâmide
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\index.html` → catálogo 1:1
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\04-contraste-alvos-medicoes.md` → o que foi medido
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\05-decisoes-e-divergencias.md` → decisões e divergências
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\06-handoff-ses3-ses5.md` → handoff
