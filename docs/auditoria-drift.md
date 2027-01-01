# Auditoria de drift docs ↔ código (30/12/2026)

> **Atualização (31/12/2026):** este documento registra a auditoria de **30/12/2026** — os números de rotas/testes/migrações abaixo são históricos daquela data. No estado de 31/12/2026: **88 rotas HTTP** (20 arquivos de rota), migrações **001–014** (schema `014-auth-v2.sql`), testes **server 32 arquivos · 229/229** e **web 22 arquivos · 223/223**, release **v14** (não `v3`). Os drifts **D1, D5, D6, D7** foram corrigidos nesta rodada (README raiz, `CONTRIBUTING.md`, contagens); **D3/D4** seguem reais (sem `ops/`/`backup.yml` neste repo); **D2** foi anotado em `arquitetura.md`/`plano-implementacao.md`; relatório da rodada em `evidencia/pos-fase-b/doc-auditoria.md`.
>
> Método (`doc-code-coherence-audit`): cada afirmação confrontada com o código/config atual, com evidência dos dois lados (`arquivo:linha`). Classificação: **Erro** (contradiz o código) · **Desatualizado** (era verdade na data do doc) · **Lacuna** (existe no código, falta no doc) · **Ambíguo** (duas versões) · **Estilo**. Em todos os casos **o código está certo**. “Correção feita” = nos docs deste card; “recomendada” = nos docs de outros cards (não reescritos aqui). Histórico datado (`gate-0\`, snapshot B5) só é sinalizado, nunca reescrito.

**O que confere:** 75 rotas HTTP registradas (`grep app.(get|post|put|patch|delete) app/server/src/routes/` = 75; 18 arquivos de rota), migrações 001–013 presentes, `fly.toml`/`Dockerfile`/`litestream.yml` coerentes entre si, contrato de API §1–§5 substancialmente fiel ao código (5 divergências pontuais em D13). Testes ao vivo neste card: server 18 arquivos · 105/105, web 12 arquivos · 118/118 (`npm test -w server/-w web`), `npm run smoke` → `SMOKE OK`.

## Achados (ordenados por gravidade)

### Erro

- **D1 · Contagem de testes do web desatualizada no README da raiz.** Doc: `README.md:42`, `:95`, `:201` dizem “web: 10 arquivos · 97/97”. Código: `app/web/test/` tem 12 arquivos e a suíte roda **118/118** (exit real em 30/12/2026); `docs/operacao/ci.md:21` já diz 12/118. *Classificação:* Desatualizado (era 97 no FF; P1/P2 adicionaram `pwa-atualizacao`/`pwa-instalacao`). *Correção:* **feita** nos docs deste card (`app/README.md`, contagens novas); recomendada no `README.md:42,95,201` fora da seção Documentação (ver §Correções).

- **D2 · Scripts de `app/scripts/` citados não existem.** Doc: `app/docs/fase-b/arquitetura.md:192` lista `catalog-build.mjs`, `backup-externo.mjs`, `e2e-smoke.mjs` como “cópia adaptada”; `app/docs/fase-b/plano-implementacao.md:48` idem. Código: `app/scripts/` contém só `backup.mjs`, `build.mjs`, `restore.mjs`, `smoke.mjs`, `start-runtime.mjs` (`git ls-files app/scripts`); `implementacao-servidor.md:157` admite que `catalog-build` “não foi portado”. *Correção recomendada:* remover os três nomes de `arquitetura.md:192`/`plano-implementacao.md:48` (ou marcar “não portado”).

- **D3 · Alerta `MestralOOM`/Grafana e `ops/prometheus-alerts.yml` não existem neste repo.** Doc: `README.md:145` (“alerta `MestralOOM` no Grafana”), `arquitetura.md:276`, `deploy-fly.md:117` (“copiar `ops/prometheus-alerts.yml`”). Código: não há `app/ops/` nem `ops/` versionado (`git ls-files | grep ops/` vazio); o disponível é `/api/metrics` + `rssMb` no health (`health.route.js:179-295`). *Correção:* runbook §7 documenta só o que existe; recomendada: rebaixar as citações a “proposta do dono” no README/arquitetura.

- **D4 · Workflow de backup externo diário não existe neste repo.** Doc: `deploy-fly.md:94-96`, `:115-116` descrevem `backup.yml` + `scripts/backup-externo.mjs` como fatos herdados/planejados. Código: `.github/workflows/` tem só `ci.yml` e `deploy.yml`; `app/scripts/` sem `backup-externo.mjs`; `docs/operacao/ci.md:127-129` registra a ausência. *Correção:* runbook §5.1/§6 assume backup só local; recomendada: anotar “não portado” em `deploy-fly.md` §3/§4.

### Desatualizado

- **D5 · `README.md` da raiz não cita CI/runbook/API novos.** Doc: `README.md` (íntegra) sem seção de operação; mapa de pastas `:92-102` sem `docs/`. Código: `.github/workflows/ci.yml`+`deploy.yml` (P2) e `docs/operacao/ci.md` existem. *Correção:* **feita** — seção “Documentação” nova no `README.md` (item 5 do card).

- **D6 · `CONTRIBUTING.md:9-10` diz “sem remote, repositório puramente local”.** Código: `git remote -v` mostra `origin https://github.com/VoidMainUser/mestral-rpg-app.git` e o repo foi publicado (README `:8`). *Classificação:* Desatualizado. *Correção recomendada:* atualizar a convenção (push só com autorização continua valendo; “sem remote” não).

- **D7 · Release em produção citada no README está velha.** Doc: `README.md:7` “release `v3`”. Ao vivo (`flyctl releases` 30/12/2026): releases `v1`–`v5` completas. *Correção recomendada:* remover o número (release muda a cada deploy) ou atualizar a cada BFly.

- **D8 · Fluxo de reset de senha descrito como vivo em docs antigos.** Doc: `gate-0/relatorio.md:72,105,142,149` (histórico Gate 0 — **só sinalizado**, não reescrever), `seguranca.md:101-102,148-151,237` (snapshot B5 pré-correções, já sinalizado em `seguranca.md:298`), `arquitetura.md:222` (“6 chars”). Código: sem `password-reset*.js`; troca autenticada em `password-change.route.js:24-41`. *Correção:* nada a fazer nos históricos; já corrigido em `contrato-api.md:214` e no §8 de `seguranca.md`. Recomendada: nota de supersessão em `arquitetura.md:222`.

### Lacuna

- **D9 · Sem runbook/referência de API/guia de dev antes deste card.** Código tinha 75 rotas + WS + operação Fly sem doc operacional único (só `deploy-fly.md` B1 + `ci.md` P2). *Correção:* **feita** — `docs/operacao/runbook.md`, `docs/api/referencia.md`, `app/README.md` (itens 1–3 do card).

- **D10 · `app/README.md` não existia.** Código: `app/` é a raiz dos workspaces (`app/package.json:9-12`) sem README próprio; o “como rodar” vivia só no README da raiz `:18-61`. *Correção:* **feita** (item 3).

### Ambíguo

- **D11 · `change-password` duplicada no contrato.** Doc: `contrato-api.md:45` (§2.1) e `:212` (§2.17) descrevem a mesma rota; contagem `:32` diz “70” vs `:4` “69+6=75”. Código: 1 rota, 75 no total. *Correção recomendada:* §2.1 vira ponteiro para §2.17; título `:32` → “69+1” ou “75”. (Detalhe em D13/K1/K3.)

- **D12 · `1008`/`1013` e presença do WS.** Doc: contrato §5.1–5.3 (`contrato-api.md:378,394`) cita 1008/1013 e presença “ao encerrar o hub”. Código confirma (`ws.js:448`, `:149`, `:553-555`) — sem divergência; registrado para fechar a checagem (não é achado contra o código).

### Estilo

- **D13 · Evidências do contrato apontam para o repo original.** Doc: `contrato-api.md:5` (“relativo a `C:\...\mestral-rpg-app\`”). Código atual: `app/server/src/…` deste repo. *Correção recomendada:* trocar a base na próxima revisão do contrato. (Divergências K1–K5 detalhadas em `docs/api/referencia.md` §9.)

## Correções feitas neste card × recomendadas

| Feita (neste commit) | Recomendada (docs de outros donos) |
|---|---|
| `docs/operacao/runbook.md` (novo) — Fly, deploy/rollback, dados/WAL, backup/restore, segredos (só nomes), logs/health, escala, incidente | `arquitetura.md:192,276` — remover scripts/`ops/` inexistentes (D2/D3) |
| `docs/api/referencia.md` (novo) — 75 rotas + WS do código, divergências K1–K5 | `deploy-fly.md` §3/§4 — marcar `backup.yml`/`backup-externo` como não portados (D4) |
| `app/README.md` (novo) — guia de dev com comandos dos `package.json` | `README.md:42,95,201` — web 12 arquivos · 118/118 (D1); `:7` — tirar “v3” (D7); `:145` — `MestralOOM` como proposta (D3) |
| `README.md` — seção “Documentação” (D5) | `CONTRIBUTING.md:9-10` — remote existe; push exige autorização (D6) |
| `docs/auditoria-drift.md` (este arquivo) | `contrato-api.md:5,32,45` — base de evidências, contagem, duplicidade (D11/D13); `arquitetura.md:222` — nota supersessão reset (D8) |

## Não verificável

- **Estado ao vivo do Fly além do conferido:** `flyctl status/volumes/releases/secrets list` foram rodados (30/12/2026); existência de dashboards Grafana/alertas externos não é verificável do repo.
- **e2e em Linux/CI:** suíte validada no Windows; primeiro run no GitHub Actions depende do push autorizado (`docs/operacao/ci.md:111-114`).
- **Histórico pré-BF** (`gate-0/`, corpo B5 de `seguranca.md`): descrito como era à época; não reescrito por design.

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\README.md` · `CONTRIBUTING.md` · `gate-0\relatorio.md` → afirmações auditadas (linhas citadas por achado).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\` (`arquitetura.md`, `contrato-api.md`, `deploy-fly.md`, `seguranca.md`, `plano-implementacao.md`, `implementacao-servidor.md`) → docs B1 confrontados.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\` (`routes/`, `ws.js`, `config.js`, `health.route.js`) · `app\scripts\` · `.github\workflows\` → código/config como verdade.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\docs\api\referencia.md` → divergências K1–K5 rota a rota.
