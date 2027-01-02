# DEP-R3b · Redeploy após o FIX-R3 — push ff, CI VERDE (e2e), Fly v17→v18 e smoke leve

- **Card:** `t_d2e89306` (DEP-R3b) · **Data:** 2027-01-01 (BRT, ~06:10–…) · **Repo:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven` (`main`, origin `VoidMainUser/mestral-rpg-app`)
- **Escopo:** push ff de `main` (FIX-R3 + FIX-SEARCH + reviews), CI verde (test-server, test-web, e2e, i18n-lint), `flyctl deploy` em `mestral-rpg` (`iad`), smoke leve em produção (não destrutivo) e este registro. Original somente leitura (`web\` não lido); sem `kanban_create`; nenhum segredo impresso; volume/dados preservados; suíte e2e não rodou em produção.
- **Estado anterior (prod):** release **v16**, imagem `deployment-01MB83JV5Y422B3M6XKV4730VE`, conteúdo de `a640082` + snapshot LF (schema 017); CI `53109229835` **vermelho no e2e (16 falhas)**.
- **Estado final (prod):** release **v17**, imagem `deployment-01MB89NQQ5A6SNR1JJAQCDSKQT`, conteúdo de **`497773c`** (FIX-R3 + FIX-SEARCH + fase 6 até `c1fb48a`), schema 017. **← 1.ª etapa; o estado final consolidado do DEP-R3b é a release v18 (`cf67f8e`) — ver §6.**

## 1 · Push + CI

### 1.1 Commits empurrados (`git push origin main`, fast-forward, sem force)

`75b9e77..497773c` — 5 commits:

- `b2147a0` docs(review): re-review do FIX-PT-H (fase 6)
- `fdbe6ac` docs(review): re-review do FIX-PT-H (fase 6) — nota de HEAD
- `99d2652` **fix(server): ranking da busca — nome exato vence nome mais longo contendo o termo (fase 6)** (FIX-SEARCH, `t_5f30f5e5`)
- `2b5bcbe` docs(review): verificacao do FIX-SEARCH (`t_b629d0bd`)
- `497773c` **fix(web): regressoes A–F do CI e2e (logout sem SW, 401 do bloco de sessoes, rolagem, ajuda, feed, wish)** (FIX-R3, `t_caf7c4a6`)

`git status --short --branch` antes do push: `## main...origin/main` (árvore limpa). `origin/main` = `497773c` após o push.

### 1.2 CI — **VERDE** (run `53117534121`, head `497773c`, push na `main`)

| Job | Resultado | Contagem real (log) |
|---|---|---|
| `test-server` | **success** (33 s) | Vitest **35 arquivos / 325 passed**; `Lint de invariantes i18n (EN×PT)` **success** — `invariantes ok: 929/929 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` |
| `test-web` | **success** (29 s) | Vitest/jsdom **32 arquivos / 391 passed**; `Build do web (Vite + PWA)` **success** (`✓ built in 264ms`) |
| `e2e` | **success** (21m 27s) | **256 passed** (20.9 m), **0 failed**, **0 skipped**, **0 flaky**; step `Publicar traces, prints e relatório (em falha)` = skipped (sem falha) |

- Run: https://github.com/VoidMainUser/mestral-rpg-app/actions/runs/53117534121 · jobs `164485196520` (test-server), `164485196521` (test-web), `164485196299` (e2e).
- Run anterior cancelado pelo novo push: `53115318625` (head `75b9e77`, docs de UX) — `cancelled` por concorrência (`cancel-in-progress: true`).

### 1.3 e2e: vermelho anterior × verde atual (o número que fecha)

| | Run | Head | Resultado e2e |
|---|---|---|---|
| **Antes** (DEP-R3) | `53109229835` | `d39b50f` | **238 passed / 16 failed** (33.8 min) — grupos A–F (§1.4 do `deploy-r3.md`) |
| **Agora** (DEP-R3b) | `53117534121` | `497773c` | **256 passed / 0 failed / 0 skipped / 0 flaky** (20.9 min) |

- 238 + 16 = 254 casos no run antigo; o run novo tem **256** (o FIX-R3 acrescentou 2 casos na suíte — `22-sessoes-conta.spec.mjs` × 2 projetos — e ajustou os critérios de C/D/E/F). Nenhuma falha do grupo A–F reapareceu; `failures: none`.
- Validação local do FIX-R3 (handoff `t_caf7c4a6`): vitest web 391/391; e2e dos specs do card 84 passed + `21-push`/`22-sessoes-conta` 62 passed, 0 failed/flaky, ambos os projetos.

## 2 · Deploy Fly

### 2.1 Releases

| Release | Imagem | Quando (UTC) | Observação |
|---|---|---|---|
| v16 | `deployment-01MB83JV5Y422B3M6XKV4730VE` | 2027-01-01T07:49:45Z | DEP-R3 (anterior) |
| **v17** | **`deployment-01MB89NQQ5A6SNR1JJAQCDSKQT`** (137 MB) | **2027-01-01T09:37:21Z** | `497773c` — **release atual** (`flyctl releases`: `v17 complete`) |

- Comando: `cd app && flyctl deploy --remote-only -a mestral-rpg` (rolling, machine `8745346b67d008`).
- `flyctl status` pós-deploy: machine `8745346b67d008` (`iad`), **VERSION 17**, `STATE started`, **CHECKS `1 total, 1 passing`**; `Image mestral-rpg:deployment-01MB89NQQ5A6SNR1JJAQCDSKQT`. (Antes do deploy a machine estava `stopped` por auto-stop de ociosidade — acordou 200 no primeiro request; `curl -I` de pré-deploy = 200.)
- Volume preservado: `vol_v390nyo1k6d887xv` (`mestral_data`, 1 GB, `iad`), migrações no boot já em 017 (`health.schemaVersion: "017-sessions-user-agent.sql"`); nenhuma migração nova.
- Secrets (só nomes, `flyctl secrets list`): `MAIL_FROM`, `RESEND_API_KEY`. Sem VAPID → boot loga `push_disabled` / `push.disabled` (desligado por desenho).
- Logs do boot v17: `server_started` (09:37:24Z), `housekeeping` (`sessionsPurged:0, … pushSubscriptionsPurged:0`), healthcheck `now passing` às 09:37:25Z (1 falha transitória antes de o processo subir, às 09:37:21Z); sem `fatal`/`error` de app.

### 2.2 Coerência do build (proteção contra o problema da v15)

- No working tree: `app/server/catalog/srd-5.2.1.json` = **1.966.533 B / sha256 `20cab21f9836…`** (LF; `.gitattributes` cobre `catalog/*.json`); overlay `pt-BR/catalog.pt-BR.json` em `497773c` = 668.126 B / sha `30c74bdd…`, `manifest.pt-BR.json` com `entries: 929` (confere).
- `sw.js` servido: `const VERSION = '2711c07f8761'` (**novo** vs v16 `b8057bf663c1`); `sha1(/sw.js)` = `5327a9ed97da3bdfc99d80990aef8e41b9d03398`; precache lista `assets/index-Dpg85-gh.js` + `assets/index-D2LDaIw1.css`, que são exatamente os referenciados no HTML de `/` (bundle novo).

## 3 · Smoke em produção (real, leve, não destrutivo)

### 3.1 Público (curl, v17)

| Verificação | Resultado real |
|---|---|
| `curl -I https://mestral-rpg.com.br` | **200** `HTTP/1.1 200 OK` |
| `GET /api/health` | **200** `{"status":"ok","rssMb":94,"wsClients":0,"db":{"ok":true,"readonly":false,"writable":true},"dbBytes":663552,"walBytes":78312,"schemaVersion":"017-sessions-user-agent.sql","lastBackupAt":null}` → **schema 017** |
| `GET /api/catalog/license` | **200** — `edition: "SRD 5.2.1 (2024)"`, `license: "CC BY 4.0"`, `licenseUrl: "https://creativecommons.org/licenses/by/4.0/"`, `licenseLegalUrl: ".../legalcode"`, `snapshot.sha256: 20cab21f…`, `modifications`: *"O conteúdo do SRD 5.2.1 foi convertido em snapshot JSON versionado e normalizado…"* |
| `GET /api/auth/sessions` sem cookie | **401** `{"error":"unauthorized"}` |
| `GET /api/push/status` sem cookie | **401** `{"error":"unauthorized"}` |
| `GET /api/catalog/search?q=caido` sem cookie | **401** `{"error":"unauthorized"}` (rota exige sessão) |
| `GET /api/auth/status` | **200** `{"setupRequired":false,"providers":{"google":true,"email":true}}` |
| `GET /sw.js` | **200** 13.455 B — `VERSION = '2711c07f8761'` (novo), sha1 `5327a9ed97da…` |
| `/` HTML | `assets/index-Dpg85-gh.js` + `assets/index-D2LDaIw1.css` (igual ao precache do sw novo) |

### 3.2 Chromium read-only no domínio (1280×720, deslogado)

Script: `…\cache\scratch\smoke-r3b-prod.mjs` → saída `smoke-r3b-prod.out` / `smoke-r3b-prod.json` (`2027-01-01T09:38:22Z`):

| Verificação | Resultado real |
|---|---|
| `/licenca` | **200**; «CC BY 4.0» presente; «Alterações ao SRD» presente; sem overflow horizontal |
| `/entrar` | **200**; heading «Entrar na mesa» (1); sem overflow |
| `/conta` deslogado | redireciona para **`/entrar?voltar=%2Fconta`** (heading «Sua conta» ausente) |
| `pageerror` | **0** |
| `console.error` | 3× `Failed to load resource: the server responded with a status of 401` — sondas de sessão do estado deslogado (`/api/auth/me`, `/api/auth/status`→401 etc.), não são erro de página |

### 3.3 Busca autenticada — conteúdo exato da v17 (`497773c`)

A busca exige sessão; não há credencial de prod nesta sessão. Rodei o servidor efêmero local com o **mesmo conteúdo da v17** (worktree limpo `…\cache\scratch\wt-r3b` em `497773c`; snapshot LF sha `20cab21f…`, overlay 929 entradas sha `30c74bdd…`, `DATA_DIR` temporário) — script `smoke-r3.mjs`, saída `smoke-r3b-v17-api.out`:

```
health 200 status=ok schemaVersion=017-sessions-user-agent.sql
GET /api/auth/sessions sem cookie -> 401 {"error":"unauthorized"}
GET /api/push/status sem cookie -> 401 {"error":"unauthorized"}
GET /api/catalog/search?q=caido sem cookie -> 401 {"error":"unauthorized"}
setup 201
search?q=caido 200 total=20 1o={"type":"conditions","index":"prone","name":"Prone","nomePt":"Caído","temI18n":false}
search?q=bola de fogo 200 total=18 1o={"type":"spells","index":"fireball","name":"Fireball","nomePt":null,"temI18n":false}
search?q=escudo 200 total=20 1o={"type":"equipment","index":"shield","name":"Shield","nomePt":"Escudo","temI18n":false}
  top5=["equipment/shield","spells/shield","spells/fire-shield","spells/shield-of-faith","monsters/shield-guardian"]
search?q=wish 200 total=17 1o={"type":"spells","index":"wish","name":"Wish","nomePt":"Desejo","temI18n":false}
license 200 license="CC BY 4.0" temModifications=true modInicio="O conteúdo do SRD 5.2.1 foi convertido em snapshot JSON versionado e normalizado"
GET /api/auth/sessions logado -> 200 keys=["sessions","total"] itens=1
GET /api/push/status logado -> 200 keys=["configurado","vapidPublicKey","prefs","aparelhos"] configurado=false vapidPublicKey=null prefs=null
SMOKE-R3 OK
```

Leitura: `q=caido` → 1º **Prone** (`nomePt: "Caído"`); `q=escudo` → 1º **equipment/shield** (FIX-SEARCH: `spells/shield` caiu para 2º); `q=bola de fogo` → 1º **Fireball** (ranking corrigido); `q=wish` agora tem `nomePt: "Desejo"` (fase 6, que nesta release entrou); `license` com `modifications`; 401 sem cookie em `sessions`/`push/status`/`search`; 200 logado em `sessions` e `push/status` (`configurado:false`, VAPID ausente por desenho).

## 4 · Concorrência: PT-17 (fase 7) em paralelo

- Durante a espera do CI, o worker do **PT-17** (`t_c19035c9`, documentation-engineer, já `done`) commitou `2c8a70d` **feat(catalog): traducao pt-BR da fase 7 (magic-items A-L)** em `main` local (`overlay 929 → 1052` entradas, `sha 2e27c97f…`, `bytes 782472`; manifesto confere). Esse commit **não está na v17** (a v17 foi construída de `497773c`, 929 entradas) e **não** foi exercitado pelo run `53117534121`.
- Foi empurrado em ff junto com este registro (padrão do DEP-R3: commits paralelos já commitados na `main` seguem no ff; nada de working tree sujo foi commitado). O run de CI disparado por esse push (docs + `2c8a70d`) é acompanhado e registrado no comment do card.

## 5 · `git status` e fechamento

- Antes de commitar esta evidência: `## main...origin/main [ahead 1]` (ahead = `2c8a70d` do PT-17; árvore limpa).
- `evidencia\pos-fase-b\deploy-r3b.md` commitado e empurrado em seguida (fast-forward, sem force).
- **Estado do card:** `kanban_complete` — CI **verde** (run `53117534121`), release **v17** no ar, smokes leves ok.

## 6 · Consolidação final — 2.ª etapa: push, CI verde e deploy **v18** (`cf67f8e`)

- **Data:** 2027-01-02 (BRT; 05:34Z–06:12Z) · **Card:** `t_d2e89306` (DEP-R3b) — fechado por `t_8d0b1ed2`.
- As §§1–5 registram a **1.ª etapa** do DEP-R3b (2027-01-01, v17, içada quando o CI de `497773c` fechou verde). Depois disso a `main` avançou; o **estado final consolidado** do card é o desta seção: CI verde do run `53254849204` no head `cf67f8e` e release **v18** no ar.

### 6.1 Commits enviados na 2.ª etapa (`98e6b84..cf67f8e`, fast-forward, sem force)

`git push origin main` levou `98e6b84 → cf67f8e` (**25 commits**). Somando as três sequências do card (`75b9e77..497773c` = 5, §1.1; `497773c..98e6b84` = 2, §4; `98e6b84..cf67f8e` = 25), foram **32 commits** de `75b9e77` a `cf67f8e`. `git status --short --branch` em `cf67f8e`: `## main...origin/main` (limpo).

| # | Hash | Título |
|---|---|---|
| 1 | `9c75a38` | docs(review): revisao da fase 7 da traducao PT-BR |
| 2 | `84a9040` | test(e2e): item sem traducao usa vorpal-sword (PT-17 traduziu Defender) |
| 3 | `2821d4d` | feat(catalog): traducao pt-BR dos magic-items M-Z (154) |
| 4 | `1f8035d` | fix(catalog): ajustes da revisao PT-18 (fase 7 magic-items A-L) |
| 5 | `cf6101d` | docs(review): re-review do FIX-PT-I (fase 7) |
| 6 | `23657cb` | docs(review): revisao da fase 7b da traducao PT-BR |
| 7 | `b7baa4e` | test(e2e): item sem traducao usa classes/fighter (PT-19 traduziu vorpal-sword) |
| 8 | `46a21e4` | fix(catalog): polimentos da revisao PT-20 (fase 7b magic-items M-Z) |
| 9 | `b741110` | docs(review): verificacao do FIX-PT-J (fase 7b) |
| 10 | `fd38058` | fix(scripts): i18n-lint le desc array (magic-items) — REV40-02 |
| 11 | `c2ade32` | docs(review): verificacao do FIX-LINT |
| 12 | `8c2bded` | feat(catalog): traducao pt-BR das classes, subclasses, subspecies, backgrounds e traits (120) |
| 13 | `1b9e36b` | docs(review): revisao da fase 8 (traducao PT-BR completa — 1326) |
| 14 | `706e8f7` | test(e2e): 18-pt2-traducao sem item sem traducao (1326/1326) — fixture sintetica/assert |
| 15 | `b420c80` | fix(web): textoSrd das categorias novas (subclasses, subspecies, classes, backgrounds) |
| 16 | `5066310` | feat(catalog): paths de prosa de classes e backgrounds no overlay (REV42-02) |
| 17 | `77ffaa0` | fix(catalog,doc): polimentos da revisao PT-22 (fase 8) e contagens 1326 |
| 18 | `65eb132` | docs(review): verificacao do FIX-TEXTSRD |
| 19 | `3e4cb96` | feat(catalog): prosa aninhada de classes e backgrounds em PT (REV42-02) |
| 20 | `d65c25a` | docs(review): verificacao do FIX-PT-K (fase 8) |
| 21 | `f040863` | docs(review): verificacao do PT-23 (prosa aninhada) |
| 22 | `cf065b9` | fix(catalog): polimentos do R-PT-23 (evidencia e concordancia do bardo) |
| 23 | `fa06448` | fix(web): rotulos legiveis para a prosa aninhada de classes e backgrounds |
| 24 | `46ac424` | docs(review): verificacao do FIX-BLOCOSPT |
| 25 | `cf67f8e` | docs(evidencia): numeros da coluna Antes do FIX-BLOCOSPT (REV44-01) |

### 6.2 CI — **VERDE** (run `53254849204`, workflow `CI`, head `cf67f8ee7f76da7c9cc5f8b60f9d6a902c92c1af`, 2027-01-02T05:34:29Z → 05:56:00Z)

| Job | Resultado | passed | failed | skipped | Saída real (log do run) |
|---|---|---|---|---|---|
| `test-server` | **success** (33 s) | **347** | **0** | **0** | Vitest: `Test Files 35 passed (35)` · `Tests 347 passed (347)`; step `Lint de invariantes i18n (EN×PT)` **success** — `invariantes ok: 1326/1326 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` |
| `test-web` | **success** (34 s) | **425** | **0** | **0** | Vitest/jsdom: `Test Files 34 passed (34)` · `Tests 425 passed (425)`; step `Build do web (Vite + PWA)` **success** — `✓ built in 202ms` |
| `e2e` | **success** (21,5 min) | **258** | **0** | **0** | Playwright: `Running 258 tests using 1 worker` → `258 passed (21.0m)`; step `Publicar traces, prints e relatório (em falha)` = skipped (o job passou, não houve falha) |

- Run: https://github.com/VoidMainUser/mestral-rpg-app/actions/runs/53254849204 · jobs `164920245216` (`test-server`), `164920244908` (`test-web`), `164920245169` (`e2e`).
- `i18n-lint` não é job do workflow: é o step `Lint de invariantes i18n (EN×PT)` do `test-server` (`.github/workflows/ci.yml:66`), verde com **1326/1326** entradas. `skipped` = 0 nos três jobs; no `e2e`, só o step de publicação em falha fica skipped.

### 6.3 e2e: vermelho anterior × novo (o número que fecha)

| Momento | Run | Head | e2e (resultado real) |
|---|---|---|---|
| **DEP-R3** — vermelho original | `53109229835` | `d39b50f` | 238 passed / **16 failed** (33.8m) |
| FIX-R3 — verde (conteúdo da v17) | `53117534121` | `497773c` | 256 passed / 0 failed / 0 skipped (20.9m) |
| PT-17 + docs (head intermediário) | `53120902464` | `98e6b84` | 254 passed / **2 failed** (22.4m; 1 teste × 2 projetos — `tests/18-pt2-traducao.spec.mjs:93`, item «Defender») |
| **DEP-R3b — final (v18)** | **`53254849204`** | **`cf67f8e`** | **258 passed / 0 failed / 0 skipped (21.0m)** |

- **O número que fecha o vermelho:** de **238 passed / 16 failed** (`53109229835`) para **258 passed / 0 failed / 0 skipped** (`53254849204`) — **258/258**. Nenhuma das 16 falhas do grupo A–F (`deploy-r3.md` §1.4) reapareceu.
- A falha intermediária de `98e6b84` — 1 teste × 2 projetos, `18-pt2-traducao.spec.mjs:93`, «item sem tradução (Defender…)» — não era do grupo A–F e foi fechada antes do deploy: `84a9040` (item sem tradução passa a usar `vorpal-sword`), `b7baa4e` (passa a usar `classes/fighter`) e `706e8f7` (spec 18 reescrito para a cobertura 1326/1326 do overlay, fixture sintética). O run final passa com **258/258**.

### 6.4 Deploy Fly — release **v18**

| Release | Imagem | Commit | Quando (UTC) |
|---|---|---|---|
| v16 | `deployment-01MB83JV5Y422B3M6XKV4730VE` | DEP-R3 | 2027-01-01T07:49:45Z |
| v17 | `deployment-01MB89NQQ5A6SNR1JJAQCDSKQT` | `497773c` | 2027-01-01T09:37:21Z |
| **v18** | **`deployment-01MBAFQB4MEM9831Y27W2NSW13`** | **`cf67f8e`** | **2027-01-02T06:01:08Z** |

- App `mestral-rpg` (região `iad`) · release **v18 `complete`** (`flyctl releases -a mestral-rpg`, re-verificado em 2027-01-02 ~03:20 BRT).
- Imagem: `registry.fly.io/mestral-rpg:deployment-01MBAFQB4MEM9831Y27W2NSW13` (137 MB) · digest `sha256:409f8275282bcfc2aa81f8c4e25d2030e6f23a581335e411b4c2c8fd576b288a`.
- `flyctl status`: machine `8745346b67d008` (`iad`), **VERSION 18**, `STATE started`, **CHECKS `1 total, 1 passing`**, `LAST UPDATED 2027-01-02T06:01:08Z`.
- HTTP: `curl -Is https://mestral-rpg.com.br` → **200**; `GET /api/health` → **200** `{"status":"ok","rssMb":91,"wsClients":0,"db":{"ok":true,"readonly":false,"writable":true},"dbBytes":663552,"walBytes":78312,"schemaVersion":"017-sessions-user-agent.sql","lastBackupAt":null}` (**schema 017**; re-sondado ao fechar este registro: 200, `schemaVersion: 017-sessions-user-agent.sql`).
- Volume `mestral_data` intacto (rolling na mesma machine); sem segredos impressos; sem suíte em produção.

### 6.5 Smoke v18 — **7/7 PASS** (saídas reais, `t_1358d658`)

| # | Verificação | Resultado real |
|---|---|---|
| 0 | `GET /api/health` | **200** `"schemaVersion":"017-sessions-user-agent.sql"` |
| 1 | `GET /api/catalog/search?q=caido` | prod sem cookie: **401** `{"error":"unauthorized"}` (rota exige sessão) · servidor efêmero local no mesmo commit `cf67f8e`: **200** `total=20`, 1º = `{"type":"conditions","typeLabel":"Condições","index":"prone","name":"Prone","nomePt":"Caído","summary":"Condição"}` |
| 2 | `GET /api/catalog/search?q=escudo` | prod sem cookie: **401** `{"error":"unauthorized"}` · local em `cf67f8e`: **200** `total=20`, 1º = `magic-items/shield` (`Shield` / `Escudo`), 2º = `equipment/shield`, 3º = `spells/shield`; top5 = `magic-items/shield, equipment/shield, spells/shield, spells/fire-shield, spells/shield-of-faith` — **critério atualizado pelo orchestrator** (decisão de 2027-01-02 03:13 BRT): 1.º `magic-items/shield`, 2.º `equipment/shield`, 3.º `spells/shield` |
| 3 | `GET /api/catalog/license` | **200** (1.327 B); `"license":"CC BY 4.0"`; campo `modifications` presente (string, 644 chars: «O conteúdo do SRD 5.2.1 foi convertido em snapshot JSON versionado e normalizado…») |
| 4 | `/licenca` (Chromium 1280×720, deslogado) | **200**; texto «Creative Commons Attribution 4.0 International (**CC BY 4.0**)»; h2 «Alterações ao SRD (CC BY 4.0)»; h1 «Licença e créditos»; `overflowX: false` |
| 5 | `GET /api/auth/sessions` e `GET /api/push/status` sem cookie | **401** `{"error":"unauthorized"}` · **401** `{"error":"unauthorized"}` |
| 6 | `GET /sw.js` | **200**, 13.455 B, `const VERSION = '28d09fa75679'` (**novo** vs v17 `'2711c07f8761'`), sha1 `fd60317559e7…`; precache com `assets/index-Q4_woiL9.js` + `assets/index-eMo5YG5_.css` = assets do HTML de `/` |
| 7 | `/entrar` e `/conta` deslogado | `/entrar` **200** — `<title>Entrar · Mestral RPG</title>`, h1 «Entrar na mesa», `<form>` presente; `/conta` → URL final **`/entrar?voltar=%2Fconta`** |

- Veredito do smoke: **PASS**, bloqueadores **0**. Achados: SMOKE-01 **resolvido** (decisão do orchestrator — ver item 2); SMOKE-02 **aceito** (`/api/catalog/search` exige sessão → 401 sem cookie é o esperado; itens 1–2 validados no mesmo commit `cf67f8e` em servidor efêmero local com `DATA_DIR` temporário); SMOKE-03 e SMOKE-04 informativos (`/licenca` e `/conta` são shell SPA no HTML cru; o texto e o redirect só aparecem renderizados).
- Sem POST em produção; sem cookies/segredos impressos; efêmeros (script, banco temporário, cópias cruas) removidos.
- Evidência completa do smoke: `C:\Users\jonna\AppData\Local\hermes\profiles\beta-tester\cache\scratch\smoke-t_1358d658\pyramid\00-index.md` (pirâmide, fora do repo).

### 6.6 `git status` final

```
$ git status --short --branch
## main...origin/main
$ git status --porcelain | wc -l
0
$ git rev-parse HEAD
cf67f8ee7f76da7c9cc5f8b60f9d6a902c92c1af
$ git rev-parse origin/main
cf67f8ee7f76da7c9cc5f8b60f9d6a902c92c1af
```

Árvore limpa em `cf67f8e` (HEAD = `origin/main`) antes desta edição. Depois de gravada esta §6, o único arquivo modificado é este registro (`evidencia/pos-fase-b/deploy-r3b.md`); o card não instrui commit/push, então a alteração fica no working tree para o fechamento do DEP-R3b.

### 6.7 Fechamento

- `kanban_comment` no card `t_8d0b1ed2` com o comparativo e2e (238 passed / 16 failed → **258 passed / 0 failed**), a release v18, os smokes e os commits.
- `kanban_complete` do card `t_8d0b1ed2` com metadata `release: v18`, `ci: green`, `e2e: 258/258`, `smoke: PASS 7/7 (0 bloqueadores)` e a lista de commits; artifacts = este arquivo + pirâmide de documentação.

## SOURCES

- `evidencia\pos-fase-b\deploy-r3.md` → registro anterior (DEP-R3, v16, e2e vermelho 16 falhas; §1.4 grupos A–F).
- `evidencia\pos-fase-b\fix-r3.md` → correções A–F e validação local do FIX-R3 (`497773c`).
- `evidencia\pos-fase-b\fix-search.md` → FIX-SEARCH (ranking da busca, `99d2652`).
- `evidencia\pos-fase-b\pt17-fase7.md` → tradução da fase 7 (`2c8a70d`, fora da v17).
- `.github\workflows\ci.yml` → jobs `test-server` (com `Lint de invariantes i18n`), `test-web`, `e2e` (`timeout-minutes: 45`), `concurrency: cancel-in-progress`.
- `app\server\catalog\manifest.json` · `app\server\catalog\pt-BR\manifest.pt-BR.json` → sha/bytes do snapshot (`20cab21f…`, 1.966.533 B) e do overlay (929 entradas).
- `app\server\src\routes\catalog.route.js` → `GET /api/catalog/search` com `preHandler: auth` (401 sem cookie).
- Scratch dos smokes (fora do repo): `C:\Users\jonna\AppData\Local\hermes\profiles\technical-architect\cache\scratch\smoke-r3b-prod.mjs`, `smoke-r3.mjs`, `wt-r3b\` (worktree `497773c`), saídas `smoke-r3b-prod.out`, `smoke-r3b-v17-api.out`, `sw-r3b.js`.

### SOURCES da §6 (consolidação final, v18)

- GitHub Actions — run `53254849204`: https://github.com/VoidMainUser/mestral-rpg-app/actions/runs/53254849204 (jobs `164920245216` `test-server`, `164920244908` `test-web`, `164920245169` `e2e`); runs comparados: `53109229835` (e2e `164459278294`), `53117534121`, `53120902464`. Saídas lidas com `gh run view <run> --job <job> --log`.
- `git log --reverse --format='%h %s' 98e6b84..cf67f8e` → os 25 commits da §6.1.
- Pirâmide do deploy v18 (`t_55261e3b`, backend-engineer): `C:\Users\jonna\AppData\Local\hermes\profiles\backend-engineer\cache\scratch\deploy-fly-t_55261e3b\00-index.md` → `flyctl status`, `/api/health`, imagem/digest, timestamps.
- Pirâmide do smoke v18 (`t_1358d658`, beta-tester): `C:\Users\jonna\AppData\Local\hermes\profiles\beta-tester\cache\scratch\smoke-t_1358d658\pyramid\00-index.md` (`01-summary\resumo-beta.md`, `02-analysis\cenarios-e-achados.md`, `03-dossiers\saidas-brutes.md`, `03-dossiers\smoke-v18-local.out`, `03-dossiers\limpeza.md`) → saídas reais dos itens 0–7 e achados SMOKE-01..04.
- `app\server\catalog\manifest.json` · `app\server\catalog\pt-BR\manifest.pt-BR.json` em `cf67f8e` → snapshot 1.966.533 B / sha256 `20cab21f…`; overlay **1326** entradas / 998.488 B / sha256 `045ddbfa…`.
- `app\server\test\catalog-i18n.test.js:509-515` → ordem fixada de `q=escudo` (`magic-items/shield`, `equipment/shield`, `spells/shield`), base do critério atualizado do item 2 do smoke.
- `.github\workflows\ci.yml:38-68` → job `test-server` com o step `Lint de invariantes i18n (EN×PT)` (linha 66); job `e2e` em `:98-155` (`timeout-minutes: 45`, linha 103).
