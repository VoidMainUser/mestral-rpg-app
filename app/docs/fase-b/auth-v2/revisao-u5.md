# R9 · Revisão paralela do U5 — backend do auth v2 (código, rotas, migração 014, testes)

- **Card:** R9 (`t_db598d88`; DESTINO `app\docs\fase-b\auth-v2\revisao-u5.md`) · **Data:** 2026-12-31.
- **HEAD revisado:** `83f4d61` («docs(arch): implementacao do backend do auth v2») — topo do U5, filho de `e5da3e7` («test(server): auth v2») e `de4d25d` («feat(server): auth v2 (google, cadastro, recuperacao por email)»), base `b2caa99` (U4). Todo `arquivo:linha` é desse estado. **Nada foi corrigido** — só este arquivo foi criado. `web\` do original não foi lido; a árvore de trabalho tinha alterações de outro card em `app\web\` no momento da revisão (não toquei nelas).
- **Escopo:** fidelidade do backend do auth v2 ao contrato U4 (`contrato-auth.md`, `arquitetura-auth.md`, `modelo-auth.md`) e correção — rotas e formas, validação do ID token Google, anti-enumeração, rate limits, normalização de e-mail, senha, tokens, exclusão de conta, convites, membros, mailer, migração 014, testes, `fly.toml`, `npm audit`.
- **Método:** leitura das três specs do U4 + `implementacao-backend.md` + `ux\13`/`ux\15`/`ux\21` (sumários) + diff `b2caa99..83f4d61` (34 arquivos, +5 120/−150) lido inteiro nos módulos novos; **`npm test` executado de verdade** (`app\server`, Vitest 5.1.2, Node v22.22.3): **27 arquivos, 147/147 testes passaram em 5,38 s**; `npm audit` (2 moderados, pré-existentes); **três probes próprios executados** (scripts no scratch do agente, não no repo): (i) tempos de `forgot-password` existente × inexistente, (ii) `forgot`/`register` repetidos (status 429 × 202), (iii) `loadConfig` com `NODE_ENV=production` + `MAIL_TRANSPORT=memory`, (iv) `POST /api/auth/google` com duas identidades Google para o mesmo e-mail; (v) comparação byte a byte do SQL da 014 com o bloco canônico de `modelo-auth.md §3` (`identical: true`).

---

## 1 · Veredito do U5

**AJUSTES — 1 Bloqueador, 2 Atritos, 4 Polimentos.**

O miolo do U5 está fiel ao contrato e é sólido: os 4 módulos novos (`google-auth`, `auth-tokens`, `account-delete`, `mailer`) estão bem separados, a migração 014 é **byte a byte** o SQL canônico do `modelo-auth.md §3` (8 tabelas reconstruídas, 2 novas, FKs de exclusão, índices), o JWKS tem cache com piso/teto, throttle 1×/min e fail-closed, os tokens de e-mail são só `sha256` no banco, single-use em `UPDATE` condicional, e a suíte real fecha **147/147 em 27 arquivos** com 6 arquivos novos. O que reprova é um **oráculo de enumeração no `forgot-password`** (REV10-01): a resposta varia por status (429 no 2º pedido de conta existente × 202 sempre para e-mail inexistente) **e** por tempo (conta existente ~1–2 ms, inexistente ~13 ms — o Argon2 dummy só é pago quando *não* há conta, o inverso do que a uniformidade pede). Medido com probe próprio. O resto são dois atritos (REV10-02: o stub `memory`/`file` pode ser ativado em produção e engole todo o e-mail em silêncio com `providers.email:true`; REV10-03: segundo vínculo Google para um e-mail já vinculado devolve `500 internal_error`) e quatro polimentos (desvio de `membership_changed`, chave de limiter com IP, testes faltantes do checklist do modelo, e um desvio já documentado do `schemaVersion`). Nada aqui exige redesenho de rota ou de schema; as correções são pontuais (2–15 linhas cada) e todas no backend.

---

## 2 · Achados

### Bloqueador

**REV10-01 · Bloqueador · Dono: backend (`auth.route.js`; raiz também no `contrato-auth.md §1.2`)**
- **Evidência (código):** o cooldown de 60 s do `forgot-password` só é consultado quando o e-mail **tem conta** — `app\server\src\routes\auth.route.js:345-349` (`existingRow` → `emailCooldownSeconds` → `retryAfterReply`). Sem conta, nunca há token → nunca há 429. E o trabalho dummy só é pago no caminho **sem** conta — `auth.route.js:387` (`if (!mail) await equalizeAuthTiming('forgot-password')`): a conta existente responde direto (transação + `setImmediate`), a inexistente paga Argon2id.
- **Medição própria (probe, app real via `app.inject`):**
  - `forgot ex@x.com` → 1º **202**, 2º **429** `Retry-After: 60`; `forgot naoexiste@x.com` → 1º **202**, 2º **202** (`auth.route.js:334-395`).
  - tempos (3 amostras após 1ª): existente `~1,3–2,1 ms`; inexistente `~12,7–14,1 ms` (atinge o Argon2 de `equalizeAuthTiming`, `auth.js:82-84`).
- **O que está errado:** o contrato exige resposta uniforme — `contrato-auth.md:23` («`register`, `register/resend`, `forgot-password` **sempre** `202 { status: 'link_sent' }`, exista ou não a conta; nenhum campo de existência»), `:200-201` («sem conta … mesmo trabalho computacional: hash dummy») e `arquitetura-auth.md:136` (sem enumeração). Com o comportamento atual, dois POSTs em <60 s distinguem conta existente (429) de e-mail sem conta (202) **sem medir tempo**; e o tempo sozinho também separa (existente é ~10× mais rápido porque não paga o Argon2). O `register` não tem o problema (é uniforme: `auth.route.js:125-132` e o probe deu 202→429 para os dois lados, pois o 1º registro de e-mail novo cria pendente + token). A causa parcial é a regra do `contrato-auth.md:53` (§1.2: cooldown derivado de `auth_tokens.created_at`) — que por construção só existe para quem tem linha em `auth_tokens`.
- **Correção mínima (backend):**
  1. Pagar o custo sempre em `forgot-password`: mover/duplicar `await equalizeAuthTiming('forgot-password')` para **antes** do `reply.code(202)` em todos os caminhos (ideal: logo depois do `parseBody`, como o `register` faz com `hashPassword`), não só em `if (!mail)` (`auth.route.js:387`).
  2. Tornar o cooldown de 60 s **uniforme por e-mail**, exista ou não conta: manter um `fixedWindowLimiter`/mapa em memória com chave `sha256(emailNormalizado)` (o próprio contrato permite: `contrato-auth.md:49` — «Limites por e-mail guardam apenas um hash curto do e-mail em memória»), consumido antes da transação para os dois lados, devolvendo `429` + `Retry-After` idênticos. O cooldown derivado de `auth_tokens` pode continuar como *segunda* barreira para contas com token recente, mas não pode ser o único (senão o oráculo volta). Ajustar o `contrato-auth.md §1.2` (a emenda é de meia linha: «cooldown por e-mail = bucket em memória por hash(curto) do e-mail, uniforme; `auth_tokens.created_at` é só reforço para contas existentes»).
  3. Teste em `test\auth-v2.test.js`: repetir `forgot` em <60 s para e-mail com conta e sem conta e afirmar **mesmo status e mesmo `Retry-After`**; e comparar os tempos dos dois caminhos (tolerância larga, ex.: razão < 3×) ou, mais simples, espiar que `equalizeAuthTiming` é chamado nos dois casos.

### Atritos

**REV10-02 · Atrito · Dono: backend (`config.js`)**
- **Evidência:** `app\server\src\config.js:105-110` aceita `MAIL_TRANSPORT=memory|file` em **qualquer** `NODE_ENV` (o fallback `resend` só vale quando a env está vazia/ inválida); `config.js:124-125` deixa `emailEnabled = true` com `MAIL_FROM` presente e transporte stub; o `mailer` então grava no outbox em memória, loga `mail.stub` (nível info) e devolve `ok:true` (`mailer.js:105-111`); a rota que exporia o outbox só existe em `test`/`e2e` (`test-support.route.js:7-12`), então em produção ninguém vê a mensagem.
- **Medição própria:** `loadConfig({ NODE_ENV:'production', MAIL_TRANSPORT:'memory', MAIL_FROM:'x <a@b>', RESEND_API_KEY:'re_123' })` → `{ transport: 'memory', emailEnabled: true }`; idem `file` sem chave.
- **O que está errado:** `arquitetura-auth.md:155` e §3 (`mailer.js`): stub é **só** de teste/fora de produção; em produção o provedor é Resend. Com uma env trocada no Fly (ex.: `MAIL_TRANSPORT=memory` copiado de um `.env` de e2e), `GET /api/auth/status` diria `providers.email:true`, `register`/`forgot` responderiam `202 link_sent`, `invites` diria `emailSent:true` — e **nenhum e-mail sairia**; o único sinal seria uma linha `mail.stub` no log.
- **Correção mínima:** em `config.js`, quando `nodeEnv === 'production'`, ignorar `memory`/`file` e forçar `mailTransport = 'resend'` (ou, se `MAIL_TRANSPORT` stub e produção, deixar `emailEnabled=false` + logar `mail_stub_in_production` uma vez). Um caso em `mailer.test.js` cobrindo `NODE_ENV=production` + `MAIL_TRANSPORT=memory` → `emailEnabled:false` ou `transport:'resend'`.

**REV10-03 · Atrito · Dono: backend (`auth.route.js`)**
- **Evidência:** no mapeamento do Google, o caminho «usuário com e-mail igual» faz `INSERT INTO user_identities` sem tratar a restrição `UNIQUE (user_id, provider)` da 014 (`migrations\014-auth-v2.sql:37`) — `auth.route.js:480-496`. A rota não tem `try/catch` para `SQLITE_CONSTRAINT`; o erro cai no handler genérico (`app.js:296-318`) e vira `500 { error: 'internal_error' }`.
- **Medição própria (probe, `googleVerifier` stub):** usuário `ana@x.com` criado por senha → `POST /api/auth/google` com `sub: google-A` → **200** (`linked:true`); mesmo e-mail com `sub: google-B` → **500** `{"error":"internal_error"}`.
- **O que está errado:** cenário real de quem tem/teve dois logins Google apontando para o mesmo endereço (alias de Workspace, conta renomeada, mudança de provedor): o login Google passa a falhar com 500 em vez de erro de contrato; e o 500 não é acionável (o cliente só conhece `google_token_invalid`/`google_email_unverified` — `contrato-auth.md:374-388`).
- **Correção mínima:** envolver os dois `INSERT INTO user_identities` (ou só o de vínculo) num `try/catch` que reconheça `SQLITE_CONSTRAINT` e responda `401 google_token_invalid` (→ `?erro=google_falhou`, já tratado pela UI) — ou um `409` documentado no catálogo §5 se o dono preferir distinguir; registrar `auth.google` com `outcome:'link_conflict'`; teste em `auth-v2.test.js` (o mesmo probe acima).

### Polimentos

**REV10-04 · Polimento · Dono: backend (`account-delete.js`) / docs**
- **Evidência:** o contrato diz que «se o conjunto mudou em relação ao que o `transfers` cobre (ex.: mesa `gm` única ganhou membro) → `409 membership_changed`» (`contrato-auth.md:264`), mas o código só devolve `MEMBERSHIP_CHANGED` para chave de `transfers` que **não** é mais `gm` multi (`account-delete.js:116-118`); quando uma `gm` única ganha membro entre o impacto e a exclusão (sem `transfers` para ela), sai `TRANSFER_REQUIRED` (`account-delete.js:102-105`).
- **Impacto:** nulo de UI — no catálogo os três códigos levam à mesma ação «[Conferir de novo] (recarrega o impacto)» (`contrato-auth.md:385`). É só divergência de código de erro no exemplo literal do contrato.
- **Correção mínima:** alinhar — ou o contrato aceita os dois códigos, ou `deleteAccount` devolve `MEMBERSHIP_CHANGED` quando recebe `transfers` mas há `gm` multi novo (checar `Object.keys(transfers).length === 0 && gmMulti.length > 0` com o impacto prévio não é possível sem fingerprint; a via barata é emendar o contrato). Registrar em `implementacao-backend.md §6`.

**REV10-05 · Polimento · Dono: backend (`account.route.js`)**
- **Evidência:** `limitByUser` usa chave `` `${request.ip}:${request.user.id}:${suffix}` `` (`account.route.js:53-58`); o contrato pede **por usuário** — impact 60/min e delete 5/min (`contrato-auth.md:44-45`). Incluir o IP no balde divide a cota: o mesmo usuário trocando de rede ganha janela nova; outro usuário no mesmo IP/atrás de NAT não é afetado (userId na chave), mas a intenção «por usuário» não é cumprida.
- **Correção mínima:** chavear só por `request.user.id` (`${request.user.id}:delete`), deixando `ipMax: UNBOUNDED_IP` como já está (o teto de IP global segue no `onRequest` do app).

**REV10-06 · Polimento · Dono: backend (`test\`)**
- **Evidência (o que não tem teste):** (a) **falha forçada no meio da transação de exclusão** — checklist explícito do `modelo-auth.md:421` («falha forçada no meio da transação → nada apagado»); o teste só cobre os `409` de validação antes da transação (`auth-v2-account-delete.test.js:384`, «nada apagado em nenhum erro»); (b) **idempotência `requestId` do convite** (`POST …/invites` com o mesmo `requestId` → `200 { invite, emailSent:false }`, `contrato-auth.md:283`, `invites.route.js:141-156`) — `grep requestId auth-v2-invites.test.js` = **0** ocorrências; (c) **limite 3/min por IP de `register/resend`** (`contrato-auth.md:38`, `auth.route.js:108,286`) — não há teste (só `forgot` 10/min, bucket 30/min e google 20/min são exercitados, `auth-v2.test.js:427,451,672`).
- **Correção mínima:** em `auth-v2-account-delete.test.js`, forçar um `RAISE(ABORT)` (trigger temporário) num passo intermediário (ex.: `AFTER DELETE ON memberships` quando o papel é gm) e conferir que usuário/campanha/eventos continuam e `foreign_key_check` está vazio; em `auth-v2-invites.test.js`, repetir o POST com o mesmo `requestId` e verificar `200`, 1 convite e `emailSent:false`; em `auth-v2.test.js`, 4º POST de `register/resend` no mesmo IP → `429` com `Retry-After`.

**REV10-07 · Polimento · Dono: backend/docs**
- **Evidência:** `GET /api/health` reporta `schemaVersion` como **nome do arquivo** (`'014-auth-v2.sql'`, `health.route.js:71-76`; asserido em `auth-security.test.js:19`), e o `arquitetura-auth.md:176,266` diz `schemaVersion: 14`. Está **documentado** como desvio no `implementacao-backend.md:16`, então não é surpresa.
- **Correção mínima:** emendar a linha do `arquitetura-auth.md` para «`schemaVersion: "014-auth-v2.sql"` (nome da última migração — formato já existente do health)» ou expor `schemaVersion: 14` sem quebrar o campo atual. Zero impacto de runtime.

---

## 3 · Conferência de fidelidade ao contrato U4 + correção

Legenda: ✔ = confere com o contrato (com `arquivo:linha`), Δ = desvio documentado em `implementacao-backend.md §6` que aceito, ✘ = achado acima.

### 3.1 Rotas e formas

| Rota | Situação | Conferência |
|---|---|---|
| `GET /api/auth/status` | ✔ | `{ setupRequired: COUNT(users)==0, providers:{google,email} }` — `auth.route.js:204-213`; `providers.google = googleEnabled` (`config.js:124`), `providers.email = emailEnabled` (`:125`). |
| `POST /api/auth/setup` | ✔ (deprecada) | continua `201 { user }` + cookie, 0 usuários → `409 setup_closed`, consome o bucket de auth (`auth.route.js:215-226`); usuário nasce verificado (`auth.js:56-60`). |
| `POST /api/auth/login` | ✔ | `401 invalid_credentials` para inexistente/só-Google/senha errada (`auth.js:103-108`), probado por teste; `403 email_not_verified` só depois da senha (`auth.js:110`) — `auth.route.js:240-251`. |
| `POST /api/auth/logout` | ✔ | intacto (`auth.route.js:259-264`). |
| `GET /api/auth/me` | ✔ | DTO `{ id,email,name,hasPassword,hasGoogle }`, sem `role` — `auth.js:116-136`, `auth.route.js:266-268`. |
| `POST /api/auth/change-password` | ✔ | `409 password_not_set` p/ só-Google (`auth.js:197`; `password-change.route.js:37-39`); senha atual errada → 401. |
| `POST /api/auth/set-password` | ✔ | `requireAuth` + Origin (`auth.route.js:520-522`); `409 password_set` (`:528`); revoga sessões + sessão nova (`:533-541`); família sensível `write-limit.js:61`. |
| `POST /api/auth/register` | ✔ (Δ1) | `202 { status:'link_sent' }` sempre (`auth.route.js:201`); e-mail com `trim→pipe(z.email())` (Δ1, `:40`); pendente/verificado com as 3 ramificações (§3.8) — `:137-188`. |
| `POST /api/auth/register/resend` | ✔ (Δ3) | 3/min (`:108,286`); sem conta → `202` noop sem e-mail (Δ3 `:140-143`); pendente reenvia; verificado → `existing_account`. |
| `POST /api/auth/verify-email` | ✔ | `consumeAuthToken` em tx `IMMEDIATE`, `email_verified_at = COALESCE(...)`, `revokeAllOpenTokens`, sessão + cookie, `410 link_invalid` (`auth.route.js:293-331`). |
| `POST /api/auth/forgot-password` | ✘ | **REV10-01** (não uniforme por status e tempo). No mais: pendente → `email_verify`, verificado → `password_reset` 30 min, `503 mail_unavailable` (`:342`). |
| `POST /api/auth/reset-password` | ✔ | `410 link_invalid` uniforme; `used_at`, revoga tokens abertos, grava hash, `revokeAllSessions`; `200 { status:'password_changed' }` sem cookie (`auth.route.js:397-428`). |
| `POST /api/auth/google` | ✔ / ✘ | forma `200 { user, created, linked }` + cookie (`:512-516`); `401 google_token_invalid` (`:447`), `403 google_email_unverified` (`:450-452`), `503 google_unavailable` (`:439-445`). **REV10-03** no vínculo duplicado. |
| `GET /api/auth/account/impact` | ✔ | `account-delete.js:32-85`; sem e-mail de terceiro; `willDeleteCampaign = gm && memberCount===1` (`:44`); `transferCandidates` só `player` (`:45-56`); `onlyUser` (`:82`). |
| `POST /api/auth/account/delete` | ✔ / ✘ | confirmação forte `account.route.js:82-97` (`401 invalid_credentials`/`401 email_mismatch`); 409s (`:106-113`); arquivos após commit (`:121-123`); e-mail best-effort (`:125-143`); cookie limpo (`:150`). **REV10-04** e **REV10-05**. |
| `POST …/invites` | ✔ (Δ2) | `createInviteSchema` `{email,note?,expiresInDays? 1–7,requestId?}` (`invites.route.js:31-36`); sem token na resposta (`:253-260`); `duplicate` 200 (`:219-225`); expirado revogado antes (`:177`); `invite_limit` 50 (`:186`); `503` sem provedor (`:131`). Δ2 = superconjunto do DTO (aceito). |
| `GET …/invites` | ✔ | DTO derivado `invites.route.js:68-85`; `status` na ordem do contrato (`deriveStatus :60-66`); `emailSentLast` `:79-80`; `acceptedByName` via `used_by` (`:52`). |
| `POST …/invites/:id/resend` | ✔ | `pending` → senão `409` (`:290-292`); cooldown persistido `resend_available_at` → `429` + `Retry-After` (`:293-297`); rotaciona `token_hash` sem mudar `expires_at` (`:300-307`); `503` sem provedor (`:284`). |
| `DELETE …/invites/:id` | ✔ | aceito → `409 invite_not_pending` (`:353`); revogação idempotente (`:354-360`). |
| `GET /api/invites/:token` | ✔ (Δ7) | `inviterName`, `emailMasked`, `legacyLinkOnly`; com sessão: `sessionEmailMatches`, `alreadyMember`, `campaignId` (`invites.route.js:364-392`); Δ7 = campos null sem sessão (aceito). |
| `POST /api/invites/:token/accept` | ✔ | conta nasce **verificada** (`invites.route.js:406`), DTO estendido (`:443`), `409 email_taken` (`:408`), `404 invite_invalid`. |
| `POST /api/invites/:token/join` | ✔ | intacto (`join.route.js`), testado com convite por e-mail. |
| `POST …/transfer-gm` | ✔ | só GM (`requireGm`), alvo `player` (`campaigns.route.js:248-252`), alvo → `gm` (`:254-256`), chamador → `player` ou sai (`:257-266`), `404 not_found` (`:284`), sem evento, `updated_at` intacto (o `toCampaign` lê a linha; nada escreve `updated_at`). |
| `DELETE …/memberships/me` | ✔ | `requireMember`; `gm` → `409 gm_must_transfer` (`campaigns.route.js:295-297`); apaga só a própria membership (`:299-303`); não-membro → `404 campaign_not_found` via `requireMember` (`access.js:32-40`). |
| `GET /api/campaigns` (projeção) | ✔ | `{ id,name,system,status,role,createdAt }` (`campaigns.route.js:107-127`). |
| `DELETE …/members/:userId` | ✔ | herdada intacta (`campaigns.route.js:206-224`). |

**Contagem de rotas:** 87 rotas Fastify no teste (`contrato-rotas.test.js:127-133`), contra 87 = 75 pré + 12 novas do U4 (o asset `/og` é estático do web, U6) — bate com o `implementacao-backend.md:64`.

### 3.2 Validação do ID token Google (`google-auth.js`)

- ✔ `alg === 'RS256'` apenas, `kid` obrigatório (`google-auth.js:145-146`); token malformado / não-3-partes → `invalid` (`:139-144`).
- ✔ JWKS `https://www.googleapis.com/oauth2/v3/certs` (default `:24`), cache com `Cache-Control: max-age`, **piso 5 min / teto 24 h / default 1 h** (`:25-27,43-50`), timeout 3 s com `AbortController` (`:69-79`), refetch por `kid` desconhecido **throttled a 1×/min** (`:102-105`); falha/timeout → `google_unavailable` **fail-closed** mesmo com cache vencido (`:119-120,149-151,130`). `inflight` deduplica concorrência (`:106-113`).
- ✔ `iss` ∈ {`https://accounts.google.com`, `accounts.google.com`} (`:20-23,174`); `aud === clientId` e `azp` se presente (`:175-176`); `exp > agora` (`:178`); `iat ≤ agora + 5 min` (`:179-180`); `sub`/`email` não vazios (`:181-182`).
- ✔ `email_verified !== true` → `403 google_email_unverified` só depois da assinatura válida (`auth.route.js:450-452`); não cria nem vincula (testado `auth-v2.test.js:506-518`).
- ✔ Injeção/DoS: o header/payload são só `JSON.parse` de base64url (`:32-41`), nenhum `eval`/`jq`; `kid` é usado como chave de `Map` (`:84-85`), nunca em SQL; `createPublicKey({key: jwk, format:'jwk'})` dentro de `try` (`:154-159`); `credential` limitado a 8 KiB pelo Zod (`auth.route.js:72-74`). `nbf` não é checado (o contrato não pede).
- Testes: `google-auth.test.js` (6 casos: token válido + cache, aud/azp/iss/exp/iat, alg/assinatura/kid, rotação de chave, JWKS fora → 503, `email_verified:false` repassado) — gera par RSA real.

### 3.3 Uniformidade, rate limits, e-mail e senha

- **Register uniforme:** ✔ 202 sempre (`auth.route.js:201`); `hashPassword` pago em todos os caminhos do `register` (`:131`) e `equalizeAuthTiming` no `resend` (`:132`). Probe: `register` novo → 202→429; `register` existente → 429 (cooldown). Sem diferença observável de status/tempo.
- **Forgot uniforme:** ✘ **REV10-01**.
- **Rate limits (§1.1):** ✔ bucket de auth público 30/min por IP em `setup/login/register/register/resend/verify-email/forgot/reset/google` (`auth-rate.js:15-22`; chamado em `auth.route.js:217,230,273,284,295,336,399,433`); ✔ login 5/min `ip:email` (`auth.route.js:106,234-239`); ✔ register 10 / resend 3 / forgot 10 / verify 10 / reset 10 / google 20 (`:107-112`); ✔ 429 sempre com `Retry-After` (`auth-rate.js:20,29,34`); ✔ `set-password`/`change-password`/`account/delete`/`invites` POST/resend na família sensível (`write-limit.js:58-63`); ✔ transfer-gm e memberships/me na escrita padrão (`requireAuth` → `checkWrite`). **REV10-05** para as chaves por usuário.
- **Normalização de e-mail:** ✔ `normalizeEmail = trim().toLowerCase()` (`auth.js:86-88`) em toda escrita; índice `idx_users_email COLLATE NOCASE` recriado (`014:26`); `emailInput = z.string().trim().pipe(z.email())` (Δ1, `auth.route.js:40`); convite também (`invites.route.js:32`).
- **Senha:** ✔ Argon2id `m=19456,t=2,p=1` (`passwords.js:3`); 10–200 em cadastro/reset/set/change (`passwords.js:8-9`); login 1–200 (`auth.route.js:50`); sem composição.
- **Tokens (reset/verify):** ✔ `randomBytes(32).toString('base64url')` e só `sha256` hex no banco (`auth-tokens.js:20-22,46-50`; asserido em `auth-v2.test.js:124`); TTL reset 30 min / verify 24 h (`auth-tokens.js:11-12`); single-use via `UPDATE … WHERE used_at IS NULL AND revoked_at IS NULL AND expires_at > ?` (`:66-72`); um aberto por purpose ao criar (`:44`, `revokeOpenTokens`); `verify-email` revoga **todos** os abertos (`auth.route.js:317`); `reset` idem + `revokeAllSessions` (`:418-420`).

### 3.4 Exclusão de conta (`account-delete.js`, `account.route.js`)

- ✔ Confirmação forte: senha atual p/ conta com senha (`account.route.js:84-89`), e-mail da conta (normalizado) p/ só-Google, **sem ida ao Google** (`:90-97`); `confirm: 'EXCLUIR'` literal (`:20-21`); `transfers ≤ 50` (`:24-27`); `400 invalid_input` p/ `confirm` errado.
- ✔ Transação única `IMMEDIATE` (`account-delete.js:194-195`) na ordem do contrato: valida `transfers` (`:101-118`), transfere GM (`:131-140`), apaga mesas de GM único + coleta uploads antes (`:143-150`), apaga events/rolls de **jogador** (`:153-161`), sussurros dos dois lados em todas as campanhas (`:163-165`), coleta uploads (`:169-178`) e `DELETE FROM users` (`:187`) com CASCADE/SET NULL da 014. Sessões e tokens saem por CASCADE; personagens/estatísticas do usuário saem por CASCADE; autoria em mesa que fica vira `NULL` (SET NULL) — testado (`auth-v2-account-delete.test.js:399-405`).
- ✔ E-mail `account_deleted` **após** o commit, best-effort (`account.route.js:125-143`), `emailSent` no corpo (`:151`), cookie limpo (`:150`); arquivos apagados após o commit (`:121-123`).
- ✔ Cenários testados: jogador (`:148`), GM único (`:283`), GM com outros + 409s (`:319`), só-Google + `email_mismatch` + e-mail falho (`:413`), rate limit 5/min (`:505`).
- ✘ `membership_changed` no exemplo do contrato → **REV10-04**; chave do limiter → **REV10-05**; falta o teste de falha no meio → **REV10-06a**.

### 3.5 Convites (`invites.route.js`)

- ✔ Token 32 B base64url, banco só `token_hash` (`invites.route.js:190,201`), link só no e-mail; TTL `expiresInDays` 1–7, padrão 7 (`:31-36,135-138`); `status` derivado (`:60-66`); reenvio: cooldown persistido 60 s (`:191,293-297,299`), **rotaciona** o token (`:300-307`, link antigo → 404), não muda `expires_at`, guarda `last_email_status` (`:318-321`); `invite_not_pending` em reenvio/delete de aceito e em corrida de `UPDATE` (`:308`); revogação idempotente (`:354-360`); duplicado pendente → 200 `duplicate:true` (`:171-175,219-225`); expirado aberto é revogado antes do novo (`:177`); limite 50 (`:186`); aceite com conta existente → `/join` (intacto, testado em `auth-v2-invites.test.js:237`); aceite cria conta **verificada** (`:406`); convite legado (`email NULL`) → `legacy_link_only` (`:64,83,374`).
- ✔ 503 sem provedor em `POST` (`:131`) e `resend` (`:284`) sem criar/rotacionar.
- Δ2/Δ7 aceitos (superconjunto de DTO; nulls sem sessão).
- ✘ sem teste de `requestId` → **REV10-06b**.

### 3.6 Membros (`campaigns.route.js`, `access.js`)

- ✔ `transfer-gm`: `requireAuth + requireGm` (`campaigns.route.js:229-232`); `toUserId` UUID + `leave?` estrito (`:233-238`); campanha inexistente → `404 campaign_not_found` (`:245-247`); alvo precisa ser `player` (`:248-253`); nunca 0 GM (alvo é promovido no mesmo `UPDATE`/tx antes de o chamador descer; `leave:true` só remove o antigo GM depois de o alvo virar GM); sem evento; `updated_at` intocado; resposta `{ campaign, members, left }` (`:276`). Testado (`auth-v2-members.test.js:38`).
- ✔ `memberships/me`: GM → 409 (`:295-297`), jogador sai (204), não-membro → 404 (`requireMember`), personagens/mensagens ficam. Testado (`auth-v2-members.test.js:129`).
- ✔ `DELETE …/members/:userId` (herdada): `400` self, `404 not_found`, personagens ficam (`:206-224`).
- Observação: `memberships/me` não abre transação (só um `DELETE` de uma linha, e a checagem de papel é síncrona no mesmo processo) — aceitável.

### 3.7 Mailer e modelos (`mailer.js`, `mail-templates.js`)

- ✔ Transportes: `resend` (POST `api.resend.com/emails`, `Authorization: Bearer`, `from: MAIL_FROM`, `to:[x]`, `subject/text/html`, timeout 5 s, sem retry, nunca lança — `mailer.js:47-86`), `memory` (outbox) e `file` (JSONL em `MAIL_STUB_FILE`) (`:88-112`); log só `template`/`provider`/`status`/`err.name` — **sem destinatário, chave, corpo ou token** (`:72-81,90`; conferido por grep nos campos de log de todas as rotas).
- ✔ Modelos: texto **e** HTML, escape de toda interpolação (`mail-templates.js:10-17`), sem imagem remota/pixel/UTM, data em `America/Sao_Paulo` (`:19-35`), links em `mailLinkBase`, assuntos e links do contrato: `verify_email` → `/confirmar-email?token=`, `password_reset` → `/redefinir-senha?token=`, `existing_account` → `/entrar` + `/esqueci-senha` (sem token), `invite` → `/convite/<token>` (assunto «{Mestre} convidou você…», fallback «Você foi convidado…»), `account_deleted` → `/criar-conta` + `/privacidade` (sem token). Testado em `mailer.test.js` (6) e no fluxo (`auth-v2.test.js`).
- ✘ stub em produção → **REV10-02**.
- ✔ Rota de suporte `/api/test/mail-outbox` só com `NODE_ENV=test|e2e` **e** transporte `memory|file` (`test-support.route.js:7-12`), testada (`auth-v2.test.js:385`); nunca em produção.

### 3.8 Migração 014 (`014-auth-v2.sql`)

- ✔ **Idêntica** ao SQL canônico de `modelo-auth.md §3` (diff byte a byte = vazio); idempotência via `schema_migrations` (`db.js:28-46`, teste `migrations.test.js:155`); `foreign_keys=OFF` durante a migração e `foreign_key_check` no fim (`db.js:19-20,48-49`).
- ✔ Tabelas: `users` reconstruída (backfill `email_verified_at = created_at`, `password_hash` nullable, `idx_users_email` NOCASE); `user_identities` e `auth_tokens` novas (CHECKs, UNIQUEs, índices); `events` (actor/recipient SET NULL + 8 índices + `sqlite_sequence` preservado), `rolls` (user_id nullable SET NULL), `messages` (user_id nullable CASCADE), `notes`/`campaign_sessions`/`combat_sessions` (created_by nullable SET NULL), `invites` (5 colunas + `idx_invites_pending_email` parcial). `password_resets` intacta (0 leitores/escritores no `src/`, grep).
- ✔ Cobertura de teste: do zero (`migrations.test.js:36`), 013 sobre 012 com dados (`:98`), idempotência (`:155`), **014 sobre 013 com dados** (`:169` — ids/sequência, backfill, convites legados `email NULL`, FKs de exclusão, `foreign_key_check` vazio).

### 3.9 Testes (o que foi medido)

- `cd app\server && npm test` → **27 arquivos, 147 testes, 147 passaram, 5,38 s** (Vitest 5.1.2, Node v22.22.3). Os números do `implementacao-backend.md:123-126` conferem.
- Novos: `auth-v2.test.js` (7 `it`), `auth-v2-invites.test.js` (4), `auth-v2-account-delete.test.js` (6), `auth-v2-members.test.js` (2), `google-auth.test.js` (6), `mailer.test.js` (6). Atualizados: `migrations.test.js` (4, com o cenário 014 sobre 013), `contrato-rotas.test.js` (87), `auth-security.test.js`, `correcoes-seguranca.test.js`, `backup-restore.test.js`, `routes-coverage.test.js`, `join-portrait.test.js`, `helpers.js`.
- Cobertura: ✔ register→verify→login, duplicados uniformes, forgot, reset revoga sessões, 429s (forgot/google/bucket 30), google cria/vincula/401/403/503, set/change-password 409, exclusão 4 cenários + sessões invalidadas + uploads + `setupRequired`, convite criar/duplicar/reenvio/rotação/cooldown/revogação/aceite/`email_taken`/legado/limite 50/503, membros transferir/sair, google-auth (cache, rotação, alg, assinatura, aud/iss/exp/iat, 503), mailer (resend/memory/file/desligado).
- Lacunas → **REV10-06** (falha forçada no meio da exclusão, `requestId` do convite, 3/min de `register/resend`). Também não há teste de **`Retry-After` uniforme** no `forgot` (parte do REV10-01) nem do conflito de vínculo Google (REV10-03).

### 3.10 `fly.toml`, env e `npm audit`

- ✔ `GOOGLE_CLIENT_ID` em `[env]` com o valor do `arquitetura-auth.md` (`app\fly.toml:21` × `arquitetura-auth.md:186`, idênticos), comentário dizendo que é público; `RESEND_API_KEY`/`MAIL_FROM` **não** estão no arquivo (só a nota de que vêm de `fly secrets`); `client_secret` só aparece em comentário (`config.js:90`, `fly.toml:22`). Δ6 (MAIL_FROM como secret no Fly em vez de `[env]`) aceito — segue o enunciado do card.
- **`npm audit`:** 2 vulnerabilidades **moderate** (`glob` 9.2.0–15.0.13 via `@fastify/static 11.0.0`), 0 high/critical; o `package.json`/lock **não** foram tocados pelo U5 (diff vazio) → débito pré-existente, não é regressão do card. `npm audit fix --force` rebaixaria `@fastify/static` para 7.0.4 (breaking) — não fazer no U5.

### 3.11 Desvios documentados do contrato (`implementacao-backend.md §6`) — veredito

| # | Desvio | Veredito |
|---|---|---|
| Δ1 | `trim` antes do `z.email()` | aceito (mais permissivo, normaliza depois) |
| Δ2 | DTO de criação de convite é superconjunto | aceito |
| Δ3 | `register/resend` sem conta → 202 noop | aceito (não há `name`/`password` para criar; uniformidade manda) |
| Δ4 | cooldown derivado de `auth_tokens.created_at` | **origem do REV10-01** — aceitável como reforço, não como única fonte |
| Δ5 | fórmula do `emailEnabled` | aceito (mas ver REV10-02: stub em produção) |
| Δ6 | `MAIL_FROM` como secret | aceito |
| Δ7 | `GET /api/invites/:token` sem sessão → 3 campos `null` | aceito (contrato §3.20) |
| Δ8 | JWKS fail-closed/throttle em falha | aceito (é o comportamento exigido) |
| Δ9 | comparação do e-mail do `account/delete` com `trim().toLowerCase()` | aceito |
| Δ10 | 87 rotas Fastify + asset `/og` = 88 | aceito |
| Δ11 | status mudou de forma (+`providers`) | aceito (e2e do U6/U7 atualiza) |

---

## 4 · HEAD revisado e o que não foi verificado

- **HEAD revisado:** `83f4d61d1bd5d7864bdbf347d4f87a5ad4aaee74` (= topo do U5; `origin/main` estava em `b2caa99` no início desta revisão). O re-review deve começar por `git show <novo HEAD>` sobre os arquivos dos achados.
- **Não verificado (e por quê):**
  - **Envio real pelo Resend** (sem chave/rede daqui; o payload HTTP só foi testado com `fetch` falso em `mailer.test.js`) e entregabilidade SPF/DKIM/DMARC (checklist do dono, `arquitetura-auth.md §8.2`).
  - **ID token real do GIS** — a verificação foi exercitada com par RSA local + JWKS falso (`google-auth.test.js`); nenhum token do Google passou pelo `verify`. JWKS real (`www.googleapis.com`) não foi buscado.
  - **`fly secrets`/deploy** — `RESEND_API_KEY`/`MAIL_FROM` no Fly não foram conferidos (não há acesso); `nodeEnv=production` só foi exercitado via `loadConfig`.
  - **E2E (`app\e2e`)** — não tocado pelo U5; a mudança de forma de `/api/auth/status` (+`providers`), o convite por `{email}` e a leitura do outbox vão quebrar/ajustar no U6/U7.
  - **Concorrência multi-processo/multi-Machine** — as corridas foram raciocinadas sobre o modelo single-process/single-writer do SQLite (transações `IMMEDIATE`); não houve teste com dois processos.
  - **WS 4401 após reset/exclusão** — comportamento do hub (`ws.js`, não tocado pelo U5) inferido, não exercitado nesta revisão.
  - **`web\` do original** — proibido ler; só li os artefatos `ux\13`/`ux\15`/`ux\21` (sumários) para conferir expectativa de UX (ex.: confirmação forte, `EXCLUIR`, `transferCandidates`).

---

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\contrato-auth.md` — contrato das 27 entradas, erros, rate limits, uniformidade.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\arquitetura-auth.md` — C4, GIS, Resend, segurança, env/secrets, checklist.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\modelo-auth.md` — SQL canônico da 014, matriz de exclusão, checklist §8.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\implementacao-backend.md` — relatório do U5 e desvios.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\auth.route.js` · `account.route.js` · `invites.route.js` · `campaigns.route.js` · `password-change.route.js` · `test-support.route.js` — rotas.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\{google-auth,auth-tokens,auth,auth-rate,account-delete,mailer,mail-templates,config,write-limit,passwords,app}.js` — módulos novos/alterados.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\migrations\014-auth-v2.sql` — migração.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\{auth-v2,auth-v2-account-delete,auth-v2-invites,auth-v2-members,google-auth,mailer,migrations,contrato-rotas,auth-security}.test.js` — testes.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\01-summary` · `ux\15-auth-account-delete\01-summary` · `ux\21-conta-membros\01-summary` — expectativa de UX (fluxos de conta/exclusão).
