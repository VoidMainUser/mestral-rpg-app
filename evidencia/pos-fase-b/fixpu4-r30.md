# Evidência — FIX-PU4 · Ajustes do R-PU4 no backend do Web Push (REV30-01…12)

**Card:** FIX-PU4 (`t_2224e698`) · **Data:** 01/01/2027
**Fonte:** `app\docs\fase-b\revisao-pu4-push-backend.md` (R-PU4, commits `89108fa`/`504c79c`, **0 B / 4 A / 7 P**), contrato `app\docs\fase-b\contrato-api.md` §11, `app\docs\operacao\push-vapid.md`.
**DESTINO editado:** `app\server\src\push.js` · `app\server\src\routes\push.route.js` · `app\server\src\config.js` · `app\server\migrations\016-push.sql` (só comentário) · `app\server\package.json` · `app\package-lock.json` · `app\server\test\push.test.js` · `app\docs\operacao\push-vapid.md` · `app\docs\fase-b\contrato-api.md` (§11, §11.6 nova) · `README.md` · `app\README.md` · este arquivo.
**Não tocado:** `app\web\` (PU5), `app\e2e\`, `ux\`, `web\` do original (somente leitura); sem `kanban_create`; **commit local, sem push**; nenhum segredo/PII no diff, nos logs ou nos testes.
**Fora do escopo, de propósito:** o contrato pós-FIX-PU1 confirmado no código (`DEFAULT 0`, `prefs:null`, `itens[].revogado`, POST sem prefs, `data.inviteId`, logout `{pushId}`, VAPID por env, 404/410 apaga) **não foi refeito** — só ajustado nos pontos REV30.

## 1 · Achado a achado

| Revisão | Onde (antes) | O que foi feito | Prova |
|---|---|---|---|
| **REV30-01 (A)** | `push-vapid.md:30` (`VAPID_PRIVATE_KEY="***"`), `:14` («pairada») | Comando da Opção A com `<publicKey>`/`<privateKey>`/`<seu-email>` (sem `*` literal) + aviso em bloco citando «Não copie um `***`» (o `*` literal reprova `invalid_private_key` e desliga o recurso); `:14` «pareada inválida». `grep -n '"\*' app/docs/operacao/push-vapid.md` → **0** | `push-vapid.md:30`, `:33`, `:14` |
| **REV30-02 (A)** | `contrato-api.md:563` («a linha fica; a UI não distingue») | Bullet reescrito: `DELETE` marca `revoked_at`; a linha fica como **revogada** (`revogado:true`, retida 7 dias; depois ausente) — a UI distingue pelo flag (REV24-04); coerente com `:560`, `:618` e com o código | `contrato-api.md:564` |
| **REV30-03 (A)** | `push.js:305` (`new Map()` sem poda), `:395-406` | Novo `createVezDedupe({ ttlMs, maxEntries })` em `push.js`: TTL por entrada (expirada é apagada **no acesso**), varredura preguiçosa no padrão do `ratelimit.js` (`maybePrune`, no máx. 1×/janela) e **teto de 1 000 entradas** (`VEZ_DEDUPE_MAX_ENTRIES`, LRU por ordem de marcação). `ttlMs <= 0` (`PUSH_VEZ_DEDUPE_SECONDS=0`) desliga e **não guarda nada** (antes guardava `current+0` para sempre). `deliver` usa `isSuppressed`/`mark`; notifier expõe `vezDedupeSize()` | `push.js:43`, `:366-425`, `:531-543`, `:683`; teste `push.test.js:1216-1246` (TTL, 50 chaves → `size === 5`, varredura, `ttlMs=0`) |
| **REV30-04 (A)** | `push.js:180-197` (upsert sem teto), `:150-166` (`listDevices` sem limite), `push.route.js:137-155` | **Teto de ativas por usuário**: `PUSH_MAX_SUBSCRIPTIONS_PER_USER` (env, padrão **10**). `upsertSubscription(..., { maxActive })` roda em transação (`immediate`) e chama `enforceActiveCap`: acima do teto revoga a ativa **mais antiga** (`created_at ASC, id ASC`) — **nunca** a que está sendo assinada/revivida; re-POST de endpoint já ativo não expulsa ninguém; revogadas retidas limitadas ao teto (as mais antigas por `revoked_at ASC, created_at ASC, id ASC` são apagadas) → no máx. `2 × teto` linhas por usuário. `listDevices(db, userId, limit)` com `LIMIT`; `/status` passa `2 × teto`. Rota continua devolvendo `201/200 { id }` (contrato inalterado) | `push.js:34-42`, `:160-181`, `:189-277`; `push.route.js:77-83`, `:133-143`, `:155-163`; `config.js:210-213`, `:280`; testes `push.test.js:1248-1331` (teto 3: 4º POST → 201 e a mais antiga revogada; linhas ≤ 6; `itens` ≤ 6) e `:1303-1331` (**11º POST com o teto padrão 10 → 201, `total: 10`, a 1ª vira `revogado:true`**); contrato `:563`, `:602`, §11.6 |
| **REV30-05 (P)** | `app/server/package.json:25` `"web-push": "^4.0.0"` | `"web-push": "4.0.0"` (exato, como as irmãs); `app/package-lock.json` (`packages.server.dependencies`) alinhado — o `node_modules/web-push` já estava em `4.0.0` (sem mudança de versão resolvida) | `package.json:25`; `package-lock.json:3250` |
| **REV30-06 (P)** | `push.js:29-31`, `016-push.sql:11-12`, `push.js:228-229` | Comentários: prefs nascem **só** do `PUT /api/push/prefs` (o `POST /subscriptions` não grava prefs); removido `prefsDefinidas:false` do comentário de `getPrefs`. Na `016-push.sql` mudou **só comentário** (nenhum DDL/tabela/índice; o runner registra por nome, sem checksum — `db.js:40-44`; a migração já aplicada em produção não é reexecutada) | `push.js:28-31`, `:305-307`; `016-push.sql:9-12` |
| **REV30-07 (P)** | `contrato-api.md:552` (GET com `429`) | GET `/api/push/status` → erros só `401` (GET não passa por `checkWrite`; ver §12.1 e `write-limit.js`) | `contrato-api.md:552` |
| **REV30-08 (P)** | `push.test.js:1133` (título «corpo invalido -> 400») | Título corrigido para «corpo invalido -> **204** sem revogar nada» (a asserção já era `204`) | `push.test.js:1133` |
| **REV30-09 (P)** | `README.md:218` (88 rotas) / `app/README.md:108` (88 rotas) — e o mesmo par em `:94`/`:109` ainda em 93 e migrações 001–016, contagens 33/269 | Alinhados ao real medido: **96 rotas HTTP** (as duas linhas + `README.md:94`), **001–017** (as duas), **server 35 arquivos · 319/319** (`README.md:42,94,219,271`; `app/README.md:80,111`). `docs/api/referencia.md` (e as linhas que o descrevem, `README.md:112,166,269`) **não** foram tocadas: é o doc de referência antigo, fora do destino | ver `git diff` de `README.md` / `app/README.md` |
| **REV30-10 (P)** | `contrato-api.md:566` («antes de revogar a sessão») | Redação corrigida: revoga na **mesma requisição, junto com a sessão** (o usuário é resolvido antes de a sessão ser revogada; a sessão sai primeiro e a assinatura em seguida) — igual a `auth.route.js:412-414` | `contrato-api.md:567` |
| **REV30-11 (P)** | `push.js:448` `inviteId: inviteId ?? ''` | `inviteId: inviteId ?? null` → `data.inviteId: null` (REV24-02); `tag` passou a `convite-${inviteId ?? ''}` (com `null` literal o `tag` viraria `convite-null`) | `push.js:103`, `:587`; testes `push.test.js:1088-1102` (notifier sem `inviteId` → `data.inviteId:null`, `tag:'convite-'`) e `:1421-1429` (builder) |
| **REV30-12 (P)** | `PUSH_ALLOWED_HOSTS` sem teste (`config.js:213-219`, `push.route.js:42-45`) | 3 testes novos: lista custom (`meu.push.example` aceita `https://a.meu.push.example/x` e recusa `fcm`); `*` aceita host público fora da lista padrão e ainda recusa `http`, IP literal, `localhost`, `.local`, `.internal`; **vazio** → lista padrão (fcm sim, host fora não) + assert do `config.pushAllowedHostSuffixes` | `push.test.js:1332-1419` |

## 2 · Decisão de desenho do teto (REV30-04) — registrada

- **Teto = ativas** (`PUSH_MAX_SUBSCRIPTIONS_PER_USER`, padrão 10). O excedente é **revogado**, não apagado: apagar deixaria o id **ausente** para o cliente, que (pelo contrato REV24-04) re-POSTa o ausente — com vários aparelhos isso viraria ping-pong de expulsão (o 11º expulsa o 10º, que re-POSTa e expulsa o 11º). Revogado (`revogado:true`) o cliente **não** reassina sozinho.
- **Linhas por usuário ≤ `2 × teto`** (10 ativas + até 10 revogadas retidas): ao expulsar, as revogadas mais antigas por `revoked_at` são apagadas; o housekeeping continua expurgando por `PUSH_RETENTION_DAYS` (7 dias). `GET /api/push/status` devolve `total` ≤ teto e `itens` ≤ `2 × teto` (`LIMIT` na query) — a lista nunca cresce sem limite.
- **Determinismo:** ativa mais antiga = `created_at ASC, id ASC` (desempate estável pelo id); revogada mais antiga = `revoked_at ASC, created_at ASC, id ASC`. A assinatura nova/revivida é sempre preservada.
- **Sem mudança de contrato de resposta:** `POST /subscriptions` continua `201/200 { id }`; a UI descobre a revogação pela próxima leitura de `/status`.

## 3 · Números

- `cd app/server && npm test` (01/01/2027): **35 arquivos · 319/319** verdes (antes deste card: 35 · 311; `push.test.js` **40/40**, era 32 — +8 casos).
- `cd app/server && npx vitest run test/push.test.js`: **40/40**.
- `grep -n '"\*' app/docs/operacao/push-vapid.md`: **0** (rc=1).
- Rotas: **96** (`contrato-rotas.test.js` intocado — nenhuma rota nova).

## 4 · Não verificado / limites

- Envio real a serviço de push (FCM/APNs/Mozilla/WNS) segue não exercitado (transporte stub); VAPID em produção (`fly secrets`) e rotação fora deste card.
- Sem carga/concorrência real do teto (transação SQLite serializada); os testes são unit/integração via `app.inject` + DB real.
- `npm ci` não foi rodado neste card (mudança só de range `^4.0.0` → `4.0.0` no `package.json` + entrada correspondente do `package-lock.json`; a versão instalada/resolvida já era `4.0.0`).
- Arquivos `app/web/`, `ux/` e catálogo pt-BR aparecem modificados no worktree por **outros cards** — não foram tocados nem incluídos no commit deste card.

## 5 · Como reproduzir

```bash
cd app/server
npm test                       # 35 arquivos · 319/319
npx vitest run test/push.test.js   # 40/40
grep -n '"\*' ../docs/operacao/push-vapid.md   # vazio
```

## SOURCES (NAVEGAÇÃO)

```
app\docs\fase-b\revisao-pu4-push-backend.md
 -> R-PU4: achados REV30-01…12 (arquivo:linha), veredito e foco
app\server\src\push.js
 -> REV30-03 (createVezDedupe), REV30-04 (enforceActiveCap/upsert/listDevices), REV30-06 (comentários), REV30-11 (inviteId ?? null)
app\server\src\routes\push.route.js
 -> REV30-04 (maxSubscriptions, itens limitado, upsert com maxActive)
app\server\src\config.js
 -> PUSH_MAX_SUBSCRIPTIONS_PER_USER (linha 213) e export (linha 280)
app\server\migrations\016-push.sql
 -> REV30-06 (comentário das prefs, sem mudança de DDL)
app\server\test\push.test.js
 -> REV30-03/04/11/12 (linhas 1088-1102 e 1215-1429) e título da REV30-08 (1133)
app\docs\fase-b\contrato-api.md
 -> §11.1 (552, 560, 563-564, 567), §11.2 (579), §11.4 (602), §11.6 (615-628)
app\docs\operacao\push-vapid.md
 -> :14 pareada; :30 comando sem `*`; :33 aviso «não copie o ***»; :79 PUSH_MAX_SUBSCRIPTIONS_PER_USER
app\server\package.json · app\package-lock.json
 -> web-push fixado em 4.0.0 (package.json:25; lock:3250)
README.md · app\README.md
 -> 96 rotas, 001–017, server 35 arquivos · 319/319
```
