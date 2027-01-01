# R-PU4b · Re-review curto do FIX-PU4 — confirmação dos REV30-01…12 (backend do Push)

- **Card:** R-PU4b (`t_4ed765fb`; DESTINO `app\docs\fase-b\revisao-pu4b-push-backend.md`) · **Data:** 01/01/2027 (America/Sao_Paulo).
- **Revisão de origem:** `app\docs\fase-b\revisao-pu4-push-backend.md` (R-PU4, `t_7e34a67a`, commits `89108fa`/`504c79c`) — **0 B · 4 A · 7 P**, achados REV30-01…12 (`:35-96`).
- **Objeto:** commit `fa9a8ae9088668b1e496cccb505d15176b32484c` — «fix(server): ajustes da revisao do PU4 (VAPID doc, dedupe, teto de assinaturas)» (backend-engineer, 01/01/2027 01:23:43 −0300; pai `11e6cb3`; **12 arquivos, +544/−54**) + evidência `evidencia\pos-fase-b\fixpu4-r30.md`.
- **HEAD revisado:** `9d67fb15bad12bfae12f7a316a238c7b90a3f07e` («docs(ui): ajustes da revisao R22 (SES2 sessoes UI)», 01:27:18). O main andou **duas vezes** durante o card, sempre com docs de outros cards e só em `ux\` + `evidencia` (`fa9a8ae` → `9d67fb1` R22/SES2 → `fb74289` «docs(ui): ajustes da revisao R20c (PU2 push UI)», 01:28:32) e **o recorte do FIX-PU4 não mudou**: `git diff --stat fa9a8ae..9d67fb1 -- app/server app/docs README.md app/README.md app/package-lock.json` = **vazio** e `git diff --stat 9d67fb1..fb74289 -- <mesmos paths>` = **vazio**. O worktree estava sujo com WIP de outros cards em `ux\` (nada em `app\`).
- **Método:** leitura de `git show fa9a8ae` completo (código, testes, docs, evidência), do estado dos arquivos citados no HEAD, do contrato §11 e do checklist do dono; `cd app\server && npm test` e `npx vitest run test/push.test.js`; `grep` dos resíduos (asterisco literal, `prefsDefinidas`, «a UI não distingue», contagens), `npm ls web-push`. Nada corrigido no produto; `web\` do original não lido; sem `kanban_create`; commit local, sem push.

---

## 1 · Veredito do FIX-PU4: **APROVADO**

**12/12 corrigidos · 0 ainda abertos · 0 bloqueadores · 0 achados novos** (2 observações residuais P, fora do mínimo dos achados, não pedem mudança — §3).

| Achado | Estado | Correção (arquivo:linha no HEAD `9d67fb1`) | Prova própria |
|---|---|---|---|
| **REV30-01** · `push-vapid.md:30` com `VAPID_PRIVATE_KEY="*<privateKey>"` (asterisco literal) e «pairada» | **CORRIGIDO** | `app\docs\operacao\push-vapid.md:30` — comando da Opção A só com `<publicKey>`/`<privateKey>`/`<seu-email>`; `:33` bloco «**Não copie um `***`**» (explica que o `*` literal reprova `invalid_private_key` e **desliga** o recurso); `:14` «pareada inválida» | `grep -n '"\*' app/docs/operacao/push-vapid.md` → **vazio** (rc=1); o único `***` do arquivo é a máscara em prosa de `:33`, fora de bloco de comando |
| **REV30-02** · bullet do `DELETE` ainda dizia «a linha fica; a UI não distingue» | **CORRIGIDO** | `app\docs\fase-b\contrato-api.md:564` — «`DELETE` marca `revoked_at`: a linha fica como **revogada** (`revogado:true`, retida `PUSH_RETENTION_DAYS` = 7 dias; depois vira ausente) — a UI distingue pelo flag (REV24-04)» | coerente com `:560` (`aparelhos`: `itens` com `revogado`, `total` = ativas) e com o código (`push.js:163-181`, `:283-302`); «a UI não distingue» só sobrevive na coluna «Antes» da tabela §11.6 (`:620`) |
| **REV30-03** · `Map` de dedupe de `vez` nunca podado | **CORRIGIDO** | `app\server\src\push.js:372-423` — `createVezDedupe` com TTL por entrada apagada **no acesso** (`:391-400`), varredura preguiçosa `maybePrune` no padrão do `ratelimit.js` (`:383-389`), teto LRU `VEZ_DEDUPE_MAX_ENTRIES = 1000` (`:43`, `:402-410`); `ttlMs <= 0` (`PUSH_VEZ_DEDUPE_SECONDS=0`) desliga e não guarda nada (`:403`); instância `:445`; `deliver` usa `isSuppressed`/`mark` (`:536`, `:545`); `vezDedupeSize()` `:683-685` | teste `push.test.js:1216-1246`: suprime em +1 ms, libera e apaga em +30 000 ms (`size()===0`); 50 chaves com `maxEntries:5` → `size()===5`, `vez:49` suprime / `vez:0` não; varredura após a janela zera; `ttlMs:0` → `size()===0` e não suprime — verde |
| **REV30-04** · sem teto de assinaturas por usuário; `itens` sem limite | **CORRIGIDO** | `push.js:40-41` (`PUSH_MAX_SUBSCRIPTIONS_PER_USER = 10`, `PUSH_DEVICES_ITENS_FACTOR = 2`); `:196-232` `enforceActiveCap` (revoga a ativa mais antiga `created_at ASC, id ASC` fora do `keepId` — `UPDATE` em `:210`; apaga revogadas acima do teto por `revoked_at ASC, created_at ASC, id ASC` — `DELETE` em `:228`); `:242-276` `upsertSubscription(..., { maxActive })` em `db.transaction(...).immediate()` (`:251`, `:275`, devolve `{ id, created, revoked }`); `:163-181` `listDevices(db, userId, limit)` com `LIMIT ?` (`:172-178`); rota `push.route.js:80-83` (`maxSubscriptions`/`maxDevicesItens`), `:142` (`itens` limitado a `2 × teto`), `:162` (`{ maxActive: maxSubscriptions }`); `config.js:213` (`positiveOr(..., 10)` — `0`/negativo cai no padrão, `:23-26`) e `:280` (export) | testes `push.test.js:1248-1301` (teto 3: 4º POST → **201**, `total:3`, revogada = `subs[0]`, re-POST de ativo → 200 **sem** expulsar, +8 POSTs → linhas ≤ 6, `itens` ≤ 6, revogadas ≤ 3) e `:1303-1330` (11º POST com o padrão 10 → **201**, `total:10`, `itens:11`, revogada = `ids[0]`); contrato `:560`, `:563` (bullet novo do teto), `:602` (env), §11.6 `:622`; `push-vapid.md:79` (env) |
| **REV30-05** · `"web-push": "^4.0.0"` | **CORRIGIDO** | `app\server\package.json:25` → `"web-push": "4.0.0"`; `app\package-lock.json:3250` (`packages.server.dependencies`) e `:3127-3129` (`node_modules/web-push` 4.0.0) | `npm ls web-push` → `@mestral/server@0.1.0 → web-push@4.0.0` (lock = pin = instalado; `npm ci` completo não rodado, declarado na evidência) |
| **REV30-06** · comentários citavam `prefs` no `POST /subscriptions` e `prefsDefinidas` | **CORRIGIDO** | `push.js:28-31` («As prefs nascem SO de um `PUT /api/push/prefs` (o `POST /subscriptions` nao grava prefs)»); `:306-307` sem `prefsDefinidas`; `016-push.sql:11-12` só comentário (DDL intocado — `:17-35` iguais) | `grep prefsDefinidas` em `app/server/src` e `app/server/migrations` → **0** (única citação é a tabela histórica §11.6, `contrato-api.md:624`); runner registra por **nome** (`db.js:31-51`), sem checksum — a 016 já aplicada não reexecuta |
| **REV30-07** · `GET /api/push/status` listava `429` | **CORRIGIDO** | `contrato-api.md:552` — linha do `GET`: erros só `401` | os outros `429` do §11 são das 4 escritas (`:553-556`), do rate limit de escrita (`:565`) e de falhas de envio (`:580`); §11.6 `:625` aponta §12.1 (existe, `:636`) |
| **REV30-08** · título do teste dizia «corpo invalido -> 400» | **CORRIGIDO** | `push.test.js:1149` — «… corpo invalido -> **204** sem revogar nada» | asserção segue `expect(bad.statusCode).toBe(204)` em `:1167` (contrato «Sempre `204`», `:567`) |
| **REV30-09** · `README.md:218` e `app\README.md:108` com «88 rotas» | **CORRIGIDO** (mínimo) | `README.md:218` «**96 rotas HTTP**»; `app\README.md:108` «**96 rotas**»; de quebra `README.md:94` (96 · 001–017 · 35 arquivos · 319), `app\README.md:109` (001–017) e as contagens 35/319 em `README.md:42,219,271` e `app\README.md:80,111` | confere com `contrato-api.md:4` (96) e com a suíte real (35 · 319, §2); resíduo de outras linhas em §3 |
| **REV30-10** · contrato dizia que o logout revoga «antes» da sessão | **CORRIGIDO** | `contrato-api.md:567` — «na mesma requisição, **junto com a sessão** (o usuário é resolvido antes de a sessão ser revogada; a sessão sai primeiro e a assinatura em seguida)» | confere com `auth.route.js:412-414` (`getSessionUser` → `revokeSession` → `revokeSubscription`) |
| **REV30-11** · `inviteId: inviteId ?? ''` na chamada → `data.inviteId:''` | **CORRIGIDO** | `push.js:109` `inviteId: inviteId ?? null` (builder); `:103` `tag: convite-${inviteId ?? ''}` (não vira `convite-null`); `:587` `inviteId: inviteId ?? null` em `notifyInviteAccepted` | testes `push.test.js:1088-1101` (notifier sem `inviteId` → `payload.data.inviteId === null`, `tag === 'convite-'`) e `:1421-1429` (builder com `null` e com `'inv-9'`) — verdes |
| **REV30-12** · `PUSH_ALLOWED_HOSTS` sem teste | **CORRIGIDO** | testes em `push.test.js`: `:1332-1358` lista custom (`meu.push.example` aceita `https://a.meu.push.example/x` e recusa `fcm` → `400 invalid_input`); `:1360-1387` `*` aceita host público e ainda recusa `http`, `127.0.0.1`, `localhost`, `app.local`, `interno.internal`; `:1389-1419` vazio → lista padrão (fcm sim, fora não) | todos com assert de `config.pushAllowedHostSuffixes` (`:1334`, `:1362`, `:1391`) e pela rota real — verdes na suíte |

---

## 2 · Testes e números — rodados de verdade (01/01/2027)

| Suíte | Comando | Resultado |
|---|---|---|
| Server (tudo) | `cd app\server && npm test` (01:25:52) | **35 arquivos · 319/319** (10,15 s, Vitest 5.1.2) — igual ao declarado (`fixpu4-r30.md:35`); +8 casos vs. o R-PU4 (35 · 311) |
| `push.test.js` | `npx vitest run test/push.test.js` (01:26:39) | **40/40** (2,77 s) — eram 32 no R-PU4; +8 novos (REV30-03 ×1, REV30-04 ×2, REV30-12 ×3, REV30-11 ×2) |
| Resíduos | `grep` | `"*` em `push-vapid.md` → 0 (rc=1); `prefsDefinidas` no código → 0; `prefs iniciais do POST` → 0; «a UI não distingue» no contrato → só na coluna «Antes» (§11.6) |
| `web-push` | `npm ls web-push` | `4.0.0` (pin = lock = instalado) |
| `npm ci` / web / e2e | — | **não** rodei: fora do recorte (o FIX não toca `app/web`, `app/e2e`, `ux/` nem muda versão resolvida) |

- **Regressão:** nenhuma observada — `git show --stat fa9a8ae` = 12 arquivos, todos do recorte (`push.js`, `push.route.js`, `config.js`, `016-push.sql`, `package.json`, `package-lock.json`, `push.test.js`, `push-vapid.md`, `contrato-api.md`, `README.md`, `app/README.md`, `fixpu4-r30.md`); suíte 319/319; nada de `app/web`, `app/e2e`, `ux/` ou `web\` do original.
- **Os testes novos pegam o defeito?** Sim, por construção: o dedupe é exercitado pela unidade exportada (`createVezDedupe`, `:1217`) com TTL/varredura/teto; o teto e o `PUSH_ALLOWED_HOSTS` rodam pela rota real (`createTestContext` + DB real + `app.inject`, `:1248`, `:1303`, `:1332`, `:1360`, `:1389`); o REV30-11 cobre builder e notifier (`:1421`, `:1088`). O título do REV30-08 foi corrigido sem afrouxar a asserção (`:1149`/`:1167`).
- **Conferência do teto por leitura própria:** ativas ≤ teto e revogadas ≤ teto após cada upsert (o `DELETE` em `:228` corta o excedente), logo linhas ≤ `2 × teto` e `itens` (LIMIT `2 × teto`, `push.route.js:142`) nunca trunca linha existente; `revoke-others`/`DELETE` não aumentam o total de linhas, só mudam `revoked_at`. O invariante fecha.

---

## 3 · Observações residuais (P, não reabrem) e o que não verifiquei

- **Resíduo de contagem de rotas (fora do mínimo do REV30-09):** `README.md:166` («Contrato de API (88 rotas HTTP + WS…)») e `README.md:269` («contrato (88 rotas + WS)») ainda descrevem o `contrato-api.md` (hoje 96) com o número antigo; `README.md:100` e `:112` são o doc legado `docs\api\referencia.md` (não tocado de propósito, conforme a evidência). Não reabre o achado — o mínimo pedido (as duas linhas de contagem de rotas, `README.md:218` / `app\README.md:108`) foi cumprido; sugestão de alinhar `:166/:269` a 96 num próximo card de docs.
- **Teto só no upsert:** `enforceActiveCap` roda em `upsertSubscription`; um usuário com mais linhas que `2 × teto` **herdadas de antes do FIX** veria `total > teto` até o próximo POST, e nesse caso hipotético `itens` (`ORDER BY created_at ASC LIMIT 2×teto`, `push.js:163-181`) cortaria as linhas mais novas. Inalcançável no estado atual (recurso nasceu no PU4, sem carga anterior > 20 linhas); anotado por transparência, sem ação.
- **Linha revivida mantém `created_at`:** re-POST que revive uma revogada é protegida pelo `keepId` nessa chamada (`push.js:210-214`), mas, mantendo o `created_at` original, é a primeira candidata a expulsão no POST seguinte — coerente com o contrato (`created_at ASC, id ASC`, `contrato-api.md:563`); só registro.
- **Não verifiquei:** envio real a FCM/APNs/Mozilla/WNS (transporte stub, como antes); `npm ci` completo; produção (`fly secrets`) e rotação de VAPID; carga/concorrência real do teto e do limiter (SQLite serializa; os testes são `app.inject` + DB real); UI do push (PU5, outro card); `web\` do original (proibido — o FIX não o toca); e2e/smoke completos; `README.md`/`app\README.md` contra o `npm test -w web` (contagem web 24 · 241 não remedida aquí — fora do recorte).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\revisao-pu4-push-backend.md
 -> R-PU4: achados REV30-01…12 (:35-96), veredito (:10-31), foco (:99-140), HEAD/números (:144-148)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpu4-r30.md
 -> :9-24 achado a achado; :26-31 decisão do teto; :33-38 números; :40-45 limites
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\push.js
 -> :28-31 comentário REV30-06; :40-43 constantes (teto, fator, VEZ_DEDUPE_MAX_ENTRIES); :103/:109 builder REV30-11; :136-152 listActiveSubscriptions (inalterado); :163-181 listDevices com LIMIT; :196-232 enforceActiveCap; :242-276 upsertSubscription transacional; :306-307 getPrefs sem prefsDefinidas; :372-423 createVezDedupe; :445 instância; :536/:545 uso no deliver; :587 notifyInviteAccepted; :683-685 vezDedupeSize
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\push.route.js
 -> :80-83 maxSubscriptions/maxDevicesItens; :142 itens com limite; :153-163 upsert com { maxActive }
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\config.js
 -> :16-26 nonNegativeOr/positiveOr (0/negativo → padrão); :213 PUSH_MAX_SUBSCRIPTIONS_PER_USER; :280 export
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\auth.route.js
 -> :412-414 ordem getSessionUser → revokeSession → revokeSubscription
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\db.js
 -> :31-51 runner de migrações (transação + schema_migrations por nome, sem checksum)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\migrations\016-push.sql
 -> :9-12 comentário REV30-06 (DDL :17-35 intocado)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\push.test.js
 -> :1088-1101 REV30-11 notifier; :1149 título REV30-08 (+ assert :1167); :1216-1246 REV30-03; :1248-1301 e :1303-1330 REV30-04; :1332-1358, :1360-1387, :1389-1419 REV30-12; :1421-1429 REV30-11 builder
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\contrato-api.md
 -> :4 contagem 96; :544-556 §11.1 tabela (:552 GET só 401; :553-556 escritas com 429); :560 aparelhos; :563 teto; :564 DELETE reescrito (REV30-02); :565 rate limit; :567 logout (REV30-10); :580 falhas; :584-589 §11.3; :590-604 §11.4 (:602 PUSH_MAX_SUBSCRIPTIONS_PER_USER); :606-613 §11.5 (REV24); :615-628 §11.6 (REV30); :636 §12.1
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\operacao\push-vapid.md
 -> :14 «pareada inválida»; :30 comando sem `*`; :33 aviso «não copie o ***»; :79 PUSH_MAX_SUBSCRIPTIONS_PER_USER
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\package.json · app\package-lock.json
 -> package.json:25 "web-push": "4.0.0"; package-lock.json:3127-3129 node_modules/web-push e :3250 packages.server.dependencies
C:\Users\jonna\Documents\mestral-rpg-ui-driven\README.md · app\README.md
 -> README.md:42,94,218,219,271 e :100,112,166,269 (resíduo de 88 rotas); app\README.md:39,80,108,109,111
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ (git)
 -> fa9a8ae (FIX-PU4) → 9d67fb1 (HEAD revisado; só ux/ + evidencia de outro card) → fb74289 (outro card, idem); `git diff --stat fa9a8ae..9d67fb1` e `9d67fb1..fb74289` em `app/server app/docs README.md app/README.md app/package-lock.json` = vazios
```
