# Deploy Fly.io — projeto novo no app `mestral-rpg` (mesmo nome do antigo) + verificação em produção

- **Card:** BFly · **Executado em:** 2026-12-29 21:50–22:05 (America/Sao_Paulo, UTC-03:00) · **Workspace:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven`
- **Autorização do dono:** o projeto novo é deployado no Fly.io **no mesmo app do antigo** (`mestral-rpg`), região `iad`, mesmo volume `mestral_data` (decisão registrada em `decisoes/ADR-0015-deploy-github-fly.md` e insumo em `app/docs/fase-b/deploy-fly.md`).
- **Escopo alterado:** apenas configurações de deploy em `app/` (`fly.toml`, `Dockerfile`, `.dockerignore`, `litestream.yml`), esta evidência e capturas; e os recursos Fly do app `mestral-rpg` (novo release `v3` sobre a mesma Machine e o mesmo volume). O original `C:\Users\jonna\Documents\mestral-rpg-app` foi lido só em `fly.toml`, `Dockerfile`, `.dockerignore`, `litestream.yml` — **nada de `web\` do original**.
- **Segredos:** nenhum valor lido ou impresso. `flyctl secrets list -a mestral-rpg` estava **vazio antes e depois**; nenhum `flyctl secrets set` foi necessário (ver §2.3).

---

## 1 · Reconhecimento — estado do app e do volume ANTES do deploy

| Item | Resultado | Fonte (comando) |
|---|---|---|
| `flyctl` | `flyctl.exe v0.5.38 windows/amd64`; autenticado como `deus.inflames@gmail.com` | `flyctl version` · `flyctl auth whoami` |
| App | `mestral-rpg`, org `personal`, hostname `mestral-rpg.fly.dev` | `flyctl apps list` |
| Status aparente | `suspended` na listagem **apenas porque a Machine estava parada** (`auto_stop_machines = "stop"`); depois do primeiro acesso a listagem passou a `deployed` | `flyctl apps list` |
| Machine | `8745346b67d008` (`twilight-wave-5374`), região `iad`, `shared-cpu-1x` / 512 MB, versão 2, **stopped** antes do deploy | `flyctl status -a mestral-rpg` · `flyctl machine list --json` |
| Imagem anterior | `mestral-rpg:deployment-01MAZMW6MM84Q9R0N8X00M9SAT` (release `v2`, 23h55m antes) | `flyctl status` · `flyctl releases` |
| Releases | `v1` (27/12/2026 04:57Z, original), `v2` (29/12/2026 ~01:00Z, original) — ambos `complete` | `flyctl releases -a mestral-rpg` |
| Volume | `mestral_data` — `vol_v390nyo1k6d887xv`, 1 GB, `iad`, encrypted, anexado à Machine `8745346b67d008` | `flyctl volumes list -a mestral-rpg` |
| Segredos | **nenhum** (`secrets list` vazio) | `flyctl secrets list -a mestral-rpg` |
| Config da Machine anterior | env `NODE_ENV=production PORT=3000 DATA_DIR=/data COOKIE_SECURE=true LOG_LEVEL=info`; mount `/data` → `mestral_data`; service `internal_port 3000`, `force_https`, `auto_stop_machines=stop`, `auto_start_machines=true`, `min_machines_running=0`; check HTTP GET `/api/health` (30s/5s/10s); guest `shared-cpu-1x / 512mb` | `flyctl machine list --json` |
| App antigo em execução | `GET /` 200 HTML; `GET /api/health` 200 com `schemaVersion: "012-password-resets.sql"`, `dbBytes: 352256`; `GET /api/catalog/license` 200 (prova de que o volume tinha o DB antigo `012` em `/data/mestral.db`) | `curl` em `https://mestral-rpg.fly.dev` |
| Faturamento | Org `personal`: `Developer Plan`, **Billing status: Current**, cartão em arquivo, uso do mês `$0.13`, alerta de gasto `$5.00` (não atingido) | `flyctl billing -o personal` |
| Logs anteriores | Desligamento gracioso do app antigo (`shutdown_complete`, `code: 0`) por autostop em 29/12 20:14 BRT | `flyctl logs -a mestral-rpg --no-tail` |

> Nota de leitura: `mestral-rpg.fly.dev` já respondia (auto-start ao primeiro request) e o app antigo rodava com o schema `012-password-resets.sql` sobre `/data/mestral.db`. O volume **não** foi apagado nem recriado.

---

## 2 · Configurações do projeto novo (em `app/`)

| Arquivo | Conteúdo/Decisão |
|---|---|
| `app/fly.toml` | `app = "mestral-rpg"`, `primary_region = "iad"`, `[build] dockerfile = "Dockerfile"`, `[mounts]` `mestral_data → /data`, `[http_service]` `internal_port = 3000`, `force_https = true`, `auto_stop_machines = "stop"`, `auto_start_machines = true`, `min_machines_running = 0`, check HTTP GET `/api/health` (30s/5s/10s), `[[vm]]` `shared-cpu-1x` / `512mb`. Env: `NODE_ENV=production`, `PORT=3000`, `DATA_DIR=/data`, `COOKIE_SECURE=true`, `LOG_LEVEL=info` + **`DB_PATH=/data/fase-b/mestral.db`**, **`UPLOADS_DIR=/data/fase-b/uploads`**, **`BACKUPS_DIR=/data/fase-b/backups`**. |
| `app/Dockerfile` | Multi-stage `node:22-bookworm-slim` (build) → `node:22-bookworm-slim` (runtime) + estágio `litestream` (v0.5.21, SHA-256 fixo, igual ao original). `build`: copia os 3 `package.json` (npm workspaces) + `package-lock.json`, `npm ci --ignore-scripts` (prebuilt N-API do `better-sqlite3`), copia `scripts/ server/ web/`, `npm run build` (Vite + `make-icons` + `pwa-build`). `runtime`: `npm ci --omit=dev --ignore-scripts`, `gosu`, cópia seletiva de `server/src`, `server/catalog`, `server/migrations`, `scripts/`, `litestream.yml`, `web/dist`; `mkdir -p /data/fase-b`; entrypoint `gosu node`; `EXPOSE 3000`; `HEALTHCHECK` no `/api/health`; `CMD ["node","scripts/start-runtime.mjs"]`. |
| `app/.dockerignore` | Exclui `node_modules`, `data`, `server/data`, `web/dist`, `web/test`, testes, `docs`, `.git`, `.env*`, `Dockerfile`, `.dockerignore`, `fly.toml`, `evidencia` — contexto de build é `app/`. |
| `app/litestream.yml` | `path: /data/fase-b/mestral.db` (nunca o DB antigo), `path: mestral-fase-b` no bucket, variáveis `${LITESTREAM_*}`; **desligado por padrão** (`LITESTREAM_ENABLED` não é definido). |

### 2.1 · Dados no volume — isolamento do DB antigo

- O volume `/data` já continha `mestral.db` (app antigo, schema `012`) e `backups/`. **Nada foi apagado, movido ou renomeado.**
- O app novo abre **`/data/fase-b/mestral.db`** (novo, criado e migrado `001→013` no boot pelo runner de `server/src/db.js`) e grava uploads/backups em `/data/fase-b/uploads` e `/data/fase-b/backups`. O `DATA_DIR` segue `/data` (é o diretório do probe de escrita do `/api/health`).
- O entrypoint só faz `mkdir -p /data/fase-b && chown -R node:node /data` (dono do volume chega `root:root`, como no original).
- Migrar os dados do app antigo para o schema novo **não** foi feito: é decisão separada do dono (`deploy-fly.md §4.5`).

### 2.2 · Build/validação local (antes do deploy remoto)

- `npm run build` (em `app/`): OK — Vite build + `pwa-build` (`sw.js` versão `02c48d3473d3`, 22 arquivos no precache).
- `npm run smoke` (em `app/`, servidor child com `DATA_DIR` temporário): **SMOKE OK** — `health status=ok schemaVersion=013-death-save-events.sql`; `setup 201` (cookie `mestral_sid`); `campanha 201`; `WS subscribe` `subscribed`; `rolagem 1d20` HTTP + evento WS `roll`.

### 2.3 · Segredos

- `flyctl secrets list -a mestral-rpg`: **vazio** (tabela só com cabeçalho) antes e depois do deploy.
- O app **não precisa** de segredo para subir: sessão é token opaco persistido no banco (não há chave de assinatura); `COOKIE_SECURE` vem do `[env]`; Litestream está desligado e, se fosse ligado, usaria `LITESTREAM_*`. Nenhum `flyctl secrets set` foi executado.
- `FLY_API_TOKEN` (workflow de backup externo) é segredo do GitHub, não do app; não foi criado nem lido.

---

## 3 · Deploy

| Item | Resultado |
|---|---|
| Comando | `flyctl deploy --remote-only --yes -a mestral-rpg` (em `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app`) |
| Build | remoto; `npm ci` + `npm run build` no builder; imagem final **136 MB** |
| Imagem | `registry.fly.io/mestral-rpg:deployment-01MB26ZESPR11E0V002SGWQW6G` |
| Release | **`v3`** — `complete`, criado em `2026-12-30T00:54:27Z` (29/12 21:54 BRT) |
| Estratégia | rolling sobre a Machine existente `8745346b67d008` (**mesmo volume** `vol_v390nyo1k6d887xv`) — sem criar/remover Machines ou volumes |
| Versão da Machine | `2 → 3`, região `iad`, estado `started` |
| Check do Fly | `1 total, 1 passing` (`servicecheck-00-http-3000` em `/api/health`) |
| Smoke/checks do deploy | "Running smoke checks on machine… Checking health… Machine is now in a good state" |
| DNS | `Checking DNS configuration for mestral-rpg.fly.dev → ✓ DNS configuration verified` |
| Rollback não usado | — |

Env aplicado na Machine após o deploy (de `flyctl machine list --json`):
`DATA_DIR=/data`, `DB_PATH=/data/fase-b/mestral.db`, `UPLOADS_DIR=/data/fase-b/uploads`, `BACKUPS_DIR=/data/fase-b/backups`, `COOKIE_SECURE=true`, `LOG_LEVEL=info`, `NODE_ENV=production`, `PORT=3000`, `PRIMARY_REGION=iad`; guest `shared-cpu-1x:512MB`; mount `/data` → `mestral_data` (`vol_v390nyo1k6d887xv`).

---

## 4 · Verificação em produção (real, após o deploy — 30/12/2026 00:54–00:58Z)

### 4.1 · HTTP (curl contra `https://mestral-rpg.fly.dev`)

| Check | Esperado | Resultado | HTTP |
|---|---|---|---|
| `HEAD /` | 200 HTML | 200; `content-type: text/html; charset=utf-8`; `content-length: 5702`; `cache-control: no-cache`; `x-content-type-options`, `referrer-policy`, `x-frame-options`, `content-security-policy` | **200** |
| `GET /` corpo | HTML do app novo | `<title>Mestral RPG</title>`, `assets/index-CNaX_1TI.js`, `id="splash"` | **200** |
| `GET /api/health` | 200 `status:ok` | `{"status":"ok","rssMb":82,"wsClients":0,"db":{"ok":true,"readonly":false,"writable":true},"dbBytes":4096,"walBytes":704552,"schemaVersion":"013-death-save-events.sql","lastBackupAt":null}` | **200** |
| `GET /api/catalog/license` | 200 | JSON de licença SRD 5.2.1 / CC BY 4.0 | **200** |
| `GET /api/auth/status` | 200 `setupRequired:true` (banco novo vazio) | `{"setupRequired":true}` | **200** |
| `GET /api/auth/me` (sem cookie) | 401 | `{"error":"unauthorized"}` | **401** |
| `GET /manifest.webmanifest` | 200 | JSON PWA (`Mestral RPG`, `start_url: /`, `display: standalone`) | **200** |
| `GET /sw.js` | 200 | service worker do app novo | **200** |
| `POST /api/auth/login` sem `Origin` | 403 (guarda de CSRF da produção) | `{"error":"forbidden"}` | **403** |
| `POST /api/auth/login` com `Origin` e credencial inválida | 401 | `{"error":"invalid_credentials"}` | **401** |
| `POST /api/auth/setup` com `Origin` e `{}` | 400 de validação **sem criar conta** | `{"error":"invalid_input"}`; `/api/auth/status` continua `{"setupRequired":true}` | **400** |
| `wss://mestral-rpg.fly.dev/ws` sem cookie (cliente `ws` em Node) | fecha com `4401` | abriu e fechou: **`close code=4401 reason=unauthorized`** — WS atravessa o proxy do Fly e a guarda de sessão do app novo responde | — |

### 4.2 · Navegador real (Browser Use CLI/Chromium headless, produção)

| Viewport | URL final / título | Setup | Splash | Console | Layout |
|---|---|---|---|---|---|
| **1280×720** | `https://mestral-rpg.fly.dev/primeiro-acesso` · `Primeiro acesso · Mestral RPG` | Tela «PRIMEIRO ACESSO · 0 USUÁRIOS — Sua mesa começa aqui», campos nome/e-mail/senha, «Criar conta de mestre» e link «Entrar» | `#splash` presente no `DOMContentLoaded` (`splashAtDcl:true`); depois `hidden:true`, `class="ms-splash is-saindo"`, `display:none` (dispensada; script `tema.js`) | **0 erros** (`error`/`unhandledrejection`/`console.error` vazios) | tela de setup completa, sem rolagem horizontal |
| **360×800** (mobile, DPR 2) | `https://mestral-rpg.fly.dev/primeiro-acesso` · `Primeiro acesso · Mestral RPG` | idem | `splashAtDcl:true`; dispensada (`hidden:true`, `is-saindo`; medida ≈2,6 s da navegação até a sonda ver o estado oculto) | **0 erros** | `innerWidth 360`, `scrollWidth 360`, sem overflow horizontal |

Capturas: `evidencia/fase-b/screenshots/fly-producao/1280x720-01-primeiro-acesso.png` e `.../360x800-01-primeiro-acesso.png`.

### 4.3 · Logs do Fly (`flyctl logs -a mestral-rpg --no-tail`)

- Boot novo (`00:54:37–00:54:42Z`): `server_started` em `http://127.0.0.1:3000`; **sem `startup_failed`, sem `shutdown_error`, sem stack/unhandled**.
- Únicos `[error]` são o check HTTP do Fly durante a janela de boot (antes do servidor escutar): `Health check 'servicecheck-00-http-3000' … has failed` às `00:54:39Z` — o `server_started` veio 3 s depois (`00:54:42Z`) e o check passou a `1 passing`. Não se repetiu.
- Warnings de infraestrutura do guest, também presentes no deploy anterior: `can't run hallpass … No child process` e `could not enable checksum offload 0x15 on eth0: EOPNOTSUPP`.
- Requests dos meus curls/WS logados como `info` (`/api/health` 200, `/api/auth/me` 401, `/api/auth/login` 403→401, `/api/auth/setup` 400/403).

### 4.4 · Volume em produção (SSH, somente leitura)

`flyctl ssh console -a mestral-rpg -C "sh -c 'ls -la /data; ls -la /data/fase-b; du -sh …'"`:

```
/data:            backups/ (Dec 29 13:30)  fase-b/ (Dec 30 00:54)  lost+found/  mestral.db (344K, mtime Dec 30 00:54)
/data/fase-b:     mestral.db (4096 B)  mestral.db-shm  mestral.db-wal (704552 B)   → 732K no total
```

- `/data/mestral.db` (antigo, 352.256 bytes = o mesmo `dbBytes` reportado pelo app antigo) **continua lá**, dono `node:node` (o `chown` do entrypoint); o mtime 30/12 00:54 é do fechamento/checkpoint do processo antigo ao ser substituído no rolling deploy — não foi aberto pelo app novo (o novo usa `/data/fase-b/mestral.db`, schema `013`).
- `/data/backups/` (do app antigo) intocado; `/data/fase-b/` sem backups ainda (`lastBackupAt: null`).

### 4.5 · Custo/limites visíveis

`flyctl billing -o personal`: `Developer Plan`, billing `Current`, uso do mês `$0.13`, crédito pré-pago `$0.00`, alerta de gasto `$5.00` (não atingido). Volume `mestral_data` 1 GB `iad` (o mesmo de antes); imagem 136 MB; Machine `shared-cpu-1x` 512 MB com `auto_stop`/`auto_start` (`min_machines_running = 0`), então em ociosidade para sozinha.

---

## 5 · O que NÃO foi verificado (explícito)

- **Smoke completo em produção com cookie** (setup → criar campanha → convite/rolagem via API + WS autenticado): **não executado de propósito**. O `POST /api/auth/setup` criaria o usuário mestre na base nova de produção e o dono ficaria sem o «primeiro acesso» (não há rota de exclusão de conta para desfazer). Em vez disso: `setup {}` → 400 sem mutação (`setupRequired` seguiu `true`), `wss://…/ws` fechou com `4401` (prova de que o WS chega ao app novo), e o fluxo completo foi validado **localmente** com a mesma árvore de código (`npm run smoke` → SMOKE OK, schema `013`, incluindo `subscribed` e evento `roll` via WS). Conta mestre fica para o dono no primeiro acesso real.
- WS autenticado (subscribe/roll) através do proxy do Fly: não testado com sessão real (dependente do item acima).
- Certificado TLS: já válido no momento da verificação (HTTPS 200 direto, sem janela de emissão); DNS verificado pelo deploy.
- Migração dos dados do app antigo (`/data/mestral.db`, schema `012`) para o schema `013`: fora de escopo (decisão do dono).
- Backup externo/Litestream: não habilitados; `litestream.yml` do projeto novo aponta para `/data/fase-b/mestral.db`, e o workflow de backup do GitHub (secret `FLY_API_TOKEN`) não foi exercitado.
- Regra/alerta `MestralOOM` no Grafana: externo (dono), não tocado.
- `npm ci` local/`podman build` local: não executados (Podman sem máquina ativa em Windows); o build remoto do Fly foi a validação da imagem.

---

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\fly.toml` — app/região/volume/healthcheck/vm e env do DB novo (`DB_PATH=/data/fase-b/mestral.db`).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\Dockerfile` — multi-stage build→runtime, `gosu`, `HEALTHCHECK`, `/data/fase-b`, `start-runtime`.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\.dockerignore` — o que fica fora do contexto de build (`app/`).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\litestream.yml` — replica opcional do DB novo (desligada).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\screenshots\fly-producao\1280x720-01-primeiro-acesso.png` — captura real de `https://mestral-rpg.fly.dev` (desktop).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\screenshots\fly-producao\360x800-01-primeiro-acesso.png` — captura real (mobile).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\deploy-fly.md` — fatos do deploy original e decisões herdadas (§4, §5, §6).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0015-deploy-github-fly.md` — decisão de manter o mesmo nome no Fly e no GitHub.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\github-push.md` — evidência irmã (repositório novo publicado, `main` = `d0d50a2`).
- `app\server\src\config.js` · `app\server\src\db.js` · `app\scripts\smoke.mjs` — leitura de `DB_PATH`/`UPLOADS_DIR`/`BACKUPS_DIR`, criação do diretório do DB e migrações no boot; smoke local.
