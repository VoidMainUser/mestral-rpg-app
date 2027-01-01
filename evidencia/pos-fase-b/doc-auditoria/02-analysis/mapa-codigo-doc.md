# Mapa doc ↔ código (evidência dupla)

Cada afirmação corrigida tem doc (arquivo:linha após a correção) e evidência no código/estado. A tabela completa das 42 correções está em [`../../doc-auditoria.md`](../../doc-auditoria.md).

| Tema | Doc corrigido | Evidência (código / execução) |
|---|---|---|
| Rotas HTTP | `README.md:94,112,218`, `docs/api/referencia.md:3,216`, `app/README.md:108`, `docs/operacao/ci.md` | `app/server/test/contrato-rotas.test.js:12-105` (88 rotas) + `grep` 90 chamadas (90 − 2 de `test-support.route.js:15-37`) = **88**; 20 arquivos `.route.js` |
| Rotas SPA | `README.md:95,212` | `app/web/src/router.js:7-24` (`ROTAS` = 50 entradas; `/setup` e `/primeiro-acesso` redirecionam — ADR-0021) |
| Migrações/schema | `README.md:7,94`, `app/README.md:39`, `modelo-dados.md:4`, `runbook.md:15` | `app/server/migrations/001-init.sql … 014-auth-v2.sql`; live `/api/health` → `schemaVersion:"014-auth-v2.sql"` |
| Testes | `README.md:42,213`, `app/README.md:80`, `ci.md:19-20` | `cd app && npm test -w server` → **32/229**; `npm test -w web` → **22/223** (31/12/2026) |
| E2E | `README.md:58`, `app/README.md:93`, `ci.md:21` | `app/e2e/tests/01…18` (18 specs, 84 `test()`) |
| Propostas futuras entregues | `README.md:232-261` | Rotas: `POST /api/auth/forgot-password` (`auth.route.js:454`), `POST /api/auth/reset-password` (`:524`), `DELETE /api/campaigns/:campaignId/memberships/me` (`campaigns.route.js:333`, `409 gm_must_transfer`), `POST /api/auth/change-password` (`password-change.route.js`), `POST /api/auth/set-password` (`auth.route.js:729`). ADRs 0017/0020/0022 |
| Tradução PT-BR | `README.md:261`, `runbook.md:204-209`, `proposta.md:3` | `app/server/catalog/pt-BR/manifest.pt-BR.json` → `entries:198`; `evidencia/pos-fase-b/pt5-fase2.md` (183/183), `pt3-condicoes.md` (15/15); `.github/workflows/ci.yml` → passo `Lint de invariantes i18n (EN×PT)` |
| Auth v2 implementado | `auth-v2/arquitetura-auth.md:3`, `contrato-auth.md:3`, `modelo-auth.md:3`, `implementacao-backend.md:3`, `implementacao-web.md:3`, `README.md:3,14` | `app/fly.toml` `GOOGLE_CLIENT_ID`; live `/api/auth/status` → `providers:{google:true,email:true}`, `setupRequired:false`; `evidencia/pos-fase-b/deploy-auth.md` (U9, v12, schema 014) |
| Domínio/links | `dominio.md:49,67,124,130`, `runbook.md:8`, `deploy-fly.md:4` | `app/fly.toml:18-20` (`CANONICAL_ORIGIN`); `app/server/src/config.js:74-89,118-133`; `app/server/src/app.js:233-246` (301 `www`→apex); ADR-0023; live DNS `nslookup` (DMARC/DKIM/SPF) |
| Envs auth v2 | `app/README.md:59-67` | `app/server/src/config.js:79,94,96,98,102,107,114,118,147,152` |
| Contrato/duplicidade | `contrato-api.md:32,51` | `app/server/src/routes/password-change.route.js` (rota única); `docs/api/referencia.md` §10 |
| ADRs | `README.md:98,210`, índice de artefatos | `ls decisoes/ADR-*.md` → 23 (ADR-0001…ADR-0023) |
| Scripts/ops ausentes | `arquitetura.md:4`, `plano-implementacao.md:48`, `deploy-fly.md:4` | `ls app/scripts` (5 scripts + server: `catalog-ptbr.mjs`, `i18n-lint.mjs`); `.github/workflows/` só `ci.yml` e `deploy.yml`; sem `ops/` versionado |

## Convenções aplicadas

- **Código é a fonte da verdade**; contagens medidas com comando real (não copiadas de outro doc).
- **Histórico datado não se reescreve**: `gate-0/`, `gate-1/`, `evidencia/` antigos e ADRs (decisão) ficaram intactos; docs datados receberam nota de atualização no topo em vez de reescrita do corpo.
- **Propostas futuras**: tabela viva → linhas entregues removidas + bloco «Entregues desde…» com evidência; tradução atualizada no lugar (em andamento).
- **Sem invenção**: o que não pôde ser confirmado ficou como dúvida no relatório §3.
- **EOL preservado** (CRLF nos arquivos Windows) e só docs do lane editados.

SOURCES (LAYER 2 NAVIGATION)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\doc-auditoria\03-dossiers\verificacao.md
 -> saídas reais de testes, contagens, curl e nslookup
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\doc-auditoria\03-dossiers\arquivos-alterados.md
 -> arquivos alterados e itens fora do lane
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\doc-auditoria.md
 -> tabela completa das 42 correções
