# Q3 · Deploy do build pós-Q (Fly) + push da `main` + smoke em produção

- **Card:** t_e4f71098 (Q3) · **Data:** 2026-12-30 · **Repo:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven` (`main`)
- **Escopo:** push do Q1+Q2, CI, deploy Fly do build pós-Q, smoke em produção e este registro. Sem alteração de código.
- **Entrada:** `evidencia\pos-fase-b\correcoes-q1-backend.md`, `evidencia\pos-fase-b\correcoes-q2-frontend.md`, comentário do orquestrador sobre a 1ª execução do CI (e2e 69/70).

## 1 · Pré-deploy (execução real)

| Suite | Comando | Resultado |
|---|---|---|
| `app/server` | `npm test -w server` (Vitest) | **20 arquivos · 111 passed · 0 failed** (4,4 s) |
| `app/web` | `npm test -w web` (Vitest/jsdom) | **13 arquivos · 125 passed · 0 failed** (3,8 s) |
| `app/e2e` | `npm run e2e` (Playwright, 2 projetos × 42) | **84 passed · 0 failed** (3,8 min, Windows local) |

- `git status --short`: apenas `?? .tmp-p3-pyramid/` (pré-existente do P3, não tocado/não commitado).
- `git log --oneline origin/main..main` (o que foi para o push):
  - `f3401f5 test(e2e): regressoes dos achados do beta`
  - `0420dbc fix(web): correcoes dos achados do beta`
- O `fix(server)` do Q1 (`9db5a79`) já estava em `origin/main` (`0a7ec0a`) do push anterior.

## 2 · Push e CI (P2, `ci.yml`)

- **Push fast-forward (sem force):** `0a7ec0a..f3401f5  main -> main`; HEAD = `f3401f59694bfcfb6d9e101bdcf855904b3c240d`.
- **CI run `52715749892`** — https://github.com/VoidMainUser/mestral-rpg-app/actions/runs/52715749892 — **conclusion: success** (headSha `f3401f5`):

| Job | Conclusão | Início (Z) | Fim (Z) |
|---|---|---|---|
| test-web | **success** | 08:53:24 | 08:53:43 |
| test-server | **success** | 08:53:24 | 08:53:41 |
| e2e | **success** (4m8s) | 08:53:23 | 08:57:31 |

- Histórico relevante: run `52704964674` (R) teve e2e 69/70 e run `52706641750` teve falha; a terceira (`52707746562`) já foi verde. A correção do flaky de `05-combate.spec.mjs` (Q2, sem mudar servidor) se confirmou no CI desta run: **e2e verde 84/84**.
- Deploy só foi feito após CI verde (sem deploy cego).

## 3 · Deploy Fly

- Comando: `flyctl deploy --remote-only -a mestral-rpg` (em `app/`, onde está `fly.toml`).
- **Release:** `v6` (complete) · **Imagem:** `mestral-rpg:deployment-01MB32Q0JF6VZ934SPC5CR7PX5` (136 MB) · machine `8745346b67d008` (região `iad`, versão 6) · **health check 1/1 passing**.
- Volume `mestral_data` (1 GB, `vol_v390nyo1k6d887xv`) preservado e anexado à mesma machine; dados em `/data/fase-b` intactos; nenhum segredo listado/impresso/alterado.

### Hash do `sw.js` (antes → depois)

| Momento | `sha1sum` do `/sw.js` | `VERSION` embutido | Release |
|---|---|---|---|
| Antes (prod v5) | `dab41855f65a18dce5f1061bf655fea49590d0fa` | `6fd9f59f922b` | v5 |
| Depois (prod v6) | `827dcc13eccf85946263cb8ca413d17a995c48af` | `5918d715dd99` | v6 |

- O `VERSION` novo (`5918d715dd99`) bate com o build pós-Q2 registrado em `correcoes-q2-frontend.md` — o build pós-Q2 é o que está em produção.

### Curls pós-deploy

- `curl -sI https://mestral-rpg.fly.dev/` → **HTTP 200**, `content-type: text/html; charset=utf-8`, `last-modified: Wed, 30 Dec 2026 08:58:17 GMT`, CSP/headers de segurança presentes.
- `curl -s https://mestral-rpg.fly.dev/api/health` → **HTTP 200**:
  `{"status":"ok","rssMb":89,"wsClients":0,"db":{"ok":true,"readonly":false,"writable":true},"dbBytes":479232,"walBytes":61832,"schemaVersion":"013-death-save-events.sql","lastBackupAt":null}`
  (schema `013-death-save-events.sql`, DB ok/writable).

## 4 · Smoke em produção (Chromium headless, Playwright)

Harness: script Node com `playwright-core` (scratch, fora do repo). Dois contextos novos: **1280×720** desktop e **360×800** mobile (`isMobile+hasTouch`), `https://mestral-rpg.fly.dev/`.

| Verificação | 1280×720 | 360×800 |
|---|---|---|
| `GET /` | HTTP 200 | HTTP 200 |
| URL final (anônimo) | `/entrar` | `/entrar` |
| Título | `Entrar · Mestral RPG` | `Entrar · Mestral RPG` |
| Conteúdo renderizado | form «Entrar na mesa» (E-mail/Senha/Entrar/Trocar senha) | idem |
| SW novo ativo | `activated`, `scope=/`, `controller=true` | idem |
| Cache do shell | `mestral-shell-5918d715dd99` (+ `mestral-meta`) | idem |
| `pageerror` | 0 | 0 |
| `console.error` da aplicação | 0 | 0 |
| Requisições falhas (`requestfailed`) | 0 | 0 |
| Tema sem sessão (BETA-J5-04) | botão muda `data-tema` para `claro` | idem |

- **Console:** o Chromium registra 2 mensagens de rede `Failed to load resource: ... 401` por contexto; são o `GET /api/auth/me` **esperado no boot anônimo** (`AuthContext.jsx` trata `401` como «sem sessão»; 2 carregamentos = 1 inicial + 1 reload do smoke). **Zero erros de aplicação** (`consoleErrorsApp=[]`, `pageErrors=[]`).
- SW: após o reload, `controller=true` e cache novo `mestral-shell-5918d715dd99` → build pós-Q ativo em produção.

## 5 · Não verificado / pendências

- Fluxos autenticados em produção (login real, mesa, combate, offline) não foram exercitados neste smoke: sem credenciais de produção usadas; a cobertura funcional vem do e2e local (84/84), do CI (84/84) e da revalidação Chromium do Q2.
- Instalação PWA (prompt nativo do SO) segue não observável em navegador automatizado (BETA-J5-03) — reteste em dispositivo real pendente.
- Docs de contrato ainda citam «5 sockets/usuário» (`app/docs/fase-b/contrato-api.md:458`, `app/docs/fase-b/arquitetura.md:294`); fora do escopo do Q3 (anotado pelo Q1/Q2), segue para o owner.
- `deploy.yml` (P2) permanece preparado/desligado; o deploy desta rodada foi manual via `flyctl`.

## SOURCES

- `evidencia\pos-fase-b\correcoes-q1-backend.md` → correções de backend/WS do Q1 e status dos achados
- `evidencia\pos-fase-b\correcoes-q2-frontend.md` → correções de frontend/PWA do Q2, regressões e resultados locais
- `evidencia\pos-fase-b\ci-primeira-execucao.md` → histórico da 1ª execução do CI (e2e 69/70)
- `.github/workflows/ci.yml` → jobs test-server, test-web, e2e
- `app\fly.toml`, `app\Dockerfile` → app Fly `mestral-rpg`, volume `mestral_data`, build multi-stage
- `app\web\src\context\AuthContext.jsx`, `app\web\src\pwa.js`, `app\web\sw\sw-template.js` → boot anônimo (401 esperado), registro do SW, cache `mestral-shell-<VERSION>`
