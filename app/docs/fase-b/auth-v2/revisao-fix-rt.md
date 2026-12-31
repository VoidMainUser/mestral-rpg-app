# R13 · Revisão curta do FIX-RT — dedup no reimport de export (BETA-RT-02)

- **Card:** R13 (`t_1396e95c`; DESTINO `app\docs\fase-b\auth-v2\revisao-fix-rt.md`) · **Data:** 2026-12-31.
- **HEAD revisado:** `57cbe9fa37a83d0687eaab9b65c53f15d0aa6b6e` («fix(server): dedup no reimport de export»), filho único de `1a58a81` («docs(beta): reteste pos-correcoes»). `origin/main` = `1a58a81`; cadeia **ahead 1, sem push** (o deploy empurra). Diff do FIX-RT: 4 arquivos (`transfer/import.js`, `routes/transfer.route.js`, `test/fix-rt-dedup.test.js` novo, `evidencia\pos-fase-b\fix-rt.md`).
- **Método:** leitura de `evidencia\beta\reteste.md` §3 (BETA-RT-02), `evidencia\pos-fase-b\fix-rt.md`, diff `1a58a81..57cbe9f` e código no HEAD item a item; **suíte real `cd app\server && npm test` executada por este R13: Vitest 5.1.2 — 30 arquivos · 184/184 testes (6,6 s)** (baseline 29/179 + 5 novos, zero regressão). **Nada foi corrigido** — só este arquivo. `web\` do original não tocado nem lido.
- **Não tocado:** `app\web\`, migrações, dados reais (nenhum DELETE no diff; as campanhas `BETA-RT` duplicadas de prod seguem intactas, como manda o card do FIX).

---

## 1 · Veredito

**AJUSTES — núcleo correto, 0 bloqueadores · 1 atrito · 3 polimentos abertos (REV14-01…04).**

A causa raiz foi bem diagnosticada e a correção é mínima e na direção certa: a chave canônica agora ignora **só** o `exportedAt` de topo (`app\server\src\transfer\import.js:55-60`, `stableImportPayload`), mantendo nome, datas e coleções no hash — reexportar a mesma campanha inalterada volta a deduplicar (`200 {campaignId, deduped:true}`), comportamento idempotente já tratado pela UI (`app\web\src\screens\Publicas.jsx:631-635`, «Este arquivo já foi importado») e coerente com o contrato BE-11/MEL-24. O que impede o APROVADO puro são resíduos na fronteira do legado, na fidelidade de um teste e em docs — todos com correção mínima apontada em §3, nenhum exige redesenho.

**Contagem:** APROVADO no mérito do diff · **ABERTOS 4** (REV14-01 atrito; REV14-02…04 polimento).

---

## 2 · Foco (checklist do card)

| Pergunta | Resposta | Evidência |
|---|---|---|
| Chave de dedup estável (sem `exportedAt`/voláteis)? | **Sim.** Só o `exportedAt` de topo sai do hash; conferido em `export.js` que ele é o **único** campo derivado de `now` no corpo (ordenações estáveis por `created_at`/`rowid`/`id`, leituras puras) — reexport sem edição ⇒ mesmo conteúdo ⇒ mesma chave. | `import.js:55-66`; `export.js:83,253-271` |
| Comportamento escolhido documentado e coerente? | **Sim, no código e na evidência** — idempotente `200 deduped` (não 409), decisão mantida do contrato; comentário no topo de `import.js:25-30` e na rota. Ressalva só nas docs de contrato (REV14-04). | `import.js:25-30,62-66`; `transfer.route.js:59-62,79-82`; `fix-rt.md:25-36` |
| Mesmo export reimportado → 1 campanha? | **Sim** (pós-deploy), inclusive com `exportedAt` novo e com arquivo congelado. | teste (a) `fix-rt-dedup.test.js:82-105` |
| Export diferente → 2 campanhas? | **Sim** — conteúdo diferente (outra campanha ou edição) ⇒ `201` novo; reimport desse retrato deduplica no id dele. | testes (b) `:107-127`, (c) `:129-156` |
| Conta diferente → permitido (campanha própria)? | **Sim** — `userId` segue no hash e a busca exige membership do chamador; conta B recebe `201` próprio e a da A fica intacta. | `import.js:43-50,92-102`; teste (d) `:158-172` |
| Bloqueia import legítimo? | **Não** para conteúdo novo/editado (vira `201`). Importar o **mesmo retrato** duas vezes na mesma conta é dedupado por desenho (contrato BE-11, pré-existente) — quem quer uma 2ª cópia idêntica na mesma conta não consegue; fork exige conteúdo diferente. Decisão herdada, só alargada ao reexport. | `import.js:15-23`; testes (b)(c) |
| Apaga algum dado? | **Não.** Diff sem DELETE/UPDATE de dados; chave legada é só leitura (`import.js:71-81`), grava-se sempre a canônica (`:119-124,140`); duplicatas de prod intocadas. | diff `57cbe9f`; `fix-rt.md:63` |
| Testes (a)–(d) cobrem? | **Sim, com ressalva de fidelidade no (a)** (REV14-02) — todos passam dentro dos 184/184. Bônus: (e) legado `:174-207`. | §4 |
| Ordem cota/dedup preservada? | **Sim** — dedup por conteúdo continua antes do limiter (retry não vira 429) e dentro da transação + catch de `SQLITE_CONSTRAINT` usam as duas chaves. | `transfer.route.js:79-94`; `import.js:127,457-459` |

---

## 3 · Achados REV14

### REV14-01 (Atrito) — fronteira do legado: reexport pós-deploy de importação pré-FIX ainda duplica 1×

- **Onde:** `app\server\src\transfer\import.js:77-81` (`campaignImportKeys` → `[canônica, legada]`) + gravação `:140`; teste (e) `app\server\test\fix-rt-dedup.test.js:174-207` cobre só o arquivo congelado.
- **Errado:** campanha importada **antes** do deploy guardou a chave legada `hash(payload com exportedAt₁)`. Reexportar depois do deploy (`exportedAt₂` novo) gera chaves `[canônica, hash(payload₂)]` — **nenhuma casa** com a legada gravada ⇒ cria outra campanha (agora com a canônica). Ou seja: para importações pré-FIX, o defeito BETA-RT-02 (retry com reexport duplicando) fecha só para o arquivo byte-idêntico; o primeiro reexport pós-deploy duplica mais 1× por campanha legada. É exatamente o cenário das duplicatas `BETA-RT` de prod (`fix-rt.md:63` admite só o arquivo exato).
- **Correção mínima (escolher uma, sem apagar nada):** (i) ao acertar pela chave legada dentro da transação, gravar a canônica na mesma linha (`UPDATE campaigns SET request_id = <canônica> WHERE id = ? AND request_id = <legada>`) — o índice único da migração 010 protege a corrida e os retries seguintes (congelado ou reexport) passam a casar pela canônica; ou (ii) aceitar o resíduo e documentá-lo explicitamente no contrato/evidência como limitação conhecida pré-deploy. **Teste novo:** linha legada gravada → importar reexport (`exportedAt` novo) → `200 deduped` no id legado e contagem continua 1.

### REV14-02 (Polimento) — teste (a) simula o reexport à mão, não usa um 2º `GET /export` real

- **Onde:** `app\server\test\fix-rt-dedup.test.js:89-92` (muta `exportedAt` +60 s sobre o corpo já obtido); o helper de export real já existe em `:65-70`.
- **Errado:** o teste prova que **só** a mudança de `exportedAt` não quebra o dedup, mas não prova a afirmação que importa — a de que um `GET /export` repetido da campanha inalterada produz corpo estável fora o carimbo. Se `buildCampaignExport` ganhar amanhã um campo volátil novo, esta suíte continua verde e o BETA-RT-02 volta em silêncio. (A leitura deste R13 confirma que hoje `exportedAt` é o único volátil — mas é leitura, não teste.)
- **Correção mínima:** no caso (a), buscar o 2º corpo com `exportar(campaignId)`, asseverar `exportedAt` diferente do 1º e importar **esse** corpo → `200 deduped`. Manter a mutação manual como caso extra é opcional.

### REV14-03 (Polimento) — dedup roda antes da validação: envelope sem `exportedAt` (ou inválido) vira `200` em vez de `400`

- **Onde:** `app\server\src\routes\transfer.route.js:62,79-82` (chaves + `findImportedCampaign` antes de qualquer parse) → `app\server\src\transfer\import.js:112` (`parseCampaignImport` só dentro de `importCampaignExport`); o schema **exige** `exportedAt` em `app\server\src\transfer\schema.js:237,253`.
- **Errado:** como a chave suprime o `exportedAt` antes de validar, um POST com o mesmo conteúdo já importado mas **sem** `exportedAt` (ou com `exportedAt` não-string) casa a chave canônica e devolve `200 {deduped:true}` sem nunca validar o envelope — arquivo que o schema rejeita passa como sucesso. Sem escrita e só para membro da campanha (dano prático ~zero), mas é uma regressão de estritude introduzida pela supressão pré-validação e deixa o contrato «inválido → 400» furado justamente no campo tocado pelo FIX.
- **Correção mínima:** validar o envelope antes de devolver o dedup (rodar `parseCampaignImport` — pura, sem escrita — antes do retorno `200`, mantendo dedup antes do limiter), ou ao menos rejeitar `exportedAt` ausente/não-string antes da supressão. **Teste novo:** export já importado com `exportedAt` removido → `400 invalid_input`.

### REV14-04 (Polimento) — docs de contrato seguem dizendo «mesmo arquivo» e com linhas defasadas

- **Onde:** `docs\api\referencia.md:177`, `app\docs\fase-b\contrato-api.md:201`, `ux\00-inventario-funcional.md:254,448` (a própria evidência do FIX admite em `evidencia\pos-fase-b\fix-rt.md:62`).
- **Errado:** a frase «mesmo arquivo+importador → `200 {deduped:true}`» continua **verdadeira**, mas agora incompleta: omite que (i) o mesmo export **reexportado** (só `exportedAt` novo) também deduplica e (ii) conteúdo **editado** é retrato novo (`201`), decisão do teste (c). As referências de linha (`transfer/import.js:60`, `:372-395`, `transfer.route.js:49-104`…) também ficaram para trás após o diff.
- **Correção mínima:** trocar a redação para «mesmo conteúdo ignorando o `exportedAt` de topo + mesmo importador → `200`; conteúdo editado → `201` retrato novo» e atualizar as linhas citadas nos três arquivos (card de docs ou piggyback no FIX-RT2).

---

## 4 · Testes — cobertura e números

- **Suíte real deste R13:** `cd app\server && npm test` → **30 arquivos · 184/184 testes passaram** (Vitest 5.1.2). Confere com a evidência do FIX (baseline 29/179 + 5 novos, zero testes herdados ajustados — o dedup pré-existente de `export-import.test.js:116-168` e o S-03 de `routes-coverage.test.js:582-619` seguem verdes).
- **Mapa (a)–(e)** em `fix-rt-dedup.test.js`: (a) reexport → `200`, 1 campanha, + arquivo congelado → `200` (`:82-105`); (b) dois conteúdos → 2 × `201`, reimport deduplica no próprio id (`:107-127`); (c) renomear → retrato novo `201`, reimport `200` (`:129-156`); (d) outra conta → `201` próprio, A intacta (`:158-172`); (e) linha legada → `200` (`:174-207`). Ressalvas de fidelidade/cobertura: REV14-01 (sem teste do reexport sobre linha legada) e REV14-02 (reexport simulado à mão no (a); no (b) o reimport é do arquivo congelado, não de um reexport).

## 5 · O que não foi verificado

- **Deploy/prod:** sem push (HEAD é local; `origin/main` em `1a58a81`) — comportamento ao vivo do reimport na UI e o retry real de BETA-RT-02 **não** foram exercitados; ficam para o reteste pós-deploy (DEP-RT, travado até FIX-RT2 + re-review APROVADO).
- **Corrida concorrente real** de dois imports iguais (caminho `SQLITE_CONSTRAINT`, `import.js:457-459`): conferido por leitura (transação `immediate()` + lookup com as duas chaves); nenhum teste novo força a corrida.
- **Backfill/migração da chave legada:** inexistente por desenho (sem migração nova) — o resíduo está descrito em REV14-01, por leitura das chaves, sem probe executado.
- **Escopo fora do diff:** e2e web, export com retrato/upload (dedup independe do `config`), e os NVs já registrados do reteste (caixa real/Google/4408 em prod) não foram reabertos.

---

SOURCES (LAYER 1 NAVIGATION)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\beta\reteste.md
 -> BETA-RT-02 (passos, esperado 200 deduped × obtido 201+201, causa provável)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fix-rt.md
 -> causa raiz, correção, decisão 200×409 e do export reeditado, testes (a)-(e), limites assumidos
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\transfer\import.js
 -> chave canônica/legada, stableImportPayload, findImportedCampaign, gravação e catch de corrida
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\transfer.route.js
 -> ordem requestId → dedup por conteúdo → cota → import
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\transfer\export.js
 -> exportedAt como único campo volátil do corpo exportado
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\fix-rt-dedup.test.js
 -> casos (a)-(e) do FIX-RT
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Publicas.jsx
 -> UI trata 200 deduped (toast + abrir campanha existente), coerência do contrato
