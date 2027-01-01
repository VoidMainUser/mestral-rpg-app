# R20e · Revisão do PU3 — artefatos do Push (DS C71–C78, wireframes, mockups, protótipo, IA, critérios)

- **Card:** R-PU3 (`t_df1e7091`) · **DESTINO:** `ux\23-revisoes\R20e-PU3-push-artefatos.md` · **Data:** 2027-01-01.
- **Objeto:** PU3 — `90c49e9` («docs(ux): notificacoes push nos artefatos») e `780c86e` («docs(ux): evidencia do PU3 (commit e Pages)»), e o delta de `ux\03…08` a que a evidência se refere (proveniência real em REV33-11).
- **HEAD revisado:** início `13cca86dcf64934788abc841aad1b18ceed650cf`; durante a revisão o HEAD andou com `b86b8f0` (R20d, só `ux\23-revisoes`), `a63f29e`, `7f2ad38`, `4804492` e `7cad1e7` (docs/app-server) — **nenhum toca `ux\03…08` nem a evidência do PU3** (`git diff 13cca86..7cad1e7 -- ux/03…08 evidencia/pos-fase-b/pu3-push-artefatos.md` = vazio). **Fim: `7cad1e7820e50da932a58d230fa6f211b694a006`.**
- **Método:** leitura das fontes (`ux\26`, `ux\27`, R20c/R20d) e das revisões; **re-medição própria em Chromium** (Playwright de `app\e2e`, `python3 -m http.server` local; 1440×900 e 360×800 em `ux\04…06`; 1280×720 e 360 no `ux\07`, sessão limpa, Demo); `curl` + sha256 dos 5 arquivos do Pages contra os blobs de `HEAD`; `git show`/`git log -S` para proveniência.
- **Sem ver a olho:** prints/PNG não foram olhados (só DOM/medição) — não há `vision` nesta rodada; os artefatos foram conferidos por comportamento e número.

---

## 1 · Veredito do PU3: **AJUSTES**

**2 Bloqueadores · 10 Atritos · 4 Polimentos.**

O que está **certo e medido**: o DS fecha **143 tokens · 87 componentes · 107 pares × 2 temas · 79 alvos × 2 · 0 falhas** (`window.__medicao`, Chromium 1440) e os deltas do PU3 fecham com o informado (**134/77/102/74** = −9 tokens −10 componentes −5 pares −5 alvos do bloco SES); os 10 tokens `--push-*` existem e resolvem nos dois temas; C71–C78 presentes (`#c71…#c78`); **0 `<p>undefined</p>`** nos 4 artefatos; `<use>` visíveis com `getBBox().width > 0` (DS: 277, 10 zeros **ocultos** em diálogos fechados; mockups: 1760, 1323 visíveis, 0 zero; protótipo `#/conta`: 8, 6 visíveis, 0 zero); 0 erro de console e 0 overflow (1440/360); wireframes **103 telas / 206 `.wf`** no HEAD (101/202 no PU3 isolado) e mockups **142 telas / 284 quadros** (128/256 no PU3 isolado) — coerentes com os READMEs atuais; **AC-392…AC-452 = PU-01…PU-61** completos, sem duplicata nem lacuna (452 ACs únicos no doc), **54 P0 · 7 P1** = AC-396/400/403/416/419/433/434, **AC-448…AC-452 = PU-57…PU-61**, faixa **AC-343 (TO-33) / AC-344 (SES-01) / AC-392 (PU-01)** respeitada; no protótipo `#/conta` a ordem é Senha → **Notificações** → Onde você está conectado → Sair, **1** `#conta-notif-estado` e **1** região viva (`#conta-notif-feedback`), C78 no C («Você recebe avisos em 2 aparelhos.» + [Desativar em todos os aparelhos]) e textos com «avisos»; **Pages 200 + sha256 == HEAD** nos 5 URLs.

O que **impede APROVADO** é o **protótipo**: os tipos desabilitados continuam com `aria-checked` das prefs (**A, C e D** saem com «ligado» em switch `disabled`, inclusive no estado inicial A), e a **faixa NP-05 bloqueada** tem `aria-controls` para um painel que não existe (clique em [Como desbloquear] não abre nada). Em cima disso, o **B com `prefs: null` (PU-23)** não existe de fato (nem mockup nem protótipo alcançável), o banner bloqueado mantém `[Entendi]` **fora** de `.push-desbloq__acoes` (e sem [Já desbloqueei, verificar]), PM-2/PM-3 não têm o portão de elegibilidade, `ux\08` cita um roteiro **P-86 §3.19 inexistente** e tem AC-443 quebrado, e a §5 da evidência atribui ao `90c49e9` um delta que ele não contém.

### Placar por severidade

| Severidade | Nº | Itens |
|---|---|---|
| Bloqueador | 2 | REV33-01, REV33-02 |
| Atrito | 10 | REV33-03…REV33-12 |
| Polimento | 4 | REV33-13…REV33-16 |

---

## 2 · Achados `REV33-xx`

### REV33-01 · Bloqueador · Dono: dev (protótipo)
- **Evidência (medido, Chromium 1280, sessão limpa, `#/conta`):** estado **A** inicial → `Receber notificações` `false` (ok), mas **`Convites aceitos` = `aria-checked="true"` + `disabled`**, `É sua vez` `false`+disabled, `Sessão` `false`+disabled; após A→B→C→A (Demo `var-A`), os **3** tipos saem `true`+`disabled`; em **C** e **D** (`var-C`, `var-D`) os 3 saem `true`+`disabled`. Origem: `ux\07-prototipo\index.html:4385` (`var on = p.prefs[t[0]] === true`) não neutraliza quando `tiposDesab` (`:4358`); o default é `prefs:{convites:true,…}` (`:4310`).
- **Contradiz:** `ux\26-push\02-analysis\02-fluxos-e-estados.md:153-157` (D: desabilitados/`false`; A/C: desabilitados ⇔ `total = 0`; C com T>0 habilitados) e **AC-405/AC-402**; FIX-PU2/REV29-01 (`ux\27-push-ui\telas\np-01-a.html`: 3 tipos `false`+`disabled`) e a própria evidência (`pu3-push-artefatos.md:33`: «A … tipos `false` + disabled»).
- **Efeito:** o estado inicial do bloco anuncia 1 tipo «ligado» num switch desabilitado e repete em C/D (leitor de tela: «ligado, desabilitado»); em **A com `outros=2`** o bloco mostra C78 («Você recebe avisos em 2 aparelhos.») **e** desabilita os tipos — as duas pontas do contrato (`AC-417` × `AC-419`) ao mesmo tempo.
- **Correção mínima:** `var on = !tiposDesab && p.prefs[t[0]] === true;` e default de prefs desligado em A; opcional: deixar `tiposDesab` de A/C depender de `p.outros === 0` (PU-28/AC-419).

### REV33-02 · Bloqueador · Dono: dev (protótipo e mockups)
- **Evidência (medido):** faixa NP-05 bloqueada (`Demo → faixa bloqueada`, 1280): `aria-controls="push-faixa-painel"` e **`document.getElementById('push-faixa-painel') === null`**; `panels: 0`; clicar em [Como desbloquear] só muda `aria-expanded` para `true` — **nada abre** (beco). `ux\07-prototipo\index.html:4445` (botão) → `:4448` fecha sem painel. Mockups idem: `ux\06-mockups\index.html:5879` (`aria-controls="…-dp"`) sem painel em `:5871-5889`. A referência tem o painel: `ux\27-push-ui\telas\np-05-bloqueado.html` (`.push-desbloq__painel#push-faixa-painel` + instrução + [Entendi]).
- **Contradiz:** AC-448 (PU-57), handoff `ux\27-push-ui\02-analysis\06-handoff-pu3-pu5.md:158-174` e a regra «protótipo sem becos».
- **Correção mínima:** emitir no ramo bloqueado o painel `id="push-faixa-painel" role="region" aria-labelledby="push-faixa-desbloq" hidden={!p.painel}` com a instrução + `[Entendi]` (mesmo literal do handoff), no protótipo e no mockup.

### REV33-03 · Atrito · Dono: dev + ui (B com `prefs: null` — PU-23)
- **Evidência (medido/estático):** **protótipo** — a Demo só oferece `['A'…'I']` (`ux\07-prototipo\index.html:4638`); `variante==='Bnull'` é **lido** (`:4354`, `:8579`) mas **nunca atribuído** (0 ocorrências de atribuição); e mesmo se atribuído está quebrado: `var ativo = v === 'B'` (`:4351`) ⇒ `estadoTxt` «Avisos desligados…», mestre `false` e o galho `(ativo && bnull)` nunca roda. **Mockups** — `pushBloco` aceita `'bnull'` (`ux\06-mockups\index.html:5780-5787`) mas **nenhuma tela o usa** (0 chamadas) e tem o mesmo defeito (`ativo` não inclui `bnull`; alerta de PU-23 não renderiza). **Wireframe** tem o estado (PU-01E, `ux\04-wireframes\index.html:5739`+). 
- **Contradiz:** AC-414 (PU-23, P0), handoff `06-handoff-pu3-pu5.md:43-52,106`; o FIX-PU2 tem a amostra `np-01-b-prefs-null.html` (`data-variante="BN"` — o PU3 ainda usa o nome `bnull`).
- **Efeito:** o foco do card («estado B `prefs: null`») só é verificável no wireframe; evidência `:22` afirma que existe no protótipo e no Demo, e não.
- **Correção mínima:** chip `BN`/`Bnull` no Demo e no protótipo, `ativo = v === 'B' || v === 'Bnull'`, `p.prefs` zerado no `Bnull` e alerta de PU-23 com [Tentar de novo]; no mockup, uma tela `NP-01BN` (mesma estrutura de `np-01-b-prefs-null.html`).

### REV33-04 · Atrito · Dono: dev + ui (banner bloqueado)
- **Evidência (medido, `#/c/cr/combate` com `prompt: negar` + `banner visível`):** o banner vira `.push-banner--bloqueado` `role="alert"` e traz `.push-banner__acoes` = **[«Como desbloquear», «Entendi»]** e `.push-desbloq__acoes` = **[«Entendi»]** (sem [Já desbloqueei, verificar]); `panels: 1`. `ux\07-prototipo\index.html:4422` (Entendi fora) e `:4426` (só Entendi no painel). Nos mockups o mesmo: `ux\06-mockups\index.html:5846` (Entendi em `.push-banner__acoes`) e `:5848` (só Entendi no painel). Referência: `ux\27-push-ui\telas\np-02-bloqueado.html` — `.push-banner__acoes` só com [Como desbloquear]; `.push-desbloq__acoes` com [Já desbloqueei, verificar] **e** [Entendi].
- **Contradiz:** AC-426 (PU-35), REV29-03 e handoff `:128-142`; o foco do card («`[Entendi]` dentro de `.push-desbloq__acoes`»).
- **Efeito:** [Entendi] fica visível com o painel fechado (contraria o markup normativo) e **falta** o caminho de reverificação no banner bloqueado (só resta dispensar) — quem desbloqueia o navegador não consegue «Já desbloqueei, verificar» pelo banner.
- **Correção mínima:** remover `:4422`/`:5846` e pôr `[Já desbloqueei, verificar]` + `[Entendi]` no `.push-desbloq__acoes` (`:4426`/`:5848`), com `data-act` do verificar.

### REV33-05 · Atrito · Dono: dev (D do protótipo — `#conta-notif-estado`)
- **Evidência (medido, `var-D`):** `#conta-notif-estado` existe **oculto** (`hidden`, `.push-mestre`, `:4364`) com o mesmo texto do alerta visível que usa **outro** id (`conta-notif-estado-b`, `:4374`); o `aria-describedby` do switch aponta para o **oculto** (`:4362`). `estadoCount: 1` (passa no literal do foco), mas o padrão normativo é «em D o id vive no alerta; nunca os dois».
- **Contradiz:** REV29-04 / handoff `:39-40`, e AC-402 (texto descrito pelo switch).
- **Correção mínima:** no ramo `bloqueado`, não emitir o `<p id="conta-notif-estado" hidden>`; dar `id="conta-notif-estado"` ao parágrafo do alerta (o `-b` some).

### REV33-06 · Atrito · Dono: dev (elegibilidade de PM-2/PM-3)
- **Evidência (estático):** em Combate o banner PM-2 é inserido **sem condição** — `UI.pushPm = 'PM-2'; corpo = pushBanner('PM-2') + …` (`ux\07-prototipo\index.html:6458-6459`) — não exige personagem do jogador vinculado a combatente (nem papel); `pushBanner` só olha `bannerEstado/perm/ativou` (`:4406-4410`). Em Sessões, `pushBanner('PM-3')` entra antes de saber se há sessão (`:6862`) e sem exigir jogador.
- **Contradiz:** AC-395 (PU-04: combate ativo **e** personagem do jogador na luta), AC-396 (PU-05: ≥1 sessão; jogador), wireframe PU-02/02B e o foco do card («PM-2 exige personagem no combate»).
- **Correção mínima:** condicionar `pushBanner('PM-2')` a `!gm && cb.combatentes.some(c => fichaDo(c).dono === S.db.usuario)` e `pushBanner('PM-3')` a `!gm && lista.length > 0`; registrar no texto do Demo que o PM-2 depende disso.

### REV33-07 · Atrito · Dono: dev (C do protótipo)
- **Evidência (medido, `afterBtoC`):** em C (T=2, `outros=2`) os 3 tipos saem **`disabled`** com `aria-checked=true/true/true`; `tiposDesab` inclui `liberado` (`:4358`).
- **Contradiz:** `ux\26-push\02-analysis\02-fluxos-e-estados.md:157,162` (C com T>0: **habilitados**; desabilitados só com T=0), AC-419 (PU-28), e o próprio wireframe PU-01 (`beh`: «3 tipos desabilitados em A e habilitados em B/C»).
- **Correção mínima:** derivar `tiposDesab` de `p.outros === 0` (A/C) e de `prefs === null` (B) — não de `liberado`.

### REV33-08 · Atrito · Dono: ui (cobertura dos mockups)
- **Evidência (medido/estático):** as 12 telas NP são `np01a/ac/b/bc/d/dc/e/ec/np02/np02c/np05/np05c` (`ux\06-mockups\index.html:5892+`); **não há** estado **C** (o C78 «todos» só aparece na prosa do wireframe PU-01 e no protótipo), **B com `prefs: null`** (REV33-03) e **PM-1/PM-3** — `NP-02`/`NP-02C` só chamam `pushBannerHTML(…, 'PM-2', …)` (`:5964-5974`), embora a função suporte `PM-1`/`PM-3` (`:5851-5856`).
- **Contradiz:** handoff do PU2 `06-handoff-pu3-pu5.md:9-10` (NP-01 A…I + B prefs null; NP-02 PM-1, PM-2, PM-3, bloqueado, erro) e o foco («C78 no C», «B prefs null», «PM-1…3»).
- **Correção mínima:** 1 tela C (escuro/claro) com o C78 «todos»; 1 tela B/prefs null; incluir PM-1 e PM-3 em NP-02 (ou em tela própria), como nos wireframes PU-02B.

### REV33-09 · Atrito · Dono: ux (`ux\08`)
- **Evidência:** §2.1.8 diz «Roteiro: **P-86 (§3.19)**» (`ux\08-criterios-aceite.md:714`) e a IA repete (`ux\03-arquitetura-informacao.md:970`), mas **P-86 não existe** (o roteiro termina em P-82; não há §3.19 — o último é §3.18, e §3.14/§3.15 estão fora de ordem); a tabela de cobertura §3.14 termina em SES (`:1065`) e a matriz §3.15 não tem linha §2.1.8 (0 ocorrências); não há «Proveniência (PU3…)» nem linha **Total** do bloco (o intro segue em «…P-01…P-82» e totais 343/391, `:24-29`); as subseções `### A…G` ficaram **depois** da lista de ACs (`:778-784`), sete títulos sem critérios sob si.
- **Efeito:** o A9 não tem passo de roteiro para os 61 ACs, a matriz não acha tela/rota e a contagem global não fecha em 452.
- **Correção mínima:** acrescentar `P-86` (§3.19 ou renumerar para §3.19) com o fluxo de push; linha de push em §3.14 e §3.15; «Proveniência (PU3)» + «Total: 452 ACs»; mover os títulos A–G para antes dos respectivos blocos de AC.

### REV33-10 · Atrito · Dono: ux (`ux\08`, AC-443)
- **Evidência:** em `ux\08-criterios-aceite.md:767` o código sai quebrado por um `**` do texto original: «responde `200 {configurado:false, vapidPublicKey:null, prefs: {…}\** *Tel.:* null, aparelhos:{total,itens}}` sem erro…»; o code span fecha cedo e **desapareceu** `prefs: {convites,vez,sessao} | null` (fonte: `ux\26-push\02-analysis\06-criterios-aceite-pu.md:84`).
- **Efeito:** o critério fica ilegível/ambíguo exatamente no contrato `prefs: null` (P0).
- **Correção mínima:** reescrever como `200 {configurado:false, vapidPublicKey:null, prefs: {…}|null, aparelhos:{total,itens}}` (ou copiar o literal de `ux\26…06:84` sem `**`).

### REV33-11 · Atrito · Dono: ux (evidência §5 — proveniência)
- **Evidência:** `evidencia\pos-fase-b\pu3-push-artefatos.md:45` diz que o delta dos artefatos (`ux/03…08`) «entrou pelo índice fatiado no mesmo push» do `90c49e9`; mas **`git show --stat 90c49e9` = só a evidência + 4 READMEs** (5 arquivos, +97/−6). O conteúdo real entrou em commits de outros cards: DS/wireframes/mockups/protótipo em **`9d67fb1`** («docs(ui): ajustes da revisao R22 (SES2…)», 321 linhas `push` no DS) e `ux\03 §13` + `ux\08 §2.1.8` em **`61dfee4`** («docs(ui): evidencia do FIX-SES2»); a evidência também cita «8 520 B» (`:47`) e o arquivo tem **9 058 B**.
- **Efeito:** a rastreabilidade do PU3 aponta para um commit que não contém o delta; quem for transmitter (PU5) pelo `git show 90c49e9` não acha os artefatos.
- **Correção mínima:** corrigir §5 com a lista real (`9d67fb1`, `61dfee4`, `90c49e9`, `780c86e`, `3219c03`) e o tamanho; registrar o hotspot de working tree compartilhado que causou isso.

### REV33-12 · Atrito · Dono: ux + dev (Edge/WNS)
- **Evidência:** **0** ocorrências de `WNS` em `ux\03…08`; «Microsoft (Edge no Windows)» só existe na anatomia do C74 no DS (`ux\05-design-system\index.html:9292`). AC-445 (PU-54, `ux\08:769`) remete a «texto de `ux\26-push\08` §5» sem citar o item de subprocessadores (Google/Mozilla/Apple/**Microsoft**); o protótipo `#/privacidade` **não** ganhou o bloco «Notificações (push)» nem o item «Serviços de notificação do navegador» (a tela segue o texto antigo, `ux\07-prototipo\index.html:8462-8481`).
- **Efeito:** o foco «Edge/WNS» só é verificável por indireção (`ux\26\08 §5`), e o artefato de protótipo que desenha `/privacidade` está defasado frente à própria AC-445.
- **Correção mínima:** explicitar no `Esperado` de AC-445 os 4 subprocessadores (citando Microsoft/Edge no Windows) e atualizar `#/privacidade` do protótipo com os blocos (a)–(d) de `ux\26\08 §5` (ou declarar no wireframe que a tela é do PU5).

### REV33-13 · Polimento · Dono: ux (`ux\05\README.md`)
- **Evidência:** `README.md:24` diz **143** tokens e logo «**49 de 124** tokens sobrescritos»; `:25` diz **107** pares mas a enumeração soma **90** (53+7+8+7+2+11+2); `:26` diz **79** alvos mas a enumeração soma **64** (18+5+8+11+6+11+5); `:92` ainda diz «**74** alvos × 2» (o medido é 79). O `window.__medicao` fecha 143/87/107/79 — o problema é só o texto.
- **Correção mínima:** atualizar as enumerações (acrescentar «12 pares do push + 5 de sessões» e «10 alvos do push + 5 de sessões») e os números de `:24` e `:92`.

### REV33-14 · Polimento · Dono: ui (mockup D estático)
- **Evidência:** `ux\06-mockups\index.html:5792` põe `role="alert"` no `.push-alerta` do estado **D** estático do recorte `NP-01D` (medido); a referência `ux\27-push-ui\telas\np-01-d.html` não tem `role` (o `alert` é só na negação do banner) e o handoff `:54-55` diz «D estático sem role; D por negação com `role=alert`».
- **Correção mínima:** tirar o `role="alert"` do D estático do mockup (ou renomear a tela para «negado» e explicar que é o pós-negação).

### REV33-15 · Polimento · Dono: ux/dev (textos)
- **Evidência:** wireframe PU-01: «tipo desabilitados**»** (`ux\04-wireframes\index.html:5714`, falta o plural); mockup C78: `aria-label="Desativar em todos os aparelhos"` (`ux\06-mockups\index.html:5825`) — a referência usa «Desativar **avisos** em todos os aparelhos»; protótipo: feedback «Preferências salvas.» (`ux\07-prototipo\index.html:8579`) — literal novo, fora de `ux\26\03`.
- **Correção mínima:** corrigir o plural; igualar o `aria-label` à referência; usar copy de `ux\26\03` (ou registrar a string nova no PU1).

### REV33-16 · Polimento · Dono: dev (foco)
- **Evidência (medido):** após `[Desativar em todos os aparelhos]` o `activeElement` vira **`BODY`** (o bloco `.push-outros` é removido no render); ao negar o prompt no bloco (A→D) o `pushFocar('#conta-notif-mestre')` (`:8554`) não acha o botão (o ramo bloqueado não tem `id`, `:4362`) e o foco também cai no `body`. O resto dos fluxos preserva o foco (`conta-notif-mestre` em A→B/B→C, botão do tipo ao alternar — medido).
- **Correção mínima:** ao remover o C78, focar o interruptor-mestre (ou o `h2` do bloco); ao ir a D, focar o `h2`/alerta (como no banner, que já foca `#push-banner-desbloq`).

**Nota de fronteira (não conta no PU3):** `ux\08:710` (amarração de §2.1.7, veio em `3219c03`/SES3) lista «P0 = **AC-343**, 344, …» — AC-343 é TO-33 (§2.1.6); é do card SES, não deste. Igualmente o `ux\05\README.md` já traz a seção de sessões no mesmo arquivo.

---

## 3 · Conferência do foco

| Foco | Resultado | Evidência / ressalva |
|---|---|---|
| **DS C71–C78 + 10 tokens `--push-*`; 134/77/102/74; 0 falha** | **ok** | `window.__medicao` (Chromium 1440): **143 tokens · 87 comps · 107 pares × 2 · 79 alvos × 2 · 0 falhas**; deltas do PU3 fecham (134/77/102/74 = −9/−10/−5/−5 do SES). 10 tokens em `:206-215` (e redeclarados em `:2616-2626` — duplicação inócua) com valores resolvidos nos 2 temas; C71…C78 `#c71…#c78` presentes (0 id faltando); 0 `<p>undefined</p>`; 0 overflow 1440/360; 0 erro de console; `<use>`: 277, só 10 zeros **ocultos** (diálogos fechados) |
| **Estado A com os 3 tipos DESLIGADOS** | **falha (protótipo)** | **REV33-01**: A inicial `Convites aceitos=true`+disabled; `var-A` → 3 × `true`+disabled. Wireframes (beh) e mockups (medido: A 3 × `false`+disabled, com polegar à esquerda) estão certos |
| **C78 no C** | **parcial** | Protótipo: sim, medido em C («Você recebe avisos em 2 aparelhos.» + [Desativar em todos os aparelhos]); wireframe PU-01 (beh); **mockups sem estado C** (**REV33-08**) |
| **Estado B `prefs: null` (PU-23)** | **falha** | Wireframe PU-01E cobre (texto); **mockup e protótipo não** (**REV33-03**); evidência `:22` afirma o contrário |
| **`[Entendi]` dentro de `.push-desbloq__acoes`** | **parcial** | Está dentro, **mas também fora** em `.push-banner__acoes` e falta [Já desbloqueei, verificar] no painel — protótipo e mockups (**REV33-04**) |
| **1 só `id="conta-notif-estado"`** | **ok com ressalva** | Medido 1 em `#/conta` (A/B/C) e 1 no D, mas o D do protótipo mantém um `#conta-notif-estado` **oculto** + `-b` visível e o `aria-describedby` aponta o oculto (**REV33-05**) |
| **1 região viva** | **ok** | Só `#conta-notif-feedback` (`role=status aria-live=polite`) no `.push-bloco` em A/B/C/D (medido); a linha persistente não é live |
| **Textos com «avisos»; «Desativar em todos os aparelhos»** | **ok** | «avisos» em todo o bloco/banners/faixa; «Desativar em todos os aparelhos» no protótipo (C e A) e no wireframe; no mockup o rótulo sim, o `aria-label` sem «avisos» (**REV33-15**) |
| **3 momentos PM-1…3 (PM-2 exige personagem no combate)** | **parcial** | Wireframes PU-02/02B/02E ok (texto e literal); protótipo: PM-1 só após envio (ok), **PM-2 sem o portão de personagem** e **PM-3 sem ≥1 sessão** (**REV33-06**); mockups só PM-2 (**REV33-08**) |
| **Edge/WNS** | **parcial** | Só o DS C74 cita «Microsoft (Edge no Windows)»; AC-445 remete a `ux\26\08 §5`; protótipo `#/privacidade` sem o bloco (**REV33-12**) |
| **Critérios AC para PU-57…61; faixa AC-343/344** | **ok com ressalva** | 61 ACs **AC-392…AC-452** = PU-01…PU-61 em ordem, 54 P0 · 7 P1 (AC-396/400/403/416/419/433/434), **AC-448…AC-452 = PU-57…PU-61**, sem duplicata/lacuna; AC-343 = TO-33, AC-344 = SES-01. Ressalvas: **REV33-09** (P-86/§3.19, matriz, total), **REV33-10** (AC-443) |
| **0 `<p>undefined</p>`; todo `<use>` `getBBox>0`** | **ok** | DS 0/277 (10 zeros ocultos); wireframes 0 (`<use>` = 0); mockups 0/1760 (1323 visíveis, 0 zero); protótipo 0/8 (6 visíveis, 0 zero) |
| **Protótipo navega os fluxos sem becos** | **falha parcial** | A→B (foco no mestre, feedback `status`), tipo alternado (««É sua vez» desligado.»), B→C («Avisos desativados neste aparelho.»), C78→feedback «Avisos desativados em todos os aparelhos.», banner negar→bloqueado→[Entendi] remove: ok; **faixa bloqueada é beco** (**REV33-02**); [Entendi] do banner x2 (**REV33-04**) |
| **Pages 200 + sha256 == HEAD** | **ok** | `curl` 200 e sha256 == blob de `HEAD` nos 5: wireframes 595 240 B, DS 1 023 961 B, mockups 517 291 B, protótipo 812 469 B, evidência 9 058 B (`evidência` dizia 8 520 B, REV33-11) |

---

## 4 · HEAD, conferido e o que não foi verificado

**HEAD revisado:** início `13cca86` («docs(review): R22b nota de HEAD»); no meio `b86b8f0` (R20d), `a63f29e`, `7f2ad38`, `4804492` e `7cad1e7` — só `ux\23-revisoes`, `app\docs` e `app\server`; **nenhum toca os artefatos do PU3** (diff vazio); **fim `7cad1e7`**. Working tree com o PU5 em andamento (`app\web\…` modificado, `app\e2e\tests\21-push.spec.mjs` novo) — **não lido/revisado**; `web\` do original não lido.

**Conferido nesta revisão (somente leitura):**
- Re-medição própria em Chromium/Playwright (servidor local `http.server`, `app\e2e\node_modules\playwright`): DS (1440×1000 + 360×800; `__medicao`, ids C71–C78, `<use>`, `<p>undefined</p>`), wireframes (1440 + 360; `[data-total-telas]` = 103, `.wf` = 206), mockups (1440 + 360; 142 `.mk-tela`, 284 `.mk-quadro`; bloco A medido `false`+disabled; D com `role=alert`), protótipo (1280×720 e 360×800; `#/conta` A→B→tipo→C→C78, Demo `prompt negar`/`banner visível`/`faixa reativar`/`faixa bloqueada`/`var-A…D`, `#/c/cr/combate`, `#/c/cr/mesa`).
- `curl` + sha256 dos 5 arquivos do Pages × `git show HEAD:<path>` — todos `match: true`, `200`.
- `git log/show` de `9d67fb1`, `61dfee4`, `90c49e9`, `3219c03`, `780c86e`, `b86b8f0`; `git diff --stat 13cca86..7cad1e7 -- ux/03…08 evidencia` (vazio); `git diff aac6141 HEAD -- ux\27-push-ui\css\extensoes-push.css` (só comentários, como a evidência diz).
- Contagem de ACs por script em `ux\08`: 452 únicos, 1…452 sem lacuna; §2.1.8 = 61 com 54 P0/7 P1.

**Não verificado:** leitor de tela real (NVDA/VoiceOver/TalkBack), aparelhos físicos (iOS/iPad/Android), Firefox/Safari, zoom 200%, notificação do SO real (`sw.js` é do PU5), `prefers-reduced-motion` por emulação neste card (não revalidado; herda o PU2), PNGs a olho; o script de «17 asserts» do PU3 não foi reexecutado (a conferência é a medição própria); o `app\web` em working tree (PU5) e o `web\` do original não foram lidos.

**Contagens do PU3 × HEAD (coerência):** +9 tokens (`--ses-*`, 9 declarações), +10 componentes (C79–C88), +5 pares e +5 alvos = 143/87/107/79 atuais; 134/77/102/74 no ponto do PU3 (`git show 90c49e9:ux\05…` não tem `--ses-`/C79–C88). **Coerente.**

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html:4310,4351-4358,4385-4387
 -> REV33-01: default de prefs, tiposDesab, on = p.prefs sem neutralizar (medido em A/C/D)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html:4438-4448
 -> REV33-02: pushFaixaHTML sem painel; aria-controls="push-faixa-painel" (medido: controlsExists=false)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html:4638,4351-4354,8579
 -> REV33-03: Demo sem chip BN; variante Bnull lida e nunca atribuída; ramo (ativo && bnull) morto
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html:4420-4426 · ux\06-mockups\index.html:5844-5848
 -> REV33-04: [Entendi] em .push-banner__acoes; painel sem [Já desbloqueei, verificar]
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html:4362-4374
 -> REV33-05: #conta-notif-estado oculto + #conta-notif-estado-b no alerta
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html:4406-4410,6458-6459,6862
 -> REV33-06: pushBanner sem portão; PM-2 sem personagem; PM-3 sem sessão
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html:4358 + ux\26-push\02-analysis\02-fluxos-e-estados.md:153-162
 -> REV33-07: C com tipos disabled contra a matriz do PU1
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\06-mockups\index.html:5780-5787,5871-5889,5959-5974
 -> REV33-08/02: mockups sem painel na faixa bloqueada, NP-02 só PM-2, sem C e sem B null
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md:714,778-784,1065,1067
 -> REV33-09: P-86 (§3.19) inexistente, A–G depois da lista, §3.14/§3.15 sem push
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md:767
 -> REV33-10: AC-443 com o code span quebrado (prefs: {…}\** … null)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pu3-push-artefatos.md:22-23,33,45-47
 -> REV33-03/11: afirmação sobre B null e sobre o commit 90c49e9 (delta em 9d67fb1/61dfee4)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\index.html:206-215,2616-2626,9292
 -> tokens --push-* (2 blocos :root) e a única menção «Microsoft (Edge no Windows)»
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\README.md:24-26,92
 -> REV33-13: 143 × 124, 107 com soma 90, 79 com soma 64, 74 alvos em :92
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\04-wireframes\index.html:5684,5714,5739,5789,5831,5866,5905
 -> PU-01/01E/02/02B/02E/05; REV33-15: «tipo desabilitados»
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\telas\np-01-a.html · np-01-b-prefs-null.html · np-01-c.html · np-01-d.html · np-02-bloqueado.html · np-05-bloqueado.html
 -> referência literal do PU2 (A/D false+disabled; BN; C com C78 e tipos habilitados; bloqueado com [Já desbloqueei]+[Entendi] no painel; faixa com painel)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\02-analysis\06-handoff-pu3-pu5.md:39-52,92,106,115-143,158-174
 -> contrato do bloco (D sem id duplicado), C78 no C, Bnull, banner bloqueado, faixa bloqueada
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\26-push\02-analysis\02-fluxos-e-estados.md:149-164 · 03-copy-pt-br.md
 -> matriz S×P×C×A×T e copy (fonte do PU3)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R20c-PU2-push-ui.md · R20d-PU2-fix.md
 -> REV29-01…09 e o re-review que os fechou (FIX-PU2)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md:962-971
 -> emenda [D] §13 e a referência a P-86 (§11)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\04-wireframes\README.md:180-182 · ux\06-mockups\README.md:224-… · ux\07-prototipo\README.md:334-…
 -> seções «Passe PU3» e contagens correntes (103/206, 142/284)
```
