# ADR-0015 — Deploy GitHub/Fly: mesmo nome no Fly (`mestral-rpg`) e repositório `VoidMainUser/mestral-rpg-app` recriado vazio

- **Status:** **adotada** — decisão do arquiteto na abertura da Fase B, conforme orientação do dono e escopo dos cards BG/BFly.
- **Data:** 2026-12-29
- **Decisores:** technical-architect (card B1); autorização explícita do dono (29/12/2026) para apagar e recriar o repositório remoto
- **Contexto de origem:** card B1 (`t_42c472d1`); `gate-0\relatorio.md`; cards BG (`t_022923db`), BFly (`t_4c29f523`), BFin (`t_6cc99b02`); fatos lidos do original em `app\docs\fase-b\deploy-fly.md`.
- **Evidência:** `[V]` = lido no original (`fly.toml`, `Dockerfile`, `.github\workflows\*`, `README.md`, `litestream.yml`); `[D]` = decisão desta arquitetura.

## Contexto

- O app original roda no Fly como **`mestral-rpg`** (região `iad`, Machine `shared-cpu-1x` 512 MB, volume `mestral_data` 1 GB em `/data`, healthcheck `GET /api/health` 30 s, `auto_stop`/`auto_start`, `force_https`, porta interna 3000) em `https://mestral-rpg.fly.dev` (`[V]` `fly.toml:1-34`; `README.md:120`, `:123`).
- O repositório original é `https://github.com/VoidMainUser/mestral-rpg-app` (badge CI; `README.md:3`), com workflows `ci.yml` e `backup.yml` na raiz; o backup externo diário usa o secret `FLY_API_TOKEN` (`backup.yml`).
- A Fase B cria o app em `app\` (ADR-0010) na **mesma** `main` deste repositório local. O dono decidiu: o projeto novo será publicado **no mesmo nome do Fly** e o repositório remoto antigo será **apagado e recriado vazio** com o mesmo nome (autorização explícita, 29/12/2026) — o original fica preservado apenas como referência local somente leitura.
- No volume `/data` do Fly existe o banco antigo (`/data/mestral.db`) e uploads; o app novo não pode sobrescrever/destruir esses dados por conta própria.
- Sem segredos em texto claro: `LITESTREAM_*` moram em `fly secrets`; `FLY_API_TOKEN` em GitHub Secrets; `litestream.yml` só tem `${VAR}`.

## Decisão

1. **Fly:** o app novo é deployado no **mesmo app** `mestral-rpg` (região `iad`), reusando o volume `mestral_data` (1 GB, `/data`), Machine `shared-cpu-1x` 512 MB, `auto_stop_machines="stop"`, `auto_start_machines=true`, `min_machines_running=0`, `internal_port=3000`, `force_https=true`, healthcheck `GET /api/health` (30 s/5 s/grace 10 s), `HEALTHCHECK` Docker equivalente, env `NODE_ENV=production`, `PORT=3000`, `DATA_DIR=/data`, `COOKIE_SECURE=true`, `LOG_LEVEL=info`. `fly.toml`, `Dockerfile` e `.dockerignore` vivem em **`app\`**; o deploy roda de `app\` (`fly deploy --remote-only -a mestral-rpg`).
2. **Dados no volume — não destruir o antigo:** o app novo usa **caminho novo** para o banco/uploads/backups (`DB_PATH=/data/fase-b/mestral.db`, `UPLOADS_DIR=/data/fase-b/uploads`, `BACKUPS_DIR=/data/fase-b/backups`), criando `/data/fase-b` no boot/entrypoint. `/data/mestral.db` do original **não é aberto, migrado nem apagado**. Migrar dados antigos é decisão separada do dono (não faz parte do deploy). Litestream continua **desligado** por padrão; se ligado, aponta para o banco novo.
3. **GitHub:** `BG` apaga `VoidMainUser/mestral-rpg-app` e o recria **vazio** com a mesma visibilidade lida antes (público/privado via `gh repo view`), adiciona `origin` e faz `push -u origin main` (sem force-push, sem tags, sem branches extras). Os **workflows ficam na raiz** do repositório (`ui-driven/.github/workflows/`), pois o GitHub só os lê na raiz: `ci.yml` (Node 22, `npm ci` em `app/`, lint/test/build/smoke/e2e com `working-directory: app`) e `backup.yml` (cron `17 5 * * *`, checkout `main`, `app/scripts/backup-externo.mjs --app mestral-rpg`, secret `FLY_API_TOKEN`, artefato 90 dias).
4. **Imagem Docker (multi-stage, igual em espírito ao original):** `node:22-bookworm-slim` no build e no runtime; `npm ci --ignore-scripts` (prebuilt N-API do `better-sqlite3`; sem toolchain na slim); build do workspace web (Vite → `app/web/dist` + service worker/ícones); runtime com `npm ci --omit=dev --ignore-scripts`, `gosu` (dono do `/data` → usuário `node`), cópia seletiva (`server/src`, `server/catalog`, `server/migrations`, `scripts`, `litestream.yml`, `web/dist`), `EXPOSE 3000`, `HEALTHCHECK`, `CMD ["node","scripts/start-runtime.mjs"]`. Estágio `litestream` com `0.5.21` e SHA-256 fixo (opcional).
5. **CI sem deploy automático:** o `ci.yml` só verifica; o deploy é manual no `BFly` (`flyctl deploy --remote-only -a mestral-rpg`), com rollback por `flyctl releases` + `flyctl deploy --image <anterior>` (sem reverter dados/segredos).
6. **Segredos só por nome:** `FLY_API_TOKEN` (GitHub secret, backup externo) e `LITESTREAM_BUCKET/ENDPOINT/REGION/ACCESS_KEY_ID/SECRET_ACCESS_KEY` (Fly secrets, opcional). O app não usa segredo de assinatura (sessão opaca em banco — ADR-0011). Nenhum valor em arquivo, log ou documento.
7. **Verificação de produção (BFly):** home `200` HTML; `/api/health` `200 {status:"ok"}`; `/api/catalog/license` `200`; `/ws` sem cookie fecha 4401 (vida do WS); Chromium em `https://mestral-rpg.fly.dev` nos dois viewports (setup/login, splash, 0 erro de console); `flyctl logs` sem fatal; registrar em `evidencia\fase-b\fly-deploy.md`.
8. **Alerta e observabilidade:** copiar `ops/prometheus-alerts.yml` (regra `MestralOOM`) para `app\ops\`; `/api/metrics` e logs JSON continuam os do original. O ajuste do alerta no Grafana Cloud é do dono (não muda com o deploy).
9. **Repo/README final:** `BFin` atualiza o README com a URL de produção, o repositório e pendências; `BG`/`BFly` registram evidência em `evidencia\fase-b\`.

## Alternativas descartadas

- **App Fly com nome novo (ex.: `mestral-rpg-v2`)** — o dono quer o mesmo nome/URL; trocar quebraria o endereço conhecido e exigiria novo volume/backup.
- **Repositório novo com outro nome** — o dono decidiu manter `VoidMainUser/mestral-rpg-app`; o antigo é referência local somente leitura.
- **Reutilizar `/data/mestral.db` (migrar o banco antigo)** — risco de colisão de schema/histórico no deploy; o app nasce sem dados (confirma-se o setup no primeiro acesso). Fica como decisão futura do dono.
- **Deploy automático no CI** — mais superfície e segredo de deploy em cada push; um deploy manual e verificado é adequado ao estágio.
- **Imagem com toolchain de compilação (`python3/make/g++`)** — `better-sqlite3` publica prebuild; `--ignore-scripts` já resolve (comentário MEL-38 no `Dockerfile:4-9`).
- **Litestream ligado por padrão** — desligado por decisão do dono; backup local + externo cobrem o risco.
- **Volumes novos / apagar o volume antigo** — proibido no escopo; o volume atual é preservado.

## Consequências

- **Positivas:** mesma URL (`https://mestral-rpg.fly.dev`) e mesmo nome; deploy barato (1 Machine); dados antigos preservados no volume; repo limpo com histórico coerente da reconstrução; segredos só por nome.
- **Negativas / custos:** o volume passa a ter duas árvores (`/data/mestral.db` antigo + `/data/fase-b/` novo) até decisão do dono; o repo remoto perde o histórico antigo (por autorização explícita); `ci.yml`/`backup.yml` precisam de ajuste de caminho (`working-directory: app`, script em `app/scripts`) e de `FLY_API_TOKEN` reconfigurado no repo novo; o primeiro deploy cria o banco novo (setup do mestre obrigatório no primeiro acesso).
- **Riscos:** volume cheio (1 GB; crescer quando > 70%); `flyctl` sem auth ou `gh` sem escopo `delete_repo` → cards bloqueiam e reportam (sem imprimir segredo); certificado do domínio no 1º deploy após recriação pode demorar.
- **Testes/verificação:** `npm test`/`build` verdes antes do push; smoke HTTP+WS local; verificação de produção descrita acima.

## Não decidido aqui / não verificado

- Estado ao vivo do app/volume/secrets no Fly (lido no BFly com `flyctl`).
- Visibilidade atual do repo no GitHub (lida no BG com `gh repo view`).
- Necessidade de reconfigurar o secret `FLY_API_TOKEN` no repo novo (nome do secret; valor nunca lido).
- O que fazer com o banco antigo no volume (preservar indefinidamente × arquivar × remover) — decisão do dono.

## Referências

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\deploy-fly.md` — fatos completos (fly.toml literal, Dockerfile, workflows, segredos por nome).
- `C:\Users\jonna\Documents\mestral-rpg-app\fly.toml` · `Dockerfile` · `litestream.yml` · `.github\workflows\ci.yml` · `backup.yml` · `README.md`.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\arquitetura.md` §10–§11 · `plano-implementacao.md` §2.7.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0010-arquitetura-fase-b.md`.
