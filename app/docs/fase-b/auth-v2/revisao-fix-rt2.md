# R13b · Re-review curto do FIX-RT2 — confirmar REV14-01…04

- **Card:** R13b (`t_250ef0dc`; DESTINO `app\docs\fase-b\auth-v2\revisao-fix-rt2.md`) · **Data:** 2026-12-31.
- **HEAD revisado:** `c9cd07f64c81ca30796d306004c0e6f22018c8e5` («fix(server): ajustes da revisao R13 (dedup legado, validacao, docs)»), filho de `2d1c6d4` («docs(review): revisao do FIX-RT»). Diff do FIX-RT2: 7 arquivos — `app\server\src\transfer\import.js`, `app\server\src\routes\transfer.route.js`, `app\server\test\fix-rt-dedup.test.js`, `docs\api\referencia.md`, `app\docs\fase-b\contrato-api.md`, `ux\00-inventario-funcional.md`, `evidencia\pos-fase-b\fix-rt2.md` (194+/20−). **Local, sem push** (o deploy empurra).
- **Método:** leitura de `revisao-fix-rt.md` (REV14-01…04), `evidencia\pos-fase-b\fix-rt2.md`, diff `2d1c6d4..c9cd07f` e código/testes/docs no HEAD item a item; **suíte real `cd app\server && npm test` executada por este R13b: Vitest 5.1.2 — 30 arquivos · 186/186 testes (6,5 s)** (baseline R13: 184 + 2 novos (f)(g), (a) endurecido, zero regressão). **Nada corrigido** — só este arquivo. `web\` do original não tocado nem lido.
- **Não tocado:** `app\web\`, migrações, dados reais (nenhum DELETE; a promoção REV14-01 é `UPDATE` de `request_id` na linha que já casou, sem criar/apagar campanha).

---

## 1 · Veredito

**APROVADO — REV14-01…04 todos CORRIGIDOS (4/4), 0 abertos.**

O FIX-RT2 fechou os quatro resíduos do R13 com correções mínimas e testes que provam o comportamento exato pedido: a chave legada é promovida à canônica ao acertar o dedup (protegida pelo índice único `idx_campaigns_request` e por transação), o caso (a) usa 2º `GET /export` real com carimbo diferente asseverado, o envelope é validado **antes** do dedup (sem `exportedAt` → `400 invalid_input`, dedup segue antes do limiter) e os 3 docs de contrato ganharam a redação nova com linhas recalculadas. Nada novo quebrado: suíte 186/186.

**Contagem:** CORRIGIDOS **4** · ABERTOS **0** (0 bloqueadores · 0 atritos · 0 polimentos).

---

## 2 · REV14-01…04 — item a item

| Achado | Estado | Evidência no HEAD |
|---|---|---|
| **REV14-01** — reexport pós-deploy de importação pré-FIX duplicava 1× (chave legada `hash(payload₁)` nunca casa com `[canônica, hash(payload₂)]`) | **CORRIGIDO** | `app\server\src\transfer\import.js:90-113` (`promoteLegacyImportKey`: `UPDATE campaigns SET request_id=<canônica> WHERE id=? AND request_id IN (<legadas>)`, `changes===1` confirma, `SQLITE_CONSTRAINT` → `false` e dedup segue); chamado dentro da transação no acerto (`import.js:158-165`, `importCampaignExport`) e em transação própria na rota (`routes\transfer.route.js:95-101`); índice único `app\server\migrations\010-request-idempotency.sql:9` (`idx_campaigns_request`) barra a corrida. **Teste novo (f)** `fix-rt-dedup.test.js:210-270`: linha legada importada de novo → `200 deduped` no id legado, `request_id` promovido à canônica (`:248-252`), 2º reexport (`exportedAt` novo) → `200`, contagem segue 1. |
| **REV14-02** — teste (a) simulava o reexport à mão (mutava `exportedAt`), sem provar corpo estável | **CORRIGIDO** | `fix-rt-dedup.test.js:87-99`: 2º `GET /export` **real** via helper `exportar` (`:65-70`), `expect(reexportado.exportedAt).not.toBe(exportado.exportedAt)` (`:94`), importa **esse** corpo → `200 {campaignId, deduped:true}`, contagem 1; arquivo congelado segue `200` (`:101-105`). |
| **REV14-03** — dedup antes da validação devolvia `200 deduped` sem `exportedAt` (ou inválido) | **CORRIGIDO** | `app\server\src\routes\transfer.route.js:69-76`: `parseCampaignImport(request.body)` (pura) antes de `campaignImportKeys`/dedup; `TransferError` → `400 invalid_input`. Dedup segue antes do limiter (`:94-102` antes de `:104-114`). `importCampaignExport` revalida dentro (`import.js:144`). **Teste novo (g)** `fix-rt-dedup.test.js:272-285`: export já importado sem `exportedAt` → `400 invalid_input`; `exportedAt:123` → `400`; contagem inalterada. |
| **REV14-04** — docs diziam «mesmo arquivo» e linhas defasadas | **CORRIGIDO** | Redação «mesmo conteúdo ignorando o `exportedAt` de topo + mesmo importador → `200`; editado → `201` retrato novo» nos 3 docs: `docs\api\referencia.md:176-181` (POST import), `app\docs\fase-b\contrato-api.md:200-201`, `ux\00-inventario-funcional.md:253-254,447-448`. Linhas recalculadas conferidas contra o HEAD: `transfer.route.js:22-49,51-135`, `transfer\import.js:64-135,137-481`, `summary.members` em `import.js:466-479`, cota em `transfer.route.js:104-114`. |

## 3 · Testes — números

- **Suíte real deste R13b:** `cd app\server && npm test` → **30 arquivos · 186/186 passaram** (Vitest 5.1.2, 6,5 s). Confere com a evidência do FIX-RT2 (baseline R13 184 + (f)(g); (a) endurecido com 2º `GET /export` real; zero regressão — os casos (b)(c)(d)(e) seguem verdes).

## 4 · O que não foi verificado

- **Deploy/prod:** sem push (HEAD local; cadeia ahead da origin) — comportamento ao vivo do reimport/reexport e o retry real de BETA-RT-02 **não** exercitados; ficam para o DEP-RT (liberado por este APROVADO).
- **Corrida concorrente real** de dois imports iguais e de promoção simultânea (`SQLITE_CONSTRAINT`, `import.js:494-497` e o catch de `promoteLegacyImportKey` em `:107-112`): conferido por leitura (transação `immediate()` + índice único); nenhum teste força concorrência de threads.
- **Escopo fora do diff:** e2e web, export com retrato/upload (dedup independe do `config`), NVs do reteste beta (caixa real/Google/4408) não reabertos.

---

SOURCES (LAYER 2 NAVIGATION)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\revisao-fix-rt.md
 -> R13: REV14-01…04 originais e correções mínimas pedidas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fix-rt2.md
 -> evidência do FIX-RT2: achado→correção→arquivo→teste e números declarados
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\transfer\import.js
 -> promoteLegacyImportKey (:90-113) e promoção dentro da transação (:158-165)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\transfer.route.js
 -> validação antes do dedup (:69-76), dedup promovendo (:95-101), limiter depois (:104-114)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\fix-rt-dedup.test.js
 -> (a) 2º GET /export real, (f) promoção legada, (g) 400 sem exportedAt
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\migrations\010-request-idempotency.sql
 -> índice único idx_campaigns_request que protege a promoção/corrida
C:\Users\jonna\Documents\mestral-rpg-ui-driven\docs\api\referencia.md
 -> redação/linhas REV14-04 (POST import)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\contrato-api.md
 -> redação/linhas REV14-04 (POST import)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\00-inventario-funcional.md
 -> redação/linhas REV14-04 (import + idempotência)
