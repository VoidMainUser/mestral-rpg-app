# R-PU4 · Revisão do PU4 — backend do Web Push (`016-push.sql`, rotas `/api/push/*`, envio VAPID, contrato pós-FIX-PU1)

- **Card:** R-PU4 (`t_7e34a67a`; DESTINO `app\docs\fase-b\revisao-pu4-push-backend.md`) · **Data:** 01/01/2027 (BRT).
- **HEAD revisado:** `f57f062` (início do card `760bf5a`; o HEAD andou por **19 commits** de outros cards — `933ec02` a11y, `5f7cf17` FIX-PU1b (UX do boot que re-assina), `83cdd06` R-PU2, `e3e2815` R-SES2, `f57f062` R22 — e **nenhum tocou `app/server`**: `git diff 760bf5a..f57f062 --stat -- app/server` = **vazio**).
- **Commit do PU4:** `ee76718` (`ee76718116ae0967f44ed5343ad42634888dbd45`, pai `6db960c`, 01/01/2027 00:35:23 −0300) — `feat(server): Web Push (subscriptions, envio VAPID, preferencias)`, **+2739/−46 em 28 arquivos**. Entre `ee76718` e `f57f062` só **5** dos arquivos que o PU4 tocou mudaram, todos pelo **SES4** (`4f4cf9a`): `contrato-api.md` (+61/−3, §12), `auth.route.js` (+24/−5, só `ua` nos `createSession`), `invites.route.js` (+5/−1, só `ua`), `contrato-rotas.test.js` (+13/−7, 93→96 rotas), `migrations.test.js` (+68/−12, 016→017). **O código do PU4 está intacto no HEAD:** `git diff ee76718..f57f062 --stat -- app/server/src/push.js app/server/src/routes/push.route.js app/server/src/config.js app/server/src/app.js app/server/src/housekeeping.js app/server/src/write-limit.js app/server/src/ws.js app/server/migrations/016-push.sql app/server/test/push.test.js app/docs/operacao/push-vapid.md` = **vazio**.
- **Método:** leitura do diff completo de `ee76718` em `app\server\` (código + testes + docs), do contrato (`app\docs\fase-b\contrato-api.md` §11), do contrato final do PU1 (`c830403` → `ux\26-push\02-analysis\01-onde-vive-ia-e-mapa-telas.md` §4/§6 e `09-handoff-pu2-pu3-pu4-pu5.md`) e do `web-push@4.0.0` em `app\node_modules\web-push\src` (validação de VAPID e opções de `sendNotification`). `cd app\server && npm test` no HEAD: **35 arquivos · 311/311** (11,0 s). Para conferir os números do próprio PU4, **cópia isolada de `ee76718`** (`git -c core.autocrlf=false archive ee76718 app` + junções em `node_modules`) em `…\profiles\reviewer\cache\scratch\r-pu4`: **33 arquivos · 269 testes**, todas as suítes do PU4 verdes — 4 falhas fora do PU4 (overlay pt-BR de outro card; §4). Nada do produto foi alterado; `web\` do original não lido; sem `kanban_create`; commit local, sem push.

---

## 1 · Veredito do PU4: **AJUSTES**

**0 Bloqueadores · 4 Atritos · 7 Polimentos.**

O contrato pós-FIX-PU1 **está de fato implementado no código** (não é mais a leitura antiga): a migração tem `DEFAULT 0` (`016-push.sql:31-33`), `GET /api/push/status` devolve `prefs: null` sem linha (`push.route.js:129` → `push.js:230-236`), o despachante trata linha ausente como **nenhum tipo ligado** (`push.js:239-241`, `:392-393`), `aparelhos.total` conta só ativas e `itens[]` traz `revogado` (`push.js:150-173`), o `POST /api/push/subscriptions` é estrito e **não grava prefs** (`push.route.js:104-108`, `:137-155`), o payload de `convites` leva `data.inviteId` (`push.js:89-101`), o logout aceita `{ pushId? }` e revoga na mesma requisição sempre **204** (`auth.route.js:138-145`, `:398-416`), o VAPID vem de env e ausente/inválido **desliga** sem derrubar o boot (`config.js:194-206`), 404/410 **apaga** a assinatura sem retry em 5xx/rede (`push.js:362-389`) e nenhum log carrega endpoint, `p256dh`, `auth` ou chave (`push.js:319-325`; teste `push.test.js:1041-1058`). Todos os 269 testes (33 arquivos) são de stub/unit — nada sai de verdade.

**O que faz o veredito ser AJUSTES** (nada bloqueia a continuação do PU5, mas precisa de correção curta):
1. **`push-vapid.md:30`** — o comando do dono tem `VAPID_PRIVATE_KEY="*<privateKey>"` (asterisco literal sobrando): se copiado ao pé da letra o recurso fica **desligado** com os 3 secrets gravados (REV30-01).
2. **`contrato-api.md:563`** — o bullet do `DELETE` ainda diz «a UI não distingue», contradizendo o próprio §11.1 pós-REV24-04 (`:560`, `:608`) (REV30-02).
3. **`push.js:305,395-406`** — o `Map` de dedupe de `vez` nunca é podado (cresce para sempre) (REV30-03).
4. **Sem teto de assinaturas por usuário** (`push.js:180-197`; `push.route.js:137-155`): linhas ativas nunca expurgadas e `status.itens` devolve todas (REV30-04).

**Também correto (conferido no código, não só na evidência):**
- **Migração 016** idempotente pelo runner (`db.js:44-52`: transação por arquivo + `schema_migrations`), aditiva, `endpoint UNIQUE`, índice por `user_id`, FK `ON DELETE CASCADE`, `DEFAULT 0` + `CHECK (0,1)` (teste `migrations.test.js:382-450`).
- **Rotas:** todas `requireAuth` (`push.route.js:124,139,161,173,186`), id alheio/inexistente → `404 not_found` nunca `403` (`:179-181`, `push.js:200-212`), `revoke-others` só mexe em `user_id` do chamador (`push.js:214-226`), `status` não devolve `endpoint`/`p256dh`/`auth` (`push.js:150-166`), `Origin` das escritas é o hook global (`app.js:255-259`), família sensível `push` em `write-limit.js:68` (120/min por usuário + balde geral 300/min + IP 600/min).
- **SSRF:** `endpoint` só `https`, porta padrão, sem credenciais, host de sufixo permitido por padrão e nunca IP literal/`localhost`/`.local`/`.internal` (`push.route.js:50-69`); `p256dh` 65 bytes com prefixo `0x04`, `auth` 16 bytes (`:34-40,82-93`).
- **Envio:** `configured=false` sem VAPID (ou transporte nulo) e `schedule` sai sem enviar (`push.js:293,416-420`); `webpush.setVapidDetails` só é chamado com config já validada (`push.js:265-281`; a validação do `web-push` é a mesma — 65/32 bytes base64url, `vapid-helper.js:89-139`); `TTL`/`urgency:normal`/`timeout:5000` aceitos pela lib (`web-push-lib.js:118-124,159-221`); 404/410 por resposta **ou** por `WebPushError` apaga a linha (`push.js:362-366,376-380`); 5xx/429/rede descartam sem retry; limiter 20/min por usuário (`push.js:295-304,401-405`); 1 push por assinatura ativa (`:399,409-412`); dedupe de `vez` por `(combate, rodada, combatente, usuário)` em 30 s (`:395-398,406,493`); opt-out em `PUSH_VEZ_DEDUPE_SECONDS=0` (`:298`).
- **Destinatário:** ≠ ator, membro da campanha, offline pelo `presenceSnapshot` do hub WS (`push.js:344-356`; `ws.js:208-218,661`), ≥1 assinatura ativa, tipo ligado nas prefs (`:392-393`).
- **Gatilhos:** convite aceito em `accept` (`invites.route.js:547-556`) e `join` (`join.route.js:118-126`, `alreadyMember` não notifica); combate em `created`/`from-sheets`/`advance`/`skip-turn` (`combat.route.js:168-170,254,371,870,939`) — retry idempotente por `requestId` **retorna antes** do `notifyTurn` em `advance` (`:834-841`) e `skip-turn` (`:888-897`); sessão em `POST`/`PATCH` só quando há criação/atualização (`sessions.route.js:110-115,152-157`; retry de `POST` sai antes, `:79-84`).
- **Logout:** `pushId` de outro usuário/inexistente ignorado, corpo inválido = 204 (nada revogado), sem corpo = comportamento antigo (`auth.route.js:398-416`); o `pushId` usa o mesmo formato do `id` do `POST` (regex `[A-Za-z0-9._-]{1,64}`, `auth.route.js:138-145`, idem `keep` em `push.route.js:110-118`).
- **Housekeeping:** só apaga linhas com `revoked_at <= now − PUSH_RETENTION_DAYS` (`housekeeping.js:34-43,167-178`); ativa e revogada recente ficam (teste `push.test.js:1160-1197`).
- **`contrato-api.md` §11** bate com o código em rotas, campos, erros, env e REV24 (tabela `:608-611`), exceto REV30-02/07/10.

---

## 2 · Achados `REV30-xx`

### REV30-01 · Atrito · dono: ops (checklist do dono) + backend (doc)
**Onde:** `app\docs\operacao\push-vapid.md:30` (e `:14`).
**O que:** o comando da Opção A está `… VAPID_PRIVATE_KEY="***" VAPID_SUBJECT="mailto:<seu-email>"` — há um `*` literal antes do placeholder, **dentro do bloco de código** (não é negrito). Copiado ao pé da letra o valor gravado começa com `*`, `base64UrlBytes` (`config.js:38-44`, regex `^[A-Za-z0-9_-]+$`) reprova → `invalid_private_key` → `pushEnabled=false` (`config.js:198-206`) → `configurado:false` e o recurso fica **desligado com os 3 secrets aparentemente gravados**, exatamente o sintoma que o checklist tenta evitar. O `:14` tem ainda «configuração parcial _pairada_».
**Correção mínima:** `VAPID_PRIVATE_KEY="***"`; trocar «pairada» por «pareada»; `grep -n '"\*' app\docs\operacao\push-vapid.md` → 0.

### REV30-02 · Atrito · dono: backend (contrato)
**Onde:** `app\docs\fase-b\contrato-api.md:563` (× `:560`, `:608`, `:609`).
**O que:** o bullet do `DELETE` continua «**a linha fica; a UI não distingue**» — sobra da 1ª versão, em contradição direta com `:560` (REV24-04: `itens[].revogado`, `total` = ativas, id fora = ausente) e com `:608-609`. O contrato é normativo para o cliente (PU5): quem lê só `:563` conclui que revogado e ausente são iguais.
**Correção mínima:** «`DELETE` marca `revoked_at`: a linha fica como revogada (`revogado:true`, retida `PUSH_RETENTION_DAYS` = 7 dias; depois vira ausente) — a UI distingue pelo flag».

### REV30-03 · Atrito · dono: backend
**Onde:** `app\server\src\push.js:305` (`const vezDedupe = new Map()`), `:395-398` (leitura), `:406` (`vezDedupe.set(dedupeKey, current + vezDedupeMs)`).
**O que:** cada `vez` entregue cria a chave `vez:${combat.id}:${round}:${combatantId}:${userId}` e ela **nunca é removida** — não há `delete` nem varredura (o limitador ao lado poda em `ratelimit.js:25-38`; este `Map` não). Em processo de longa duração (1 máquina Fly, uptime de semanas) acumula 1 entrada por (combate, rodada, combatente, usuário) para sempre: vazamento de memória sem teto (pequeno por entrada, mas monotônico).
**Correção mínima:** apagar no acesso quando expirada (`if (until <= current) vezDedupe.delete(key)`) e uma varredura preguiçosa no padrão do `ratelimit.js` (`maybePrune`), ou um teto de tamanho.

### REV30-04 · Atrito · dono: backend
**Onde:** `app\server\src\push.js:180-197` (`upsertSubscription`), `:150-166` (`listDevices`), `app\server\src\routes\push.route.js:137-155`.
**O que:** **não há teto de assinaturas por usuário**. Qualquer usuário autenticado pode inserir endpoints únicos (o que basta é `https` de host permitido com path livre: `https://fcm.googleapis.com/fcm/send/x1`, `x2`… — `push.route.js:50-69`) a 120/min (`write-limit.js:68`); linha **ativa nunca é expurgada** (o housekeeping só apaga revogadas, `housekeeping.js:34-43`); `GET /api/push/status` devolve **todas** em `aparelhos.itens` (`push.js:150-166`, sem paginação); e cada evento dispara um POST por assinatura ativa (`push.js:409-412`) — o teto de 20/min é por **evento/usuário**, não por assinatura, então N assinaturas = N POSTs por evento. É DoS de armazenamento/amplificação de saída por usuário autenticado.
**Correção mínima:** teto por usuário (ex.: 20 assinaturas ativas; excedente → `409 limit_reached` ou revogar a mais antiga), e limitar/paginar `itens`.

### REV30-05 · Polimento · dono: backend (build)
**Onde:** `app\server\package.json:25`.
**O que:** `"web-push": "^4.0.0"` — todas as outras deps de runtime são pinadas exatas (`5.12.10`, `4.6.7`, `13.2.0`, `8.23.4`…). `npm ci` usa o lock (4.0.0), mas `npm install`/renovação pode trazer um 4.x mais novo que o testado.
**Correção mínima:** `"web-push": "4.0.0"`.

### REV30-06 · Polimento · dono: backend (comentários)
**Onde:** `app\server\src\push.js:29-31`; `app\server\migrations\016-push.sql:11-12`; `app\server\src\push.js:228-229`.
**O que:** (a) os dois primeiros dizem que as prefs nascem do `PUT /api/push/prefs` **ou** das «`prefs` iniciais do `POST /api/push/subscriptions`» — o `POST` é `strictObject` sem `prefs` desde o FIX-PU1 (`push.route.js:104-108`; mandar `prefs` → 400, teste `push.test.js:573-583`); (b) `push.js:228-229` cita `prefsDefinidas:false`, campo que não existe mais (`push.route.js:126-133` devolve `configurado, vapidPublicKey, prefs, aparelhos`).
**Correção mínima:** «as prefs nascem do `PUT /api/push/prefs`» e remover `prefsDefinidas`. Na 016 é só comentário — se a convenção de não reescrever migração entregue pesar, corrija `push.js` e anote na evidência.

### REV30-07 · Polimento · dono: backend (contrato)
**Onde:** `app\docs\fase-b\contrato-api.md:552` (linha do `GET /api/push/status`).
**O que:** lista `429` como erro, mas **GET não passa por limitador nenhum**: `checkWrite` só age em `isApiWrite` (`write-limit.js:36-41,156-157`) e o layering por IP só cobre escritas e sondas (`:43-46`); o próprio contrato diz isso em `:634` («`GET` não passa por `checkWrite`»). O `429` não é alcançável nesta rota.
**Correção mínima:** tirar `429` da linha do `GET` (ou, se quiser limite de leitura, documentar um limitador próprio).

### REV30-08 · Polimento · dono: backend (teste)
**Onde:** `app\server\test\push.test.js:1133` (e asserção em `:1150-1151`).
**O que:** o título diz «… corpo invalido -> **400** sem revogar nada», mas o teste afirma `204` (`expect(bad.statusCode).toBe(204)`), que é o contrato (`contrato-api.md:566` «Sempre `204`»). Só o nome está errado.
**Correção mínima:** «corpo invalido -> 204 sem revogar nada».

### REV30-09 · Polimento · dono: backend (READMEs)
**Onde:** `README.md:218` («**88 rotas HTTP**»), `app\README.md:108` («88 rotas»).
**O que:** o PU4 alterou nesses dois arquivos as contagens de teste e migração (`README.md:42,94,219,271`; `app\README.md:39,80,109,111`) e deixou a contagem de rotas defasada: o mesmo arquivo diz 93 rotas em `README.md:94`/`app\README.md:109` e 88 em `:218`/`:108`; no HEAD são 96 (93 + 3 do SES4). Mínimo: alinhar nos dois.
**Correção mínima:** 96 (ou «93 + 3 do §12») nas duas linhas.

### REV30-10 · Polimento · dono: backend (contrato)
**Onde:** `app\docs\fase-b\contrato-api.md:566`; `app\server\src\routes\auth.route.js:412-414`.
**O que:** o contrato diz que o logout revoga a assinatura «**antes** de revogar a sessão»; o código chama `revokeSession` primeiro (`:413`) e `revokeSubscription` depois (`:414`), usando o `user` resolvido antes (`:412`). Comportamento idêntico (mesma requisição, sempre 204) — é só redação.
**Correção mínima:** «na mesma requisição (o usuário é resolvido antes de a sessão ser revogada)» ou inverter as duas linhas.

### REV30-11 · Polimento · dono: backend
**Onde:** `app\server\src\push.js:448` (`inviteId: inviteId ?? ''`) × `:93,:99` (`tag: \`convite-${inviteId}\``, `data.inviteId: inviteId ?? null`).
**O que:** com `inviteId` ausente o `?? ''` da chamada vence antes do `?? null` do builder → `tag: 'convite-'` e `data.inviteId: ''`. Hoje os dois chamadores sempre mandam `invite.id` (`invites.route.js:547-553`, `join.route.js:119-125`), então é aresta morta — mas o builder promete `null` (REV24-02, `contrato-api.md:578`).
**Correção mínima:** `inviteId: inviteId ?? null` em `:448`.

### REV30-12 · Polimento · dono: backend (teste)
**Onde:** `app\server\src\config.js:213-219` (`PUSH_ALLOWED_HOSTS`), `app\server\src\routes\push.route.js:42-45` (`hostAllowed`); `contrato-api.md:585`.
**O que:** o override `PUSH_ALLOWED_HOSTS` não tem teste: a suíte exercita só a lista padrão (host fora → 400). O caminho `*` e uma lista custom nunca rodam — `hostAllowed` e o parse do env ficam sem prova.
**Correção mínima:** 2 casos em `push.test.js` (env `PUSH_ALLOWED_HOSTS=meu.push.example` aceita `https://a.meu.push.example/x` e continua recusando `fcm`; `*` aceita host fora da lista padrão mas ainda recusa `http`, IP literal e `localhost`).

---

## 3 · Foco — conferência item a item do card

### 3.1 · Migração `016-push.sql` (idempotente; `DEFAULT 0`?)
- `CREATE TABLE push_subscriptions` / `notification_prefs` + índice (`016-push.sql:17-35`); `endpoint TEXT NOT NULL UNIQUE` (`:20`); FK `ON DELETE CASCADE` (`:19,30`); `convites/vez/sessao INTEGER NOT NULL DEFAULT 0 CHECK IN (0,1)` (`:31-33`) — **`DEFAULT 0` confirmado** (o R-PU1b, `ux\23-revisoes\R20b-PU1-fix.md:66`, dizia que `ee76718` ainda tinha `DEFAULT 1`/prefs sempre presente: **leitura antiga** — `ee76718` (00:35) já é pós-FIX-PU1, anterior até ao commit da UX `c830403` (00:41); `git diff ee76718..f57f062` nesses arquivos é vazio e `grep "DEFAULT 1"` nos dois arquivos = 0).
- Idempotência: o runner roda cada arquivo numa transação e registra em `schema_migrations` (`db.js:44-52`); `migrate` de novo é no-op (teste `migrations.test.js:450-452`). Aditiva: nenhuma tabela herdada é tocada (o 016 só cria 2 tabelas + 1 índice).
- Cobertura: `migrations.test.js:382-450` (016 sobre banco migrado até 015 com usuários: tabelas, índice, `endpoint` único, defaults/CHECK, `DELETE FROM users` em cascata, `integrity_check`/`foreign_key_check`).
- No HEAD já existe `017-sessions-user-agent.sql` (SES4) — a 016 segue intacta.

### 3.2 · Rotas `/api/push/*` × contrato atual
| Rota | Código | Contrato pós-FIX-PU1 | Confere? |
|---|---|---|---|
| `GET /api/push/status` | `push.route.js:124-135` | `{ configurado, vapidPublicKey, prefs: …\|null, aparelhos: { total, itens: [{ id, criadoEm, ultimoUsoEm, revogado }] } }` | ✔ — `prefs` = `getPrefs()` → `null` sem linha (`push.js:230-236`); `total` = `countActiveDevices` (`:168-173`); `itens` = todas com `revogado:boolean` (`:150-166`); `vapidPublicKey` só quando `configured`; sem endpoint/chaves. `429` da linha do contrato é inexistente (REV30-07) |
| `POST /api/push/subscriptions` | `:137-155` | `{ endpoint, expirationTime?, keys }` estrito; 201/200 `{ id }`; **não grava prefs** | ✔ — `subscriptionSchema` estrito sem `prefs` (`:104-108`); `upsertSubscription` só toca `push_subscriptions` (`push.js:180-197`); `prefs` no corpo → 400 (teste `:573-583`) |
| `POST /api/push/subscriptions/revoke-others` | `:159-169` | `{ keep?: string\|null }` → `200 { revogadas }` | ✔ — `keep` regex/limite (`:110-118`); só `user_id` do chamador (`push.js:214-226`) |
| `DELETE /api/push/subscriptions/:id` | `:171-183` | `204` idempotente; `404` p/ inexistente ou de outro usuário | ✔ — `:179-181`; já revogada → 204 (`push.js:205-211`) |
| `PUT /api/push/prefs` | `:185-195` | `{ convites, vez, sessao }` 3 booleanos → `200 { prefs }` | ✔ — `prefsSchema` estrito (`:95-99`); upsert (`push.js:243-260`) |

- **Ownership/IDOR:** `DELETE` alheio → `404` (nunca 403), `revoke-others` só escopo próprio, `status` sem segredos de entrega; `push.route.js:198-200` ainda falha cedo se os 3 tipos do contrato divergirem das chaves das prefs. Único ponto de produto a registrar (documentado no contrato `:562`): `endpoint` já existente **muda de dono** no re-POST — é capability (quem tem o endpoint é o navegador), sem leitura cruzada; aceito.
- **Rate limit:** escrita `/api/push/*` na família sensível (`write-limit.js:66-68`, 120/min/usuário) + balde geral (300/min) + IP (600/min no `onRequest`, `app.js:266-275`). Leitura não é limitada (REV30-07).
- **CSRF:** `MUTATING_METHODS` + `/api` no hook global (`app.js:255-259`) — vale para as 4 escritas.

### 3.3 · Envio VAPID
- Chaves por env/secret (`config.js:194-199`), formato validado (`:38-61`: pública 65 bytes `0x04`, privada 32 bytes, subject `mailto:` com `@` ou `https://`); `pushEnabled = vapidIssue === null` (`:202`); **ausente → desligado** sem warning de valor (`pushConfigWarning` só quando há config parcial inválida, `:205-206`; boot loga `push.disabled`/`config_warning` com `issue` só, `app.js:411-416`); nada derruba o boot (o `setVapidDetails` do `web-push` só revalida formato/tamanho — `vapid-helper.js:89-139` — e a config já passou).
- Transporte real com `TTL: config.pushTtlSeconds`, `urgency:'normal'`, `timeout:5000` (`push.js:269-279`) — opções aceitas pelo `web-push@4.0.0` (`web-push-lib.js:118-124,159-221`); transporte injetável em `buildApp({ pushTransport })` (`app.js:396-404`) e os testes usam stub (`test/push.test.js:25-41`).
- **404/410 apaga** a linha (resposta ou exceção) e loga `push.subscription_removed` (`push.js:362-366,376-380`); **429/5xx/rede** → `push.failed`, sem retry (`:372-374,382-387`); sucesso atualiza `last_seen_at` (`:367-370`).
- **Nada de logar chave:** os campos de log são só `subscription_id`, `tipo`, `status`, `outcome`, `err.name` (e `user_id`/`issue`) (`push.js:319-325,330,364,369,373,384`); teste com dump completo dos logs (`push.test.js:1041-1058`) e teste do `config_warning` sem o valor (`:1063-1084`).
- **Limiter/dedupe:** 20/min por usuário (`config.js:208`, `push.js:295-304,401-405`); dedupe de `vez` em 30 s (`:298,395-398,406,493`) — memória sem poda em REV30-03.
- **Desligado:** `schedule` curto-circuita e loga `push.disabled` uma vez (`push.js:327-331,416-420`); `/status` → `configurado:false, vapidPublicKey:null` (teste `:269-279`); `POST /subscriptions` e `PUT /prefs` seguem aceitos e nada é enviado (teste `:281-305`).

### 3.4 · `inviteId` no payload do convite
`buildConviteNotification` monta `tag: convite-${inviteId}` e `data: { url, tipo:'convites', campanhaId, inviteId }` (`push.js:89-101`); `notifyInviteAccepted` repassa `inviteId` (`:435-456`); `accept` usa `invite.createdBy`/`invite.id` (`invites.route.js:547-553`; o `INVITE_SELECT` ganhou `i.created_by AS createdBy`, `:68`); `join` captura o convite **dentro** da transação só quando consome de fato (`join.route.js:96`), não notifica em `alreadyMember` (`:118`). Destinatário = criador do convite, revalidado por `eligibleRecipients` (membro/online/≠ator, `push.js:344-356`). Asserido nos dois caminhos (`push.test.js:796-869`). Aresta de `inviteId` vazio em REV30-11.

### 3.5 · Logout com `{ pushId }`
`logoutSchema` estrito (`auth.route.js:138-145`); corpo ausente/vazio → `204` como antes; corpo inválido → `parseBody` devolve `null` → `pushId=null` → `204` sem revogar nada; `pushId` alheio/inexistente → `revokeSubscription` devolve `'not_found'` e é ignorado (`push.js:200-212`); mesmo `user` antes de revogar a sessão (`auth.route.js:412-414`). Testes: revoga na mesma requisição + sessão morta (`push.test.js:1103-1120`), sem corpo intacto (`:1122-1131`), alheio ignorado e corpo inválido = 204 (`:1133-1157`, título errado em REV30-08).

### 3.6 · Contrato (`contrato-api.md` §11)
§11.1–§11.5 coerentes com o código (rotas, campos, erros, migração, env, tabela REV24). Três pontos de redação/coerência: REV30-02 (`:563`), REV30-07 (`:552`), REV30-10 (`:566`). Contagem do topo (`:4`: 96 = 75+1+12+5+3) e `contrato-rotas.test.js:135` (96) conferem; as 5 rotas push estão na lista (`contrato-rotas.test.js:124-128`).

### 3.7 · Testes (stub) e cobertura
- **Números:** no HEAD `npm test` → **35 arquivos · 311/311** (11,0 s). Cópia isolada de `ee76718` → **33 arquivos · 269 testes** (bate com a evidência); no PU4: `push.test.js` **32/32**, `migrations.test.js` 6/6, `contrato-rotas.test.js` 2/2, `auth-security.test.js` 7/7. As 4 falhas da cópia isolada estão em §4 (não são do PU4).
- **`push.test.js`** (32): texto/copy + limites/fallbacks (`:124-193`), pedido montado pelo `web-push.generateRequestDetails` sem rede (`:195-231`), boot com VAPID/chave malformada (`:234-249`, `:1063-1084`), desligado (`:269-305`), 401 nas 5 rotas (`:333-341`), 14 payloads inválidos + `prefs` extra→400 (`:358-384`, `:573-583`), upsert/ownership/revoke-others (`:386-519`), REV24-01/04 (`:543-635`), despacho de sessão/convite/vez + online/presence/revogada/dedupe/skip-turn (`:638-943`), 404/410/503/rede (`:945-1016`), limiter (`:1018-1039`), logs (`:1041-1058`), REV24-03 (`:1088-1157`), housekeeping (`:1159-1197`). Não é tautológico: usa a app real (`createTestContext`), `db` real e um stub de transporte que grava chamadas (`:25-41`).
- **Lacunas:** `PUSH_ALLOWED_HOSTS` sem teste (REV30-12); título errado em REV30-08; entrega real nunca é exercitada (por construção; §4).

---

## 4 · HEAD, números e o que não verifiquei

- **HEAD revisado:** `f57f062` (início `760bf5a`; 19 commits de outros cards, nenhum em `app/server`; depois dele só `aac6141`, outro card, só `ux\23-revisoes\R20c-PU2-push-ui.md`). **Commit desta revisão:** `89108fa` — `docs(review): revisao do PU4 (push backend)`, **local, sem push**, por cima de `aac6141`; só este arquivo. **PU4:** `ee76718` (pai `6db960c`), +2739/−46 em 28 arquivos; `git diff ee76718..f57f062` nos arquivos do PU4 (`push.js`, `push.route.js`, `config.js`, `app.js`, `housekeeping.js`, `write-limit.js`, `ws.js`, `016-push.sql`, `push.test.js`, `push-vapid.md`) = **vazio**; os 5 arquivos que andaram (SES4) conferidos um a um — nada do PU4 foi desfeito (logout `{pushId}` continua em `auth.route.js:398-416`, `notifyInviteAccepted` em `invites.route.js:547-556`).
- **Números:** HEAD **35 arquivos · 311/311** (11,0 s); cópia isolada de `ee76718`: **33 arquivos · 269 testes**, PU4 100% (32 + 6 + 2 + 7); **4 falhas fora do PU4** na cópia isolada (`catalog-i18n` 2 + `i18n-lint` 2): o `manifest.pt-BR.json` de `ee76718` aponta `sha256 0371f2fe…` e o blob commitado de `catalog.pt-BR.json` é `036614a4…` — estado do card de tradução PT-BR (arquivos não tocados pelo PU4; a árvore de trabalho do repo, com o overlay atual, passa 311/311). Não é defeito do PU4.
- **Não verifiquei:** envio real a serviço de push (FCM/APNs/Mozilla/WNS) — exige aparelho/navegador com permissão e VAPID de produção; o `web-push` foi exercitado até a montagem do pedido (`generateRequestDetails`) e o transporte real só até `setVapidDetails`, como na evidência; chaves/secret em produção (`fly secrets`) e rotação; comportamento com `PUSH_ALLOWED_HOSTS` custom/`*` (sem teste, REV30-12); carga/concorrência real do limiter por usuário e do dedupe além dos casos unitários; cliente/UI do push (PU5, outro card); leitura do `web\` do original (proibida) — nada do PU4 o toca; e2e/smoke completos.

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pu4-push-backend.md
 -> :1-35 migração; :37-53 rotas; :55-65 envio; :67-82 testes; :91-100 REV24; :104-107 limites
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\migrations\016-push.sql
 -> :10-12 comentário (REV30-06); :17-35 tabelas (:20 UNIQUE; :31-33 DEFAULT 0)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\push.route.js
 -> :50-69 endpointProblem; :82-108 schemas (:104-108 strict sem prefs); :124-135 status; :137-155 POST; :159-169 revoke-others; :171-183 DELETE; :185-195 PUT prefs; :198-200 sanidade PUSH_TYPES
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\push.js
 -> :28-33 PUSH_NO_PREFS (comentário REV30-06); :89-129 builders (:99 inviteId ?? null; :93 tag); :133-173 queries (:150-166 listDevices; :168-173 count); :180-226 mutações (upsert/revoke/revoke-others); :228-260 prefs (:229 prefsDefinidas — REV30-06; :239-241 effectivePrefs); :265-281 transporte; :285-307 notifier (:305 vezDedupe — REV30-03); :319-331 log; :344-356 eligibleRecipients; :358-389 sendOne (:362-366,376-380 404/410); :391-414 deliver (:395-406 dedupe — REV30-03); :416-433 schedule; :435-456 notifyInviteAccepted (:448 — REV30-11); :458-498 notifyCombatTurn; :500-526 notifySessionSaved
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\config.js
 -> :38-44 base64UrlBytes; :48-61 vapidProblem; :194-206 VAPID/pushEnabled/pushConfigWarning; :207-219 opcionais e PUSH_ALLOWED_HOSTS (:213-219 — REV30-12)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\app.js
 -> :14 import; :255-259 Origin; :266-275 limiter por IP; :396-416 pushNotifier (transporte/decorate/logs de boot); :427 ctx.pushNotifier
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\housekeeping.js
 -> :33-43 purgePushSubscriptions; :167-178 runHousekeeping
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\write-limit.js
 -> :36-41 isApiWrite; :43-46 isProbeRead; :51-70 sensitiveFamily (:68 push); :156-169 checkWrite
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\ratelimit.js
 -> :25-38 maybePrune/pruneExpired (padrão de poda que falta em vezDedupe)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\ws.js
 -> :208-218 presenceSnapshot; :659-661 export
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\auth.route.js
 -> :138-145 logoutSchema; :398-416 logout com { pushId } (:412-414 ordem — REV30-10)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\invites.route.js
 -> :68 createdBy no INVITE_SELECT; :547-556 notifyInviteAccepted
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\join.route.js
 -> :24-37 findValidInvite (createdBy); :63-103 transação (:96 pushInfo); :118-126 notifyInviteAccepted (guard alreadyMember)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\combat.route.js
 -> :168-170 notifyTurn; :254 (POST /combat); :371 (from-sheets); :834-841 e :870 (advance, retry retorna antes); :888-897 e :939 (skip-turn)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\sessions.route.js
 -> :79-84 retry idempotente sai antes; :110-115 notify created; :152-157 notify updated
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\db.js
 -> :44-52 migrate (transação por arquivo + schema_migrations; idempotência da 016)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\push.test.js
 -> :25-41 stub de transporte; :123-231 texto/copy + generateRequestDetails; :234-305 VAPID boot/desligado; :309-519 rotas/validação/ownership; :521-635 REV24-01/04; :638-943 despacho; :945-1058 falhas/limiter/logs (:1041-1058); :1063-1084 config inválida; :1088-1157 REV24-03 (:1133 título — REV30-08); :1159-1197 housekeeping
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\migrations.test.js
 -> :382-450 caso 016 (cascade, UNIQUE, defaults, no-op)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\contrato-rotas.test.js
 -> :124-128 as 5 rotas push; :135 describe 96 rotas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\contrato-api.md
 -> :4 contagem 96; :552 GET status com 429 (REV30-07); :560 aparelhos REV24-04; :563 DELETE «a UI não distingue» (REV30-02); :566 logout antes da sessão (REV30-10); :578 payload com data.inviteId; :608-611 tabela REV24; :585 PUSH_ALLOWED_HOSTS (REV30-12); :634 GET não passa por checkWrite
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\operacao\push-vapid.md
 -> :14 «pairada»; :30 VAPID_PRIVATE_KEY="***" (REV30-01)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\package.json
 -> :25 "web-push": "^4.0.0" (REV30-05)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\README.md · app\README.md
 -> README.md:42,94,218,219; app\README.md:39,80,108,109 (contagens; :218/:108 = 88 rotas — REV30-09)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R20b-PU1-fix.md
 -> :66 nota de que ee76718 teria DEFAULT 1/prefs sempre presente (leitura antiga — confirmado no código)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\26-push\02-analysis\01-onde-vive-ia-e-mapa-telas.md
 -> §4 rotas (prefs|null, itens[].revogado, total ativas, POST sem prefs, logout {pushId}); §6 prefs (DEFAULT 0)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\26-push\02-analysis\09-handoff-pu2-pu3-pu4-pu5.md
 -> delta do logout (auth.route.js:398); prefs:null; algoritmo do boot (R-PU1b-01, 5f7cf17 — sem mudança no backend)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\node_modules\web-push\src\vapid-helper.js · web-push-lib.js
 -> vapid-helper.js:89-139 validação (65/32 bytes); web-push-lib.js:118-124,159-221 opções TTL/urgency/timeout
C:\Users\jonna\AppData\Local\hermes\profiles\reviewer\cache\scratch\r-pu4\
 -> cópia isolada de ee76718 (git archive + junções node_modules): 33 arquivos · 269 testes; PU4 100% verdes
```
