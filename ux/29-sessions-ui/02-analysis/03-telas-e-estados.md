# 03 · Telas e estados — 16 amostras SS-01/SS-02 em 360×800 e 1280×720, 2 temas + folha de estados

- **Card:** SES2 · **Data:** 2026-01-01 · **Base:** `ux\28-sessions\` (SES1: `SS-01` A–H, `SS-02` A–D, `SS-03` = reuso de CM-05) + `01-componentes-sessoes.md`.
- **Convenção:** `[V]` = medido (`03-dossiers\prints\medicoes.json`); `[D]` = decisão desta camada; `[NV]` = não verificado.
- **Cada amostra** (`telas\*.html`) é a **página `/conta` inteira** (AuthShell largo + «Seu e-mail», «Como você entra», «Senha», «Notificações» (PU1) e «Sair»/«Excluir» inalterados), com o bloco C79 **entre «Notificações» e «Sair»**. O DOM do shell vem da amostra NP-01 B de `ux\27-push-ui` (somente leitura) — a única coisa nova na página é o `<section id="conta-sessoes">`.

## 1 · As 16 amostras

| Arquivo (`telas\`) | ID SES1 | Variante | O que muda no bloco | Prints (360/1280 × escuro/claro) |
|---|---|---|---|---|
| `ss-01-a.html` | SS-01 A | carregando | C86: esqueleto de 2 linhas + texto; **sem** botão; `.ses-notas` (TX-03 e TX-03c) sob o esqueleto; região viva presente e vazia | 4 |
| `ss-01-b.html` | SS-01 B | lista (2 outros) | 3 linhas (atual + 2) e «Sair dos outros aparelhos (2)»; notas TX-03 e TX-03c | 4 |
| `ss-01-b-1-outro.html` | SS-01 B | lista (1 outro) | 2 linhas e «Sair dos outros aparelhos» **sem** contagem; notas TX-03 e TX-03c | 4 |
| `ss-01-c.html` | SS-01 C | só este aparelho | 1 linha + «Você só está conectado neste aparelho.» no lugar do botão; TX-03 e TX-03c continuam | 4 |
| `ss-01-d-offline.html` | SS-01 D | erro de carga (rede) | C87 inline: «Sem conexão» / «Ver os aparelhos conectados precisa de conexão. Nada mudou.» + [Tentar de novo]; notas TX-03 e TX-03c | 4 |
| `ss-01-d-5xx.html` | SS-01 D | erro de carga (5xx) | C87 inline: «Não consegui ver seus aparelhos» / «Nada mudou. Tente de novo em instantes.» + [Tentar de novo]; notas TX-03 e TX-03c | 4 |
| `ss-01-e-linha-saindo.html` | SS-01 E | revogando 1 linha | botão da linha = «Saindo…» `aria-disabled="true" aria-busy="true"`; em massa continua habilitado | 4 |
| `ss-01-e-linha-removida.html` | SS-01 E | resultado | linha de «Chrome · Windows» removida (1 outro restante) + anúncio na região viva | 4 |
| `ss-01-f-429.html` | SS-01 F | 429 | botão em massa `aria-disabled` («Sair dos outros aparelhos», sem contagem) + C88 «Muitas tentativas. Aguarde 27 s e tente de novo.» | 4 |
| `ss-01-h-ja-nao-estava.html` | SS-01 H | lista desatualizada (`404`) | linha removida + anúncio «Esse aparelho já não estava conectado. A lista foi atualizada.» — **estado H só no `404`** (REV36-04); o `204` idempotente de SES-39 usa o anúncio normal de saída (`ss-01-e-linha-removida.html`) | 4 |
| `ss-01-i-longos.html` | SS-01 I | borda | 6 aparelhos (5 outros): atual = «Samsung Internet · Android» + selo; «Aparelho desconhecido»; rótulo repetido «Chrome · Android»; botão «(5)» | 4 + 4 `-rodape` |
| `ss-02-a-1-outro.html` | SS-02 A | confirmação (1 outro) | grupo C85 com TX-12a, [Cancelar] `autofocus`, [Sair do aparelho] + notas TX-03 e TX-03c abaixo do grupo | 4 |
| `ss-02-b-2-outros.html` | SS-02 B | confirmação (2+) | TX-12b + TX-13; [Cancelar] · [Sair dos outros aparelhos (2)] + notas TX-03 e TX-03c | 4 + 2 `-rodape` (360) |
| `ss-02-c-ocupado.html` | SS-02 C | confirmando | confirmar = «Saindo…» `aria-disabled`+`aria-busy`; [Cancelar] `aria-disabled` | 4 + 2 `-rodape` (360) |
| `ss-02-d-offline.html` | SS-02 D | erro inline (rede) | alerta TX-17 **acima** do grupo; grupo continua aberto | 4 + 4 `-rodape` |
| `ss-02-d-5xx.html` | SS-02 D | erro inline (5xx) | alerta TX-16 acima do grupo; grupo continua aberto | 4 + 4 `-rodape` |

- **Total:** 16 amostras × 2 viewports × 2 temas = **64 quadros** + **16 `-rodape`** (blocos mais altos que a viewport: `ss-01-i-longos` 4 · `ss-02-b-2-outros` 2 · `ss-02-c-ocupado` 2 · `ss-02-d-offline` 4 · `ss-02-d-5xx` 4 — em 360 e/ou 1280; 2º print com o fim do bloco) + **2** da folha de estados = **82 prints** `[V]`.
- **Folha de estados:** `telas\_estados.html` (1100 px, 2 temas) → `estados-ses2-1100--escuro.png` / `--claro.png`: C81 (atual · outro · saindo · «há 4 h» · rótulo longo · desconhecido), C82, C83 (normal · hover · pressionado · foco · ocupado), C84 (1 · 2+ · vazio · 429), C85 (A/B/C), C86, C87 (offline/5xx), C88.
- **SS-03** (aparelho derrubado → `/entrar?motivo=sessao&voltar=%2Fconta`): **reuso** de CM-05 (M1, `ux\22-conta-membros-ui\telas\entrar-sessao.html`). Não é peça nova; `voltar=%2Fconta` já é o destino do fluxo global (SES5).

## 2 · Matriz de estados (o que cada variante usa)

| SES1 | C79 bloco | C80 lista | C81 linha | C83/C84 | C85 | C86 | C87 | C88/região viva |
|---|---|---|---|---|---|---|---|---|
| A | ✓ | — | — | — | — | ✓ | — | viva vazia (presente) |
| B | ✓ | ✓ | atual + outros | ✓ + massa (N) | — | — | — | vazia |
| C | ✓ | ✓ | atual | `.ses-vazio` + TX-03 | — | — | — | vazia |
| D | ✓ | — | — | — | — | — | ✓ | vazia |
| E (saindo) | ✓ | ✓ | outros + 1 `--saindo` | ✓ + massa habilitada | — | — | — | vazia (limpada ao iniciar) |
| E (resultado) | ✓ | ✓ | atual + restantes | ✓ + massa (N−1) | — | — | — | **texto 03 §7** |
| F 429 | ✓ | ✓ | atual + outros | massa `aria-disabled` (sem contagem) | — | — | — | ✓ (C88) |
| H | ✓ | ✓ | atual + restantes | ✓ + massa | — | — | — | **texto 03 §7** (só `404`; `204` idempotente = E/resultado — REV36-04) |
| SS-02 A–D | ✓ | ✓ | atual + outros | — (gatilho some) | ✓ | — | D: ✓ | vazia |
| G/401 | (fluxo global de M1 → SS-03) | | | | | | | |

> **Notas do rodapé (C84, `.ses-notas`):** TX-03 e **TX-03c** («O último uso é atualizado a cada 5 minutos.») aparecem em **todos** os estados do bloco — inclusive A (sob o esqueleto), D (sob o alerta) e SS-02 A–D (sob o grupo) — porque SES-46 (P0) pede que o bloco mostre sempre a TX-03c (o «Último uso» tem histerese de 5 min). Por isso a coluna C83/C84 das linhas A e D é «—» (sem botão), mas o bloco nunca fecha sem `.ses-notas`.

## 3 · Copy — literais usados (de `ux\28\03`, sem reescrever) `[V]`

| Onde | Literal |
|---|---|
| `h2` (TX-01) | «Onde você está conectado» |
| Apoio (TX-02) | «Estes são os aparelhos que entram na sua conta agora. Se você não reconhece um deles, saia dele e troque a sua senha.» |
| Selo (C82) | «Este aparelho» + `ms-sr` « (onde você está agora)» |
| Metadados | «Último uso agora mesmo · Entrou hoje» · «Último uso há 12 min · Entrou em 29/12/2026» · «Último uso ontem, 21:04 · Entrou em 28/12/2026» · «Último uso 30/12/2026, 08:15 · Entrou em 20/12/2026» · «Último uso 27/12/2026, 09:30 · Entrou em 18/12/2026» · «Último uso 29/12/2026, 14:10 · Entrou em 27/12/2026» · «Último uso 29/12/2026, 19:20 · Entrou em 19/12/2026» · na folha de estados, bucket 1–24 h: «Último uso há 4 h · Entrou em 26/12/2026» |
| Nota da atual | «Para sair aqui, use **Sair** logo abaixo.» |
| Ação da linha | «Sair deste aparelho» (`aria-label` «Sair deste aparelho — {rótulo}») · ocupado «Saindo…» |
| Ação em massa | «Sair dos outros aparelhos» (1 outro) · «Sair dos outros aparelhos (N)» (2+) · ocupado «Saindo…» · 429 «Sair dos outros aparelhos» |
| Nota (TX-03) | «O aparelho onde você está agora só sai pelo botão **Sair**, logo abaixo.» |
| Nota (TX-03c) | «O último uso é atualizado a cada 5 minutos.» — sempre junto da TX-03, em `.ses-notas` (todas as 16 amostras) |
| Vazio (C) | «Você só está conectado neste aparelho.» |
| A | «Carregando onde você está conectado…» (`aria-label` «Carregando onde você está conectado») |
| D offline | «Sem conexão» · «Ver os aparelhos conectados precisa de conexão. Nada mudou.» · «Tentar de novo» |
| D 5xx | «Não consegui ver seus aparelhos» · «Nada mudou. Tente de novo em instantes.» · «Tentar de novo» |
| F 429 | «Muitas tentativas. Aguarde 27 s e tente de novo.» (N = 27 no exemplo) |
| SS-02 | «Sair dos outros aparelhos?» · «Você continua conectado neste aparelho. O outro aparelho (Chrome · Windows) vai precisar entrar de novo.» · «Você continua conectado neste aparelho. Os 2 outros aparelhos vão precisar entrar de novo.» · «Se algum deles tiver coisa ainda não enviada na mesa, isso se perde.» · «Cancelar» · «Sair do aparelho» · «Sair dos outros aparelhos (2)» · «Saindo…» |
| SS-02 D | TX-16 «Não consegui desconectar os aparelhos» / «Nada mudou — eles continuam conectados. Tente de novo.» · TX-17 «Sem conexão» / «Nada mudou — os aparelhos continuam conectados.» |
| Região viva | «Você saiu de Chrome · Windows. Esse aparelho vai precisar entrar de novo.» · «Esse aparelho já não estava conectado. A lista foi atualizada.» · «Muitas tentativas. Aguarde 27 s e tente de novo.» — **gatilho (REV36-04):** «já não estava» só no `404`; `204` (novo **ou idempotente**, SES-39) → «Você saiu de {rotulo}…» |

- Todos os literais acima são verificados por substring pelo `medir.mjs` (`EXIGE[slug]`, inclui **TX-03c** nas 16 amostras) e **passam** `[V]`. A lista de termos proibidos (`mozilla`, `IP`, `localiza`, `expira`, `user agent`, `token`, `sessão`, `todos os … aparelhos`) também passa `[V]`.
- **Datas (regime único, SES-46):** «agora mesmo» (< 60 s) → «há N min» (< 60 min) → «há 1 h» / «há {N} h» (< 24 h) → «ontem, HH:MM» → «dd/mm/aaaa, HH:MM»; `criadaEm` = «hoje»/«ontem»/«dd/mm/aaaa»; relógio adiantado → «agora mesmo». As 16 amostras usam só formas desse regime («agora mesmo», «há 12 min», «ontem, 21:04», «{dd/mm/aaaa}, {HH:MM}», «hoje», «{dd/mm/aaaa}»); o bucket **«há 4 h»** tem caso na folha de estados (`telas\_estados.html`, célula «C81 · outro · último uso «há 4 h» (bucket 1–24 h)»). O `<time datetime>` recebe o ISO e o rótulo pronto do cliente — o desenho da linha não muda.
- **Rótulo de aparelho:** as amostras usam «navegador · sistema» (sistema conhecido) ou «Aparelho desconhecido»; o caso «só navegador» (sistema desconhecido, REV26-10) cai na mesma linha (um `<span class="ses-linha__rotulo">` com o `rotulo` do servidor) — nenhum ajuste visual.

## 4 · Layout 360 × 1280 (números `[V]`)

| Medida | 360×800 | 1280×720 |
|---|---|---|
| Largura do bloco (coluna de conteúdo) | 328 px (página padding 16) | 558 px (cartão 600 − 2 de borda − 20×2 de padding) |
| Linha (C81) | coluna: info 328 → botão 328 (empilhado, `[V]` `linha360`) | 2 colunas: info 363 · ação 175 (lado a lado, `[V]` `linha1280`); altura da linha 81 px |
| Botão da linha | 328×**48** | 175×**48** (à direita, fecha na borda do conteúdo) |
| Botão em massa | 328×**48** | 241×**48** (2 outros) · 218×**48** (1 outro) — à direita |
| Selo (C82) | 105×24 | 105×24 |
| Respiro último botão de linha → ação em massa | **28 px** (16 da linha + 12 de gap) | 28 px |
| 2ª linha (C81) — respiro | padding 16 topo/base, 1 px de divisória | idem |
| Cartão (1280) | — | `.ms-auth__cartao--largo` 600 px, fundo `--cor-superficie-1`, borda `--cor-linha` |
| Página (360) | fundo `--cor-fundo` (sem cartão) | — |

> Os números acima saem de `medicoes.json` → `telas[*].views[*].medidas` (por tema e viewport). `04-contraste-alvos-medicoes.md` traz a leitura comentada.

## 5 · 360 × 1280 — o que muda de forma (desenho)

| | 360 | 1280 |
|---|---|---|
| Linha | rótulo (+ selo) → metadados → (nota) → botão 100% | info à esquerda (rótulo + selo na mesma linha quando cabe) → botão à direita, alinhado ao topo; `min-height: 56` |
| Rótulo longo | quebra em 2 linhas; o selo desce para baixo (flex-wrap) — sem overflow | cabe em 1 linha; selo ao lado |
| Ação em massa | botão 100%, nota embaixo à esquerda | botão à direita, nota embaixo à esquerda (largura toda) |
| Confirmação SS-02 | os 2 botões empilham (302×48 cada `[V]`) | 2 botões na mesma linha (262×48 cada `[V]`, `flex:1 1 160px`) |
| Altura do bloco em B (2 outros) | 616 px `[V]` | 470 px `[V]` |
| Altura do bloco em A (esqueleto) | 480 px `[V]` | 390 px `[V]` |

- **A → B (1 outro):** 360: A **480** vs B(1 outro) **481** → **salto 1 px**; 1280: A **390** vs B(1 outro) **389** → **salto 1 px** `[V]` (limite 8). C = 317 / 280; B (2 outros) = 616 / 470; I (6 aparelhos) = 1022 / 713; SS-02 A = 657 / 491; SS-02 B = 816 / 577. O esqueleto reserva só a lista + o botão (as notas TX-03/TX-03c estão em A e em B, iguais nos dois); com N outros a lista cresce (rola com a página, sem scroll interno — SES1 04 §8).

## 6 · Foco e teclado `[V]` (medido com Tab real, tema escuro)

| Amostra | Ordem de Tab dentro do bloco |
|---|---|
| `ss-01-b` (360 e 1280) | «Sair deste aparelho — Chrome · Windows» → «Sair deste aparelho — Safari · iPhone» → «Sair dos outros aparelhos (2)» |
| `ss-02-b-2-outros` | «Sair deste aparelho — Chrome · Windows» → «Sair deste aparelho — Safari · iPhone» → «Cancelar» → «Sair dos outros aparelhos (2)» |
| `ss-01-a` / `ss-01-c` | sem controles no bloco (sem parada de Tab) — `[V]` `foco.naoAplicavel` |
| `ss-01-d-offline/5xx` | «Tentar de novo» |

- A ordem de DOM = ordem visual (linhas → ação em massa / grupo). A **linha atual não gera parada** (não tem controle). Todos os controles recebem `:focus-visible` com anel 2 px `--cor-foco` (offset 2) — `[V]` `foco.outline: "solid 2px"`.
- O `h2` do bloco (`tabindex="-1"`) tem anel próprio (`.ses-bloco__titulo:focus` → 2 px `--cor-foco`), para quando o foco vai para o título após a última linha sumir (SES5).
- Foco inicial: SS-02 → `[Cancelar]` (`autofocus`); demais → `h1` «Sua conta» (MC-06).
- **`aria-disabled` em vez de `disabled` (REV26-02, P0):** botões ocupados usam `aria-disabled="true"` + `aria-busy="true"` + guarda no clique (SES5), **não** o atributo `disabled` — em Chromium, `disabled` joga o foco para `BODY`. O `medir.mjs` reprova qualquer `<button disabled>` dentro das raízes `[V]` (0 ocorrências).

## 7 · Movimento e `prefers-reduced-motion` `[V]`

- Nada anima no delta: `.ses-linha`, `.ses-linha__acao`, `.ses-em-massa`, `.ses-esqueleto` com `transition: none; animation: none` sob `prefers-reduced-motion: reduce`; medido: `transitionDuration` = `1e-05s` (o 0,01 ms global do `ds.css:1100`) — `[V]` `reduced_motion_falhas: 0`.
- Linha removida some no mesmo frame (sem colapso de altura); sem spinner; contagem do 429 sem animação.

## 8 · O que **não** foi verificado (`[NV]`)

- Inspeção visual humana dos 82 PNGs (a revisão de imagem por IA falhou por cota nesta sessão); a evidência aqui é DOM/geometria/contraste medidos no Chromium + prints gerados.
- Leitor de tela real (NVDA/JAWS/VoiceOver/TalkBack) — a árvore ARIA foi conferida por atributos, não por AT.
- Safari/iOS, Firefox, alto contraste do Windows, zoom 200 % / texto grande.
- App real com backend: as amostras são standalone com o CSS real (`ds.css` + `app.css` + `auth.css` + delta) e DOM equivalente; a confirmação em `/conta` real (rotas, foco entre linhas, `visibilitychange`) é do SES5.
- O `Esc` do SS-02 e o foco ao `h2` / próxima linha após remoção são comportamento (JS) — o desenho deixa os ganchos; a implementação é do SES5.

## SOURCES (NAVEGAÇÃO)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\00-index.md` → índice da pirâmide
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\01-componentes-sessoes.md` → anatomia/markup C79–C88
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\04-contraste-alvos-medicoes.md` → medições
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\telas\` → 16 amostras + `_estados.html`
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\28-sessions\02-analysis\02-fluxos-e-estados.md` → matriz A–H / SS-02 A–D (SES1)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\28-sessions\02-analysis\03-copy-pt-br.md` → copy literal (SES1)
