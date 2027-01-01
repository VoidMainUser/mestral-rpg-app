# Implementação — Backend do Auth v2 (Mestral RPG, Fase B)

- **Card:** U5 (`t_cfcb9319`) · **Data:** 2026-12-30 · **Status:** implementado e testado; **em produção desde o U9** (release v12 em 31/12/2026, schema `014-auth-v2.sql` — `evidencia\pos-fase-b\deploy-auth.md`).
- **Base:** `contrato-auth.md` (U4), `modelo-auth.md` §3 (SQL canônico da 014), `arquitetura-auth.md` §3–§5, ADRs 0016–0023, `ux\13` / `ux\15` / `ux\17` / `ux\21` (copy/erros/estados).
- **Alcance desta entrega:** as **12 rotas novas** do contrato, as **11 ajustadas** e as **3 intactas** continuam como estavam; migração **014**; camada `mailer` testável; verificação Google por JWKS; testes Vitest novos e atualização dos herdados.
- **Convenção:** caminhos relativos a `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\`.

---

## 1 · Migração 014

| Arquivo | Conteúdo |
|---|---|
| `server\migrations\014-auth-v2.sql` | SQL canônico de `modelo-auth.md` §3: `users` reconstruída (`password_hash` nullable + `email_verified_at`, backfill = `created_at`), tabelas novas `user_identities` e `auth_tokens`, reconstrução de `events`, `rolls`, `messages`, `notes`, `campaign_sessions`, `combat_sessions`, `invites` (5 colunas do convite por e-mail + `idx_invites_pending_email`). |

- Aplicada pelo runner existente (`src\db.js`): FK off durante a migração, `foreign_key_check` no fim. `GET /api/health` passa a reportar `schemaVersion: "014-auth-v2.sql"`.
- `password_resets` (012) fica intacta (legado, sem leitor/escritor).
- Higiene: `housekeeping.js` ganhou `purgeAuthTokens` (remove `auth_tokens` expirados há > 7 dias ou já usados/revogados antigos) e reporta `tokensPurged`.

---

## 2 · Mapa endpoint → arquivo

### 2.1 Rotas novas (12)

| Método | Caminho | Arquivo | Notas de implementação |
|---|---|---|---|
| POST | `/api/auth/register` | `src\routes\auth.route.js` | 202 uniforme; conta pendente + `email_verify` (24 h); pendente duplicado reenvia e revoga o anterior; verificado → `existing_account` sem token; `503 mail_unavailable` sem provedor; 10/min IP + cooldown 60 s por e-mail (derivado de `auth_tokens.created_at`). |
| POST | `/api/auth/register/resend` | `src\routes\auth.route.js` | 3/min IP + cooldown; mesmas regras (sem conta → noop 202). |
| POST | `/api/auth/verify-email` | `src\routes\auth.route.js` | Token `email_verify` single-use em transação `IMMEDIATE`; ativa `email_verified_at = COALESCE(...)`; revoga outros tokens abertos; cria sessão (cookie); `410 link_invalid` uniforme. |
| POST | `/api/auth/forgot-password` | `src\routes\auth.route.js` | 202 uniforme; verificado → `password_reset` (30 min, revoga abertos) + e-mail; pendente → `email_verify`; sem conta → só trabalho dummy (Argon2id) e nenhum e-mail; 10/min IP + cooldown; `503 mail_unavailable`. |
| POST | `/api/auth/reset-password` | `src\routes\auth.route.js` | Token `password_reset` single-use; grava hash; **revoga todas as sessões**; 200 `{ status: 'password_changed' }` sem cookie; `410 link_invalid`. |
| GET | `/api/auth/reset-password/:token/verify` | `src\routes\auth.route.js` + `src\auth-tokens.js` | **FIX-W1/U7-A1**: leitura pública (sem `Origin`), **sem consumo** — só `SELECT` por `sha256` (`inspectAuthToken`); **nunca** marca `used_at` nem altera linha; formato base64url 43 chars (`isWellFormedAuthToken`) → lixo = `invalido` sem tocar o banco; **200 uniforme** `{ valido: true }` ou `{ valido: false, motivo: 'invalido'|'expirado'|'usado' }` (nunca 404/410/400; nunca dado de conta); 20/min por IP + 20/min por token-hash; auditoria `auth.reset_verify` sem token. |
| POST | `/api/auth/google` | `src\routes\auth.route.js` + `src\google-auth.js` | Valida ID token (RS256, JWKS com cache, `aud`/`iss`/`exp`/`iat`/`azp`, `sub`/`email`); identidade existente → sessão; e-mail igual → vincula e mantém a senha (ativa pendente); senão cria `password_hash NULL`, verificado. 401/403/503 conforme contrato. 20/min IP. |
| POST | `/api/auth/set-password` | `src\routes\auth.route.js` | `requireAuth` + Origin; só conta sem senha (senão `409 password_set`); revoga sessões, abre sessão nova; família sensível (`write-limit.js`). |
| GET | `/api/auth/account/impact` | `src\routes\account.route.js` + `src\account-delete.js` | `requireAuth`; 60/min por usuário; `no-store` (hook `/api`); nunca expõe e-mail de terceiro. |
| POST | `/api/auth/account/delete` | `src\routes\account.route.js` + `src\account-delete.js` | Confirmação forte (senha atual p/ conta com senha; e-mail da conta p/ só-Google); transação única (transferência de GM → apaga mesas de GM único → apaga events/rolls de jogador e sussurros dos dois lados → coleta uploads → `DELETE FROM users`); arquivos e e-mail `account_deleted` após commit; limpa cookie; 5/min por usuário + família sensível. |
| POST | `/api/campaigns/:campaignId/invites/:inviteId/resend` | `src\routes\invites.route.js` | `requireGm`; cooldown 60 s persistido (`resend_available_at`); **rotaciona o token** (link antigo → 404), não muda `expires_at`; 503 sem provedor; 409 `invite_not_pending`. |
| POST | `/api/campaigns/:campaignId/transfer-gm` | `src\routes\campaigns.route.js` | `requireGm`; alvo precisa ser `player` da mesa; alvo vira `gm`; chamador vira `player` (ou sai com `leave:true`); sem evento; `updated_at` inalterado. |
| DELETE | `/api/campaigns/:campaignId/memberships/me` | `src\routes\campaigns.route.js` | `requireMember`; GM → `409 gm_must_transfer`; apaga só a própria membership; personagens/mensagens ficam. |

### 2.2 Rotas ajustadas (comportamento novo)

| Método | Caminho | Arquivo | Delta |
|---|---|---|---|
| GET | `/api/auth/status` | `src\routes\auth.route.js` | Passa a devolver `{ setupRequired, providers: { google, email } }`. |
| POST | `/api/auth/setup` | `src\routes\auth.route.js` | **Deprecada**, funcional (0 usuários → `201`); usuário nasce **verificado**; DTO estendido; consome o bucket de auth (30/min IP). |
| POST | `/api/auth/login` | `src\routes\auth.route.js` | `authenticate` devolve `ok|invalid|unverified`; senha certa em conta pendente → `403 email_not_verified`; conta só-Google/inexistente/senha errada → `401 invalid_credentials`; DTO estendido. |
| GET | `/api/auth/me` | `src\routes\auth.route.js` | DTO `{ id, email, name, hasPassword, hasGoogle }` (sem `role`). |
| POST | `/api/auth/change-password` | `src\routes\password-change.route.js` | Conta só-Google → `409 password_not_set`; resposta com DTO estendido. |
| POST | `/api/campaigns/:campaignId/invites` | `src\routes\invites.route.js` | `{ email, note?, expiresInDays? 1–7 (padrão 7), requestId? }`; **sem token na resposta**; link só no e-mail (`/convite/<token>`); duplicado pendente → `200 duplicate:true`; expirado aberto é revogado antes de criar; ≥ 50 pendentes → `409 invite_limit`; e-mail com `last_email_status`; 503 sem provedor; família sensível. |
| GET | `/api/campaigns/:campaignId/invites` | `src\routes\invites.route.js` | `status` derivado (`pending|accepted|revoked|expired|legacy_link_only`), `email`, `note`, `lastSentAt`, `resendAvailableAt`, `emailSentLast`, `acceptedAt`, `acceptedByName`, `legacyLinkOnly`. |
| DELETE | `/api/campaigns/:campaignId/invites/:inviteId` | `src\routes\invites.route.js` | Convite aceito → `409 invite_not_pending`; revogação idempotente. |
| GET | `/api/invites/:token` | `src\routes\invites.route.js` | `+ inviterName, emailMasked, legacyLinkOnly, sessionEmailMatches, alreadyMember, campaignId` (sessão opcional; campos `null` sem sessão). |
| POST | `/api/invites/:token/accept` | `src\routes\invites.route.js` | Conta criada nasce **verificada**; DTO estendido. |

### 2.3 Intactas
`POST /api/auth/logout`, `POST /api/invites/:token/join`, `DELETE /api/campaigns/:campaignId/members/:userId` (o `join` foi coberto pelos testes existentes + novos com convite por e-mail).

### 2.4 Rotas de suporte (somente teste)
| Método | Caminho | Arquivo | Quando é registrada |
|---|---|---|---|
| GET / DELETE | `/api/test/mail-outbox` | `src\routes\test-support.route.js` | **Só** com `NODE_ENV=test` ou `e2e` **e** `MAIL_TRANSPORT` em `memory`/`file`. GET devolve `{ messages: [{ id, at, to, template, subject, text, html }] }`; DELETE limpa o outbox. Nunca existe em `production`. |

**Contagem:** `app.server` registra **87 rotas HTTP Fastify** (75 anteriores + 12 novas), conferido em `test\contrato-rotas.test.js`. O contrato do U4 fala em 88 entradas incluindo o asset estático `/og/mestral-rpg-1200x630.png` — que **não é rota do Fastify** (é servido por `@fastify/static` a partir de `app\web\dist`, trabalho do U6).

---

## 3 · Módulos novos / alterados

| Módulo | Papel |
|---|---|
| `src\google-auth.js` | Valida o ID token do GIS usando **só `node:crypto`**: `alg === 'RS256'`, JWKS `https://www.googleapis.com/oauth2/v3/certs` com cache (`Cache-Control: max-age`, piso 5 min / teto 24 h), timeout 3 s, refetch por `kid` desconhecido **throttled a 1×/min**; `iss`, `aud`, `azp`, `exp`, `iat`, `sub`, `email`. Falha de rede/JWKS → `google_unavailable` (fail-closed). |
| `src\mailer.js` | Transporte `resend` (HTTP `POST <RESEND_API_URL>` com `Authorization: Bearer $RESEND_API_KEY`, `from: MAIL_FROM`, `to: [destinatário]`, `subject`, `text`, `html`, timeout 5 s, sem retry), `memory` (stub de teste: outbox em memória) e `file` (JSONL em `MAIL_STUB_FILE`, também no outbox). **Nunca lança**; nunca loga destinatário/chave/token/corpo; loga `mail.sent|failed|stub|provider_missing` só com `template`/`status`. |
| `src\mail-templates.js` | `verify_email`, `existing_account`, `password_reset`, `invite`, `account_deleted` — texto puro **e** HTML simples (escape de toda interpolação, sem pixel/UTM/imagem remota, data em `America/Sao_Paulo`, links em `mailLinkBase`). Copy de `ux\13\02-analysis\02-fluxos-e-estados.md §4`, `ux\15\02-analysis\03-copy-pt-br.md` e `ux\17\02-analysis\03-copy-pt-br-e-email.md §5`. |
| `src\auth-tokens.js` | `mintAuthToken` (32 B base64url, sha256 hex no banco, revoga abertos do mesmo purpose), `consumeAuthToken` (UPDATE condicional), `inspectAuthToken` + `isWellFormedAuthToken` (**FIX-W1/U7-A1**: verificação **sem consumo**, só `SELECT`; devolve `valido|invalido|usado|expirado`), `revokeOpenTokens`, `revokeAllOpenTokens`, `emailCooldownSeconds` (cooldown 60 s derivado de `auth_tokens.created_at` — **reforço** do cooldown uniforme em memória desde o FIX-B/REV10-01), `purgeAuthTokens`. |
| `src\account-delete.js` | `buildAccountImpact` e `deleteAccount` (transação única + coleta de `storage_path` antes do commit). |
| `src\auth-rate.js` | Bucket de auth pública (30/min por IP; `AUTH_RATE_LIMIT_PER_IP`/`AUTH_RATE_LIMIT_WINDOW_MS`) + helpers de 429 com `Retry-After`. |
| `src\auth.js` | `createUser` aceita `password: null` e `emailVerifiedAt` (padrão verificado; cadastro passa `null`); `authenticate` devolve desfecho; `publicUser(db, id)` com `hasPassword`/`hasGoogle`; `revokeAllSessions`; `equalizeAuthTiming`; `changePassword` devolve `password_not_set` em conta só-Google. |
| `src\config.js` | `googleClientId`, `googleJwksUrl`, `googleEnabled`, `resendApiKey`, `resendApiUrl`, `mailFrom`, `mailTransport`, `mailStubFile`, `mailLinkBase`, `emailEnabled`, `authRateLimitPerIp`, `authRateLimitWindowMs`. **FIX-B/REV10-02:** em `NODE_ENV=production` o transporte é **sempre** `resend` (stub `memory`/`file` ignorado; sem `RESEND_API_KEY` → `emailEnabled=false`). Nada derruba o boot; ausência desliga o provedor. |
| `src\app.js` | CSP com a **exceção mínima do GIS** (`script-src 'self' https://accounts.google.com/gsi/client`, `frame-src`/`connect-src` `https://accounts.google.com/gsi/`); `decorate('mailer')`, `decorate('googleVerifier')`, `decorate('authRateLimiter')`; `buildApp` aceita `mailer`/`googleVerifier` injetados; `ctx.logger`. |
| `src\write-limit.js` | Famílias sensíveis novas: `set-password` (`password`), `account/delete` (`account_delete`), `invites` POST e `resend` (`invite`). |
| `src\housekeeping.js` | `purgeAuthTokens` no passe de higiene. |
| `src\routes\auth.route.js`, `account.route.js`, `invites.route.js`, `campaigns.route.js`, `password-change.route.js`, `test-support.route.js` | Rotas (tabela §2). |
| `fly.toml` | `GOOGLE_CLIENT_ID` em `[env]` (público). |

### Rate limits implementados (contrato-auth §1.1)
- Bucket de auth pública: 30/min por IP em `setup`, `login`, `register`, `register/resend`, `verify-email`, `forgot-password`, `reset-password`, `google`.
- Por rota (IP): login 5/min `ip:email` (existente); register 10/min; register/resend 3/min; forgot 10/min; verify 10/min; reset 10/min; google 20/min.
- **Verificação do token de reset (FIX-W1/U7-A1):** `GET /api/auth/reset-password/:token/verify` tem buckets **próprios** (não consome o bucket de auth de 30/min, que é só das escritas): **20/min por IP** (`<ip>:reset-password-verify`) + **20/min por token** (`<sha256(token)>:reset-password-verify-token`; nunca o token em claro) → `429` + `Retry-After`. Resposta sempre `200 { valido, motivo? }`.
- **Cooldown 60 s por e-mail uniforme (FIX-B/REV10-01):** bucket em memória com chave `sha256(emailNormalizado)` (1 por e-mail a cada 60 s → `429` + `Retry-After`), consultado antes da transação em `register`, `register/resend` e `forgot-password` **exista ou não a conta**; `auth_tokens.created_at` (`emailCooldownSeconds`) segue como reforço para contas com token recente. O bucket usa `ctx.clock` quando injetado (testes determinísticos via `createTestContext({ clock })`).
- Custo computacional uniforme: `forgot-password` paga `equalizeAuthTiming('forgot-password')` (Argon2id dummy) em **todos** os caminhos antes do `202`; `register` paga `hashPassword` e `register/resend` paga `equalizeAuthTiming` em todos os caminhos.
- Autenticadas: impact 60/min por usuário; account/delete 5/min por usuário (+ família sensível); set-password/change-password família sensível (120/min); invites POST/resend família sensível; transfer-gm e memberships/me escrita padrão. **FIX-B/REV10-05:** as chaves desses dois buckets são só `${userId}:impact|delete` (sem IP) — a cota é por usuário; o teto por IP global segue no `onRequest`.
- Todo `429` sai com `Retry-After` (segundos) e `{ error: 'too_many_requests' }`.
- **Vínculo Google duplicado (FIX-B/REV10-03):** `INSERT INTO user_identities` que viola `UNIQUE (user_id, provider)` → `401 google_token_invalid` + log `auth.google` `outcome:'link_conflict'` (nunca `500`); nada é criado/alterado.

---

## 4 · Env / secrets (nomes apenas)

| Nome | Onde | Observação |
|---|---|---|
| `GOOGLE_CLIENT_ID` | `app\fly.toml [env]` | Público (`971150384877-…apps.googleusercontent.com`); `providers.google = true` quando presente. |
| `GOOGLE_JWKS_URL` | opcional `[env]` | Padrão `https://www.googleapis.com/oauth2/v3/certs`. |
| `RESEND_API_KEY` | **`fly secrets`** | Nunca no repo/log; ausência em produção → `providers.email=false` e `503 mail_unavailable` nas rotas de envio. |
| `MAIL_FROM` | **`fly secrets`** (já setado pelo dono; o contrato previa `[env]`) | Ex.: `Mestral RPG <nao-responda@mestral-rpg.com.br>`. Sem ele o provedor fica desligado. |
| `MAIL_LINK_BASE` | opcional | Padrão = `CANONICAL_ORIGIN` (ou `http://localhost:3000` fora de prod). |
| `RESEND_API_URL` | opcional | Padrão `https://api.resend.com/emails` (usado só nos testes unitários do mailer). |
| `MAIL_TRANSPORT` | opcional (dev/teste/e2e) | `resend` \| `memory` (padrão fora de produção) \| `file`. |
| `MAIL_STUB_FILE` | opcional (e2e) | Caminho do JSONL do stub (`memory`/`file`). |
| `AUTH_RATE_LIMIT_PER_IP` / `AUTH_RATE_LIMIT_WINDOW_MS` | opcional | Padrão 30 / 60000 ms. |

---

## 5 · Mailer stub e como rodar os testes

- **Unitários/integração:** `cd app\server && npm test` (Vitest; `NODE_ENV=test`, `MAIL_TRANSPORT` padrão = `memory`). Os testes passam `MAIL_FROM` e `MAIL_LINK_BASE=https://mestral-rpg.com.br` via `createTestContext({ env })`.
- **Injeção:** `createTestContext({ env, googleVerifier, mailer })` → `buildApp({ ..., googleVerifier, mailer })`. `googleVerifier` só precisa de `verify(credential) → { ok:true, payload } | { ok:false, error }`; `mailer` só precisa de `{ enabled, send({ to, template, subject, text, html }) → { ok, status }, outbox(), clearOutbox() }`.
- **Ler o token nos testes/e2e:**
  - em processo: `ctx.app.mailer.outbox()` (mensagens `{ to, template, subject, text, html }`); helpers `test\helpers.js`: `flushMails()`, `lastMailTo(app, email)`, `extractToken(mail)` (`?token=…`), `extractInviteToken(mail)` (`/convite/<token>`). E-mails de `register`/`forgot` são agendados com `setImmediate` → chame `flushMails()` antes de ler.
  - por HTTP (e2e): subir o servidor com `NODE_ENV=test` ou `e2e`, `MAIL_FROM=…`, `MAIL_TRANSPORT=memory` (opcional `MAIL_STUB_FILE=…`) e ler `GET /api/test/mail-outbox` (limpar com `DELETE /api/test/mail-outbox`). A rota **não existe** fora de `test`/`e2e`.
- **Resend nos testes unitários:** `test\mailer.test.js` usa `fetchImpl` falso e confere URL, `Authorization: Bearer`, `from/to/subject/text/html`, falha 500/exceção → `ok:false` e log sem destinatário/chave.
- **Google nos testes:** `test\google-auth.test.js` gera par RSA real e um JWKS falso (cache, rotação de `kid`, throttle, alg, assinatura, aud/iss/exp/iat); `test\auth-v2.test.js` injeta um verifier stub na rota.

### Resultado real de `npm test` (2026-12-31, Node v22.22.3 — após FIX-B/R9)

```
Test Files  27 passed (27)
Tests       154 passed (154)
```

(Atualizado no FIX-S/U8: **28 arquivos · 171 testes** — ver §8.)

(No U5, antes do FIX-B: 27 arquivos, 147 testes. O FIX-B somou 7 casos: REV10-01 forgot uniforme, REV10-01/06 register/resend uniforme + 3/min, REV10-02 stub em produção, REV10-03 vínculo Google duplicado, REV10-06a falha no meio da transação, REV10-06b `requestId` do convite; o teste de 5/min por usuário da exclusão passou a variar o IP — REV10-05.)

Arquivos novos: `test\auth-v2.test.js`, `test\auth-v2-invites.test.js`, `test\auth-v2-account-delete.test.js`, `test\auth-v2-members.test.js`, `test\google-auth.test.js`, `test\mailer.test.js`. Atualizados: `migrations.test.js` (13→14 + cenário 014 sobre 013 com dados, FKs de exclusão, índices/constraints), `contrato-rotas.test.js` (75→87), `auth-security.test.js` (status/providers, DTO, schemaVersion), `correcoes-seguranca.test.js`, `backup-restore.test.js`, `routes-coverage.test.js` e `join-portrait.test.js` (convite por e-mail + token lido do outbox), `helpers.js` (injeção de `clock`/`logger`).

---

## 6 · Desvios do contrato (justificados)

1. **Schema de e-mail faz `trim` antes de validar** (`z.string().trim().pipe(z.email())`) nas rotas novas de auth/convite e no `email` do `account/delete`. O contrato diz "normalizado `trim().toLowerCase()` em toda escrita"; validar antes do trim rejeitava `" Ana@x.com "` com 400. Maiúsculas seguem normalizadas para minúsculas na gravação.
2. **DTO de criação de convite** é um superconjunto do DTO da lista (`§3.17`) + `emailSent`/`emailSentAt` (`§3.16`). O contrato listava os dois formatos com pequenas diferenças (`emailSent` vs `emailSentLast`); devolver o superconjunto satisfaz ambos sem duplicar contratos.
3. **`register/resend` para e-mail sem conta** responde `202 { status:'link_sent' }` sem enviar nada (não há `name`/`password` para criar conta pendente, e a resposta precisa ser uniforme).
4. **Cooldown de 60 s uniforme por e-mail** (contrato §1.2, emendado no FIX-B/REV10-01): bucket em memória por `sha256(emailNormalizado)` (1 por e-mail a cada 60 s), consultado em `register`, `register/resend` e `forgot-password` exista ou não a conta; `auth_tokens.created_at` (`emailCooldownSeconds`) é só **reforço** para contas com token recente. O bucket morre no restart — nesse instante a única barreira é `auth_tokens.created_at` (só para contas) + teto por IP; janela de até 60 s após um restart, aceita conscientemente (instância única).
5. **`emailEnabled`** = `MAIL_FROM` presente **e** (`MAIL_TRANSPORT != 'resend'` **ou** `RESEND_API_KEY` presente), com `mailTransport` **sempre `resend` em `NODE_ENV=production`** (FIX-B/REV10-02: `MAIL_TRANSPORT=memory|file` é ignorado em produção → sem chave, `emailEnabled=false` e `503 mail_unavailable`; nunca engole e-mail em silêncio). Fora de produção o stub `memory`/`file` vale para testes/e2e.
6. **`MAIL_FROM` ficou como secret no Fly** (já setado pelo dono), não em `fly.toml [env]` como dizia `arquitetura-auth.md` §8.3 — seguindo o enunciado do card ("`GOOGLE_CLIENT_ID` em `[env]`; `RESEND_API_KEY`/`MAIL_FROM` só por secret").
7. **`GET /api/invites/:token` com sessão válida de não-membro** devolve `alreadyMember:false, campaignId:null`; convite legado (`email NULL`) devolve `sessionEmailMatches:null`. Sem sessão os três campos são `null` (contrato §3.20).
8. **JWKS**: falha de rede/timeout é fail-closed (`503 google_unavailable`) mesmo com cache vencido; `kid` desconhecido tenta refetch no máximo 1×/min (throttle também em falha).
9. **`account/delete`**: o e-mail de confirmação da conta só-Google é comparado com `trim().toLowerCase()` (aceita maiúsculas/espaços nas pontas); qualquer divergência/ausência → `401 email_mismatch` (nunca vai ao Google).
10. **Rotas contadas**: 87 rotas Fastify + asset `/og` estático do U6 = 88 entradas do contrato.
11. **`GET /api/auth/status` mudou de forma** (`+ providers`): o e2e existente que compara o corpo precisa ser atualizado (U6/U7).
12. **`account/delete` — `transfer_required` × `membership_changed`** (FIX-B/REV10-04): `deleteAccount` devolve `transfer_required` quando uma mesa `gm` passou a ter >1 membro e não veio em `transfers`; `membership_changed` só quando veio chave de `transfers` que não é mais `gm` multi. O contrato (§3.15) foi emendado para aceitar os dois códigos — no catálogo (§5) os três (`transfer_required`/`transfer_invalid`/`membership_changed`) levam à mesma ação de UI («Conferir de novo»). Sem fingerprint de impacto não dá para distinguir «ganhou membro» de «nunca teve».
13. **`/api/health` `schemaVersion` = nome da última migração** (`"014-auth-v2.sql"`, formato pré-existente do health; asserido em `auth-security.test.js`). FIX-B/REV10-07 emendou `arquitetura-auth.md` e `modelo-auth.md` (antes diziam `14`). Zero impacto de runtime.
14. **Segundo vínculo Google no mesmo e-mail → `401 google_token_invalid`** (FIX-B/REV10-03): `UNIQUE (user_id, provider)` violado no `INSERT INTO user_identities` vira erro tratado (não `500`), com log `auth.google` `outcome:'link_conflict'`; a UI já trata `google_token_invalid` (`?erro=google_falhou`). Não se criou `409` novo.
15. **Limites de `account/impact` (60/min) e `account/delete` (5/min) são por usuário puro** (FIX-B/REV10-05): chave `${userId}:impact|delete`, sem IP (antes `${ip}:${userId}:…`); o teto de IP global segue no `onRequest`. `buildApp`/`createTestContext` aceitam `clock` injetado (usado só pelo bucket de cooldown por e-mail) para testes determinísticos de `Retry-After`.

---

## 7 · O que NÃO ficou pronto / não verificado

- **Entrega real de e-mail (Resend)**: não exercitada daqui (sem rede/chave); o payload HTTP foi testado com `fetch` falso. Entregabilidade (SPF/DKIM/DMARC no registro.br) segue pendente do dono.
- **Token Google real em produção**: verificação JWKS foi testada com chaves RSA locais e JWKS falso; nenhum ID token real do GIS foi validado. App em Production no GCP continua checklist do dono.
- **Asset `/og/mestral-rpg-1200x630.png`, meta/OG e telas**: são do U6 (`app\web`); o backend não serve `/og` (estático do build do web).
- **E2E (`app\e2e`)**: não tocado (U6/U7). Precisa ajustar: corpo de `/api/auth/status` (`providers`), criação de convite por `{email}` + leitura do token em `GET /api/test/mail-outbox` (ou `MAIL_STUB_FILE`), convite sem `token` na resposta, login de conta pendente (`403 email_not_verified`), `/api/auth/me` com `hasPassword/hasGoogle`.
- **`/api/auth/setup`**: mantido deprecado (não vira `410`); a retirada futura fica para card posterior (ADR-0021 §5).
- **DE-05 (canal de contato oficial)**: o e-mail de exclusão usa a Política de Privacidade (`/privacidade`) como orientação; texto final do canal depende do dono.
- **`password_resets` (012)**: tabela legada intacta, sem escritor/leitor.
- **Nada foi publicado**: commits locais na `main`, sem push (U9 empurra); `fly secrets`/deploy não verificados daqui.

---

## 8 · FIX-S (U8) — correções de segurança do auth v2

Origem: revisão U8 (`seguranca-auth.md`, commit `96e5bc5` — REPROVADO por 2 bloqueadores). Este card corrigiu os 2 bloqueadores e os 8 atritos; a evidência item a item está em `evidencia\pos-fase-b\fixs-u8.md` e as emendas de contrato em `contrato-auth.md §9`.

| Achado | Arquivo(s) | Correção |
|---|---|---|
| SA-01 (bloqueador) | `src\routes\auth.route.js` | `verify-email` e vinculação Google zeram `password_hash` ao ativar conta pendente (pré-sequestro eliminado; P1/P2 → login do registrante 401). |
| SA3-01 (bloqueador) | `src\routes\invites.route.js` | `accept` exige `data.email === invite.email` quando `invite.email != null` (`403 invite_email_mismatch`); cria conta pendente (`email_verified_at = NULL`) + envia `verify_email`; legado (`email IS NULL`) segue verificado. |
| SA-02 | `src\routes\auth.route.js` | Freio por conta: 10 falhas/15 min por e-mail (sha256, em memória) → `429` + `Retry-After`; sucesso limpa. |
| SA-03 | `src\routes\password-change.route.js` | Bucket 5/min por usuário (`changeLimiter`) + auditoria `auth.change_password outcome:'invalid'`. |
| SA-04 | `src\google-auth.js`, `src\app.js`, `src\routes\auth.route.js` | `createGoogleReplayGuard` (uma credencial vale uma vez; chave `jti` → `sub+iat` → hash da credencial; TTL até `exp`/teto 24 h) decorado em `app`; `nonce` opcional em `/api/auth/google` validado contra o claim; replay → `401` + auditoria `outcome:'replay'`. |
| SA2-01 | `src\reauth.js` (novo), `src\routes\account.route.js` | Conta só-Google exige `credential` (ID token Google fresco da identidade vinculada, uso único) **ou** `token` (confirmação por e-mail `password_reset`); `401 reauth_required` sem reauth. |
| SA3-02 | `src\routes\join.route.js` | `join` recusa sessão com e-mail diferente do convite (`403 invite_email_mismatch`); legado aberto. |
| SA3-03 | `src\routes\invites.route.js` | Cooldown 60 s persistido por `(campanha, e-mail)` via `invites.last_sent_at` (qualquer status) + teto diário 20/campanha e 50/criador → `429` + `Retry-After`. Sem migração nova. |
| SA3-04 | `src\mail-templates.js`, `src\mailer.js`, `src\routes\{auth,invites,campaigns}.route.js` | `sanitizeHeaderValue` no assunto (`renderInviteEmail` e `mailer.send`); nomes de usuário/mesa/aceite rejeitam `[\u0000-\u001f\u007f-\u009f]` no Zod; nome do Google token sanitizado em `deriveDisplayName`. |
| SM-01 | `src\reauth.js`, `src\routes\auth.route.js` | `set-password` exige reautenticação (`credential` Google ou `token` de confirmação por e-mail); token consumido na transação; revoga tokens abertos e sessões. |
| SA-05 | `src\app.js` | CSP: `style-src 'self' https://accounts.google.com/gsi/style` + `form-action 'self'`. **Não validado com Google real** (sem credencial/consentimento aqui). |
| SA-06 | `src\auth.js` (+ chamadas nas rotas) | `isOriginAllowed(request, config)` rejeita Origin ausente em `NODE_ENV=production` (mesma regra do hook global). |
| SA-08 | `auth.route.js`, `invites.route.js`, `account.route.js` | E-mail com `.max(254)` no Zod. |
| SA-09 | `src\config.js`, `src\app.js` | Prod com `mailLinkBase` em localhost → `mailLinkBaseMisconfigured=true`, `emailEnabled=false`, `config_warning` no boot. |
| SM-03 | `src\routes\campaigns.route.js` | `assertGmInTransaction` relê `role='gm'` dentro da transação em `transfer-gm`, `DELETE …/members/:userId` e `DELETE /campaigns/:id`. |
| SA-10/SA-11/SA2-02 | `contrato-auth.md §9` | Decisões mantidas e documentadas (não alteradas). |
| SA-07 | `contrato-auth.md §9` | Adiado (cookie `__Host-` quebraria dev/test/e2e; TTL absoluto de 30 d mantido). |
| SM-02 | (frontend) | Não tocado (é `app\web`, FIX-U6 / card de front). |

### Resultado real de `npm test` (após FIX-S)

```
Test Files  28 passed (28)
Tests       171 passed (171)
```

Novo arquivo `test\fix-u8-seguranca.test.js` (17 casos) cobre SA-01 P1/P2, SA3-01 P3 + legado, SA-02, SA-03, SA-04 (replay/nonce + guarda), SA2-01/SM-01, SA3-03, SA3-04, SA-05/06/08/09 e SM-03; testes herdados ajustados às novas semânticas (`auth-v2`, `auth-v2-invites`, `auth-v2-account-delete`, `join-portrait`, `routes-coverage`, `correcoes-seguranca`, `mailer`).

### Pendências de UI (card de front)

- **SA-04:** gerar `nonce` aleatório por tentativa de login, passar ao `google.accounts.id.initialize({ nonce })` e enviar o mesmo `nonce` em `POST /api/auth/google`; pedir credencial nova do GIS a cada ação sensível.
- **SA2-01:** exclusão de conta só-Google precisa reabrir o prompt/botão Google e enviar `credential` (ou confirmar por e-mail e enviar `token`).
- **SM-01:** `/conta/definir-senha` precisa pedir credencial Google fresca (`credential`) em conta com Google; em conta sem Google, orientar `esqueci-senha` → `/redefinir-senha` (ou enviar `token`).
- **SA3-01/SA-02 (UX):** `/accept` cria conta pendente → UI deve orientar a confirmação de e-mail (e, após `verify-email`, a pessoa define a senha pelo fluxo de e-mail — `hasPassword:false`).
- **SM-02:** `voltarSeguro` (frontend) rejeitar `..`/`%5C` codificados (fora deste card).

---

## SOURCES (navegação)

- `app\docs\fase-b\auth-v2\contrato-auth.md` — contrato das 27 entradas, erros, rate limits.
- `app\docs\fase-b\auth-v2\modelo-auth.md` — SQL da 014, matriz de exclusão.
- `app\docs\fase-b\auth-v2\arquitetura-auth.md` — C4, GIS, Resend, segurança, env/secrets.
- `decisoes\ADR-0016` … `ADR-0023`.
- `app\server\src\{auth,auth-tokens,auth-rate,google-auth,mailer,mail-templates,account-delete,config,app,write-limit,housekeeping}.js` e `app\server\src\routes\*.route.js`.
- `app\server\test\{auth-v2*,google-auth,mailer,migrations,contrato-rotas,helpers}.test.js|js`.
