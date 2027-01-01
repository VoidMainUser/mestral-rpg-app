# Contrato de API — Auth v2 (Mestral RPG, Fase B)

- **Card:** U4 (`t_5a1f0760`) · **Data:** 2026-12-30 · **Status:** especificação de origem (U4) — **implementada e no ar** (U5/U6/U7 + FIX; deploy U9 em 31/12/2026), conferida contra `app\server\src\routes\` em `docs\api\referencia.md` §10 (88 rotas HTTP).
- **Base:** `contrato-api.md` (76 rotas HTTP antes deste card), `modelo-auth.md` (migração **014**), `arquitetura-auth.md` (C4, Google GIS, Resend, segurança), ADRs **0016–0023**; UX `ux\13` (auth), `ux\15` (exclusão), `ux\17` (convite por e-mail), `ux\19` (landing/papéis), `ux\21` (conta/membros), `ux\08` AC-107…AC-310.
- **Escopo:** **27 entradas** neste contrato (emenda FIX-W1/U7-A1: +1, §3.12.1) — **12 rotas novas** (`+12` sobre as 76 → **88 rotas HTTP**; WS inalterado), **1 asset estático novo** (`/og/mestral-rpg-1200x630.png`), **11 rotas ajustadas** e **3 herdadas intactas**. Nenhuma rota é removida (a única mudança destrutiva é o `POST /api/auth/setup`, **deprecado**, e o `POST …/invites` reformado).
- **Convenção:** `[V]` = conferido no código atual (`app\server\src\…`); `[D]` = decisão desta spec; `[O]` = decisão do dono. `arquivo:linha` relativo a `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\`.

---

## 1 · Convenções gerais (delta sobre `contrato-api.md` §1)

| Item | Contrato | Nota |
|---|---|---|
| Base | mesma origem do app, prefixo `/api`; sem CORS; `Origin` divergente em escrita → `403 forbidden`; em `NODE_ENV=production`, `Origin` ausente → `403 forbidden` | inalterado (`app.js:125-139`, `:218-222`) |
| Formato | JSON UTF-8; validação **Zod 4 `strictObject`** (chave extra → `400 invalid_input`) | inalterado |
| Sessão | cookie `mestral_sid` (HttpOnly, SameSite=Lax, Secure em prod, `Path=/`, Max-Age = 30 d); sem sessão → `401 { error: 'unauthorized' }` | inalterado (ADR-0011) |
| `user` DTO | `{ id, email, name, hasPassword, hasGoogle }` — `hasPassword` = existe hash; `hasGoogle` = identidade Google vinculada; **nunca** `role`, **nunca** `password_hash`/`email_verified_at` | **estendido** (ADR-0018/0022); `[V]` hoje `{id,email,name}` (`auth.js:126`) |
| Papéis | `gm` \| `player` **por campanha** (`memberships`); conta **sem** papel global | ADR-0021 |
| E-mail | normalizado `String(email).trim().toLowerCase()` em toda escrita e comparação; único (`idx_users_email COLLATE NOCASE`); **máx. 254 chars** na validação Zod (FIX-S/SA-08) | `[V]` `auth.js:26,76` |
| Nome | `trim` 2–80 (usuário) / 1–120 (mesa); **sem caracteres de controle** `[\u0000-\u001f\u007f-\u009f]` (CR/LF/TAB/NUL) — FIX-S/SA3-04 | `[V]` `auth.route.js`, `campaigns.route.js`, `invites.route.js` |
| Senha | **10–200** caracteres, **sem** exigência de símbolo/número/maiúscula; Argon2id; login aceita 1–200 | `[V]` `passwords.js:5-13`; ADR-0018 |
| Tokens de e-mail | `randomBytes(32).toString('base64url')` (43 chars); banco guarda **só** `sha256` hex; uso único; TTL reset **30 min**, verificação **24 h**, convite **7 dias** (padrão; 1–7) | ADR-0017/0020; `auth_tokens` (014) |
| Links absolutos | sempre `https://mestral-rpg.com.br/…` (base = `CANONICAL_ORIGIN`, override `MAIL_LINK_BASE`, dev `http://localhost:3000`) | ADR-0023 |
| Resposta uniforme | `register`, `register/resend`, `forgot-password` **sempre** `202 { status: 'link_sent' }`, exista ou não a conta; nenhum campo de existência | §3.10–§3.13 |
| Datas | ISO-8601 UTC (`toISOString()`); e-mails exibem data em `America/Sao_Paulo` | inalterado |
| Erros | `{ error: '<snake_case>', message? }`; catálogo em §7; `429` sempre com `Retry-After` (segundos) | inalterado |
| Limite de corpo | 16 KiB padrão (`config.js:5`); `413 payload_too_large` | inalterado |
| Cache | `/api/*` → `no-store`; `GET /api/auth/account/impact` e `GET …/invites` nunca cacheados em disco | `[V]` `app.js:93-105` |
| Idempotência | `requestId` (`[A-Za-z0-9._-]{1,64}`) nas criações que já o suportam; nos convites retry devolve **sem** reenviar e-mail | §3.17 |
| Logs (auditoria) | linhas estruturadas com `event` (`auth.login`, `auth.login_failed`, `auth.register`, `auth.verify_email`, `auth.forgot`, `auth.reset`, `auth.google`, `auth.set_password`, `auth.change_password`, `auth.account_delete`, `invite.sent`, `mail.sent|failed|stub|provider_missing`), `outcome`, `user_id` (nulo se sem conta), `template`, `request_id` — **nunca** e-mail, nome, senha, token, link ou corpo | ADR-0017 §9; `logger.js:59-66` |

### 1.1 Rate limits (delta)

| Rota | Limite | Resposta |
|---|---|---|
| Todas as escritas públicas de auth (`login`, `register`, `register/resend`, `forgot-password`, `verify-email`, `reset-password`, `google`) | **30/min por IP** (bucket próprio de auth, em memória, `fixedWindow`) + o teto global do `onRequest` (600/min por IP) | `429 too_many_requests` + `Retry-After` |
| `POST /api/auth/login` | **5/min por `ip:email`** (existente, `auth.route.js:38,60-65`) **+ freio por conta**: 10 falhas em 15 min no mesmo e-mail (independente do IP) → `429` + `Retry-After` até a falha mais antiga sair da janela; sucesso limpa (FIX-S/SA-02) | `429` |
| `POST /api/auth/change-password` | **5/min por usuário** (bucket próprio, chave só `userId`, + família sensível 120/min) — FIX-S/SA-03 | `429` |
| `POST /api/auth/register` | **10/min por IP**; **cooldown 60 s por e-mail** | `429` |
| `POST /api/auth/register/resend` | **3/min por IP**; **cooldown 60 s por e-mail** | `429` |
| `POST /api/auth/forgot-password` | **10/min por IP**; **cooldown 60 s por e-mail** | `429` |
| `POST /api/auth/verify-email` / `reset-password` | **10/min por IP** cada | `429` |
| `POST /api/auth/google` | **20/min por IP** | `429` |
| `POST /api/auth/set-password` | família **sensível** (120/min por usuário, `write-limit.js`) + `Origin` | `429` |
| `POST /api/auth/change-password` | família sensível (existente) | `429` |
| `GET /api/auth/account/impact` | 60/min por usuário (leitura autenticada) | `429` |
| `GET /api/auth/reset-password/:token/verify` | **20/min por IP** + **20/min por token** (chave = `sha256` do token, nunca em claro) — buckets próprios, fora do bucket de auth de 30/min (que é só das escritas) — **FIX-W1/U7-A1** | `429` |
| `POST /api/auth/account/delete` | **5/min por usuário** (bucket próprio) + sensível | `429` |
| `POST /api/campaigns/:cid/invites`, `POST …/invites/:id/resend` | família sensível (120/min por usuário) + **cooldown 60 s persistido por (campanha, e-mail)** na criação/reenvio + **teto diário**: 20 convites novos/campanha e 50/criador em 24 h móveis (FIX-S/SA3-03) | `429` |
| `POST …/transfer-gm`, `DELETE …/memberships/me` | família de escrita padrão (300/min por usuário) | `429` |
| `DELETE /api/auth/sessions/:id`, `POST /api/auth/sessions/revoke-others` (SES4) | **só** o balde geral de escrita (300/min por usuário, 600/min por IP) — **fora** da família sensível; `GET /api/auth/sessions` não é limitado por usuário | `429` |

> Limites por e-mail guardam **apenas** um hash curto do e-mail em memória (ou a própria chave normalizada em processo único) — nunca em log. Instância única (1 Machine, SQLite no volume): bucket em memória morre no restart (aceito; teto por IP cobre a rajada).

### 1.2 Rate limit × cooldown de e-mail

O cooldown de 60 s por e-mail é **uniforme** — vale igualmente para e-mail com conta e sem conta (nunca é oráculo de existência). Em `register`, `register/resend` e `forgot-password` ele é um **bucket em memória com chave `sha256(emailNormalizado)`** (1 pedido por e-mail a cada 60 s → `429` com `Retry-After` = segundos restantes), consumido antes da transação nos dois lados (exista ou não a conta); `auth_tokens.created_at` fica como **reforço** para contas com token recente (nunca como fonte única — sozinho só existiria para quem tem conta). Para `invites` o cooldown continua persistido em `invites.resend_available_at` (sobrevive a F5/restart). O bucket em memória morre no restart (aceito; o teto por IP cobre a rajada — §1.1). *(Emenda FIX-B/REV10-01: antes o cooldown só existia para contas com token e o trabalho computacional só era pago no caminho sem conta.)*

---

## 2 · Visão dos endpoints

### 2.1 Autenticação e conta (16 do auth v2 + 3 do card SES4 — A18–A20; contrato normativo em `contrato-api.md` §12)

| # | Método | Caminho | Auth | Situação |
|---|---|---|---|---|
| A1 | GET | `/api/auth/status` | pública | **ajustada** — `+ providers` |
| A2 | POST | `/api/auth/setup` | pública + Origin | **deprecada** (mantida como bootstrap interno; ADR-0021 §5) |
| A3 | POST | `/api/auth/login` | pública + Origin | **ajustada** — `403 email_not_verified` |
| A4 | POST | `/api/auth/logout` | pública | herdada (inalterada) |
| A5 | GET | `/api/auth/me` | auth | **ajustada** — `+ hasPassword, hasGoogle` |
| A6 | POST | `/api/auth/change-password` | auth + Origin | **ajustada** — `409 password_not_set` |
| A7 | POST | `/api/auth/set-password` | auth + Origin | **NOVA** (DM-03) |
| A8 | POST | `/api/auth/register` | pública + Origin | **NOVA** |
| A9 | POST | `/api/auth/register/resend` | pública + Origin | **NOVA** |
| A10 | POST | `/api/auth/verify-email` | pública + Origin | **NOVA** |
| A11 | POST | `/api/auth/forgot-password` | pública + Origin | **NOVA** |
| A12 | POST | `/api/auth/reset-password` | pública + Origin | **NOVA** |
| A13 | POST | `/api/auth/google` | pública + Origin | **NOVA** |
| A14 | GET | `/api/auth/account/impact` | auth | **NOVA** |
| A15 | POST | `/api/auth/account/delete` | auth + Origin | **NOVA** |
| A17 | GET | `/api/auth/reset-password/:token/verify` | pública | **NOVA** (emenda FIX-W1/U7-A1 — §3.12.1) |
| A16 | GET | `/og/mestral-rpg-1200x630.png` | pública | estático (novo asset; §6) |
| A18 | GET | `/api/auth/sessions` | auth | **NOVA** — card SES4 (`contrato-api.md` §12): sessões ativas do próprio usuário |
| A19 | DELETE | `/api/auth/sessions/:id` | auth + Origin | **NOVA** — card SES4 (`contrato-api.md` §12): revoga uma sessão do próprio usuário (`204`/`404`/`409 current_session`) |
| A20 | POST | `/api/auth/sessions/revoke-others` | auth + Origin | **NOVA** — card SES4 (`contrato-api.md` §12): revoga as outras, preserva a atual (`200 { revogadas }`) |

### 2.2 Convites (7)

| # | Método | Caminho | Auth | Situação |
|---|---|---|---|---|
| C1 | POST | `/api/campaigns/:campaignId/invites` | GM | **reformada** — `{email, note?, expiresInDays?}`, **sem token** |
| C2 | GET | `/api/campaigns/:campaignId/invites` | GM | **estendida** — status derivado, `email`, `note`, reenvio |
| C3 | POST | `/api/campaigns/:campaignId/invites/:inviteId/resend` | GM | **NOVA** |
| C4 | DELETE | `/api/campaigns/:campaignId/invites/:inviteId` | GM | **ajustada** — `409 invite_not_pending` em aceito |
| C5 | GET | `/api/invites/:token` | pública | **estendida** — `inviterName`, `emailMasked`, `+ sessão` |
| C6 | POST | `/api/invites/:token/accept` | pública + Origin | herdada (**semântica**: conta nasce verificada) |
| C7 | POST | `/api/invites/:token/join` | auth + Origin | herdada (ADR-0012, inalterada) |

### 2.3 Campanhas e membros (3 + projeção)

| # | Método | Caminho | Auth | Situação |
|---|---|---|---|---|
| M0 | GET | `/api/campaigns` | auth | herdada — **contrato de projeção** `{id, role, status}` (§3.24) |
| M1 | POST | `/api/campaigns/:campaignId/transfer-gm` | GM + Origin | **NOVA** |
| M2 | DELETE | `/api/campaigns/:campaignId/memberships/me` | membro + Origin | **NOVA** |
| M3 | DELETE | `/api/campaigns/:campaignId/members/:userId` | GM + Origin | herdada (inalterada; `400` self, personagens ficam) |

**Contagem:** 12 rotas novas (A7–A15 = 9, C3 = 1, M1–M2 = 2) + 1 asset estático (A16); **11 ajustadas** (A1, A2, A3, A5, A6, C1, C2, C4, C5, C6 e M0-projeção); **3 herdadas intactas** (A4, C7, M3). **Total: 27 entradas** (16 + 7 + 4).

> **Emenda FIX-W1/U7-A1 (card `t_dd763e92`):** **+1 rota nova** — A17 `GET /api/auth/reset-password/:token/verify` (§3.12.1) → **28 entradas** no total (16 rotas + 1 verify = 17 na seção 2.1). Fecha U7-A1/AX-29: o front confere o link **antes** de mostrar o formulário.

---

## 3 · Contrato detalhado

### 3.1 `GET /api/auth/status` (ajustada)

- **Auth:** pública. Resposta `200`:
  ```json
  { "setupRequired": false, "providers": { "google": true, "email": true } }
  ```
- `setupRequired = (COUNT(*) FROM users) == 0` (igual a hoje, `auth.route.js:40-43`).
- `providers.google = GOOGLE_CLIENT_ID` configurado (ADR-0016 §6).
- `providers.email =` provedor de e-mail pronto: `RESEND_API_KEY` **e** `MAIL_FROM` presentes, **ou** `NODE_ENV !== 'production'` com `MAIL_FROM` (stub — ADR-0017 §2).
- **Semântica de `setupRequired`:** só alimenta o redirect de `/setup`/`/primeiro-acesso` no SPA (ADR-0021 §4–5); **não** gateia `/entrar`, `/criar-conta*`, `/esqueci-senha*`, `/redefinir-senha`, `/confirmar-email`, `/`. O cliente usa `providers` para esconder/desabilitar «Continuar com o Google» e os fluxos de e-mail quando `false` (estado honesto: botão desabilitado com razão, ou ausente — decisão de UI).

### 3.2 `POST /api/auth/setup` (deprecada)

- **Mantida como está** (`auth.route.js:45-54`: 0 usuários, transação `IMMEDIATE`, `201 { user }` + cookie, `409 setup_closed`) — **o cliente não chama mais** (LA-32/AC-244/AC-245). O usuário criado nasce **verificado** (`email_verified_at = criado_em`) e `user` passa ao DTO estendido (`hasPassword:true, hasGoogle:false`).
- **Retirada futura:** após o provedor de e-mail estar no ar (checklist do dono), vira `410 setup_retired` (ou rota removida) num card posterior — não neste.
- Continua exigindo `Origin` e o bucket por IP de auth.

### 3.3 `POST /api/auth/login` (ajustada)

- **Pedido:** `z.strictObject({ email: z.email(), password: z.string().min(1).max(200) })` (inalterado).
- **Fluxo:** e-mail normalizado; busca `users` por `email COLLATE NOCASE` (`auth.js:75-87`).
  - conta inexistente → hash dummy + `401 invalid_credentials`;
  - conta existe, `password_hash IS NULL` (só-Google) → hash dummy + `401 invalid_credentials` (não revela);
  - senha não confere → `401 invalid_credentials`;
  - senha confere e `email_verified_at IS NULL` → **`403 { error: 'email_not_verified' }`** (só depois da senha conferir — não é oráculo de existência);
  - senha confere e verificada → `200 { user }` + cookie (novo `createSession`, TTL 30 d).
- **Erros:** `400 invalid_input`, `401 invalid_credentials`, `403 forbidden` (Origin), `403 email_not_verified`, `429` (limite `ip:email` ou bloqueio da conta — FIX-S/SA-02: 10 falhas em 15 min por e-mail, independente do IP).
- **Auditoria:** `auth.login` `outcome: ok|invalid|unverified`.

### 3.4 `POST /api/auth/logout` (inalterada)

- `204` idempotente; revoga a sessão do cookie e limpa o cookie (`auth.route.js:73-78`). Cliente só limpa cache/fila após `204` (ADR-0022 §6).

### 3.5 `GET /api/auth/me` (ajustada)

- **Auth:** `requireAuth`. Resposta `200`:
  ```json
  { "user": { "id": "…", "email": "ana@exemplo.com", "name": "Ana", "hasPassword": true, "hasGoogle": false } }
  ```
- `hasPassword = password_hash IS NOT NULL`; `hasGoogle = EXISTS(SELECT 1 FROM user_identities WHERE user_id = ? AND provider='google')`.
- **Sem `role`** (ADR-0021 §1). `401 unauthorized` sem sessão.

### 3.6 `POST /api/auth/change-password` (ajustada)

- **Inalterada** (`password-change.route.js`; `auth.js:133-159`): `z.strictObject({ currentPassword: 1–200, newPassword: 10–200 })`; `200 { user }` + cookie novo; revoga **todas** as sessões antigas.
- **Novo (FIX-S/SA-03):** bucket próprio de **5/min por usuário** para a tentativa da senha atual → `429 too_many_requests` + `Retry-After`; tentativa inválida audita `auth.change_password outcome:'invalid'`.
- **Novo:** se a conta é só-Google (`password_hash IS NULL`) → **`409 { error: 'password_not_set' }`** (use `set-password` ou «Esqueci minha senha»); `401 invalid_credentials` continua para senha atual errada quando a conta tem senha.

### 3.7 `POST /api/auth/set-password` (**nova**, DM-03)

- **Auth:** `requireAuth` + `Origin`; família sensível (120/min por usuário) + `reauth`.
- **Pedido:** `z.strictObject({ newPassword: z.string().min(10).max(200), credential?: string 100–8192, token?: string 20–200 })` — **sem** `currentPassword`.
- **Reautenticação obrigatória (FIX-S/SM-01):** cookie de sessão sozinho **não** define senha persistente. Envie **um** dos dois:
  - `credential`: ID token fresco do GIS (`email_verified === true`, `provider_sub` vinculado a ESTA conta, uso único na guarda de replay);
  - `token`: token de confirmação por e-mail (`password_reset`, 30 min, single-use) emitido por `forgot-password` para a caixa da conta.
  - Sem nenhum (ou token inválido/de outro usuário) → **`401 { error: 'reauth_required' }`**; `credential` inválida/de outra identidade → `401 google_token_invalid`; provedor Google ausente → `503 google_unavailable`.
- **Regra:** só quando `hasPassword=false` → senão **`409 { error: 'password_set' }`** (checado antes da reauth). Grava `password_hash` (Argon2id), revoga **todas** as sessões do usuário e abre sessão nova no cookie (renova a atual); consome o `token` e revoga os demais tokens abertos.
- **Resposta `200`:** `{ "user": { "id","email","name","hasPassword": true,"hasGoogle": … } }` + `Set-Cookie mestral_sid`.
- **Erros:** `400 invalid_input`, `401 unauthorized`, `401 reauth_required`, `401 google_token_invalid`, `403 forbidden`, `409 password_set`, `429`, `503 google_unavailable`.
- **DM-03 (confirmada pelo dono em 31/12/2026):** a rota **é** implementada e `/conta/definir-senha` é registrada (AC-261 cobre o ramo não entregue).

### 3.8 `POST /api/auth/register` (**nova**)

- **Auth:** pública + `Origin`; bucket por IP (10/min) + cooldown 60 s por e-mail.
- **Pedido:** `z.strictObject({ name: z.string().trim().min(2).max(80), email: z.email(), password: z.string().min(10).max(200) })`.
- **Provedor de e-mail desligado:** `503 { error: 'mail_unavailable' }`, **sem** criar usuário/token.
- **Regras (transação `IMMEDIATE`):** e-mail normalizado.
  1. **sem conta** → cria usuário pendente (`email_verified_at = NULL`, `password_hash` Argon2id, `name`) + token `email_verify` (24 h; revoga tokens `email_verify` anteriores) → envia `verify_email` (assunto «Confirme seu e-mail no Mestral»; link `https://mestral-rpg.com.br/confirmar-email?token=…`);
  2. **conta pendente** → descarta `name`/`password` recebidos, revoga token anterior, cria novo `email_verify` e reenvia `verify_email`;
  3. **conta verificada** → **não** altera nada; envia `existing_account` (assunto «Você já tem conta no Mestral»; sem token; link `https://mestral-rpg.com.br/entrar`).
- **Resposta (sempre):** `202 { "status": "link_sent" }` — **sem** cookie, **sem** `user`, **sem** distinguir caso. O envio é agendado fora do caminho da resposta (`setImmediate`); falha do provedor não muda a resposta (log `mail.failed`).
- **Erros:** `400 invalid_input` (Zod/invalid_input; e-mail malformado), `403 forbidden` (Origin), `429 too_many_requests` (cooldown/IP), `503 mail_unavailable`.
- **Auditoria:** `auth.register` (outcome `created_pending|resent_pending|existing`) — sem e-mail.

### 3.9 `POST /api/auth/register/resend` (**nova**)

- **Auth:** pública + `Origin`; 3/min por IP + cooldown 60 s por e-mail.
- **Pedido:** `z.strictObject({ email: z.email() })`.
- **Regras:** mesmas de §3.8 (pontos 1–3) para o e-mail dado; provedor desligado → `503 mail_unavailable`.
- **Resposta:** **sempre** `202 { "status": "link_sent" }`. **Erros:** `400`, `403`, `429`, `503`.

### 3.10 `POST /api/auth/verify-email` (**nova**)

- **Auth:** pública + `Origin`; 10/min por IP.
- **Pedido:** `z.strictObject({ token: z.string().min(20).max(200) })`.
- **Regras:** busca `auth_tokens` por `token_hash = sha256(token)` com `purpose='email_verify'`, `used_at IS NULL`, `revoked_at IS NULL`, `expires_at > agora` → senão **`410 { error: 'link_invalid' }`** (uniforme para inválido/expirado/usado). Em transação `IMMEDIATE`: `used_at = agora`; **FIX-S/SA-01:** se a conta estava pendente (`email_verified_at IS NULL`), ativa **e zera `password_hash`** (a senha escolhida em `register` antes da verificação não sobrevive — pré-sequestro); revoga os demais tokens `email_verify`/`password_reset` abertos do usuário; cria sessão (`createSession`) → `Set-Cookie`. A vítima define a própria senha depois via `set-password` (com reautenticação) ou pelo link de `forgot-password`/`reset-password`.
- **Resposta `200`:** `{ "user": { id, email, name, hasPassword, hasGoogle } }` (conta recém-ativada sai com `hasPassword: false`).
- **Erros:** `400 invalid_input`, `403 forbidden`, `410 link_invalid`, `429`.
- **Nota:** o SPA `/confirmar-email?token=…` chama esta rota com `POST` (o token não vai em URL de API; o GET do SPA só carrega a tela). `voltar` (se veio de convite) é aplicado no cliente (ADR-0022 §6).

### 3.11 `POST /api/auth/forgot-password` (**nova**)

- **Auth:** pública + `Origin`; 10/min por IP + cooldown 60 s por e-mail.
- **Pedido:** `z.strictObject({ email: z.email() })`.
- **Provedor desligado:** `503 mail_unavailable` (sem criar token).
- **Regras:** e-mail normalizado.
  - conta **verificada** (com ou sem senha — cobre a conta só-Google que quer criar a primeira senha) → revoga tokens `password_reset` abertos do usuário, cria novo (30 min) → envia `password_reset` (assunto «Crie uma nova senha no Mestral»; link `https://mestral-rpg.com.br/redefinir-senha?token=…`);
  - conta **pendente** → cria `email_verify` (24 h) e envia `verify_email`;
  - **sem conta / conta excluída** → nada é enviado (mesmo trabalho computacional: hash dummy).
- **Resposta (sempre):** `202 { "status": "link_sent" }`; envio agendado fora da resposta.
- **Erros:** `400`, `403`, `429`, `503 mail_unavailable`.
- **Auditoria:** `auth.forgot` (outcome `sent|noop`).

### 3.12 `POST /api/auth/reset-password` (**nova**)

- **Auth:** pública + `Origin`; 10/min por IP.
- **Pedido:** `z.strictObject({ token: z.string().min(20).max(200), newPassword: z.string().min(10).max(200) })`.
- **Regras (transação `IMMEDIATE`):** token `purpose='password_reset'` aberto e dentro da validade → senão **`410 link_invalid`**. Marca `used_at`; revoga os demais tokens abertos do usuário; grava `password_hash`; **revoga TODAS as sessões** do usuário (`sessions.revoked_at`).
- **Resposta `200`:** `{ "status": "password_changed" }` — **sem cookie** (não faz login automático; a UI volta a `/entrar?motivo=senha`).
- **Erros:** `400 invalid_input`, `403 forbidden`, `410 link_invalid`, `429`.
- **Efeito colateral:** WS de todas as sessões fecham **4401** no próximo `publish`; requisições seguintes `401` → `/entrar?motivo=sessao`.

### 3.12.1 `GET /api/auth/reset-password/:token/verify` (**nova** — emenda FIX-W1/U7-A1)

> Emenda do card FIX-W1 (`t_dd763e92`) — fecha **U7-A1 (P0) / AX-29**: o `/redefinir-senha` confere o link na montagem e **não** mostra formulário de senha se o token estiver expirado/usado/fora de formato (antes o `410` só aparecia ao enviar).

- **Auth:** pública (**sem `Origin`**: é leitura e não altera nada); `Cache-Control: no-store` (hook `/api/*`). Limite próprio **20/min por IP** + **20/min por token** (`sha256` do token como chave; nunca em claro) → `429 too_many_requests` + `Retry-After` (segundos). Fora do bucket de auth de 30/min (só escritas).
- **Pedido:** `token` no caminho (sem corpo, sem query). **Formato esperado:** `base64url` de 32 bytes = **43 chars** `[A-Za-z0-9_-]`; qualquer outra coisa (curto, longo, com `=`, `/`, espaço) → `{ "valido": false, "motivo": "invalido" }` (sem tocar o banco).
- **Sem consumo:** só `SELECT` — **não** marca `used_at`, não revoga, não altera linha nenhuma. O mesmo token continua utilizável no `POST /api/auth/reset-password` depois de qualquer número de `GET`s.
- **Comparação:** `token_hash = sha256(token)` hex contra `auth_tokens` com `purpose = 'password_reset'` (o mesmo hash do `POST`).
- **Resposta (SEMPRE `200`, JSON uniforme — nunca 404/410/400):**
  ```json
  { "valido": true }
  ```
  ```json
  { "valido": false, "motivo": "invalido" }
  ```
  ```json
  { "valido": false, "motivo": "expirado" }
  ```
  ```json
  { "valido": false, "motivo": "usado" }
  ```
- **Ordem de decisão (determinística):** formato inválido → `invalido`; sem linha (token inexistente, de outro `purpose` — ex.: `email_verify` — ou de outra conta) → `invalido`; `used_at` preenchido → `usado`; `revoked_at` preenchido (ex.: pediu um link novo, que revoga os abertos) → `invalido`; `expires_at <= agora` → `expirado`; senão `valido: true`.
- **Uniformidade:** o `motivo` depende **só** do próprio token apresentado — **nunca** da existência de conta, e-mail, nome ou id de usuário. Nenhum campo de conta na resposta.
- **Erros:** `429 too_many_requests` (+ `Retry-After`) apenas. Sem `400`/`403`/`404`/`410`. Token com `/` não casa a rota (404 do roteador — irrelevante: o formato válido não tem `/`).
- **Auditoria:** `auth.reset_verify` com `outcome = valido|invalido|expirado|usado`, `user_id: null`, `request_id` — **nunca** o token, o link ou o hash.
- **Front (FIX-W2):** chamar na montagem de `/redefinir-senha`; `valido: true` → formulário; `valido: false` (qualquer `motivo`) → tela «Este link não vale mais» **sem nenhum campo de senha** + link para pedir outro; erro de rede/timeout → erro com [Tentar de novo] (não abrir o formulário às cegas). O cliente continua rejeitando lixo de formato antes da chamada.
- **Implementação:** `src/routes/auth.route.js` (rota) + `inspectAuthToken`/`isWellFormedAuthToken` em `src/auth-tokens.js`; testes em `test/fix-w1-reset-verify.test.js`.

### 3.13 `POST /api/auth/google` (**nova**, ADR-0016)

- **Auth:** pública + `Origin`; 20/min por IP. `GOOGLE_CLIENT_ID` ausente → `503 google_unavailable`.
- **Pedido:** `z.strictObject({ credential: z.string().min(100).max(8192), nonce?: z.string().min(16).max(256) })` — JWT (ID token) emitido pelo GIS (`response.credential`); `nonce` opcional (FIX-S/SA-04: enviar o mesmo valor dado a `google.accounts.id.initialize({ nonce })`).
- **Anti-replay (FIX-S/SA-04):** a mesma credencial só é aceita **uma vez** (guarda em memória por `jti`, ou `sub+iat`, ou hash da credencial; TTL até `exp`, teto 24 h). Reenvio → `401 google_token_invalid` + auditoria `auth.google outcome:'replay'`. Quando o token traz `nonce`, precisa ser idêntico ao enviado na requisição; `nonce` na requisição sem `nonce` no token (ou divergente) → `401 google_token_invalid`.
- **Mapeamento (transação `IMMEDIATE`):**
  1. `user_identities(provider='google', provider_sub=sub)` → conta existente (ganha sessão); se `email_verified_at` nulo → preenche (ativada pelo Google) **e zera `password_hash`** (FIX-S/SA-01);
  2. senão, usuário com `email` normalizado igual → **vincula** (insere identidade; **senha antiga continua valendo** se a conta já era verificada; **conta pendente é ativada e tem o `password_hash` zerado** — FIX-S/SA-01);
  3. senão → **cria** `users` (`password_hash = NULL`, `email_verified_at = agora`, `name` do token — `trim`, 2–80, sem controles — ou parte antes do `@`) + identidade.
- **Resposta `200`:** `{ "user": { id, email, name, hasPassword, hasGoogle }, "created": bool, "linked": bool }` + `Set-Cookie mestral_sid` (sessão nova).
- **Erros:** `400 invalid_input`, `403 forbidden` (Origin), `401 google_token_invalid`, `403 google_email_unverified`, `429`, `503 google_unavailable`.
- **NÃO existem** (delta ADR-0016): `GET /api/auth/google/start`, `GET /api/auth/google/callback`, `state`, PKCE, `redirect_uri`.

### 3.14 `GET /api/auth/account/impact` (**nova**, ADR-0019)

- **Auth:** `requireAuth`; 60/min por usuário; `Cache-Control: no-store` (contém nome/e-mail).
- **Resposta `200`:**
  ```json
  {
    "user": { "name": "Ana", "email": "ana@exemplo.com", "hasPassword": true, "hasGoogle": false },
    "onlyUser": false,
    "memberships": [
      {
        "campaignId": "…", "name": "Mesa daquela terça", "role": "gm",
        "status": "active",
        "memberCount": 3,
        "willDeleteCampaign": false,
        "transferCandidates": [ { "id": "…", "name": "Bruno" }, { "id": "…", "name": "Carla" } ],
        "myCharacters": [ { "id": "…", "name": "Lira" } ]
      },
      {
        "campaignId": "…", "name": "Mesa do sábado", "role": "player",
        "status": "archived", "memberCount": 4, "willDeleteCampaign": false,
        "transferCandidates": [], "myCharacters": [ { "id": "…", "name": "Dain" } ]
      }
    ]
  }
  ```
- Regras: `onlyUser = (COUNT(*) FROM users) == 1`; ordenação por `joined_at`; `willDeleteCampaign = role==='gm' && memberCount === 1`; `transferCandidates` = demais membros da mesa **`player`** (`{id,name}`, nunca o próprio, nunca e-mail, nunca papel); `myCharacters` = personagens de `owner_user_id` na campanha; `status` = status da campanha (selo «Arquivada» no aviso — DM-07). **Nunca** expor e-mail de terceiros.
- **Erros:** `401 unauthorized`, `429`.

### 3.15 `POST /api/auth/account/delete` (**nova**, ADR-0019)

- **Auth:** `requireAuth` + `Origin`; **5/min por usuário** + família sensível.
- **Pedido:** `z.strictObject({ confirm: z.literal('EXCLUIR'), password: z.string().min(1).max(200).optional(), email?: z.email() (≤254, opcional), credential?: string 100–8192, token?: string 20–200, transfers: z.record(z.uuid(), z.uuid()).optional() })` (`transfers` limitado a 50 chaves).
- **Validação de credencial (fora da transação; Argon2id):**
  - `hasPassword=true` → `password` obrigatória; ausente ou errada → **`401 invalid_credentials`** (o `confirm` errado é `400 invalid_input`);
  - `hasPassword=false` → **reautenticação obrigatória (FIX-S/SA2-01):** `credential` (ID token fresco do GIS, `email_verified === true`, `provider_sub` vinculado a esta conta, uso único) **ou** `token` (token de confirmação por e-mail `password_reset`, 30 min/single-use, de `forgot-password`). Sem nenhum → **`401 reauth_required`**; `credential` inválida/de outra identidade → `401 google_token_invalid`; provedor Google ausente → `503 google_unavailable`; `email` enviado e divergente → `401 email_mismatch`. Digitar o e-mail exibido na tela **não** basta mais.
- **Regras (transação `IMMEDIATE`):**
  1. relê memberships e contagens; toda mesa `gm` com `memberCount > 1` exige entrada em `transfers` → senão **`409 transfer_required`**; cada alvo precisa ser `player` daquela mesa → senão **`409 transfer_invalid`**; se o conjunto mudou em relação ao que o `transfers` cobre (ex.: mesa `gm` única ganhou membro) → **`409 membership_changed`** (na prática o servidor devolve `transfer_required` quando uma mesa `gm` passou a ter >1 membro e não veio em `transfers`, e `membership_changed` quando veio chave que não é mais `gm` multi; os dois levam à mesma ação de UI — ver `implementacao-backend.md §6`);
  2. mesas `gm` com `memberCount > 1`: alvo → `gm`; apaga a membership do chamador; a mesa **fica** (autoria anonimizada pelas FKs `SET NULL` da 014);
  3. mesas `gm` com `memberCount = 1`: coleta `uploads.storage_path` da campanha e apaga a campanha (cascata de `DELETE /campaigns`);
  4. mesas em que é `player`: apaga `events` com `actor_user_id = usuário`; apaga `rolls` dele; em **todas** as campanhas apaga sussurros (`visibility='whisper'`) com `actor_user_id` **ou** `recipient_user_id` = usuário;
  5. coleta `storage_path` dos uploads do usuário e apaga o usuário: `DELETE FROM users WHERE id = ?` → cascatas (`sessions`, `memberships`, `characters` [+`uploads` linhas], `uploads` criados, `statblocks`, `statblock_shares`, `invites` criados, `auth_tokens`, `user_identities`) e `SET NULL` (`events.actor_user_id`, `events.recipient_user_id`, `rolls.user_id`, `invites.used_by`, `notes.created_by`, `campaign_sessions.created_by`, `combat_sessions.created_by`) — **só funciona com a migração 014**;
  6. commit.
- **Depois do commit:** apaga os arquivos de retrato coletados; envia `account_deleted` (assunto «Sua conta no Mestral foi excluída»; sem token; links `/criar-conta` e `/privacidade`) — best-effort, `emailSent` = true/false.
- **Resposta `200`:** `{ "deletedAt": "…", "emailSent": true }` + `Set-Cookie: mestral_sid=; Max-Age=0` (limpa o cookie).
- **Erros:** `400 invalid_input`, `401 unauthorized`, `401 invalid_credentials`, `401 email_mismatch`, `401 reauth_required`, `401 google_token_invalid`, `403 forbidden`, `409 transfer_required`, `409 transfer_invalid`, `409 membership_changed`, `429`, `503 google_unavailable`, `500` (**nada** apagado em falha: transação única).
- **Reexclusão:** não há idempotência — com o cookie antigo toda rota autenticada responde `401`; login com o mesmo e-mail → `401 invalid_credentials` genérico.
- **`onlyUser`:** após o commit em que era a única conta, `GET /api/auth/status` → `setupRequired: true`.

### 3.16 `POST /api/campaigns/:campaignId/invites` (**reformada**, ADR-0020)

- **Auth:** `requireAuth` + `requireGm` (não-membro/inexistente → `404 campaign_not_found`); `Origin`; família sensível.
- **Pedido:** `z.strictObject({ email: z.email(), note: z.string().trim().max(40).optional(), expiresInDays: z.number().int().min(1).max(7).optional(), requestId: requestIdSchema.optional() })` — `expiresInHours` **deixa de existir** (era 1–168; `invites.route.js:17-21`).
- **Provedor de e-mail desligado:** `503 mail_unavailable` **sem** criar convite.
- **Regras (transação `IMMEDIATE`):**
  - e-mail normalizado; `expiresAt = agora + (expiresInDays ?? 7) × 24 h`;
  - `requestId` já usado pelo mesmo GM na campanha → `200` com o convite existente e `emailSent:false` (não reenvia);
  - existe convite **pendente** para o mesmo (campanha, e-mail) → **`200`** `{ invite, duplicate: true }` (sem e-mail novo; chamar `resend` se quiser reenviar);
  - **FIX-S/SA3-03 — cooldown persistido por (campanha, e-mail):** se o último `last_sent_at` daquele e-mail naquela campanha (qualquer convite — pendente, revogado, expirado ou usado) tem menos de 60 s → **`429 too_many_requests` + `Retry-After`** (revogar + recriar não burla);
  - **FIX-S/SA3-03 — teto diário (24 h móveis):** 20 convites novos/campanha → **`429` + `Retry-After`** (até o mais antigo completar 24 h); 50 convites novos/criador (todas as campanhas) → **`429` + `Retry-After`**;
  - existe convite **expirado** (não revogado, não usado) para o mesmo e-mail → marca `revoked_at = agora` e cria o novo (libera o índice único parcial) — respeitado o cooldown acima;
  - pendentes ≥ **50** na campanha → **`409 invite_limit`**;
  - gera token (32 B base64url), grava `token_hash = sha256(token)`, `email`, `note`, `last_sent_at = agora`, `resend_available_at = agora + 60 s`, `last_email_status = 'sent'|'failed'`; envia `invite` (assunto `{Mestre} convidou você para a mesa «{mesa}»`, fallback «Você foi convidado para a mesa «{mesa}»»; link `https://mestral-rpg.com.br/convite/<token>`; texto/HTML de `ux\17\02\03` §5/IV-E1; **assunto/nome sem CR/LF/controle** — FIX-S/SA3-04).
- **Resposta `201`:** `{ "invite": { "id","email","note","role":"player","status":"pending","expiresAt","createdAt","lastSentAt","resendAvailableAt","emailSent":true,"emailSentAt" }, "duplicate": false }` — **sem `token`**.
- **Erros:** `400 invalid_input`, `403 forbidden`, `404 campaign_not_found`, `409 invite_limit`, `429`, `503 mail_unavailable`.

### 3.17 `GET /api/campaigns/:campaignId/invites` (**estendida**)

- **Auth:** `requireAuth` + `requireGm`. **Resposta `200`:**
  ```json
  { "invites": [ {
      "id": "…", "email": "jogador@exemplo.com", "note": "Bruno", "role": "player",
      "status": "pending",            // pending | accepted | revoked | expired | legacy_link_only
      "expiresAt": "…", "createdAt": "…", "lastSentAt": "…", "resendAvailableAt": "…",
      "emailSentLast": true,          // last_email_status==='sent' | false | null
      "acceptedAt": null, "acceptedByName": null, "legacyLinkOnly": false
  } ] }
  ```
- `status` **derivado**: `used_at != null` → `accepted`; `revoked_at != null` → `revoked`; `expires_at <= agora` → `expired`; `email IS NULL` → `legacy_link_only`; senão `pending`. `acceptedAt = used_at`; `acceptedByName = users.name` de `used_by` (ou `null`); ordem `created_at DESC`. **Erros:** `403`, `404` (não é GM).

### 3.18 `POST /api/campaigns/:campaignId/invites/:inviteId/resend` (**nova**)

- **Auth:** `requireAuth` + `requireGm`; `Origin`; família sensível; `503 mail_unavailable` se provedor desligado (sem tocar no convite).
- **Pedido:** sem corpo (ou `{}`); `x-request-id` ignorado.
- **Regras:** convite da mesa → senão `404 not_found`; precisa estar `pending` → senão **`409 invite_not_pending`**; `resend_available_at > agora` → **`429`** + `Retry-After` (segundos restantes); **rotaciona o token** (novo `token_hash`; o link anterior passa a `404 invite_invalid`), **não** muda `expires_at`; `last_sent_at = agora`, `resend_available_at = agora + 60 s`, `last_email_status`; envia `invite` (mesmo assunto/texto).
- **Resposta `200`:** `{ "invite": { …DTO de §3.17… }, "emailSent": true, "resendAvailableAt": "…" }`.
- **Delta registrado:** AC-190 («mesmo link») fica superado — o reenvio emite link novo (ADR-0020 §5).

### 3.19 `DELETE /api/campaigns/:campaignId/invites/:inviteId` (**ajustada**)

- **Auth:** GM. `404 not_found` se não é da mesa; convite **aceito** → **`409 invite_not_pending`**; pendente/expirado/revogado → marca `revoked_at` (se nulo) e `204` (idempotente).

### 3.20 `GET /api/invites/:token` (**estendida**)

- **Auth:** pública; sem cache (`no-store`).
- **Resposta `200`:** `{ "campaignName", "role": "player", "expiresAt", "inviterName": "Ana"|null, "emailMasked": "b•••@exemplo.com"|null, "legacyLinkOnly": bool }` e, **se houver cookie de sessão válido**, também `{ "sessionEmailMatches": bool|null, "alreadyMember": bool, "campaignId": string|null }` (`sessionEmailMatches` compara e-mail da sessão com `invites.email` normalizado; `null` em convite legado; `alreadyMember`/`campaignId` só quando a sessão é membro da campanha). Sem sessão os três campos vêm `null` (mesmo formato).
- `emailMasked`: 1º caractere do local + `•••` + `@` + domínio. `inviterName = users.name` de `created_by` (ou `null` se a conta foi excluída).
- **Erros:** `404 invite_invalid` (único para inválido/revogado/expirado/usado — DI-04).

### 3.21 `POST /api/invites/:token/accept` (herdada; semântica)

- **Inalterada** (`invites.route.js`): `z.strictObject({ email ≤254, name 2–80 sem controles, password 10–200 })`; `201 { user, campaignId }` + cookie; `409 email_taken`; `404 invite_invalid`; `400`; `403 forbidden`.
- **FIX-S/SA3-01:** quando `invite.email` **não** é nulo, o `data.email` normalizado **precisa ser igual** a `invite.email` → senão **`403 { error: 'invite_email_mismatch' }`** (zero usuário criado). A conta criada nasce **pendente** (`email_verified_at = NULL`) e um e-mail `verify_email` (24 h) é enviado para a caixa convidada; login por senha antes de confirmar → `403 email_not_verified`. Convite **legado** (`email IS NULL`) continua aberto e nasce **verificado** (`email_verified_at = agora`). O DTO `user` é o estendido.

### 3.22 `POST /api/invites/:token/join` (herdada; ADR-0012)

- `200 { campaignId, campaignName, role, alreadyMember }`; `401 unauthorized`; `404 invite_invalid`; `403` Origin. Não emite cookie.
- **FIX-S/SA3-02:** quando `invite.email` **não** é nulo, a sessão precisa ter o **mesmo e-mail** do convite → senão **`403 { error: 'invite_email_mismatch' }`**; convite **legado** (`email IS NULL`) continua aberto. (Supera a decisão DI-03 «não trava no e-mail».)

### 3.23 `POST /api/campaigns/:campaignId/transfer-gm` (**nova**, ADR-0022)

- **Auth:** `requireAuth` + `requireGm` + `Origin`; escrita padrão (300/min por usuário).
- **Pedido:** `z.strictObject({ toUserId: z.uuid(), leave: z.boolean().optional() })`.
- **Regras (transação `IMMEDIATE`):** campanha inexistente/não-GM → `404 campaign_not_found`; alvo não é membership `player` da campanha → **`404 not_found`**; alvo → `gm`; chamador → `player` (ou membership apagada se `leave:true`); **nunca 0 `gm`**; sem evento no feed; `campaigns.updated_at` inalterado.
- **Resposta `200`:** `{ "campaign": {id,name,system,status,createdAt,updatedAt}, "members": [{userId,name,role,joinedAt}], "left": bool }`.
- **Erros:** `400 invalid_input`, `401`, `403 forbidden`, `404 campaign_not_found`, `404 not_found`, `429`. Retry após sucesso: `403` (ou `404 campaign_not_found` com `leave:true`).

### 3.24 `DELETE /api/campaigns/:campaignId/memberships/me` (**nova**, ADR-0022)

- **Auth:** `requireAuth` + `requireMember` + `Origin`; escrita padrão.
- **Sem corpo.** `role='gm'` → **`409 { error: 'gm_must_transfer' }`**; não-membro → `404 campaign_not_found`; apaga **só** a própria membership → `204`; sem evento; personagens/fichas/mensagens/rolagens **ficam** (DM-06(a)).
- **Erros:** `401`, `403`, `404 campaign_not_found`, `409 gm_must_transfer`, `429`.

### 3.25 `DELETE /api/campaigns/:campaignId/members/:userId` (herdada)

- Inalterada (`campaigns.route.js:206-224`): GM; `400 invalid_input` se `userId === request.user.id`; `404 not_found`; `204`; personagens ficam.

### 3.26 `GET /api/campaigns` — contrato de projeção (M0)

- **Inalterada** (`campaigns.route.js:82-102`): `{ campaigns: [{ id, name, system, status, role, createdAt }] }`.
- **Regra do cliente (ADR-0021 §2):** `checarAcesso` recebe `campanhas: [{ id, role, status }]` (`App.jsx:136` passa a projetar `status`; `router.js:83-84` atualiza o contrato); «ativa» = `status !== 'archived'`; exatamente 1 ativa → `/c/<idDaAtiva>/mesa`; 0 ou ≥ 2 → `/campanhas`.

---

## 4 · Sessão expirada, `voltar` e `perdidos` (cliente/contrato)

1. **Gatilhos:** `401 unauthorized` em qualquer `/api/*` com `!noAuthRedirect` e WS **4401**. **Não** disparam: rede/offline, `5xx`, `403`, `404`, `429`, `401 invalid_credentials`.
2. **`AuthContext.on401`:** sem toast; conta a fila (`contarFila`) **antes** de `limparLocal(uid)`; `replaceState('/entrar?motivo=sessao&voltar=' + encodeURIComponent(pathname + search) + (perdidos ? '&perdidos=' + N : ''))`; `user = null`, `campanhas = []`; ignora se `user` já é `null` ou se a rota já é `/entrar`.
3. **`voltar` seguro (regra única):** caminho interno iniciando em `/`, ≤ **512** chars, sem `//`, sem esquema, **não** `/api/*`, **não** `/entrar`, `/criar-conta*`, `/esqueci-senha*`, `/redefinir-senha`, `/confirmar-email`, `/conta/excluida`, `/setup`, `/primeiro-acesso`, e não `/`; inválido → `/campanhas`. Aplicada no `/entrar` (senha e Google), após `verify-email` e após login (o `voltar` fica até o login). **Não há `state` de servidor** (ADR-0016) — a regra vive num módulo único do cliente.
4. **`perdidos`:** inteiro 1–99; textos: N=1 «Você tinha 1 item ainda não enviado — ele não foi entregue.»; N≥2 «Você tinha {N} itens ainda não enviados — eles não foram entregues.». `motivo`/`perdidos` saem da URL por `replaceState` após o anúncio; F5 não repete.
5. **Boot:** `/api/auth/me` com `noAuthRedirect`: `401` = sem sessão (em `/` → landing; em rota autenticada → `/entrar?voltar=…` **sem** `motivo`).
6. **Ações:** handler que recebe `401` de sessão **não** renderiza alerta próprio.
7. **`/join`** não usa `noAuthRedirect` (401 ali é sessão expirada normal do evento global).
8. **`/api/*`** continua `401 { "error": "unauthorized" }` em JSON (nada de redirect HTTP).
9. **Logout:** `POST /api/auth/logout` → só depois do `204` o cliente limpa sessão/cache/fila (em rede/`5xx`/`429`: nada muda, alerta + [Tentar de novo]).

---

## 5 · Erros — catálogo (delta sobre `contrato-api.md` §6)

| HTTP | `error` | Quando | Ação do cliente |
|---|---|---|---|
| 401 | `email_mismatch` | `POST /api/auth/account/delete` (conta só-Google) com `email` enviado diferente | erro inline no campo «E-mail da conta» |
| 401 | `reauth_required` | `set-password` / `account/delete` só-Google sem `credential`/`token` válidos (FIX-S/SM-01/SA2-01) | pedir reautenticação (prompt Google ou link de confirmação por e-mail) |
| 401 | `google_token_invalid` | ID token com assinatura/`aud`/`iss`/`exp`/`alg` inválido, **replay**, `nonce` divergente ou identidade não vinculada à conta (FIX-S/SA-04) | `?erro=google_falhou` (alerta) + formulário |
| 403 | `email_not_verified` | `login` com senha correta em conta pendente de ativação | aviso + [Reenviar link de ativação] (`register/resend`) |
| 403 | `google_email_unverified` | conta Google sem `email_verified=true` | «Sua conta do Google não tem e-mail verificado…» + formulário |
| 403 | `invite_email_mismatch` | `accept`/`join` com e-mail diferente de `invite.email` (FIX-S/SA3-01/SA3-02) | «Este convite foi enviado para outro e-mail» |
| 409 | `password_set` | `POST /api/auth/set-password` em conta que já tem senha | /conta mostra [Trocar senha] |
| 409 | `password_not_set` | `POST /api/auth/change-password` em conta só-Google | /trocar-senha mostra o estado só-Google |
| 409 | `gm_must_transfer` | `DELETE …/memberships/me` sendo `gm` | bloco «Só é possível sair transferindo o papel de mestre» |
| 409 | `invite_not_pending` | `resend`/`DELETE` de convite que não está pendente | recarregar a lista de convites |
| 409 | `invite_limit` | 50 convites pendentes na campanha | «Esta mesa já tem convites pendentes demais…» |
| 409 | `transfer_required` / `transfer_invalid` / `membership_changed` | `account/delete`: falta escolha de novo mestre / alvo inválido / mesa mudou desde o impacto | [Conferir de novo] (recarrega o impacto) |
| 410 | `link_invalid` | `verify-email`/`reset-password`: token inválido, expirado ou usado | tela «Este link não vale mais» + [Pedir novo link] |
| 503 | `google_unavailable` | `GOOGLE_CLIENT_ID` ausente, JWKS fora do ar/timeout | «O acesso pelo Google está indisponível agora…» + formulário |
| 503 | `mail_unavailable` | provedor de e-mail desligado (`RESEND_API_KEY`/`MAIL_FROM` ausentes e sem stub) | «Não consigo enviar e-mail agora. Tente mais tarde.» |

Os códigos herdados (`invalid_input`, `unauthorized`, `invalid_credentials`, `forbidden`, `campaign_not_found`, `not_found`, `invite_invalid`, `email_taken`, `setup_closed`, `too_many_requests`, `payload_too_large`, `internal_error`, `catalog_unavailable`) continuam como em `contrato-api.md` §6.

---

## 6 · Meta/OG e estático (ADR-0021 §7)

- `app\web\index.html` (estático) ganha `title`, `description`, `canonical` (`https://mestral-rpg.com.br/`), `og:title/description/url/image/type`, `twitter:card=summary_large_image` — literais de `ux\21\02\03` §8 (= H1 `03` §1.1); **nunca** `.fly.dev`.
- Asset novo `app\web\public\og\mestral-rpg-1200x630.png` servido em `/og/mestral-rpg-1200x630.png` (público, sem cookie; `@fastify/static`, `no-cache` pela política atual de não-hashados — `app.js:93-105`).
- `theme-color`: `#12100d` (escuro) ↔ `#ece3d0` (claro) trocado antes do paint pelo `tema.js` (LA-16). `robots: index,follow` na raiz (sinal).
- Sem API para meta/OG; `/api/*` não muda.

---

## 7 · Matriz de autorização (delta)

| Grupo | Pública | auth (qualquer) | membro | GM da campanha |
|---|---|---|---|---|
| `/api/auth/status`, `/login`, `/logout`, `/register*`, `/verify-email`, `/forgot-password`, `/reset-password`, `/google` | ✔ | | | |
| `/api/invites/:token` (GET prévia) | ✔ | (bônus com sessão válida) | | |
| `/api/invites/:token/accept` | ✔ (Origin) | | | |
| `/api/invites/:token/join` | | ✔ (Origin) | | |
| `/api/auth/me`, `/change-password`, `/set-password`, `/account/impact`, `/account/delete`, `/campaigns` (POST/GET) | | ✔ | | |
| `DELETE /api/campaigns/:id/memberships/me` | | | ✔ (só `player`; `gm` → 409) | |
| `GET /api/campaigns/:id` (inclui membros), demais leituras de mesa | | | ✔ | |
| `POST /api/campaigns/:id/invites`, `GET …/invites`, `POST …/resend`, `DELETE …/invites/:id`, `POST …/transfer-gm`, `DELETE …/members/:userId` | | | | ✔ |
| `/og/mestral-rpg-1200x630.png` | ✔ (estático) | | | |

---

## 8 · Deltas de nomenclatura e de critério (registro para U5/U6)

| Ponto | UX (U1/G1/M1/H1) | Contrato adotado (U4) | Motivo |
|---|---|---|---|
| Cadastro | `POST /api/auth/signup` | **`POST /api/auth/register`** | nome do card; `signup` é o mesmo endpoint |
| Reenvio de cadastro | `POST /api/auth/signup/resend` | **`POST /api/auth/register/resend`** | idem |
| Sair da campanha | `POST /api/campaigns/:id/leave` | **`DELETE /api/campaigns/:id/memberships/me`** | delta do M1 (MC-33/38/45) |
| Google | `GET /api/auth/google/start` + `/callback` (redirect+PKCE) | **`POST /api/auth/google`** (ID token GIS) | decisão do dono (ADR-0016); AC-122/AC-123 superados; `voltar` no cliente |
| `voltar` no login Google | «callback do servidor sanitiza o `state`» (MC-57) | **cliente** sanitiza (regra única §4) | não há callback de servidor no GIS |
| Reenvio de convite | «reexpede o mesmo link» (AC-190) | **rotaciona o token** (link novo; `expiresAt` igual) | banco só tem o hash do token |
| Validade do convite | `expiresInHours` 1–168 (72 h) | **`expiresInDays` 1–7 (padrão 7)** | DI-02 |
| Resposta do convite | `token` em claro uma vez | **sem `token`**; `emailSent`/`status` | DI-01 |
| `setupRequired`/`/setup` | `setupRequired=true` → `/primeiro-acesso` (AV-08) | `/setup`/`/primeiro-acesso` **redirecionam**; `/api/auth/setup` deprecada | ADR-0021; AC-242…AC-244 substituem AC-139 |
| `register` para e-mail existente | «o link serve para entrar e criar nova senha» (AV-03) | e-mail `existing_account` **sem token** (link para `/entrar`) | ADR-0018 §1 (register nunca emite token de reset) |
| `GET /api/auth/me` | `{ user: { id, email, name } }` | `{ user: { id, email, name, hasPassword, hasGoogle } }` (sem `role`) | ADR-0022 §1 |
| `set-password` | proposta condicional (DM-03) | **adotada** — **confirmada pelo dono em 31/12/2026** | ADR-0022 §2 |

> **Para U5:** `app\server\test\` — ajustar `auth-security.test.js` (DTO `user`, `403 email_not_verified`), `migrations.test.js` (contagem 13 → **14**), `contrato-rotas.test.js` (rotas novas/alteradas), `routes-coverage.test.js`; `app\web\src\api.js` (`noAuthRedirect`), `AuthContext.jsx`, `router.js`, `App.jsx`, `Shells.jsx`, `Publicas.jsx`, `Ajuda.jsx`, `Campanha.jsx`, `screens\Conta.jsx`, `screens\DefinirSenha.jsx`, `Legais.jsx` (já atualizado no E3 — conferir), `index.html`.
> **Para U6:** `register`/`forgot` (resposta uniforme + outbox stub), `verify-email`, `reset-password` (revoga sessões), `google` (JWKS stub), `account/impact`+`delete` (4 cenários), `invites` (uniforme/duplicado/reenvio/cooldown/rotação/legado), `transfer-gm`, `memberships/me`, `sessao-expirada` (401/4401/`voltar` malicioso), `og`, `landing`/`papeis`/`setup-aposentado` (AC-213…AC-252), `conta`/`definir-senha`/`membros` (AC-253…AC-310), `convite-email` (AC-179…AC-212), exclusão (AC-143…AC-178).

---

## 9 · Emendas FIX-S (U8) — correções de segurança e decisões registradas

Origem: revisão U8 (`seguranca-auth.md`, commit `96e5bc5`). Correções de servidor em `fix(server): correcoes de seguranca do auth v2 (SA-01, SA3-01, atritos)` e evidência em `evidencia\pos-fase-b\fixs-u8.md`.

| Achado | Emenda no contrato |
|---|---|
| **SA-01** (Bloqueador) | `verify-email` (§3.10) e a vinculação Google (§3.13, conta pendente) **zeram `password_hash`** ao ativar conta pendente — a senha escolhida antes da verificação não autentica. A conta ativada segue com `hasPassword:false`; a pessoa define a própria senha via `set-password` (com reautenticação) ou `forgot-password`/`reset-password`. |
| **SA3-01** (Bloqueador) | `accept` (§3.21): exige `normalizeEmail(data.email) === normalizeEmail(invite.email)` quando `invite.email != null` (`403 invite_email_mismatch`) e cria conta **pendente** (`email_verified_at = NULL`) com e-mail `verify_email`; legado (`email IS NULL`) continua verificado. |
| SA-02 | `login` (§3.3/§1.1): freio por conta — 10 falhas em 15 min no mesmo e-mail (independente do IP) → `429` + `Retry-After`; sucesso limpa. |
| SA-03 | `change-password` (§3.6/§1.1): bucket de 5/min por usuário; auditoria `auth.change_password outcome:'invalid'`. |
| SA-04 | `google` (§3.13): `nonce` opcional (GIS) validado quando presente (token×requisição) + guarda de replay (`jti`/`sub+iat`/hash da credencial, TTL até `exp`, teto 24 h). Replay → `401 google_token_invalid` + auditoria `outcome:'replay'`. **UI (card de front):** gerar `nonce` aleatório por tentativa, passar em `google.accounts.id.initialize({ nonce })` e enviar o mesmo `nonce` em `POST /api/auth/google`; obter credencial nova do GIS para cada ação sensível (não reaproveitar a última credencial). |
| SA2-01 | `account/delete` (§3.15): conta só-Google exige `credential` (ID token fresco do GIS, identidade vinculada, uso único) ou `token` (confirmação por e-mail `password_reset`, 30 min/single-use) — `401 reauth_required` sem reauth; `email` digitado deixa de ser prova. **UI:** antes de excluir conta só-Google, reabrir o prompt/botão Google do GIS e enviar `credential` no corpo; alternativa por e-mail: `forgot-password` → tela do link com token → enviar `token` (ou usar `/redefinir-senha`). |
| SA3-02 | `join` (§3.22): trava no e-mail convidado (`403 invite_email_mismatch`); legado continua aberto. |
| SA3-03 | `invites` (§3.16/§1.1): cooldown 60 s **persistido** por `(campanha, e-mail)` (olha `invites.last_sent_at` de todos os status; revogar+recriar não burla) + teto diário 20/campanha e 50/criador (24 h móveis) → `429` + `Retry-After`. Reenvio continua com cooldown persistido por convite (`resend_available_at`). |
| SA3-04 | Nomes de usuário/mesa e nome de aceite rejeitam caracteres de controle no Zod; `renderInviteEmail` e `mailer.send` sanitizam `subject` (sem CR/LF/TAB/NUL) — defesa em profundidade. |
| SM-01 | `set-password` (§3.7): reautenticação obrigatória (`credential` Google fresco ou `token` de confirmação por e-mail) — `401 reauth_required`. **UI:** na tela `/conta/definir-senha`, para conta com Google pedir novo ID token ao GIS e enviar `credential`; para conta sem Google, orientar o fluxo de e-mail (`forgot-password` → `/redefinir-senha`, que define a senha pelo token; ou enviar `token` na `set-password`). |
| SA-05 | CSP (`app.js`): `style-src 'self' https://accounts.google.com/gsi/style` + `form-action 'self'` (não verificado com Google real; ver `implementacao-backend.md`). |
| SA-06 | `isOriginAllowed(request, config)` rejeita Origin ausente em `NODE_ENV=production`, igual ao hook global. |
| SA-08 | E-mail máx. 254 chars no Zod (login/register/forgot/resend/invites/account/delete). |
| SA-09 | Em `NODE_ENV=production`, base de link em `localhost` → `mailLinkBaseMisconfigured = true`, `emailEnabled = false` (`503 mail_unavailable`), aviso `config_warning` no boot. |
| SM-03 | `transfer-gm`, `DELETE …/members/:userId` e `DELETE /campaigns/:id` releem `role='gm'` do chamador dentro da transação `IMMEDIATE` (`assertGmInTransaction`); `account/delete` já relê memberships/papéis dentro da transação única. |
| **SA-10** (Polimento) | **Decisão mantida:** cooldown 60 s por e-mail (register/forgot) em memória morre no restart — janela de até 60 s aceita para instância única; multi-Machine exigirá bucket compartilhado. |
| **SA-11** (Polimento) | **Decisão mantida:** `npm audit` do server com 2 `moderate` transitivos (`glob` via `@fastify/static@11.0.0`); sem `npm audit fix --force` (downgrade breaking); acompanhar release corrigido. Vetor prático baixo (raiz fixa `app/web/dist`). |
| **SA2-02** (Polimento) | **Decisão mantida:** `/api/auth/setup` reabre quando a última conta é excluída (bootstrap por desenho, contrato §3.2). Para instância pública, exige decisão do dono (token de bootstrap ou desligar setup em prod) — não mudado aqui. |
| **SA-07** (Polimento) | **Adiado:** `__Host-` no cookie quebraria dev/test (exige `Secure` sempre) e o e2e/asserções usam `mestral_sid`; expiração por inatividade fica para card posterior (sessão já tem TTL absoluto de 30 d). |
| **SM-02** (Polimento) | **Frontend (`voltarSeguro`):** não tocado aqui — pertence ao `app/web` (FIX-U6 / card de front). |

---

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\arquitetura-auth.md` — C4, GIS, Resend, segurança, env/secrets, checklist do dono.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\modelo-auth.md` — tabelas, migração 014 (SQL), matriz de exclusão, integridade.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0016-google-sign-in-gis.md` … `ADR-0023-dominio-canonico-e-links.md` — contexto/alternativas de cada decisão.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\contrato-api.md` — contrato base (76 rotas, §6 erros, §7 CSRF/CSP).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux` · `ux\15-auth-account-delete` · `ux\17-invite-email` · `ux\19-landing` · `ux\21-conta-membros` — fluxos, copy e critérios que este contrato atende.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md` — AC-107…AC-310 (base dos testes de U5/U6).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\docs\operacao\dominio.md` — domínio canônico, DNS, e-mail (Resend).
