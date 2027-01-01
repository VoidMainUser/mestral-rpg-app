# R23b · Re-review curto do FIX-SES3 — confirmar REV32-01…12 (artefatos das sessões)

- **Card:** R-SES3b (`t_9e113a66`) · **DESTINO:** `ux\23-revisoes\R23b-SES3-fix.md` · **Data:** 2027-01-01.
- **Objeto:** `23d858a5a3844298eb45511c6326cfa09694e164` — «docs(ux): ajustes da revisao R23 (SES3 artefatos)» (2027-01-01 02:07:43 −0300), **8 arquivos, +119/−48**: `ux\04-wireframes\index.html` (+1/−1), `ux\05-design-system\index.html` (+9/−9), `ux\06-mockups\index.html` (+3/−3), `ux\07-prototipo\index.html` (+43/−29), `ux\07-prototipo\README.md` (+2/−2), `ux\08-criterios-aceite.md` (+7/−7), `evidencia\pos-fase-b\ses3-sessions-artefatos.md` (+1/−1) e o novo `evidencia\pos-fase-b\fixses3-r23.md` (+48); e `3a1383928788ea8dbf533bb00a6a749c86f066df` — «docs(ux): fecha a evidencia do FIX-SES3 com sha256 do Pages» (4 arquivos, +23/−3; ver §4 para o que veio junto). **Estado dos artefatos na coleta = `23d858a`** (`git log 23d858a..e1a55aa -- ux/03…08 evidencia/pos-fase-b/ses3-sessions-artefatos.md` vazio).
- **Revisão-base:** `ux\23-revisoes\R23-SES3-sessions-artefatos.md` (commit `1724f08`) — REV32-01…12 (0 B / 4 Atrito / 8 Polimento). Evidência do FIX: `evidencia\pos-fase-b\fixses3-r23.md`.
- **HEAD revisado:** início **`e1a55aafc44ba1eba849b5608fbd05b8716e6305`** («feat(web): Web Push…», só `app\web`) — estado em que toda a medição foi feita (blobs de `ux\03…08` == `23d858a`, próprios sha256/tamanhos da evidência do FIX). **Durante a revisão subiram `f4211c7`** («docs(ux): ajustes da revisao R20e (PU3 artefatos)» — FIX-PU3, 10 arquivos, +312/−82) **e `3cc68d0`** («docs(ux): evidencia do FIX-PU3 (commit e Pages)»); **fechamento = `3cc68d09e7224cab7d78accb9ed56a8ccb672709`**, `origin/main == HEAD`. **Re-verificação no HEAD final:** o diff do FIX-PU3 em `ux\04/06/07/08` não toca nenhuma linha das sessões (só push; grep dos marcadores SES nas linhas mudadas = nenhum) e os 12 `REV32` **continuam corrigidos** a `3cc68d0` (estático: Amarração == corpo, 452 ACs únicos, C85 A sem nota / B·C com, 0 `ses-vivo`, 0 «botão disabled», «134 / 107», Roteiro 22, `sesSaindoId = id`, `bloqLinha`, guardas `|| UI.sesEspera > 0`; sonda Chromium re-executada no blob novo: mesmo resultado do §1/§2; contraste 6,53/5,64/6,02/6,41 e alvo 48 idem).
- **Working tree:** os mesmos arquivos do **SES5** (`app\web\…`, `sessoes*.jsx`, `push.js`, testes) seguem não commitados/staged — não revisados. Nada em `ux\03…08` está dirty a `3cc68d0`. Toda medição foi feita nos **blobs de HEAD** (`git show HEAD:<arquivo>` extraído para cópia em scratch), nunca no working tree.
- **Método:** scripts sobre os blobs de HEAD (ACs, P0/P1, 452, citações, greps); **sonda própria em Chromium** (Playwright de `app\e2e`, `file://` na cópia de HEAD) em `04`/`05`/`06` e no `#/conta` do `07` (fluxo em 2 tempos, 429, SS-02, Roteiro, variantes A/C/D/6); contraste/alvo em `#conta-sessoes` (360×800 e 1280×720 × escuro/claro); `curl` + `sha256sum` das 4 páginas do Pages contra o blob de HEAD. Nada corrigido — só este arquivo.

---

## 1 · Veredito do FIX-SES3: **APROVADO**

**12 CORRIGIDOS · 0 AINDA ABERTOS.** O FIX fecha os 12 achados `REV32-01…12` sem reabrir nada aprovado no mérito: o DS continua **143 tokens · 87 componentes · 107 pares × 2 temas · 79 alvos × 2 · 0 falhas** (menor lado 44), `04` **103/206**, `06` **142/284**, `#/conta` com o fluxo real, `ux\08` **452 ACs únicos** e **Pages 200 com sha256 == HEAD** nas 4 páginas.

**Contagem:** CORRIGIDOS **12** (REV32-01…12) · ABERTOS **0** · observações novas não bloqueantes: **2** (§3).

---

## 2 · REV32-01…12 — item a item (`arquivo:linha` / medição)

Legenda: linhas = blob de **HEAD** (LF). `05` = `ux\05-design-system\index.html` · `04` = `ux\04-wireframes\index.html` · `06` = `ux\06-mockups\index.html` · `07` = `ux\07-prototipo\index.html` · `08` = `ux\08-criterios-aceite.md`.

| REV32 | Status | Evidência / medição |
|---|---|---|
| **REV32-01** (Atrito) — *Amarração* P0/P1 de §2.1.7 deslocada em 1 (AC-343 fora da faixa, AC-391 omitido) | **CORRIGIDO** | `08:710` reescrita «*Amarração (derivada do corpo):* P0 = AC-344…389 (40 itens, com lacunas em 349/364/373/375/381/385/390/391); P1 = AC-349, 364, 373, 375, 381, 385, 390, 391». **Script meu:** corpo de §2.1.7 (`08:643-708`) = 48 ACs (AC-344…AC-391, 1:1 com SES-01…SES-48), **40 P0 / 8 P1** (P1 = 349/364/373/375/381/385/390/391); conjuntos Amarração == corpo (**P0 40/40 · P1 8/8**, sem duplicata); `AC-343` ausente da Amarração; `AC-391` em P1. |
| **REV32-02** (Atrito) — `TX-13` (só 2+) desenhada no estado de 1 outro (C85 A e SS-02 A) | **CORRIGIDO** | `05:9784-9786` — C85 A (`.ds-estado` «A · 1 outro aparelho») **sem** `.ses-confirmar__nota` e sem «Se algum deles» (bloco A: 0 ocorrências; `aria-describedby="ses-conf-a-corpo"` segue apontando para id existente). `04:5635-5639` — card «A · 1 OUTRO APARELHO» sem a nota. **Sonda DOM:** `#c85` → A sem nota; **B** (`05:9787`) e **C** (`05:9789`) com a nota; `#ss02` → A sem, B e C com. `TX-13` segue só em 2+. |
| **REV32-03** (Atrito) — «Saindo…» era código morto (`UI.sesSaindoId`/`UI.sesRevogandoOutros` nunca assumiam valor) | **CORRIGIDO** | `07:10139-10154` — `H['ses-sair']` seta `UI.sesSaindoId = id`, renderiza, e conclui num `SES_SAIR_TIMER` de **700 ms** (decl. `:3421`, limpo em `reiniciarDemo` `:3584`); `:10167-10184` — `H['ses-sair-outros']` seta `UI.sesRevogandoOutros = true` e conclui em 700 ms; `H['ses-cancelar']` `:10117` passa a guardar `sesOcupado()`. **Sonda (Chromium, `#/conta`):** clique em [Sair deste aparelho] → **imediato** `linhas 3 · .ses-linha--saindo 1 · botão «Saindo…» aria-disabled="true" aria-busy="true"` (não `disabled`) **e foco no botão ocupado**; ~700 ms → `linhas 2`, anúncio «Você saiu de Chrome · Windows. Esse aparelho vai precisar entrar de novo.» (**1 mutação**) e foco em `Safari · iPhone`. SS-02 confirmar → **imediato** os dois botões «Cancelar»/«Saindo…» com `aria-disabled`+`aria-busy` e foco no ocupado; ~700 ms → variante **C**, anúncio «Você saiu do outro aparelho…», foco em `#conta-sessoes-t`. Clique duplo durante a chamada → não duplica (linhas 3→2, 1 remoção). |
| **REV32-04** (Atrito) — no 429 a linha não guardava nem ficava `aria-disabled`; 2º clique revogava na espera | **CORRIGIDO** | `07:8082` — `bloqLinha = saindo \|\| UI.sesEspera > 0` aplica `aria-disabled="true"` + `aria-busy="true"` ao botão da linha; `:10124` (`H['ses-sair']`) e `:10157` (`H['ses-sair-outros']`) guardam `sesOcupado() \|\| UI.sesEspera > 0`. **Sonda:** `UI.sesErroAcao='429'` + clique na linha → variante **F**, `.ses-espera` com **`role=null`/`aria-live=null`**, **os 2 botões de linha e o em massa** com `aria-disabled="true"`+`aria-busy="true"`; **2º clique na mesma linha → `linhas 3`** (não revoga); contagem 27→26 fora da região viva; anúncio continua 1× (mutação não sobe no 2º clique). 429 na ação em massa (SS-02 aberto): o grupo fica aberto com os 2 botões do grupo + os de linha ocupados (`aria-disabled`/`aria-busy`). |
| **REV32-05** (Polimento) — comentários do delta diziam «disabled» | **CORRIGIDO** | `05:2461` e `06:2207` → «saindo (botão `aria-disabled="true"` + aria-busy, nunca disabled). Nunca hover-only.» `grep "botão disabled"` = **0** nos dois arquivos. |
| **REV32-06** (Polimento) — C88 com `role="status"` e classe `.ses-vivo` (não existe) | **CORRIGIDO** | `05:2414`, `:2544`, `:9897`; `06:2162` → «estado F · 429 … (**não-live**; a região viva é a `.ms-sr` do bloco)» / «não-live (SEM role/aria-live — o anúncio é da região viva `.ms-sr` do bloco)» / «Classes: `.ses-espera` (não-live); a região viva é a `.ms-sr` do bloco». `grep "ses-vivo"` em `05` e `06` = **0**. Sonda: `.ses-espera` com `role=null`/`aria-live=null`. |
| **REV32-07** (Polimento) — `--ses-*` citados como §2.19 | **CORRIGIDO** | `05:9612`, `:9703` e também `:10016` (mesmo erro) → **§2.20**. Único `§2.19` restante em `05`: o título `:3420` («Tokens das notificações push») e a citação legítima do push em `:3441`; a tabela das sessões é `:3440` (§2.20). |
| **REV32-08** (Polimento) — prosa do SS-01A com «157 / 122 px» | **CORRIGIDO** | `06:5537` → «`--ses-esqueleto-linha` (**134 / 107 px**)». `grep "157 / 122"` = **0** em `06`. |
| **REV32-09** (Polimento) — parada 21 duplicada no Roteiro e README/evidência com «21 paradas» | **CORRIGIDO** | `07:4539` → push passa a `n: 22` (sessões seguem `n: 21` em `:4537`). **Sonda:** `ROTEIRO.length = 22`; números `[1…22]` todos únicos; `ROTEIRO[20].acao = rot-sessoes`, `ROTEIRO[21].acao = rot-push`; diálogo «**22 paradas**» (1 item «21» e 1 «22»). `ux\07-prototipo\README.md:331` e `:339` → «22 paradas» (0 «21 paradas» no arquivo); `evidencia\pos-fase-b\ses3-sessions-artefatos.md:16` → «22 paradas (`rot-sessoes` = parada 21; `rot-push` = 22 — corrigido no FIX-SES3)». |
| **REV32-10** (Polimento) — `08` dizia «391 ACs» num arquivo com 452 | **CORRIGIDO** | `08:29` → «**Total: 452 ACs** (343 anteriores + 48 sessões + 61 do §2.1.8 push)»; `:1069` → «sem varrer 452 linhas. Contagens: **452 ACs** (… + `AC-344`…`AC-391` + `AC-392`…`AC-452` notificações push (§2.1.8, 61))»; `:1161` → «(AC-003 … AC-452, todos)»; `:1189-1190` → «| 452 |» nas duas. **Script meu:** `^- \*\*AC-` = **452** linhas, **452 IDs únicos**, conjunto = {AC-001…AC-452} (sem lacuna); `"391 ACs"` = **0**; `"| 452 |"` = 2. |
| **REV32-11** (Polimento) — C85 C sem `TX-13`; SS-02 C sem `TX-12b` e sem a nota | **CORRIGIDO** | `05:9789` — C85 C traz `#ses-conf-c-corpo` (TX-12b) **e** `.ses-confirmar__nota` («Se algum deles…», TX-13). `04:5646-5650` — SS-02 C repostos o corpo «Você continua conectado neste aparelho. Os 2 outros aparelhos vão precisar entrar de novo.» e a nota TX-13, entre o título e os botões. Sonda DOM: `#c85` C e card C de `#ss02` com ambos. |
| **REV32-12** (Polimento) — cita «ajustes do R-SES1 `6db960c`» | **CORRIGIDO** | `08:29` e `:634` → «ajustes do R-SES1 `6db960c` → **FIX-SES1 `56870ed`**». `grep "56870ed"` = 2; `6db960c` = 2 (só nessa cadeia). |

**Nada aprovado no mérito foi reaberto:** reconferi no HEAD os pontos do R-SES3 — ver §3.

---

## 3 · Revalidações pedidas (medição própria em HEAD) e observações

| Foco | Resultado | Medição |
|---|---|---|
| **0 `<p>undefined</p>`** | **ok** | `p` com texto exatamente «undefined»: **0** em `04`, `05`, `06`, `07`; «undefined»/«NaN» no texto visível = **0** nas 4. |
| **`<use>` com `getBBox > 0`** | **ok (visíveis)** | `05`: 277 `<use>`, 10 com bbox zero — todos em ancestral `display:none`; **0 visível zero**. `06`: 1 760 `<use>`, 437 zero — todos ocultos; **0 visível zero**. `07`: 31 `<use>`, 5 zero ocultos; **0 visível zero**. `04`: sem `<use>` no DOM. |
| **Contraste / alvo (DS)** | **ok** | `window.__medicao` em `05`: **143** tokens · **87** componentes · pares **107 × 2 temas** (0 falhas; menor texto **4,68** escuro / **4,65** claro; UI **3,17** / **3,27**) · alvos **79 × 2** (0 falhas; **menor lado 44**). `article.ds-comp` = 87; C79…C88 = 10/10; `#c53` fora dos `.ds-comp` (só o `<p id="c53">` de retirada). |
| **Contraste / alvo no protótipo (`#conta-sessoes`)** | **ok** | 360×800 e 1280×720 × escuro/claro (24 nós de texto cada): mín. **6,53 / 5,64 / 6,02 / 6,41**, **0 falhas**; botões **328×48** (360) e **175×48 / 241×48** (1280) — **menor lado 48**; `scrollWidth == innerWidth` (0 overflow). |
| **Contagens** | **ok** | `04`: **103** `.screen` · **206** `.wf` (idem a `3cc68d0`); `06`: **142** `.mk-tela` · **284** `.fr` no estado do FIX-SES3 (`23d858a`) — a `3cc68d0`, com o FIX-PU3, **147/294** (5 telas push, fora deste veredito); `05`: **87** `article.ds-comp` (C79–C88 10/10, `#c53` fora); `07` `#/conta`: B com 3 linhas, C (`ses-demo-so`) 1 linha, I (`ses-demo-add`) 6 linhas, A (esqueleto) sem botão, D offline com `role=alert`; 0 erro de página/console nas 4 páginas (no `06` o único `ERR_FILE_NOT_FOUND` é a imagem OG relativa `../22-conta-membros-ui/…` não encontrada na **cópia** em scratch — existe no repo). |
| **`ux\08` IDs únicos** | **ok** | 452 linhas `^- \*\*AC-`, 452 IDs únicos = {AC-001…AC-452}; §2.1.7 com 48 ACs (AC-344…AC-391) 40 P0 / 8 P1 (idem a `3cc68d0`). |
| **Pages 200 + sha256 == HEAD** | **ok** | **Coleta (HEAD `e1a55aa` = estado `23d858a`):** `curl` 2027-01-01 contra `https://voidmainuser.github.io/mestral-rpg-app/…` (hub raiz **200**): `04` **200** · 595 383 B · `ac128998…dac0029` · **SAME**; `05` **200** · 1 024 050 B · `5b30d323…543205` · **SAME**; `06` **200** · 517 327 B · `c7ee2041…c49990` · **SAME**; `07` **200** · 813 534 B · `6673de37…aa71060` · **SAME** (`git show HEAD:<arquivo>`). **Fechamento (HEAD `3cc68d0`, pós-FIX-PU3):** `04` **200** `f238ecfc…` == HEAD; `05` **200** `5b30d323…` (inalterado) == HEAD; `06` **200** `05a5cdf9…` == HEAD; `07` **200** `861ffc83…` == HEAD. |

**Observações novas (não bloqueiam):**
- **N-1 (P, redação):** `evidencia\pos-fase-b\ses3-sessions-artefatos.md:18` (linha da tabela do `ux\08`) ainda diz «proveniência (**391 ACs**, 343 anteriores + 48)». O `ux\08` a HEAD diz 452 e a própria evidência do FIX (`fixses3-r23.md` §2) também; o FIX tocou só a `:16` desse arquivo (Roteiro). Não reabre o REV32-10 (que era `ux\08`, corrigido); fica como resíduo de leitura na tabela da evidência do SES3.
- **N-2 (P, a11y herdada do SES3, não é regressão):** no 429, `sesIniciarEspera` re-renderiza sem `UI.focoAposRender` e o foco cai no `body` (sonda: `activeElement` = BODY na variante F). O caminho 429 não foi tocado pelo FIX; não está entre os REV32. Para um próximo passe.
- **Nota (fora do FIX):** o `04` tem 6 ids duplicados no DOM (`cm01-sessoes`, `a1-aparencia`, `a1-conta`, `cm-rem-h`, `cm-tr-h`, `cm-tr-aj`), cada um 1× na fonte — já era assim no SES3 (o quadro é renderizado 2×). Não vem do FIX-SES3; não altera este veredito.

---

## 4 · HEAD, fronteira e o que não verifiquei

- **Fronteira do FIX:** `23d858a` — 8 arquivos (+119/−48): `ux\04` (+1/−1), `ux\05` (+9/−9), `ux\06` (+3/−3), `ux\07\index.html` (+43/−29), `ux\07\README.md` (+2/−2), `ux\08` (+7/−7), `evidencia\…\ses3-sessions-artefatos.md` (+1/−1, só a linha do Roteiro) e `evidencia\…\fixses3-r23.md` novo. Nada em `ux\03`, `ux\28`, `ux\29`, `ux\24…27`, `app\`, `web\` do original, `decisoes\`. `3a13839` — `fixses3-r23.md` (+4/−2) **mais** `app\web\index.html` (+1), `app\web\src\context\AuthContext.jsx` (+18/−1) e `app\web\src\screens\Conta.jsx` (+3) — são do **PU5/push** (outro card, varrido junto pelo mesmo padrão do push ff que levou `6a5a3e8` em `23d858a`); registro de fronteira, **sem atribuição ao FIX-SES3** e fora deste veredito.
- **HEAD:** início **`e1a55aa`** (blobs de `ux\03…08` == `23d858a`, `git log 23d858a..e1a55aa -- ux/03…08 evidencia/pos-fase-b/ses3-sessions-artefatos.md` **vazio**; `origin/main` = `3a13839`, `main` ahead 1). Durante a revisão subiram **`f4211c7`** (FIX-PU3, 10 arquivos, +312/−82) e **`3cc68d0`** (evidência do FIX-PU3); **fechamento `3cc68d0`**, `origin/main == HEAD`. Re-verifiquei os 12 `REV32` em `3cc68d0` (estático + sonda Chromium sobre o blob novo): **continuam corrigidos** — o FIX-PU3 não toca linha de sessão em `ux\04/06/07/08` (só push; `05` ficou com o mesmo sha256). O commit desta revisão é filho do HEAD do ato do commit e o push é ff.
- **Observação de estado:** `06` passou de 142/284 (estado do FIX-SES3) para 147/294 em `3cc68d0` por causa das 5 telas de push do FIX-PU3 — fora deste veredito.
- **O que não verifiquei:** reexecução dos scripts do autor (`chk_*.mjs` — não estão no repositório; o que validei foi por sonda própria); inspeção visual dos 82 PNGs dos mockups (as mudanças do FIX em `06` são só de comentário/prosa — `134/107`, `não-live`, Roteiro — sem nova captura); leitor de tela real (NVDA/VoiceOver/TalkBack), Safari/iOS/Firefox, alto contraste, zoom 200 %; app real (`app\server` SES4, `app\web` SES5); `ux\09…27`; o **FIX-PU3** (`f4211c7`/`3cc68d0`, outro card — só conferi que não colide com as linhas das sessões); `web\` do original (proibido).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R23-SES3-sessions-artefatos.md:29-81
 -> Revisão-base: REV32-01…12 (defeito original e correção mínima pedida)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixses3-r23.md:8-48
 -> Evidência do FIX-SES3: status por achado, revalidação, Pages, limites
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md:29,634,643-708,710,1069,1161,1189-1190
 -> REV32-01 (Amarração == corpo), REV32-10 (452), REV32-12 (6db960c → 56870ed)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\index.html:2414,2461,2544,3420,3440-3441,9612,9703,9784-9790,9897,10016
 -> REV32-02/05/06/07/11 (C85 A/B/C, C88 não-live, §2.20)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\04-wireframes\index.html:5635-5639,5646-5650
 -> REV32-02 (SS-02 A sem TX-13), REV32-11 (SS-02 C com TX-12b + TX-13)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\06-mockups\index.html:2162,2207,5537
 -> REV32-05/06/08 (comentários do delta, 134 / 107 px)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html:3421,3584,4537-4539,4668,8082,10117,10124,10139-10154,10157,10167-10184
 -> REV32-03 (2 tempos, SES_SAIR_TIMER), REV32-04 (guarda 429 + bloqLinha), REV32-09 (Roteiro 21/22)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\README.md:331,339 · evidencia\pos-fase-b\ses3-sessions-artefatos.md:16,18
 -> REV32-09 (22 paradas) · N-1 (391 ACs residual na :18)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\04-wireframes\index.html (blob HEAD) · ux\05… · ux\06… · ux\07… (blob HEAD)
 -> sonda Chromium (Playwright) em cópia de HEAD: __medicao, contagens, <use>, dom, contraste/alvo 360/1280 × 2 temas
C:\Users\jonna\AppData\Local\hermes\profiles\reviewer\cache\scratch\ses3fix\ (cópia dos blobs de HEAD: 04/05/06/07/08/README/evidência)
 -> medição desta re-review (não é artefato do repo; descartável)
```
