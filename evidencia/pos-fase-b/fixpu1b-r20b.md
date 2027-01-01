# Evidência — FIX-PU1b · Ajustes do re-review R-PU1b (PU1 — `ux\26-push\`)

**Card:** FIX-PU1b (`t_c0aab79e`) · **Data:** 2027-01-01
**Base:** `ux\23-revisoes\R20b-PU1-fix.md` (commit `570a312`) — **REV24-01…16: 16/16 corrigidos**; **1 atrito novo** (`R-PU1b-01`) + **2 observações** + citações de `app\` que derivaram.
**Escopo escrito:** só `ux\26-push\` (12 arquivos) e esta evidência. **Não tocados:** `ux\27-push-ui\` (PU2), `ux\29-sessions-ui\` (SES2), `app\` (somente leitura; `ee76718` PU4 e `4f4cf9a` SES4 já estão no histórico), `decisoes\`, `ux\04…08`, `web\` do original; sem `kanban_create`.
**Não reaberto (aprovado no mérito):** permissão nunca no 1º carregamento, 3 momentos, 3 tipos, LGPD, 9 variantes, 15 fluxos, 61 critérios (contagem preservada: **61 = 54 P0 · 7 P1**).

## 1 · Achado e observações → status → onde → como verificar

| Item | Sev. | Status | O que foi feito / onde | Como verificar |
|---|---|---|---|---|
| **R-PU1b-01** (A) — o reparo do boot re-assinava depois de «Desativar neste aparelho» (o estado C de F-05 casa com a condição antiga: `granted` + `ativou='1'` + `getSubscription()===null`), contradizendo PU-24 × PU-58 (ambos P0) | Atrito | **corrigido** | **Condição de reparo passa a exigir `mestral.push.id` presente no `localStorage`** (estado B); `id` local ausente = estado C legítimo → **nada** (0 chamadas a `subscribe`/`POST`). Em `02`: F-08 linha 1 e 2 ganham «e `mestral.push.id` presente (estado B)»; linha 3 (`revogado:true`) ganha **precedência** sobre o reparo; **linha nova** «`granted` + `ativou='1'` + `mestral.push.id` ausente → nada (R-PU1b-01)»; o parágrafo da regra (linha após a tabela) é reescrito na ordem (i) revogado → limpa; (ii) `getSubscription()` nula ou `id` ausente de `itens` → `subscribe()`/re-`POST`; (iii) saudável → nada; e diz explicitamente que `id` ausente = C legítimo; F-05 ganha a nota «Boot depois de desligar (R-PU1b-01)»; F-14 «Regra única» refeita com a tríade (revogado × id presente ausente de `itens` × id local ausente → nada); §2 ganha a linha dos tipos (`total > 0`/`total === 0`); §3 regra 6 diz «só com `mestral.push.id` presente». Em `06`: **PU-58** (1º e 2º ramos) e **PU-57** passam a dizer «com `mestral.push.id` presente (estado B)»; **PU-59** ganha o item **(d)** («`granted` + `ativou='1'` + `mestral.push.id` ausente → 0 chamadas a `subscribe`/`POST`»); **PU-24** ganha «no boot seguinte segue em C e não re-assina (PU-59 d)». Em `09`: §5.1 `push.js`/`sincronizar()`, §5.2 invariante reescrito e **nova §5.2.1 «Algoritmo do reparo do boot (condição de reparo)»**; §5.3 sem mudança (61 ACs). Em `01`: NP-05 (só com `ativou='1'` **e** `mestral.push.id` presente; não aparece no C legítimo) e §5 (`sincronizar()` no boot). Em `05`: R5, R6 e 1 item no checklist. Em `08` §6 (risco «notificar sem consentimento») e no `resumo` (decisão 9 + «o que muda para o PU5»). Em `00-index`: bloco «Revisão R-PU1b / FIX-PU1b» na proveniência. | `grep -rn "R-PU1b-01" ux/26-push` → **19 linhas / 8 arquivos**; `grep -n "mestral.push.id" ux/26-push/02-analysis/02-fluxos-e-estados.md` (tabela F-08: linhas 1–4 + regra + F-05 + F-14); `grep -c "mestral.push.id" ux/26-push/02-analysis/06-criterios-aceite-pu.md` (PU-57/58/59); `grep -n "PU-59 d" ux/26-push` → 4 linhas; `grep -n "5.2.1" ux/26-push/02-analysis/09-handoff-pu2-pu3-pu4-pu5.md`. |
| **Obs. 1** — `01:7` ainda dizia «banner inline, uma vez por aparelho» (a regra de REV24-06 é «uma vez por momento e por aparelho, no máximo 3») | Polimento | **corrigido** | `01:7`: «(banner inline, uma vez por **momento** e por aparelho)». Alinhado também o resto da mesma frase em `06` PU-06 («cada momento só é exibido **uma vez por momento e por aparelho**»), que repetia o mesmo «uma vez por aparelho». | `grep -rn "uma vez por aparelho" ux/26-push` → **0**; `grep -n "uma vez por \*\*momento\*\* e por aparelho" ux/26-push/02-analysis/01-onde-vive-ia-e-mapa-telas.md`. |
| **Obs. 2** — PU-14 (`06:31`) × matriz (`02:152`) / PU-28 (`06:45`): no estado A com `total > 0` um diz «3 tipos desabilitados» e o outro «habilitados» | Polimento | **corrigido** | **Regra fechada: tipos habilitados ⇔ `total > 0` (outro aparelho recebe), em A e em C; `total === 0` → desabilitados + nota**. **PU-14** vira «Estado A **com `aparelhos.total === 0`** (…); com `total > 0` (outro aparelho recebe) os 3 tipos ficam habilitados — PU-28»; nova linha de nota abaixo da matriz em `02` §2 («Tipos (interruptores de «O que você recebe»)… Em B: habilitados quando `prefs !== null`; `prefs: null` (PUT falhou) → desabilitados + alerta (PU-23); em D: desabilitados»); `01` NP-01 A e C qualificados (`total === 0` → desabilitados + nota; `total > 0` → habilitados); `02` F-01 item 1 idem; `04` §3 Estado A («os tipos desabilitados… — quando `total === 0`; com `total > 0` … entram na ordem — PU-28»). PU-28 (P1) continua sendo o critério que prova os dois ramos. | `grep -n "PU-14" ux/26-push/02-analysis/06-criterios-aceite-pu.md` (linha 31 com `total === 0` + remissão a PU-28); `grep -n "Tipos (interruptores" ux/26-push/02-analysis/02-fluxos-e-estados.md`; contagens de critérios: **61 · 54 P0 · 7 P1** (inalteradas). |
| **Obs. 3** — citações de `app\` que derivaram por commits alheios (`invites.route.js:460+` → rota em `:461`; `sessions.route.js:127-133` → `updated` em `:134-145`; `combat.route.js:907` → `turn_skipped` em `:917`; `Shells.jsx:154+` → `Banners` em `:151`) | Polimento | **corrigido** | Reconferido no HEAD `760bf5a` (somente leitura): `POST /api/invites/:token/accept` = **`invites.route.js:462`** (4f4cf9a deslocou +1 em relação ao `:461` do `79fd17a`); `INSERT INTO invites (…, token_hash, …)` = **`:254-271`** (`sha256Hex(token)` em `:263`) → `:255-263` onde a citação é «o token só existe em hash»; `sessions.route.js` — `created` **`:93-104`**, `updated` **`:134-145`**, `deleted` **`:173-184`**; `combat.route.js` — `appendEvent` em **`:230, 323, 341, 427, 515, 574, 619, 700, 773, 844, 910, 971`** (`action`: `created` `:237`, `turn_advanced`/`turn_retreated` `:851`, **`turn_skipped` `:917`**, `ended` `:978`); `Shells.jsx` — **`Banners` em `:151`**; **bônus:** `POST /api/auth/logout` = **`auth.route.js:398`** (o PU4 já aceita `{ pushId }`; era `:391` no `79fd17a`, 4f4cf9a deslocou +7) — registrado em `09` §4. Arquivos: `01` (§2 itens 1, 3, 5; NP-05; §5), `04` §2.5, `09` §1 e §4, `07` DP-05, `resumo` decisão 2 e 5, `03-dossiers\01` (§3 e §4) e `03-dossiers\02` (§1.3, §1.4, §3 item 3). | `grep -rn "Shells.jsx:154" ux/26-push` → **0**; `grep -rn "invites.route.js:460\|sessions.route.js:127-133\|combat.route.js:223\|sessions.route.js:93-133" ux/26-push` → **0**; `grep -rn "Shells.jsx:151" ux/26-push` → 7 linhas; `grep -rn "sessions.route.js:93-104" ux/26-push` → 4; `grep -rn "invites.route.js:462" ux/26-push` → 3; `grep -rn "917" ux/26-push` → 3 (`combat.route.js:917`). |

**Resumo:** **1 achado (R-PU1b-01) + 2 observações + citações = 4 itens → 4 corrigidos**. REV24-01…16 seguem **16/16** (nada reaberto). Contagem de critérios **61 = 54 P0 · 7 P1** (PU-59 ganhou o item (d); nenhum critério novo, nenhum removido).

## 2 · Algoritmo final do boot para o PU5 (condição de reparo)

`09-handoff…` §5.2.1 (fonte). Resumo executável:

```
sincronizar()   // 1x por boot (depois do login) e ao voltar `online`; timeout curto; sem toast; sem tocar em prefs
1. se !suportado() ou configurado === false -> retorna (nada)
2. se Notification.permission !== 'granted' -> retorna (nada; com ativou='1' + 'denied' a faixa NP-05 aparece bloqueada)
3. se localStorage['mestral.push.ativou'] !== '1' -> retorna (nunca ativou; 0 chamadas a subscribe/POST)
4. id = localStorage['mestral.push.id']
   se id AUSENTE -> retorna (estado C legítimo: pós-F-05 / pós-F-14 / pós-logout; 0 chamadas a subscribe/POST)
5. GET /api/push/status -> itens
   a. id em itens com revogado:true -> getSubscription()?.unsubscribe(); apaga 'mestral.push.id' e 'mestral.push.ativou'
      (mantém 'dispensado'); retorna (C, sem faixa; 0 chamadas a subscribe/POST)          // PRECEDÊNCIA
   b. id em itens com revogado:false ->
        getSubscription() presente -> retorna (saudável)
        getSubscription() nula     -> subscribe() -> POST /api/push/subscriptions -> grava o novo id
   c. id NÃO está em itens (nem como revogado; servidor limpou por 410/404) ->
        getSubscription() presente -> re-POST (upsert por endpoint) -> grava o id devolvido
        getSubscription() nula     -> subscribe() -> POST -> grava o novo id
        (vale com total === 0 e com total > 0)
6. falha no reparo (subscribe() ou POST) com ativou='1' -> NP-05 na campanha; em /conta, NP-01 C + role="alert"
   «Não consegui religar os avisos deste aparelho. Tente de novo.»
```

- **Condição de reparo (uma frase):** `permission === 'granted'` **e** `ativou === '1'` **e** **`mestral.push.id` presente** **e** (`getSubscription()` nula **ou** o `id` local ausente de `aparelhos.itens`, nem como revogado) → `subscribe()`/re-`POST`; `id` local em `itens` com `revogado:true` → limpa e para (**precedência**); `mestral.push.id` **ausente** do `localStorage` → **nada**.
- **Nunca** `Notification.requestPermission` neste fluxo.

## 3 · Decisões tomadas

| Item | Escolha | Por quê |
|---|---|---|
| R-PU1b-01 | Discriminador = **`mestral.push.id` presente no `localStorage`**, não uma chave nova nem um sinal no servidor | O `id` local é exatamente o que F-05 apaga (e o que F-14/logout apagam); nenhuma chave nova em `localStorage`, nenhum campo novo no contrato de `GET /status`; o estado C passa a ser distinguível de B sem servidor |
| R-PU1b-01 | **Precedência** de `revogado:true` sobre o reparo (mesmo com `getSubscription()` nula) | Sem isso, `id` presente + revogado + assinatura perdida cairia no ramo (ii) do `subscribe()`; o revogado deliberado precisa continuar vencendo (REV24-04) |
| R-PU1b-01 | Ordem de checagem: `suportado/configurado` → `permission` → `ativou` → **`id`** → `GET /status` | Evita `GET /status` em C legítimo (0 rede desnecessária) e mantém o critério «`ativou!=='1'` → 0 chamadas» (PU-59 a) acima de tudo |
| R-PU1b-01 | `id` presente + `id` ausente de `itens` → re-`POST` continua valendo (com `total===0` ou `>0`); limite da purga de 7 dias **mantido** no `05` R5 (agora dito «com `mestral.push.id` presente e `ativou='1'`») | Só o caso `id` ausente do `localStorage` muda; o reparo legítimo de 410/404 e o limite aceito ficam como estavam |
| R-PU1b-01 | NP-05 também fica restrita: só aparece com `ativou='1'` **e** `mestral.push.id` presente (se não há reparo, não há falha a mostrar) | Fecha o encadeado F-05 → NP-05 (no C legítimo a faixa não aparece) e alinha PU-57 |
| Obs. 2 | Regra única «habilitados ⇔ `total > 0` (outro aparelho recebe)», em A e C; B com `prefs:null` = desabilitados + alerta; D = desabilitados | Elimina a ambiguidade sem mexer na P1 (PU-28 continua sendo quem prova os dois ramos) |
| Obs. 3 | Valores do **HEAD atual (`760bf5a`)**, com a diferença em relação ao `79fd17a` anotada onde importa (`invites.route.js:462` vs `:461`; `auth.route.js:398` vs `:391`) | O R-PU1b mediu no `79fd17a`; o HEAD andou (4f4cf9a). Citar o HEAD e manter o rastro do número anterior |
| PU-06 (extra, mesma família da Obs. 1) | «uma vez por momento e por aparelho» também na PU-06 | Era a mesma sobra de redação de `01:7`; deixar só em `01` faria o critério contradizer a tese corrigida |

## 4 · Arquivos alterados / criados

| Arquivo | Mudança |
|---|---|
| `ux\26-push\00-index.md` | Bloco «Revisão R-PU1b / FIX-PU1b (2027-01-01)» na proveniência (achado, condição de reparo, observações, citações). |
| `ux\26-push\01-summary\resumo-ux.md` | Decisão 9 reescrita (reparo só com `mestral.push.id` presente; C pós-F-05 → nada); decisão 2 (`sessions.route.js:93-104, 134-145`; `invites.route.js:255-263`); «o que muda p/ PU5» (`09` §5.2.1). |
| `ux\26-push\02-analysis\01-onde-vive-ia-e-mapa-telas.md` | Tese `01:7` («uma vez por **momento** e por aparelho»); NP-01 A/C (tipos por `total`); NP-05 (`id` presente; C legítimo não mostra faixa; `Shells.jsx:151`); §2 (citações `invites.route.js:462`, `sessions.route.js:93-104, 134-145`, `invites.route.js:255-263`); §1 (`Shells.jsx:151`); §5 (`sincronizar()`). |
| `ux\26-push\02-analysis\02-fluxos-e-estados.md` | F-01 1 (tipos por `total`); F-05 (nota «Boot depois de desligar — R-PU1b-01»); **F-08** (linhas 1–2 com `mestral.push.id` presente, linha 3 com precedência, **linha 4 nova** `id` ausente → nada, linha 410/404, regra única refeita); F-14 (regra única); §2 (nota «Tipos» após a matriz); §3 regra 6. |
| `ux\26-push\02-analysis\04-hierarquia-acessibilidade-360-1280.md` | §2.5 (`Shells.jsx:151`); §3 Estado A (tipos desabilitados só com `total === 0`; `total > 0` entram na ordem — PU-28). |
| `ux\26-push\02-analysis\05-heuristicas-e-riscos.md` | R5 (reparo condicionado; limite da purga com `id` presente); R6 (regra do F-08/F-14 com `id` presente × ausente); checklist (+1 item). |
| `ux\26-push\02-analysis\06-criterios-aceite-pu.md` | Cabeçalho (nota FIX-PU1b); **PU-14** (`total === 0` + ramo `total > 0` → PU-28); **PU-24** (+ não re-assina no boot seguinte — PU-59 d); **PU-57** (+ `mestral.push.id` presente; não aparece no C legítimo); **PU-58** (+ `mestral.push.id` presente nos dois ramos); **PU-59** (+ item **(d)**); PU-06 (frase «uma vez por momento e por aparelho»). Contagem inalterada: 61 · 54 P0 · 7 P1. |
| `ux\26-push\02-analysis\07-decisoes-abertas.md` | DP-05 (`invites.route.js:255-263`). |
| `ux\26-push\02-analysis\08-privacidade-lgpd-e-nota-adr.md` | §6 risco «notificar sem consentimento» (+ `mestral.push.id` presente no reparo). |
| `ux\26-push\02-analysis\09-handoff-pu2-pu3-pu4-pu5.md` | §1 (`Shells.jsx:151`); §4 (`auth.route.js:398`, PU4 já aceita `{ pushId }`); §5.1 `push.js` (`sincronizar()` condicionado); §5.2 invariante reescrito; **§5.2.1 novo: algoritmo do reparo do boot (condição de reparo)**. |
| `ux\26-push\03-dossiers\01-fontes-lidas.md` | §3 `Shells.jsx:151`; §4 citações (`sessions.route.js:93-104, 134-145, 173-184`; `combat.route.js` blocos `appendEvent` + `action` `:237/:851/:917/:978`; `invites.route.js:254-271`; `invites.route.js:462`). |
| `ux\26-push\03-dossiers\02-estado-atual-pwa-sw-conta-eventos.md` | §1.3 (`Shells.jsx:151`); §1.4 (`sessions.route.js:15, 93-104, 134-145, 173-184`; `combat.route.js:230…978` com `turn_skipped` `:917`; `invites.route.js:… 254-271`); §3 item 3 (`invites.route.js:255-263`). |
| `evidencia\pos-fase-b\fixpu1b-r20b.md` | Esta evidência (novo). |

## 5 · Verificação (grep + git + Pages)

- **Contagens de controle (em `ux/26-push`):** critérios `^| **PU-xx**` = **61** · `P0` = **54** · `P1` = **7**; `R-PU1b-01` citado **19** vezes; `PU-59 d` = **4** linhas; `mestral.push.id` com «presente» = **23** linhas; `Shells.jsx:154` = **0**; `invites.route.js:460` = **0**; `sessions.route.js:127-133` = **0**; `combat.route.js:223` = **0**; `sessions.route.js:93-133` = **0**; `uma vez por aparelho` = **0**; `Shells.jsx:151` = 7 linhas; `sessions.route.js:93-104` = 4; `invites.route.js:462` = 3; `combat.route.js:917` = 3; `auth.route.js:398` = 2.
- **Base conferida no HEAD `760bf5a` (somente leitura, `sed -n`/`grep -n`):** `invites.route.js:255` (`INSERT INTO invites`), `:263` (`sha256Hex(token)`), `:462` (`app.post('/api/invites/:token/accept'`); `sessions.route.js:93-104` (`created`), `:134-145` (`updated`), `:173-184` (`deleted`); `combat.route.js:230/323/341/427/515/574/619/700/773/844/910/971` (`appendEvent`; `action` em `:237`, `:851`, `:917`, `:978`); `Shells.jsx:151` (`function Banners()`), `:92-103` (`badgesAbas`), `:117, :139` (`aria-label` do badge); `auth.route.js:398` (`POST /api/auth/logout`, com `pushId`); `Conta.jsx:109` (fim de «Senha») e `:111` (início de «Sair») — conferidos; `pwa.js:40, 54, 65`; `ws.js:208`; `Legais.jsx:15-16`.
- **Fronteira:** `git add` só de `ux/26-push/**` (12 arquivos) e `evidencia/pos-fase-b/fixpu1b-r20b.md`; `app/**`, `ux/04-wireframes/index.html`, `ux/05-design-system/index.html` e o `app/docs/fase-b/revisao-a11y-fix.md` (untracked) que estavam sujos no working tree de outros cards **não** entraram no commit.
- **Publicação:** commit `docs(ux): ajustes do R20b (PU1 push — boot nao re-assina depois de desativar)` + `git push origin main` **fast-forward**; GitHub Pages conferido por HTTP (`curl`, após o push) em `/ux/26-push/00-index.md`, `/ux/26-push/02-analysis/02-fluxos-e-estados.md`, `/ux/26-push/02-analysis/06-criterios-aceite-pu.md`, `/ux/26-push/02-analysis/09-handoff-pu2-pu3-pu4-pu5.md` e `/evidencia/pos-fase-b/fixpu1b-r20b.md` com os marcadores novos (`FIX-PU1b`, `R-PU1b-01`, `5.2.1`, `mestral.push.id` presente) — `pages_ok = true`.
- **Não verificado (`[NV]`):** app rodando com o algoritmo (o spec é contrato; PU-58/59(d) serão provados no PU5 com stubs de `Notification`/`PushManager`); nenhum teste executado (revisão de documento, sem mudança de código); `web\` do original não lido (proibido).

## SOURCES (NAVEGAÇÃO — EVIDÊNCIA)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R20b-PU1-fix.md` → REV24-01…16 (16/16), R-PU1b-01 e as 2 observações (linha base do re-review)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\26-push\02-analysis\02-fluxos-e-estados.md` → F-05/F-08/F-14, regra única e matriz (seção 2) — **fonte** da condição de reparo
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\26-push\02-analysis\06-criterios-aceite-pu.md` → PU-14, PU-24, PU-57, PU-58, PU-59 (a–d), PU-28 (61 = 54 P0 · 7 P1)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\26-push\02-analysis\09-handoff-pu2-pu3-pu4-pu5.md` → §5.1 (`push.js`), §5.2 (invariantes) e **§5.2.1** (algoritmo para o PU5)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\26-push\02-analysis\01-onde-vive-ia-e-mapa-telas.md` → tese (`01:7`), NP-01 A/C, NP-05, §2 citações, §5
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\26-push\02-analysis\04-hierarquia-acessibilidade-360-1280.md` · `05-heuristicas-e-riscos.md` · `07-decisoes-abertas.md` · `08-privacidade-lgpd-e-nota-adr.md` → Estado A (tipos por `total`), R5/R6/checklist, DP-05, §6 risco
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\26-push\03-dossiers\01-fontes-lidas.md` · `02-estado-atual-pwa-sw-conta-eventos.md` → citações reconferidas no HEAD `760bf5a`
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpu1-r20.md` → evidência anterior (REV24-01…16), para contraste
- `app\server\src\routes\invites.route.js` · `sessions.route.js` · `combat.route.js` · `auth.route.js` · `app\web\src\components\Shells.jsx` (HEAD `760bf5a`) → base das citações reconferidas (somente leitura)
