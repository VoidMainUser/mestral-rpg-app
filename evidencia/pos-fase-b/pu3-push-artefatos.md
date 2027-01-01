# Evidência — PU3 · Notificações push nos artefatos (DS, wireframes, mockups, protótipo, IA e critérios)

**Card:** PU3 · **Data:** 2027-01-01 · **Consome:** `ux\26-push` (PU1 + FIX-PU1 `c830403` + R20) e `ux\27-push-ui` (PU2, C71–C78, 10 tokens `--push-*`).
**Escopo:** `ux\04-wireframes`, `ux\05-design-system`, `ux\06-mockups`, `ux\07-prototipo` (index + README), `ux\03-arquitetura-informacao.md`, `ux\08-criterios-aceite.md` e esta evidência. **Não tocados:** `ux\26-push`, `ux\27-push-ui`, `app\`, `web\` do original (nunca lido). Sem `kanban_create`.

## 1 · O que entrou, por arquivo

| Arquivo | Delta | Números |
|---|---|---|
| `ux\05-design-system\index.html` + `README.md` | **10 tokens** `--push-*` no `:root` (nenhum hex novo; 6 são apelidos de tokens do DS) + doc **§2.19**; **8 componentes C71–C78** (interruptor 52×30/alvo 48, linha de tipo de aviso, banner de permissão contextual, painel «Como desbloquear», faixa de reativação, estado informativo discreto E/F/G, bloco «Notificações» A–I, linha «outros aparelhos») com palco escuro/claro + anatomia; CSS do delta (`extensoes-push.css`) colado antes de `</style>`; **12 pares de contraste** e **10 alvos** novos nas tabelas 3 e 4 | tokens **124 → 134** · componentes **69 → 77** · pares **90 → 102 (×2 temas)** · alvos **64 → 74 (×2)** · **0 falhas** |
| `ux\04-wireframes\index.html` + `README.md` | Grupo **«Push e notificações»** com **6 telas** (12 quadros, 360×800 e 1280×720): **PU-01** (Sua conta → Notificações, A/B/C), **PU-01E** (D bloqueado + painel, E, F, G, H, I e B com `prefs: null` — PU-23), **PU-02** (banner PM-2 em Combate), **PU-02B** (PM-1 Convites / PM-3 Sessões), **PU-02E** (bloqueado inline + erro), **PU-05** (faixa NP-05 reativar/bloqueada) — todas com 5 s, foco, comportamento, segundo nível, marcadores, 4 estados, 360 e próximas telas | telas **95 → 101** · quadros **190 → 202** · links no índice **101** |
| `ux\06-mockups\index.html` + `README.md` | **12 telas / 24 quadros** (escuro + claro × 360/1280): **NP-01/NP-01C** (A desligado), **NP-01B/NP-01BC** (B ativo + feedback + C78), **NP-01D/NP-01DC** (D negado + painel expandido), **NP-01E/NP-01EC** (E/F/G informativos), **NP-02/NP-02C** (PM-2 + bloqueado + erro), **NP-05/NP-05C** (faixa reativar/bloqueada); bloco `pushBloco()` inserido em **CM-01** entre «Senha» e «Sair» | telas **116 → 128** · quadros **232 → 256** |
| `ux\07-prototipo\index.html` + `README.md` | `#/conta` ganha a seção **«Notificações»** (`#conta-notificacoes`, entre «Senha» e «Sair») com A–I, interruptor `role=switch`, 3 tipos com `aria-checked` = prefs, linha persistente **não-live** `#conta-notif-estado`, **uma** região `role="status"` `#conta-notif-feedback`, [Como desbloquear]/[Já desbloqueei, verificar], C78; banner **NP-02** em Combate (PM-2), Convites (PM-1, depois do envio) e Caderno → Sessões (PM-3); faixa **NP-05** em `.app-banners`; **Demo → «Notificações push (PU3)»** (variante A…I, perm, prompt permitir/negar, banner oculto/visível/bloqueado, faixa off/reativar/bloqueada) e **Roteiro 21 paradas** (`rot-push`) | 17 asserts PASS (18/18 — a única diferença era a expectativa do teste) |
| `ux\03-arquitetura-informacao.md` | Emenda **[D]** §13 «Notificações push: onde vivem» (§3.6/§3.7 banner, §7 rotas — nenhuma rota nova, §8.1 estados de `/conta` A–I, §8.7 faixa NP-05, §10.1 `notificationclick`/CM-05, §11 rastreabilidade, §12 não decidido) + linha nova na tabela §11 | 1 linha + §13 |
| `ux\08-criterios-aceite.md` | Bloco **§2.1.8 Notificações push (Web Push) — AC-392…AC-452** (= PU-01…PU-61 um a um; **54 P0 · 7 P1**: AC-396/400/403/416/419/433/434) + nota na «Como ler» | +61 ACs (**AC-392…AC-452**) |

## 2 · Regras de estado aplicadas (FIX-PU1 + aviso do orchestrator R-PU2)

- **A** (`prefs: null`): interruptor-mestre `aria-checked="false"`, **3 tipos desligados e desabilitados** (`aria-checked="false"`, polegar à esquerda) — não copiei o A errado do pacote PU2.
- **A** = **só o interruptor-mestre** (sem botão «Ativar notificações neste aparelho»); linha persistente **não-live** `#conta-notif-estado` + **uma** região `role="status"` `#conta-notif-feedback` (esvazia em ~8 s); **um só** `id="conta-notif-estado"`.
- **C** (T=1, sem id local): mostra **C78** «Você recebe avisos em 1 aparelho.» + [Desativar em todos os aparelhos] (PU-26/27).
- **B com `prefs: null`** (PU-23): existe (wireframe PU-01E, `pushBloco` variante `bnull` nos mockups, `UI.push.variante = 'Bnull'` no protótipo; Demo).
- **`[Entendi]`** do banner bloqueado fica **dentro** de `.push-desbloq__acoes`.
- **Versão usada do pacote:** `ux\27-push-ui` em **HEAD (`645a294`/`aac6141`)** — extensões CSS copiadas literalmente desse arquivo; o **FIX-PU2** (`REV29-01…09`) estava **em working tree (não commitado)** quando fiz o delta: diff do `extensoes-push.css` = **só comentários** (8+/4−), sem mudança funcional → os artefatos não mudam. Se o FIX fechar com mudança de classe/markup, o próximo passe reaplica a partir de `ux\27-push-ui`.

## 3 · Medição em Chromium headless (Playwright de `app\e2e`, servidor local, estado = HEAD + PU3)

| Artefato | Medido |
|---|---|
| `ux\05-design-system` | `window.__medicao`: **134 tokens · 77 componentes · 102 pares × 2 temas, 0 falhas** (menor texto **4,68** escuro / **4,65** claro; menor UI **3,17** / **3,27**) · **74 alvos × 2, 0 falhas**, menor lado **44** · 0 erro de console · 0 overflow em 1440 e 360 · 0 `<p>undefined</p>` · nenhum `<use>` novo zerado (os 10 zeros são pré-existentes em C15/C24/C33/C39/C52/C59 — diálogos fechados) |
| `ux\04-wireframes` | **101** telas (`[data-total-telas]=101`) · **202** `.wf` · **101** links no índice · 0 erro · 0 overflow (1440/360) · 0 `undefined` · `node --check` do JS inline OK |
| `ux\06-mockups` | **128** `.mk-tela` · **256** `.mk-quadro` · 12 ids NP presentes com 2 quadros cada · 0 erro de aplicação · 0 overflow · 0 `undefined` · `node --check` OK · nos 12 quadros NP: 0 alvo < 44 (o único < 44 era um link inline da nota, removido) e 0 overflow interno |
| `ux\07-prototipo` | `node --check` OK · roteiro exercitado: **17 PASS / 0 FAIL** (18/18; a única diferença era a expectativa do script) — ordem Senha → **Notificações** → Sair (PU-13); A com switch `false`, linha «Avisos desligados neste aparelho.», tipos `false` + disabled, nota; feedback `role=status` e linha sem `role`; A→B com «Avisos ativados neste aparelho.» e foco no controle; tipo alternado com feedback ««É sua vez» desligado.»; C78 presente em B e some ao desativar outros; B→C «Avisos desativados neste aparelho.»; **banner PM-2** `role=region` 2 botões → «prompt: negar» → **bloqueado inline** `role=alert` «Os avisos estão bloqueados neste navegador.» → [Entendi] remove; **faixa NP-05** `role=status` com 2 botões → [Reativar] remove; 0 overflow em 360 e 1280 nas 4 rotas; 0 erro de console |

## 4 · Decisões e pendências registradas

- **Numeração dos ACs:** o card **SES** (em working tree) ocupa **AC-344…AC-391** (§2.1.7 Sessões ativas, 48 ACs) — reservei **AC-392…AC-452** para os 61 critérios `PU-xx`. No commit de HEAD isolado a faixa 344…391 aparece como lacuna documentada aqui (será preenchida pelo commit do SES).
- **Hotspot `ux\05-design-system\index.html`:** o card SES (SES2) também está editando o mesmo arquivo (tokens `--ses-*`, C79–C88, contagens de resumo e a numeração **2.19**). O meu commit leva só o meu hunk (patch gerado contra HEAD e aplicado ao índice com `git apply --cached`); a numeração 2.19 fica duplicada no working tree até o reconciler renumerar (push = 2.19; sessões = 2.20, sugestão).
- **Índice x working tree:** `ux\03`, `ux\04`, `ux\05`, `ux\06`, `ux\07`, `ux\08` estavam com trabalho de outros cards no working tree; o commit foi **fatiado por hunk** (patch HEAD→HEAD+PU3 para cada um) para não commitar trabalho de terceiros.
- **`prefers-reduced-motion`:** as regras do `extensoes-push.css` (switch sem transição) foram copiadas no DS; o protótipo herda as mesmas classes — não revalidado por emulação neste card (vem medido no PU2: 0 falhas).
- **Não verificado:** leitor de tela real, iOS/iPad físico, notificação do SO real (o `sw.js` é do PU5), Firefox/Safari.

## 5 · Publicação (GitHub Pages)

- **Commit:** `docs(ux): notificacoes push nos artefatos` → `90c49e9` (sobre `61dfee4`, fast-forward em `main`). O delta dos artefatos (`ux/03…08`) entrou pelo índice fatiado no mesmo push.
- **Push:** `git push origin main` (ff, `61dfee4..90c49e9`).
- **Conferido:** `200` + **sha256 == HEAD** em `https://voidmainuser.github.io/mestral-rpg-app/ux/04-wireframes/index.html` (595 240 B), `/ux/05-design-system/index.html` (1 023 961 B), `/ux/06-mockups/index.html` (517 291 B), `/ux/07-prototipo/index.html` (812 469 B) e `/evidencia/pos-fase-b/pu3-push-artefatos.md` (8 520 B).
