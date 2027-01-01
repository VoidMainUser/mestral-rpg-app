# Guia de desenvolvimento — `app/` (server + web)

> Como instalar, rodar local, testar e buildar o app reconstruído. Todos os comandos conferidos nos `package.json` versionados (citação `arquivo:linha`). Para operar produção, ver `../docs/operacao/runbook.md`; convenções de commit/branch em `../CONTRIBUTING.md`.

## Requisitos

- **Node ≥ 22** (`engines` dos três pacotes: `app/package.json:6-8`, `app/server/package.json:6-8`, `app/web/package.json:6-8`; mesma versão no CI/Dockerfile).
- **npm** (workspaces): `app/` é a raiz (`app/package.json:9-12` declara `server` + `web`) e tem o **único** lockfile do workspace — `app/server` e `app/web` **não** têm `package-lock.json` próprio. Instalar/provar dependências é sempre de `app/` (`docs/operacao/ci.md:29-33` explica o porquê).
- **Playwright/Chromium** só para o e2e (`app/e2e`, pacote separado com lockfile próprio).

## Instalar

```bash
cd app
npm ci            # ou npm install em dev; --ignore-scripts usa o prebuilt do better-sqlite3 (Dockerfile:13)
# e2e (uma vez):
cd e2e && npm ci && npm run e2e:install   # baixa Chromium (app/e2e/package.json:12)
```

## Rodar local

Duas formas (scripts reais em `app/package.json:13-22`):

```bash
cd app
npm run build     # build do web (ícones + Vite + PWA) -> app/web/dist
npm start         # produção local: Fastify serve dist + /api + /ws na :3000
```

Com hot reload (dois terminais):

```bash
npm run dev       # servidor node --watch na :3000 (app/package.json:14)
npm run dev:web   # Vite na :5173 (app/web/package.json:10) com proxy /api e /ws -> :3000
```

O proxy de dev está em `app/web/vite.config.js:6-12` (`/api` → `http://localhost:3000`, `/ws` → `ws://localhost:3000` com `ws:true`; porta 5173). O servidor (`server/src/server.js`) sobe na porta `PORT` (padrão 3000) e serve `app/web/dist` quando existe (`STATIC_DIR`, `server/src/config.js:36`).

Base descartável: aponte `DATA_DIR` para um diretório temporário — o banco nasce em `<DATA_DIR>/mestral.db`, migrações 001–017 aplicadas no boot (`server/src/db.js:18-71`).

## Variáveis de ambiente (servidor)

Lidas em `app/server/src/config.js:28-99` (`loadConfig`). Só as de dia a dia; o restante (retenção/limites) tem defaults seguros e raramente precisa mudar.

| Variável | Padrão | Efeito |
|---|---|---|
| `PORT` | `3000` | Porta HTTP/WS (`config.js:29`) |
| `HOST` | `0.0.0.0` | Bind (`config.js:30`) |
| `NODE_ENV` | `development` | `production` liga cookie Secure e exige `Origin` em escrita (`config.js:31`, `:37`; `app.js:125-139`) |
| `DATA_DIR` | `./data` | Raiz de dados (`config.js:32`) |
| `DB_PATH` | `<DATA_DIR>/mestral.db` | Caminho do SQLite (`config.js:33`); Fly usa `/data/fase-b/mestral.db` (`app/fly.toml:13`) |
| `UPLOADS_DIR` / `BACKUPS_DIR` | `<DATA_DIR>/uploads` · `<DATA_DIR>/backups` | Retratos e backups (`config.js:34-35`) |
| `STATIC_DIR` | `app/web/dist` | Estáticos servidos (`config.js:36`) |
| `COOKIE_SECURE` | derivada (`true` se =`true` ou produção) | Secure no cookie de sessão (`config.js:37`) |
| `SESSION_TTL_DAYS` | `30` | Vida da sessão (`config.js:38`) |
| `LOG_LEVEL` | `info` | `debug\|info\|warn\|error\|silent` (`config.js:68`; `logger.js:1-7`) |
| `CATALOG_DIR` | `app/server/catalog` | Override do snapshot SRD (`catalog.js:52`) |
| `LITESTREAM_ENABLED` / `LITESTREAM_CONFIG` | `false` / `app/litestream.yml` | Replica o DB via Litestream (`scripts/start-runtime.mjs:12-13`) — ver runbook §5.4 |
| `CANONICAL_ORIGIN` | vazio (desligado) | Origem canônica do domínio próprio (`https://mestral-rpg.com.br`): `www` → 301 apex; `/api` e `/ws` nunca redirecionam (`config.js:74-89`; `app.js:233-246`) |
| `GOOGLE_CLIENT_ID` | vazio (Google desligado) | Client ID público do Google GIS (auth v2, ADR-0016); sem ele `providers.google=false` e `POST /api/auth/google` → `503 google_unavailable` (`config.js:94-100`) |
| `GOOGLE_JWKS_URL` | `https://www.googleapis.com/oauth2/v3/certs` | JWKS do Google para validar o ID token (`config.js:95-97`) |
| `RESEND_API_KEY` | vazio (e-mail desligado em produção) | Chave do Resend — **Fly secret** em produção (`config.js:98`) |
| `MAIL_FROM` | vazio (e-mail desligado) | Remetente `Mestral RPG <nao-responda@mestral-rpg.com.br>` — **Fly secret** em produção (`config.js:103`) |
| `MAIL_LINK_BASE` | `CANONICAL_ORIGIN` (ou `http://localhost:3000`) | Base dos links dos e-mails (`config.js:118-133`); sem `CANONICAL_ORIGIN` em produção o provedor desliga com `config_warning` |
| `MAIL_TRANSPORT` / `MAIL_STUB_FILE` | `memory` em dev (ignorado em produção = `resend`) | Stub de e-mail só fora de produção para testes/e2e (`config.js:108-117`) |
| `AUTH_RATE_LIMIT_PER_IP` / `AUTH_LOGIN_RATE_LIMIT_PER_KEY` | `30`/min · `5`/min | Rate limit das rotas públicas de auth e do login por `ip:email` (`config.js:145-155`; override de login só no harness e2e) |

No Windows (bash/git-bash), exporte com `export VAR=valor` antes do `npm start`.

## Testes

```bash
cd app
npm test                  # workspaces: server + web (app/package.json:18)
npm test -w server        # Vitest, app/server/test (app/server/package.json:13)
npm test -w web           # Vitest + jsdom, app/web/test (app/web/package.json:13)
npm run smoke             # health+setup+campanha+WS+rolagem reais (app/scripts/smoke.mjs)
```

Contagem ao vivo em 01/01/2027: **server 35 arquivos · 319/319** e **web 24 arquivos · 241/241** (`npm test -w server` / `npm test -w web`; a contagem web inclui o WIP `aj2-viewport.test.jsx`, 7 testes, no worktree). Modo watch: `test:watch` em `app/server/package.json:14` / `app/web/package.json:14` (ou `npx vitest <arquivo>`). Tradução do catálogo: `node server/scripts/catalog-ptbr.mjs --check` e `npm run lint:i18n -w server` (gate do overlay — `app/server/package.json`).

### E2E (Playwright, `app/e2e/`)

```bash
cd app/e2e
npm run e2e                                   # build + server efêmero + seed + specs (app/e2e/package.json:10)
npm run e2e -- tests/03-mesa.spec.mjs         # um spec
npm run e2e:ui                                # modo interativo (app/e2e/package.json:11)
E2E_SKIP_BUILD=1 npm run e2e                  # reusa app/web/dist existente
E2E_ARTIFACTS=1 CI=true npm run e2e           # traces/screenshots em falha + reporter HTML (como no CI)
```

Detalhes da suíte (servidor efêmero em porta aleatória, `DATA_DIR` temporário, seed determinístico, 2 projetos desktop 1280×720 / mobile 360×800, **18 specs versionados** `01`–`18` — 84 `test()` no código; `19-ajuda-layout.spec.mjs` é de outro card em andamento): `app/e2e/README.md` e `app/e2e/playwright.config.mjs`. No CI é o job `e2e` de `.github/workflows/ci.yml` — reprodução local em `docs/operacao/ci.md:64-73`.

## Build

```bash
cd app
npm run build   # scripts/build.mjs -> npm run build -w web (app/package.json:16; app/scripts/build.mjs:17)
```

O build do web (`app/web/package.json:11`) é `make-icons` + `vite build` + `pwa-build` (gera `sw.js`); saída em `app/web/dist` com sourcemap desligado (`app/web/vite.config.js:13-17`). O servidor é ESM puro (sem compilação). Scripts úteis da raiz: `backup`/`restore` (`app/package.json:20-21`) — ver runbook §5.

## Estrutura de pastas

| Caminho | O quê |
|---|---|
| `app/server/src/` | Fastify 5 + `routes/*.route.js` (20 arquivos, **96 rotas** registradas; +2 de teste do mailer só em `NODE_ENV=test/e2e`), `ws.js`, domínio (`db.js`, `auth.js`, `access.js`, `events.js`, `combat.js`, `sheets.js`, `google-auth.js`, `mailer.js`, `catalog-i18n.js`…) |
| `app/server/migrations/` | 001–017 (SQL aplicado no boot, `db.js:31-46`; 014 = auth v2, 015 = rótulo da rolagem, 016 = Web Push, 017 = UA das sessões) |
| `app/server/catalog/` | Snapshot SRD 5.2.1 versionado (manifest + `srd-5.2.1.json`) + overlay `pt-BR/` (`catalog.pt-BR.json`, `manifest.pt-BR.json`, `glossario.json`, `nomes-canonicos-EN.json`) |
| `app/server/test/` | Vitest do servidor (35 arquivos, 319 testes) |
| `app/web/src/` | React 19 + Vite 8 (telas, contexto, `api.js`, `ws.js`, `outbox.js`, `pwa.js`) |
| `app/web/sw/` + `scripts/` | Service worker (template + build PWA) e ícones |
| `app/web/test/` | Vitest + jsdom do web (24 arquivos, 241 testes) |
| `app/e2e/` | Playwright versionado (helpers + 18 specs `01`–`18`) |
| `app/scripts/` | `build`, `smoke`, `backup`, `restore`, `start-runtime`; server: `catalog-ptbr.mjs`, `i18n-lint.mjs` |
| `app/Dockerfile` · `fly.toml` · `litestream.yml` | Deploy Fly (ver `docs/operacao/runbook.md`) |
| `app/docs/fase-b/` | Arquitetura, contrato, modelo de dados, segurança, deploy (B1) + `auth-v2/` + `traducao-srd/` |

## Convenções

Branch `main` local, commits Conventional Commits em pt-BR (`tipo(escopo): descrição ≤72 chars`), um commit por card com `git add` explícito — tudo em [`../CONTRIBUTING.md`](../CONTRIBUTING.md). Referência de API em [`../docs/api/referencia.md`](../docs/api/referencia.md); operação/CI em [`../docs/operacao/`](../docs/operacao/runbook.md).

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\package.json` · `server\package.json` · `web\package.json` · `e2e\package.json` → engines, workspaces e scripts citados.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\vite.config.js` → porta 5173, proxy `/api`+`/ws`, build/test config.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\config.js` → todas as variáveis do servidor e defaults.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\README.md` · `playwright.config.mjs` → suíte e2e, `E2E_SKIP_BUILD`/`E2E_ARTIFACTS`.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\docs\operacao\ci.md` → reprodução local dos jobs de CI.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\CONTRIBUTING.md` → branch, commits e fluxo de card.
