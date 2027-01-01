# Deploy Fly + GitHub — fatos lidos do original (para o card de deploy)

- **Card:** B1 · **Data:** 2026-12-29 · **Uso:** insumo para **BG** (GitHub), **BFly** (Fly.io) e **BFin** (relatório final).
- **Atualização (31/12/2026):** o app publicado é o deste repo (`app\`), release **v14**, schema `014-auth-v2.sql`; domínio canônico `https://mestral-rpg.com.br` (apex; `www`→301; `.fly.dev` é alias — ADR-0023, `docs/operacao/dominio.md`). **Não portados para este repo** (drift D3/D4 em `docs/auditoria-drift.md`): `.github/workflows/backup.yml`/`scripts/backup-externo.mjs` (backup externo diário) e `ops/prometheus-alerts.yml` (alerta `MestralOOM`); a operação real está em `docs/operacao/runbook.md` e `docs/operacao/ci.md`. A seção §2/§4 descreve o **original** (`mestral-rpg-app`, lido só para insumo).
- **Fonte:** `C:\Users\jonna\Documents\mestral-rpg-app` (somente leitura): `fly.toml`, `Dockerfile`, `.dockerignore`, `litestream.yml`, `package.json`, `README.md`, `.github\workflows\ci.yml`, `.github\workflows\backup.yml`, `scripts\start-runtime.mjs`, `scripts\backup-externo.mjs` (listado), `ops\prometheus-alerts.yml` (listado). **Nada de `web\`, `docs\plano`, `docs\investigacao`, `.hermes`, `melhorias`, `artifacts` foi lido.**
- **Segredos:** **nenhum valor** neste documento — só **nomes** de variáveis/segredos (§6). Nunca imprime valor de segredo em comentário/log.

---

## 1 · Fatos do app Fly (originais)

| Fato | Valor | Evidência |
|---|---|---|
| **App name** | `mestral-rpg` | `fly.toml:1`; `README.md:120`, `:123` |
| **URL pública** | `https://mestral-rpg.com.br` | `README.md:120`, `:123` |
| **Região primária** | `iad` (Ashburn, EUA; `gru` não estava disponível no 1º deploy) | `fly.toml:2`; `README.md:123` |
| **Volume** | `mestral_data`, **1 GB**, montado em `/data` | `fly.toml:14-16`; `README.md:123` |
| **Machine** | 1 × `shared-cpu-1x`, **512 MB** RAM | `fly.toml:32-34`; `README.md:137`; `README.md:120` (teste: `rssMb` < 300 MB com folga; > 400 MB investigar) |
| **Auto-stop/start** | `auto_stop_machines = "stop"`, `auto_start_machines = true`, `min_machines_running = 0` | `fly.toml:21-23` |
| **HTTP service** | `internal_port = 3000`, `force_https = true` | `fly.toml:18-20` |
| **Healthcheck Fly** | `GET /api/health`, `interval 30s`, `timeout 5s`, `grace_period 10s` (método GET) | `fly.toml:25-30` |
| **Healthcheck Docker** | `HEALTHCHECK` chama `http://127.0.0.1:${PORT}/api/health` e exige `r.ok && b.status==='ok'` (`interval=30s`, `timeout=5s`, `start-period=15s`, `retries=3`) | `Dockerfile:55-58` |
| **Env do app** | `NODE_ENV=production`, `PORT=3000`, `DATA_DIR=/data`, `COOKIE_SECURE=true`, `LOG_LEVEL=info` | `fly.toml:7-12`; `Dockerfile:27-30` |
| **Processo** | `node scripts/start-runtime.mjs` (`CMD` do Dockerfile) → por padrão `node server/src/server.js`; com `LITESTREAM_ENABLED=true` → `litestream replicate -config /app/litestream.yml -exec "node server/src/server.js"` | `Dockerfile:64`; `scripts/start-runtime.mjs:13-22` |
| **Usuário do processo** | entrypoint ajusta `/data` (volume chega `root:root`) e desce para `node` (uid 1000) via `gosu` | `Dockerfile:36-42`, `:59-63` |
| **Litestream** | `0.5.21` (Apache-2.0, linux-x86_64) copiado no estágio `litestream` com SHA-256 fixado; **desligado por padrão** (`LITESTREAM_ENABLED=false`); `litestream.yml` aponta `path: /data/mestral.db` → S3/R2 via `${LITESTREAM_*}` | `Dockerfile:14-24`, `:51`; `litestream.yml:1-14`; `README.md:19`, `:142` |
| **Backup** | local: `npm run backup` (`VACUUM INTO` + `integrity_check` + gzip; retenção 7 diários + 4 semanais + 12 mensais) em `DATA_DIR/backups/`; externo: GitHub Actions diário (§4) | `README.md:34`, `:121`; `.github\workflows\backup.yml` |
| **Alerta** | regra Prometheus `MestralOOM` (`fly_instance_exit_oom > 0`) aplicada no Grafana Cloud (contato do dono); e-mails FIRING/RESOLVED confirmados | `README.md:120`, `:139`; `ops\prometheus-alerts.yml` |
| **Rollback** | `fly releases` + `fly deploy --image <imagem anterior>` (não reverte dados, config nem secrets) | `README.md:123` |
| **Snapshots do volume** | retenção recomendada de 14–30 dias | `README.md:123` |
| **Deploy observado** | v1 no ar em 2026-12-27, build Docker validado com Podman (MEL-38), backup diário automático ativo | `README.md:120` |
| **Estado hoje** | o app antigo segue rodando (card BFly deve confirmar com `flyctl status -a mestral-rpg`) | `[NV]` leitura ao vivo — fica para o BFly |

**`fly.toml` original (literal, 34 linhas):**

```toml
app = "mestral-rpg"
primary_region = "iad"

[build]
  dockerfile = "Dockerfile"

[env]
  NODE_ENV = "production"
  PORT = "3000"
  DATA_DIR = "/data"
  COOKIE_SECURE = "true"
  LOG_LEVEL = "info"

[mounts]
  source = "mestral_data"
  destination = "/data"

[http_service]
  internal_port = 3000
  force_https = true
  auto_stop_machines = "stop"
  auto_start_machines = true
  min_machines_running = 0

[[http_service.checks]]
  interval = "30s"
  timeout = "5s"
  grace_period = "10s"
  method = "GET"
  path = "/api/health"

[[vm]]
  size = "shared-cpu-1x"
  memory = "512mb"
```

---

## 2 · Dockerfile original — estágios (resumo fiel)

| Estágio | Base | O que faz | Evidência |
|---|---|---|---|
| `build` | `node:22-bookworm-slim` | `COPY package*.json`; `npm ci --no-audit --no-fund --ignore-scripts` (usa o prebuilt N-API do `better-sqlite3` 13.2.0 — `prebuilds/`, sem `node-gyp`); copia `scripts/` e `web/`; `npm run build` (Vite + `scripts/pwa-build.mjs`) | `Dockerfile:1-12` |
| `litestream` | `debian:bookworm-slim` | baixa o tarball `litestream v0.5.21` com `curl`, confere **SHA-256** fixo e extrai o binário | `Dockerfile:14-24` |
| `runtime` | `node:22-bookworm-slim` | `ENV NODE_ENV=production PORT=3000 DATA_DIR=/data COOKIE_SECURE=true`; `npm ci --omit=dev --no-audit --no-fund --ignore-scripts`; instala `gosu`; copia seletivamente `server/src`, `server/catalog`, `server/migrations`, `scripts`, `litestream.yml`, o binário do litestream e `web/dist` do estágio build; `chown -R node:node /app /data`; `EXPOSE 3000`; `HEALTHCHECK`; `ENTRYPOINT` (gosu) + `CMD ["node","scripts/start-runtime.mjs"]` | `Dockerfile:26-64` |

- `.dockerignore` exclui `node_modules`, `data`, `coverage`, `web/dist`, `*.log`, `.git`, `.gitignore`, `.hermes`, `.env*`, `server/test`, `server/**/*.test.js`, `web/src/**/*.test.js(x)`, `docs`, `melhorias`, `ops`, `artifacts`, `README.md`, `NOTICE.md`, `Dockerfile`, `.dockerignore`, `fly.toml`.
- `package.json` original (referência de versões): `fastify 5.12.10`, `zod 4.6.7`, `ws 8.23.4`, `better-sqlite3 13.2.0`, `@fastify/cookie 11.1.6`, `@fastify/multipart 10.1.10`, `@fastify/static 11.0.0`, `@node-rs/argon2 2.2.2`; dev: `react 19.3.1`, `react-dom 19.3.1`, `vite 8.4.4`, `@vitejs/plugin-react 6.3.1`, `vitest 5.1.2`, `jsdom 31.3.0`, `@testing-library/*`, `eslint 10.17.0`, `playwright-core 1.66.1`, `typescript ^5.6.3`; `engines.node >=22`; scripts `dev`, `build`, `start`, `test`, `pwa:build`, `backup`, `restore`, `catalog:build`, `lint`, `typecheck`, `smoke`, `e2e:smoke`.

---

## 3 · GitHub original (fatos)

| Fato | Valor | Evidência |
|---|---|---|
| Repositório | `https://github.com/VoidMainUser/mestral-rpg-app` (badge CI) | `README.md:3` |
| Branches | `main` e `development`; workflows disparam em push `main`/`development`; o workflow de backup faz checkout de `development` e precisa estar na branch default | `.github\workflows\ci.yml:3-6`; `.github\workflows\backup.yml:14-19` |
| CI (`ci.yml`) | `ubuntu-latest`, `timeout 20 min`, `CI=true`, `NODE_ENV=test`; Node 22 com cache npm; `npm ci`; `npx playwright-core install --with-deps chromium`; `npm run lint`; typecheck informativo (`continue-on-error`); `npm test`; `npm run build`; `npm run smoke`; `npm run e2e:smoke`; permissões `contents: read`; concurrency por ref | `.github\workflows\ci.yml:1-60` |
| Backup externo (`backup.yml`) | `schedule: cron '17 5 * * *'` (02:17 BRT) + `workflow_dispatch`; checkout de `development`; instala `flyctl` (action fixada por SHA); `node scripts/backup-externo.mjs --app mestral-rpg --dest ./backups-externos --keep 14` com `FLY_API_TOKEN` do secret; sobe artefato `mestral-backup-<stamp>` (`upload-artifact@v4`, retenção 90 dias) | `.github\workflows\backup.yml:20-50` |
| Segredo do workflow | `FLY_API_TOKEN` (GitHub Actions secret; token de deploy limitado ao app `mestral-rpg`) — **nome apenas** | `.github\workflows\backup.yml:27-33` |
| Fluxo do backup externo | acorda a Machine (`fly machine start`/`wait`, porque `fly ssh console` não acorda), roda `npm run backup`, baixa `.db.gz` + `.uploads.tar.gz` + `.manifest.json`, confere `sha256` contra o manifesto | `.github\workflows\backup.yml:1-12` |

---

## 4 · Decisão da Fase B (ADR-0015) — o que o deploy novo reusa e o que muda

1. **Mesmo nome no Fly:** app `mestral-rpg` (região `iad`), **mesmo volume** `mestral_data` em `/data`, mesma Machine `shared-cpu-1x` 512 MB, mesmo healthcheck `GET /api/health`, `auto_stop`/`auto_start`, `force_https`, `internal_port 3000`.
2. **Mesmo nome no GitHub:** `VoidMainUser/mestral-rpg-app` é **apagado e recriado vazio** (autorização explícita do dono, 29/12/2026) e recebe a `main` deste repositório (`BG`). Visibilidade do repo novo = a mesma lida antes de apagar (`gh repo view … --json visibility`). **Sem force-push, sem tags.**
3. **Estrutura nova:** `fly.toml`, `Dockerfile`, `.dockerignore` vivem em **`app\`**; o deploy roda de `app\` (`fly deploy --remote-only -a mestral-rpg` em `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app`). Os **workflows GitHub ficam na raiz do repo** (exigência do GitHub: `.github/workflows/`), com `working-directory: app` / caminhos `app/...`; `ci.yml` adaptado aos workspaces (`npm ci` em `app/`, `npm run lint`, `npm test`, `npm run build`, `npm run smoke`, `e2e:smoke`); `backup.yml` com `--app mestral-rpg`, script em `app/scripts/backup-externo.mjs` e checkout da `main` (não há `development` neste repo).
4. **Imagem:** multi-stage igual em espírito (`node:22-bookworm-slim` build → runtime), com npm workspaces:
   - `build`: `COPY app/package*.json`, `app/server/package.json`, `app/web/package.json`; `npm ci --ignore-scripts`; copia `app/server`, `app/web`, `app/scripts`; `npm run build` (Vite em `app/web` → `app/web/dist` + service worker/ícones).
   - `runtime`: `npm ci --omit=dev --ignore-scripts`; `gosu`; copia `server/src`, `server/catalog`, `server/migrations`, `scripts`, `litestream.yml` (novo caminho do DB), `web/dist`; `chown node:node /app /data`; `HEALTHCHECK`; entrypoint `gosu`; `CMD ["node","scripts/start-runtime.mjs"]`.
   - Manter `--ignore-scripts` (prebuilt N-API do `better-sqlite3`; sem toolchain na slim).
5. **Dados no volume (não destruir o antigo):** o volume `/data` contém `mestral.db` do app antigo. O app novo **não** deve abrir/sobrescrever esse arquivo. Usar caminho novo em subpasta — recomendação:
   - `DB_PATH=/data/fase-b/mestral.db` (o `DATA_DIR` continua `/data`, então uploads/backups caem em `/data/uploads` e `/data/backups`; para isolar tudo, definir também `UPLOADS_DIR=/data/fase-b/uploads` e `BACKUPS_DIR=/data/fase-b/backups`);
   - `mkdir -p /data/fase-b` no entrypoint (ou o boot cria o diretório do DB antes do `openDb`);
   - se `LITESTREAM_ENABLED=true` fosse ligado, `litestream.yml` novo aponta para `/data/fase-b/mestral.db` — **continua desligado por padrão**;
   - se o dono decidir migrar dados do app antigo, é decisão separada (não fazer em BFly).
6. **Env/`fly.toml` novo:** o mesmo bloco do original + as novas variáveis opcionais se necessário (`DB_PATH=/data/fase-b/mestral.db`, `UPLOADS_DIR`, `BACKUPS_DIR`), `LOG_LEVEL=info`, `COOKIE_SECURE=true`, `DATA_DIR=/data`. `[[vm]]` igual (512 MB). `auto_stop_machines="stop"` mantido (custo), com reconexão WS no cliente.
7. **CI (novo):** `ci.yml` na raiz; roda lint/test/build/smoke/e2e no workspace `app/` (Node 22; `playwright-core install chromium` para o e2e). Sem deploy automático (deploy é manual no BFly). Segredos: só `FLY_API_TOKEN` no `backup.yml`.
8. **Backup:** local (retention 7+4+12) dentro de `BACKUPS_DIR`; externo via workflow diário (checkout `main`, `app/scripts/backup-externo.mjs --app mestral-rpg`), necessitando o secret `FLY_API_TOKEN` no repo novo; o registro de alteração do secret é do BG/BFly (sem imprimir valor).
9. **Alerta `MestralOOM`:** copiar `ops/prometheus-alerts.yml` para `app\ops\`; a regra externa no Grafana é do dono (não muda com o deploy).
10. **Pós-deploy (verificação do BFly):** `curl -sS -I https://mestral-rpg.com.br/` 200 HTML; `curl -sS https://mestral-rpg.com.br/api/health` 200 `status:"ok"`; `/api/catalog/types` (autenticado? não — precisa de sessão; usar `/api/health` e `/api/catalog/license` públicos; `/api/catalog/license` deve responder 200); Playwright em `https://mestral-rpg.com.br` 1280×720 e 360×800 (setup/login, splash, 0 erro de console); `flyctl logs -a mestral-rpg` sem fatal; conferir WS (`/ws` responde 4401 sem cookie — prova de vida). Registrar em `evidencia\fase-b\fly-deploy.md`.

---

## 5 · Comandos de operação (do original e para o BFly)

```bash
# (BFly) conferir o que existe hoje — sem alterar
flyctl apps list
flyctl status -a mestral-rpg
flyctl volumes list -a mestral-rpg          # deve mostrar mestral_data (1 GB, iad)
flyctl secrets list -a mestral-rpg          # SÓ nomes (nunca valores)
flyctl checks list -a mestral-rpg
flyctl logs -a mestral-rpg

# (BG) GitHub — conforme autorização do dono
gh auth status
gh repo view VoidMainUser/mestral-rpg-app --json name,visibility,defaultBranchRef,url
gh repo delete VoidMainUser/mestral-rpg-app --yes
gh repo create VoidMainUser/mestral-rpg-app --public   # ou --private conforme a visibilidade lida
git -C C:/Users/jonna/Documents/mestral-rpg-ui-driven remote add origin https://github.com/VoidMainUser/mestral-rpg-app.git
git -C C:/Users/jonna/Documents/mestral-rpg-ui-driven push -u origin main

# (BFly) deploy — rodar de app/
cd C:/Users/jonna/Documents/mestral-rpg-ui-driven/app
flyctl deploy --remote-only -a mestral-rpg
flyctl releases -a mestral-rpg
# rollback: flyctl deploy --image <imagem-anterior> -a mestral-rpg
```

- **Não** apagar o app, o volume nem a Machine por conta própria; **não** usar `--force`; **não** imprimir valores de segredos.
- O Fly aplica migrations no boot (runner em `db.js`), então o primeiro boot com `DB_PATH` novo cria e migra um banco limpo (001→013).

---

## 6 · Segredos — nomes apenas (valores nunca neste repositório)

| Nome | Onde mora | Para que serve |
|---|---|---|
| `FLY_API_TOKEN` | GitHub Actions **secret** (workflow `backup.yml`) | backup externo diário (acorda a Machine, baixa/verifica artefato) |
| `LITESTREAM_BUCKET` | Fly **secret** (`fly secrets set`) | bucket S3/R2 do Litestream (opcional, desligado) |
| `LITESTREAM_ENDPOINT` | Fly secret | endpoint S3-compatível |
| `LITESTREAM_REGION` | Fly secret | região do bucket |
| `LITESTREAM_ACCESS_KEY_ID` | Fly secret | chave de acesso |
| `LITESTREAM_SECRET_ACCESS_KEY` | Fly secret | segredo da chave |

- O app **não** tem segredo de assinatura de sessão (token opaco em banco) — nada mais a criar para subir.
- Se o BFly precisar de segredo novo, gerar valor aleatório fora do git e registrar **só o nome**.

---

## 7 · O que não foi verificado (e por quê)

- **Estado ao vivo do app/volume no Fly** (`flyctl status`/`volumes list`/`secrets list`): não rodado neste card (B1 é só documentação; fica para o BFly).
- **Visibilidade atual do repo GitHub**: não consultada neste card (fica para o BG via `gh repo view`).
- `docs\operacao.md` e `docs\observabilidade.md` do original **não** estão na lista permitida desta fase e não foram lidos; os fatos de operação acima vêm de `README.md`, `fly.toml`, `Dockerfile`, `litestream.yml` e `.github\workflows\*`.
- Valores de segredos: nunca lidos, nunca impressos.

---

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-app\fly.toml` — app, região, volume, http_service, healthcheck, vm.
- `C:\Users\jonna\Documents\mestral-rpg-app\Dockerfile` — estágios, `gosu`, `HEALTHCHECK`, entrypoint, `start-runtime`.
- `C:\Users\jonna\Documents\mestral-rpg-app\.dockerignore` — o que fica fora da imagem.
- `C:\Users\jonna\Documents\mestral-rpg-app\litestream.yml` — Litestream opcional (sem segredos; só `${VAR}`).
- `C:\Users\jonna\Documents\mestral-rpg-app\.github\workflows\ci.yml` · `backup.yml` — CI e backup externo diário.
- `C:\Users\jonna\Documents\mestral-rpg-app\README.md` — URL, região, volume, Machine, backup, Litestream, rollback, alerta, repo.
- `C:\Users\jonna\Documents\mestral-rpg-app\scripts\start-runtime.mjs` — escolha do processo (litestream × node) e escalonamento de shutdown.
- `C:\Users\jonna\Documents\mestral-rpg-app\package.json` — versões e scripts do original.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\arquitetura.md` §10–§11 — armazenamento, backup, health.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0015-deploy-github-fly.md` — decisão de manter nome e recriar o repo.
