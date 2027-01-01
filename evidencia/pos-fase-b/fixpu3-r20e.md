# Evidência — FIX-PU3 · Ajustes do R-PU3 nos artefatos do Push (REV33-01…16)

**Card:** FIX-PU3 · **Data:** 2027-01-01 · **Revisão-fonte:** `ux\23-revisoes\R20e-PU3-push-artefatos.md` (commit `5102384`) — **2 B / 10 A / 4 P**.
**Destino:** `ux\03-arquitetura-informacao.md`, `ux\04-wireframes`, `ux\05-design-system\README.md`, `ux\06-mockups`, `ux\07-prototipo`, `ux\08-criterios-aceite.md`, `evidencia\pos-fase-b\pu3-push-artefatos.md` (§5) e esta evidência. **Não tocados:** `ux\26-push`, `ux\27-push-ui` (fontes), `ux\28`/`ux\29`, `app\` (o `app\web` do PU5 segue em working tree, fora deste commit). Sem `kanban_create`. `web\` do original nunca lido.

## 1 · Placar — 16 de 16 corrigidos

| Achado | Sev. | Onde | Correção aplicada |
|---|---|---|---|
| **REV33-01** | B | `ux\07` | `on = !tiposDesab && !!p.prefs && p.prefs[t[0]] === true` (switch `disabled` nunca sai `aria-checked="true"`); default de `prefs` em A = **`null`** (nenhum tipo ligado) e `outros: 0` (T=0 → 3 tipos desligados + `disabled` + nota, AC-405); `var-A` do Demo reseta `prefs:null`/T=0; C/D idem (`tiposDesab = bloqueado || bnull || (!ativo && p.outros === 0)`). |
| **REV33-02** | B | `ux\07` + `ux\06` | Faixa NP-05 bloqueada ganhou o **`#push-faixa-painel`** (`role=region`, `aria-labelledby="push-faixa-desbloq"`, `hidden` até abrir) com a instrução do C74 + `[Entendi]` (`data-act="push-faixa-entendi"`); `[Como desbloquear]` abre/fecha o painel e devolve o foco ao gatilho; mockup `pushFaixaHTML` emite o mesmo painel (`…-dp`). Medido: `document.getElementById('push-faixa-painel') !== null`, `hidden:false` ao abrir, `aria-expanded="true"`, foco em `#push-faixa-desbloq`, `[Entendi]` remove a faixa e o foco vai ao `h1`. |
| **REV33-03** | A | `ux\07` + `ux\06` | **B com `prefs: null` (PU-23)** existe de fato: chip **«B · prefs null (PU-23)»** no Demo (`data-v="var-Bnull"`), `ativo = v === 'B' \|\| v === 'Bnull'`, `p.prefs = null`, alerta `role="alert"` «Os avisos foram ativados, mas não consegui salvar o que você quer receber. Tente de novo.» + `[Tentar de novo]` (`data-act="push-tentar"`, repete só o PUT, `prefs = {convites,vez,sessao}`); tipo desabilitado, sem nota de T=0 e sem C78. Mockups: novas telas **NP-01BN / NP-01BNC** (`data-variante="BN"`, `ativo` inclui `bnull`, alerta antes dos tipos). |
| **REV33-04** | A | `ux\07` + `ux\06` | Banner bloqueado: `.push-banner__acoes` só com `[Como desbloquear]`; `[Já desbloqueei, verificar]` (`data-act="push-verificar"`) **e** `[Entendi]` (`data-act="push-banner-entendi"`) dentro de `.push-desbloq__acoes`. Medido: `acoes:["Como desbloquear"]`, `painelAcoes:["Já desbloqueei, verificar","Entendi"]`, `painelHidden:true`, `role="alert"`, `[Entendi]` remove o banner. |
| **REV33-05** | A | `ux\07` + `ux\06` | Em **D** não há mais `<p id="conta-notif-estado" hidden>`: o `id` vive no parágrafo do alerta (o `-b` sumiu) e o `aria-describedby` do switch aponta o visível. Medido em `var-D` e no A→D por negação: `idsEstado:["conta-notif-estado"]`, `descVisivel:true`. Mockup D: switch com `aria-describedby="…-estado"` e `id` no alerta. |
| **REV33-06** | A | `ux\07` | **PM-2** só com `!gm && cb.combatentes.some(cbt => personagemPorId(c, cbt.fichaId).dono === S.db.usuario)`; **PM-3** só com `!gm && demo !== 'vazio' && lista.length > 0`. Medido (banner visível): mestre em Combate → **0** banners; jogador Rafa (Lira na luta) → PM-2; jogador em Sessões (2) → PM-3; Sessões vazias → 0; mestre em Sessões → 0. Texto do Demo atualizado. |
| **REV33-07** | A | `ux\07` + `ux\06` | `tiposDesab` deriva de `p.outros === 0` (A/C) e de `prefs === null`/D — não mais de `liberado`. Medido em **C com T=2**: `master false:on`, tipos `true:on true:on false:on` (habilitados), C78 «Você recebe avisos em 2 aparelhos.»; em **A com T=2**: tipos `false:on` habilitados + C78; **A com T=0**: `false:dis` + nota. Mockup C: tipos habilitados + C78. |
| **REV33-08** | A | `ux\06` | 5 telas novas (10 quadros): **NP-01C / NP-01CC** (estado C com o C78 «todos» e tipos habilitados), **NP-01BN / NP-01BNC** (B com `prefs: null`), **NP-02B** (**PM-1** em Convites e **PM-3** em Sessões, com o `h1`/kicker do contexto). Mockups: **147 telas · 294 quadros** (142/284 → +5/+10), 17 telas NP; README atualizado. |
| **REV33-09** | A | `ux\08` | **P-86** em **§3.19** (novo, depois de §3.18) com o fluxo de push completo; linha do push em **§3.14 Cobertura** (P-86 → AC-392–452) e **7 linhas §2.1.8 A–G na matriz §3.15**; **«Proveniência (PU3)»** com **Total: 452 ACs**; subseções **A–G movidas para antes** dos respectivos blocos de AC; «Como ler» passa a citar **P-86**; **Total de Notificações push: 61 critérios — 54 P0 e 7 P1** com a amarração dos P1; §2.1.8 recontado por script: **61 ACs, 54 P0 / 7 P1**, doc com **452 ACs únicos, 1…452 sem lacuna**. **Decisão:** §3.14/§3.15 seguem com o número antigo (há evidências que citam «§3.15 Matriz»); o roteiro novo entrou como §3.19. |
| **REV33-10** | A | `ux\08` | AC-443 reescrita sem o `**` que quebrava o code span: `` `200 {configurado:false, vapidPublicKey:null, prefs: {convites,vez,sessao} \| null, aparelhos:{total,itens}}` `` (literal de `ux\26-push\02-analysis\06-criterios-aceite-pu.md:84`). |
| **REV33-11** | A | `evidencia\pos-fase-b\pu3-push-artefatos.md` | §5 corrigida: `90c49e9` = **só** evidência + 4 READMEs (5 arquivos, +97/−6); o delta dos artefatos veio de **`9d67fb1`** (DS/wireframes/mockups/protótipo) e **`61dfee4`** (`ux\03` §13 + `ux\08` §2.1.8), mais `3219c03`, `90c49e9` e `780c86e`; hotspot do working tree compartilhado registrado; o «8 520 B» (real: **9 058 B**) corrigido. |
| **REV33-12** | A | `ux\03`, `ux\04`, `ux\07`, `ux\08` | AC-445 explicita os **4 subprocessadores** (Google/FCM, Mozilla/autopush, Apple/APNs e **Microsoft/WNS no Edge do Windows**); `ux\03` §13 ganha o bullet de privacidade; o wireframe PU-01E declara os blocos (a)–(d) e o WNS; o `#/privacidade` do protótipo ganhou os blocos (a)–(d) de `ux\26-push\02-analysis\08-privacidade-lgpd-e-nota-adr.md` §5. Medido em `#/privacidade`: «Notificações (push)» ✓, «Serviços de notificação do navegador» ✓, «Microsoft (Edge no Windows)» ✓, frase de revogação ✓. |
| **REV33-13** | P | `ux\05\README.md` | «49 de **124**» → **49 de 143**; enumeração dos pares fecha **107** (53+7+8+7+2+11+2 + 12 do push + 5 de sessões); enumeração dos alvos fecha **79** (18+5+8+11+6+11+5 + 10 do push + 5 de sessões); «**74** alvos × 2» (linha 92) → **79**. |
| **REV33-14** | P | `ux\06` | `role="alert"` removido do `.push-alerta` do **D estático** (NP-01D/DC e o ramo bloqueado de `pushBloco`); medido: 4 quadros «D» com `role:null`; o `role="alert"` continua só no D pós-negação (protótipo `negar_AD.alertRole="alert"`). `why` das telas D atualizado. |
| **REV33-15** | P | `ux\04`, `ux\06`, `ux\07` | Wireframe PU-01: «tipo desabilitados» → «**tipos** desabilitados»; mockup C78: `aria-label="Desativar **avisos** nos outros aparelhos"` / `"…em todos os aparelhos"`; protótipo: «Preferências salvas.» → **«Avisos ativados neste aparelho.»** (literal de `ux\26-push\03`, Ativar A→B). |
| **REV33-16** | P | `ux\07` | `[Desativar em todos/nos outros]`: após o re-render o foco vai a `#conta-notif-mestre` (fallback `#conta-notif-t`, o `h2` ganhou `tabindex="-1"`); A→D por negação foca o `h2` do bloco (`H2#conta-notif-t`); `[Tentar de novo]` (B null) também foca o mestre; `[Como desbloquear]` devolve o foco ao gatilho; `[×]`/`[Entendi]` da faixa focam o `h1`. Medido: `c78_depois.foco=BUTTON#conta-notif-mestre`, `negar_AD.foco=H2#conta-notif-t`, `bnull_foco=BUTTON#conta-notif-mestre`. |

## 2 · Medição em Chromium headless (Playwright de `app\e2e`, `python3 -m http.server` local, sessão limpa)

**Protótipo (`ux\07-prototipo\index.html`)** — `node --check` OK (2 blocos); 0 erro de console; 0 overflow em 360 e 1280 (`#/conta`, `#/privacidade`, `#/c/cr/mesa`) nos 2 temas.

| Estado (medido em `#/conta`) | Interruptor-mestre | 3 tipos (`aria-checked`:`disabled`?) | C78 / nota / alerta |
|---|---|---|---|
| **A (inicial)** | `false` (habilitado) | `false:dis` ×3 | nota «Ative as notificações…» |
| **B** (A→B, `perm permitir`) | `true` | `true:on` ×3 | feedback «Avisos ativados neste aparelho.», foco `#conta-notif-mestre` |
| **B + tipo alternado** | `true` | `true:on` `false:on` `true:on` | feedback ««É sua vez» desligado.» |
| **C** (B→C) | `false` (habilitado) | `true:on` `false:on` `true:on` | C78 «Você recebe avisos em 1 aparelho.» + [Desativar em todos os aparelhos] |
| **C → B** | `true` | `true:on` `false:on` `true:on` | feedback «Avisos ativados neste aparelho.» |
| **var-A** (Demo) | `false` | `false:dis` ×3 | nota |
| **var-B** | `true` | `true:on` `true:on` `false:on` | C78 «…em 1 outro aparelho.» |
| **var-Bnull** (PU-23) | `true` | `false:dis` ×3 | alerta `role=alert` + [Tentar de novo]; sem C78 e sem nota; [Tentar de novo] → B, «Avisos ativados neste aparelho.», tipos `true:on` ×3, foco no mestre |
| **var-C** (T=2) | `false` | `true:on` `true:on` `false:on` | C78 «Você recebe avisos em 2 aparelhos.» |
| **var-D** (estático) | `false:dis` | `false:dis` ×3 | alerta sem `role`; **1** `#conta-notif-estado` (no alerta); `aria-describedby` aponta o visível |
| **A→D por negação** | `false:dis` | `false:dis` ×3 | alerta **`role=alert`**, 1 alerta, foco `H2#conta-notif-t` |
| **A com T=2** | `false` | `false:on` ×3 (habilitados) | C78 «…em 2 aparelhos.» |
| **A com T=0** | `false` | `false:dis` ×3 | nota |
| **E/F/G/H/I** | — | — | informativos / esqueleto / erro (sem switch) |

- **`[role="switch"][disabled][aria-checked="true"]` = 0** em todos os estados acima (protótipo) e **0** nos 96 switches dos mockups.
- **Faixa NP-05** (chips faixa bloqueada): `aria-controls="push-faixa-painel"` → painel **existe** (`hidden:true` → `hidden:false` ao clicar), `aria-expanded="true"`, foco em `#push-faixa-desbloq`, `.push-desbloq__acoes` = `["Entendi"]`, `[Entendi]` → faixa some, foco `H1`.
- **Banner NP-02**: `prompt: negar` + `[Ativar avisos]` → `.push-banner--bloqueado` `role=alert`, `.push-banner__acoes` = `["Como desbloquear"]`, `.push-desbloq__acoes` = `["Já desbloqueei, verificar","Entendi"]`, painel abre (`hidden:false`, foco `#push-banner-desbloq`), `[Entendi]` remove o banner.
- **PM-2/PM-3** (com `banner visível`): mestre em Combate → 0; jogador em Combate → `data-pm="PM-2"`; jogador em Sessões → `data-pm="PM-3"`; Sessões vazias → 0; mestre em Sessões → 0.
- **`#/privacidade`**: blocos (a)–(d) presentes (4/4) e 0 overflow em 360.

**Mockups (`ux\06-mockups\index.html`)** — 1 bloco JS `node --check` OK; **147 `.mk-tela` · 294 `.mk-quadro`**; 17 telas NP (`np01a/ac/b/bc/bn/bnc/c/cc/d/dc/e/ec · np02/02b/02c · np05/05c`); 0 erro de console; 0 overflow (1440/360); 0 `<p>undefined</p>`; `<use>` 1804; 82 `aria-controls` no documento — só 4 apontam para `convite-colar` (pré-existentes, fora do push); todos os `aria-controls` do push resolvem (8/8), incluindo `q-np05-1280-np05b-dp`.

| Quadro 1280 | `data-variante` | Mestre | Tipos | Alerta / C78 |
|---|---|---|---|---|
| NP-01 (A) | `A` | `false:on` | `false:dis` ×3 | — |
| NP-01C / NP-01CC | `C` | `false:on` | `true:on true:on false:on` | C78 `aria-label` «Desativar avisos em todos os aparelhos» |
| NP-01BN / NP-01BNC | `BN` | `true:on` | `false:dis` ×3 | 1 alerta `role=alert`; sem C78 |
| NP-01D / NP-01DC | `D` | `false:dis` | `false:dis` ×3 | alerta **sem** `role`; painel `…-dp` expandido; 1 `…-estado` |
| NP-02B | — | — | — | PM-1 «Avisar quando aceitarem o convite?» · PM-3 «Avisar quando marcarem sessão?» |

**Wireframes (`ux\04-wireframes\index.html`)** — 1 bloco JS `node --check` OK; `[data-total-telas]` **103** · **206** `.wf`; «tipos desabilitados» (plural) ✓; «WNS» presente (PU-01E) ✓; 0 `undefined`.

**DS (`ux\05-design-system\index.html`)** — `window.__medicao`: **143 tokens · 87 componentes · 107 pares · 79 alvos** (inalterado — nenhum token/componente novo; só o README foi corrigido).

## 3 · Documentos

- **`ux\08-criterios-aceite.md`** — §2.1.8 com subseções **A–G** antes dos blocos de AC + **Total de Notificações push: 61 (54 P0 · 7 P1)**; **AC-443** e **AC-445** corrigidas; **AC-443** com `prefs: {convites,vez,sessao} | null`; «Proveniência (PU3)» + **Total: 452 ACs**; **§3.19** com **P-86**; §3.14 com a linha do push; §3.15 com 7 linhas (§2.1.8 A–G) e contagem 452; «Como ler» cita P-86. Contagem por script: **452 ACs únicos, 1…452 sem lacuna**, §2.1.8 = 61 (54 P0 / 7 P1).
- **`ux\03-arquitetura-informacao.md`** — bullet de privacidade no §13 (4 subprocessadores, Microsoft/WNS, blocos (a)–(d)) e o `#/privacidade` do protótipo.
- **`ux\05-design-system\README.md`** — contagens reconciliadas (REV33-13).
- **`ux\06-mockups\README.md`** e **`ux\07-prototipo\README.md`** — contagens (147/294) e o delta do FIX (C/BN, PM-1/PM-3, painel da faixa, [Entendi], foco, privacidade).
- **`evidencia\pos-fase-b\pu3-push-artefatos.md`** — §5 com a proveniência real (REV33-11).

## 4 · Não verificado / limites

- Leitor de tela real (NVDA/VoiceOver/TalkBack), aparelhos físicos (iOS/iPad/Android), Firefox/Safari, zoom 200% — herdam o `[NV]` do PU3 e do R-PU3.
- PNGs/prints a olho não foram gerados nesta rodada (medido só por DOM/atributos/comportamento em Chromium 159 headless, Playwright de `app\e2e`).
- `prefers-reduced-motion` não re-emulado (nenhuma regra de movimento foi tocada).
- `app\web` (PU5 em working tree) não lido nem tocado; o `app\e2e` foi usado apenas em modo leitura (require do `playwright`).

## 5 · Publicação (GitHub Pages)

- **Commit:** `f4211c7` — `docs(ux): ajustes da revisao R20e (PU3 artefatos)` (10 arquivos, +312/−82: `ux\03`, `ux\04`, `ux\05\README`, `ux\06` + README, `ux\07` + README, `ux\08`, §5 da evidência do PU3 e esta evidência). **Não inclui** os arquivos de `app\web`/`app\e2e` do PU5/SES que estavam no índice compartilhado (commit por pathspec).
- **Push:** `git push origin main` — `3a13839..f4211c7`, fast-forward, **ahead/behind 0**.
- **Conferido (sessão nova, `curl`/urllib + sha256 contra `git show HEAD:<path>`):**

| URL | Bytes | sha256 (12) | HTTP | == HEAD |
|---|---|---|---|---|
| `/ux/04-wireframes/index.html` | 595 764 | `f238ecfce66a` | 200 | ✓ |
| `/ux/05-design-system/README.md` | 20 052 | `6e07e474853e` | 200 | ✓ |
| `/ux/06-mockups/index.html` | 524 600 | `05a5cdf95d25` | 200 | ✓ |
| `/ux/07-prototipo/index.html` | 820 853 | `861ffc83a653` | 200 | ✓ |
| `/ux/08-criterios-aceite.md` | 367 752 | `a2c576789368` | 200 | ✓ |
| `/evidencia/pos-fase-b/fixpu3-r20e.md` | 14 355 | `8110e1a0e336` | 200 | ✓ |
| `/evidencia/pos-fase-b/pu3-push-artefatos.md` | 10 305 | `36aab0ff40bd` | 200 | ✓ |

- **Hotspot (registrado):** o índice do working tree tinha arquivos de outros cards (`app\web` do PU5, `app\e2e\tests\21-sessoes-conta.spec.mjs`, `evidencia\pos-fase-b\ses5-sessions-web.md`) e o HEAD andou durante o card (`e1a55aa`); o commit foi feito **por pathspec** (só os 10 arquivos deste card).
