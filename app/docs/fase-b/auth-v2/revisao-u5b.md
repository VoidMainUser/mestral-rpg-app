# R9b · Re-review curto do FIX-B — confirmar REV10-01…07 (backend auth v2)

- **Card:** R9b (`t_7d99fdd5`; DESTINO `app\docs\fase-b\auth-v2\revisao-u5b.md`) · **Data:** 2026-12-31.
- **HEAD revisado:** `5c611840094a49a14bb1ab214ff28c85187b0ee7` («fix(server): ajustes da revisao R9 (forgot uniforme, stub em prod, google link)») — filho de `7ee0ac9` (R9) / `83f4d61` (U5). `origin/main` = `7ee0ac9` (o FIX-B **não** tem push; commit local apenas). Diff conferido: `git show 5c61184` + leitura dos módulos no HEAD. Todo `arquivo:linha` é desse estado. **Nada foi corrigido** — só este arquivo. `app\web\` (U6, com alterações sujas de outro card) não foi tocado nem lido.
- **Método:** `revisao-u5.md` (REV10) + `evidencia\pos-fase-b\fixb-r9.md` + diff `7ee0ac9..5c61184` (14 arquivos, +594/−70) lido nos pontos dos achados; **`npm test` executado de verdade** (`app\server`, Vitest 5.1.2, Node v22.22.3): **27 arquivos, 154/154 testes, 6,94 s**; **probe próprio** (`app.inject` sobre o app real, `loadConfig`/`openDb`/`buildApp`, script no scratch do agente): tempos e status do `forgot-password`, 2º vínculo Google, `loadConfig` com `production`+stub.

---

## 1 · Veredito do FIX-B

**APROVADO — 7/7 REV10 confirmados CORRIGIDOS (0 abertos, 0 fora de escopo).**

O bloqueador REV10-01 está fechado nos três eixos que o R9 exigiu: status, `Retry-After` **e** custo computacional iguais com e sem conta (probe próprio: 1º POST 202 nos dois lados; 2º POST <60 s **429 `Retry-After: 60` nos dois lados**; medianas ~12,0 ms × ~10,9 ms — antes ~1–2 ms × ~13 ms). REV10-02 está fechado (`NODE_ENV=production` força `resend`; sem chave → `emailEnabled:false`). REV10-03 está fechado (2º vínculo Google → `401 google_token_invalid`, não 500). Os quatro polimentos (contrato emendado, chave por usuário, 3 testes novos, doc do health) conferem no código, nos testes e na documentação. Suíte real fecha **154/154 em 27 arquivos** (era 147 no U5/R9). Nada de regressão observada; a única ressalva residual é a janela pós-restart documentada em Δ4 (ver REV10-01, nota) — aceita no contrato emendado, não bloqueia.

---

## 2 · Por REV10-01…07

### REV10-01 (Bloqueador) — CORRIGIDO

Três partes, todas confirmadas em código **e** por probe próprio:

1. **Custo uniforme:** `await equalizeAuthTiming('forgot-password')` é **incondicional** e fica antes do `202` em todos os caminhos — `app\server\src\routes\auth.route.js:417-420` (era `if (!mail)`). O `register` paga `hashPassword` e o `resend` paga `equalizeAuthTiming` sempre — `auth.route.js:155-158`.
2. **Cooldown uniforme:** `emailCooldownLimiter` (`max:1`, janela 60 s, `ipMax:1`) com chave `sha256Hex(normalizeEmail(email))` — `auth.route.js:119-125`, consumido por `enforceEmailCooldown` em `auth.route.js:129-133` **antes** da transação/store, nos dois lados: no `forgot-password` em `auth.route.js:371-374` e em `registerFlow` (register/resend) em `auth.route.js:145-149`. `emailCooldownSeconds` (`auth_tokens.created_at`) segue como reforço — `auth.route.js:151-153` e `:376-378`. A semântica de `ipMax:1` confere no limiter (`app\server\src\ratelimit.js:55-68`: `key` = hash e `ipKey` = prefixo antes do último `:`, logo bucket por chave e por prefixo — ambos 1/60 s; `consume` só libera quando as duas janelas reabrem, `:61-63`).
3. **Contrato §1.2 emendado:** `app\docs\fase-b\auth-v2\contrato-auth.md:53` agora diz cooldown **uniforme** por `sha256(emailNormalizado)`, consumido antes da transação com ou sem conta, `auth_tokens.created_at` só reforço, e nota de emenda FIX-B/REV10-01. Δ4 reescrito em `implementacao-backend.md` (bucket morre no restart).

**Probe próprio (app real):** `forgot ana@exemplo.com` → 202; `forgot naoexiste@exemplo.com` → 202; 2º POST em <60 s → **429 `Retry-After: 60` nos dois lados** (`{error:'too_many_requests'}` idêntico). Custo (3 amostras, e-mails frescos): existente mediana **12,02 ms** (12,0/11,7/12,7), inexistente **10,92 ms** (12,3/10,5/10,9) — ambos pagam Argon2id; o oráculo de tempo de ~10× sumiu (razão ~1,1×).

**Teste:** `app\server\test\auth-v2.test.js:780` (descreve REV10-01) — 202/202, 429/429 com mesmo `Retry-After`, mediana ≥5 ms e razão <3×; e `:863` (register/resend uniforme + 3/min). O `clock` injetável de teste está em `app\server\src\app.js:180,371` + `app\server\src\routes\auth.route.js:118` e `test\helpers.js:11`.

> **Nota (não é reabertura):** após um restart, o bucket em memória zera e a única barreira é `auth_tokens.created_at` (só para contas) + teto por IP — janela de até 60 s em que o 2º POST de conta com token recente daria 429 e o de e-mail inexistente 202. Está documentado em Δ4/`§1.2` e aceito (instância única, contrato §1.1 já aceita bucket em memória morrer no restart). Se um dia houver multi-instância/multi-Machine, reabrir como desenho (bucket compartilhado ou persistido).

### REV10-02 (Atrito) — CORRIGIDO

Em `NODE_ENV=production` o transporte é **sempre `resend`**; `memory`/`file` são ignorados — `app\server\src\config.js:107-113`. Com `mailTransport='resend'`, `emailEnabled` exige `RESEND_API_KEY` — `config.js:128` (sem chave → `false` → `503 mail_unavailable` nas rotas). Fora de produção o stub segue valendo (teste/e2e).

**Probe próprio:** `loadConfig({NODE_ENV:'production', MAIL_TRANSPORT:'memory', MAIL_FROM, RESEND_API_KEY})` → `{transport:resend, emailEnabled:true}`; `memory`/`file` sem chave → `{resend, false}`; `e2e`+`file` → `{file, true}`; `test`+`memory` → `{memory, true}`.

**Teste:** `app\server\test\mailer.test.js:173` (memory+chave → resend/true; memory/file sem chave → resend/false; e2e+file → file).

### REV10-03 (Atrito) — CORRIGIDO

O `INSERT INTO user_identities` do caminho «e-mail igual» está em `try/catch`: `SQLITE_CONSTRAINT*` vira `GOOGLE_LINK_CONFLICT` — `app\server\src\routes\auth.route.js:523-533`; o handler mapeia para `401 {error:'google_token_invalid'}` + auditoria `auth.google outcome:'link_conflict'` (sem e-mail/segredo) — `auth.route.js:553-562`. A transação faz rollback (nada criado/alterado) e nenhum cookie é emitido.

**Probe próprio:** usuário por senha `ana@exemplo.com` → POST `/api/auth/google` `sub:google-A` → **200** `{created:false, linked:true}`; mesmo e-mail `sub:google-B` → **401** `{"error":"google_token_invalid"}`, sem `Set-Cookie`, `user_identities` = 1 (`google-A`), evento `link_conflict` registrado, log sem o e-mail. (Antes: 500 `internal_error`.)

**Teste:** `app\server\test\auth-v2.test.js:710` (1º vínculo 200, 2º 401 sem cookie, 1 identidade, auditoria, senha antiga segue válida).

### REV10-04 (Polimento) — CORRIGIDO (emenda de contrato)

O contrato §3.15 agora aceita os dois códigos com a regra real do servidor — `app\docs\fase-b\auth-v2\contrato-auth.md:264` («na prática o servidor devolve `transfer_required` quando uma mesa `gm` passou a ter >1 membro e não veio em `transfers`, e `membership_changed` quando veio chave que não é mais `gm` multi») e o catálogo `§5` (`contrato-auth.md:385`) já levava os três à mesma ação de UI. Código inalterado e coerente: `app\server\src\account-delete.js:103-118` (`transfer_required` para `gm` multi sem entrada; `membership_changed` só para chave de `transfers` fora de `gmMultiIds`). Δ12 registrado em `implementacao-backend.md §6`. Sem fingerprint de impacto não há como distinguir «ganhou membro» de «nunca teve» — a emenda é a via correta para um polimento sem impacto de UI.

### REV10-05 (Polimento) — CORRIGIDO

`limitByUser` chaveia só pelo usuário: `` `${request.user.id}:${suffix}` `` — `app\server\src\routes\account.route.js:55-56`, com `UNBOUNDED_IP` mantido nos dois limiters (`account.route.js:40-51`). O teto de IP global segue no `onRequest` do app.

**Teste:** `app\server\test\auth-v2-account-delete.test.js:513` — 5 POSTs de IPs diferentes (`10.5.0.1…5`) → 6º (de `10.5.0.99`) continua **429**.

### REV10-06 (Polimento — testes) — CORRIGIDO (a, b, c)

- **(a) Falha forçada no meio da exclusão:** `app\server\test\auth-v2-account-delete.test.js:539` — trigger temporária `BEFORE DELETE ON memberships WHEN OLD.role='gm'` → `RAISE(ABORT)`; resposta 500 e **rollback completo** (2 usuários, 2 campanhas, 3 memberships, 2 events, 1 sessão, `foreign_key_check` vazio, sessão ainda válida); sem o trigger, a mesma exclusão devolve 200.
- **(b) Idempotência `requestId` do convite:** `app\server\test\auth-v2-invites.test.js:500` — 1º POST `201`; repetido (corpo e header `x-request-id`) → `200` com o mesmo convite, `duplicate:false, emailSent:false`, 1 linha e 1 e-mail no outbox; `requestId` novo com pendente → `200 duplicate:true`; escopo campanha+dono conferido.
- **(c) 3/min por IP de `register/resend`:** `app\server\test\auth-v2.test.js:907` — 3 POSTs 202, 4º **429** com `Retry-After ≥ 1`, outro IP passa.

### REV10-07 (Polimento) — CORRIGIDO (emenda de doc)

`arquitetura-auth.md:176` e `:266`, e `modelo-auth.md:411`, passam a dizer `schemaVersion: "014-auth-v2.sql"` (nome da última migração — formato já existente do health, asserido em `auth-security.test.js`); Δ13 em `implementacao-backend.md`. Runtime intocado, como recomendado. Não restou «`schemaVersion: 14`» na doc (grep conferido).

---

## 3 · HEAD, testes e o que não foi verificado

- **HEAD revisado:** `5c611840094a49a14bb1ab214ff28c85187b0ee7` (FIX-B). `origin/main` = `7ee0ac9ab3516cd9ab46b04cd977cd9cd01ad012` — o FIX-B está **sem push** (ahead 1); o push ff do U9 empurra `5c61184` junto.
- **Testes (execução própria):** `cd app\server && npm test` → **Test Files 27 passed (27) · Tests 154 passed (154)** em 6,94 s (Vitest 5.1.2, Node v22.22.3). +7 casos sobre os 147 do R9, todos verdes; nenhum teste anterior quebrado.
- **Probe próprio executado:** `forgot` 202/202 depois 429/60 nos dois lados, medianas ~12,0 ms × ~10,9 ms; Google 200 → 401 com 1 identidade e auditoria sem e-mail; `loadConfig` prod+stub → `resend` (com chave `true`, sem chave `false`).
- **Não verificado (e por quê):**
  - **Envio real pelo Resend** e **ID token real do GIS** — sem rede/chave daqui (herda o `[NV]` do R9; payload HTTP e verificação RSA seguem cobertos por `fetch`/JWKS falsos nos testes).
  - **`fly secrets`/deploy** — `NODE_ENV=production` só exercitado via `loadConfig`.
  - **E2E / `app\web`** — fora do escopo: nenhuma forma de resposta mudou (`401 google_token_invalid` já era tratado pela UI; `202`/`429` idênticos ao contrato); a UI do U6 está suja na árvore de outro card e não foi tocada.
  - **Multi-processo/multi-Machine** — o bucket de cooldown é em memória por processo (aceito e documentado em Δ4/§1.2; instância única).

---

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\revisao-u5.md` — REV10-01…07 (origem).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixb-r9.md` — evidência do FIX-B (7/7, probes do autor).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\auth.route.js` — `emailCooldownLimiter`/`enforceEmailCooldown` (:114-133), `registerFlow` (:145-158), `forgot-password` (:371-420), Google `link_conflict` (:520-562).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\config.js` — transporte sempre `resend` em produção (:103-128).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\account.route.js` — `limitByUser` por usuário (:53-60).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\account-delete.js` — `transfer_required`/`membership_changed` (:103-118).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\ratelimit.js` — semântica `consume`/`ipMax` (:55-68).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\{auth-v2,auth-v2-account-delete,auth-v2-invites,mailer}.test.js` — casos REV10-01…07 verdes na suíte real 154/154.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\{contrato-auth.md:53,264,385·arquitetura-auth.md:176,266·modelo-auth.md:411·implementacao-backend.md §6 Δ12/Δ13}` — emendas de contrato/doc.
