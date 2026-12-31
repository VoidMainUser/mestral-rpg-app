# Evidência — FIX-RT · BETA-RT-02: reimportar export já importado duplicava a campanha (dedup)

**Card:** FIX-RT (`t_89aaf174`) · **Data:** 2026-12-31
**Achado de origem:** `evidencia\beta\reteste.md` §3 — **BETA-RT-02** (Q4, commit `1a58a81`): reimport com reexport → `201+201`, 3 mesas `BETA-RT` em prod.
**HEAD de partida:** `1a58a81` (`docs(beta): reteste pos-correcoes`)
**DESTINO editado:** `app\server\src\transfer\import.js`, `app\server\src\routes\transfer.route.js`, `app\server\test\fix-rt-dedup.test.js` (novo), `evidencia\pos-fase-b\fix-rt.md` (este arquivo).
**Não tocado:** `app\web\`, `docs\`, `app\docs\`, `ux\`, `migrations\`, dados/campanhas reais (as 3 `BETA-RT` de prod seguem intactas); original somente leitura (`web\` do original não lido); sem `kanban_create`; **sem push**.

## 1 · Causa raiz

O dedup por conteúdo **existe** (BE-11/MEL-24) e guarda a chave em `campaigns.request_id` (prefixo `import-`, índice único da migração 010). A chave era:

`campaignImportKey(userId, payload)` = `sha256('mestral-campaign-import-v1\n' + userId + '\n' + canonicalJson(payload))` em `app\server\src\transfer\import.js`.

`canonicalJson(payload)` percorria o **arquivo de export inteiro**, incluindo o campo de topo **`exportedAt`**. E `buildCampaignExport` gera `exportedAt = toDate(now).toISOString()` a cada `GET /api/campaigns/:id/export` (`app\server\src\transfer\export.js:83`) — é o carimbo do ato de exportar, não um dado da campanha.

Consequência: exportar a mesma campanha inalterada duas vezes produz arquivos com conteúdo de campanha idêntico, mas `exportedAt` diferente → hash diferente → `findImportedCampaign` não acha a campanha da 1ª importação → o 2º POST cria outra campanha (**201 de novo**). O dedup só disparava para o **arquivo congelado byte-idêntico** (o teste existente `export-import.test.js` cobria só esse caso).

Verificação do RED antes da correção (probe temporário, `app.inject` no app real, removido depois): `GET /export` → `POST /import` **201**; mesmo payload com `exportedAt` +60 s → `POST /import` **201** (esperado 200 `deduped`).

> Observação: o relatório do Q4 não distinguia "POST idêntico" de "reexport + POST"; a causa só podia ser o `exportedAt`, porque todo o resto do export é leitura estável do banco (ordenações fixas por `created_at`/`rowid`/`id` — conferido em `export.js`). O arquivo byte-idêntico continua deduplicando (teste (a), 3º POST).

## 2 · Correção

**Decisão (mantida a do contrato BE-11/MEL-24, sem mudar contrato HTTP):** reimportar o mesmo export na mesma conta responde **idempotente `200 { campaignId, deduped: true }`** com a campanha existente (não 409) — é o que a UI/front já trata («Você já importou este arquivo — abrindo a campanha existente», AC-060) e o que `POST /api/campaigns/import` já devolvia para o arquivo congelado.

Chave de dedup passa a ser pelo **conteúdo estável** do export:

- `stableImportPayload(payload)` remove **apenas** o `exportedAt` de topo (metadado de envelope, volátil).
- `campaignImportKey(userId, payload)` = `importKeyHash(userId, stableImportPayload(payload))` — mesma chave para o mesmo export reexportado (só o carimbo mudou). `userId` continua no hash → outra conta gera campanha própria (permitido).
- **Chave legada (compatibilidade de leitura):** campanhas importadas **antes** desta correção guardaram em `request_id` o hash **com** `exportedAt`. `legacyCampaignImportKey(userId, payload)` reproduz esse hash antigo e é consultado **junto** com a chave canônica (`campaignImportKeys` → `[canônica, legada]`, só leitura). Grava-se sempre a **canônica**. Assim o retry do arquivo exato de uma importação pré-deploy continua deduplicando (teste (e)) — sem isso, o deploy regrediria esse caso.
- `findImportedCampaign(db, importKeyOrKeys, userId)` aceita string (legado) ou lista de chaves (`WHERE c.request_id IN (…)`), mantendo o escopo pelo membership do chamador (S-03/BF).
- `importCampaignExport` recebe `importKeys` (lista; fallback calcula) e usa `keys[0]` (canônica) no `INSERT`; a checagem dentro da transação e o tratamento de `SQLITE_CONSTRAINT` (corrida) usam todas as chaves.
- `transfer.route.js`: `campaignImportKeys(request.user.id, request.body)` na checagem pré-cota (inalterada a ordem: `requestId` explícito → dedup por conteúdo → cota → import). Sem migração nova, sem mudança de formato v1/v2, sem mudança de resposta/201/200/400/413/429.

**Decisão sobre export reeditado (teste (c)):** o dedup é por **conteúdo**. Só o metadado de envelope (`exportedAt`) é ignorado; **nome, datas, coleções** seguem no hash. Então um export cujo conteúdo mudou (ex.: campanha renomeada → `campaign.name` e `campaign.updatedAt` novos) **não** é o mesmo export: cria campanha nova (`201`). Devolver a importação antiga esconderia a edição do usuário. Reimportar esse novo retrato é idempotente (`200 deduped`).

Arquivos:
- `app\server\src\transfer\import.js` — `importKeyHash`, `stableImportPayload`, `campaignImportKey` (canônica), `legacyCampaignImportKey` (só leitura), `campaignImportKeys`, `findImportedCampaign` (string | lista), `importCampaignExport` (`importKeys`, `keys[0]` gravado).
- `app\server\src\routes\transfer.route.js` — usa `campaignImportKeys`/`findImportedCampaign(lista)`; passa `importKeys` ao import.
- `app\server\test\fix-rt-dedup.test.js` (novo) — 5 testes.

## 3 · Testes (novos — `app\server\test\fix-rt-dedup.test.js`)

| # | Caso | Esperado / verificado |
|---|---|---|
| (a) | `GET /export` → import `201`; mesmo payload com **`exportedAt` novo** (reexport) → import | **`200 { campaignId, deduped: true }`** e **1** campanha; 3º POST com o arquivo congelado → **200** mesmo id; contagem de campanhas importadas do usuário = 1 |
| (b) | Dois exports de conteúdo diferente (duas campanhas) → import cada um | **2** campanhas (`201` + `201`, ids distintos); reimport do 2º → `200 deduped` no id dele; contagem = 2 |
| (c) | Campanha renomeada por `PATCH /api/campaigns/:id` → novo `GET /export` (`name`+`updatedAt` novos) → import | **`201`** campanha nova com o nome novo (decisão: conteúdo mudou = retrato novo); reimport desse export → `200 deduped`; contagem = 3 |
| (d) | **Outra conta** importa o mesmo arquivo | **`201`** campanha própria (id diferente da conta A); reimport → `200 deduped` no id dela; campanha da conta A intacta |
| (e) | Campanha importada **antes** da correção (linha com `request_id` = chave legada, hash com `exportedAt`) recebe o mesmo arquivo de volta | **`200 { campaignId: <legada>, deduped: true }`** — a leitura da chave legada preserva o dedup pré-deploy |

Comandos reais (nesta máquina, Node v22.22.3, Vitest 5.1.2):

- RED (probe temporário, removido): `npx vitest run test/fix-rt-red-probe.test.js` → `expected 201 to be 200` (reexport com `exportedAt` novo).
- `cd app\server && npx vitest run test/fix-rt-dedup.test.js` → **1 arquivo, 5/5**.
- `cd app\server && npm test` → **30 arquivos, 184/184 testes passaram** (baseline antes: 29 arquivos, 179/179; +5 novos, zero testes herdados ajustados).
- `git status` limpo após o commit local (`fix(server): dedup no reimport de export`).

## 4 · O que ficou de fora e por quê

- **Contrato/documentação** (`docs\api\referencia.md`, `app\docs\fase-b\contrato-api.md`, `ux\00-inventario-funcional.md`): fora do destino autorizado do card. A frase do contrato («mesmo arquivo+mesmo importador → `200 {campaignId, deduped:true}`») continua verdadeira — agora também para o mesmo export reexportado (só `exportedAt` diferente); os números de linha citados nessas docs em `transfer\import.js`/`transfer.route.js` ficaram defasados (+~40 linhas) e devem ser atualizados no card de docs, se houver.
- **Dados de prod:** as 3 campanhas `BETA-RT` duplicadas continuam no banco (o card proíbe apagar dados reais). Campanhas já importadas antes do deploy seguem deduplicando o arquivo exato via chave legada; a chave legada nunca é gravada de novo.
- **Export do próprio importado (outro fluxo):** exportar a campanha *importada* e reimportar não é «o mesmo export» — o conteúdo difere (membros, `ownerEmail`, timestamps da cópia) e cria campanha própria, por desenho do dedup por conteúdo.
- **Frontend/Web e deploy:** não tocados (push/deploy ficam para o card de deploy).

## SOURCES (NAVEGAÇÃO — EVIDÊNCIA)

- `evidencia\beta\reteste.md` §3 (BETA-RT-02) → achado original (passos, esperado, obtido, causa provável).
- `app\server\src\transfer\export.js:83` → `exportedAt = toDate(now).toISOString()` (campo volátil gerado a cada GET /export).
- `app\server\src\transfer\import.js` → `stableImportPayload`, `campaignImportKey`, `legacyCampaignImportKey`, `campaignImportKeys`, `findImportedCampaign`, `importCampaignExport`.
- `app\server\src\routes\transfer.route.js` → `POST /api/campaigns/import` (dedup por conteúdo antes da cota).
- `app\server\test\fix-rt-dedup.test.js` (novo) → casos (a)…(e).
- `app\server\test\export-import.test.js` → dedup do arquivo congelado pré-existente (continua verde).
- `app\server\migrations\010-request-idempotency.sql` → índice único `campaigns.request_id`.
