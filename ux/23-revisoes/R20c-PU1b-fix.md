# R20c · Re-review curto do FIX-PU1b — confirmar R-PU1b-01 (UX push)

- **Card:** R-PU1c (`t_37ccbf02`) · **DESTINO:** `ux\23-revisoes\R20c-PU1b-fix.md` · **Data:** 2027-01-01.
- **Objeto:** commit `5f7cf17374d14fbc536251f9ed9b1f39b08de745` — «docs(ux): ajustes do R20b (PU1 push — boot nao re-assina depois de desativar)», **13 arquivos, +177/−47**: 12 arquivos de `ux\26-push\` + `evidencia\pos-fase-b\fixpu1b-r20b.md`. Nada em `app\`, `ux\27-push-ui\`, `ux\28-sessions\`, `ux\29-sessions-ui\`, `decisoes\` ou `web\` do original. É o último commit que toca `ux\26-push`.
- **HEAD revisado:** início `aac6141e76a1af819d2200c7344f71b3d42dbd71` («docs(review): revisao do PU2 (UI push)»), fim `aac6141e76a1af819d2200c7344f71b3d42dbd71` — o HEAD **não** andou durante a revisão; `origin/main` = `aac6141` (nada ahead/behind). **No ato do commit**, o HEAD era `89108fa` («docs(review): revisao do PU4 (push backend)» — só `app/docs/fase-b/revisao-pu4-push-backend.md`, não toca `ux\26-push`; `git log 5f7cf17..HEAD -- ux/26-push` vazio); este card commita `65e38db` (só `R20c-PU1b-fix.md`) e empurra ff (`aac6141..65e38db`). `git diff 5f7cf17..HEAD -- ux/26-push evidencia/pos-fase-b/fixpu1b-r20b.md` vazio; `git status` limpo nesses caminhos.
- **Li:** `ux\23-revisoes\R20b-PU1-fix.md` (R-PU1b-01 + 2 observações + citações), `evidencia\pos-fase-b\fixpu1b-r20b.md`, os 12 arquivos de `ux\26-push\` no estado atual (linhas citadas) e as citações de `app\` por `git show HEAD:` (nunca a árvore de trabalho, que está suja por cards paralelos). **Nada corrigido** — só este arquivo. Sem `web\` do original.

---

## 1 · Veredito do FIX-PU1b: **APROVADO**

**R-PU1b-01: CORRIGIDO · 0 ainda abertos.** As 2 observações e as citações também fecham. O FIX aplicou exatamente o guarda de uma linha proposto no R20b (`mestral.push.id` **presente** como discriminador do reparo do boot) e propagou-o por todos os pontos onde a regra é dita, sem refazer nada do núcleo aprovado (61 critérios = 54 P0 · 7 P1 preservados; PU-59 ganhou o item (d), nenhum critério novo/removido).

**Contagem:** CORRIGIDOS **1** (R-PU1b-01) + 2 observações + 3 citações · ABERTOS **0**.

---

## 2 · R-PU1b-01 — item a item (`arquivo:linha`)

Legenda: `01` = `02-analysis\01-onde-vive-ia-e-mapa-telas.md` · `02` = `02-analysis\02-fluxos-e-estados.md` · `04` = `02-analysis\04-hierarquia-acessibilidade-360-1280.md` · `05` = `02-analysis\05-heuristicas-e-riscos.md` · `06` = `02-analysis\06-criterios-aceite-pu.md` · `08` = `02-analysis\08-privacidade-lgpd-e-nota-adr.md` · `09` = `02-analysis\09-handoff-pu2-pu3-pu4-pu5.md` · `resumo` = `01-summary\resumo-ux.md` · `idx` = `00-index.md` (tudo em `ux\26-push\`).

> **Âncoras:** o corpo do card cita `02:79` e `02:87` (numeração do R20b, **antes** do FIX). Com as linhas novas de F-08 e a regra única virando blockquote, os âncoras atuais são **`02:81`** (F-08 linha 1) e **`02:90`** (regra única); `02:79` hoje é o cabeçalho da tabela do F-08 e `02:87` é a linha do 410/404.

| Ponto | Estado | Evidência no HEAD (`arquivo:linha`) |
|---|---|---|
| **F-08 linha 1** — reparo com `getSubscription()` nula | **CORRIGIDO** | `02:81`: «`granted` **e** `ativou === '1'` **e** `mestral.push.id` **presente** (estado B) **e** `getSubscription()` → nula → `subscribe()` + `POST` → atualiza `id`» (sem prompt). |
| **F-08 linha 2** — re-`POST` quando o servidor limpou (410/404) | **CORRIGIDO** | `02:82`: idem com `mestral.push.id` **presente** (estado B) + `id` local ausente de `itens` (nem como revogado) → re-`POST` (vale com `total===0` e `>0`). |
| **F-08 linha 3** — `revogado:true` | **CORRIGIDO (precedência)** | `02:83`: nada de re-assinar (**precedência** sobre o reparo, mesmo com `getSubscription()` nula) → `unsubscribe()` local, apaga `id`/`ativou` (mantém `dispensado`), fica em C, sem faixa. |
| **F-08 linha nova (4)** — C legítimo | **CORRIGIDO** | `02:84`: «`granted` **e** `ativou === '1'` **e** `mestral.push.id` **ausente** (estado C legítimo — pós-F-05, pós-F-14 ou pós-logout) → **Nada**: 0 chamadas a `subscribe`/`POST` (R-PU1b-01)». |
| **Regra única do boot** (`02:87` no R20b) | **CORRIGIDO** | `02:90`: «o reparo só existe com `mestral.push.id` presente no `localStorage`»; ordem (i) `revogado:true` → limpa e para; (ii) `getSubscription()` nula **ou** `id` presente ausente de `itens` → `subscribe()`/`POST`; (iii) saudável → nada; «`mestral.push.id` ausente = C legítimo → nada: 0 chamadas». Limite da purga de 7 dias mantido (`05:30` R5; `02:90`). |
| **F-05 × boot** | **CORRIGIDO** | `02:58` (nota «Boot depois de desligar (R-PU1b-01)»): fim de F-05 deixa C com `id` ausente e `ativou='1'`; F-08 exige `id` presente → próximo boot **não** re-assina (0 chamadas; PU-59 d). |
| **F-14** (revogação por outro aparelho) | **CORRIGIDO** | `02:130`: tríade refeita — `id` presente + `revogado:true` → limpa e fica C; `id` presente ausente de `itens` + `granted` + `ativou='1'` → re-`POST` silencioso (qualquer `total`); `id` **ausente** no `localStorage` → **nada**. |
| **Handoff `push.js` / `sincronizar()`** (`09:115` e `09:128`) | **CORRIGIDO** | `09:115`: `sincronizar()` «**só age com `mestral.push.id` presente** … `ausente` do `localStorage` (estado C pós-F-05) → nada, 0 chamadas». `09:128` (invariante): «re-assina **unicamente com `mestral.push.id` presente** … ausente = C legítimo → nada: 0 chamadas». |
| **Algoritmo do reparo** (novo) | **CORRIGIDO** | `09:136-161` §5.2.1: passo 4 «se `id` AUSENTE → retorna (C legítimo; 0 chamadas)» **antes** do `GET /status`; 5a `revogado:true` = precedência; 5b/5c reparo com `id` presente; `09:160-161` frase-resumo e «por quê». |
| **PU-58** | **CORRIGIDO** | `06:100`: ramo 1 «com `permission==='granted'`, `ativou==='1'`, **`mestral.push.id` presente no `localStorage`** (senão ver PU-59 d) e `getSubscription()===null` → `subscribe()` + `POST`»; ramo 2 idem com `id` presente + `id` local ausente de `itens` (`total===0` ou `>0`). |
| **PU-59 (d)** | **CORRIGIDO** | `06:101`: «(d) com `permission==='granted'`, `ativou==='1'` e `mestral.push.id` ausente do `localStorage` (C pós-F-05, pós-F-14 ou pós-logout): **0 chamadas a `subscribe()`/`POST`** — o app não assina sozinho (R-PU1b-01)». |
| **PU-24** | **CORRIGIDO** | `06:41`: B→C apaga `mestral.push.id`, mantém `ativou='1'`; «no boot seguinte o aparelho segue em C e **não** re-assina (`mestral.push.id` ausente — PU-59 d)». |
| **PU-57** / NP-05 | **CORRIGIDO** | `06:99`: NP-05 exige `ativou==='1'` **e `mestral.push.id` presente**; «não aparece … no estado C legítimo (`id` ausente — PU-59 d)». `01:79` (NP-05) idem. |
| **Regra 6 (limpeza 410/404)** | **CORRIGIDO** | `02:173`: «o cliente re-`POST` no próximo boot — **só com `mestral.push.id` presente** (PU-58/59)». |
| **Demais pontos** | **CORRIGIDO** | `01:127` (`pwa.js`/`push.js`: `sincronizar()` só re-assina com `id` presente) · `05:31` (R6) · `05:63` (checklist +1 item) · `08:74` (§6 risco «notificar sem consentimento») · `resumo:17` (decisão 9) · `idx:57` (proveniência) · `06:4` (nota de distribuição). |

**PU-24 × PU-58 não se contradizem mais (C pós-F-05 → 0 chamadas):**
- F-05 (`02:51-52`) deixa `permission==='granted'`, `ativou==='1'` e **apaga `mestral.push.id`** → estado C pela matriz (`02:156-157`: `granted` + sem este aparelho + `total>0` → C). No boot, o passo 4 de `09:139-144` (e `02:84`) para **antes** do `GET /status`: 0 chamadas a `subscribe`/`POST` → PU-59(d). Logo PU-24 e PU-58 (P0) passam juntos: PU-58 só manda reparar no estado **B** (`id` presente), que F-05 não produz.
- O reparo legítimo de B continua: `id` presente + `getSubscription()` nula (`02:81`, PU-58 ramo 1) ou `id` presente ausente de `itens` nem como revogado (`02:82`, PU-58 ramo 2; `total===0` ou `>0`).
- `revogado:true` continua vencendo o reparo (`02:83`, `09:146-147`, `06:101 b`); `ativou!=='1'` e `permission!=='granted'` seguem sem chamada (`02:85-86`, `06:101 a/c`, `09:141-142`).

**Observações do R20b:**
- **`01:7`** — **CORRIGIDO:** «(banner inline, uma vez por **momento** e por aparelho)»; PU-06 (`06:18`) alinhada; `grep "uma vez por aparelho"` em `ux\26-push` = **0**.
- **PU-14 × PU-28/matriz** — **CORRIGIDO:** `06:31` PU-14 agora «Estado A com `aparelhos.total === 0` … os 3 tipos desabilitados …; com `total > 0` (outro aparelho recebe) os 3 tipos ficam habilitados — PU-28»; `06:45` PU-28 (P1) idem; matriz `02:156-157`; nota dos tipos `02:162` (habilitados ⇔ `total > 0` em A e C; B por `prefs`; D desabilitados); coerente em `01:51, 53` (NP-01 A/C), `02:20` (F-01 1) e `04:180`.
- **Citações de `app\`** — **CORRIGIDO e reconferido no HEAD `aac6141`** (somente leitura, `git show HEAD:`): `invites.route.js:462` (`POST /api/invites/:token/accept`), `:254-271` (`INSERT INTO invites`) e `:263` (`sha256Hex(token)`); `sessions.route.js:93-104` (`created`), `:134-145` (`updated`), `:173-184` (`deleted`); `combat.route.js` `appendEvent` em `:230, 323, 341, 427, 515, 574, 619, 700, 773, 844, 910, 971` e `action` em `:237` (`created`), `:851` (`turn_advanced`/`turn_retreated`), `:917` (`turn_skipped`), `:978` (`ended`); `Shells.jsx:151` (`function Banners()`), `:92` (`badgesAbas`), `:117`/`:139` (`aria-label` do badge); `auth.route.js:398` (`POST /api/auth/logout`, `pushId` em `:407-414`). Nada em `app\` mudou entre `760bf5a` e `aac6141` (`git log 760bf5a..HEAD -- app/server/src/routes app/web/src/components app/web/src/screens app/web/src/pwa.js` vazio).

---

## 3 · Contagens, escopo e HEAD

- **Contagens de controle (no HEAD, em `ux\26-push`):** critérios `^| **PU-xx**` = **61** · `| P0 ` = **54** · `| P1 ` = **7** · `PU-59 d`/`PU-59(d)`/`PU-59 (d)` = **4** linhas · `R-PU1b-01` = **19** ocorrências · `uma vez por aparelho` = **0**.
- **Fronteira do FIX:** `git show --stat 5f7cf17` = 13 arquivos (+177/−47) — 12 de `ux\26-push\` + `evidencia\pos-fase-b\fixpu1b-r20b.md`; nada em `app\`, `ux\27-push-ui\`, `ux\28-sessions\`, `ux\29-sessions-ui\`, `decisoes\`, `ux\04…08` ou `web\` do original. Depois do FIX, `ux\26-push` não mudou (`git log -- ux/26-push` → topo `5f7cf17`; `git diff 5f7cf17..HEAD -- ux/26-push` vazio; `git status` limpo).
- **HEAD:** início = fim = `aac6141e76a1af819d2200c7344f71b3d42dbd71`; `origin/main` = `aac6141` (nada ahead/behind; o push ff deste card só leva o commit desta revisão). Working tree suja por cards paralelos (`app\e2e`, `app\server\catalog`, `app\web\src\styles\app.css`, `app\web\src\viewport.js`, `app\web\test`, `ux\04…06`) — **não revisado**.
- **O que não verifiquei:** app rodando com o algoritmo (o spec é contrato; PU-58/59(d) serão provados no PU5 com stubs de `Notification`/`PushManager`); Web Push real em iOS/Android/desktop; leitor de tela real; nenhum teste executado (re-review de documento, sem mudança de código); `web\` do original não lido (proibido); trabalho em andamento de PU2/SES2/A11Y no working tree não revisado. O FIX declarou prova de publicação no Pages (`pages_ok`); não repeti o `curl` — o `git diff`/`git show` no HEAD já cobre o conteúdo.

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R20b-PU1-fix.md
 -> Re-review anterior: REV24-01…16 (16/16) + R-PU1b-01 e as 2 observações (linha base deste)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpu1b-r20b.md
 -> Evidência do FIX-PU1b: status item a item, algoritmo final do boot, decisões, contagens
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\26-push\02-analysis\02-fluxos-e-estados.md:51-58,81-90,130,156-157,162,173
 -> F-05, F-08 (linhas 1–4 e regra única), F-14, matriz e nota dos tipos, regra 6
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\26-push\02-analysis\06-criterios-aceite-pu.md:4,31,41,45,99-101
 -> PU-14, PU-24, PU-28, PU-57, PU-58, PU-59 (a–d) — 61 = 54 P0 · 7 P1
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\26-push\02-analysis\09-handoff-pu2-pu3-pu4-pu5.md:115,128,136-161
 -> push.js/sincronizar(), invariante e §5.2.1 (algoritmo do reparo do boot)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\26-push\02-analysis\01-onde-vive-ia-e-mapa-telas.md:7,51,53,79,114-116,127
 -> tese 01:7, NP-01 A/C, NP-05, chaves locais, módulo de push
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\26-push\02-analysis\04-hierarquia-acessibilidade-360-1280.md:180 · 05-heuristicas-e-riscos.md:30-31,63 · 08-privacidade-lgpd-e-nota-adr.md:74
 -> Estado A por total, R5/R6/checklist, risco «notificar sem consentimento»
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\26-push\01-summary\resumo-ux.md:17 · 00-index.md:57 · ux\26-push\03-dossiers\01-fontes-lidas.md · 02-estado-atual-pwa-sw-conta-eventos.md
 -> Decisão 9, proveniência e citações reconferidas no HEAD
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\invites.route.js (aac6141):254-271,462 · sessions.route.js:93-104,134-145,173-184 · combat.route.js:230…971,237,851,917,978 · auth.route.js:398 · app\web\src\components\Shells.jsx:92,117,139,151
 -> Baseline das citações reconferidas por git show HEAD: neste re-review
```
