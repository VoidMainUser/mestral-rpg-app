# Implementação do servidor — Fase B (`app\server`)

- **Card:** B2 · **Data:** 2026-12-29 · **Base:** `app\docs\fase-b\arquitetura.md`, `contrato-api.md`, `modelo-dados.md`, `plano-implementacao.md` · ADRs 0010–0015.
- **Escopo entregue:** servidor Node ≥ 22 / Fastify 5 / Zod 4 / `ws` / `better-sqlite3` em `app\server`, com **75 rotas HTTP + `/ws` + estáticos** (o reset delegado de 2 rotas foi substituído por 1 troca autenticada na correção BF/S-01), reuso do `server\src` do original (somente leitura) e os módulos/rotas novas da Fase B; testes Vitest reais; scripts de smoke/backup/restore/build.
- **Estado (pós-BF):** testes verdes (**18 arquivos · 105 testes**; era 17/98 antes do BF), smoke real OK, servidor sobe e responde health/metrics/setup em HTTP real. Correções do gate/QA/segurança em `evidencia\fase-b\correcoes-backend.md`.

---

## 1 · O que foi feito

| Área | Entrega |
|---|---|
| **Reuso** | `server\src` do original copiado para `app\server\src` (36 módulos top-level + `routes\` + `rulesets\` + `transfer\`), `server\migrations\001…012` (cópia idêntica) e `server\catalog\` (`srd-5.2.1.json` + `manifest.json`, 14 tipos · 1.326 registros). |
| **Novo — dados** | `migrations/013-death-save-events.sql` (SQL canônico de `modelo-dados.md` §4): `events.type` ganha `death_save`; índices únicos parciais de idempotência `death_save`, `hp` e `combat` `skip-%`; índice `idx_events_death_save_character`. |
| **Novo — domínio** | `src/death.js` (regra pura + transação do teste de morte e marcação manual), `src/hp.js` (dano/cura/PV temporário/excedente + payload do evento `hp` estendido). |
| **Novo — rotas** | `src/routes/join.route.js` (`POST /api/invites/:token/join`); em `characters.route.js`: `/hp`, `/death-save`, `/death-state`; em `combat.route.js`: `/skip-turn`; em `uploads.route.js`: `DELETE …/portrait`. |
| **Estendido** | `combat.js`: `linkedSheetSummary` devolve `deathState`/`deathSaves`; cada combatente ganha `deathState` (atalho; `null` para avulso); `skipTurn`; `toCombat` herda o DTO. `sheets.route.js`: evento `hp` estendido (`deathSaves`, `cause:'sheet_save'`, `request_id` NULL). `rolls.route.js`: `requestId` também via header `x-request-id` (contrato §1). `write-limit.js`: `/death-save` na família sensível (120/min). |
| **CSRF/headers** | `app.js`: hook global de `Origin` em toda escrita `/api/*` (`403 forbidden` se divergente; em produção, ausente também `403`); headers `X-Content-Type-Options: nosniff`, `Referrer-Policy: same-origin`, `X-Frame-Options: DENY`, `Content-Security-Policy` (`default-src 'self'`, sem `unsafe-eval`), `Strict-Transport-Security`. Sem CORS (nenhum `Access-Control-Allow-*`). |
| **Auth/sessão** | Herdado integralmente: cookie `mestral_sid` `HttpOnly; SameSite=Lax; Secure` em produção, `Max-Age` 30 dias, token opaco com SHA-256 em banco; Argon2id; `requireMember`/`requireGm`/dono-ou-GM; não-membro → `404 campaign_not_found`; papel insuficiente → `403 forbidden`. |
| **Rolagem** | Servidor é a autoridade: `2d20kh1`/`2d20kl1` (V/D via expressão, sem campo `mode`), `dc` no payload do evento, RNG injetável (`rng`), idempotência por `requestId` (corpo ou header), `visibility:'gm'` só GM e invisível ao jogador. |
| **WS** | Hub do original (`ws.js`) inalterado: `/ws`, cookie na handshake (4401/4403), 30 msg/s → 1008, backpressure → 1013, presença, `subscribe`/`unsubscribe`/`ping`, entrega por audiência com revalidação a cada `publish`, handout `gm_only` redigido, `death_save` público e `hp` estendido entregues como `event`. |
| **Dados** | `DATA_DIR` por env (`DB_PATH`/`UPLOADS_DIR`/`BACKUPS_DIR` derivados), WAL, `busy_timeout 5000`, `foreign_keys=ON`, migrations versionadas. `scripts/backup.mjs` (VACUUM INTO + `integrity_check` + gzip + retenção 7+4+12), `scripts/restore.mjs` (gzip + `integrity_check` + tabelas obrigatórias + temporário atômico + `--force`), `scripts/start-runtime.mjs` (Litestream opcional), `scripts/smoke.mjs`, `scripts/build.mjs`. |
| **Catálogo** | Cópia idêntica em `app\server\catalog\`, verificado pelo teste de contagem (14 tipos / 1.326 registros) e busca. |
| **Testes** | 17 arquivos Vitest em `app\server\test\` (unit + integração HTTP com `app.inject` + WS com servidor real + migrações + backup/restore). |

---

## 2 · Mapa rota → arquivo (75 rotas)

| Arquivo | Rotas |
|---|---|
| `src/routes/auth.route.js` (5) | `GET /api/auth/status` · `POST /api/auth/setup` · `POST /api/auth/login` · `POST /api/auth/logout` · `GET /api/auth/me` |
| `src/routes/password-change.route.js` (1, **BF/S-01**) | `POST /api/auth/change-password` (troca autenticada; substitui o reset delegado) |
| `src/routes/campaigns.route.js` (6) | `POST /api/campaigns` · `GET /api/campaigns` · `GET /api/campaigns/:campaignId` · `PATCH /api/campaigns/:campaignId` · `DELETE /api/campaigns/:campaignId` · `DELETE /api/campaigns/:campaignId/members/:userId` |
| `src/routes/invites.route.js` (5) | `POST /api/campaigns/:campaignId/invites` · `GET /api/campaigns/:campaignId/invites` · `DELETE /api/campaigns/:campaignId/invites/:inviteId` · `GET /api/invites/:token` · `POST /api/invites/:token/accept` |
| `src/routes/join.route.js` (1, **nova**) | `POST /api/invites/:token/join` (ADR-0012) |
| `src/routes/catalog.route.js` (4) | `GET /api/catalog/search` · `GET /api/catalog/types` · `GET /api/catalog/entries/:type/:index` · `GET /api/catalog/license` |
| `src/routes/characters.route.js` (7 = 4 + 3 novas) | `GET /api/campaigns/:campaignId/characters` · `POST /api/campaigns/:campaignId/characters` · `PATCH /api/characters/:characterId` · `DELETE /api/characters/:characterId` · **`POST /api/campaigns/:campaignId/characters/:characterId/hp`** · **`…/death-save`** · **`…/death-state`** |
| `src/routes/sheets.route.js` (2) | `GET /api/characters/:characterId/sheet` · `PUT /api/characters/:characterId/sheet` (evento `hp` estendido) |
| `src/routes/uploads.route.js` (3 = 2 + 1 nova) | `POST /api/campaigns/:campaignId/characters/:characterId/portrait` · `GET /api/uploads/:uploadId` · **`DELETE /api/campaigns/:campaignId/characters/:characterId/portrait`** |
| `src/routes/rolls.route.js` (1) | `POST /api/campaigns/:campaignId/rolls` (V/D por expressão; idempotência corpo/header) |
| `src/routes/events.route.js` (3) | `GET /api/campaigns/:campaignId/events` · `POST /api/campaigns/:campaignId/messages` · `POST /api/campaigns/:campaignId/whispers` |
| `src/routes/handout.route.js` (1) | `POST /api/campaigns/:campaignId/handouts` |
| `src/routes/notes.route.js` (5) | `GET /api/campaigns/:campaignId/notes` · `GET …/notes/:noteId` · `POST …/notes` · `PATCH …/notes/:noteId` · `DELETE …/notes/:noteId` |
| `src/routes/sessions.route.js` (5) | `GET /api/campaigns/:campaignId/sessions` · `GET …/sessions/:sessionId` · `POST …/sessions` · `PATCH …/sessions/:sessionId` · `DELETE …/sessions/:sessionId` |
| `src/routes/combat.route.js` (12 = 11 + 1 nova) | `GET /api/campaigns/:campaignId/combat` · `POST …/combat` · `POST …/combat/from-sheets` · `POST …/combat/roll-initiatives` · `POST …/combat/combatants` · `PATCH …/combat/combatants/:combatantId` · `DELETE …/combat/combatants/:combatantId` · `POST …/combat/combatants/:combatantId/conditions` · `DELETE …/combat/combatants/:combatantId/conditions/:conditionId` · `POST …/combat/advance` · `POST …/combat/end` · **`POST …/combat/skip-turn`** |
| `src/routes/statblocks.route.js` (10) | `GET /api/statblocks` · `POST /api/statblocks` · `POST /api/statblocks/from-catalog` · `GET/PUT/DELETE /api/statblocks/:statblockId` · `POST /api/statblocks/:statblockId/duplicate` · `GET /api/campaigns/:campaignId/statblocks` · `PUT/DELETE /api/campaigns/:campaignId/statblocks/:statblockId/share` |
| `src/routes/transfer.route.js` (2) | `GET /api/campaigns/:campaignId/export` · `POST /api/campaigns/import` |
| `src/routes/health.route.js` (2) | `GET /api/health` · `GET /api/metrics` |

Contagem conferida por teste (`test/contrato-rotas.test.js`): **75 method+path registrados no Fastify** (69 herdados + 6 novas). O teste `app.hasRoute` falha se alguma rota sumir.

---

## 2.1 · Correções do BF (achados do QA, segurança e gate final)

| Achado | Mudança no servidor |
|---|---|
| S-01 / R2-01 (Bloqueador) | Reset delegado removido (`password-reset.route.js`/`password-reset.js` apagados); nova `POST /api/auth/change-password` (`password-change.route.js` + `auth.js:changePassword`) autenticada, com senha atual, Zod estrito, revoga todas as sessões e abre uma nova; 120/min na família sensível. |
| F7 / R2-02 (Bloqueador) | `transfer/schema.js`: `death_save` no enum de `events.type` + payload mínimo validado (`characterId`, `characterName`, `outcome`). |
| S-03 / R2-04 (Atrito) | `campaigns.route.js` e `transfer.route.js`: idempotência escopada pelo dono (chave `campaign-<userId>-<requestId>` + JOIN em `memberships`) e `findImportedCampaign(..., userId)` com membership; nunca devolve campanha de outra conta. |
| S-04 / R2-05 (Atrito) | `transfer/import.js`: não cria memberships para e-mails do arquivo (importador é o único GM e assume os personagens); `summary.members` = 0 e `membersIgnored` = total do arquivo (sem oráculo). |
| S-05 / R2-07 (Atrito) | `health.route.js`: cache do health por instância (padrão 5 s, `HEALTH_CACHE_MS`); `write-limit.js`/`config.js`: cota 120/min por IP para `/api/health` e `/api/metrics` (`PROBE_RATE_LIMIT_*`). |
| S-06 / R2-08 (Atrito) | `ws.js`: teto de 5 sockets por usuário e 50 por IP no handshake; excedente fecha com 4408 `too_many_connections`. |
| S-08 / R2-11 (Polimento) | Contrato/arquitetura/ADR-0011 atualizados: sem código de 6 chars; a troca de senha autenticada substitui o token. |
| S-09 / R2-12 (Polimento) | Todos os schemas de rota restantes viraram `z.strictObject` (auth, campaigns, characters, events, invites, password-change). |
| S-10 / R2-13 (Polimento) | `transfer/import.js`: retrato só resolve upload de campanha em que o importador é GM ou que ele criou. |
| R2-16 (Polimento docs) | `paridade-final.md`: frase-resumo corrigida para a contagem fina. |

---

## 3 · Como rodar e testar

```bash
cd C:/Users/jonna/Documents/mestral-rpg-ui-driven/app
npm install                # workspaces server (+ web quando existir); uma lockfile
npm test                   # Vitest do workspace server
npm run smoke              # sobe servidor real em DATA_DIR temporário (health, setup, campanha, WS, 1d20)
npm start                  # node server/src/server.js (serve app/web/dist quando B3 gerar)
npm run backup             # DATA_DIR/backups/mestral-AAAAMMDDHHMMSS.db.gz
npm run restore -- <backup.db.gz> <dir> [--force]
npm run build              # delega para web quando existir; servidor é ESM puro
```

Variáveis: as mesmas do `config.js` (`PORT`, `HOST`, `DATA_DIR`, `DB_PATH`, `UPLOADS_DIR`, `BACKUPS_DIR`, `STATIC_DIR`, `COOKIE_SECURE`, `NODE_ENV`, `SESSION_TTL_DAYS`, `LOG_LEVEL`, limites de escrita/import etc.). `STATIC_DIR` padrão resolve para `app/web/dist`.

### 3.1 Saídas reais (executadas nesta card)

**`npm test`** (5 execuções consecutivas, todas verdes):

```
> mestral-rpg@0.1.0 test
> npm test --workspaces --if-present
> @mestral/server@0.1.0 test
> vitest run

 Test Files  17 passed (17)
      Tests  98 passed (98)
```

Arquivos de teste (17): `sheet-calc`, `dice`, `death-unit`, `hp-unit`, `migrations`, `catalog`, `auth-security`, `authorization-audience`, `rolls`, `combat-death`, `sheets-template`, `join-portrait`, `export-import`, `ws`, `routes-coverage`, `contrato-rotas`, `backup-restore`.

**`npm run smoke`**:

```
PASS health inicial: status=ok schemaVersion=013-death-save-events.sql
PASS setup: 201 cookie=mestral_sid
PASS campanha: 201 id=c6cbf213-8c2b-4e08-b9ea-55073b5a47b4
PASS WS subscribe: {"type":"subscribed","campaignId":"c6cbf213-8c2b-4e08-b9ea-55073b5a47b4"}
PASS rolagem 1d20: HTTP total=16 + WS event.id=1 tipo=roll
SMOKE OK
```

**`npm start` real + `curl`** (DATA_DIR temporário, `PORT=3199`):

```
GET /api/health → HTTP/1.1 200 OK
  cache-control: no-store; x-content-type-options: nosniff; referrer-policy: same-origin;
  x-frame-options: DENY; content-security-policy: default-src 'self'; …; strict-transport-security: max-age=31536000; includeSubDomains
  {"status":"ok","rssMb":79,"wsClients":0,"db":{"ok":true,"readonly":false,"writable":true},"dbBytes":4096,"walBytes":704552,"schemaVersion":"013-death-save-events.sql","lastBackupAt":null}
GET /api/metrics → texto Prometheus (mestral_up 1)
npm run backup → {"ok":true,"file":"…/backups/mestral-20261229221747.db.gz","bytes":7450,…}
npm run restore -- <backup> <dir> → {"ok":true,"restoredTo":"…/restored/mestral.db","bytes":344064}
POST /api/auth/setup → {"user":{"id":"…","email":"curl@example.com","name":"Curl Mestre"}}
```

**`npm run build`**:

```
build: app/web ainda nao existe (card B3) — servidor e ESM puro, nada a compilar.
```
(exit 0; quando `app/web/package.json` existir, `scripts/build.mjs` executa `npm run build -w web`).

---

## 4 · Desvios e decisões de implementação (justificados)

1. **Morte por excedente também a partir de PV > 0.** `contrato-api.md` §3.2/ADR-0013 descrevem o excedente no ramo `before === 0`; `ux\10` §3 (tabela) diz «dano excedente ≥ PV máximo → morte imediata» sem restringir. Implementação (`hp.js`): se `before > 0` e cai a 0 com sobra `dano − before ≥ PV máx` → `failures = 3`/`dead`; se a sobra < máx → `dying` com contadores intactos. Em `before === 0`, `dano ≥ PV máx` → `failures = 3`/`dead`. Cobre as duas leituras.
2. **Dano em `estável`.** Dano com PV 0 zera `successes` antes de contar a falha (5e 2024 / `ux\10`: «dano em estável volta a `dying`»). Sem isso `deathState` derivado continuaria `stable` (3 sucessos).
3. **Marcação manual `dead`.** Segue o contrato (§3.4): `success`/`failure`/`stable`/`dying` exigem `hp.current === 0` (`409 not_dying`); `dead` é aceito em qualquer PV e, para o estado derivado ficar coerente, também leva `hp.current = 0` (além de `failures = 3`). `reason`, se enviado, vai no payload (`reason`).
4. **`outcome` do `death_save`.** `20` → `critical_success`; `1` → `dead` se fecha 3 falhas, senão `critical_failure`; `10–19` → `stable` se fecha 3 sucessos, senão `success`; `2–9` → `dead` se fecha 3 falhas, senão `failure`. A marcação manual usa `outcome:'manual'` + `mark`.
5. **`/death-save` com `combatantId`.** Validado contra o combate **ativo** da campanha; combatente inexistente/fora do combate ativo → `400 invalid_input`.
6. **`rolls.route.js` — `requestId` via header.** O original só lia `requestId` do corpo; o contrato §1 promete corpo **ou** `x-request-id`. A rota passou a usar `resolveRequestId` (corpo primeiro, header depois).
7. **`skip-turn` e idempotência.** `requestId` exige prefixo `skip-` (`/^skip-[A-Za-z0-9._-]{1,58}$/`), casando com o índice único parcial da 013 (`substr(request_id,1,5)='skip-'`). Sem prefixo → `400 invalid_input`. `advance` segue sem idempotência (como o original).
8. **CSP.** Emitida em toda resposta: `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'`. **B3:** o script de tema/splash deve ser externo (`tema.js`) ou inline com hash SHA-256 na CSP; sem `unsafe-inline`/`unsafe-eval`.
9. **`POST /api/campaigns/:id/characters/:cid/hp` — erros.** Não-membro / ficha de outra campanha / não-dono-nem-GM → `404 not_found` (mesmo padrão do `PUT /sheet`/`PATCH /characters`); o `403 forbidden` do catálogo fica reservado às rotas de GM (`requireGm`) e ao `Origin`.
10. **Evento `hp` estendido.** `PUT /sheet` mantém `events.request_id NULL` (a idempotência é a do save) e emite `cause:'sheet_save'` + `deathSaves`. `/hp` e `/death-save` usam `requestId` (índice `idx_events_hp_request`).
11. **`GET /api/campaigns/:id/combat` e `roll-initiatives`.** Nenhuma mudança de contrato; apenas o DTO passa a carregar `deathState`/`deathSaves`.
12. **Scripts próprios.** `backup.mjs`, `restore.mjs`, `smoke.mjs`, `start-runtime.mjs`, `build.mjs` foram escritos para o destino (os scripts do original não eram leitura listada no card). Comportamento segue `README.md`/`arquitetura.md` §10 (retenção 7+4+12, `VACUUM INTO`, `integrity_check`, `--force`).

---

## 5 · O que não ficou pronto (fora do escopo de B2)

- **`app/web`** (interface, PWA, build Vite) — card **B3**. Enquanto não existe, o servidor não serve estáticos e `npm run build` só informa isso (exit 0).
- **`Dockerfile`, `fly.toml`, `.dockerignore`, `litestream.yml`, workflows GitHub** — cards **BFly/BG** (a base está em `deploy-fly.md`; `start-runtime.mjs` e `backup.mjs` já prontos para a imagem).
- **`scripts/catalog-build.mjs`** (regeneração do snapshot com rede) não foi portado — o catálogo é a cópia versionada do original; o script não é exposto no `package.json` da raiz (não usado em runtime).
- **e2e Playwright** — card **B4**.
- **`server/test` do original** não foi lido/copiado (caminho não listado como permitido); a suíte em `app\server\test` é nova e cobre os casos exigidos pelo plano.
- Nenhum documento proibido (`web\` do original, `docs\plano`, `docs\investigacao`, `.hermes`, `melhorias`, `artifacts`) foi lido ou citado.
