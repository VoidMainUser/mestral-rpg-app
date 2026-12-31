# Evidência — FIX-W1 · `GET` de verificação do token de redefinição (sem consumo) — fecha U7-A1 / AX-29

**Card:** FIX-W1 (`t_dd763e92`) · **Data:** 2026-12-31
**Origem do achado:** R10b (`app\docs\fase-b\auth-v2\revisao-u6b.md`, commit `fcbcd6b`) — **U7-A1 (P0)** em aberto: `/redefinir-senha` com token expirado/usado **em outro aparelho** abria o formulário (o `410` só aparecia ao enviar); a régua **AX-29** exige **nenhum campo de senha** nos três modos ruins; `contrato-auth.md §3.12` não tinha endpoint de verificação.
**HEAD de partida:** `c933ae7` (FIX-S, working tree limpo; pai `t_2ec102a2` done).
**DESTINO editado:** `app\server\src\routes\auth.route.js`, `app\server\src\auth-tokens.js`, `app\server\test\fix-w1-reset-verify.test.js` (novo), `app\server\test\contrato-rotas.test.js`, `app\docs\fase-b\auth-v2\{contrato-auth.md (§1.1, §2.1, §3.12.1), implementacao-backend.md}`, `evidencia\pos-fase-b\fixw1-u7a1.md` (este arquivo).
**Não tocado:** `app\web\` (FIX-W2 vem depois), `app\e2e\`, original (somente leitura; `web\` do original nunca lido), migrações, `fly.toml`; sem `kanban_create`; **sem push**.

## 1 · Endpoint (contrato §3.12.1)

**`GET /api/auth/reset-password/:token/verify`** — pública, leitura, **sem consumo**.

| Situação | HTTP | Corpo |
|---|---|---|
| token `password_reset` aberto e dentro da validade | `200` | `{ "valido": true }` |
| formato inválido (lixo), inexistente, revogado ou de outro `purpose` (`email_verify`) | `200` | `{ "valido": false, "motivo": "invalido" }` |
| `expires_at <= agora` | `200` | `{ "valido": false, "motivo": "expirado" }` |
| `used_at` preenchido | `200` | `{ "valido": false, "motivo": "usado" }` |
| > 20 req/min por IP **ou** > 20 req/min pelo mesmo token | `429` | `{ "error": "too_many_requests" }` + `Retry-After` (s) |

- **Uniforme:** sempre `200` com `valido`/`motivo`; **nunca** 400/403/404/410; **nunca** dado de conta (e-mail, nome, id) — o `motivo` vem só do próprio token apresentado.
- **Sem consumo:** só `SELECT` (`inspectAuthToken` em `src\auth-tokens.js`); não marca `used_at`, não revoga, não altera linha. O mesmo token continua utilizável no `POST /api/auth/reset-password` depois de qualquer número de `GET`s (comprovado em teste).
- **Hash:** compara `sha256(token)` hex com `auth_tokens.token_hash` e `purpose = 'password_reset'` (o mesmo hash do `POST`).
- **Formato:** `base64url` de 32 bytes = **43 chars** `/^[A-Za-z0-9_-]{43}$/` (`isWellFormedAuthToken`); lixo → `invalido` sem tocar o banco.
- **Ordem de decisão:** formato → existência → `used_at` (`usado`) → `revoked_at` (`invalido`) → `expires_at` (`expirado`) → `valido: true`.
- **Rate limit próprio:** `20/min` por IP (`<ip>:reset-password-verify`) + `20/min` por token (`<sha256(token)>:reset-password-verify-token`; nunca o token em claro). Buckets próprios — **não** consome o bucket de auth de 30/min (que é só das escritas). `fixedWindow` em memória (morre no restart, aceito).
- **Sem `Origin`:** é leitura (`isOriginAllowed` é regra de escrita); `Cache-Control: no-store` já vem do hook `/api/*`.
- **Auditoria:** `auth.reset_verify` (`outcome = valido|invalido|expirado|usado`, `user_id: null`, `request_id`) — **nunca** token, link ou hash (teste com logger espião confirma).
- **Rotas:** 88 rotas Fastify agora (`contrato-rotas.test.js` atualizado: 87 → 88, `GET /api/auth/reset-password/:token/verify`).

## 2 · Forma exata para o FIX-W2 (frontend, `/redefinir-senha`)

1. Chamar na **montagem** (token de `?token=`): `GET /api/auth/reset-password/<token>/verify` (sem corpo, sem query, `credentials: 'same-origin'`).
2. `200 { valido: true }` → mostrar o formulário de senha.
3. `200 { valido: false, motivo }` (qualquer `motivo`: `invalido` | `expirado` | `usado`) → tela «Este link não vale mais» **sem nenhum campo de senha** + link para pedir um novo (`/esqueci-senha`). Não é necessário ramificar por `motivo` (pode exibir texto genérico; `usado`/`expirado`/`invalido` são só auditoria/telemetria).
4. `429` → tratar como erro/limite («muitas tentativas, aguarde…», respeitando `Retry-After`), **não** abrir o formulário.
5. Erro de rede/timeout (`comTeto`, 10 s) → estado de erro com [Tentar de novo]; **não** abrir o formulário às cegas.
6. Lixo de formato continua sendo rejeitado no cliente antes da chamada (já feito no FIX-U6).
7. **Não** há cookie/sessão envolvida; a resposta não traz nenhum dado de conta.

## 3 · Verificações executadas (reais, nesta máquina)

- **Suíte completa:** `cd app\server && npm test` → **29 arquivos, 176/176 testes passaram** (Vitest 5.1.2, 8,39 s; era 28/171 no HEAD `c933ae7`).
  - Novo `test\fix-w1-reset-verify.test.js` (5 casos): válido → `valido:true` e GET não consome (POST depois 200 `password_changed`); usado → `usado` (POST 410 mantido); expirado → `expirado`; revogado → `invalido`; token `email_verify` → `invalido`; 6 entradas de lixo/formato inválido → `invalido` (200); rate limit 20/min por IP → 21º `429` + `Retry-After`; 20/min por token (IPs distintos) → 21º `429`; outro IP + outro token liberado; logger espião sem token; fluxo real `forgot-password` → link do e-mail → GET `valido:true` → POST reset → GET `usado`.
  - `test\contrato-rotas.test.js`: lista do contrato 87 → **88** rotas (nova entrada `['GET', '/api/auth/reset-password/:token/verify']`).
- **Não verificado (`[NV]`):** `app\web` e `app\e2e` (FIX-W2); browser real (o endpoint foi exercitado por `app.inject`); produção/Fly (U9).

## 4 · Exercício manual do contrato (shape real)

- `GET /api/auth/reset-password/<token aberto>/verify` → `200 {"valido":true}`; `used_at` segue `NULL` no banco.
- `GET /api/auth/reset-password/lixo/verify` → `200 {"valido":false,"motivo":"invalido"}`.
- `GET /api/auth/reset-password/<token_expirado>/verify` → `200 {"valido":false,"motivo":"expirado"}`.
- `GET /api/auth/reset-password/<token_usado>/verify` → `200 {"valido":false,"motivo":"usado"}`.
- 21º `GET` do mesmo IP em <60 s → `429 {"error":"too_many_requests"}` + `Retry-After`.

## 5 · Arquivos

- `app\server\src\auth-tokens.js` — `AUTH_TOKEN_FORMAT`, `isWellFormedAuthToken`, `inspectAuthToken` (só `SELECT`).
- `app\server\src\routes\auth.route.js` — rota `GET /api/auth/reset-password/:token/verify`, limitadores `resetVerifyLimiter`/`resetVerifyTokenLimiter`, auditoria `auth.reset_verify`.
- `app\server\test\fix-w1-reset-verify.test.js` (novo) e `app\server\test\contrato-rotas.test.js`.
- `app\docs\fase-b\auth-v2\contrato-auth.md` — §1.1 (limites), §2.1 (A17), §3.12.1 (contrato do endpoint).
- `app\docs\fase-b\auth-v2\implementacao-backend.md` — mapa endpoint → arquivo, `src\auth-tokens.js`, limites.
- `evidencia\pos-fase-b\fixw1-u7a1.md` (este).
