# U9 · Deploy do auth v2 no domínio próprio — CI, Fly, smoke em produção e docs

- **Card:** `t_002d4b57` (U9) · **Data:** 2026-12-31 (BRT, madrugada) · **Repo:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven` (`main`, origin `VoidMainUser/mestral-rpg-app`)
- **Escopo:** pré-deploy (testes reais), push `main` (ff), CI, deploy Fly (`mestral-rpg`), smoke leve em produção (`https://mestral-rpg.com.br`), docs/runbook e este registro. **Original somente leitura** (não tocado); sem `kanban_create`.
- **Entrada:** handoffs de FIX-S (`c933ae7`), R11, FIX-W1 (`ef86f0e`), FIX-W2 (`84f211d`), FIX-SUI (`1137d43`), R12 (`0e95dc3`); autorização do orchestrator (comment de 03:33 BRT) depois do bloqueio por U8 REPROVADO.
- **Estado anterior (prod):** release **v10** (imagem `deployment-01MB477NW93S91Y2Y1XR5RKEBV`), banco `schemaVersion 013-death-save-events.sql`, `/api/auth/status` = `{"setupRequired":false}` (sem `providers`), CSP `script-src 'self'` sem Google.

## 1 · Pré-deploy (execução real)

| Suíte | Comando | Resultado |
|---|---|---|
| `app/server` (HEAD `0e95dc3`) | `cd app/server && npm test` | **29 arquivos · 176 passed** (29,25 s) |
| `app/web` (HEAD `0e95dc3`) | `cd app/web && npm test` | **18 arquivos · 184 passed** (7,87 s) |
| `app/e2e` (HEAD `0e95dc3`) | `cd app/e2e && npm run e2e` (build + servidor efêmero + 2 projetos) | **139 passed · 1 failed** (140 testes, 10,8 min) — falha `01-acesso.spec.mjs:29` mobile «login com senha errada»: o 429 «Muitas tentativas. Aguarde 6 s…» do **login 5/min por ip+e-mail** (FIX-S/SA-02) em vez de «E-mail ou senha não conferem» |
| `app/e2e` specs 09–14 × 2 projetos | `E2E_SKIP_BUILD=1 npx playwright test tests/09-auth-v2 ... tests/14-convite-email` | **51 passed · 1 flaky · 0 failed** (09 teste «cadastro de e-mail que já tem conta é uniforme» passa no retry; 9,2 min) |
| `app/e2e` spec 01 mobile isolada | `E2E_SKIP_BUILD=1 npx playwright test tests/01-acesso.spec.mjs --project=mobile-360x800` | **8 passed** (18,9 s) → confirma que a falha era ordem/volume de logins (flake), não regressão de UI |

### 1.1 Flake `01-acesso` — causa e correção mínima

- **Causa:** `loginLimiter = createFixedWindowLimiter({ windowMs: 60000, max: 5 })` por `ip:e-mail` (`app/server/src/routes/auth.route.js:137,331-338`, FIX-S/SA-02). Na suíte serial `workers:1` (desktop → mobile), outro spec (12/13/14) faz 5+ logins do `gm@e2e.local` em <60 s; o mobile `01-acesso` test 3 recebe `429` e a UI mostra a mensagem de «Muitas tentativas» — o retry não espera o `Retry-After` (6 s) e falha de novo. O harness já subia o bucket por IP (`AUTH_RATE_LIMIT_PER_IP=100000`, `app/e2e/helpers/supervisor.mjs:22`) mas não o do login.
- **Correção (commit `2d8fca8`):** `AUTH_LOGIN_RATE_LIMIT_PER_KEY` em `app/server/src/config.js` (`positiveOr(..., 5)` — **default produção continua 5**), consumido em `auth.route.js:137-142`, e `supervisor.mjs` sobe para `100000` no e2e. Testes novos em `test/fix-u8-seguranca.test.js`: 5 tentativas do mesmo ip+e-mail → 6ª `429` + `Retry-After`, outro IP passa; override eleva o limite e o default segue 5. **Sem mudança de comportamento em produção.**
- **Verificação depois do fix:** `app/server` **29 arquivos · 178 passed**; e2e completo local **140 passed · 0 failed · 0 flaky** (10,8 min).

## 2 · Push + CI

- **Push 1 (fast-forward, sem force):** `7ee0ac9..0e95dc3  main -> main` — 16 commits (spec `b2caa99`..R12 `0e95dc3`; inclui FIX-S `c933ae7`, R11 `5876642`, FIX-W1 `ef86f0e`, FIX-W2 `84f211d`, FIX-SUI `1137d43`, R12 `0e95dc3`).
  - **CI run `52920663976`** (https://github.com/VoidMainUser/mestral-rpg-app/actions/runs/52920663976, head `0e95dc3`) — **failure**: `test-server` success (07:05:29→07:05:54Z), `test-web` success (07:05:29→07:05:50Z), **`e2e` failure** (07:05:28→07:16:54Z, **139 passed · 1 failed**, mesmo `01-acesso` mobile — 429 do login). **Deploy não foi feito com CI vermelho.**
- **Push 2 — fix do harness (`2d8fca8`):** `0e95dc3..2d8fca8`; **CI run `52922521081`** (head `2d8fca8`) — **success**: `test-server` success (07:19:45→07:20:05Z, **178 passed**), `test-web` success (07:19:47→07:20:07Z, **18 arquivos · 184 passed** + build), `e2e` success (07:19:54→07:31:15Z, **140 passed**, 10,6 min).
- **Push 3 — CSP do GIS (`770104f`):** `2d8fca8..770104f`; **CI run `52925320123`** (head `770104f`) — **success**: `test-server` success (07:41:35→07:41:53Z, **179 passed**), `test-web` success (07:41:36→07:41:57Z, **184 passed**), `e2e` success (07:41:36→07:52:43Z, **140 passed**, 10,6 min).

| Run CI | Head | test-server | test-web | e2e | Deploy? |
|---|---|---|---|---|---|
| [52920663976](https://github.com/VoidMainUser/mestral-rpg-app/actions/runs/52920663976) | `0e95dc3` | success (176) | success (184) | **failure** (139/140) | **não** |
| [52922521081](https://github.com/VoidMainUser/mestral-rpg-app/actions/runs/52922521081) | `2d8fca8` | success (178) | success (184) | success (140/140) | sim → v11 |
| [52925320123](https://github.com/VoidMainUser/mestral-rpg-app/actions/runs/52925320123) | `770104f` | success (179) | success (184) | success (140/140) | sim → v12 |

## 3 · Deploy Fly

- Comando: `cd app && flyctl deploy --remote-only -a mestral-rpg` (contexto de build `app/`).
- **Release v11** (smoke intermediário): imagem `registry.fly.io/mestral-rpg:deployment-01MB5G6788476DM3VARYWAAYN4` (136 MB), machine `8745346b67d008`.
- **Release v12 (ATUAL, final):** imagem `registry.fly.io/mestral-rpg:deployment-01MB5HFN4ZR8KY0WAZ4CDEPAFZ` · machine `8745346b67d008` (região `iad`, VERSION 12) · **checks: 1 total, 1 passing** · `flyctl releases` v12 `complete`.
- **Preservados:** volume `mestral_data` (1 GB, `vol_v390nyo1k6d887xv`, `created`, anexado à mesma machine); secrets só nomes (`flyctl secrets list`): `MAIL_FROM` (Deployed), `RESEND_API_KEY` (Deployed) — valores nunca impressos; `[env]` de `app/fly.toml` inclui `GOOGLE_CLIENT_ID=971150384877-2gpum1mlom3od9tbui7shmehr3dav8r0.apps.googleusercontent.com` (público; U5 já o tinha no `fly.toml`, sem alteração neste card) e `CANONICAL_ORIGIN=https://mestral-rpg.com.br`.
- **Migração 014 aplicada no boot:** `/api/health` passou a reportar `schemaVersion: "014-auth-v2.sql"` (antes `013-death-save-events.sql`); `db.ok=true`, `readonly=false`, `writable=true`.
- **Logs pós-deploy:** `flyctl logs` sem `startup_failed`/`request_error`/`config_warning` (só linhas `request` 200/301/304 e `/api/health`).

### 3.1 Hash do `sw.js` (antes → depois)

| Momento | `sha1sum` de `/sw.js` | `VERSION` embutido | Release |
|---|---|---|---|
| Antes (prod v10) | `e987ac8fc4b7bf5bef51cc8d4200758007f8c314` | `cc0e70c24ecc` | v10 |
| Depois (prod v12) | `489ba018e84ea0edc60db76da4962804e1b8dd9f` | `716d77e3e365` | v11 e v12 |

- `716d77e3e365` é o mesmo `VERSION` do build local do `app/web/dist` usado no e2e (`app/e2e` e prod v11/v12 compartilham o mesmo build); o v12 só mudou servidor/CSP — SW idêntico ao v11.

## 4 · Smoke em produção (real, leve)

### 4.1 Curls e HTTP

| Verificação | Resultado (v12) |
|---|---|
| `GET https://mestral-rpg.com.br/api/auth/status` | **200** `{"setupRequired":false,"providers":{"google":true,"email":true}}` |
| `GET /api/health` | **200** `{"status":"ok","rssMb":85,"wsClients":0,"db":{"ok":true,"readonly":false,"writable":true},"dbBytes":561152,"walBytes":65952,"schemaVersion":"014-auth-v2.sql","lastBackupAt":null}` |
| `GET https://mestral-rpg.com.br` | **200** (CSP com `gsi/client`, `gsi/style` + hash, `gsi/` em connect/frame e `form-action 'self'`; HSTS) |
| `GET https://www.mestral-rpg.com.br` | **301** → `https://mestral-rpg.com.br/` |
| `GET https://www.mestral-rpg.com.br/entrar?x=1` | **301** → `https://mestral-rpg.com.br/entrar?x=1` (caminho/query preservados) |
| `GET https://mestral-rpg.fly.dev` | **200** |
| `GET /entrar` (GET) | **200** |
| `GET /config.json` | `{"googleClientId":"971150384877-2gpum1mlom3od9tbui7shmehr3dav8r0.apps.googleusercontent.com"}` |
| `POST /api/auth/forgot-password` e-mail **inexistente** (`nao-existe-u9-smoke@mestral-rpg.com.br`), `Origin: https://mestral-rpg.com.br` | **202** `{"status":"link_sent"}` (resposta uniforme; nenhum e-mail de teste foi pedido/entregue) |
| `POST /api/auth/forgot-password` **sem** `Origin` | **403** `{"error":"forbidden"}` (checagem de Origin ativa em prod) |
| `GET /api/auth/reset-password/<43×a>/verify` | **200** `{"valido":false,"motivo":"invalido"}` |
| `GET /api/auth/reset-password/invalido/verify` | **200** `{"valido":false,"motivo":"invalido"}` |
| `POST /api/auth/register` | **não executado** — nenhuma conta de teste criada em prod (resíduo: zero) |

### 4.2 Chromium headless (Playwright, harness em scratch, fora do repo)

4 combos: temas **escuro** (padrão) e **claro** (`localStorage['mestral.tema']='claro'`) × **1280×720** e **360×800**. Scripts: `smoke-prod-auth.mjs` (landing, entrar, reset, setup) e `smoke-prod-auth-2.mjs` (criar-conta, clique no Google/GIS, respostas 4xx). Rodei antes (v11) e depois (v12) do fix de CSP.

| Verificação | 1280×720 escuro | 360×800 escuro | 1280×720 claro | 360×800 claro |
|---|---|---|---|---|
| `GET /` (deslogado) | 200, `<h1>Mestral RPG</h1>` (título «Mestral RPG — sua mesa de D&D 5e 2024 ao vivo») | idem | idem (`data-tema="claro"`) | idem |
| Landing: CTAs | 2× «Criar conta», 2× «Entrar», «Privacidade» e «Termos» 1× | idem | idem | idem |
| Overflow horizontal (landing/entrar/criar-conta) | não | não | não | não |
| `GET /entrar` | 200, heading «Entrar na mesa», botão «Continuar com o Google» 1×, campos E-mail/Senha | idem | idem | idem |
| `GET /criar-conta` (rota real do cadastro) | 200, heading «Criar conta», botão Google 1× | idem | idem | idem |
| `/redefinir-senha?token=invalido` | «Este link não vale mais» (1×), **0** campo de senha | idem | idem | idem |
| `/redefinir-senha?token=<43×a>` (vai ao GET verify) | «Este link não vale mais», **0** campo de senha | idem | idem | idem |
| `/setup` (setupRequired=false) | redirect → `/entrar` («Entrar na mesa») | idem | idem | idem |
| Clique «Continuar com o Google» → script GIS | **200** `https://accounts.google.com/gsi/client`; `window.google.accounts.id` carregado | idem | idem | idem |
| **Erros de CSP no console** | **0** (após v12; ver §4.3) | **0** | **0** | **0** |
| `pageerror` | 0 | 0 | 0 | 0 |
| Respostas 4xx/5xx da app | só `401 /api/auth/me` (boot anônimo esperado) | idem | idem | idem |
| Console (fora 401 de boot e avisos do GIS sem conta) | «Provider's accounts list is empty» / `GSI_LOGGER FedCM get() rejects` — sem conta Google no headless; **não é erro de CSP/app** | idem | idem | idem |

- **`/cadastrar`**: não é rota do app (200 com a tela «Página não encontrada»); a rota de cadastro é **`/criar-conta`** (a mesma que o e2e e a landing usam). Registrado para não confundir com falha.

### 4.3 Achado do smoke e correção (CSP do GIS) — commit `770104f`

- **Observado no v11:** ao clicar em «Continuar com o Google», o próprio GIS injeta um `<style>` inline e o Chromium bloqueava:
  `Applying inline style violates the following Content Security Policy directive 'style-src 'self' https://accounts.google.com/gsi/style' … requires … a hash ('sha256-88QphsXJQwxKP9xXR175ZSMzpaq6Swzj9u3QQ+G2Wig=') …` — 1 erro de CSP por combo (4/4). O script `gsi/client` carregava 200 e `initialize/prompt` rodavam, mas a violação ficava no console.
- **Correção:** em `app/server/src/app.js` (header CSP) o `style-src` ganhou **apenas** o hash reportado pelo browser: `style-src 'self' https://accounts.google.com/gsi/style 'sha256-88QphsXJQwxKP9xXR175ZSMzpaq6Swzj9u3QQ+G2Wig='` — **sem `unsafe-inline`/`unsafe-eval`**. Teste novo em `test/fix-u8-seguranca.test.js` (U9) garante o hash e a ausência de `unsafe-inline`. Comentário no código avisa: se o Google mudar o CSS do GIS, o bloco é bloqueado de novo (reextrair o hash do console).
- **Verificado no v12:** 4/4 combos com **0 erro de CSP**; `window.google.accounts.id` carregado; script `gsi/client` 200.
- **Residual honesto:** o fluxo **real** de sign-in (popup com conta Google) não foi concluído — headless não tem conta; a validação com conta real fica para o dono (§6).

## 5 · Commits do card

| Commit | Assunto | Conteúdo |
|---|---|---|
| `2d8fca8` | `fix(e2e): limite de login por ip+e-mail configuravel no harness (flake 01-acesso)` | `config.js`, `auth.route.js`, `test/fix-u8-seguranca.test.js` (+2 testes), `e2e/helpers/supervisor.mjs` (default 5 preservado) |
| `770104f` | `fix(server): CSP libera o style inline do GIS (hash observado no smoke em prod)` | `app.js` (CSP), `test/fix-u8-seguranca.test.js` (+1 teste) |
| `docs(deploy)` | `docs(deploy): auth v2 no ar no dominio proprio` (este arquivo + `docs/operacao/runbook.md`) | evidência, runbook §6/§6.1 |

- Push final: `main` em `770104f` + commit de docs (ff). `git status --short` limpo ao final.

## 6 · Não verificado / pendências do dono

- **Fluxo Google com conta real** (popup do GIS, ID token real, vinculação/criação de conta, reautenticação) — só o dono pode concluir; aqui só provamos carga do script, inicialização e ausência de erro de CSP.
- **Entrega real de e-mail (Resend)**: `RESEND_API_KEY`/`MAIL_FROM` estão como secrets Deployed e `providers.email=true`; o `forgot` de e-mail inexistente respondeu 202 uniforme e nada foi enviado. Cadastro/convite/confirmação com e-mail real + domínio `Verified` no Resend e DNS (`docs/operacao/dominio.md` §7) ficam para o dono.
- **Conta de teste em prod:** não criada (zero resíduo).
- **Registro/login com sessão real em prod** (mesa, combate, offline/PWA) fora deste smoke.
- **Hash CSP do GIS:** se o Google alterar o CSS inline do GIS, o console volta a mostrar violação de `style-src` — reextrair o hash do console e atualizar `app/server/src/app.js` (runbook §6.1).
- **`/api/health` `lastBackupAt: null`** e backup externo seguem como antes (fora do escopo).

## SOURCES

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\fly.toml` — `GOOGLE_CLIENT_ID` público, `CANONICAL_ORIGIN`, volume, healthcheck.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\app.js` — CSP (hash do GIS) e checagem de Origin.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\config.js` — `authLoginRateLimitPerKey`, envs do auth (`GOOGLE_CLIENT_ID`, `RESEND_API_KEY`, `MAIL_FROM`, `MAIL_LINK_BASE`).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\auth.route.js` — `loginLimiter` (5/min ip+e-mail), `forgot-password`, `reset-password/:token/verify`, `/api/auth/status`.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\helpers\supervisor.mjs` — `AUTH_RATE_LIMIT_PER_IP` e `AUTH_LOGIN_RATE_LIMIT_PER_KEY` no harness e2e.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\docs\operacao\runbook.md` — §6 (secrets/envs do auth) e §6.1 (consoles Google/Resend, links de e-mail, mailer stub só em teste).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\docs\operacao\dominio.md` §7 — DNS de e-mail (Resend) e Google Cloud.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\seguranca-auth.md` · `seguranca-auth-fixs.md` · `seguranca-auth-ui.md` — bloqueadores U8 (SA-01/SA3-01 corrigidos em `c933ae7`, R11 APROVADO) e UI (R12 7/7 APROVADO).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\deploy-q.md` — formato do registro de deploy anterior (v6).
- Scratch do smoke (fora do repo): `C:\Users\jonna\AppData\Local\hermes\profiles\technical-architect\cache\scratch\smoke-prod-auth.mjs` · `smoke-prod-auth-2.mjs` · `smoke-prod-auth.json` · `smoke-prod-auth-2.json`.
