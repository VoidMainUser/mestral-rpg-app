# CI — primeira execução no GitHub Actions (card R)

Data: 30/12/2026 (UTC). Repo `VoidMainUser/mestral-rpg-app`, branch `main`.

## Pré-checagens (antes do push)

- `git status --short` → só `?? .tmp-p3-pyramid/` (não rastreado; **não** commitado).
- `git log --oneline origin/main..main` → 4 commits a empurrar:
  - `46330d3` docs(security): reverificacao pos-correcao e baseline de producao
  - `082cfde` docs(beta): piramide e relatorio do beta pass em producao
  - `892eb2d` docs: runbook de operacao, referencia de API e guia de desenvolvimento
  - `762030a` ci: workflows de testes, build e e2e
- Varredura de segredos nos commits (`git log -p origin/main..main`):
  - `grep -iE 'password|secret|token|api[_-]?key'` → só **prosa de documentação** (nomes de rotas como `change-password`, `password-reset`, contagens de tokens de convite de teste truncados, variáveis `DATA_DIR`/`FLY_API_TOKEN` citadas por nome) — nenhum valor em claro.
  - Padrões de credencial (`ghp_…`, `github_pat_…`, `fly_…`, `AKIA…`, `BEGIN … PRIVATE KEY`, `Bearer <token longo>`, `password=<valor>`, `api_key=<valor>`) → **0 ocorrências**.
  - Conclusão: push seguro do ponto de vista de segredos.
- `gh auth status` → autenticado como `VoidMainUser` (scopes incluem `repo`, `workflow`).
- Diff: 128 arquivos, 2289 inserções (só docs/evidências; nenhum código).

## Push

- `git push origin main` → `cfaf0de..46330d3  main -> main` (fast-forward, sem force, sem tags).
- SHA empurrado: `46330d318370a6953c5443419490af63b592f794`.

## Run do CI

- Run id: **`52704964674`** — https://github.com/VoidMainUser/mestral-rpg-app/actions/runs/52704964674
- Evento: `push` · branch `main` · workflow `CI` · started `2026-12-30T07:40:42Z` · ended `2026-12-30T07:46:39Z` (~6 min)
- Conclusão geral: **`failure`**

| Job | Conclusão | Início → fim (UTC) | Onde falhou |
|---|---|---|---|
| `test-server` | **success** | 07:40:48 → 07:41:04 | — (todos os steps ok) |
| `test-web` | **success** | 07:40:53 → 07:41:17 | — (testes + build Vite/PWA ok) |
| `e2e` | **failure** | 07:40:55 → 07:46:38 | step `Suíte e2e (Playwright)` — **1 teste de app** (ver abaixo) |

Steps do `e2e`: checkout, Node 22 + cache dos dois lockfiles, `npm ci` em `app/`, `npm ci` em `app/e2e`, `playwright install --with-deps chromium` → **todos success**; `Suíte e2e (Playwright)` → **failure**; `Publicar traces, prints e relatório (em falha)` → success (artefato `e2e-artefatos-falha-1`, ~5,76 MB, retenção 7 dias).

### Falha do `e2e` (teste do app — não é o workflow)

- Teste: `app/e2e/tests/05-combate.spec.mjs:8` — «combate e testes de morte › iniciar das fichas, turno, condição, dano→caído, pular, cura e encerrar», projeto **`desktop-1280x720`**.
- Resultado: **69 passed, 1 failed** (70 execuções; a mesma prova em `mobile-360x800` **passou**).
- Falhou nas 2 tentativas (`retries: 1`):
  1. `Test timeout of 60000ms exceeded` no loop de avanços de turno — `05-combate.spec.mjs:46` (`await gmPage.waitForTimeout(600)`; erro `page.waitForTimeout: Target page, context or browser has been closed`) depois de "banner do turno do caído nunca apareceu em 6 avanços" (`:49`).
  2. No retry, `locator.click: Target page, context or browser has been closed` esperando `getByRole('button', { name: /Pular turno do caído/ })` (`:53`).
- Diagnóstico: o workflow funcionou ponta a ponta no Ubuntu (install, browsers, build, servidor efêmero, seed, 70 execuções, teardown, artefato). A queda é de **teste/tempo** (a prova consome o orçamento de 60 s no projeto desktop; no mobile passa) — **não** é problema de `ci.yml`.
- Ação tomada: **nenhuma correção de teste/código neste card** (regra do card; Q1/Q2 cobrem). `workflow_fixed = false` — nenhuma alteração em `.github/workflows/ci.yml`.

## Segunda run (disparada pelo commit de docs deste card) — verde

- Commit/sha: `75d065d` (`docs(ci): primeira execucao do CI`) · push `46330d3..75d065d`
- Run id: **`52706022389`** — https://github.com/VoidMainUser/mestral-rpg-app/actions/runs/52706022389
- Início 07:48:11Z → fim 07:52:06Z (~4 min) · conclusão **`success`**

| Job | Conclusão | Início → fim (UTC) |
|---|---|---|
| `test-server` | success | 07:48:18 → 07:48:34 |
| `test-web` | success | 07:48:17 → 07:48:30 |
| `e2e` | success | 07:48:19 → 07:52:05 |

- O teste que falhou na 1ª run (`05-combate.spec.mjs:8`, `desktop-1280x720`) **passou** aqui, com o mesmo workflow (`ci.yml` inalterado). Confirma que a falha da 1ª run foi **flaky/tempo do teste**, não do workflow nem do ambiente Linux.

## Terceira run (commit de registro da 2ª + `9db5a79` de outro card carregado junto) — failure

- SHA empurrado: `9cc9a5850619c6436c63f8e8ef07da74450699cb` (push `75d065d..9cc9a58`, inclui `9db5a79` `fix(server): correcoes dos achados do beta` de outro card que entrou na `main` local durante o trabalho — **não** foi commit meu; meu commit é `9cc9a58`).
- Run id: **`52706641750`** — https://github.com/VoidMainUser/mestral-rpg-app/actions/runs/52706641750 · 07:52:32Z → 07:59:38Z (~7 min) · conclusão **`failure`**
- `test-server` **success** · `test-web` **success** · `e2e` **failure** — **68 passed, 2 failed**.
- Falha: **o mesmo teste** `app/e2e/tests/05-combate.spec.mjs:8` agora nos **dois** projetos (`desktop-1280x720` e `mobile-360x800`), mesmo sintoma (`Test timeout of 60000ms exceeded` na espera do banner/botão «Pular turno do caído»; `:46`, `:53`).
- Leitura: confirma que `05-combate.spec.mjs:8` é **instável** (passou na 2ª run, falhou na 1ª e na 3ª, alternando o projeto). Não é o workflow; segue para Q1/Q2. O `9db5a79` (limites de socket WS/config, outro card) entrou junto nessa run — não parece relacionado ao laço de turno, mas fica anotado.

## Registro em documento

- `docs/operacao/ci.md`: status atualizado com a primeira execução (data, run id, sha, resultado por job).

## O que NÃO foi verificado

- Não rodei a suíte localmente para reproduzir a falha do `05-combate` desktop (fora do escopo — Q1/Q2).
- Não baixei/inspecionei os traces (`trace.zip`, screenshots) do artefato `e2e-artefatos-falha-1`.
- `deploy.yml` continua **não** exercitado (segue desligado, sem `FLY_API_TOKEN`).
- Não verifiquei proteção de branch/required checks na `main`; só 3 runs observadas.
- Não baixei/inspecionei traces das runs 1 e 3.

## Fontes (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\.github\workflows\ci.yml` — workflow exercitado (inalterado).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\05-combate.spec.mjs` — teste que falhou (`:8`, `:46`, `:53`).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\playwright.config.mjs` — `retries: 1`, projetos desktop/mobile, artefatos.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\docs\operacao\ci.md` — documentação do CI (atualizada com a primeira execução).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\e2e-achados.md` — flakiness conhecida da suíte e2e.
- Run: https://github.com/VoidMainUser/mestral-rpg-app/actions/runs/52704964674
