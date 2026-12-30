# Segurança — segunda passada (pós-BF/FF) e baseline de produção

- **Card:** P5 · **Data:** 2026-12-30 · **Workspace:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven`
- **Alvo de leitura:** `app\server`, `app\web`, `app\docs\fase-b\{seguranca,contrato-api,deploy-fly}.md`, `evidencia\fase-b\correcoes-{backend,frontend}.md`, `decisoes\ADR-0011-sessao-auth.md`; produção `https://mestral-rpg.fly.dev`.
- **Regras cumpridas:** nenhum código de aplicação editado; nenhum arquivo/deploy alterado; original `mestral-rpg-app` não foi lido (nem `web\`); em produção só **GET/HEAD e POST de validação de erro** (sem sessão, sem carga, sem brute force, sem criar registros).
- **Método:** leitura estática com `arquivo:linha`, execução das suítes (`npm test` em `app/server` e `app/web`), `npm audit --json` nos dois workspaces e sondas `curl` com timeout em produção (headers/corpo salvos em scratch do perfil, não no repo).
- **Identidade do que está no ar:** o `index.html` de produção tem o mesmo SHA-256 do `app/web/dist/index.html` (`273dee39dcec2da7…`, 6044 B) e o `sw.js` de produção traz `const VERSION = '6fd9f59f922b'`, igual a `app/web/dist/sw.js` — **produção roda o build pós-FF + BF** (confirmado também por comportamento: rota antiga `POST /api/auth/password-reset` → 404 e nova `POST /api/auth/change-password` → 401, ver §4).

---

## 1 · Reverificação S-01…S-10

| Achado | Classe B5 | Status atual | Evidência (`arquivo:linha`) | Como foi testado |
|---|---|---|---|---|
| **S-01** reset delegado ao GM ⇒ tomada de conta global | Bloqueador | **Fechado** | Rotas antigas e módulos **não existem** (`ls app/server/src/password-reset.js app/server/src/routes/password-reset.route.js` → *No such file*). Nova rota `POST /api/auth/change-password`: `app/server/src/routes/password-change.route.js:11` (Zod `strictObject`), `:24-44` (`requireAuth`, `Origin`, `400 invalid_input`, `401 invalid_credentials`, `200 {user}` + cookie novo). Implementação `app/server/src/auth.js:133-159` (confere **senha atual** com argon2, `UPDATE sessions … revoked_at` para **todas** as sessões do usuário, abre 1 nova em transação `immediate`). Cota 120/min na família sensível: `app/server/src/write-limit.js:57-58`. Web: `/redefinir-senha` virou «Trocar senha» autenticada (`app/web/src/screens/Publicas.jsx:147-192`, `noAuthRedirect` no 401 em `:162-163`); `grep -rn "password-reset\|reset_invalid" app/web/src` → vazio. | Automático: `test/routes-coverage.test.js:446` («troca de senha autenticada (S-01): 401 sem sessao, 401 atual errada, 200 + cookie novo revoga antigas, extra -> 400») e `:503-516` (rotas antigas → 404); `test/contrato-rotas.test.js:93` (75 rotas). Suítes: **18 arquivos · 105/105** (server). Dinâmico em prod: `POST /api/auth/change-password` sem sessão → **401**; `POST /api/auth/password-reset` → **404**. |
| **S-02** outbox global e sobrevive à expiração de sessão | Atrito | **Fechado** | `app/web/src/outbox.js:6-9` (`OUTBOX_PREFIX` + `outboxKey(userId)`), `:18-40` (`lerFila`/`salvarFila` só mantêm itens com `autorId === userId`), `:44-54` (`enfileirar` exige `autorId`), `:77-80` (`limparFilaLegada` apaga a chave global antiga), `:82+` (`drenarFila` descarta item de outro `autorId` sem enviar). Consumo: `app/web/src/context/CampaignContext.jsx:42` (`fila: lerFila(uid)`), `:211-232` (drena só a fila do `uid`; guarda em `:216`), `:255-261` (`enfileirarItem`). Limpeza no 401: `app/web/src/context/AuthContext.jsx:17-24` (`limparLocal`: cache local, fila do uid, fila legada, ajuda, caches do SW) chamada em `:69-79`. | Automático: `app/web/test/outbox.test.js:24` (fila de A não aparece/drena para B) e `:41` (item de outro autor descartado), `:52` (sem `autorId` recusado), `:87` (`limparFilaLegada`); `app/web/test/auth-401.test.jsx:24` (401 limpa fila + legada). Suítes: **12 arquivos · 118/118** (web). |
| **S-03** idempotência sem escopo de dono | Atrito | **Fechado** | `app/server/src/request-id.js:84` (`scopedRequestId(scope, ownerId, requestId)` → `campaign-<userId>-<requestId>`); `app/server/src/routes/campaigns.route.js:60-73` (chave escopada + `JOIN memberships … AND m.user_id = ?`), `:91-99` (colisão de índice só devolve campanha do próprio com membership); `app/server/src/routes/transfer.route.js:61-78` (mesmo JOIN + `findImportedCampaign(db, importKey, userId)` com membership). | Automático: `test/routes-coverage.test.js:519` («idempotencia de campanha escopada ao dono (S-03)» — dois usuários com o mesmo `requestId` criam campanhas distintas; retry só devolve a do próprio). |
| **S-04** import cria membership sem consentimento / oráculo de e-mail | Atrito | **Fechado** | `app/server/src/transfer/import.js:110-120` (bloco de memberships removido; só o e-mail do importador entra em `ownerByEmail`; `membersIgnored = data.members.length`), `:384-386` (`summary.members: 0`, `membersIgnored`). Não há contagem de e-mails existentes. | Automático: `test/export-import.test.js:143` («S-04/BF: import NÃO cria memberships para terceiros» — `p1` fica fora, único membership é o importador, `summary.members === 0`, personagens com owner = importador). |
| **S-05** health/metrics públicos, sem cota, probe de escrita por chamada | Atrito | **Fechado** | `app/server/src/routes/health.route.js:298-314` (cache por instância, padrão 5 s via `ctx.config.healthCacheMs`; `currentHealth()` usado por `/api/health` e `/api/metrics` em `:309-322`); `app/server/src/write-limit.js:43-46` (`isProbeRead` = GET/HEAD em `PROBE_PATHS`), `:112-119` (limitador fixo por IP), `:140-142` (aplicado no `checkIp` antes da auth); `app/server/src/config.js:65-67` (`healthCacheMs`, `probeRateLimitWindowMs`, `probeRateLimitPerIp`, padrão 120/min). | Automático: `test/correcoes-seguranca.test.js:4-59` (muda o banco e o valor cacheado permanece; 5ª chamada → 429 `too_many_requests` + `Retry-After`; outro IP → 200; `HEALTH_CACHE_MS=0` desliga). Em prod: `/api/health` e `/api/metrics` → 200 (público por contrato; risco de informação segue aceito, §6). |
| **S-06** sem teto de sockets WS | Atrito | **Fechado** | `app/server/src/ws.js:17-18` (`DEFAULT_MAX_SOCKETS_PER_USER = 5`, `…_PER_IP = 50`), `:98-99` (configuráveis), `:394-416` (conta sockets por usuário/IP no handshake; excedente **fecha com 4408 `too_many_connections`** e loga `ws_connection_rejected`; libera ao fechar). | Automático: `test/ws.test.js:248` («S-06/BF: teto de sockets por usuario no handshake (6o fecha 4408; libera ao fechar)»). |
| **S-07** cache do SW/local sobrevive ao 401; escopo nasce `anon` | Polimento | **Fechado** | `app/web/src/context/AuthContext.jsx:17-24` (`limparLocal`) e `:68-85` (handler único `on401`: limpa cache local, fila do uid + legada, ajuda, `CLEAR_CACHES` via `limparCachesSW`, preserva `voltar` e redireciona para `/entrar?motivo=sessao&voltar=…`); `app/web/src/App.jsx` **sem** handler duplicado (`grep -n "nao-autorizado\|on401" app/web/src/App.jsx` → vazio); `app/web/sw/sw-template.js:19-20,27-47` (escopo persistido em `mestral-meta`/`/__escopo__`), `:64-91` (`SET_SCOPE` grava, `CLEAR_CACHES` zera escopo e caches), `:106-108` (`redeApi`: enquanto `anon`, `return fetch(req)` sem ler/gravar cache); `app/web/src/pwa.js:130-140` e `:195-196` (reenvia `SET_SCOPE` no `controllerchange`). | Automático: `app/web/test/pwa.test.js:68-76` (meta persistido, `anon` antes de qualquer cache, `redeApi` retorna antes de `caches.open`); `app/web/test/auth-401.test.jsx:24` (401 limpa cache/fila/legada/ajuda). Suítes web 118/118. |
| **S-08** docs diziam «6 chars» e implementação emitia 43 | Polimento | **Fechado** | `app/docs/fase-b/contrato-api.md:214` (nota BF/S-01: rotas de reset removidas, token de 43 chars deixou de existir), `decisoes/ADR-0011-sessao-auth.md:13,21` (texto riscado + decisão corrigida), `app/docs/fase-b/arquitetura.md:216` (cookie/sessão, sem «6 chars»). `grep -rn "6 chars\|6 caracteres" app/docs app/decisoes decisoes` → só referências históricas marcadas em `seguranca.md:195-200` (snapshot B5) e `implementacao-servidor.md:65` (registro da correção). | Revisão textual (grep acima) + ausência dos arquivos de reset (`ls` acima). |
| **S-09** Zod não estrito aceitava chave extra | Polimento | **Fechado** | `grep -rn "z\.object" app/server/src` → **nenhuma** ocorrência; todas as rotas usam `z.strictObject`: `auth.route.js:16,22`, `campaigns.route.js:11,19`, `characters.route.js:64,70`, `events.route.js:8,18`, `invites.route.js:17,23`, `password-change.route.js:11`, `rolls.route.js:13`, `notes.route.js:31,43`, `handout.route.js:15`, `sessions.route.js:27,36`, `statblocks.route.js:25,35`, `catalog.route.js:18,24`, `combat.route.js:37,49,68,88,103,111,119,133`. | Automático: `test/correcoes-seguranca.test.js:61-70` («setup, login, campanha, PATCH, mensagem, convite e aceite são estritos» → 400 `invalid_input`); `routes-coverage.test.js:462` (change-password com chave extra → 400). |
| **S-10** import resolve retrato por fingerprint global | Polimento | **Fechado** | `app/server/src/transfer/import.js:131-144` (`findUploadByFingerprint` com `AND (u.created_by = ? OR EXISTS (SELECT 1 FROM memberships m WHERE m.campaign_id = u.campaign_id AND m.user_id = ? AND m.role = 'gm'))`), `:155-162` (chamada com `userId` nas duas posições; `null` → não copia). | Automático: `test/export-import.test.js:247` («S-10/BF: import só resolve retrato de upload de campanha em que o importador é GM/criador» — ladrão: `summary.portraits === 0` e `portrait_upload_id NULL`; GM dono resolve 1). |

**Contagem da reverificação:** **10 fechados · 0 parciais · 0 abertos** (os 10 achados do B5 estão fechados no código atual).

### 1.1 · Regressão executada nesta passada (`npm test`)

| Suíte | Comando | Resultado real |
|---|---|---|
| Servidor | `cd app/server && npm test` | **18 arquivos · 105/105 testes verdes** (vitest 5.1.2, ~5,0 s) |
| Web | `cd app/web && npm test` | **12 arquivos · 118/118 testes verdes** (vitest, ~5,6 s) |

---

## 2 · Achados novos remanescentes (pós-correção)

Nenhum Bloqueador (B) ou Atrito (A) novo encontrado na superfície não intrusiva. Achados novos são de **polimento (P)** / divergência de polimento HTTP, sem vazamento de dados:

| ID | Classe | Achado | Evidência | Por que P |
|---|---|---|---|---|
| **S2-01** | **P** | **Método HTTP errado em rota `/api/*` devolve `404 {"error":"not_found"}`, não `405`**; e, quando o método é mutante e o `Origin` está ausente em produção, o hook global de CSRF responde **403 `forbidden` antes** de chegar ao 404. Não há tratamento de `405`/`Allow` no servidor. | `app/server/src/app.js:288-308` (`setNotFoundHandler`: `/api` ou não-GET → 404 JSON; sem `405`/`Allow`). Em prod: `PATCH /api/health` (com Origin) → **404**; `DELETE /api/campaigns` (com Origin) → **404**; `DELETE /api/auth/login` (com Origin) → **404**; `PUT /api/health` (sem Origin) → **403**; `OPTIONS /api/campaigns` → **404**. | Sem efeito de segurança (não expõe nada; o 403 do CSRF é fail-closed). Só diverge da semântica HTTP; o contrato (`contrato-api.md`) também não promete 405. Recomendação: responder 405 + `Allow` quando o path existe para outro método, ou registrar no contrato que a rota inexistente-para-o-método é 404. |
| **S2-02** | **P** | **Fallback da SPA responde `200 text/html` (index.html) para qualquer `GET` fora de `/api` — inclusive `/.env`, `/.git/config`, `/package.json`, `/assets/`, `/assets/nao-existe.js`** (soft-404). O corpo é exatamente o `index.html` (6044 B, mesmo SHA-256), **sem** conteúdo de arquivo, sem stack trace, sem listagem de diretório; `/api/*` continua 404 JSON. | `app/server/src/app.js:288-306` (fallback: `url.startsWith('/api') \|\| method !== 'GET'` → 404; senão envia `index.html`); prod: `GET /.env`, `/.git/config`, `/package.json`, `/server/src/server.js`, `/assets/`, `/assets/nao-existe.js` → **200** + `content-type: text/html` + corpo `<!doctype html> … <title>Mestral RPG</title>` (6044 B); `GET /api/.env` → **404** `not_found`. | Não há vazamento de segredo nem index de diretório. O 200 mascara ausência de assets/arquivos (cache e monitoramento) e contraria a expectativa «arquivo sensível → 404». Recomendação: devolver 404 para caminhos com extensão/segmentos de arquivo (`/assets/…`, `/.env`, `/.git/…`, `*.js|css|map|json` fora de rotas conhecidas) e manter o fallback só nas rotas do roteador SPA. |
| **S2-03** | **P** | **Headers de endurecimento opcionais ausentes** (`Permissions-Policy`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`) e `server: Fly/…` visível (banner do edge do Fly, não do app). Os headers exigidos estão todos presentes (ver §4). | Resposta de `GET /`, `/api/health` e `/sw.js`: presentes `content-security-policy`, `strict-transport-security`, `x-content-type-options: nosniff`, `referrer-policy: same-origin`, `x-frame-options: DENY`; ausentes os três opcionais acima. | Hardening opcional (defesa em profundidade), sem vulnerabilidade associada. Recomendação: adicionar `Permissions-Policy: camera=(), microphone=(), geolocation=()` e `Cross-Origin-Opener-Policy: same-origin` no hook `onSend` de `app.js`. |

---

## 3 · `npm audit` (saída real)

O workspace npm é único (`app/package-lock.json`, workspaces `server`/`web`), então os dois comandos leem o mesmo grafo.

| Comando | Vulnerabilidades | Dependências |
|---|---|---|
| `cd app/server && npm audit --json` | **total 0** — info 0 · low 0 · moderate 0 · high 0 · critical 0 | prod 86 · dev 114 · optional 42 · peer 11 · **total 212** |
| `cd app/web && npm audit --json` | **total 0** — info 0 · low 0 · moderate 0 · high 0 · critical 0 | prod 86 · dev 114 · optional 42 · peer 11 · **total 212** |

- **Remediado:** nada pendente — 0 advisories contra o lock atual (mesmo resultado do B5, sem mudança de dependências; BF/FF não adicionaram pacotes).
- **Pendente:** nada no `npm audit`. Limitação: o `npm audit` só vê advisories públicos do registry; sem SCA/SAST dedicado (`osv-scanner`/`semgrep`) nesta passada (ver §5).

---

## 4 · Baseline de produção — `https://mestral-rpg.fly.dev` (não intrusivo)

Sondas realizadas em 2026-12-30 com `curl --max-time 30` (saída salva em scratch do perfil, fora do repo). Nenhuma sessão foi criada; nenhum registro em banco.

### 4.1 · Cabeçalhos de segurança, cache e TLS

| Verificação | Resultado real |
|---|---|
| `GET /` (HTML) | `200`; `content-type: text/html; charset=utf-8`; `cache-control: no-cache`; `x-content-type-options: nosniff`; `referrer-policy: same-origin`; `x-frame-options: DENY`; `content-security-policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'`; `strict-transport-security: max-age=31536000; includeSubDomains`; `etag`/`last-modified` (2026-12-30 04:36:13 GMT) |
| `GET /api/health` (API) | `200`; mesmos headers de segurança (CSP/HSTS/nosniff/Referrer-Policy/X-Frame-Options/frame-ancestors); `cache-control: no-store`; `x-request-id: <uuid>` |
| `GET /sw.js` | `200`; `content-type: application/javascript; charset=utf-8`; `cache-control: no-cache`; mesmos headers de segurança |
| `http://mestral-rpg.fly.dev/api/health` | `301 Moved Permanently` → `location: https://mestral-rpg.fly.dev/api/health` (force_https do edge) |
| Certificado TLS | `subject=CN=*.fly.dev; issuer=C=US, O=Let's Encrypt, CN=YE1; notBefore=Dec 18 09:02:44 2026 GMT; notAfter=Mar 18 09:02:43 2027 GMT; SAN: DNS:*.fly.dev` (hash do leaf não expirado; cadeia validada pelo cliente `curl` sem `-k`) |
| `Permissions-Policy` / `COOP` / `CORP` | **ausentes** → achado **S2-03** (P) |
| Banner `server: Fly/4477299af (2026-12-18)` | vem do edge do Fly, não do app (`app.js` não define `server`); informativo |

### 4.2 · Cookies (observados de forma passiva, sem autenticar)

| Observação | Evidência |
|---|---|
| `POST /api/auth/logout` sem sessão (com `Origin`) → `204 No Content` e `Set-Cookie` de **limpeza** do cookie `mestral_sid` | Atributos lidos do header (valor descartado): `mestral_sid=…; Max-Age=0; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=Lax` |
| Mesmos atributos no cookie de sessão emitido | `app/server/src/auth.js:5` (`SESSION_COOKIE = 'mestral_sid'`), `:197-205` (`setSessionCookie`: `httpOnly: true`, `sameSite: 'lax'`, `secure: config.secureCookies`, `path: '/'`) e `:208-213` (`clearCookie` com os mesmos atributos); `COOKIE_SECURE=true`/`NODE_ENV=production` no `fly.toml` (ver `deploy-fly.md:40-52`). **`Set-Cookie` de login com sessão válida não foi observado em produção** porque não usei credenciais nem criei sessão (ver §5). |

### 4.3 · Autorização, validação e erros

| Sonda (comando real) | Status | Corpo |
|---|---|---|
| `GET /api/campaigns` sem sessão | **401** `{"error":"unauthorized"}` | sem dados |
| `POST /api/campaigns` `{}` + `Origin: https://mestral-rpg.fly.dev` sem sessão | **401** `{"error":"unauthorized"}` | — |
| `GET /api/campaigns/abc/export` sem sessão | **401** `{"error":"unauthorized"}` | — |
| `GET /api/auth/me` sem sessão | **401** `{"error":"unauthorized"}` | — |
| `POST /api/auth/change-password` `{}` + Origin sem sessão (rota nova BF/S-01) | **401** `{"error":"unauthorized"}` | rota existe |
| `POST /api/auth/password-reset` `{}` + Origin (rota antiga, S-01) | **404** `{"error":"not_found"}` | rota removida |
| `POST /api/auth/login` sem `Origin` (CSRF) | **403** `{"error":"forbidden"}` | fail-closed |
| `POST /api/auth/login` com Origin e JSON inválido (`{"email":`) | **400** `{"error":"invalid_input"}` | sem stack trace |
| `POST /api/auth/login` com Origin, `email` inexistente (`…@example.invalid`) | **401** `{"error":"invalid_credentials"}` | erro uniforme, **sem** `Set-Cookie`, sem distinguir motivo |
| `POST /api/auth/login` com Origin e corpo de **~20 KiB** (limite 16 KiB) | **413** `{"error":"payload_too_large"}` | cortado pelo bodyLimit |
| `GET /api/nao-existe` | **404** `{"error":"not_found"}` | JSON, sem stack/PII |
| `GET /api/.env` | **404** `{"error":"not_found"}` | — |
| `GET /api/auth/setup` (método errado) | **404** `{"error":"not_found"}` | S2-01 |
| `PATCH /api/health` + Origin / `DELETE /api/campaigns` + Origin / `DELETE /api/auth/login` + Origin | **404** `{"error":"not_found"}` | S2-01 (405 não implementado) |
| `PUT /api/health` sem Origin / `PUT /api/auth/setup` + Origin | **403** `{"error":"forbidden"}` / **404** `{"error":"not_found"}` | CSRF antes do roteamento (fail-closed) |
| `OPTIONS /api/campaigns` | **404** | sem CORS (esperado) |

### 4.4 · Health check, métricas e arquivos sensíveis

| Sonda | Resultado |
|---|---|
| `GET /api/health` | **200** `{"status":"ok","rssMb":87,"wsClients":0,"db":{"ok":true,"readonly":false,"writable":true},"dbBytes":479232,"walBytes":61832,"schemaVersion":"013-death-save-events.sql","lastBackupAt":null}` — público por contrato (risco de informação aceito, §6); cache 5 s + cota 120/min por IP no código (`health.route.js:298-314`, `write-limit.js:140-142`) |
| `GET /api/metrics` | **200** `text/plain; version=0.0.4` — séries Prometheus (`mestral_up 1`, `mestral_rss_bytes`, `mestral_db_bytes`, `mestral_schema_migration_info{latest="013-death-save-events.sql"} 1`, contadores HTTP/WS). Varredura por `secret|token|password|key|email|@|DATA_DIR` no corpo: **só** comentários com o nome da variável `DATA_DIR` (`# HELP … DATA_DIR gravável`) e contadores — **nenhum valor de segredo, e-mail ou caminho absoluto** |
| `GET /.env`, `GET /.git/config`, `GET /package.json`, `GET /server/src/server.js`, `GET /assets/`, `GET /assets/nao-existe.js` | **200** `text/html` = `index.html` (6044 B, mesmo SHA-256 de `dist/index.html`) — **sem** conteúdo de arquivo, sem listagem de diretório (S2-02) |
| `GET /sw.js` | 200 (Service Worker servido, 8297 B, `VERSION 6fd9f59f922b`) |
| HTML (`GET /`) varredura por `secret|token|password|api_key|fly_|DATABASE|DATA_DIR|/data` | **nenhuma ocorrência**; `index.html` só referencia `/tema.js`, `/assets/index-*.js`, `/assets/index-*.css`, manifest e ícones |
| Respostas de erro (400/401/403/404/413) | sempre `{"error":"<codigo>"}`; nenhum stack trace, caminho de arquivo, id interno ou PII |

---

## 5 · O que não foi verificado (e por quê)

- **Cookie de sessão emitido em login real** (`Set-Cookie` com valor): não autentiquei em produção (regra de não intrusão e ausência de credenciais no card) — a observação ao vivo foi do `Set-Cookie` de limpeza (logout), que usa os mesmos atributos de `auth.js:208-213`; os do cookie de sessão foram lidos no código (`auth.js:197-205`).
- **Cota 429 de `/api/health` e `/api/metrics` em produção**: exigiria >120 requisições por minuto do mesmo IP (carga) — proibido pelo card; coberto pelo teste `correcoes-seguranca.test.js:4-59` (429 + `Retry-After`, outro IP 200).
- **Tetos de WebSocket (5/usuário, 50/IP, close 4408) em produção**: exigiria 6 sockets autenticados (sessão real) — coberto por `ws.test.js:248`; em produção só verifiquei `mestral_ws_clients`/`wsClients` = 0.
- **PoC autenticados de S-01/S-03/S-04/S-10 e de autorização entre campanhas em produção**: exigiria contas/campanhas e POSTs que criam dados — fora da regra (só GET/HEAD e POST de erro sem sessão). Cobertos por testes automatizados (`routes-coverage.test.js:446,519`, `export-import.test.js:143,247`).
- **Reimport/importação pela UI e fluxo de troca de senha pelo navegador em produção**: fora do escopo desta passada (P5 é baseline + reverificação de código/suítes); FF já exercitou em navegador local pós-correção (`evidencia/fase-b/correcoes-frontend.md:33-46`).
- **SCA/SAST dedicado** (`osv-scanner`, `semgrep`, revisão de dependências transitivas além do `npm audit`): ferramentas não instaladas/executadas; `npm audit` é a única fonte de advisories.
- **Cifra em repouso, backups e segredos de operação do Fly**: fora do escopo de código (riscos aceitos documentados em `seguranca.md` §5). Nota: `/api/health` reportou `lastBackupAt: null` — fato operacional (backup), não achado de segurança; fica registrado para o dono.
- **`web/` do repositório original**: proibido pelo card; não lido.
- **Comparação de paridade de headers/controles com o original em produção**: não feita (fora do escopo).

---

## 6 · Conclusão — risco residual

1. **Achados do B5:** **10/10 fechados** no código atual, com evidência `arquivo:linha` e teste automatizado em todos (suítes verdes: server 105/105, web 118/118). O Bloqueador S-01 não tem mais superfície: não existe geração/consumo de código por terceiro; troca de senha é autenticada, exige senha atual, revoga todas as sessões e é estrita; as rotas antigas retornam 404 também em produção.
2. **Achados novos:** **3, todos Polimento (P)** — S2-01 (`404` em vez de `405`/`Allow` para método errado em API; CSRF 403 antes do 404), S2-02 (fallback SPA `200 index.html` em qualquer GET fora de `/api`, inclusive `/.env`/`/.git/…`/`/assets/`, sem vazamento), S2-03 (headers opcionais `Permissions-Policy`/`COOP`/`CORP` ausentes). Nenhum B ou A novo.
3. **Produção (baseline não intrusivo):** superfície pública conforme — CSP/HSTS/nosniff/Referrer-Policy/X-Frame-Options/`frame-ancestors 'none'` em HTML, API e SW; TLS Let's Encrypt válido (`*.fly.dev` até 2027-03-18); HTTP→HTTPS 301; `no-store` em API; cookie `mestral_sid` `HttpOnly; Secure; SameSite=Lax`; rotas de GM/API sem sessão → **401**; JSON inválido → **400**; corpo grande → **413**; CSRF sem `Origin` → **403**; `POST /api/auth/password-reset` → **404**; `/.env`/`/api/.env` e erros → JSON sem stack/PII; HTML sem segredos; métricas sem PII/segredos; index de diretório inexistente.
4. **`npm audit`:** **0 vulnerabilidades** (info/low/moderate/high/critical = 0) em `app/server` e `app/web` (212 dependências).
5. **Risco residual global: BAIXO**, limitado a (a) os 3 polimentos HTTP acima, (b) riscos já aceitos e documentados do B5 (health/metrics públicos com metadados operacionais não sensíveis; sussurros em repouso com TTL; `409 email_taken`; sessão fixa de 30 d), (c) `lastBackupAt: null` em produção (operacional — conferir backup do deploy), e (d) bordas não exercitadas dinamicamente nesta passada (§5), todas cobertas por testes automatizados.
6. **Recomendação antes de liberar:** opcional e não bloqueante — tratar S2-01 (405 + `Allow`) e S2-02 (404 para caminhos de arquivo) e adicionar os headers de S2-03 numa passada curta de polimento; nenhum deles impede o go-live.

---

## 7 · Comandos e evidência principais (resumo)

```text
# 1. Suítes
cd app/server && npm test            -> Test Files 18 passed (18) / Tests 105 passed (105)
cd app/web    && npm test            -> Test Files 12 passed (12) / Tests 118 passed (118)

# 2. npm audit (workspace único app/package-lock.json)
cd app/server && npm audit --json    -> vulnerabilities: total 0 (info 0 low 0 moderate 0 high 0 critical 0); deps total 212
cd app/web    && npm audit --json    -> vulnerabilities: total 0 (…); deps total 212

# 3. Produção (não intrusivo) — https://mestral-rpg.fly.dev
curl -sS -D - -o /dev/null https://mestral-rpg.fly.dev/
   -> 200; csp: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self';
      connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'
      strict-transport-security: max-age=31536000; includeSubDomains
      x-content-type-options: nosniff; referrer-policy: same-origin; x-frame-options: DENY; cache-control: no-cache
curl -sS -D - https://mestral-rpg.fly.dev/api/health
   -> 200; cache-control: no-store; {"status":"ok",…,"schemaVersion":"013-death-save-events.sql","lastBackupAt":null}
curl -sS -D - -X POST -H 'Origin: https://mestral-rpg.fly.dev' -H 'Content-Type: application/json' -d '{}' \
     https://mestral-rpg.fly.dev/api/auth/logout
   -> 204; set-cookie: mestral_sid=…; Max-Age=0; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=Lax
curl … GET /api/campaigns           -> 401 {"error":"unauthorized"}
curl … POST /api/campaigns (Origin) -> 401 {"error":"unauthorized"}
curl … POST /api/auth/change-password (Origin) -> 401 {"error":"unauthorized"}
curl … POST /api/auth/password-reset (Origin)  -> 404 {"error":"not_found"}
curl … POST /api/auth/login (sem Origin)       -> 403 {"error":"forbidden"}
curl … POST /api/auth/login (JSON inválido)    -> 400 {"error":"invalid_input"}
curl … POST /api/auth/login (corpo 20 KiB)     -> 413 {"error":"payload_too_large"}
curl … PATCH /api/health (Origin)              -> 404 {"error":"not_found"}          [S2-01]
curl … GET /api/nao-existe                     -> 404 {"error":"not_found"}
curl … GET /api/.env                           -> 404 {"error":"not_found"}
curl … GET /.env                               -> 200 text/html (index.html, 6044 B) [S2-02]
curl … GET /assets/                            -> 200 text/html (index.html, 6044 B) [S2-02]
curl -sS http://mestral-rpg.fly.dev/api/health -> 301 -> https://…
openssl s_client -connect mestral-rpg.fly.dev:443 | openssl x509 -noout -subject -issuer -dates -ext subjectAltName
   -> subject=CN=*.fly.dev; issuer=Let's Encrypt YE1; notAfter=Mar 18 09:02:43 2027 GMT; SAN DNS:*.fly.dev
sha256sum app/web/dist/index.html  vs  curl -sS https://mestral-rpg.fly.dev/ | sha256sum
   -> 273dee39dcec2da7… (iguais); sw VERSION 6fd9f59f922b (igual em dist e prod)
```
