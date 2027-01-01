# R23 · Revisão do SES3 — artefatos das sessões em «Sua conta» (DS C79–C88, wireframes, mockups, protótipo, IA, critérios)

- **Card:** R-SES3 (`t_1e2b5fac`) · **DESTINO:** `ux\23-revisoes\R23-SES3-sessions-artefatos.md` · **Data:** 2027-01-01.
- **Objeto (SES3):** `3219c03` — «docs(ux): sessoes ativas nos artefatos» (2027-01-01 01:32:56 −0300), **7 arquivos, +1834/−76**: `ux\03-arquitetura-informacao.md`, `ux\04-wireframes\index.html`, `ux\05-design-system\index.html`, `ux\06-mockups\index.html`, `ux\07-prototipo\index.html`, `ux\08-criterios-aceite.md`, `evidencia\pos-fase-b\ses3-sessions-artefatos.md`; e `3612cb3` — «docs(ux): fecha a evidencia do SES3 com sha256 do Pages» (só a evidência, +6/−5). Pai: `90c49e9` (PU3).
- **Fontes:** `ux\28-sessions\` (SES1 pós-FIX-SES1 `56870ed`; `R21b` = APROVADO) e `ux\29-sessions-ui\` (SES2 pós-FIX-SES2 `9d67fb1`; `R22b` = APROVADO). Revisões-base: `R21`/`R21b` (REV26) e `R22`/`R22b` (REV28).
- **HEAD revisado:** início `13cca86dcf64934788abc841aad1b18ceed650cf`; durante a revisão subiram `a63f29e` (revisão fase 3), `b86b8f0` (R20d PU2), `7f2ad38` (AJ2b) e `4804492` (fase 3 tradução) — **nenhum** toca `ux\03…08` (`git log 3219c03..HEAD -- ux/04-wireframes ux/05-design-system ux/06-mockups ux/07-prototipo ux/08-criterios-aceite.md ux/03-arquitetura-informacao.md` vazio). Fim da coleta: `4804492275680048fcc34900ec11aeaaccae0a08`; no ato do commit o HEAD era `7cad1e7` («docs(review): verificacao do FIX-PT-E», só `app\docs\fase-b\traducao-srd\`). Working tree suja do **SES5** (`app\web\src\…sessoes.jsx`, `push.js`, testes e2e — não commitado) — **não revisado**, fora deste veredito.

---

## 1 · Veredito do SES3: **AJUSTES**

**0 Bloqueador · 4 Atritos · 8 Polimentos** (12 achados `REV32-01…12`).

O desenho está no mérito e foi conferido por sonda própria: **10 fichas C79–C88** (C1–C88 − C53 = 87; `#c53` é só a nota de retirada), **8 tokens `--ses-*` (9 declarações, 0 hex novo)** com os valores certos (`--ses-selo-fundo #f0b24a` = `--cor-primaria`, `--ses-selo-texto #1b1405` = `--cor-texto-sobre-primaria`, `--ses-esqueleto-linha 134/107 px`); `window.__medicao`: **143 tokens · 87 componentes · 107 pares × 2 · 79 alvos × 2 · 0 falhas de contraste/alvo · menor lado 44**; **TX-03c** em 04/05/06/07 e em AC-389; **SS-01/SS-02** com os estados A–I (G → CM-05/SS-03) e **nenhuma segunda `/conta`** (recortes com nota; CM-01 recebe o bloco entre «Senha» e «Sair»); **103 telas / 206 quadros** (04) e **142 telas / 284 quadros** (06) contados em probe; protótipo navega o fluxo real em `#/conta` (sair de um → linha some + anúncio na região viva + foco no próximo botão; SS-02 `role=group` com [Cancelar] focado e Esc devolvendo o foco; confirmar → C + anúncio + foco no `h2`; A→B; D com retry; **429 fora do live**; 0 `disabled` em botões do bloco); **AC-344 = SES-01 … AC-391 = SES-48**, 40 P0 · 8 P1, AC-343 existe e a faixa não colide com AC-392…AC-452; **0 `undefined`/`NaN`**, todo `<use>` visível com `getBBox > 0`; **Pages 200 e sha256 == HEAD** nas 4 páginas.

O que impede **APROVADO** são quatro atritos:

1. **Amarração P0/P1 de §2.1.7 trocada** em `ux\08:710` — a lista inclui `AC-343` (fora da faixa, é TO-33) e omite `AC-391`; o P1 aponta `AC-348/363/372/374/380/384/389/390` em vez de `AC-349/364/373/375/381/385/390/391` (REV32-01).
2. **`TX-13` (nota «Se algum deles…» é de **2+**) desenhada no estado de 1 outro** no DS C85 A e no wireframe SS-02 A — contradiz a copy (`ux\28\03:72`), a amostra `ss-02-a` (0 ocorrências), o protótipo (`n >= 2`) e AC-364 (REV32-02).
3. **O estado «Saindo…» é código morto no protótipo:** `UI.sesSaindoId` e `UI.sesRevogandoOutros` nunca assumem valor — o botão ocupado (`aria-disabled` + `aria-busy`, AC-356) nunca aparece (REV32-03).
4. **429 não guarda a ação da linha:** durante a espera, clicar de novo em [Sair deste aparelho] revoga a linha; o botão por linha não fica `aria-disabled` e `H['ses-sair']` não testa `UI.sesEspera > 0` (REV32-04).

Os 8 polimentos são de cópia/contagem: comentários do delta com «disabled» e `role="status"`/`.ses-vivo` (a fonte corrigida no FIX-SES2 tem outro texto), `--ses-*` citado como §2.19, «157 / 122 px» na prosa do SS-01A, parada 21 duplicada no Roteiro (e README «21 paradas»), contagem de ACs em 391 num arquivo com 452, C85 C sem a nota TX-13, e a citação `6db960c` no lugar de `56870ed` (FIX-SES1).

---

## 2 · Achados `REV32-xx`

### REV32-01 · Atrito · Dono: ux (SES3) — `Amarração` P0/P1 de §2.1.7 deslocada em 1 (e com AC-343 fora da faixa)
- **Evidência:** `ux\08-criterios-aceite.md:710` — «*Amarração:* P0 = AC-343, 344, 345, 346, 347, **349**, 350, … **364** … **373** … **375** … **381**, 382, 383, **385**, 386, 387, 388; P1 = **AC-348, 363, 372, 374, 380, 384, 389, 390**». O cabeçalho (`:634`) manda: «P1 = AC-349 SES-06 · AC-364 SES-21 · AC-373 SES-30 · AC-375 SES-32 · AC-381 SES-38 · AC-385 SES-42 · AC-390 SES-47 · AC-391 SES-48», e o corpo marca **P1** em AC-349, AC-364, AC-373, AC-375, AC-381, AC-385, AC-390, AC-391 (script: 48 ACs 344…391, sem lacuna, 40 P0 / 8 P1). A amarração tem 40 e 8 itens (as contagens fecham), mas o **conjunto** está errado: entra `AC-343` (que é TO-33 em `:628`) e falta `AC-391`; os 8 P1 são exatamente os P0 deslocados de menos 1.
- **Efeito:** o relatório do A9 marcaria como P1 critérios que são P0 (348, 363, 372, 374, 380, 384, 389) e como P0 os que são P1 (349, 364, 373, 375, 381, 385, 391).
- **Correção mínima:** P1 = `AC-349, 364, 373, 375, 381, 385, 390, 391`; P0 = «os 40 restantes de AC-344…AC-391» (ou a lista derivada do corpo).

### REV32-02 · Atrito · Dono: ux (SES3) — `TX-13` (só 2+ outros) no estado de **1 outro** (DS C85 A e wireframe SS-02 A)
- **Evidência:** `ux\05-design-system\index.html:9785` — estado «A · 1 outro aparelho — «Sair do aparelho»» inclui `<p class="ap-note ses-confirmar__nota">Se algum deles tiver coisa ainda não enviada na mesa, isso se perde.</p>`; `ux\04-wireframes\index.html:5638` — bloco «A · 1 OUTRO APARELHO — «SAIR DO APARELHO»» com a mesma frase. **Fonte:** `ux\28-sessions\02-analysis\03-copy-pt-br.md:72` — `TX-13` = «nota (**2+ outros**)»; a amostra de referência `ux\29-sessions-ui\telas\ss-02-a-1-outro.html` tem **0** ocorrências (`grep -c`); o protótipo só renderiza com `n >= 2` (`ux\07:8102`); **AC-364** (`ux\08:669`): «a nota `TX-13` **não** aparece com 1 outro».
- **Efeito:** quem copiar a ficha/wireframe do estado A exibe o aviso de perda quando só há 1 outro aparelho — contradiz AC-364 (SES-21, P1) e a amostra canônica.
- **Correção mínima:** retirar a nota do estado A em `ux\05` (C85 A) e `ux\04` (SS-02 A); manter `TX-13` só em B/C/D (2+).

### REV32-03 · Atrito · Dono: ux (SES3) — o estado «Saindo…» é inalcançável no protótipo (`UI.sesSaindoId` / `UI.sesRevogandoOutros` nunca assumem valor)
- **Evidência:** `ux\07-prototipo\index.html:3412-3413` declara; a **única** atribuição posterior é o reset de `:3581` (`= ''` / `= false`); os leitores existem (`:8044`, `:8079`, `:8106`, `:8112`, `:10114`, `:10145`, `:11132`), mas os handlers `H['ses-sair']` (`:10119-10143`) e `H['ses-sair-outros']` (`:10144-10163`) concluem de forma síncrona (não há `UI.sesSaindoId = id` nem `UI.sesRevogandoOutros = true`). **Sonda (Chromium, `#/conta`):** clique em [Sair deste aparelho] → imediatamente `lines 3→2`, sem nenhum texto «Saindo…» e sem nenhum botão com `aria-disabled` no bloco (`saindoTxt:false`, `aria-disabled:null`).
- **Efeito:** AC-356 (P0 — «Saindo…» com `aria-disabled` + `aria-busy`) e o «Saindo…» da confirmação (AC-362) não têm demonstração no protótipo; `ses-linha--saindo`, os rótulos «Saindo…» e o guarda `sesOcupado()` são código morto; a evidência §3.4 («todo botão ocupado usa `aria-disabled` + `aria-busy`») só se sustenta no 429.
- **Correção mínima:** simular a chamada em 2 tempos — setar `UI.sesSaindoId = id` (ou `UI.sesRevogandoOutros = true`), `render()`, e concluir num `setTimeout` curto (como o estado A já faz em 1,2 s); o guarda `sesOcupado()` já está lá.

### REV32-04 · Atrito · Dono: ux (SES3) — no 429, a ação por linha não guarda nem fica `aria-disabled`; segundo clique revoga durante a espera
- **Evidência:** `ux\07-prototipo\index.html:10121` — `H['ses-sair']` só testa `if (sesOcupado()) return;` (não testa `UI.sesEspera > 0`, ao contrário de `H['ses-confirmar']` `:10107` e `H['ses-sair-outros']` `:10145`); o botão por linha (`:8082-8083`) só recebe `aria-disabled` quando `saindo`; o em massa (`:8111`) recebe `(ocupado || espera)`. **Sonda:** `UI.sesErroAcao='429'` + clique em [Sair deste aparelho] → `data-variante="F"`, `.ses-espera` visível, botão da linha com `aria-disabled=null`; **segundo clique na mesma linha → `lines 3→2`** com a espera ainda ativa (o texto continua «Aguarde 27 s…»).
- **Fonte:** AC-368 (`ux\08:678`) — «o botão fica `aria-disabled="true"` + guarda no clique … nenhuma requisição extra é enviada durante a espera»; `ux\28\02` §F-07 («ação com `aria-disabled="true"` + guarda no clique até zerar»).
- **Efeito:** o fluxo do protótipo mostra a ação bloqueada sendo executada durante a espera — o oposto do contrato; quem testar pelo Demo (chip «429») conclui que o guarda não existe.
- **Correção mínima:** acrescentar `|| UI.sesEspera > 0` à guarda de `H['ses-sair']` e marcar o botão da linha com `aria-disabled`/`aria-busy` durante a espera (ou registrar qual ação recebeu o 429 e bloquear só ela).

### REV32-05 · Polimento · Dono: ux (SES3) — comentários do delta copiado ainda dizem «disabled» (a fonte pós-FIX-SES2 não)
- **Evidência:** `ux\05-design-system\index.html:2461` — «saindo (botão **disabled** + aria-busy). Nunca hover-only.»; `ux\06-mockups\index.html:2207` — idem. A fonte corrigida no FIX-SES2 (`ux\29-sessions-ui\css\extensoes-sessoes.css:69`) diz «saindo (botão `aria-disabled="true"` + aria-busy, nunca disabled)». O HTML está certo (C81/C83 usam `aria-disabled`); só o comentário contradiz REV26-02.
- **Correção mínima:** alinhar os dois comentários à fonte (`aria-disabled="true"` + `aria-busy`, nunca `disabled`).

### REV32-06 · Polimento · Dono: ux (SES3) — C88 com `role="status"` no `.ses-espera` e classe `.ses-vivo` (não existe) em DS e mockups
- **Evidência:** `ux\05:2414` («C88 .ses-espera … (role="status") + .ses-vivo (região viva)»), `ux\05:2544` («Tom de aviso … role="status" (não interrompe)»), `ux\05:9897` (C88 Consumo: «Classes: `.ses-espera`, `.ses-vivo` (região viva, `.ms-sr`)»), `ux\06:2162` (mesmo cabeçalho). A fonte corrigida (`ux\29` css `:15`, `:155`) escreve «SEM role/aria-live; o anúncio é da região viva única `.ms-sr[role="status"][aria-live="polite"]`». Contradiz o próprio `ux\05:9879` (C88) e a sonda (`.ses-espera` com `role=null`/`aria-live=null`).
- **Correção mínima:** trocar «role="status"» por «não-live» nesses comentários e apagar `.ses-vivo` (a região é `.ms-sr`).

### REV32-07 · Polimento · Dono: ux (SES3) — tokens `--ses-*` citados como §2.19 (esse é o § dos tokens push)
- **Evidência:** `ux\05:9612` (C79 · Consumo: «tokens `--ses-*` (§2.19)») e `ux\05:9703` (C82 · Consumo: «(§2.19)»). A tabela é **§2.20** (`ux\05:3440`); §2.19 (`:3420`) é «Tokens das notificações push — 10 novos (C71–C78, PU2)».
- **Correção mínima:** §2.20 nas duas linhas.

### REV32-08 · Polimento · Dono: ux (SES3) — prosa do SS-01A ainda traz o esqueleto antigo «157 / 122 px»
- **Evidência:** `ux\06:5537` (why do SS-01A) — «altura `--ses-esqueleto-linha` (157 / 122 px)»; o valor atual é **134 / 107 px** (`ux\05:200-201`, `ux\05:3452`, C86 `:9817`; delta `ux\29` css `:33-34`). O FIX-SES2 recalibrou (REV28-02).
- **Correção mínima:** 134 / 107 px (ou remeter a §2.20 sem número).

### REV32-09 · Polimento · Dono: ux (SES3) — parada 21 do Roteiro duplicada (sessões × push) e README com «21 paradas»
- **Evidência:** `ux\07:4535` (`{ n: 21, … Sessões ativas … }`) e `ux\07:4537` (`{ n: 21, … Notificações push … }`) — o pai `90c49e9` já tinha 1…21 com a 21 = push (`git show 90c49e9:ux\07-prototipo\index.html`); `ROTEIRO.length` = **22** e o diálogo mostra «22 paradas» com dois itens «21» (`ux\07:4666-4667` renderiza `p.n`). `ux\07-prototipo\README.md:331` («Roteiro: 21 paradas (a 21ª é das sessões)») e `:339` («21 paradas (a 21 é rot-push)»); a evidência `:16` diz «Roteiro: 21 paradas (`rot-sessoes`)».
- **Correção mínima:** renumerar (p.ex. sessões 21 e push 22, ou 21 = sessões e 22 = push) e acertar README/evidência.

### REV32-10 · Polimento · Dono: ux (SES3) — `ux\08` diz «391 ACs» num arquivo que tem 452 (o §2.1.8 push, AC-392…AC-452, já existia no pai)
- **Evidência:** `ux\08:1069` («sem varrer **391** linhas. Contagens: **391 ACs** (… + AC-344…AC-391)»), `:1161` («… (AC-003 … AC-391, todos) …»), `:1189-1190` («Total ACs | 391») e `:29` («Total: 391 ACs (343 anteriores + 48)»). No HEAD, `grep -c "^- \*\*AC-"` = **452** (AC-001…AC-452, únicas), sendo **AC-392…AC-452 = §2.1.8 push (61)** — já presentes no pai `90c49e9` (404 ACs). O commit SES3 trocou «343 → 391» nessas linhas sem somar o push.
- **Correção mínima:** 452 (391 + 61) — ou separar «391 (H1–SES3) + 61 (push, §2.1.8)».

### REV32-11 · Polimento · Dono: ux (SES3) — C85 C (ocupado) perde a nota `TX-13`; wireframe SS-02 C perde o corpo `TX-12b` e a nota
- **Evidência:** `ux\05:9789` (C85 «C · ocupado») mostra título + `TX-12b` + botões, sem `.ses-confirmar__nota`; a amostra de referência `ux\29\...\ss-02-c-ocupado.html` mantém a `TX-13` (1×) e o protótipo (`:8102`) a mantém com 2+. `ux\04:5647-5650` (SS-02 C) traz só título + 2 botões (sem `TX-12b` nem `TX-13`).
- **Correção mínima:** repor a nota no C85 C e o corpo/nota no SS-02 C.

### REV32-12 · Polimento · Dono: ux (SES3) — cita «ajustes do R-SES1 `6db960c`»; o FIX-SES1 é `56870ed`
- **Evidência:** `ux\08:29` («o **SES1** (`ux\28-sessions`, `c7b4c21`; ajustes do R-SES1 `6db960c`)») e `:634` («(SES1, `c7b4c21`; ajustes do R-SES1 em `6db960c`)»). `git log --oneline -- ux/28-sessions` → `c7b4c21` (SES1) e `56870ed` «docs(ux): ajustes da revisao R21 (SES1 sessoes)» (**FIX-SES1**); `6db960c` = «docs(review): revisao do SES1 (sessoes UX)» (a revisão R21). A base correta está em `ux\29-sessions-ui\00-index.md:4,62` (`56870ed` = FIX-SES1 pós-R21b).
- **Correção mínima:** `56870ed` (FIX-SES1) — ou «R-SES1 `6db960c` → FIX-SES1 `56870ed`».

---

## 3 · Conferência do foco (no HEAD `4804492`; objeto `3219c03` + `3612cb3`)

| Foco do card | Resultado | Evidência / medição própria |
|---|---|---|
| **DS C79–C88 no padrão; sem C53; contagens coerentes** | **ok** | Sonda em `ux\05`: `window.__medicao` → **143** tokens · **87** componentes · `document.querySelectorAll('.ds-comp')` = 87, ids `c79…c88` todos presentes (10), `c53` não está entre os `.ds-comp` (só o `<p id="c53">` de retirada, `:8032`); `data-total-tokens`/`data-total-componentes` = 143/87. `ux\05:9589-9900` (C79…C88), §2.20 `:3440-3458`. |
| **8 tokens `--ses-*` (9 declarações), sem hex novo, valores certos, esqueleto coerente** | **ok** | Sonda no `:root`: `--ses-divisoria #7d6f58` (=`--cor-linha-forte`) · `--ses-selo-fundo/-borda #f0b24a` (=`--cor-primaria`) · `--ses-selo-texto #1b1405` (=`--cor-texto-sobre-primaria`, 9,72/6,41) · `--ses-alvo 48px` · `--ses-esqueleto-linha 134px` / `-1280 107px` · `--ses-confirmar-fundo #26221c` · `-borda #7d6f58`. `ux\05:193-203` (`:root`) + `:2425-2432` (redeclaração `[data-tema="claro"]` das 6 cores); `:2592-2594` (`@media ≥768` → 107 px). NS: `--ses-selo-fundo` não é a variante `--cor-primaria-suave` (1,34:1) — é `--cor-primaria`. |
| **0 falha de contraste / alvo no DS** | **ok** | `window.__medicao`: pares **107 / 107**, `falhasContraste 0` / claro 0 (escuro mín texto **4,68** / UI **3,17**; claro **4,65** / **3,27**); alvos **79 / 79**, falhas 0 (mín. lado **44**). +5 pares novos em `:3578-3582`; +5 alvos em `:3681-3685`. |
| **TX-03c presente** | **ok** | `ux\04` 3× (SS-01 B, C, CM-01); `ux\05` 5× (C84 4 estados + prosa); `ux\06` 7× (todas as variantes dos `SES_BLOCOS`), 28 quadros; `ux\07` `:8087` (Sonda: `#conta-sessoes` contém a frase → true); `ux\08:707` (AC-389 exige a nota visível). |
| **`aria-disabled`, nunca `disabled`** | **ok no HTML do bloco; textos com resíduo (REV32-05)** | 0 `<button … disabled>` no bloco C79–C88 (grep), 0 no bloco SS-01/SS-02 do `ux\04` (grep: só as 4 proibições), 0 nos 28 quadros SS do `ux\06` (sonda `btnDisabledSes:0`), 0 no `#/conta` (sonda: 7 botões, nenhum `disabled`; ocupado via `aria-disabled`+`aria-busy` no 429). Matriz: `ux\05` C81/C83/C85 C usam `aria-disabled` + `aria-busy`. **Ressalvas:** REV32-03 (estado «Saindo…» nunca chega ao DOM) e REV32-04 (linha no 429). |
| **Wireframes/mockups com SS-01/SS-02 (A–H), sem duplicar `/conta` (CM-01/E19)** | **ok com ressalva (REV32-02)** | `ux\04`: SS-01 (A · B · C · D offline/5xx · E · F · H · I; G → CM-05/SS-03 em `beh`) e SS-02 (A–D); CM-01 recebe o bloco `#cm01-sessoes` entre «Senha» e «Sair» (`:5176-5191`); sonda: **103** `.screen` · **206** `.wf` · 0 undefined/NaN · 0 `<use>` zero; E19 segue ponteiro (README `:21`). `ux\06`: 14 telas SS (`t-ss01…t-ss02c`) / **28** `.fr` (sonda `frSes:28`; total **142** `.mk-tela` / **284** `.fr`); `sesRecorte` (`:5388-5395`) com nota «não há segundo corpo de `/conta`»; CM-01/CM-01C com `.ses-bloco` (sonda true); 0 `button[disabled]` nos quadros SS. |
| **Protótipo: fluxo, aria-live, 429 fora do live, sem becos** | **ok com 2 atritos (REV32-03, REV32-04)** | `#/conta`: bloco entre `pushBlocoConta()` e «Sair» (`:8229-8231`), 3 linhas, selo com `ms-sr`, 2× [Sair deste aparelho] com `aria-label` do rótulo, [Sair dos outros aparelhos (2)], `h2 tabindex=-1`, 1 região viva `#ses-anuncio` (`role=status aria-live=polite aria-atomic=true`, vazia na carga). Sonda: clique na linha → `lines 3→2`, região viva recebe «Você saiu de Chrome · Windows. Esse aparelho vai precisar entrar de novo.» (~0,6 s), foco no botão seguinte (`aria-label … Safari · iPhone`); [Sair dos outros aparelhos (2)] → `role=group`, `aria-label` exato, [Cancelar] focado; `Esc` fecha e devolve o foco a `ses-confirmar`; confirmar → C («Você só está conectado neste aparelho.»), anúncio «Você saiu do outro aparelho…», foco `#conta-sessoes-t`; A (esqueleto `role=status aria-busy aria-label`) → B em ~1,2 s; D offline/5xx (`role=alert`, `tabindex=-1`, [Tentar de novo]) e retry → B; 6 aparelhos (linhas 6, «(5)»); **429**: `.ses-espera` com `role=null`/`aria-live=null`, contagem em `#ses-espera-txt` (fora da região viva; 27→25 s), região viva com «Muitas tentativas. Aguarde 27 s e tente de novo.» (1×; não reanuncia), botão em massa `aria-disabled=true aria-busy=true`. |
| **Critérios AC-344+ = SES-01…SES-48, sem contradição; AC-343 existe** | **ok com ressalvas (REV32-01, -10, -12)** | Script sobre `ux\08`: 48 linhas `AC-344…AC-391`, 1:1 com `SES-01…SES-48` (ordem, sem lacuna); P1 do corpo = 349, 364, 373, 375, 381, 385, 390, 391 (40 P0 · 8 P1) — igual ao cabeçalho `:634`; `AC-343` existe em `:628` (TO-33, P1); faixa não colide com `§2.1.8` (AC-392…AC-452). A `Amarração` de `:710` é que está errada. |
| **`0 <p>undefined</p>` e todo `<use>` `getBBox>0`** | **ok (visíveis)** | DS: 0 `p` com texto `undefined`; 277 `<use>`, 13 com bbox zero — todos dentro de ancestral `display:none` (diálogos fechados, marca oculta) e **nenhum** em C79–C88; `ux\04`: 0 `undefined`/`NaN`, 0 `<use>` zero; `ux\06`: 0 `undefined`/`NaN`, 437 `<use>` zero, todos ocultos (0 visíveis no texto/ícones); `ux\07` `#/conta`: 0 `undefined`/`NaN`, 2 `<use>` zero ocultos, 0 visíveis. |
| **Pages 200 e sha256 == HEAD** | **ok** | `curl` 2027-01-01 sobre `https://voidmainuser.github.io/mestral-rpg-app/…`: 04 **200** · `411d5e42…6787ed` (595 240 B) · SAME; 05 **200** · `7a919ed2…5cc296` (1 023 961 B) · SAME; 06 **200** · `8dac5819…f6f005` (517 291 B) · SAME; 07 **200** · `fafb765c…5632b` (812 469 B) · SAME; hub **200**. |
| **IA (`ux\03`) coerente** | **ok** | `ux\03` §0 (parágrafo SES1/SES2/SES3), §3.7 (`/conta` ganha C79–C88 + linha «Sua conta» com o bloco), §8.1 (estados do bloco A/C/D/F/SS-02 D/409), §10.1 («sem rota nova; `/api/auth/sessions*` são chamadas»), §11 (rastreabilidade SES1/2/3 → AC-344…AC-391), §12 (aplicado + SES4/SES5 + `[NV]`); sem rota nova; SS-03 = CM-05. |
| **CSS do delta = fonte `ux\29`** | **ok** | Comparação normalizada (sem comentários) do bloco SES do `ux\05`/`ux\06` com `ux\29\css\extensoes-sessoes.css`: regras iguais; o DS acrescenta `[data-tema="claro"]` (6 cores) e o `@media ≥768 :root{--ses-esqueleto-linha:…1280}`; **diferenças só nos comentários** (REV32-05/06). |

---

## 4 · HEAD, o que não verifiquei e limites

- **HEAD revisado:** início `13cca86` → fim `4804492` (no ato do commit, `7cad1e7` — só `app\docs\fase-b\traducao-srd\revisao-fase3b.md`). Durante a revisão entraram `a63f29e`, `b86b8f0` (R20d PU2), `7f2ad38` (AJ2b) e `4804492` (fase 3) — nenhum em `ux\03…08`. Objeto = `3219c03` (+ `3612cb3`); `git log 3219c03..4804492 -- ux/04-wireframes ux/05-design-system ux/06-mockups ux/07-prototipo ux/08-criterios-aceite.md ux/03-arquitetura-informacao.md` **vazio**. Working tree suja do SES5 (`app\web\…`) — fora deste veredito. `origin/main` no início = `b86b8f0` (HEAD 2 à frente); este card commita só `R23-SES3-sessions-artefatos.md` e empurra ff.
- **Método:** sonda própria em Chromium (`file://`, 2027-01-01): `window.__medicao` do DS (143/87/107×2/79×2/0 falhas/min 44), 87 `.ds-comp` e C79–C88, valores dos 8 tokens, `<use>` bbox; 04 (`103 .screen` / `206 .wf`, `ss01`/`ss02`, `cm01-sessoes`); 06 (`142 .mk-tela` / `284 .fr`, `frSes 28`, `btnDisabledSes 0`, contraste spot em `t-ss01`/`t-ss01c`/`t-ss02` = 6,53 / 5,64 / 5,44 — o 4,07 do `t-ss01f` é o estado ocupado isento, igual ao DS); 07 (`rot-sessoes`, clique em linha, SS-02 abrir/Esc/confirmar, A→B, D+retry, 429, 6 aparelhos, foco, região viva); `curl` + `sha256sum` × `git show HEAD:` nas 4 páginas; greps (`TX-03c`, `disabled`, `ses-vivo`, `§2.19`, `157`, `6db960c`, `ses-vivo`, `sesSaindoId`), script de ACs e de P0/P1, `git log`/`show` de fronteira.
- **Não verifiquei:** reexecução dos scripts do autor (`chk_ds.mjs`, `chk_04.mjs`, `chk_06.mjs`, `medir_06.mjs`, `chk_07.mjs`, `medir_07.mjs` — não estão no repositório; os «32/32 PASS» e os números de 354 nós/0 falhas AA nos 28 quadros foram aceitos onde a sonda própria não alcançou); inspeção visual dos 82 PNGs (só dimensões/contagens herdadas do R22/FIX-SES2); leitor de tela real; Safari/iOS/Firefox/alto contraste/zoom 200 %; app real (`app\server` SES4, `app\web` SES5 em curso); `ux\09…27`; `web\` do original (proibido).
- **Nota de fronteira:** o commit `3219c03` inclui o estado combinado dos artefatos com o PU3 (push) no worktree (o pai `90c49e9` já era o commit do push; as linhas do push que entraram em `ux\03` são o `ux\u0016-push8` → `ux-push8`). As seções de sessões dos `README.md` de `ux\04…07` foram commitadas em `90c49e9` (PU3), não em `3219c03` — verificadas e corretas na contagem das sessões, mas os totais «antigos» de cada README (101/202 no `04`, 128/256 no `06`) ficaram do outro card (registro, sem atribuição ao SES3). Os achados acima são todos atribuíveis ao objeto `3219c03`/`3612cb3`.

## SOURCES (NAVEGAÇÃO — REVISÃO)

```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\index.html:193-203,2414,2425-2432,2441,2461,2529,2544,2592-2594,3440-3458,3578-3582,3681-3685,9589-9900,9817,9785,9789,9897
 -> tokens §2.20, delta CSS, C79–C88 (REV32-02/05/06/07/11), §2.19×§2.20 (REV32-07)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\04-wireframes\index.html:5148-5157,5176-5191,5549-5624,5626-5676
 -> wfSesLinha, CM-01 com o bloco, SS-01/SS-02 (REV32-02 em :5638)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\06-mockups\index.html:2140-2146,2162,2207,5386-5395,5518-5626,5537,2679
 -> SES_BLOCOS, sesRecorte, 14 telas SS (REV32-05/06/08; :5537 «157/122»)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html:3412-3413,3581,8008-8166,8019,8082-8112,10119-10163,10107,10121,10145,11132,4535,4537,4666-4667
 -> estado das sessões, handlers, 429, SS-02, Roteiro (REV32-03/04/09)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md:29,628,632-710,712,1069,1161,1189-1190
 -> §2.1.7 AC-344…AC-391, amarração :710 (REV32-01), total 391×452 (REV32-10), cita 6db960c (REV32-12)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md:36,442,458,616,867,920-921,931
 -> IA: §0, §3.7, §8.1, §10.1, §11, §12
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\28-sessions\02-analysis\03-copy-pt-br.md:11-15,34-37,54-62,64-80,97-112
 -> TX-01…TX-17, datas, 429 (REV32-02)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\28-sessions\02-analysis\02-fluxos-e-estados.md:12-19,40-60
 -> estados A–I, F-05…F-12, §5.9 (REV32-04)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\css\extensoes-sessoes.css:15,33-34,69,155
 -> fonte corrigida no FIX-SES2 (comentários) (REV32-05/06/08)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\telas\ss-02-a-1-outro.html · ss-02-c-ocupado.html
 -> amostras canônicas: ss-02-a sem TX-13; ss-02-c mantém TX-13 (REV32-02/11)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R22-SES2-sessions-ui.md · R22b-SES2-fix.md · R21b-SES1-fix.md
 -> REV26/REV28 (base dos residuais de comentário)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\ses3-sessions-artefatos.md
 -> evidência do SES3 (contagens, Pages, limites)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\README.md:327-331 · ux\04-wireframes\README.md:173-178
 -> READMEs das sessões (Roteiro 21 paradas, contagens 103/206)
```
