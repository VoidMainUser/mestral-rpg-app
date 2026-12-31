# Segurança do Auth v2 — Google, cadastro, recuperação, sessão, CSP, exclusão, convites e membros (U8)

- **Card:** U8 (`t_811fde27`) · **Data:** 2026-12-31 · **Assignee:** security-engineer · **Status:** revisão concluída — **nada foi corrigido** (só achados com correção sugerida e dono).
- **Estado revisado:** `HEAD` = `3b0e121` (`test(qa): aceitacao do auth v2 e paridade`). `app/server/src` **limpo** (idêntico ao HEAD). `app/web/src` e `app/e2e` estavam **sujos pelo FIX-U6 (`t_3a4a03d5`) em andamento** durante esta revisão (18 arquivos modificados, +470/−70) — linhas do frontend citadas foram lidas nesse working tree em 2026-12-31 01:45–01:48 e podem deslocar quando o FIX-U6 for commitado; a lógica citada é a da função indicada, não só o número da linha.
- **Escopo:** contrato U4 (`contrato-auth.md`), implementação U5/U6 (`implementacao-backend.md`, `implementacao-web.md`), QA U7 (`evidencia/pos-fase-b/auth-qa.md`), revisões anteriores (`revisao-u5.md`, `revisao-u5b.md`, `revisao-u6.md`), ADRs 0016–0023 (citadas indiretamente via contrato), e o código real de `app/server/src` + `app/web/src` + `app/server/migrations/014-auth-v2.sql`. **Original somente leitura** — `web/` do original não foi lido; nenhum `kanban_create`.
- **Classificação:** **Bloqueador** (impede aprovar — exploração real com impacto de conta/dado), **Atrito** (controle fraco/ausente ou decisão de contrato arriscada; corrigir antes de uso compartilhado), **Polimento** (defesa em profundidade/documentação/dependência).
- **Resumo:** **2 Bloqueadores · 8 Atritos · 10 Polimentos** (`SA-01…SA-11`, `SA2-01…SA2-02`, `SA3-01…SA3-04`, `SM-01…SM-03`). `npm audit`: server **2 moderate** (transitiva `glob` via `@fastify/static`), web **0**.
- **Veredito:** **REPROVADO para uso compartilhado até corrigir os 2 bloqueadores** (SA-01 pré-sequestro de conta via cadastro pendente; SA3-01 convite criando conta verificada para e-mail arbitrário). O núcleo criptográfico e de tokens está sólido (JWKS/assinatura/`aud`/`iss`/`exp`/fail-closed; tokens aleatórios de 32 B só como sha256 no banco; single-use; reset revoga sessões; cadastro/esqueci uniformes e com tempo equalizado; CSP mínima; logs sem PII; stub só em test/e2e).

---

## 1 · Matriz de revisão (tópico → estado → evidência)

### 1.1 Validação do ID token do Google (`app/server/src/google-auth.js`, rota `auth.route.js:464-572`)

| Controle | Estado | Evidência (`arquivo:linha`) |
|---|---|---|
| Só `RS256`; `kid` obrigatório; qualquer outro `alg` → 401 | ✔ | `google-auth.js:145-146`; `:134-140` (3 segmentos) |
| Assinatura RSA-SHA256 sobre `header.payload` com chave do JWKS | ✔ | `google-auth.js:154-171` (`cryptoVerify('RSA-SHA256', …)`) |
| `iss` ∈ {`https://accounts.google.com`, `accounts.google.com`} | ✔ | `google-auth.js:20-23`, `:174` |
| `aud === GOOGLE_CLIENT_ID` e `azp` igual quando presente; `aud` precisa ser string | ✔ | `google-auth.js:175-176` |
| `exp > agora`; `iat ≤ agora + 5 min`; `sub`/`email` não vazios | ✔ | `google-auth.js:177-182` |
| `email_verified === true` (só após assinatura válida; não cria nem vincula) | ✔ | `auth.route.js:483-485`; probe P2/P4 usam `true` |
| `sub` coerente: identidade buscada por `(provider='google', provider_sub=sub)` antes do e-mail | ✔ | `auth.route.js:495-513`; índice `UNIQUE(provider, provider_sub)` `014:29-38` |
| Cache JWKS: `Cache-Control: max-age` com piso 5 min / teto 24 h; `inflight` compartilhado; refetch por `kid` desconhecido throttled a 1×/min; timeout 3 s; `google_unavailable` 503 fail-closed | ✔ | `google-auth.js:25-29`, `:43-50`, `:69-124`, `:126-132`; `auth.route.js:475-481` |
| DoS do cache/JWKS: `kid` aleatório dispara no máx. 1 `fetch`/min no processo; rota limitada a 20/min por IP + 30/min bucket auth | ✔ (com ressalva de não haver limite de tamanho do corpo JWKS — o URL é fixo do Google) | `google-auth.js:99-124`; `auth.route.js:113,468` |
| **Replay / `nonce`** | ✘ **SA-04 (Atrito)** — nenhum `nonce` é gerado/verificado e o mesmo ID token é aceito N vezes até `exp` | `google-auth.js:134-185`, `auth.route.js:464-572`, `web/src/auth/gsi.js:71-89`; probe P4 |
| Limite de tamanho do token | ✔ `min(100).max(8192)` | `auth.route.js:73-75` |

### 1.2 Vinculação de conta Google × conta por e-mail (`auth.route.js:494-552`)

| Controle | Estado | Evidência |
|---|---|---|
| `sub` já vinculado → mesma conta (ganha sessão); ativa `email_verified_at` nulo | ✔ | `auth.route.js:501-512` |
| E-mail igual a conta existente → insere identidade; conflito de 2º vínculo vira 401 (não 500) + auditoria | ✔ (corrigido REV10-03) | `auth.route.js:514-540`, `:523-533`, `:553-562` |
| Conta existente **com senha** mantém a senha após vinculação | ⚠ **SA-01 (Bloqueador)** se a conta existente era **pendente** (e-mail não verificado criado por terceiro): a senha do registrante sobrevive à ativação/vinculação | `auth.route.js:534-536` + `:191-205`; probe P2 |
| E-mail do Google não é validado como formato (confia-se no token assinado) | ✔ aceitável | `google-auth.js:182`; `auth.route.js:486` |
| Criação nova: `password_hash = NULL`, `email_verified_at = agora`, `name` saneado (trim, 2–80, fallback parte antes do `@`) | ✔ | `auth.route.js:98-103`, `:541-552` |

### 1.3 Cadastro (`/api/auth/register`, `/register/resend`, `/verify-email`)

| Controle | Estado | Evidência |
|---|---|---|
| Enumeração: `register`, `register/resend`, `forgot` sempre `202 {status:'link_sent'}` exista ou não a conta; cooldown 60 s uniforme por `sha256(email)`; `auth_tokens.created_at` só reforço | ✔ (REV10-01 fechado; R9b confirmou por probe) | `auth.route.js:118-133`, `:148-154`, `:163-215`, `:371-379`, `:417-427` |
| Timing: `register` paga Argon2 sempre; `resend` paga dummy; `forgot` paga dummy incondicionalmente antes do 202 | ✔ | `auth.route.js:155-158`, `:417-420`; `auth.js:82-84` |
| Regra de senha 10–200 (sem exigir símbolo); login aceita 1–200 | ✔ | `passwords.js:8-9`; `auth.route.js:46,51,57,70,78` |
| Hash Argon2id (m=19456 KiB, t=2, p=1) | ✔ | `passwords.js:3,11-21` |
| Normalização de e-mail `trim().toLowerCase()` na escrita e por `COLLATE NOCASE`; `UNIQUE INDEX` NOCASE | ✔ | `auth.js:26`, `:86-88`; `014:26` |
| Limite de tamanho: senha/nome/token limitados; **e-mail sem teto** (`z.email()` aceita 500+ chars — probe) | ⚠ **SA-08 (Polimento)** | `auth.route.js:39-41`; probe `zod` |
| Cadastro pendente reenvia token `email_verify` (24 h) e **descarta nome/senha recebidos** | ⚠ **SA-01 (Bloqueador)**: o que é descartado é o pedido novo, **não** a senha original do primeiro registrante — mantém a senha do atacante | `auth.route.js:191-205`; probe P1/P2 |
| `verify-email`: transação IMMEDIATE, consumo condicional (single-use), `email_verified_at = COALESCE(...)`, revoga outros tokens abertos, sessão + cookie | ✔ no mecanismo; ⚠ ativa conta cuja senha foi definida por terceiro (SA-01) | `auth.route.js:319-357`; `auth-tokens.js:56-74`; probe P1 |
| Criação de conta no `register` feita direto com `email_verified_at = NULL` (não via `createUser`, que nasce verificada) | ✔ | `auth.route.js:171-175` vs `auth.js:30-32` |
| Zod `strictObject` em todos os esquemas de auth (setup/login/register/verify/reset/google/set-password/delete/invites/join/transfer) | ✔ | `auth.route.js:43-79`; `account.route.js:20-28`; `invites.route.js:31-42`; `join.route.js:11-21`; `campaigns.route.js:234-237`; `password-change.route.js:11-14` |

### 1.4 Recuperação de senha (`/forgot-password`, `/reset-password`, `auth-tokens.js`)

| Controle | Estado | Evidência |
|---|---|---|
| Token aleatório forte: `randomBytes(32).toString('base64url')` (256 bits, 43 chars) | ✔ | `auth-tokens.js:46`; `invites.route.js:190,298` |
| Banco guarda **só** `sha256` hex (`UNIQUE`); nunca o token em claro | ✔ | `auth-tokens.js:20-22`, `:47-50`; `014:41-51` |
| TTL: reset 30 min, verificação 24 h | ✔ | `auth-tokens.js:11-12`; `auth.route.js:390-413` |
| Single-use com `UPDATE … WHERE used_at IS NULL AND revoked_at IS NULL AND expires_at > ?` dentro de transação IMMEDIATE | ✔ | `auth-tokens.js:56-74`; `auth.route.js:443-454` |
| Máximo 1 token aberto por `(user, purpose)` (criar revoga os abertos) | ✔ | `auth-tokens.js:24-29`, `:44` |
| Invalidação dos outros: reset revoga todos os tokens abertos do usuário | ✔ | `auth.route.js:451`; `auth-tokens.js:31-36` |
| Revogação de sessões após reset | ✔ `revokeAllSessions` | `auth.route.js:453`; `auth.js:138-142` |
| Resposta uniforme (`202`/`429`/`410` uniformes) e tempo equalizado | ✔ (REV10-01/R9b) | `auth.route.js:360-428`, `:456` |
| Conta só-Google coberta (`forgot` → `password_reset` → define senha) | ✔ | `auth.route.js:401-413` |
| Conta pendente: `forgot` envia `verify_email`, não reset | ✔ | `auth.route.js:389-400` |
| Rate limit por IP (10/min forgot, 10/min reset) e por e-mail (cooldown 60 s) | ✔ por IP/e-mail; ⚠ sem freio por conta (ver SA-02) | `auth.route.js:110-112,364-379,424-435` |
| Link no domínio canônico (`config.mailLinkBase` = `MAIL_LINK_BASE` \|\| `CANONICAL_ORIGIN`) | ✔ em prod (`fly.toml` define `CANONICAL_ORIGIN`); fallback `localhost` se env faltar → SA-09 | `config.js:117-126`; `mail-templates.js:84,143`; `app/fly.toml` |
| Header injection no e-mail | ✔ e-mail de destino passa por `z.email()` (rejeita `\r\n` — probe) e vai em JSON ao Resend; ⚠ **assunto** interpola `name`/`campaignName` que aceitam CR/LF → SA3-04 | `auth.route.js:39-41`; `mail-templates.js:174-176`; probe zod |
| Escape HTML nos templates (texto puro + HTML) | ✔ `escapeHtml` em toda interpolação; sem imagem remota/UTM | `mail-templates.js:10-17,41-81` |
| Sem vazamento de token por rota em produção (`/api/test/mail-outbox` só em test/e2e) | ✔ | `test-support.route.js:7-16`; ver §1.5 |

### 1.5 `MAIL_TRANSPORT` / stub de teste / Resend

| Controle | Estado | Evidência |
|---|---|---|
| Em `NODE_ENV=production` o transporte é **sempre `resend`** (env `MAIL_TRANSPORT` ignorada) | ✔ (REV10-02) | `config.js:107-113`; probe `loadConfig` (prod+memory → `resend`) |
| Sem `RESEND_API_KEY` em produção → `emailEnabled=false` → `503 mail_unavailable` (nunca engole e-mail em silêncio) | ✔ | `config.js:128`; `auth.route.js:142,368`; probe (`false`) |
| Rota de teste registrada só com `nodeEnv ∈ {test, e2e}` **e** `mailTransport ∈ {memory, file}` | ✔ | `test-support.route.js:7-16`; probe (`prod outboxEnabled:false`, `test:true`, `e2e:true`) |
| Resend: POST JSON, timeout 5 s, sem retry; `send()` nunca lança; log só `template/provider/status` (sem chave/destinatário) | ✔ | `mailer.js:47-112`; `:27-33` |
| `MAIL_FROM`/`RESEND_API_KEY` só por secret (`fly secrets`), não em `fly.toml` | ✔ | `app/fly.toml` (comentário) |
| `MAIL_STUB_FILE` (JSONL com token) só existe em test/e2e | ✔ (fora de prod o stub é permitido por desenho) | `config.js:114-116`; `mailer.js:35-45` |

### 1.6 Sessão, cookie, rotação/fixation e CSRF/Origin

| Controle | Estado | Evidência |
|---|---|---|
| Token de sessão 32 B aleatórios; banco guarda sha256; lookup por hash com `revoked_at IS NULL AND expires_at > agora` | ✔ | `auth.js:144-154`, `:162-182` |
| Cookie `mestral_sid`: `HttpOnly`, `SameSite=Lax`, `Secure` em produção (`COOKIE_SECURE=true` ou `NODE_ENV=production`), `Path=/`, `Max-Age=30 d` | ✔ (sem prefixo `__Host-` — SA-07) | `auth.js:252-260`; `config.js:37`; probe prod `secureCookies:true` |
| Fixation: cookie só é emitido pelo servidor com token novo; login/setup/verify/google/set-password/change-password criam sessão nova | ✔ | `auth.js:144-154`; `auth.route.js:249,279,344,564,594`; `auth.js:207`; probe P7 (cookies distintos por login) |
| Rotação após reset: **todas** as sessões revogadas (sem login automático) | ✔ | `auth.route.js:453`, `:460` |
| Rotação após troca/definição de senha: revoga todas e emite uma nova | ✔ | `auth.js:204-209`; `auth.route.js:588-596` |
| Login mantém sessões antigas válidas (multi-dispositivo) — não é fixation | ✔ documentado | probe P7 (`sessaoSetupAindaValida:200`) |
| CSRF: `SameSite=Lax` + checagem de `Origin` em toda escrita `/api/*` (Origin ausente → 403 em produção; divergente → 403) + sem CORS | ✔ | `app.js:118-144`, `:232-236`; probe P5 (`semOrigin:403`, `originErrado:403`) |
| Rotas de auth repetem `isOriginAllowed` (defesa em profundidade), mas esse helper aceita Origin ausente | ⚠ **SA-06 (Polimento)** — a barreira real é o hook global; em prod ele cobre tudo | `auth.js:11-23`; `app.js:130-134,232-236` |
| `GET /api/*` com `Cache-Control: no-store`; erros `no-store`; `Vary` não se aplica (sem CORS) | ✔ | `app.js:251-270`, `:100-111` |
| Cookie limpo no logout e na exclusão | ✔ | `auth.route.js:285-290`; `account.route.js:152`; `auth.js:262-269` |
| Sessão expirada → 401 JSON (sem redirect HTTP) e cliente → `/entrar?motivo=sessao&voltar=…` | ✔ | `auth.js:224-230`; `AuthContext.jsx` (on401), `router.js:139-151` |

### 1.7 CSP e headers de segurança (`app.js:119-128`)

- Header observado (probe P5):
  `default-src 'self'; script-src 'self' https://accounts.google.com/gsi/client; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' https://accounts.google.com/gsi/; frame-src https://accounts.google.com/gsi/; object-src 'none'; base-uri 'self'; frame-ancestors 'none'`
- ✔ Exceção mínima do GIS: apenas `script-src` (`gsi/client`), `frame-src` e `connect-src` (`gsi/`); `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'none'`; sem `'unsafe-inline'`/`'unsafe-eval'`.
- ✔ `HSTS max-age=31536000; includeSubDomains`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: same-origin` em toda resposta (`app.js:119-128,251-270`).
- ✔ Script do GIS carregado sob demanda (`web/src/auth/gsi.js:6,26-43`), `client_id` público em `/config.json` (idêntico ao `fly.toml`), sem inline script novo em `index.html` (só `/tema.js` externo, `index.html:41`).
- ⚠ **SA-05 (Polimento):** `style-src 'self'` não inclui `https://accounts.google.com/gsi/style` (host recomendado pela documentação do GIS para o CSS do One Tap/prompt) e falta `form-action 'self'`. Não verificado com Google real (ver §5); a política atual não abre nada além do mínimo.

### 1.8 Rate limits (`auth-rate.js`, `routes/auth.route.js:107-133`, `write-limit.js`)

| Rota | Limite em código | Evidência |
|---|---|---|
| Bucket auth público (setup/login/register/register-resend/verify/forgot/reset/google) | 30/min por IP (configurável); 429 + `Retry-After` | `auth-rate.js:8-22`; `config.js:131-132`; `app.js:200-201` |
| `login` | 5/min por `ip:email` (em memória) | `auth.route.js:107,260-265` |
| `register` | 10/min por IP + cooldown 60 s por e-mail | `auth.route.js:108,148-154,301-302` |
| `register/resend` | 3/min por IP + cooldown 60 s por e-mail | `auth.route.js:109,312` |
| `forgot` | 10/min por IP + cooldown 60 s por e-mail | `auth.route.js:110,364-379` |
| `verify-email` / `reset` | 10/min por IP cada | `auth.route.js:111-112,323,434` |
| `google` | 20/min por IP | `auth.route.js:113,468` |
| `set-password`, `change-password` | família sensível 120/min por `ip:user` | `write-limit.js:51-67,153-166`; `auth.route.js:575`; `password-change.route.js:26` |
| `account/impact` / `account/delete` | 60/min e 5/min por usuário (+ sensível) | `account.route.js:40-60` |
| `invites` (criar/reenviar) | sensível 120/min por usuário + cooldown 60 s **por convite** no reenvio | `write-limit.js:63`; `invites.route.js:293-297` |
| Escrita global (IP) / por usuário | 600/min por IP no `onRequest`; 300/min por usuário no `requireAuth` | `write-limit.js:79-124,143-166`; `app.js:240-248`; `auth.js:236-247` |
| `transfer-gm`, `memberships/me` | escrita padrão 300/min por usuário | `write-limit.js:63` (não casa), `campaigns.route.js:229-310` |

Faltas: login sem freio **por conta** (SA-02) e `change-password` sem limite próprio de tentativa da senha atual (SA-03). Rate limiter em memória (janela fixa, chave `ip:email` no login) tem mapa podado por janela (`ratelimit.js:25-38,55-68`).

### 1.9 Logs sem PII/segredos

- ✔ Auditorias de auth (`safeAudit`) registram só `outcome`, `user_id` (UUID), `template`, `request_id` — nunca e-mail, nome, senha, token, link ou corpo (`auth.route.js:81-87,216-225,266-281,351-355,421-425,459,555-566,597-601`; `account.route.js:147-151`; `invites.route.js:241-251,322-332`).
- ✔ Linha de request (`app.js:283-293`) e erro 500 (`app.js:302-317`): `request_id`, `user_id`, `campaign_id`, método, rota, status, duração, `code`/`err.{name,message}` — sem corpo/query.
- ✔ Mailer loga só `template`, `provider`, `status`, `err.name` (`mailer.js:27-33,72-81,90,110`). Nenhuma linha de log com e-mail/senha/token no grep dos módulos de auth.
- ✔ `x-request-id` validado por regex `^[A-Za-z0-9._-]{1,64}$` (`app.js:17,31-35`).

### 1.10 Open redirect / `voltar` / `next`

| Controle | Estado | Evidência |
|---|---|---|
| `voltarSeguro`: caminho interno `/` ≤512, sem `//`, `/\`, controle/espaço; bloqueia `/api*` e rotas de entrada; inválido → `/campanhas` | ✔ | `web/src/auth/voltar.js:6-27` |
| Sem `next` no 401: usa `motivo=sessao&voltar=…&perdidos=N`; `voltar` sanitizado no guard e no login | ✔ | `AuthContext.jsx` (on401), `router.js:139-151`, `Auth.jsx:46,127,178` |
| Destino pós-login só por `navegar`/`pushState` e `<a href>` same-origin (sem `location.href`/redirect de servidor) | ✔ | `ui.jsx:12-26`; probe de `voltarSeguro` (tabela §4.1) |
| Não bloqueia `..`/`%5C` (ex.: `/..//evil.com`, `/%5Cevil.com` passam) — mesmo-origin apenas, sem redirect externo observado | ⚠ **SM-02 (Polimento)** | `voltar.js:11-23`; probe |
| `motivo`/`perdidos` na URL (F5 repete) | ⚠ achado de UX já conhecido do U6 (REV11-05), fora do escopo de segurança | `revisao-u6.md` |

### 1.11 `npm audit`

| Pacote | Resultado | Nota |
|---|---|---|
| `app/server` (`npm audit`) | **2 moderate**: `glob 9.2.0–15.0.13` (GHSA-ph72-6qx5-m2gq, GHSA-w4g8-mp59-hhc3), transitiva de `@fastify/static@11.0.0`; fix sugerido `@fastify/static@7.0.4` é downgrade breaking | **SA-11 (Polimento)** — vetor prático baixo (nomes de arquivo do `dist` não são controlados pelo usuário); acompanhar release do `@fastify/static` |
| `app/web` (`npm audit`) | **0 vulnerabilidades** | — |

### 1.12 Exclusão da própria conta (`account.route.js`, `account-delete.js`)

| Controle | Estado | Evidência |
|---|---|---|
| Só o próprio usuário: usa `request.user.id`; **nenhum** parâmetro de usuário/campanha para IDOR | ✔ | `account.route.js:70-82,103-106`; `account-delete.js:89-93` |
| Confirmação forte: conta com senha exige senha atual (Argon2id); conta só-Google exige digitar o e-mail da conta; literal `confirm:'EXCLUIR'` | ✔ funcional; ⚠ Google-only sem reautenticação Google → **SA2-01 (Atrito)** | `account.route.js:20-28,84-99`; `Conta.jsx:317-345` |
| CSRF/Origin: `isOriginAllowed` + hook global de Origin + `SameSite=Lax` | ✔ | `account.route.js:71`; `app.js:130-144,232-236` |
| Rate limit: 5/min por usuário (chave só usuário) + família sensível | ✔ (REV10-05) | `account.route.js:46-60`; probe/testes REV10-05 |
| Cascata/RBAC — GM com outros membros: exige `transfers` por campanha; alvo precisa ser `player` da mesa e ≠ chamador; alvo vira GM; membership do chamador sai; mesa fica com autoria anonimizada (`SET NULL`) | ✔ | `account-delete.js:96-118,130-140`; `014:61-64,100-103,140,161,182,206` |
| GM com `memberCount === 1`: apaga a campanha (cascata) e coleta uploads da mesa para apagar do disco após o commit | ✔ (sem terceiros porque membro único) | `account-delete.js:143-150,167-178`; `account.route.js:123-125`; `campaigns.route.js:176-203` |
| Jogador: apaga `events` com `actor_user_id` dele e `rolls` dele nas mesas em que é membro; sussurros enviados/recebidos em **todas** as campanhas | ✔ | `account-delete.js:153-165` |
| Revogação de todas as sessões + limpeza de tokens/resets: `DELETE FROM users` cascateia `sessions`, `auth_tokens`, `user_identities`, `password_resets`, `memberships`, `characters`, `statblocks`, `invites` criados; cookie limpo | ✔ | `account-delete.js:184-187`; `014:29-51`; `012:9-20`; `account.route.js:152` |
| E-mail de aviso `account_deleted` após o commit, best-effort (`emailSent`), sem token; links canônicos | ✔ | `account.route.js:127-145`; `mail-templates.js:215-253` |
| Re-exclusão idempotente | ✔ por ausência de sessão: 2ª chamada → 401 (documentado no contrato §3.15) | `account.route.js:70`; `auth.js:224-230` |
| Dados de terceiros órfãos/inacessíveis | ✔ verificado: `combatants.character_id ON DELETE SET NULL` (`007:8-9`), `uploads.character_id SET NULL` (`001:67`), `events.actor/recipient SET NULL` (`014:61,64`), `notes/campaign_sessions/combat_sessions/invites.used_by` `SET NULL` (`014:140,161,182,206`), `rolls.user_id SET NULL` (`014:97`). Cenas onde a pessoa sai (transferiu GM): os personagens dela são apagados por cascata (`001:56`) e os eventos/rolagens ficam anonimizados — nada de terceiro fica inacessível | `014`, `007`, `001`; suíte `auth-v2-account-delete.test.js` |
| Falha no meio → rollback total (500, nada apagado) | ✔ (REV10-06a, transação única + `IMMEDIATE`) | `account-delete.js:89-195`; `revisao-u5b.md` §2 |
| Último usuário sai → `setupRequired: true` reabre `/api/auth/setup` | ⚠ **SA2-02 (Polimento)** — bootstrap inerente; qualquer um que alcance o app pode assumir a instância até nova conta | `auth.route.js:230-252`; `account-delete.js:42,82` |
| E-mail de aviso enviado depois do commit: se o Resend falhar a conta já foi apagada (sem retry) | ✔ documentado; `emailSent:false` + auditoria `deleted_mail_failed` | `account.route.js:127-151` |

### 1.13 Convite por e-mail (`invites.route.js`, `join.route.js`)

| Controle | Estado | Evidência |
|---|---|---|
| Token do convite: 32 B aleatórios base64url; banco só `sha256` (`UNIQUE`); TTL 1–7 dias; single-use (`used_at` em UPDATE condicional, IMMEDIATE); revogação (`revoked_at`); rotação no reenvio invalida o link anterior | ✔ | `invites.route.js:101-112,190-211,298-308,342-362`; `014:198-224` |
| Enumeração na resposta «convite enviado»/reenviar: DTO só com dados do próprio convite (e-mail convidado, status derivado, `emailSent`); sem oráculo de existência de conta; `409 email_taken` só para quem tem o token | ✔ (o `duplicate:true` só revela convite pendente da própria mesa, visível na lista do GM) | `invites.route.js:68-85,140-156,219-225,253-260` |
| Autorização: criar/listar/reenviar/revogar exigem `requireAuth + requireGm`; `:campaignId` e `:inviteId` escopados pela mesa (`WHERE id=? AND campaign_id=?`) | ✔ | `invites.route.js:125-128,264-267,280-283,342-352`; `access.js:32-65` |
| `GET /api/invites/:token` público: só mesa, papel, validade, `inviterName`, e-mail mascarado; `404 invite_invalid` uniforme para inválido/revogado/expirado/usado | ✔ | `invites.route.js:101-112,364-393`; `invites.route.js:87-92` |
| Reenvio/renovação não duplica convites/usuários: índice único parcial `(campaign_id, lower(email))` para pendentes; expirado é revogado antes de criar; `requestId` idempotente | ✔ | `014:223-224`; `invites.route.js:140-156,162-211`; `revisao-u5b.md` REV10-06b |
| Limite de pendentes 50 por mesa | ✔ | `invites.route.js:29,179-188` |
| **`POST /api/invites/:token/accept`** (conta nova): **não compara** `data.email` com `invite.email`; cria a conta com o e-mail fornecido e `email_verified_at = agora` (sem verificar e-mail) | ✘ **SA3-01 (Bloqueador)** | `invites.route.js:38-42,395-410`; `auth.js:25-45`; probe P3 |
| `POST /api/invites/:token/join` (sessão existente): não trava no e-mail convidado (`sessionEmailMatches:false` só avisa na UI) | ⚠ **SA3-02 (Atrito)** (decisão DI-03 do contrato; token vazado → pessoa errada entra) | `join.route.js:42-98`; `Publicas.jsx:128-170` |
| Rate limit: família sensível 120/min por usuário; cooldown 60 s **por convite**; sem teto por e-mail/campanha — GM pode revogar e recriar para burlar o cooldown e spammar | ⚠ **SA3-03 (Atrito)** | `write-limit.js:63`; `invites.route.js:171-192,293-307` |
| Conteúdo/escape no e-mail: `escapeHtml` em nome do mestre e da mesa (texto e HTML); `note` não entra no e-mail; sem imagem remota; só nome da mesa + papel + nome do mestre (necessário) | ✔ no corpo; ⚠ assunto aceita CR/LF via `name`/`campaignName` → **SA3-04 (Atrito)** | `mail-templates.js:171-213`; `auth.route.js:55`; `campaigns.route.js:9`; probe zod |
| Link no domínio canônico (`/convite/<token>`) | ✔ | `mail-templates.js:172`; `config.js:117-126` |
| Aceite de conta nova: usuário criado fora da transação, apagado em `INVITE_INVALID`; se falha outra exceção o usuário fica órfão (janela rara) | ⚠ nota operacional (Polimento — ver SA3-01 correção junto) | `invites.route.js:403-438` |

### 1.14 Membros / Minha conta (`campaigns.route.js`, `auth.route.js`, `Conta.jsx`)

| Controle | Estado | Evidência |
|---|---|---|
| Transferir GM: só GM atual (`requireGm`); alvo precisa ser `player` da mesa; transação IMMEDIATE; alvo → `gm`, antigo → `player` (ou membership apagada com `leave:true`); nunca 0 GM; sem evento no feed | ✔ (single-thread: transação síncrona sem `await` não intercala com outra requisição — TOCTOU nulo hoje; SM-03 se multi-worker) | `campaigns.route.js:229-289`; `access.js:32-65` |
| Remover membro: só GM; `userId === request.user.id` → 400; alvo precisa ser membro; `DELETE` escopado por mesa; personagens ficam com o dono (inacessíveis a ele, GM pode apagar) | ✔ | `campaigns.route.js:206-227` |
| Sair: qualquer membro (`requireMember`); GM → `409 gm_must_transfer`; apaga só a própria membership; personagens/mensagens ficam (DM-06a) | ✔ | `campaigns.route.js:291-310` |
| Convidado aceito → membro: `accept`/`join` criam membership `player`; `accept` em convite de e-mail existente → `409 email_taken` (sem criar); `join` já-membro → 200 idempotente sem consumir | ✔ no fluxo; ⚠ e-mail não confere (SA3-01/SA3-02) | `invites.route.js:412-438`; `join.route.js:54-96` |
| Definir senha: só a própria conta autenticada (`requireAuth`); só quando `password_hash IS NULL` (senão 409 `password_set`); senha 10–200 Argon2id; revoga todas as sessões e abre uma nova | ✔ no contrato; ⚠ **SM-01 (Atrito)**: sem reautenticação Google — sessão roubada de conta só-Google ganha senha persistente | `auth.route.js:575-603`; `Conta.jsx:168` |
| `next` do 401 → só rotas internas | ✔ `voltarSeguro` (sem `next`) | §1.10 |
| OG/meta: `title`/`description`/`canonical`/`og:*`/`twitter:*` estáticos, domínio canônico, **nada sensível/de usuário**; asset 1200×630 presente | ✔ | `app/web/index.html:8-28`; `app/web/public/og/mestral-rpg-1200x630.png` |

---

## 2 · Achados

### Bloqueadores (2)

#### SA-01 (Bloqueador) — Pré-sequestro de conta: conta pendente de terceiro mantém a senha do registrante ao ser ativada por `verify-email` ou vinculada ao Google

- **Onde:** `app/server/src/routes/auth.route.js:191-205` (cadastro pendente reemite `email_verify` mantendo o `password_hash` original); `:340-344` (`verify-email` só seta `email_verified_at` e abre sessão); `:534-536` (vinculação Google ativa conta pendente mantendo `password_hash`); `auth.js:25-45` (`createUser` não zera senha).
- **Evidência (probe próprio, §4.1):**
  - **P1** — `register(vitima1@, senha do atacante)` → 202; `verify-email(token do e-mail da vítima)` → 200; `login(vitima1@, senha do atacante)` → **200**. `email_verified_at` preenchido.
  - **P2** — `register(vitima2@, senha do atacante)` → 202; `google(email vitima2@, sub google-sub-vitima2)` → 200 `{linked:true, created:false}`; `login(vitima2@, senha do atacante)` → **200**.
- **Cenário de ataque:**
  1. Atacante chama `POST /api/auth/register` com o e-mail da vítima e uma senha que só ele conhece (resposta 202 uniforme, sem oráculo).
  2. A vítima recebe «Confirme seu e-mail» (ou já tinha conta Google e entra com Google). Ao clicar no link (ou entrar com Google), a conta é ativada/vinculada — **com a senha do atacante intacta**.
  3. O atacante faz login por senha na conta da vítima (`200`) e mantém acesso mesmo após a vítima trocar de aparelho; se a vítima usar Google, o atacante ainda tem a porta de senha.
  - Variante sem clique: o atacante plantou a conta pendente; a vítima só usa o botão do Google → vinculação por e-mail (`auth.route.js:514-540`) ativa a conta e mantém a senha do atacante.
  - A própria especificação (`contrato-auth.md` §3.8.2 e §3.13.2) descreve esse comportamento («senha antiga continua valendo; conta pendente é ativada») — é uma falha de desenho, não um desvio de implementação.
- **Correção mínima sugerida (U5):**
  - Ao **ativar** uma conta pendente (`verify-email` em `auth.route.js:340-344`) e ao **vincular** por e-mail a uma conta pendente (`auth.route.js:534-536`), se `password_hash IS NOT NULL` e `email_verified_at IS NULL`, **zerar `password_hash`** (`SET password_hash = NULL`) — a sessão criada na resposta permite à vítima definir a própria senha por `set-password` (que já existe e revoga sessões); o atacante perde a senha.
  - Alternativa equivalente: enquanto a conta estiver pendente, não reter senha (tabela/coluna separada) e exigi-la só após a verificação; ou exigir que a vítima digite a senha no `verify-email`. Qualquer caminho precisa de teste: senha do 1º registrante não autentica após ativação.
  - Aviso no e-mail de ativação («se não foi você…») já existe; manter.

#### SA3-01 (Bloqueador) — `POST /api/invites/:token/accept` ignora o e-mail convidado e cria conta **verificada** para e-mail arbitrário (bypass de verificação de e-mail)

- **Onde:** `app/server/src/routes/invites.route.js:38-42` (`acceptSchema` aceita qualquer `email`), `:395-410` (`createUser(db, { ...data, emailVerifiedAt: joinedAt })` sem comparar com `invite.email`); `auth.js:25-45` (nasce com `email_verified_at` preenchido).
- **Evidência (probe P3):** GM cria convite para `convidado@exemplo.com` (201); `POST /api/invites/<token>/accept` com `{email:'outro@exemplo.com', …}` → **201**; `users.outro@exemplo.com.email_verified_at` **preenchido**; `login(outro@exemplo.com)` → **200** sem nunca confirmar o e-mail.
- **Cenário de ataque:**
  1. Qualquer pessoa com conta (ou sem) que consiga um token válido — p.ex. cria a própria campanha (`POST /api/campaigns`), convida o **próprio** e-mail e lê o link no próprio correio — tem um token nas mãos.
  2. Chama `/accept` com o e-mail de um terceiro (`vitima@exemplo.com`) e senha própria → conta `vitima@exemplo.com` criada **já verificada**, com sessão do atacante.
  3. Consequências: (a) `vitima@exemplo.com` fica ocupado e bloqueado para cadastro (`register` envia `existing_account`/`email_taken` no aceite); (b) encadeado com SA-01, quando a vítima entrar com Google a identidade Google é vinculada à conta do atacante e a senha do atacante continua valendo; (c) a promessa central «conta só é ativada por quem controla a caixa de e-mail» é burlada.
- **Correção mínima sugerida (U5):** em `/accept`, quando `invite.email` não for nulo, exigir `normalizeEmail(data.email) === normalizeEmail(invite.email)` (senão `409`/`400`/`404 invite_invalid`, mensagem neutra) e **não** usar `emailVerifiedAt: joinedAt` para e-mail diferente do convite; convites legados (`email IS NULL`) permanecem abertos. Em `join` (`join.route.js:42-98`), ver SA3-02. Adicionar teste: aceite com outro e-mail → recusa e zero usuário criado.

### Atritos (8)

#### SA-02 (Atrito) — Login sem freio por conta (brute force distribuído por IP)

- **Onde:** `auth.route.js:107` (limiter por `ip:email`, 5/min), `:256-265`; bucket auth 30/min por IP (`auth-rate.js:8-22`); não há contador/lockout por e-mail independente do IP nem por conta no `authenticate` (`auth.js:95-112`).
- **Evidência:** código; `loginLimiter` é `createFixedWindowLimiter({ windowMs: 60000, max: 5 })` com chave `${request.ip}:${email}` (`auth.route.js:260`); nenhum estado por e-mail.
- **Cenário:** botnet/rotação de IP ataca uma conta a 5 tentativas/min por IP; com N IPs o teto efetivo é N×5/min; não há penalidade crescente nem lockout. (O cooldown de 60 s existe para register/forgot, não para login.)
- **Correção mínima (U5):** contador de falhas por e-mail (hash em memória ou tabela) com backoff/lockout temporário (ex.: 10 falhas em 15 min → 429/423 com `Retry-After`) independente de IP, limpo no sucesso; ou orçamento global por conta.

#### SA-03 (Atrito) — `POST /api/auth/change-password` sem limite próprio de tentativa da senha atual

- **Onde:** `password-change.route.js:24-46`; família sensível só limita o total a 120/min por `ip:user` (`write-limit.js:57-58,153-166`); `auth.js:188-214` verifica `currentPassword` com Argon2id.
- **Evidência:** nenhum `createFixedWindowLimiter` na rota; `changePassword` não registra tentativas.
- **Cenário:** sessão roubada (ou aparelho compartilhado) → atacante testa senhas atuais a ~120/min (7200/h) até acertar e depois troca a senha; nada além do custo Argon2 (~12 ms) freia.
- **Correção mínima (U5):** bucket próprio 5/min por usuário (mesmo padrão do `deleteLimiter` em `account.route.js:46-60`) com 429 + `Retry-After`, e auditoria `auth.change_password outcome:'invalid'`.

#### SA-04 (Atrito) — ID token do Google sem `nonce`/anti-replay

- **Onde:** `google-auth.js:134-185` (verifica assinatura/claims, não há claim `nonce`), `auth.route.js:464-572` (não recebe nonce), `web/src/auth/gsi.js:71-89` (`initialize` sem `nonce`).
- **Evidência (probe P4):** o mesmo `credential` enviado duas vezes → **200 nas duas**, duas sessões distintas no banco (`sessions = 2`), cookies diferentes.
- **Cenário:** token de ID capturado (log de proxy, histórico, XSS transitório) pode ser reutilizado como credencial de login até `exp` (~1 h), criando quantas sessões o atacante quiser; o servidor não distingue o portador legítimo.
- **Correção mínima (U5+U6):** gerar `nonce` aleatório por tentativa de login, passá-lo ao `initialize` do GIS e conferi-lo no servidor (claim `nonce` do JWT contra valor guardado em cookie/sessionStorage de curta duração — ou endpoint que emite/consome nonce); alternativa mínima aceita e documentada: reduzir a janela aceitando `iat` recente (`iat ≥ agora − 5 min`) e registrar o risco residual no contrato. Teste: replay com nonce repetido → 401.

#### SA2-01 (Atrito) — Exclusão de conta só-Google sem reautenticação Google (confirmação só pelo e-mail digitado)

- **Onde:** `account.route.js:92-99` (`hasPassword=false` → compara `data.email` com `row.email`); contrato §3.15; UI `Conta.jsx:317-345` (o e-mail da conta é exibido na própria tela e vem de `GET /api/auth/me`).
- **Evidência:** não há chamada de reautenticação/ID token fresco no fluxo; o valor exigido (e-mail) é visível a qualquer portador da sessão.
- **Cenário:** sessão roubada de conta só-Google (XSS/CSRF não coberto/SameSite bypass em janela compartilhada) → o atacante digita o e-mail exibido + `EXCLUIR` e apaga a conta da vítima (perda definitiva; a senha protege contas com senha, mas não as só-Google). O `SA-01`/`SM-01` agravam.
- **Correção mínima (U5/U6):** exigir `credential` fresco do GIS (re-prompt Google) para exclusão **e** para `set-password` em conta só-Google, validado pelo mesmo verificador (o fluxo já existe); ou, no mínimo, confirmação por link/token enviado ao e-mail. Alternativa aceita se o dono mantiver a decisão: documentar explicitamente que a exclusão só-Google não é reautenticada.

#### SA3-02 (Atrito) — Convite de e-mail não trava o aceite/join ao e-mail convidado

- **Onde:** `join.route.js:42-98` (qualquer sessão autenticada com token válido vira `player`; só `GET /api/invites/:token` devolve `sessionEmailMatches`, `invites.route.js:379-391`); UI apenas avisa (`Publicas.jsx:128-170`: «Este convite foi enviado para … Você está conectado como …»). Contrato §3.22 (DI-03) diz «não trava no e-mail»; `/accept` está em SA3-01.
- **Evidência:** código; `join` não lê `invite.email` nem compara com `request.user.email`.
- **Cenário:** convite encaminhado/colado em grupo (o link é a credencial) → qualquer pessoa logada entra na mesa antes do convidado; o convidado legítimo encontra o convite já consumido (`404 invite_invalid`). É um vazamento por link, não escalada de papel (entra como `player`).
- **Correção mínima (U5/U6):** quando `invite.email` não for nulo, recusar `join` de sessão com e-mail diferente (`409`/`403 email_mismatch`) — o convite legado (`email IS NULL`) continua aberto; ajustar o texto da UI/contrato. Se o dono preferir manter aberto, registrar como decisão consciente no contrato e limitar o alcance do link (o token já é 256 bits, TTL ≤7 d, rotação no reenvio).

#### SA3-03 (Atrito) — Abuso de convite: sem teto por e-mail/campanha; revogar+recriar burla o cooldown de 60 s

- **Onde:** `invites.route.js:171-177` (expirado é revogado e não há cooldown por e-mail), `:186-188` (teto só de 50 pendentes), `:280-297` (cooldown só por convite via `resend_available_at`); `write-limit.js:63` (família sensível 120/min por usuário).
- **Evidência:** código; criar → `DELETE /invites/:id` (revoga) → criar de novo não consulta `last_sent_at`/`resend_available_at`.
- **Cenário:** GM (ou conta comprometida) convida o mesmo e-mail centenas de vezes/min revogando entre envios → spam via Resend para vítima (reputação do domínio, custo, assédio), sem nenhum freio por destinatário/mesa além dos 120/min.
- **Correção mínima (U5):** cooldown persistido por `(campaign_id, lower(email))` (uma coluna/tabela ou consultar `invites.last_sent_at` por e-mail/campanha antes de criar) e teto diário por campanha (ex.: 20 convites novos/dia) com 429 + `Retry-After`.

#### SA3-04 (Atrito) — Injeção de CR/LF no assunto do e-mail de convite (nome do mestre / nome da mesa)

- **Onde:** `mail-templates.js:174-176` (`subject` interpola `inviterName` e `campaignName` sem remover `\r\n`); `auth.route.js:55` (`name: z.string().trim().min(2).max(80)` aceita CR/LF — probe: `'Ana\r\nBcc: evil@x.com'` **válido**); `campaigns.route.js:9` (`name` até 120, idem).
- **Evidência:** probe zod (`name with CRLF valid? "Ana\r\nBcc: evil@x.com"`); o corpo HTML está escapado (`escapeHtml`, `mail-templates.js:10-17`) e o destinatário é validado por `z.email()` (rejeita `\r\n` — probe).
- **Cenário:** GM malicioso (nome ou nome da mesa com `\r\nBcc: alvo@…`) tenta injetar cabeçalhos no e-mail enviado ao convidado. Com o Resend (POST JSON) a probabilidade de o provedor rejeitar/sanitizar é alta, mas a defesa não deve depender disso; outros provedores/canais falham abertos.
- **Correção mínima (U5):** remover `[\r\n\t\0]` de `subject` (e de qualquer campo de cabeçalho) no `renderInviteEmail`/`mailer.send`, e rejeitar caracteres de controle em `name`/`campaign name` na validação Zod (`z.string().regex(/^[^\x00-\x1f\x7f]+$/)`).

### Polimentos (10)

#### SA-05 (Polimento) — CSP do GIS: `style-src` sem `https://accounts.google.com/gsi/style` e sem `form-action`

- **Onde:** `app.js:123-126`.
- **Risco/cenário:** o prompt/One Tap do GIS carrega CSS do host `https://accounts.google.com/gsi/style`; com `style-src 'self'` a UI do Google pode renderizar sem estilo ou ser bloqueada em navegadores reais (não verificado com Google real). `form-action` não definido permite form POST para destino arbitrário se houver injeção de HTML.
- **Correção mínima (U5):** validar em navegador real com `GOOGLE_CLIENT_ID`; se necessário adicionar `https://accounts.google.com/gsi/style` a `style-src` (nada mais) e `form-action 'self'`; não tocar em `script-src`/`frame-src`/`connect-src`.

#### SA-06 (Polimento) — `isOriginAllowed` (auth.js) aceita Origin ausente fora de produção; em produção a barreira real é o hook global

- **Onde:** `auth.js:11-23` (`if (origin === undefined) return true`) vs `app.js:130-134,232-236` (403 se Origin ausente em `NODE_ENV=production`).
- **Evidência:** probe P5: em produção `POST /api/auth/login` sem Origin → **403** (hook global); o helper da rota não bloqueia por si.
- **Cenário:** hipotético se alguma rota futura/registro fora do hook reutilizar o helper; hoje sem impacto.
- **Correção mínima (U5):** alinhar `isOriginAllowed` a `checkMutationOrigin` (receber `config`/`nodeEnv` ou usar a mesma função do `app.js`) e deixar um só helper.

#### SA-07 (Polimento) — Cookie de sessão sem prefixo `__Host-` e sem expiração por inatividade

- **Onde:** `auth.js:252-260` (`mestral_sid`, `SameSite=Lax`, `HttpOnly`, `Secure` em prod, `Max-Age=30 d`); expiração só absoluta (`sessions.expires_at`, `auth.js:144-154`); `last_seen_at` não rejeita sessão ociosa (`auth.js:162-182`).
- **Correção mínima (U5):** avaliar `__Host-mestral_sid` (exige Secure + Path=/ + sem Domain; já compatível em prod) e/ou teto de inatividade (ex.: 30 d de inatividade em vez de 30 d absolutos). Sem impacto funcional no fluxo atual.

#### SA-08 (Polimento) — E-mail sem teto de comprimento

- **Onde:** `auth.route.js:39-41` (`emailInput = z.string().trim().pipe(z.email())`), usado em register/forgot/resend/login; `invites.route.js:32,39`; `account.route.js:23`.
- **Evidência:** probe zod: `z.email().safeParse('a'.repeat(500)+'@x.com')` → **true**. O limite de corpo (16 KiB, `config.js:5`) limita o abuso, mas o e-mail entra em banco, e-mail (Resend) e `to` sem teto.
- **Correção mínima (U5):** `.max(254)` no e-mail em todos os schemas (e no `google` e-mail se desejado, embora venha assinado).

#### SA-09 (Polimento) — `mailLinkBase` cai em `http://localhost:3000` em produção se `MAIL_LINK_BASE`/`CANONICAL_ORIGIN` faltarem

- **Onde:** `config.js:117-126`; `app/fly.toml` define `CANONICAL_ORIGIN = "https://mestral-rpg.com.br"` (então em produção configurada fica correto — probe `linkBase: https://mestral-rpg.com.br`).
- **Cenário:** deploy sem `CANONICAL_ORIGIN`/`MAIL_LINK_BASE` → todos os links de verificação/reset/convite apontam para `localhost` (fluxos quebram; token só circularia em link errado, não vaza).
- **Correção mínima (U5):** em `NODE_ENV=production`, se `mailLinkBase` for `http://localhost:3000`, logar warn no boot e (idealmente) `emailEnabled = false` ou recusar envio, em vez de enviar link quebrado.

#### SA-10 (Polimento) — Cooldown de 60 s por e-mail em memória morre no restart (janela de oráculo documentada)

- **Onde:** `auth.route.js:118-133`; `ratelimit.js:13-38`; emenda REV10-01/Δ4 (`revisao-u5b.md` §2).
- **Cenário:** após restart, por até 60 s, 2º POST de conta com token recente → 429 via `emailCooldownSeconds` (`auth_tokens.created_at`) enquanto e-mail inexistente → 202 (oráculo de existência na janela). Já aceito/documentado para instância única; multi-Machine exigiria bucket compartilhado.
- **Correção mínima (U5):** manter a decisão documentada; se um dia houver 2+ Máquinas, persistir o cooldown (tabela/coluna) ou compartilhar o bucket.

#### SA-11 (Polimento) — `npm audit` do server: 2 moderate (`glob` via `@fastify/static`); web 0

- **Onde:** `app/server/package.json` (`@fastify/static@11.0.0` → `glob` vulnerável `9.2.0–15.0.13`; GHSA-ph72-6qx5-m2gq, GHSA-w4g8-mp59-hhc3); `npm audit` em 2026-12-31.
- **Cenário:** as advisories exigem padrões de caminho derivados de nomes de diretório controlados pelo usuário; aqui a raiz é `app/web/dist` (build do projeto), sem nomes controlados por cliente → vetor prático baixo.
- **Correção mínima (U5):** não aplicar `npm audit fix --force` (faz downgrade breaking do `@fastify/static` para 7.0.4); acompanhar release corrigido do `@fastify/static` e atualizar; registrar exceção se necessário.

#### SM-01 (Atrito) — `POST /api/auth/set-password` sem reautenticação Google: sessão roubada vira credencial persistente

- **Onde:** `auth.route.js:575-603` (só `requireAuth` + `hasPassword=false`; sem senha atual/reautenticação); `auth.js:188-214` (troca autenticada exige senha atual, mas `set-password` não tem equivalente); UI `Conta.jsx:168`.
- **Evidência:** código; contrato §3.7/DM-03 define sem `currentPassword`.
- **Cenário:** cookie de sessão roubado de conta só-Google → `POST /api/auth/set-password {newPassword}` → atacante define senha e passa a entrar por senha **para sempre**, mesmo que a vítima revogue sessões; a vítima só se recupera por `forgot-password` no próprio e-mail (ou não percebe).
- **Correção mínima (U5/U6):** exigir reautenticação Google fresca (ID token do GIS como em SA2-01) ou confirmação por e-mail antes de habilitar senha na conta só-Google; no mínimo, notificar o e-mail da conta após `set-password` (o que já revoga sessões). O mesmo pacote de reauth cobre SA2-01.

#### SM-02 (Polimento) — `voltarSeguro` não rejeita segmentos `..` nem `%5C`/`%2F` codificados

- **Onde:** `web/src/auth/voltar.js:11-23` (checa `//`, `/\`, controle, `/api`, rotas proibidas — não decodifica nem testa `..`).
- **Evidência:** probe de `voltarSeguro`: `'/..//evil.com'` e `'/%5Cevil.com'` retornam a própria string; `//evil.com`, `https://evil.com`, `javascript:alert(1)`, `/api/*`, `/entrar`, `/redefinir-senha?token=x` retornam `null`.
- **Cenário:** hoje o valor só alimenta `history.pushState`/`<a href>` same-origin (`ui.jsx:12-26`), então não há redirect externo; se um consumidor future usar `location.href`/`window.open`, os dois valores passam.
- **Correção mínima (U6):** `decodeURIComponent` uma vez (catch→null) e rejeitar `..` como segmento, `\`, `//` após decodificação; teste unitário com os casos acima.

#### SM-03 (Polimento) — `transfer-gm`/exclusão dependem de processo único para atomicidade da checagem de papel (TOCTOU latente)

- **Onde:** `campaigns.route.js:229-289` (`requireGm` no preHandler é lido **antes** da transação; dentro da transação só confirma campanha e alvo `player`); `account-delete.js:101-118` (valida `transfers` com base na leitura inicial dentro da mesma transação síncrona).
- **Evidência:** single-thread Node: `requireGm` (sync) → handler → `db.transaction(...).immediate()` síncrono sem `await` ⇒ não intercala (seguro hoje). A garantia depende de não haver `await` entre preHandler e transação (p.ex. um `await hashPassword` futuro).
- **Cenário:** em multi-worker/processo ou se surgir `await` antes da transação, duas chamadas concorrentes poderiam passar `requireGm` como GM e uma segunda transferência criar 2 GMs.
- **Correção mínima (U5):** re-ler o papel do chamador **dentro** da transação (`SELECT role FROM memberships WHERE campaign_id=? AND user_id=?` = `gm`) e retornar 403/404 se não; teste concorrente (Promise.all) se houver async no handler.

#### SA2-02 (Polimento) — Após excluir o único usuário, `/api/auth/setup` reabre para qualquer visitante

- **Onde:** `auth.route.js:230-252` (`setupRequired = COUNT(*)==0`; `POST /api/auth/setup` cria o primeiro usuário sem convite); `account-delete.js:42,82` (`onlyUser`).
- **Cenário:** a única conta exclui a si própria → qualquer pessoa que alcance a URL pública do app pode chamar `/api/auth/setup` e se tornar o dono da instância (bootstrap por desenho, documentado no contrato §3.2). Sem dados do usuário anterior (tudo cascateou), mas a instância fica reivindicável; o próprio END do 1º account deletado é legítimo, então é uma janela esperada.
- **Correção mínima (U5):** aceitável como está para instância pessoal; se o app for público, exigir token de bootstrap (`SETUP_TOKEN` em env) ou desligar `/api/auth/setup` em produção; registrar a decisão.

---

## 3 · Verificação — o que foi revisado como ✔ (resumo)

- **Google:** RS256 fixo, JWKS com cache piso/teto/throttle/timeout, `iss`/`aud`/`azp`/`exp`/`iat`/`sub`/`email`, `email_verified===true` após assinatura, fail-closed 503, `sub` antes de e-mail, conflito de vínculo → 401.
- **Tokens:** 256 bits aleatórios, só sha256 no banco, TTL (reset 30 min / verify 24 h / convite 1–7 d), single-use por UPDATE condicional, 1 aberto por (user, purpose), revogação em massa, purge no housekeeping (`auth-tokens.js:96-109`).
- **Senhas:** Argon2id (19 MiB/t=2/p=1), 10–200, login 1–200, dummy hash para timing, `change-password` exige atual e revoga sessões, `set-password` só em conta sem senha.
- **Enumeração/timing:** register/resend/forgot sempre 202; cooldown 60 s uniforme (bucket em memória + `created_at` de reforço); Argon2 pago nos dois lados; REV10-01 fechado (R9b/`revisao-u5b.md`).
- **Sessão:** cookie HttpOnly/SameSite=Lax/Secure em prod, token novo a cada login, revogação em reset/troca/set-password, `DELETE users` cascateia sessões, `no-store` em `/api/*`.
- **CSRF/Origin:** Origin obrigatório em prod para POST/PUT/PATCH/DELETE `/api/*`, divergente → 403, sem CORS; probe P5.
- **CSP/headers:** mínimos + GIS; HSTS/nosniff/DENY/same-origin; probe P5 (string exata do header no §1.7).
- **Stub de e-mail:** prod força `resend`; sem chave → `emailEnabled=false`; `/api/test/mail-outbox` só em test/e2e; probe `loadConfig`/`isTestOutboxEnabled`.
- **Exclusão:** só o próprio (`request.user.id`), senha atual/email+EXCLUIR, transação única IMMEDIATE, transferência de GM validada, cascata/SET NULL (014/007/001), sessões/tokens/uploads limpos, e-mail de aviso best-effort, re-exclusão 401.
- **Convites:** token 32 B só hash, TTL, single-use, revogação, rotação no reenvio (anterior 404), `requestId` idempotente, 50 pendentes, índice único parcial, autorização GM em todas as rotas de gestão, DTO sem token, e-mail só com o necessário, escape no corpo.
- **Membros:** transferir GM só GM→player, atômico em processo único, nunca 0 GM; remover só GM e nunca a si; sair só a própria membership (GM bloqueado 409); `set-password` só com `password_hash IS NULL` e revoga sessões.
- **Open redirect:** `voltarSeguro` bloqueia externos/esquema/`//`/`/\`/`/api`/entradas; sem `next`; destino só via `pushState` same-origin.
- **StrictObject:** todos os schemas de auth/convite/conta/transferência/join usam `strictObject`/`.strict()`.
- **npm audit:** server 2 moderate (SA-11); web 0.

---

## 4 · O que eu rodei (evidência de execução real)

### 4.1 Probe próprio (`app.inject` sobre o app real; script em `%LOCALAPPDATA%\hermes\profiles\security-engineer\cache\scratch\u8-probe\probe.mjs`)

Comando: `cd app/server && node "C:/Users/.../cache/scratch/u8-probe/probe.mjs"` (Node v22.22.3; `createTestContext` de `app/server/test/helpers.js`; verificador Google falso que devolve payload controlado — cobre a rota, não a criptografia do JWT, que é coberta pelos testes `google-auth.test.js`). Saída resumida:

| Probe | Entrada | Saída real |
|---|---|---|
| P1 | `register(vitima1@, senha do atacante)` → `verify-email(token)` → `login(senha do atacante)` | `register 202 · verify 200 · verifiedAtSet true · login **200**` |
| P2 | `register(vitima2@, senha do atacante)` → `google(email vitima2@)` → `login(senha do atacante)` | `register 202 · google 200 {linked:true, created:false, hasPassword:true, hasGoogle:true} · login **200**` |
| P3 | GM cria convite para `convidado@` → `accept` com `email:'outro@exemplo.com'` | `inviteCreate 201 · accept 201 · outroNasceuVerificado **true** · login 200` |
| P4 | mesmo `credential` enviado 2× a `/api/auth/google` | `200 / 200 · sessoesDistintas true · sessions=2` |
| P5 | `NODE_ENV=production`: `POST /api/auth/login` sem Origin / com Origin `https://evil.example`; `GET /api/auth/status` | `semOrigin **403** · originErrado **403** · CSP = (string do §1.7) · HSTS max-age=31536000; includeSubDomains` |
| P7 | setup → login → login (cookies) | `cookies distintos a cada login (true/true) · sessão antiga continua 200 · /me 200` |

Obs.: a primeira rodada do P7 usou `name: 'R'` (1 char) e deu 400 no setup (Zod min 2) — corrigido para `'Rr'`; os valores acima são da 2ª rodada.

### 4.2 Comandos de suporte

| Comando | Resultado resumido |
|---|---|
| `cd app/server && npm test` (Vitest 5.1.2) | **27 arquivos · 154/154 testes** em 6,79 s (inclui `google-auth`, `auth-v2*`, `mailer`, `auth-security`) |
| `cd app/web && npm test` (Vitest, working tree com FIX-U6) | **17 arquivos · 163/163 testes** em 6,92 s |
| `cd app/server && npm audit` | **2 moderate** (`glob` via `@fastify/static`); fix sugerido é downgrade breaking |
| `cd app/web && npm audit` | **found 0 vulnerabilities** |
| `node -e "import('zod')…"` | `z.email()` aceita e-mail de 500 chars (`true`); rejeita `\r\n` (`false`); `name` (trim 2–80) aceita `Ana\r\nBcc: evil@x.com` (`válido`) |
| `node -e "import('./src/config.js')… isTestOutboxEnabled"` | prod: `transport=resend, emailEnabled=true, outboxEnabled=false, linkBase=https://mestral-rpg.com.br, secureCookies=true`; prod sem chave: `resend, false`; test: `memory, true, outbox true`; e2e: `file, outbox true` |
| `node -e "import('./web/src/auth/voltar.js')…"` | `/entrar`, `/api/auth/me`, `//evil.com`, `https://evil.com`, `javascript:alert(1)` → `null`; `/campanhas` → ok; `/..//evil.com` e `/%5Cevil.com` → passam (SM-02) |
| **Não rodado:** `app/e2e` (Playwright) | coberto pelo U7 (127+1 flaky/128, 6 min); não repetido aqui |

---

## 5 · O que não verifiquei

| Item | Por quê |
|---|---|
| ID token **real** do Google + JWKS de produção (`googleapis.com`) em navegador real | sem credenciais/consentimento Google aqui; a verificação criptográfica está coberta por `google-auth.test.js` com par RSA/JWKS falsos e a rota por probe com verificador falso |
| Envio **real** pelo Resend (cabeçalhos reais, comportamento de CR/LF no `subject`, entrega/SPF/DKIM) | sem `RESEND_API_KEY`; SA3-04 é defesa em profundidade preventiva |
| CSP com o script do GIS real (One Tap/prompt, `style-src gsi/style`) | depende de rede/Google real; SA-05 registrado como Polimento para validação antes do push |
| Multi-Machine/multi-processo (bucket de cooldown em memória, TOCTOU SM-03, limite por IP atrás de 2 proxies) | instância única por desenho; `trustProxy` só depende do Fly (1 hop) — não testado com proxy adicional |
| `fly secrets`/deploy real (`NODE_ENV=production` foi exercitado via `loadConfig`, não num processo Fly) | fora do ambiente local |
| Recuperação de senha/convite depois de restart do servidor (janela de 60 s do SA-10) | documentado no REV10-01; não reproduzido com restart neste probe |
| `app/e2e` completo e fluxo de UI pós-FIX-U6 | working tree do frontend suja (FIX-U6 em andamento); U7 rodou o e2e (127+1 flaky/128) e o U9 vai re-rodar 09–14 |
| Ferramentas SAST/DAST externas, fuzzing de JWT | fora do escopo desta revisão (leitura + probes + suítes) |

---

## 6 · Resumo por dono (para o U9/FIX)

| Dono | Achados | Prioridade |
|---|---|---|
| **U5** (backend) | **SA-01** (Bloqueador), **SA3-01** (Bloqueador), SA-02, SA-03, SA-04, SA2-01, SA3-02, SA3-03, SA3-04, SM-01, SM-03, SA-05, SA-06, SA-07, SA-08, SA-09, SA-10, SA-11, SA2-02 | 2 bloqueadores antes do push; demais antes de uso compartilhado |
| **U6** (frontend) | `voltar.js` (SM-02), `gsi.js` nonce (SA-04), reauth Google na exclusão/set-password (SA2-01/SM-01), CSP só se `style-src` faltar (SA-05) | O(n) |

---

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\google-auth.js` — validação do ID token e cache JWKS (`:20-29`, `:43-50`, `:69-132`, `:134-185`).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\auth.route.js` — schemas/limiters (`:39-133`), `registerFlow` (`:141-228`), login/logout/me (`:254-294`), verify (`:319-357`), forgot/reset (`:360-461`), Google (`:464-572`), set-password (`:575-603`).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\auth.js` — `isOriginAllowed` (`:11-23`), `createUser`/`authenticate`/`publicUser` (`:25-136`), sessões (`:138-182`), `changePassword` (`:188-214`), `requireAuth`/cookie (`:224-269`).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\auth-tokens.js` — TTL/hash/consume/cooldown/purge (`:11-109`).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\passwords.js` — Argon2id e política (`:1-21`).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\mailer.js` — Resend/stub/log (`:21-112`).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\mail-templates.js` — escape e templates (`:10-81`, `:83-253`, assunto de convite `:171-213`).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\config.js` — cookies/transporte/link base/providers (`:37`, `:90-132`).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\app.js` — CSP/headers/Origin/ratelimit global (`:92-94`, `:118-144`, `:209-270`, `:296-319`).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\account.route.js` e `app\server\src\account-delete.js` — impacto e exclusão (`account.route.js:20-154`; `account-delete.js:14-196`).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\invites.route.js` e `app\server\src\routes\join.route.js` — convite por e-mail (`invites.route.js:26-446`; `join.route.js:11-98`).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\campaigns.route.js` — membros/transferir/sair (`:176-310`).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\password-change.route.js` — troca autenticada (`:11-46`).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\write-limit.js`, `ratelimit.js`, `auth-rate.js`, `routes\test-support.route.js` — limites e rota de outbox (`write-limit.js:26-166`; `ratelimit.js:13-81`; `auth-rate.js:8-35`; `test-support.route.js:7-35`).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\migrations\014-auth-v2.sql` (e `001`, `007`, `012`) — schema/FKs/índices.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\auth\voltar.js`, `gsi.js`, `context\AuthContext.jsx`, `screens\Auth.jsx`, `screens\Conta.jsx`, `screens\Publicas.jsx`, `router.js`, `components\ui.jsx`, `web\index.html`, `web\public\config.json` — frontend (working tree com FIX-U6 em 2026-12-31 01:48).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\{contrato-auth.md, implementacao-backend.md, implementacao-web.md, revisao-u5.md, revisao-u5b.md, revisao-u6.md}` — contrato, implementação e revisões anteriores.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\auth-qa.md` — QA U7 (veredito COM RESSALVAS; U7-A1/A3 de UI, não de segurança do servidor).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\seguranca.md` e `seguranca-pos-correcao.md` — revisões de segurança anteriores (formato e linha de base S-01…S-10).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\fly.toml` — env de produção (`CANONICAL_ORIGIN`, `GOOGLE_CLIENT_ID`, secrets).
- `C:\Users\jonna\AppData\Local\hermes\profiles\security-engineer\cache\scratch\u8-probe\probe.mjs` — probe próprio executado (evidência P1–P7).
