# Evidência — PU4 · Backend do Web Push (subscriptions, envio VAPID, preferências, limpeza 404/410)

**Card:** PU4 (`t_7df68e5c`) · **Data:** 01/01/2027
**Fonte:** `ux\26-push\02-analysis\01-onde-vive-ia-e-mapa-telas.md` §4, `03-copy-pt-br.md` §3, `09-handoff-pu2-pu3-pu4-pu5.md` §3–§4 + aviso do orchestrator (**R-PU1 = AJUSTES, REV24-01/-02/-04** — tratado em §6).
**DESTINO editado:** `app\server\migrations\016-push.sql` (novo), `app\server\src\push.js` (novo), `app\server\src\routes\push.route.js` (novo), `app\server\src\config.js`, `app\server\src\app.js`, `app\server\src\ws.js` (só expõe `presenceSnapshot` no hub), `app\server\src\write-limit.js`, `app\server\src\housekeeping.js` (expurgo das revogadas retidas — REV24-04), `app\server\src\routes\auth.route.js` (logout aceita `{ pushId }` — REV24-03), `app\server\src\routes\invites.route.js`, `app\server\src\routes\join.route.js`, `app\server\src\routes\sessions.route.js`, `app\server\src\routes\combat.route.js`, `app\server\package.json` + `app\package-lock.json` (dependência `web-push@4.0.0`), `app\server\test\push.test.js` (novo), `app\server\test\migrations.test.js`, `app\server\test\contrato-rotas.test.js`, `app\server\test\helpers.js`, `app\server\test\auth-security.test.js` / `backup-restore.test.js` / `correcoes-seguranca.test.js` (só o literal do schema mais recente: `015-roll-label.sql` → `016-push.sql`), `app\fly.toml` (comentário/env sem valores), `app\docs\fase-b\contrato-api.md` (§4 contagem + **§11 novo**), `app\docs\operacao\push-vapid.md` (novo), `README.md` / `app\README.md` (contagens), este arquivo.
**Não tocado:** `app\web\` (é o PU5), `app\server\catalog\` (snapshot `20cab21f…` intacto), `ux\`, `web\` do original (somente leitura); sem `kanban_create`; commits locais, sem push; **nenhum segredo impresso** (só chaves efêmeras geradas em memória nos testes).

## 1 · Migração `016-push.sql` (nº livre depois da 015 do RL1)

```sql
CREATE TABLE push_subscriptions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  created_at TEXT NOT NULL,
  last_seen_at TEXT,
  revoked_at TEXT
);
CREATE INDEX idx_push_subscriptions_user ON push_subscriptions(user_id);

CREATE TABLE notification_prefs (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  convites INTEGER NOT NULL DEFAULT 0 CHECK (convites IN (0, 1)),
  vez INTEGER NOT NULL DEFAULT 0 CHECK (vez IN (0, 1)),
  sessao INTEGER NOT NULL DEFAULT 0 CHECK (sessao IN (0, 1)),
  updated_at TEXT NOT NULL
);
```

- **Aditiva:** nenhuma tabela herdada é tocada; `schema_migrations` registra `016-push.sql` (runner de `db.js`, não reaplica).
- **Sem `user_agent` no v1** (DP-09 da UX); sem tabela de histórico/envio.
- `endpoint` UNIQUE (upsert do mesmo navegador → mesma linha/id). FK em cascata: excluir a conta leva assinaturas e prefs (ADR-0019).
- `DEFAULT 0` nas colunas (REV24-01): "não existe linha" e "linha sem valor" = **nenhum tipo ligado** (§6).

## 2 · API (`src\routes\push.route.js`) — 5 rotas novas, todas `requireAuth`

| Método | Caminho | Corpo (Zod estrito) | Resposta | Erros |
|---|---|---|---|---|
| GET | `/api/push/status` | — | `200 { configurado, vapidPublicKey, prefs \| null, aparelhos: { total, itens: [{ id, criadoEm, ultimoUsoEm, revogado }] } }` | `401`, `429` |
| POST | `/api/push/subscriptions` | `{ endpoint, expirationTime?, keys: { p256dh, auth } }` (estrito; **não grava prefs**) | `201 { id }` / `200 { id }` (upsert) | `400 invalid_input`, `401`, `429` |
| DELETE | `/api/push/subscriptions/:id` | — | `204` (idempotente) | `404 not_found` (inexistente ou de outro usuário), `401`, `429` |
| POST | `/api/push/subscriptions/revoke-others` | `{ keep?: string\|null }` | `200 { revogadas }` | `400 invalid_input`, `401`, `429` |
| PUT | `/api/push/prefs` | `{ convites, vez, sessao }` (3 obrigatórios) | `200 { prefs }` | `400 invalid_input`, `401`, `429` |

- **Escopo do próprio usuário (sem IDOR):** `DELETE` de id alheio/inexistente → `404` (nunca `403`); `revoke-others` só mexe em linhas do próprio `user_id`; `GET /status` nunca devolve `endpoint`/`p256dh`/`auth`.
- **Validação da assinatura:** `endpoint` https ≤ 2048, porta padrão, sem credenciais, host de serviço de push conhecido (`fcm.googleapis.com`, `push.apple.com`, `push.services.mozilla.com`, `notify.windows.com`; override `PUSH_ALLOWED_HOSTS`, `*` desliga) e nunca IP literal/localhost (defesa de SSRF — o servidor faz POST ao endpoint guardado); `p256dh` base64url de 65 bytes com prefixo `0x04`; `auth` base64url de 16 bytes; `expirationTime` número ou `null`; chave extra → `400`.
- **Upsert por `endpoint`:** re-assinar devolve o mesmo `id` (atualiza `p256dh`/`auth`/`last_seen_at`, limpa `revoked_at`); endpoint que estava com outro usuário passa para o usuário logado no navegador (portador da assinatura).
- **`DELETE`** marca `revoked_at` (linha fica; a UI não distingue); re-POST no mesmo endpoint reativa o mesmo id. **`revoke-others`** revoga todas as ativas exceto `keep` e devolve `{ revogadas }`.
- **Rate limit:** `/api/push/*` entra na família sensível de `write-limit.js` → **120/min por usuário** além do balde geral (300/min) e do teto por IP (`429 too_many_requests` + `Retry-After`).
- **CSRF:** `Origin` das escritas é o hook global de `app.js` (nada específico da rota).
- **Rotas registradas:** `contrato-rotas.test.js` foi de **88 → 93** (`GET /api/push/status`, `POST /api/push/subscriptions`, `DELETE /api/push/subscriptions/:id`, `POST /api/push/subscriptions/revoke-others`, `PUT /api/push/prefs`).

## 3 · Envio (`src\push.js`)

- **VAPID por env/secret:** `VAPID_PUBLIC_KEY` (87 chars base64url = 65 bytes, prefixo `0x04`), `VAPID_PRIVATE_KEY` (43 chars = 32 bytes), `VAPID_SUBJECT` (`mailto:` com `@` ou `https://`) — validados em `config.js` (`pushEnabled`, `pushConfigIssue`). **Ausentes/inválidos → desligado** (`configured:false`), o boot loga `push.disabled` ou `config_warning` (`issue` só, nunca o valor) e nada quebra; `/api/push/status` responde `configurado:false, vapidPublicKey:null`.
- **Biblioteca:** `web-push@4.0.0` (`createWebPushTransport`, `sendNotification` com `TTL` de `PUSH_TTL_SECONDS`, `urgency:'normal'`, timeout 5 s). O transporte é injetável (`buildApp({ pushTransport })`) — **os testes usam stub e nada sai de verdade**.
- **Gatilhos (depois do commit, best-effort, não bloqueia a resposta):**
  - **convite aceito** (`invites.route.js` accept + `join.route.js` join) → `convites` para `invites.created_by` (se ainda membro e ≠ ator);
  - **combate** (`combat.route.js`: `POST /combat`, `from-sheets`, `advance`, `skip-turn`) → `vez` para o dono do personagem do `currentCombatantId` (combatente avulso não gera aviso; ≈ ator não);
  - **sessão** (`sessions.route.js`: `POST` e `PATCH`, nunca `DELETE`) → `sessao` para os membros da campanha menos o ator.
- **Regras do destinatário (no despachante):** ≠ ator; membro ativo da campanha; **offline** na campanha (`presenceSnapshot(campaignId)` do hub WS — `ws.js` passou a expor a função); ≥ 1 assinatura ativa; **tipo ligado nas prefs** (sem linha de prefs = nada); teto de 20/min por usuário (`PUSH_MAX_PER_USER_PER_MINUTE`); 1 push por assinatura por evento; dedupe de `vez` por `(combate, rodada, combatente, usuário)` em 30 s (`PUSH_VEZ_DEDUPE_SECONDS`).
- **Texto montado no servidor** (copy de `03-copy` §3): `title` ≤ 60 (nome da campanha truncado com «…» em fronteira de palavra), `body` ≤ 120, `tag`, `icon:'/icons/icon-192.png'`, `data:{ url, tipo, campanhaId }` (+ `inviteId` em `convites`, REV24-02). Fallbacks: campanha sem nome → «Mestral»; personagem vazio → «Seu personagem»; sessão sem título → «Sessão»; sem data → omite ` · data`. **Nunca** carrega mensagem/sussurro/nota/ficha/token/e-mail.
- **Falhas:** `404`/`410` (resposta ou `WebPushError` lançado) → **apaga a assinatura** (`DELETE FROM push_subscriptions`), loga `push.subscription_removed`; `429`/`5xx`/erro de rede → `push.failed` e descarta, **sem retry**. Logs levam no máximo `subscription_id`, `tipo`, `status` e `err` (nome) — **nunca** endpoint, `p256dh`, `auth` ou VAPID (testado).

## 4 · Testes (`cd app\server && npm test`)

- **33 arquivos · 269/269** (base no HEAD do RL3: 33 arquivos · 236 — eram 32 · 235 na abertura do card; **+33**: **+32** em `test\push.test.js` novo, **+1** em `migrations.test.js`; `contrato-rotas.test.js` 88→93).
- `test\push.test.js` (32):
  - texto/copy: título ≤ 60 com truncamento em palavra, corpo ≤ 120, fallbacks, `tag`/`data.url`, `data.inviteId`; formato da assinatura/pedido aceito pelo `web-push` (`generateRequestDetails` — sem rede);
  - transporte padrão: boot com VAPID cria o transporte real sem lançar e `/status` diz `configurado:true`; config inválida (chave privada malformada) → desligado + `config_warning` sem imprimir valor;
  - rotas desligadas (sem VAPID): `configurado:false`, `vapidPublicKey:null`, `prefs:null`, `prefsDefinidas:false`; assinatura/prefs seguem aceitos; nada é enviado;
  - validação do `POST`: 14 payloads inválidos → `400` (extra, endpoint http, host fora da lista, IP literal, localhost, porta, credenciais, >2048, `p256dh`/`auth` errados, sem chave, `expirationTime` string, `prefs` incompleto);
  - upsert (201 → 200 mesmo id, chaves rotacionadas), `itens` sem vazar endpoint/chaves;
  - ownership/IDOR: B não apaga de A (`404`); `DELETE` idempotente (`204`/`204`, desconhecido `404`); `revoke-others` (contagem, `keep:null`, keep inválido `400`, B intacto); re-assinar revogado devolve o mesmo id;
  - prefs: estrito (3 booleanos obrigatórios), persiste por usuário, `prefs:null` para quem não tem linha;
  - **despacho:** sessão criada/alterada (título/corpo/tag/url, ator nunca recebe, `deleted` silencia, retry idempotente não reenvia); tipo desligado não envia e volta ao religar; **online na campanha não recebe** (`presenceSnapshot`); assinatura revogada não recebe; convite aceito (`accept` e `join`, `alreadyMember` não repete, `data.inviteId`); `vez` só quando o turno chega ao personagem do jogador, com dedupe `(combate, rodada, combatente)` e `skip-turn`; **410/404 apagam** (resposta e exceção do `web-push`), **503 e erro de rede mantêm e não repetem**; limiter (2/min → 3º descartado); logs sem endpoint/`p256dh`/`auth`/VAPID;
  - **REV24 (FIX-PU1):** assinatura sem prefs não recebe nada; `POST /subscriptions` não grava prefs (e rejeita `prefs` no corpo, estrito); `status` distingue `revogado:true` de ausente (id fora da lista); **logout com `{ pushId }`** revoga a assinatura do próprio usuário na mesma requisição (sessão também revogada), sem corpo = 204 como antes, `pushId` alheio ignorado, corpo inválido = `204` comportamento antigo; **housekeeping** expurga revogadas vencidas (7 dias) e preserva ativas/recentes.
- `test\migrations.test.js`: 15 → **16** arquivos, última `016-push.sql`, tabelas/índice, `endpoint` UNIQUE, default/CHECK de `notification_prefs`, cascata em `DELETE FROM users`, `migrate` no-op.
- Literal do schema mais recente atualizado (015 → 016) em `auth-security.test.js`, `backup-restore.test.js`, `correcoes-seguranca.test.js` — mesmo padrão do RL1.
- `npm run lint:i18n`: **198/198**, snapshot `20cab21f…` intacto.

## 5 · Contrato e passos do dono

- `app\docs\fase-b\contrato-api.md`: contagem (93 rotas) + **§11** (rotas/campos, envio, migração, env/secrets, tabela de ajustes REV24).
- `app\docs\operacao\push-vapid.md`: checklist do dono — gerar o par (`npx web-push generate-vapid-keys`), **comandos exatos `flyctl secrets set` sem valores**, conferir (`flyctl secrets list`), rotacionar, desligar (`secrets unset`), opcionais, diagnóstico.
- `app\fly.toml`: comentário em `[env]` listando os três nomes VAPID (vêm de `fly secrets`; **sem valor**, para não mascarar o secret) + ponteiro para o checklist.
- **Secrets do dono:** `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`.

## 6 · Ajustes do R-PU1 / FIX-PU1 (REV24) incorporados (aviso do orchestrator durante o card)

| Revisão | O que foi feito |
|---|---|
| **REV24-01** (bloqueador) | `GET /api/push/status` devolve `prefs:null` quando não há linha; **sem linha = nenhum tipo ligado** no envio (`effectivePrefs`); `POST /api/push/subscriptions` **não grava prefs** (estrito: `prefs` no corpo → `400`) — a linha de `notification_prefs` nasce no `PUT /api/push/prefs`, então o fluxo banner → `POST` → `PUT` nunca deixa o usuário inscrito nos 3 (se o `PUT` falhar, ele fica assinado e **não recebe nada**); migração com `DEFAULT 0`. Testes: «REV24-01…» (2). |
| **REV24-04** | `aparelhos.itens` lista **todas** as linhas do usuário com `revogado:boolean`; `aparelhos.total` conta só ativas; revogada retida **7 dias** (`PUSH_RETENTION_DAYS`, `purgePushSubscriptions` no housekeeping) e depois some; id fora da lista = **ausente** (apagada por 404/410 ou expurgada) → re-POST só no ausente. Testes: «REV24-04…» e «housekeeping…». |
| **REV24-02** | `data.inviteId` no payload de `convites` (a `tag` continua `convite-{inviteId}`). Asserido nos testes de `accept` e `join`. |
| **REV24-03** | `POST /api/auth/logout` aceita corpo opcional `{ pushId? }` e revoga essa assinatura do próprio usuário na mesma requisição (`auth.route.js` → `revokeSubscription`); **sempre `204`** — corpo ausente/inválido = comportamento antigo; `pushId` alheio/inexistente ignorado. Testes: «REV24-03…» (3). |

> **Alinhamento:** a forma acima segue o contrato do **FIX-PU1** em `ux\26-push\02-analysis\01-onde-vive-ia-e-mapa-telas.md` §4.1/§4.2 (lido no fim do card): `prefs:null`, `itens[].revogado` com retenção de 7 dias, `POST /subscriptions` sem prefs, `data.inviteId`, logout `{ pushId }` sempre `204`. Os campos extras que chegaram a existir no rascunho (`prefsDefinidas`, `prefs` iniciais no POST, `prefsAplicadas`) foram removidos para bater exatamente com a UX.

## 7 · Observações / limites

- **Não verificado:** envio push real (exige aparelho/navegador com permissão e VAPID de produção — `web-push` só é exercitado até a montagem do pedido; o transporte real é stubado nos testes por construção).
- **Concorrência:** durante o card, outros workers editaram `app\server\src\routes\rolls.route.js` + `test\rolls.test.js` (RL3) e `app\docs\fase-b\contrato-api.md` (índice compartilhado); o commit deste card leva **somente** os arquivos do PU4, e `contrato-api.md` foi conferido byte a byte contra o HEAD para não arrastar mudança alheia.
- `app\server\package.json` + `app\package-lock.json` ganharam `web-push@4.0.0` (16 pacotes; `http_ece`, `jws`, `asn1.js`, `https-proxy-agent`…). Nada de `npm audit` novo foi tratado além do `--no-audit`.
- **Não alterado:** `app\web\`, `app\e2e\`, `ux\`, `catalog\`, `web\` do original.

## 8 · Fechamento

- `git status` — só os arquivos do PU4 (mais o WIP de outros cards, não incluído).
- **Commit local** (sem push): `feat(server): Web Push (subscriptions, envio VAPID, preferencias)`.
- `kanban_complete` com `metadata` `{"card":"PU4","migracao":"016-push.sql","rotas":5,"tests":"269/269","commits":[…],"secrets_dono":["VAPID_PUBLIC_KEY","VAPID_PRIVATE_KEY","VAPID_SUBJECT"]}` + `kanban_comment` (handoff ao PU5 + passos do dono).
