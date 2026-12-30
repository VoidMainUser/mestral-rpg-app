# CI — GitHub Actions (card P2)

O que roda no GitHub Actions a cada push/PR na `main`, como reproduzir local e
como ativar o deploy do Fly (que está preparado e **desligado**).

- Workflows: `.github/workflows/ci.yml` (este card) e `.github/workflows/deploy.yml`
  (**manual, desligado**).
- Estado em 30/12/2026: os três arquivos deste card estão commitados na `main`
  local e **ainda não foram enviados** (`git push` fica para o dono). Nenhum
  workflow rodou no GitHub — o CI só é exercitado no próximo push autorizado.

## 1. O que roda (`ci.yml`)

Gatilhos: `push` na `main` e `pull_request` com alvo `main`. Permissões
`contents: read`; nenhum segredo usado. `concurrency` por workflow+ref com
`cancel-in-progress: true` (push novo cancela o run antigo da mesma ref).

| Job | Runner / timeout | Passos | Evidência nos arquivos |
|---|---|---|---|
| `test-server` | ubuntu-latest · 15 min | `npm ci` em `app/` → `npm test -w server` | `app/server/package.json:13` = `vitest run`; 18 arquivos / 105 testes (rodado local em 30/12/2026, 3,4 s) |
| `test-web` | ubuntu-latest · 15 min | `npm ci` em `app/` → `npm test -w web` → `npm run build` | `app/web/package.json:13` = `vitest run` (12 arquivos / 118 testes, 3,2 s local); `app/package.json:16` → `app/scripts/build.mjs` → `npm run build -w web` (`app/web/package.json:11`: ícones + `vite build` + `pwa-build`) |
| `e2e` | ubuntu-latest · 30 min | `npm ci` em `app/` e em `app/e2e` → `npx playwright install --with-deps chromium` → `npm run e2e` | `app/e2e/package.json:10` = `playwright test`; 35 testes × 2 projetos = 70 execuções (`app/e2e/README.md`), ~3,3 min local |

Detalhes que importam:

- **Node 22** (`actions/setup-node@v4`, `node-version: 22`) em todos os jobs; cache
  npm apontando para `app/package-lock.json` (e, no `e2e`, também
  `app/e2e/package-lock.json`).
- **`npm ci` roda em `app/`, não em `app/server`/`app/web`.** `app/` é a raiz
  do npm workspaces (`app/package.json:9-12`) e o **único** lockfile é
  `app/package-lock.json` — não existe `package-lock.json` em `app/server` nem
  em `app/web`, então `npm ci` dentro deles falharia. Um `npm ci` em `app/`
  instala os dois workspaces; `app/e2e` é pacote separado, com lockfile próprio.
- **`--ignore-scripts`** (igual a `app/Dockerfile:13`): no `app/package-lock.json`
  só o `fsevents` (macOS) tem install script; `better-sqlite3` 13.2.0 traz
  `prebuilds/` (inclui `linux-x64.node`). Sem `node-gyp` no runner.
- **Artefatos de falha do e2e:** o job liga `E2E_ARTIFACTS=1` — é o que ativa
  `trace: retain-on-failure` e `screenshot: only-on-failure`
  (`app/e2e/playwright.config.mjs:23-24`). Com `CI=true`, o reporter ganha o
  HTML (`playwright.config.mjs:13`). Em falha, sobem
  `app/e2e/test-results/` e `app/e2e/playwright-report/`
  (`upload-artifact@v4`, retenção 7 dias, `if-no-files-found: ignore`). O
  `.e2e-state.json` fica de fora de propósito (tem cookies de sessão do
  servidor de teste).
- O e2e faz o próprio build (`app/e2e/helpers/global-setup.mjs:60-74`), sobe
  `app/server` órfão em porta efêmera com `DATA_DIR` temporário e semeia via
  API — nada disso muda no CI.

## 2. Reproduzir local (o mesmo que os jobs fazem)

Do diretório `app/` (bash; Node ≥ 22):

```bash
cd app
npm ci --no-audit --no-fund --ignore-scripts

# job test-server
npm test -w server

# job test-web
npm test -w web
npm run build

# job e2e
cd e2e
npm ci --no-audit --no-fund
npx playwright install --with-deps chromium   # local: só `npm run e2e:install` se já tem deps do sistema
E2E_ARTIFACTS=1 CI=true npm run e2e
```

No Windows local `npx playwright install --with-deps` não existe (é apt); use
`npm run e2e:install`. Para rodar só um spec: `npm run e2e -- tests/03-mesa.spec.mjs`.
Detalhes da suíte em `app/e2e/README.md`.

## 3. Como ativar o deploy (`deploy.yml`)

`deploy.yml` está **desligado**: só tem `workflow_dispatch` (manual), sem
`push`. O `ADR-0015` decidiu CI sem deploy automático; este arquivo é só o
atalho pronto.

1. Criar o token de deploy no Fly, limitado ao app:
   `flyctl tokens create deploy -a mestral-rpg`
2. Gravar como secret do repositório com o nome **`FLY_API_TOKEN`**:
   `gh secret set FLY_API_TOKEN -R VoidMainUser/mestral-rpg-app`
   (ou Settings → Secrets and variables → Actions → New repository secret).
   Nenhum valor de segredo entra no repositório — só o nome.
3. Rodar manualmente: Actions → “Deploy Fly (manual — desligado por padrão)” →
   Run workflow, ou `gh workflow run deploy.yml -R VoidMainUser/mestral-rpg-app`.
4. Só se quiser deploy automático em push na `main`: descomentar o bloco
   `push:` no cabeçalho de `deploy.yml`. Aí cada push vai direto para o deploy
   (o workflow não espera o `ci.yml`); se quiser gate, exija os status checks
   de `test-server`/`test-web`/`e2e` na proteção da `main` antes.

O job roda de `app/`: `flyctl deploy --remote-only -a mestral-rpg` (o mesmo
comando manual de `app/docs/fase-b/deploy-fly.md` §5) e depois confere
`https://mestral-rpg.fly.dev/api/health` até `"status":"ok"` (até ~60 s). A
action do flyctl está fixada pelo mesmo SHA herdado do `backup.yml` do
original. O job falha cedo, com mensagem, se o secret não existir.

**O que o dono precisa configurar:** o secret `FLY_API_TOKEN` (apenas para
deploy/backup). Nada para o `ci.yml` — ele não usa segredo algum.

## 4. Limitações (honestas)

- **Nada rodou no GitHub ainda.** Até este commit não existia
  `.github/workflows/` no remoto (`gh api …/contents/.github/workflows` → 404)
  e `gh secret list` do repo voltou vazio. A validação local foi: parse dos
  dois YAML (`yaml.safe_load`), checagem de que todo `run:` usado corresponde
  a script real dos `package.json`, e execução dos mesmos comandos no Windows
  (server 105/105, web 118/118, build ok). O primeiro push é o teste real.
- **e2e nunca rodou em Linux.** A suíte foi validada no Windows (commits
  `43e2cc2`+`c22b5fd`). O supervisor (`app/e2e/helpers/supervisor.mjs`) usa
  `spawn` destacado + `process.kill(SIGTERM/SIGKILL)`, compatível com Linux,
  mas não exercitado lá — o primeiro run no runner pode revelar ajustes.
- **Traces/prints no CI:** no Windows, reter trace em corrida longa já causou
  `ERR_ABORTED`/timeout (ver `evidencia/pos-fase-b/e2e-achados.md` §A1). No
  runner Ubuntu o custo deve ser baixo (só retém em falha), mas se o `e2e`
  ficar flaky, tire `E2E_ARTIFACTS` do job e o artefato vira só o reporter.
- **`retries: 1`** no Playwright (`playwright.config.mjs:12`): uma falha só
  derruba o job depois de duas tentativas — o `e2e` é o job mais lento
  (70 execuções ≈ 3,3 min local + build + browsers).
- **Custo:** repositório público (minutos de Actions gratuitos); 3 jobs em
  paralelo, cada um faz o próprio `npm ci` (mais lento que um job único, mais
  fácil de ler qual falhou).
- **`deploy.yml` não foi exercitado** (sem token e por decisão de manter
  desligado); só o YAML foi validado.
- **`backup.yml` (backup externo diário) não faz parte deste card** — o repo
  novo ainda não tem esse workflow; o secret `FLY_API_TOKEN` será o mesmo
  quando for criado.
- Proteção de branch / required checks na `main` não foram alteradas por este
  card.

## Fontes (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\.github\workflows\ci.yml` — o workflow de CI.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\.github\workflows\deploy.yml` — deploy manual no Fly, desligado.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\package.json` · `app\package-lock.json` — workspaces `server`/`web`, lockfile único, scripts `build`/`test`.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\package.json` · `app\web\package.json` — scripts `test`/`build` usados pelos jobs.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\package.json` · `playwright.config.mjs` · `README.md` · `helpers\global-setup.mjs` — suíte e2e, `E2E_ARTIFACTS`, `CI`, reporter, setup.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\Dockerfile` — `npm ci --ignore-scripts` (mesma escolha do CI) e o build do web.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\deploy-fly.md` · `decisoes\ADR-0015-deploy-github-fly.md` — deploy manual, segredos por nome, decisão de não ter deploy automático.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\e2e-achados.md` — flakiness de artefatos/Windows na suíte e2e.
