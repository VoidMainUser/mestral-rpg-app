# Arquitetura do Auth v2 — Mestral RPG (Fase B)

- **Card:** U4 (`t_5a1f0760`) · **Data:** 2026-12-30 · **Status:** especificação de origem (U4) — **implementada e no ar**: backend U5, web U6/U7, correções FIX-S/FIX-W/FIX-SUI, deploy U9 (release v12, 31/12/2026; `/api/auth/status` → `providers:{google:true,email:true}`, schema `014-auth-v2.sql`; evidência `evidencia\pos-fase-b\deploy-auth.md`). Checklist §8: o que foi concluído está em `docs\operacao\runbook.md` §6/§6.1 e `docs\operacao\dominio.md` §7.
- **Base:** `arquitetura.md` (C4/containers/§7 sessão), `seguranca.md` + `seguranca-pos-correcao.md`, `contrato-api.md` (76 rotas), `modelo-dados.md` (001–013), `docs\operacao\dominio.md` (domínio), ADRs 0011–0015 + **0016–0023**; UX `ux\13`, `ux\15`, `ux\17`, `ux\19`, `ux\21`, `ux\08` (AC-107…AC-310).
- **Escopo:** autenticação v2 — Google (GIS ID token), cadastro aberto com ativação, recuperação de senha e verificação por e-mail (Resend), conta («Sua conta», definir/trocar senha, excluir a conta), convite por e-mail, membros/transferência de GM, landing `/` e papéis por campanha, sessão expirada/`voltar`, meta/OG, migração **014**.
- **Convenção:** `[V]` = conferido no código atual; `[D]` = decisão desta spec; `[O]` = decisão do dono. `arquivo:linha` relativo a `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\`.

---

## 1 · Contexto e restrições (arc42 §1–§4, resumo)

**Objetivo:** qualquer pessoa cria conta e entra (Google ou e-mail+senha), recupera a senha sem depender do mestre, é convidada por e-mail, administra a própria conta (inclusive excluir) e cai na landing pública quando deslogada — sem que a conta tenha «papel».

| Restrição | Valor | Fonte |
|---|---|---|
| Domínio canônico | `https://mestral-rpg.com.br` (apex); `www` → 301; `.fly.dev` alias | ADR-0023; `dominio.md` §1–§5.1 |
| Sessão | cookie opaco `mestral_sid` (HttpOnly, SameSite=Lax, Secure, 30 d), token em hash SHA-256; **sem JWT** | ADR-0011; `auth.js:5,89-127,197-214` |
| CSRF | `Origin` == `Host` em toda escrita `/api/*`; `Origin` ausente → 403 em produção; sem CORS | `app.js:125-139,218-222` |
| CSP | `default-src 'self'` + **exceção mínima** para o GIS (`script-src`/`frame-src`/`connect-src` em `accounts.google.com/gsi/…`) | `app.js:116-123`; ADR-0016 §5 |
| Senha | Argon2id; 10–200; sem composição; hash dummy anti-timing | `passwords.js`; ADR-0018 |
| Banco | SQLite WAL, 1 Machine, `foreign_keys=ON`, migrações no boot | `db.js`; ADR-0015 |
| Runtime | Node ≥ 22 (`node:crypto`), Fastify 5, Zod 4 `strictObject`; **sem dependência nova** | `app\server\package.json` |
| E-mail | Resend (HTTP), domínio verificado (SPF/DKIM/DMARC), remetente `Mestral RPG <nao-responda@mestral-rpg.com.br>` | ADR-0017; `dominio.md` §2 |
| Privacidade | logs sem PII; exclusão imediata; sem analytics de terceiros | ADR-0017/0019/0021 |

**Atributos de qualidade (priorizados):** segurança (enumeração, sessão, CSRF, segredos) › simplicidade operacional (1 Machine, 1 banco, zero dependência nova) › LGPD (exclusão imediata, anonimização) › UX de recuperação (nunca um beco) › desempenho (JWKS em cache; e-mail fora do caminho de resposta).

---

## 2 · C4 — contexto (nível 1) e containers (nível 2)

### 2.1 Contexto

```mermaid
flowchart LR
  U["Pessoa (mestre / jogador)"]
  APP["Mestral RPG (app web + API)"]
  G["Google Identity Services\naccounts.google.com/gsi"]
  JWKS["JWKS do Google\nwww.googleapis.com/oauth2/v3/certs"]
  RS["Resend API\napi.resend.com/emails"]
  MX["Caixa de e-mail da pessoa"]

  U -->|"navegador: HTTPS"| APP
  U -->|"clica «Continuar com o Google»"| G
  G -->|"ID token (JWT RS256)"| U
  U -->|"POST /api/auth/google {credential}"| APP
  APP -->|"GET chaves públicas (cache)"| JWKS
  APP -->|"POST /emails (verify, reset, invite, deleted)"| RS
  RS -->|"SMTP entregado"| MX
  MX -->|"link /confirmar-email, /redefinir-senha, /convite"| U
```

### 2.2 Containers (o que muda)

```mermaid
flowchart TB
  subgraph WEB["app/web (SPA + PWA, mesma origem)"]
    W1["Telas de entrada (AV-01…AV-10)"]
    W2["Sua conta (CM-01, CM-02) / Excluir (SC-01…03)"]
    W3["Membros (CM-03, CM-04) / Convites (IV-01, IV-02)"]
    W4["Landing `/` (L-01) e boot (AuthContext, 10 s)"]
    W5["gsi.js (lazy) — só nas telas de entrada"]
    W6["voltar seguro / perdidos (módulo único)"]
  end
  subgraph SRV["app/server (Fastify 5, Node 22)"]
    S1["routes: auth.route.js (estendida)\nregister / verify / forgot / reset / google\nset-password / account"]
    S2["routes: password-change.route.js"]
    S3["routes: invites.route.js (reformada) + resend"]
    S4["routes: campaigns.route.js (+transfer-gm, +memberships/me)"]
    S5["google-auth.js (JWKS + verify RS256)"]
    S6["mailer.js + mail-templates.js (Resend | stub)"]
    S7["auth.js (sessão, createUser, changePassword + verify)\n+ auth-tokens.js (mint/consume)\n+ account-delete.js (transação única)"]
    S8["ratelimit.js (fixedWindow) + write-limit.js"]
    S9["app.js: Origin/CSRF, CSP (+GIS), cache, headers"]
  end
  DB[("SQLite WAL\n014: users*, user_identities, auth_tokens,\ninvites*, events*, rolls*, notes*, ...")]
  subgraph EXT["Externos"]
    G1["accounts.google.com/gsi (script/prompt)"]
    G2["www.googleapis.com/oauth2/v3/certs"]
    R1["api.resend.com/emails"]
  end
  W1 --- S1
  W2 --- S1
  W3 --- S3
  W4 --- S1
  W5 --- G1
  W1 -->|"credential"| S1
  S1 --> S5 --> G2
  S1 --> S6 --> R1
  S1 --> S7 --> DB
  S3 --> S6
  S3 --> S7
  S4 --> S7
  S7 --> DB
  S8 --- S1
  S9 --- SRV
```

**Decisão de containers:** nada de serviço novo, fila ou cache externo. O `mailer` é um módulo do servidor; o jobs/outbox é o próprio agendamento (`setImmediate`) — se o processo cair entre o commit e o envio, o e-mail se perde e a pessoa usa «Reenviar» (falha fail-open **de entrega**, nunca de estado).

---

## 3 · Componentes novos/alterados (`app\server\src`)

| Módulo | Responsabilidade | Regras que moram nele |
|---|---|---|
| `google-auth.js` (novo) | validar ID token do GIS | `alg === 'RS256'` apenas; JWKS `https://www.googleapis.com/oauth2/v3/certs` em cache (honra `Cache-Control: max-age`, piso 5 min, teto 24 h); refetch por `kid` desconhecido ≤ 1×/min; timeout 3 s; falha → `503 google_unavailable`; `iss` ∈ {`https://accounts.google.com`, `accounts.google.com`}; `aud === GOOGLE_CLIENT_ID` (+ `azp` se presente); `exp`/`iat`; `sub`/`email`; `email_verified === true`; usa **só** `node:crypto` (`createPublicKey({ key: jwk, format: 'jwk' })` + `verify('RSA-SHA256', …)`) — ADR-0016 |
| `mailer.js` (novo) | enviar e-mail (Resend ou stub) | escolhe o provedor por env; `POST https://api.resend.com/emails` (`Authorization: Bearer $RESEND_API_KEY`, `from: MAIL_FROM`, `to`, `subject`, `text`, `html`); timeout 5 s; sem retry; nunca loga destinatário/token; devolve `{ ok, status }` e nunca lança (erro vira `ok:false` + log `mail.failed`) |
| `mail-templates.js` (novo) | textos/HTML | `verify_email`, `existing_account`, `password_reset`, `invite`, `account_deleted`; `multipart/alternative`; escape HTML de toda interpolação; **sem** imagem remota/pixel/UTM; data em `America/Sao_Paulo`; link base `CANONICAL_ORIGIN` (`MAIL_LINK_BASE` opcional) |
| `auth-tokens.js` (novo) | emitir/consumir tokens de uso único | `randomBytes(32).toString('base64url')`; `token_hash = sha256Hex`; TTL reset 30 min / verify 24 h; revoga abertos do mesmo purpose; `consume` em transação `IMMEDIATE` (UPDATE condicional `used_at IS NULL AND revoked_at IS NULL AND expires_at > ?`); devolve `{ userId, purpose }` ou `null` |
| `account-delete.js` (novo) | transação única da exclusão | ver `contrato-auth.md` §3.15 / `modelo-auth.md` §4 (algoritmo na ordem correta; coleta `storage_path` antes; arquivos + e-mail após o commit) |
| `invites.js`/`routes\invites.route.js` (alterado) | convite por e-mail | DTO derivado (`status`), normalização do e-mail, índice parcial (`409 invite_limit`), rotação de token no reenvio, cooldown 60 s, `emailSent`/`emailSentLast` |
| `routes\auth.route.js` (alterado) | status/login/register/verify/forgot/reset/google/set-password/account | 30/min por IP; cooldown 60 s por e-mail derivado de `auth_tokens.created_at`; respostas uniformes `202`; `user` DTO estendido |
| `auth.js` (alterado) | sessão, `createUser`, `authenticate`, `changePassword` | `createUser` aceita `password: null` e `emailVerifiedAt`; `authenticate` trata `password_hash IS NULL` (dummy) e `email_verified_at IS NULL` (`403 email_not_verified`); `publicUser` com `hasPassword`/`hasGoogle`; `revokeAllSessions(db, userId, exceptSessionId?)` |
| `routes\campaigns.route.js` (alterado) | `transfer-gm`, `memberships/me` | transação `IMMEDIATE`; nunca 0 `gm`; sem evento no feed |
| `config.js` (alterado) | env nova | `googleClientId`, `googleJwksUrl` (default v3/certs), `resendApiKey`, `mailFrom`, `mailLinkBase`, `mailStubFile`; flags derivadas `googleEnabled`, `emailEnabled`; validações sem derrubar o boot (valor inválido → desligado + log) |
| `app.js` (alterado) | CSP com GIS | `script-src 'self' https://accounts.google.com/gsi/client`; `frame-src https://accounts.google.com/gsi/`; `connect-src 'self' https://accounts.google.com/gsi/` (nada mais muda) |
| `app\web\src\auth\gsi.js` (novo, web) | carregar GIS sob demanda | `<script src="https://accounts.google.com/gsi/client" async defer>` injetado **só** nas telas de entrada; `initialize({ client_id, callback })`; `prompt()` no clique; timeout/erro → mensagem + formulário; nunca em outras rotas |
| `app\web\src\auth\voltar.js` (novo, web) | sanitizar `voltar`/`perdidos` | a regra única de `contrato-auth.md` §4 |

**Fluxos que valem desenhar antes de codar (sequência):**

1. **Registro:** `POST /register` → tx: usuário pendente + token `email_verify` → commit → agenda e-mail → `202`. Link → `POST /verify-email` → tx: `used_at`, `email_verified_at`, revoga tokens, cria sessão → cookie.
2. **Google:** `gsi.js` → `credential` → `POST /google` → `google-auth.verify` → tx (identidade → vínculo → criação) → sessão.
3. **Reset:** `POST /forgot-password` → tx: revoga abertos + novo token → agenda e-mail → `202`. Link → `POST /reset-password` → tx: `used_at` + hash + revoga sessões/tokens → `200`.
4. **Exclusão:** `GET /account/impact` → tela → `POST /account/delete` → tx única (§3.15) → commit → arquivos → e-mail → `200` + limpa cookie.
5. **Convite:** `POST …/invites {email}` → tx: (revoga expirado) + insere → commit → e-mail com token → `201`; reenvio → tx: novo `token_hash` + timestamps → e-mail.
6. **Transferir GM / sair:** tx `IMMEDIATE`; WS revalida no próximo `publish`.

---

## 4 · Segurança (delta sobre `seguranca.md` / `seguranca-pos-correcao.md`)

| Controle | Decisão `[D]` |
|---|---|
| **Sem enumeração** | `register`/`register/resend`/`forgot-password` → sempre `202 { status:'link_sent' }`, mesmo corpo e trabalho computacional comparável (hash dummy quando não há conta); `login` → `401 invalid_credentials` único (conta inexistente, só-Google e senha errada); `403 email_not_verified` **só após senha correta**; `verify-email`/`reset-password` → `410 link_invalid` único; `GET /api/invites/:token` → `404 invite_invalid` único; convite ao GM não consulta existência de conta (`email` com ou sem conta → mesmo `201`). |
| **Tokens** | 256 bits (`randomBytes(32)` base64url); só `sha256` no banco; TTL curto; uso único; um aberto por purpose; reset revoga sessões; `invite` rotaciona no reenvio; **nunca** em log, URL de API, `Referer` (link só em e-mail) ou resposta JSON. |
| **CSRF/Origin** | hook global existente (`app.js:125-139,218-222`) cobre as 10 novas escritas; `isOriginAllowed` continua nas públicas (`login`, `setup`, `accept`); **sem** CORS; `Cross-Origin-Opener`/`Referrer-Policy: same-origin` inalterados. |
| **CSP** | exceção mínima para GIS (§3), sem `unsafe-inline`/`unsafe-eval`, sem ampliar `img-src`/`style-src`; script carregado only-auth-screens. |
| **Sessão** | mesmo cookie/hash/TTL (ADR-0011); nova sessão em login/verify/google/set-password/change-password; `revoked_at` em reset e troca; WS fecha 4401 (sweep por `publish`). |
| **Rate limit** | tabela de `contrato-auth.md` §1.1: 30/min IP nas escritas públicas de auth, 5/min `ip:email` login, cooldown 60 s por e-mail (persistido/derivado), 5/min por usuário na exclusão, 20/min Google; 429 sempre com `Retry-After`. |
| **Senha** | Argon2id (m=19456, t=2, p=1); 10–200; dummy hash anti-timing para inexistente/só-Google; `set-password` e `change-password` na família sensível. |
| **Payload/validação** | `bodyLimit` 16 KiB; **Zod `strictObject`** em todas as rotas novas; `credential` ≤ 8 KiB; `transfers` ≤ 50 chaves; `email` `z.email()` + normalização; `token` 20–200. |
| **Logs sem PII** | nenhum e-mail, nome, senha, token, link, `credential` ou corpo em log/métrica; `auth.*`/`mail.*` com `user_id` opaco/`template`/`outcome`; `mailer` não loga o destinatário (nem mascarado). |
| **Auditoria** | linhas `event` (`auth.login`, `auth.login_failed`, `auth.register`, `auth.verify_email`, `auth.forgot`, `auth.reset`, `auth.google`, `auth.set_password`, `auth.change_password`, `auth.account_delete`, `invite.sent`, `mail.*`) + `metrics` por `status/code` (já existe `app.js:258-280`). Sem tabela de auditoria (não há PII nem retenção a definir). |
| **Exclusão (LGPD)** | transação única; nada apagado em falha; arquivos após commit; `401`/4401 imediatos; e-mail sem token; anonimização da autoria. |
| **Segredos** | `RESEND_API_KEY` só em `fly secrets`; `GOOGLE_CLIENT_ID`/`MAIL_FROM` públicos em `fly.toml [env]`; **nenhum `client_secret`** é usado (o exposto deve ser rotacionado/removido pelo dono — checklist §8). |
| **Risco aceito** | ID token do Google sem `nonce` (replay dentro do `exp`, ≤ 1 h; mitigado por HTTPS/HSTS e log por `sub`); JWKS/Google fora do ar → login Google `503` (senha continua); e-mail perdido entre commit e envio → «Reenviar». |
| **Open redirect** | `voltar` sanitizado (contrato §4); link colado só navega com host canônico (ou `localhost` em dev); `/api/*` nunca redireciona `www`→apex. |

---

## 5 · E-mail (Resend) — operação

- **Provedor:** `RESEND_API_KEY` presente → Resend; ausente em produção → **desligado** (`providers.email=false`, rotas de envio `503 mail_unavailable`); ausente fora de produção → **stub** (`mail.stub`; `MAIL_STUB_FILE` grava JSONL com o conteúdo para o e2e).
- **Envio:** `POST https://api.resend.com/emails` fora do caminho da resposta (agendado); timeout 5 s; **sem retry** (a pessoa tem «Reenviar»); sucesso/falha registrados em `last_email_status` (convites) e nos logs (nunca o destinatário).
- **Modelos (assunto → link):** `verify_email` «Confirme seu e-mail no Mestral» → `/confirmar-email?token=…` (24 h); `password_reset` «Crie uma nova senha no Mestral» → `/redefinir-senha?token=…` (30 min); `existing_account` «Você já tem conta no Mestral» → `/entrar` (**sem token**); `invite` «{Mestre} convidou você para a mesa «{mesa}»» → `/convite/<token>` (7 dias); `account_deleted` «Sua conta no Mestral foi excluída» (sem token) → `/criar-conta` + `/privacidade`.
- **Conteúdo:** sempre texto **e** HTML simples (`multipart/alternative`), sem imagem remota/pixel/UTM, escape de HTML, data `America/Sao_Paulo`, rodapé com Privacidade/Termos, sem `Reply-To`. A copy literal é a de `ux\13\02\03` e `ux\17\02\03` §5 (não inventar na implementação).
- **Entregabilidade:** `dominio.md` ganha a seção de DNS de e-mail (MX/SPF/DKIM/DMARC) — §8 deste doc.

---

## 6 · Landing `/`, papéis e sessão expirada (o que é de API e o que é de cliente)

- **API:** nenhuma rota nova. `GET /api/campaigns` já devolve `role` e `status`; `GET /api/auth/me` **sem `role`**; `GET /api/auth/status` só `setupRequired` + `providers`.
- **Cliente:** `/` deslogado → landing (sempre); logado → 1 campanha ativa (`status !== 'archived'`) → Mesa, senão `/campanhas`; `/setup` e `/primeiro-acesso` redirecionam; marca do topo → `/`; teto de boot 10 s em `AuthContext.iniciar`/`Campanhas.carregar`; offline na raiz em 2 ramos; `App.jsx:180-182` removido; splash C23 irmão do app. (ADR-0021; deltas `ux\19-landing\deltas-para-U4-U5-U6.md`.)
- **Sessão expirada:** `401`/4401 → `/entrar?motivo=sessao&voltar=…&perdidos=N` sem toast; `voltar` seguro; `/api/*` continua `401` JSON (contrato §4).
- **OG/meta:** `<head>` estático + `/og/mestral-rpg-1200x630.png` (asset público estático).

---

## 7 · Observabilidade e operação

- **Eventos de log** (novos): `auth.register`, `auth.verify_email`, `auth.forgot`, `auth.reset`, `auth.google`, `auth.login` (`outcome: ok|invalid|unverified`), `auth.set_password`, `auth.change_password`, `auth.account_delete`, `invite.sent`, `mail.sent|failed|stub|provider_missing`. Sem PII.
- **Métricas:** `/api/metrics` já agrega por `status`/`code` (`app.js:258-280`) — os códigos novos aparecem sem mudança (`email_not_verified`, `link_invalid`, `google_token_invalid`, `mail_unavailable`, …).
- **Health:** `/api/health` passa a reportar `schemaVersion: "014-auth-v2.sql"` (nome da última migração em `schema_migrations` — formato já existente do health; emenda FIX-B/REV10-07 ao «14» antes escrito aqui). **Sem** sonda de rede ao Google/Resend no health (o healthcheck do Fly é local e não pode depender de terceiros).
- **Runbook (`docs\operacao\runbook.md`):** secrets/env novos, migração até 014, e-mail/Google, incidente «e-mail não chega» / «Google 503».
- **Backup/restore:** inalterados; `users`, `campaigns`, `schema_migrations` continuam validadas pelo `restore.mjs`.

---

## 8 · Checklist do dono (gate antes da implementação/U5)

### 8.1 Google (Cloud Console, projeto `mestral-rpg`)

- [ ] **Client ID** (Web) já criado: `971150384877-2gpum1mlom3od9tbui7shmehr3dav8r0.apps.googleusercontent.com` → vai em `app\fly.toml [env]` como `GOOGLE_CLIENT_ID` (**não é segredo**).
- [ ] **Origens JavaScript autorizadas** (confirmadas em 30/12/2026): `https://mestral-rpg.com.br`, `https://www.mestral-rpg.com.br`, `https://mestral-rpg.fly.dev`, `http://localhost:5173`. Nenhum `redirect_uri` é necessário (fluxo GIS — ADR-0016).
- [ ] **Rotacionar/remover o `client_secret`** que apareceu no chat (o fluxo **não** o usa) e confirmar que nenhum código/segredo dele está no repo.
- [ ] **Tela de consentimento/Branding** preenchida (homepage, privacidade, termos, domínio autorizado) — feito pelo dono; **confirmar que o app está publicado (Production)** (sem isso o prompt pode exibir «app não verificado» em contas fora da lista de teste).
- [ ] Decidir se quer o botão/One Tap só por clique (padrão desta spec) — nada a configurar.

### 8.2 Resend + DNS (registro.br, zona `mestral-rpg.com.br`)

- [ ] Conta no **Resend** com o domínio `mestral-rpg.com.br` adicionado e **verificado**; colar no registro.br exatamente os registros que o painel mostrar (além dos 5 registros do D1 — **não** conflitam):
  - `MX` no subdomínio de envio indicado pelo Resend (ex.: `send.mestral-rpg.com.br` → `feedback-smtp.<região>.amazonses.com`, prioridade 10) — **usar os valores reais do painel**;
  - `TXT` **SPF** no mesmo nome de envio (`v=spf1 include:amazonses.com ~all` — usar o valor do painel);
  - `TXT` **DKIM** (`resend._domainkey` ou o nome `resend._domainkey.<domínio>` que o painel indicar, com a chave pública `p=…` do painel);
  - `TXT` **DMARC** em `_dmarc`: `v=DMARC1; p=none; rua=mailto:<caixa do dono>` (começar em `p=none`, observar relatórios, endurecer depois);
  - Não há registro na raiz `@` para e-mail (o remetente é `nao-responda@mestral-rpg.com.br` — se o Resend pedir `MX`/`TXT` na raiz, seguir o painel).
- [ ] Criar **API key** (permissão *Sending*, restrita ao domínio) e gravar como secret: `flyctl secrets set RESEND_API_KEY=… -a mestral-rpg` (nunca em doc/commit).
- [ ] `MAIL_FROM = "Mestral RPG <nao-responda@mestral-rpg.com.br>"` em `app\fly.toml [env]`; opcional `MAIL_LINK_BASE` (padrão = `CANONICAL_ORIGIN`).
- [ ] Enviar um e-mail de teste pelo painel/API e confirmar que chega na caixa de entrada (não em spam) — entregabilidade real `[NV]` até aqui.
- [ ] **Canal de contato oficial** (DE-05, pendência do E1): definir o endereço (ex.: `contato@mestral-rpg.com.br`) para o texto do e-mail de exclusão e para a Política (§7 do `Legais.jsx`).

### 8.3 Fly / env / secrets (lista final)

| Nome | Tipo | Onde | Valor/observação |
|---|---|---|---|
| `GOOGLE_CLIENT_ID` | público | `app\fly.toml [env]` | `971150384877-2gpum1mlom3od9tbui7shmehr3dav8r0.apps.googleusercontent.com` |
| `GOOGLE_JWKS_URL` | opcional | `[env]` | padrão `https://www.googleapis.com/oauth2/v3/certs` |
| `RESEND_API_KEY` | **secret** | `flyctl secrets set` | permissão de envio, restrita ao domínio |
| `MAIL_FROM` | público | `[env]` | `Mestral RPG <nao-responda@mestral-rpg.com.br>` |
| `MAIL_LINK_BASE` | opcional | `[env]` | padrão = `CANONICAL_ORIGIN` (`https://mestral-rpg.com.br`) |
| `MAIL_STUB_FILE` | opcional (dev/teste) | env local | caminho do JSONL do stub (e2e) |
| `CANONICAL_ORIGIN` | público (já existe) | `[env]` | `https://mestral-rpg.com.br` |
| `COOKIE_SECURE` | público (já existe) | `[env]` | `true` |

**Ordem de implantação obrigatória (DL-02):** (1) publicar `GOOGLE_CLIENT_ID`/`MAIL_FROM` e secrets; (2) subir a imagem com a 014; (3) testar e-mail real (cadastro + convite); **só então** o clique «aposentar setup» faz sentido na UI (o endpoint fica deprecado, não removido).

### 8.4 Decisões de produto (recomendação adotada na spec)

| ID | Assunto | Recomendação adotada | Efeito da recusa |
|---|---|---|---|
| D-02 | E-mail transacional | Resend + domínio verificado | — (decidido: Resend) |
| D-03/D-04 | rótulo Google / senha 10 | «Continuar com o Google»; 10 sem composição | só copy/política |
| D-05/D-06/D-07 | cadastro uniforme + ativação; vínculo automático Google; sem Google no setup | adotadas | muda rota/ADR-0018 |
| DL-02/DL-03/DL-04 | e-mail antes de aposentar setup; `/api/auth/setup` deprecada; 1 ativa → Mesa | adotadas | muda ordem/contrato |
| DL-05 / DL-07 | capturas reais na landing / sem analytics | adotadas | só artefatos |
| DI-01/02/05/06 | sem copiar link; 7 dias; apelido; cooldown 60 s | adotadas | muda contrato de convites |
| DM-01/05/06 | «Sua conta»; Sair em `/conta`; o que fica de quem sai | adotadas (status quo) | só UI |
| **DM-02** | `⚙ Campanha` para o jogador (sair da campanha) | seguir `ux\21`/CM-04 (`⚙` para todos, só Membros) — **confirmada pelo dono em 31/12/2026** | — |
| **DM-03** | `set-password` para conta só-Google | **sim** (rota + `/conta/definir-senha`) — **confirmada pelo dono em 31/12/2026** | — (AC-261 cobre o ramo não entregue) |
| **DM-07** | campanha **arquivada**: sair/transferir/remover | **mesma regra da ativa + selo «Arquivada»** — **confirmada pelo dono em 31/12/2026** | — (MC-58 cobre o ramo) |
| **IV-05(b)** | hierarquia no convite com sessão de outro e-mail | **[Entrar nesta mesa] primário**; [Sair e usar outra conta] secundário — **confirmada pelo dono em 31/12/2026** | — (só UI) |
| DE-01 | exclusão imediata × carência 30 dias | imediata | estado `deletion_scheduled` + cron (muda ADR-0019) |
| DE-02 | conteúdo do mestre que transfere | fica, autoria «Conta excluída» | apagar conteúdo (muda transação/matrix) |
| DE-03 | só-Google: e-mail+EXCLUIR × re-auth Google | e-mail + `EXCLUIR` | fluxo OAuth de re-auth novo |
| DE-04/DE-06 | só export existente; última conta pode sair | adotadas | export da conta / `409 last_account` |
| **DE-05** | canal de contato oficial | **pendente do dono** | texto do e-mail de exclusão e §7 da Política dependem dele |

---

## 9 · Riscos e mitigação

| Risco | Mitigação |
|---|---|
| Conta pré-existente sequestrada por vínculo automático Google | `email_verified=true` do Google prova posse; cadastro pendente não tem dados nem login; `register` nunca emite token de reset; conta verificada por senha mantém a senha (vínculo não a apaga). Risco residual: e-mail tomado antes do cadastro (genérico). |
| Enumeração por tempo/mensagem | `202` uniforme + trabalho comparável; `403 email_not_verified` só após senha; login com dummy hash; `410 link_invalid` e `404 invite_invalid` únicos. |
| Open redirect via `voltar` | regra única + testes (`//evil`, `https://evil`, `/api/...`, `/entrar`, `/`); `voltar` ≤ 512. |
| E-mail em spam / não chega | SPF/DKIM/DMARC (checklist §8.2); «Reenviar» com cooldown; `emailSent:false` visível na lista do GM; `503 mail_unavailable` sem provedor. |
| `503` de provedor/JWKS | login por senha não depende de terceiros; Google/JWKS `503` com mensagem e formulário; e-mail `503` só nas rotas de envio. |
| Reconstrução de 8 tabelas na 014 | padrão provado (`events` 003…013); `foreign_keys=OFF` no runner + `foreign_key_check`; checklist de aplicação sobre banco com dados (`modelo-auth.md` §8). |
| Exclusão deixar dado órfão / FK esquecida | matriz R1–R7 (`modelo-auth.md` §4) + testes nos 4 cenários + falha no meio da transação; `foreign_key_check` nas migrações. |
| Corrida no convite/transferência/exclusão | transações `IMMEDIATE`; `409 membership_changed`/`409 invite_not_pending`; índices únicos parciais. |
| Script do Google bloqueado/CSP | script lazy só nas telas de entrada; falha → mensagem + formulário por senha; CSP testada no e2e (1 request a `accounts.google.com/gsi/client`). |
| Rollback de código com schema 014 | runbook §3: não reverte migração; conferir `schemaVersion`/health antes de insistir. |

---

## 10 · Menu de verificação desta especificação (para U5/U6 e revisão)

- [ ] `contrato-auth.md` §2/§3 conferido contra `ux\08` (AC-107…AC-310) e `ux\13\02\01` §6/§7, `ux\15\09`, `ux\17\08`, `ux\19\08`, `ux\21\08` e os `deltas-para-U4-U5-U6.md`.
- [ ] Toda rota nova valida `Origin` (as escritas) e tem rate limit (tabela §1.1).
- [ ] Respostas uniformes testadas (register/forgot) e `401 invalid_credentials` idêntico nos 3 casos (inexistente, só-Google, senha errada).
- [ ] `user` DTO estendido em todas as respostas de auth; `/api/auth/me` sem `role`.
- [ ] Migração 014 aplicada do zero e sobre 013 com dados; `foreign_key_check` vazio; `schemaVersion: "014-auth-v2.sql"`.
- [ ] Exclusão de conta nos 4 cenários + falha no meio + e-mail com/sem provedor.
- [ ] Convite: uniformidade, duplicado, expirado, reenvio (cooldown/rotação), revogar aceito, legado.
- [ ] Sessão expirada: `401`/4401 → `/entrar?motivo=sessao&voltar=…&perdidos=N`, sem toast, `voltar` malicioso neutralizado.
- [ ] CSP: só as 3 diretivas extras; script do Google só nas telas de entrada; 0 outro domínio externo.
- [ ] Logs: nenhum e-mail/token/senha/link em `flyctl logs` (busca por `@`, `token`, `credential`).
- [ ] Checklist do dono (§8) com itens marcados/confirmados antes do deploy de produção.

---

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\contrato-auth.md` — 27 entradas: payload, resposta, erros, rate limits, 401/`voltar`, deltas.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\modelo-auth.md` — tabelas, SQL da 014, matriz de exclusão, integridade.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0016-google-sign-in-gis.md` · `ADR-0017-recuperacao-senha-email-resend.md` · `ADR-0018-cadastro-ativacao-vinculo.md` · `ADR-0019-exclusao-conta.md` · `ADR-0020-convite-por-email.md` · `ADR-0021-papeis-por-campanha-e-landing.md` · `ADR-0022-conta-membros-e-sessao-expirada.md` · `ADR-0023-dominio-canonico-e-links.md`.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\arquitetura.md` §7 · `contrato-api.md` §1/§6/§7 · `seguranca.md` §1/§3 · `seguranca-pos-correcao.md` · `modelo-dados.md` §4.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\docs\operacao\dominio.md` · `docs\operacao\runbook.md` — DNS/domínio, secrets, deploy, rollback.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux` · `ux\15-auth-account-delete` · `ux\17-invite-email` · `ux\19-landing` · `ux\21-conta-membros` · `ux\08-criterios-aceite.md` — UX e critérios que a spec atende.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\app.js` · `auth.js` · `config.js` · `db.js` · `routes\auth.route.js` · `routes\invites.route.js` · `routes\campaigns.route.js` — base `[V]`.
