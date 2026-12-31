# Evidência — FIX-RT2 · Ajustes da revisão R13 (FIX-RT / BETA-RT-02) — REV14-01…04

**Card:** FIX-RT2 (`t_c8144dfe`) · **Data:** 2026-12-31
**Revisão de origem:** `app\docs\fase-b\auth-v2\revisao-fix-rt.md` (R13, `t_1396e95c`, commit `2d1c6d4`, sobre `57cbe9f`) — 0 bloqueadores · 1 atrito · 3 polimentos.
**HEAD de partida:** `2d1c6d4` (`docs(review): revisao do FIX-RT`)
**DESTINO editado:** `app\server\src\transfer\import.js`, `app\server\src\routes\transfer.route.js`, `app\server\test\fix-rt-dedup.test.js`, `docs\api\referencia.md`, `app\docs\fase-b\contrato-api.md`, `ux\00-inventario-funcional.md`, `evidencia\pos-fase-b\fix-rt2.md` (este arquivo).
**Não tocado:** `app\web\`, `web\` do original (não lido), migrações, dados/campanhas reais; sem `kanban_create`; **sem push**.

## 1 · Achados → correção → arquivo → teste

| Achado | Correção aplicada | Arquivo | Teste |
|---|---|---|---|
| **REV14-01** (Atrito) — reexport pós-deploy de campanha legada duplicava 1×: a linha antiga guardou a chave legada `hash(payload com exportedAt₁)`; reexport gera `[canônica, hash(payload₂)]` e nenhuma casa. | `promoteLegacyImportKey(db, {campaignId, importKeys})`: `UPDATE campaigns SET request_id=<canônica> WHERE id=? AND request_id IN (<legadas>)`, executado **dentro da transação** no acerto do dedup (e em transação própria na rota). O índice único de `campaigns.request_id` protege a corrida; `changes=1` confirma; `changes=0`/`SQLITE_CONSTRAINT` → a linha já está na canônica e o dedup segue. O próximo reexport (outro `exportedAt`) casa pela canônica promovida. | `app\server\src\transfer\import.js:83-113` (helper), `:158-165` (transação); `app\server\src\routes\transfer.route.js:94-102` | `fix-rt-dedup.test.js` **(f)** `:210-270` — linha legada + import do reexport → `200 deduped` no id legado, contagem 1, `request_id` promovido à canônica; 2º reexport (novo `exportedAt`) → `200 deduped`, contagem 1; reimport do 1º → idem. |
| **REV14-02** (P) — caso (a) mutava `exportedAt` à mão; não provava corpo estável fora o carimbo. | Caso (a) agora faz um **2º `GET /export` real** da campanha inalterada (helper `exportar`, com espera de 5 ms para o ISO ms mudar), assevera `exportedAt` diferente e importa esse corpo → `200 deduped`; mantém o arquivo congelado → `200`. | `app\server\test\fix-rt-dedup.test.js:82-107` | **(a)** `:82-107` |
| **REV14-03** (P) — dedup rodava antes da validação: export já importado sem `exportedAt` devolvia `200 deduped` em vez de `400`. | `parseCampaignImport(request.body)` (pura, sem escrita) roda **antes** do dedup/`requestId`; `TransferError` → `400 invalid_input`. O dedup continua antes do limiter e o import também revalida dentro de `importCampaignExport`. | `app\server\src\routes\transfer.route.js:64-76` | `fix-rt-dedup.test.js` **(g)** `:272-285` — export já importado sem `exportedAt` → `400 invalid_input` (+ `exportedAt` não-string → `400`), contagem inalterada. |
| **REV14-04** (P) — docs diziam «mesmo arquivo» e tinham linhas defasadas. | Redação atualizada para «mesmo conteúdo ignorando o `exportedAt` de topo + mesmo importador → `200`; editado → `201` retrato novo» + validação antes do dedup + promoção da chave legada; referências de linha de `transfer.route.js`/`transfer/import.js` recalculadas no HEAD. | `docs\api\referencia.md:176-181`; `app\docs\fase-b\contrato-api.md:200-201`; `ux\00-inventario-funcional.md:94,253-254,342,447-448,505` | conferido por leitura contra o HEAD |

## 2 · Testes — execução real

Vitest 5.1.2 (Node v22.22.3, nesta máquina):

- `cd app\server && npx vitest run test/fix-rt-dedup.test.js` → **1 arquivo · 7/7** ((a)…(g)).
- `cd app\server && npm test` → **30 arquivos · 186/186 testes passaram** (baseline R13: 30/184; +2 novos: (f) e (g); (a) endurecido; zero regressão).
- `git status` limpo após o commit local `fix(server): ajustes da revisao R13 (dedup legado, validacao, docs)`.

## 3 · Observações de escopo

- Nada foi apagado em dados reais; a promoção é um `UPDATE` de `request_id` na linha que já casou a chave legada (não cria/apaga campanha).
- `app\web\` não foi tocado; `web\` do original não foi lido.
- Sem push (deploy fica para o card de deploy).

## SOURCES (NAVEGAÇÃO — EVIDÊNCIA)

- `app\docs\fase-b\auth-v2\revisao-fix-rt.md` → achados REV14-01…04 e correções mínimas apontadas.
- `app\server\src\transfer\import.js` → `promoteLegacyImportKey`, `findImportedCampaign`, `importCampaignExport`.
- `app\server\src\routes\transfer.route.js` → validação antes do dedup, dedup promovendo chave legada.
- `app\server\test\fix-rt-dedup.test.js` → casos (a)…(g).
- `docs\api\referencia.md`, `app\docs\fase-b\contrato-api.md`, `ux\00-inventario-funcional.md` → redação e linhas atualizadas.
- `evidencia\pos-fase-b\fix-rt.md` → evidência do FIX-RT original (BETA-RT-02).
