# DEP-R3 · Deploy da rodada (AJ/RL/a11y/tradução/Push/Sessões) — push, CI, Fly v16 e smoke leve

- **Card:** `t_c111abff` (DEP-R3) · **Data:** 2027-01-01 (BRT, 03:22–…) · **Repo:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven` (`main`, origin `VoidMainUser/mestral-rpg-app`)
- **Escopo:** push ff de `main`, CI verde, `flyctl deploy` em `mestral-rpg` (`iad`), smoke leve em produção (não destrutivo) e este registro. Original somente leitura (`web\` do original não lido); sem `kanban_create`; nenhum segredo impresso; volume/dados preservados; suíte e2e não rodou em produção.
- **Estado anterior (prod):** release **v14**, imagem `deployment-01MB7EG48Y2WN3MMTDTNWBDS20`, commit `37defc1` (DEP-IBPT).
- **Estado final (prod):** release **v16**, imagem `deployment-01MB83JV5Y422B3M6XKV4730VE`, conteúdo de `a640082` com o snapshot SRD materializado em LF (idêntico a `d39b50f` menos `d4ce920`).

## 1 · Push + CI

### 1.1 Commits empurrados (fast-forward, sem force)

- `d46b39a..98bda83` — 3 commits da rodada que já estavam commitados sem push:
  - `98bda83` docs(review): re-review do FIX-SES5 (sessoes web)
  - `ccfe723` fix(web): ajustes da revisao do SES5 (sessoes) — `sessoes.jsx`, `sessoes.test.jsx`, `22-sessoes-conta.spec.mjs` (renumerado de 21-), `fixses5-r36.md`, `ses5-sessions-web.md`
  - `a8d3c64` docs(review): re-review do FIX-PU5 (push web) — `revisao-pu5b-push-web.md`
- `98bda83..7b54931` — `7b54931` feat(catalog): traducao pt-BR da fase 5 (monstros CR > 5) — commit do PT-13 que apareceu em paralelo (fase 5c, 90 monstros, overlay 683 → 773 entradas).
- `a640082` (cadeia `f81e691` + `2211fca` + `a640082`) — `2e09852`/`ae3815e`/`9f036f8`/`f81e691` (revisão PT-14 da fase 5c, FIX-PT-G, FIX-MON-UI nas habilidades especiais de monstro) e `2211fca` (docs da revisão), commits de outros cards que entraram em `main` em paralelo; **`a640082` = ci: sobe timeout do job e2e para 45 min** (correção desta entrega).
- `a640082..d39b50f` — `d4ce920` feat(catalog): traducao pt-BR da fase 6 (magias nv 4–9) (PT-15, overlay 773 → 929) + **`d39b50f` = fix(catalog): .gitattributes cobre tambem o snapshot SRD (eol=lf)** (correção desta entrega).

> **Concorrência com PT-13/PT-14/PT-15:** os workers de catálogo commitaram em `main` durante este card (fases 5c e 6). Os commits entraram em `main` e foram empurrados em ff por este deploy (já estavam em commits, como o card autoriza); arquivos sujos de working tree **não** foram commitados. A release v16 foi construída a partir de `a640082` (overlay 773 entradas) — a fase 6 (`d4ce920`, 929 entradas) **não** está na v16 (ver §2.2).

### 1.2 Correcões de infra que o deploy exigiu (commits desta entrega)

1. **`fa1427d` — `fix(catalog): manifesto do overlay pt-BR em LF (bytes 497145/sha f232039d) + .gitattributes eol=lf`**
   - Causa: o `manifest.pt-BR.json` guarda `bytes` e `sha256` do arquivo **lido do disco** (`app/server/src/catalog-i18n.js` → `validateManifest`). Com `core.autocrlf=true` no Windows, o overlay de 683/773 entradas foi gerado/hasheado em CRLF (bytes 363766/502006); no CI (Ubuntu, LF: 359947/497145) o manifesto não confere → `overlay_manifest_bytes_mismatch` → overlay inválido → **8 testes vermelhos** em `catalog-i18n.test.js`/`i18n-lint.test.js`. `main` estava vermelho em `test-server` desde a fase de 683 entradas (runs `53092656525`, `53097337482`, `53098477499`, `53100085533`, `53101446143` — todas `test-server failure`).
   - Correção: `.gitattributes` (`app/server/catalog/pt-BR/*.json text eol=lf`) + manifesto regerado com os bytes LF (`bytes: 497145`, `sha256: f232039d…`).
2. **`a640082` — `ci: sobe timeout do job e2e para 45 min (44 execucoes estouravam o teto de 30)`**
   - Causa: o job `e2e` tinha `timeout-minutes: 30`; com 22 spec × 2 projetos (44 execuções) + build do web + install do Chromium, o job morre aos 30:16 em `cancelled` (timeout de job aparece como cancelado) — runs `53101764961` e `53105173936`, sem log de falha.
   - Correção: `timeout-minutes: 45` no job `e2e` (comentário no yml registra o motivo).
3. **`d39b50f` — `fix(catalog): .gitattributes cobre tambem o snapshot SRD (eol=lf) — checkout CRLF quebrava o sha/bytes do manifesto`**
   - Causa: o **snapshot** `app/server/catalog/srd-5.2.1.json` tem 1.966.533 B (sha `20cab21f…`, o mesmo do `manifest.json`); num checkout novo do Windows (`git worktree add`, `core.autocrlf=true`) o arquivo sai com 1.966.534 B (CRLF no único `\n`, o fim do arquivo) → `loadCatalog` lança `CATALOG_CORRUPT` → `/api/catalog/license` e tudo do catálogo → **503 `catalog_unavailable`**.
   - A release **v15** (`deployment-01MB83BKYFADJPF5YVQTVMF355`) foi construída do worktree com o snapshot CRLF e subiu com o catálogo indisponível (confirmado em prod: `/api/catalog/license` 503); corrigido imediatamente pela v16 (§2).
   - Correção: `.gitattributes` cobre `app/server/catalog/*.json` + `app/server/catalog/pt-BR/*.json` com `eol=lf`.

### 1.3 CI — **`test-server`/`test-web` verdes; `e2e` VERMELHO (16 falhas)**

- **Run `53109229835`** (head `d39b50f`, push na `main`) — **failure** (e2e):
  - `test-server`: **success** — `Testes do servidor (Vitest)` 35 arquivos / **323 testes** (929 entradas no overlay) + `Lint de invariantes i18n (EN×PT)` **success** (`invariantes ok: 929/929 entrada(s) — snapshot 20cab21f9836… intacto`).
  - `test-web`: **success** — Vitest/jsdom 32 arquivos / **387 testes** + build Vite/PWA.
  - `e2e`: **failure** em 08:25:36Z — **238 passed / 16 failed** (33.8 min; teto de 45 min respeitado, o job terminou sozinho). Log: job `164459278294`.

#### 1.4 · Falhas do `e2e` (16) — causa raiz

| Grupo | Testes | Falha real | Causa provável | Dono |
|---|---|---|---|---|
| **A** — «Sair» travado | `09-auth-v2` (criar conta / esqueci senha) ×2 projetos, `12-conta-membros-sessao-og` (Minha conta: …sair), `14-convite-email` (Sair e usar outra conta) = **10** | após clicar «Sair» a URL fica em `/conta`; esperado `/entrar?motivo=saiu` (timeout 15 s) | `auth.sair()` (`AuthContext.jsx:220-232`) faz `await limparPushLocal({ desinscrever: true })` → `obterAssinatura()` → `registroServiceWorker()` → **`await navigator.serviceWorker.ready`** (`push.js:164-165`), promessa que **nunca resolve** quando o SW não registra/está bloqueado (contextos `serviceWorkers: 'block'` dos testes; também navegador com SW bloqueado/sem suporte). O `navegar('/entrar?motivo=saiu')` (`Conta.jsx:59`/`Ajuda.jsx:44`/`Publicas.jsx:469`) nunca roda. | push/UI (PU5/FIX-PU5) |
| **B** — `/conta` some para usuário Google stubado | `10-google-stub` (conta só-Google → /conta) ×2 projetos = **2** | heading «Sua conta» não aparece depois do login stub | `/conta` agora busca `GET /api/auth/sessions`; com o usuário stubado (`u-so-google`, id que não existe no servidor) o 401 do bloco de sessões dispara o tratamento global de 401 → volta para `/entrar` (o teste não stubba essa rota). | sessões/UI (SES5) |
| **C** — rolagem da Mesa (jogador, 360) | `16-rolagem` (varredura rota × viewport × tema) ×2 projetos = **2** | `mobile-360x800` jogador `/c/:id/mesa`: controle do fim `a.ms-evento__link` «Ver sessão» com `top: -400` (fora da área visível depois de rolar até o fim) | o link «Ver sessão» (evento de sessão no feed, rodada SES) entra na conta do último controle do feed; a varredura acha o último controle fora da viewport no mobile | sessões/feed UI (SES) |
| **D** — Ajuda no desktop | `19-ajuda-layout` (Ajuda no viewport do projeto) = **1** (desktop) | diferença de altura entre as duas colunas da Ajuda = **253 px** (limite 200) | conteúdo novo da Ajuda (AJ-1: «Ajuda no navegador») desbalanceou as colunas em 1280 | AJ/UI (AJ-1) |
| **E** — feed duplicado (mobile) | `04-ficha-vd` (ficha semeada … rola da folha) = **1** (mobile) | strict mode: `feed.getByText('Salvaguarda de Força')` casa **2** elementos (2 `<p class="ms-evento__titulo ms-rolagem__rotulo">`) | dois eventos de rolagem com o mesmo rótulo no feed (provável artefato de retry/estado do feed; precisa de confirmação) | rolagem/feed (RL) |
| **F** — Wish | `18-pt2-traducao` (item sem tradução: Wish) ×2 projetos = **2** | `a.ms-lista__linha` com título `^Wish$` não existe | **fase 6 (`d4ce920`, 929 entradas)**: Wish ganhou `nomePt: "Desejo"`; o teste da fase 2 espera só EN. **Não afeta a v16** (773 entradas) — a fase 6 está em `main` mas fora da release. | fase 6 / e2e |

- Reprodução local em `a640082` (conteúdo da v16, worktree `…\cache\scratch\wt-r3`): `npx playwright test tests/09-auth-v2.spec.mjs --project=desktop-1280x720` → **2 failed** (`Received string: "http://127.0.0.1:56605/conta"`, esperado `/entrar?motivo=saiu`) — a falha **A** reproduz no conteúdo implantado; as falhas A–E (`10`+`2`+`2`+`1`+`1` = 16 − 2 do Wish = **14**) não dependem da fase 6.
- Conclusão: **o `e2e` do CI está vermelho por regressões da própria rodada** (grupos A–E; o grupo F é da fase 6 paralela). `push`, `deploy` v16 e smokes leves estão ok, mas o critério «CI verde» **não** foi atingido.
- Runs anteriores do mesmo push (histórico honesto): `53100085533` (`98bda83`) `test-server failure` (manifesto CRLF); `53101446143` (`7b54931`) `test-server failure` (mesmo); `53101764961` (`fa1427d`) `test-server`/`test-web` success e `e2e cancelled` (timeout 30 min); `53108459762` (`a640082`) `test-server`/`test-web` success e `e2e cancelled` (timeout 30 min; foi cancelado ao empurrar `d39b50f` às 07:50Z).
- Validação local equivalente (mesmo HEAD):
  - `app`: `npm test -w server` → **35 arquivos / 323 testes passed**; `npm run lint:i18n -w server` → `invariantes ok: 929/929 entrada(s) — snapshot 20cab21f9836… intacto`; `npm test -w web` → **32 arquivos / 387 testes passed**.
  - `loadCatalog({ catalogDir: 'catalog' })` no worktree de `a640082` (v16) → **ok** (SRD 5.2.1).

## 2 · Deploy Fly

### 2.1 Releases

| Release | Imagem | Quando (UTC) | Observação |
|---|---|---|---|
| v14 | `deployment-01MB7EG48Y2WN3MMTDTNWBDS20` | 2027-01-01T01:42:10Z | DEP-IBPT (anterior) |
| v15 | `deployment-01MB83BKYFADJPF5YVQTVMF355` | 2027-01-01T07:46:43Z | `a640082` com snapshot CRLF → catálogo 503; substituída em 3 min |
| **v16** | **`deployment-01MB83JV5Y422B3M6XKV4730VE`** (137 MB) | **2027-01-01T07:49:45Z** | `a640082` + `srd-5.2.1.json` em LF (1966533 B, sha `20cab21f…`) — **release atual** |

- Comandos: `cd app && flyctl deploy --remote-only -a mestral-rpg` (contexto `app/`).
- **Por que a v16 foi construída de `a640082` + snapshot LF e não do tip (`d39b50f`):** o worktree de build do Windows (`git worktree add --detach a640082`) materializava o snapshot em CRLF (1 byte a mais → `CATALOG_CORRUPT`); materializei o snapshot com os bytes do blob (`git show a640082:app/server/catalog/srd-5.2.1.json`, LF, 1966533 B). Esse conteúdo é **byte a byte** o de `d39b50f` (que só acrescenta `.gitattributes`, não copiado para a imagem) **menos `d4ce920`** (fase 6 do catálogo, PT-15, em paralelo e fora do escopo desta rodada). O `sw.js`/`config.json` da v16 conferem com o build local do worktree `a640082` (`VERSION 'b8057bf663c1'`, `assets/index-pFvUQVyn.js`).
- `flyctl status` pós-deploy: machine `8745346b67d008` (`iad`), VERSION **16**, `STATE started`, **CHECKS `1 total, 1 passing`**.
- Volume preservado: `vol_v390nyo1k6d887xv` (`mestral_data`, 1 GB, `iad`, anexado à machine `8745346b67d008`). Migrações novas no boot: `016-push.sql` e `017-sessions-user-agent.sql` (health `schemaVersion: "017-sessions-user-agent.sql"`).
- Secrets (só nomes, `flyctl secrets list`): `MAIL_FROM`, `RESEND_API_KEY`. **Sem VAPID** → boot loga `{"level":"warn","push":true,"outcome":"push_disabled","msg":"push.disabled"}` (desligado por desenho — ver §4).
- Logs do boot v16: `server_started`, `housekeeping` (`sessionsPurged:0, pushSubscriptionsPurged:0…`), healthcheck `now passing`; sem `fatal`/`error` de app.

### 2.2 Rollback/estado do catálogo em prod (verificação)

- `GET /api/catalog/license` → **200** com `license: "CC BY 4.0"`, `licenseUrl`/`licenseLegalUrl` e `modifications` (v16; na v15 era `503 {"error":"catalog_unavailable"}`).

## 3 · Smoke em produção (real, leve, não destrutivo)

### 3.1 Público (curl, v16)

| Verificação (v16) | Resultado real |
|---|---|
| `curl -I https://mestral-rpg.com.br` | **200** (`content-type: text/html; charset=utf-8`, `last-modified: Fri, 01 Jan 2027 07:46:04 GMT`) |
| `GET /api/health` | **200** `{"status":"ok","rssMb":93,"wsClients":0,"db":{"ok":true,"readonly":false,"writable":true},"dbBytes":663552,"walBytes":78312,"schemaVersion":"017-sessions-user-agent.sql","lastBackupAt":null}` → **schema 017** (≤ 017) |
| `https://www.mestral-rpg.com.br` | **301** → `https://mestral-rpg.com.br/` |
| `GET /api/auth/status` | **200** `{"setupRequired":false,"providers":{"google":true,"email":true}}` |
| `GET /api/catalog/license` | **200** — `edition: "SRD 5.2.1 (2024)"`, `license: "CC BY 4.0"`, `licenseUrl: "https://creativecommons.org/licenses/by/4.0/"`, `licenseLegalUrl: ".../legalcode"`, `snapshot.sha256: 20cab21f…`, `modifications`: *"O conteúdo do SRD 5.2.1 foi convertido em snapshot JSON versionado e normalizado…"* |
| `GET /api/auth/sessions` sem cookie | **401** `{"error":"unauthorized"}` |
| `GET /api/push/status` sem cookie | **401** `{"error":"unauthorized"}` |
| `GET /api/catalog/search?q=caido` sem cookie | **401** `{"error":"unauthorized"}` (rota exige sessão) |
| `GET /licenca` | **200** |
| `sw.js` servido | `const VERSION = 'b8057bf663c1'`; `sha1(/sw.js)` = **`efd21724188cff2b30f100ba19e6e129d47a8b46`** — **novo** vs v14 (`cbb7c5ad9261`); confere com o build local do worktree `a640082` (`b8057bf663c1`) |
| Bundle | `assets/index-pFvUQVyn.js` (confere com o build local do worktree `a640082`); `/config.json` com `googleClientId` |

### 3.2 Chromium read-only no domínio (1280×720, deslogado)

Script (scratch, fora do repo): `C:\Users\jonna\AppData\Local\hermes\profiles\technical-architect\cache\scratch\smoke-r3-prod.mjs` · saída `smoke-r3-prod.out` (`2027-01-01T07:54:30Z`):

| Verificação | Resultado real |
|---|---|
| `/licenca` | **200**; «CC BY 4.0» presente; 2× `creativecommons.org/licenses/by/4.0/` + 2× `…/legalcode`; «Alterações ao SRD» e «parcialmente traduzidas» presentes; sem overflow horizontal |
| `/entrar` | **200**; heading «Entrar na mesa» (1); sem overflow |
| `/conta` deslogado | redireciona para `/entrar?voltar=%2Fconta` |
| `/conta/excluir` deslogado | redireciona para `/entrar?voltar=%2Fconta%2Fexcluir` |
| `pageerror` | **0** |
| `console.error` | 4× `Failed to load resource: the server responded with a status of 401` — sondas de sessão do estado deslogado (`/api/auth/me` etc.), não são erro de página |

**Logado em produção:** não há credencial de conta de prod nesta sessão (cofre vazio: `browser_vault list` → `items: []`). O `/conta` logado (Notificações + «Onde você está conectado») e o `/conta/excluir` em 360 foram cobertos no **mesmo conteúdo da v16** (§3.3) e pela suíte e2e do CI.

### 3.3 Autenticado / 360 — mesmo conteúdo da v16 (servidor efêmero local, DATA_DIR temporário)

Código = conteúdo da v16 (`a640082` + snapshot LF, worktree limpo `…\cache\scratch\wt-r3`). Scripts:
`…\cache\scratch\smoke-r3.mjs` (API) e `…\cache\scratch\smoke-r3-ui.mjs` (Chromium/playwright-core) — saídas `smoke-r3-v16.out` e `smoke-r3-ui-v16.out`.

Saída real (API):

```
health 200 status=ok schemaVersion=017-sessions-user-agent.sql
GET /api/auth/sessions sem cookie -> 401 {"error":"unauthorized"}
GET /api/push/status sem cookie -> 401 {"error":"unauthorized"}
GET /api/catalog/search?q=caido sem cookie -> 401 {"error":"unauthorized"}
setup 201
search?q=caido 200 total=20 1o={"type":"conditions","index":"prone","name":"Prone","nomePt":"Caído","temI18n":false}
search?q=bola de fogo 200 total=18 1o={"type":"spells","index":"fireball","name":"Fireball","nomePt":null,"temI18n":false}
search?q=escudo 200 total=20 1o={"type":"equipment","index":"shield","name":"Shield","nomePt":"Escudo","temI18n":false}
  top5=["equipment/shield","spells/shield-of-faith","monsters/shield-guardian","spells/shield","magic-items/shield"]
search?q=wish 200 total=17 1o={"type":"spells","index":"wish","name":"Wish","nomePt":null,"temI18n":false}
  wish item={"type":"spells","index":"wish","name":"Wish","keys":["type","typeLabel","index","name","nomePt","summary"],"temI18n":false}
license 200 license="CC BY 4.0" temModifications=true modInicio="O conteúdo do SRD 5.2.1 foi convertido em snapshot JSON versionado e normalizado"
GET /api/auth/sessions logado -> 200 keys=["sessions","total"] itens=1
GET /api/push/status logado -> 200 keys=["configurado","vapidPublicKey","prefs","aparelhos"] configurado=false vapidConfigured=(ausente) vapidPublicKey=null prefs=null
SMOKE-R3 OK
```

Leitura: `q=caido` → 1º **Prone** com `nomePt: "Caído"`; `q=bola de fogo` → 1º **Fireball**; `q=escudo` → 1º **equipment/shield**; `q=wish` → **spells/wish** sem `i18n` (chaves sem `i18n`); `license` com `modifications`; `/api/auth/sessions` 200 (`sessions`, `total`) logado; `/api/push/status` 200 logado com `configurado:false`, `vapidPublicKey:null`, `prefs:null` e `aparelhos` (no contrato o campo é **`configurado`**, não `vapidConfigured`).

Saída real (Chromium):

```
view conta-logado 1280x720: status 200; #conta-notificacoes count 1 visível; heading «Notificações» 1;
  #conta-sessoes count 1 visível («Onde você está conectado Estes são os aparelhos que entram na sua conta agora…»);
  títulos: ["Seu e-mail","Como você entra","Senha","Notificações","Onde você está conectado","Sair"];
  consoleErrors [] pageErrors [] badResp []
view conta-excluir 360x800 escuro/claro: status 200; vvh 800px; nAcoes 2;
  Cancelar top 680 bottom 728 visivel true hitOk true; Excluir minha conta top 736 bottom 784 visivel true hitOk true;
  consoleErrors [] pageErrors [] badResp []
```

### 3.4 Observação sobre a fase 6 (fora da v16)

Com o overlay de `d39b50f` (929 entradas, fase 6 — magias nv 4–9 do PT-15) o mesmo smoke muda: `q=bola de fogo` → 1º `spells/delayed-blast-fireball` («Bola de Fogo com Atraso»), e `q=wish` passa a ter `nomePt: "Desejo"` (continua sem `i18n`). Ou seja, **a ordenação da busca mudou com a fase 6** — a v16 não inclui `d4ce920` (ver §2.1); fica registrado como achado para o card da fase 6 / revisão de busca.

## 4 · Checklist do dono — VAPID (não configurado neste card)

Não configurei VAPID em produção. Sem os três secrets, o push fica **desligado por desenho** (boot loga `push.disabled`; `GET /api/push/status` → `configurado:false, vapidPublicKey:null`). Fonte: `app\docs\operacao\push-vapid.md` (§3 e §4). Comandos (sem valores):

```bash
npx web-push generate-vapid-keys           # gere o par NA SUA MÁQUINA
flyctl secrets set -a mestral-rpg VAPID_PUBLIC_KEY="<publicKey>" VAPID_PRIVATE_KEY="<privateKey>" VAPID_SUBJECT="mailto:<seu-email>"
flyctl secrets list -a mestral-rpg          # SÓ os nomes
flyctl logs -a mestral-rpg | grep -E "push\.|config_warning"
```

- `VAPID_PUBLIC_KEY` (base64url, 87 chars), `VAPID_PRIVATE_KEY` (base64url, 43 chars), `VAPID_SUBJECT` (`mailto:<e-mail>` ou `https://…`).
- **Não copie `***`** — é máscara de doc; `*` literal reprova `invalid_private_key` e desliga o recurso.
- Alternativa sem histórico do shell: `flyctl secrets set -a mestral-rpg --stage VAPID_PUBLIC_KEY` (depois `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`) + `flyctl secrets deploy -a mestral-rpg`.
- Conferência: `GET /api/push/status` autenticado → `configurado:true` e `vapidPublicKey` preenchida; em Sua conta → Notificações o bloco não mostra «As notificações estão indisponíveis no momento».

## 5 · `git status` e fechamento

- `git status --short --branch` antes de commitar a evidência: `## main...origin/main` (árvore limpa; os arquivos do PT-15/PT-16 que apareceram sujos durante a rodada não foram commitados por este card).
- Este arquivo foi commitado e empurrado em seguida (fast-forward, sem force).
- **Estado do card:** `kanban_block(kind='needs_input')` — push feito, v16 no ar e smokes leves ok, mas **CI `e2e` vermelho** por regressões da rodada (grupos A–E da §1.4) + `main` em movimento (fases 5c/6 do catálogo e reviews em paralelo). Decisão pendente do dono/orquestrador: (1) abrir cards de correção para A–E e redeployar depois, mantendo a v16; ou (2) voltar a produção para a **v14** (`deployment-01MB7EG48Y2WN3MMTDTNWBDS20`, último CI verde) enquanto as correções não saem.

## SOURCES

- `evidencia\pos-fase-b\deploy-ib-pt.md` → formato do registro anterior (DEP-IBPT, release v14).
- `app\docs\operacao\push-vapid.md` → checklist do dono (VAPID), diagnóstico e desligamento.
- `app\server\src\catalog-i18n.js` → `validateManifest` (`bytes`/`sha256` do arquivo lido do disco) e `loadCatalogOverlay`.
- `app\server\src\catalog.js` → `loadCatalog` (CATALOG_CORRUPT quando o snapshot não confere com `catalog\manifest.json`).
- `.gitattributes` → `app/server/catalog/*.json` e `app/server/catalog/pt-BR/*.json` em `eol=lf` (parte fixa dos bytes do snapshot e do overlay).
- `.github\workflows\ci.yml` → jobs `test-server` (inclui `Lint de invariantes i18n`), `test-web`, `e2e` (agora `timeout-minutes: 45`).
- `app\server\migrations\016-push.sql` · `017-sessions-user-agent.sql` → migrações aplicadas no boot da v16 (health `schemaVersion` 017).
- `app\server\src\routes\catalog.route.js` · `sessions-auth.route.js` · `push.route.js` → rotas exercitadas no smoke.
- Scratch dos smokes (fora do repo): `C:\Users\jonna\AppData\Local\hermes\profiles\technical-architect\cache\scratch\smoke-r3.mjs`, `smoke-r3-ui.mjs`, `smoke-r3-prod.mjs` (saídas `.out` na mesma pasta).
